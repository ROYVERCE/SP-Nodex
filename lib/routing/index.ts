/**
 * Host and pathname rules for the single Vercel deployment.
 *
 * Production surfaces are strictly allow-listed. Unknown hosts never fall
 * through to an application route or redirect. Local and deployment-preview
 * hosts keep the existing path-based layout so they can be exercised without
 * changing DNS.
 */

// Vercel redirects the apex domain to www, so www is the canonical public
// marketing origin. Both names serve the marketing surface.
export const MARKETING_HOST = "www.spnodex.xyz";
export const MARKETING_APEX_HOST = "spnodex.xyz";
export const APP_HOST = "app.spnodex.xyz";

export const MARKETING_ORIGIN = `https://${MARKETING_HOST}`;
export const APP_ORIGIN = `https://${APP_HOST}`;

export type Surface = "marketing" | "app" | "path" | "unknown";

const MARKETING_HOSTS = new Set([MARKETING_HOST, MARKETING_APEX_HOST]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1", "0.0.0.0"]);
const MARKETING_PATHS = new Set([
  "/",
  "/about",
  "/learn",
  "/security",
  "/help",
  "/contact",
  "/terms",
  "/privacy",
]);
const AUTH_PATHS = new Set(["/login", "/create"]);

/** App pages served at the root of app.spnodex.xyz (local/preview keep /app/*). */
const APP_CLEAN_PATHS = new Set(["/send", "/activity", "/settings", "/help"]);

/** Map an internal /app route to its public path on the app host. */
export function appPublicPath(pathname: string): string {
  const path = normalizePathname(pathname);
  if (path === "/app") return "/";
  if (path.startsWith("/app/")) return path.slice(4) || "/";
  return path;
}

interface HostEnvironment {
  [key: string]: string | undefined;
  VERCEL_ENV?: string;
  VERCEL_URL?: string;
  VERCEL_BRANCH_URL?: string;
}

export function normalizeHostname(value: string | null | undefined): string {
  if (!value) return "";
  let host = value.trim().toLowerCase();
  if (!host) return "";
  if (host.startsWith("[")) {
    const end = host.indexOf("]");
    if (end !== -1) host = host.slice(0, end + 1);
  } else {
    const colon = host.indexOf(":");
    if (colon !== -1) host = host.slice(0, colon);
  }
  return host.endsWith(".") ? host.slice(0, -1) : host;
}

export function parseSurface(value: string | null | undefined): Surface {
  return value === "marketing" || value === "app" || value === "path" || value === "unknown"
    ? value
    : "path";
}

export function classifyHost(
  hostname: string | null | undefined,
  env: HostEnvironment = process.env,
): Surface {
  const host = normalizeHostname(hostname);
  if (!host) return "unknown";
  if (MARKETING_HOSTS.has(host)) return "marketing";
  if (host === APP_HOST) return "app";
  // Do not accept local-only hostnames on the production deployment.
  if (env.VERCEL_ENV !== "production" && LOCAL_HOSTS.has(host)) return "path";

  // Vercel preview/deployment URLs are controlled by the platform and do not
  // use a custom hostname. Production only trusts the canonical domains.
  if (env.VERCEL_ENV !== "production") {
    for (const value of [env.VERCEL_URL, env.VERCEL_BRANCH_URL]) {
      if (value && normalizeHostname(value) === host) return "path";
    }
  }

  return "unknown";
}

export function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "") || "/";
  }
  return pathname;
}

export function isApiPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return path === "/api" || path.startsWith("/api/");
}

export function isAppPagePath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return path === "/app" || path.startsWith("/app/") || AUTH_PATHS.has(path);
}

export function isMarketingPagePath(pathname: string): boolean {
  return MARKETING_PATHS.has(normalizePathname(pathname));
}

/** Build a redirect without letting a request path become a protocol-relative URL. */
export function buildAbsoluteUrl(origin: string, pathname: string, search = ""): string {
  const url = new URL(origin);
  url.pathname = pathname;
  url.search = search;
  return url.toString();
}

export type RouteDecision =
  | { action: "next"; surface: Surface }
  | { action: "rewrite"; surface: Surface; pathname: string }
  | { action: "redirect"; surface: Surface; url: string }
  | { action: "not-found"; surface: Surface; api: boolean };

export function decideRoute({
  hostname,
  pathname,
  search = "",
  env = process.env,
}: {
  hostname: string | null | undefined;
  pathname: string;
  search?: string;
  env?: HostEnvironment;
}): RouteDecision {
  const surface = classifyHost(hostname, env);
  const api = isApiPath(pathname);

  if (surface === "unknown") return { action: "not-found", surface, api };

  if (api) {
    if (surface === "marketing") return { action: "not-found", surface, api: true };
    return { action: "next", surface };
  }

  if (surface === "marketing") {
    if (isAppPagePath(pathname)) {
      return {
        action: "redirect",
        surface,
        url: buildAbsoluteUrl(APP_ORIGIN, appPublicPath(pathname), search),
      };
    }
    return { action: "next", surface };
  }

  if (surface === "app") {
    const path = normalizePathname(pathname);
    if (path === "/app" || path.startsWith("/app/")) {
      return {
        action: "redirect",
        surface,
        url: buildAbsoluteUrl(APP_ORIGIN, appPublicPath(path), search),
      };
    }
    if (path === "/") {
      return { action: "rewrite", surface, pathname: "/app" };
    }
    if (APP_CLEAN_PATHS.has(path)) {
      return { action: "rewrite", surface, pathname: `/app${path}` };
    }
    if (MARKETING_PATHS.has(path)) {
      return {
        action: "redirect",
        surface,
        url: buildAbsoluteUrl(MARKETING_ORIGIN, path, search),
      };
    }
    return { action: "next", surface };
  }

  // Local development and Vercel previews keep both surfaces on one host at
  // their existing paths.
  return { action: "next", surface };
}

/**
 * Reject cross-origin state-changing API calls when the browser supplies an
 * Origin. Missing Origin is left to SameSite=Strict cookie protection and
 * non-browser callers; a supplied Origin must match the serving surface.
 */
export function isAllowedApiOrigin({
  surface,
  requestOrigin,
  origin,
}: {
  surface: Surface;
  requestOrigin: string;
  origin: string | null | undefined;
}): boolean {
  if (!origin) return true;
  if (origin === "null") return false;

  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;

  if (surface === "app") return parsed.origin === APP_ORIGIN;
  if (surface === "path") {
    try {
      // Exact origin comparison includes scheme and port, so another local
      // port or a downgrade cannot pass as same-origin.
      return parsed.origin === new URL(requestOrigin).origin;
    } catch {
      return false;
    }
  }
  return false;
}
