import { randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import {
  decideRoute,
  isAllowedApiOrigin,
  isApiPath,
  type Surface,
} from "@/lib/routing";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function contentSecurityPolicy(nonce: string): string {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

function jsonError(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function notFoundResponse(api: boolean) {
  if (api) return jsonError(404, "not_found", "Not found.");
  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    },
  });
}

function directResponse(request: NextRequest, decision: ReturnType<typeof decideRoute>) {
  if (decision.action === "not-found") return notFoundResponse(decision.api);
  if (decision.action === "redirect") return NextResponse.redirect(decision.url, 308);
  return null;
}

function documentResponse(request: NextRequest, surface: Surface, rewriteTo?: string) {
  const nonce = randomBytes(16).toString("base64");
  const csp = contentSecurityPolicy(nonce);
  const requestHeaders = new Headers(request.headers);
  // Overwrite client-supplied values. Next reads the request CSP to nonce its own scripts.
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  requestHeaders.set("x-spnodex-surface", surface);

  const response = rewriteTo
    ? NextResponse.rewrite(rewrittenUrl(request, rewriteTo), {
        request: { headers: requestHeaders },
      })
    : NextResponse.next({ request: { headers: requestHeaders } });

  response.headers.set("Content-Security-Policy", csp);
  if (surface === "app") response.headers.set("Cache-Control", "private, no-store");
  return response;
}

function rewrittenUrl(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return url;
}

/**
 * Trust model: production routing accepts only the exact canonical hosts.
 * The Host header is the HTTP authority that reached this deployment; if it
 * is spoofed it can only select a public surface, never elevate access, and
 * anything outside the allowlist becomes a 404. x-forwarded-host is ignored.
 */
function requestHost(request: NextRequest): string {
  const host = request.headers.get("host");
  return host && host.trim() ? host : request.nextUrl.hostname;
}

function requestOrigin(request: NextRequest, host: string): string {
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol =
    forwardedProto === "https" || forwardedProto === "http"
      ? forwardedProto
      : request.nextUrl.protocol.replace(/:$/, "");
  return `${protocol}://${host}`;
}

export function proxy(request: NextRequest) {
  const host = requestHost(request);
  const decision = decideRoute({
    hostname: host,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
  });

  const direct = directResponse(request, decision);
  if (direct) return direct;

  if (decision.action !== "next" && decision.action !== "rewrite") {
    return notFoundResponse(false);
  }

  if (isApiPath(request.nextUrl.pathname)) {
    if (
      UNSAFE_METHODS.has(request.method) &&
      !isAllowedApiOrigin({
        surface: decision.surface,
        requestOrigin: requestOrigin(request, host),
        origin: request.headers.get("origin"),
      })
    ) {
      return jsonError(403, "invalid_origin", "Request origin is not allowed.");
    }
    return NextResponse.next();
  }

  return documentResponse(
    request,
    decision.surface,
    decision.action === "rewrite" ? decision.pathname : undefined,
  );
}

export const config = {
  // Apply to documents, APIs, direct navigations and 404s. Static assets stay
  // host-agnostic and bypass the proxy.
  matcher: [
    "/((?!_next/static/|_next/image|assets/|brands/|wallets/|favicon\\.ico|favicon\\.svg|icon-192\\.png|icon-512\\.png|apple-touch-icon\\.png|site\\.webmanifest|robots\\.txt|sitemap\\.xml).*)",
  ],
};
