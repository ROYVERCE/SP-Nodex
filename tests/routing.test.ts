import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { getRedirectUrl, getRewrittenUrl, isRewrite } from "next/experimental/testing/server";
import { proxy } from "../proxy";
import { appPublicPath, classifyHost, isAllowedApiOrigin, normalizeHostname } from "../lib/routing";

const MARKETING = "https://www.spnodex.xyz";
const MARKETING_APEX = "https://spnodex.xyz";
const APP = "https://app.spnodex.xyz";

function cspOf(res: Response) {
  return res.headers.get("Content-Security-Policy") ?? "";
}

function scriptPolicyOf(policy: string) {
  return policy.split("; ").find((value) => value.startsWith("script-src ")) ?? "";
}

test("host classification is explicit and does not trust arbitrary hosts", () => {
  assert.equal(normalizeHostname("APP.SPNODEX.XYZ:443"), "app.spnodex.xyz");
  assert.equal(normalizeHostname("spnodex.xyz."), "spnodex.xyz");
  assert.equal(classifyHost("www.spnodex.xyz", {}), "marketing");
  assert.equal(classifyHost("spnodex.xyz", {}), "marketing");
  assert.equal(classifyHost("app.spnodex.xyz", {}), "app");
  assert.equal(classifyHost("docs.spnodex.xyz", {}), "unknown");
  assert.equal(classifyHost("spnodex.xyz.evil.example", {}), "unknown");
  assert.equal(classifyHost("localhost:3000", {}), "path");
  assert.equal(classifyHost("127.0.0.1:3000", {}), "path");
  assert.equal(
    classifyHost("sp-nodex-preview.vercel.app", {
      VERCEL_ENV: "preview",
      VERCEL_URL: "sp-nodex-preview.vercel.app",
    }),
    "path",
  );
  assert.equal(
    classifyHost("sp-nodex-preview.vercel.app", {
      VERCEL_ENV: "production",
      VERCEL_URL: "sp-nodex-preview.vercel.app",
    }),
    "unknown",
  );
  assert.equal(classifyHost("localhost", { VERCEL_ENV: "production" }), "unknown");
});

test("marketing host serves marketing pages without redirects", () => {
  for (const path of ["/", "/about", "/learn", "/security", "/help", "/contact", "/terms", "/privacy"]) {
    const res = proxy(new NextRequest(`${MARKETING}${path}`));
    assert.equal(res.status, 200, path);
    assert.equal(getRedirectUrl(res), null, path);
    assert.equal(isRewrite(res), false, path);
    assert.ok(cspOf(res).includes("nonce-"), path);
    assert.equal(res.headers.get("x-middleware-request-x-spnodex-surface"), "marketing", path);
  }
});

test("apex marketing host serves marketing pages and redirects app paths", () => {
  const page = proxy(new NextRequest(`${MARKETING_APEX}/about`));
  assert.equal(page.status, 200);
  assert.equal(getRedirectUrl(page), null);
  assert.equal(page.headers.get("x-middleware-request-x-spnodex-surface"), "marketing");

  const appPath = proxy(new NextRequest(`${MARKETING_APEX}/app/send?to=1`));
  assert.equal(appPath.status, 308);
  assert.equal(getRedirectUrl(appPath), `${APP}/send?to=1`);
});

test("marketing host redirects application and auth paths to the app host", () => {
  const cases: [string, string][] = [
    ["/app", `${APP}/`],
    ["/app/send?to=0745123456&name=Asha", `${APP}/send?to=0745123456&name=Asha`],
    ["/app/activity", `${APP}/activity`],
    ["/login", `${APP}/login`],
    ["/create", `${APP}/create`],
  ];
  for (const [path, expected] of cases) {
    const res = proxy(new NextRequest(`${MARKETING}${path}`));
    assert.equal(res.status, 308, path);
    assert.equal(getRedirectUrl(res), expected, path);
    assert.equal(cspOf(res), "", path);
  }
});

test("app host rewrites / to /app internally while preserving the public URL", () => {
  const res = proxy(new NextRequest(`${APP}/?repeat=abc`));
  assert.equal(res.status, 200);
  assert.equal(getRedirectUrl(res), null);
  assert.equal(isRewrite(res), true);
  assert.equal(getRewrittenUrl(res), `${APP}/app?repeat=abc`);
  assert.equal(res.headers.get("Cache-Control"), "private, no-store");
  assert.equal(res.headers.get("x-middleware-request-x-spnodex-surface"), "app");
  assert.ok(cspOf(res).includes("nonce-"));
});

test("app host rewrites clean wallet paths to the internal /app routes", () => {
  const cases: [string, string][] = [
    ["/send?to=0745123456", `${APP}/app/send?to=0745123456`],
    ["/activity", `${APP}/app/activity`],
    ["/settings", `${APP}/app/settings`],
    ["/help", `${APP}/app/help`],
  ];
  for (const [path, expected] of cases) {
    const res = proxy(new NextRequest(`${APP}${path}`));
    assert.equal(res.status, 200, path);
    assert.equal(getRedirectUrl(res), null, path);
    assert.equal(isRewrite(res), true, path);
    assert.equal(getRewrittenUrl(res), expected, path);
    assert.ok(cspOf(res).includes("nonce-"), path);
    assert.equal(res.headers.get("x-middleware-request-x-spnodex-surface"), "app", path);
  }
});

test("app host serves auth routes without cross-host redirects", () => {
  for (const path of ["/login", "/create"]) {
    const res = proxy(new NextRequest(`${APP}${path}`));
    assert.equal(res.status, 200, path);
    assert.equal(getRedirectUrl(res), null, path);
    assert.equal(isRewrite(res), false, path);
    assert.ok(cspOf(res).includes("nonce-"), path);
    assert.equal(res.headers.get("x-middleware-request-x-spnodex-surface"), "app", path);
  }
});

test("app host canonicalizes legacy /app URLs to clean paths", () => {
  const cases: [string, string][] = [
    ["/app", `${APP}/`],
    ["/app/send?to=0745123456", `${APP}/send?to=0745123456`],
    ["/app/activity", `${APP}/activity`],
    ["/app/settings", `${APP}/settings`],
    ["/app/help", `${APP}/help`],
  ];
  for (const [path, expected] of cases) {
    const res = proxy(new NextRequest(`${APP}${path}`));
    assert.equal(res.status, 308, path);
    assert.equal(getRedirectUrl(res), expected, path);
  }
});

test("appPublicPath maps internal routes to public app paths", () => {
  assert.equal(appPublicPath("/app"), "/");
  assert.equal(appPublicPath("/app/"), "/");
  assert.equal(appPublicPath("/app/send"), "/send");
  assert.equal(appPublicPath("/send"), "/send");
});

test("app host redirects marketing pages to the canonical marketing host", () => {
  for (const path of ["/about", "/learn", "/security", "/contact", "/terms", "/privacy"]) {
    const res = proxy(new NextRequest(`${APP}${path}?ref=wallet`));
    assert.equal(res.status, 308, path);
    assert.equal(getRedirectUrl(res), `${MARKETING}${path}?ref=wallet`, path);
  }
});

test("unknown hosts and the out-of-scope docs host return 404 without redirecting", () => {
  for (const host of ["evil.example", "docs.spnodex.xyz", "spnodex.xyz.evil.example"]) {
    for (const path of ["/", "/app", "/login", "/about", "/api/wallet/me"]) {
      const res = proxy(new NextRequest(`https://${host}${path}`));
      assert.equal(res.status, 404, `${host}${path}`);
      assert.equal(getRedirectUrl(res), null, `${host}${path}`);
      assert.equal(isRewrite(res), false, `${host}${path}`);
    }
  }
  const html = proxy(new NextRequest("https://evil.example/"));
  assert.equal(html.headers.get("Cache-Control"), "no-store");
  assert.match(cspOf(html), /^default-src 'none'/);
  const api = proxy(new NextRequest("https://evil.example/api/wallet/me"));
  assert.match(api.headers.get("Content-Type") ?? "", /application\/json/);
  assert.equal(api.headers.get("Cache-Control"), "no-store");
});

test("API endpoints are app-host only and reject cross-origin state changes", async () => {
  const marketingApi = proxy(
    new NextRequest(`${MARKETING}/api/wallet/login`, {
      method: "POST",
      headers: { Origin: MARKETING },
    }),
  );
  assert.equal(marketingApi.status, 404);
  assert.equal(getRedirectUrl(marketingApi), null);
  assert.equal(marketingApi.headers.get("Cache-Control"), "no-store");

  const sameOrigin = proxy(
    new NextRequest(`${APP}/api/wallet/login`, {
      method: "POST",
      headers: { Origin: APP },
    }),
  );
  assert.equal(sameOrigin.status, 200);
  assert.equal(cspOf(sameOrigin), "");

  for (const origin of [MARKETING, "https://evil.example", "http://app.spnodex.xyz", "null"]) {
    const res = proxy(
      new NextRequest(`${APP}/api/wallet/login`, {
        method: "POST",
        headers: { Origin: origin },
      }),
    );
    assert.equal(res.status, 403, origin);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.equal((await res.json()).error.code, "invalid_origin", origin);
  }

  assert.equal(
    isAllowedApiOrigin({
      surface: "path",
      requestOrigin: "http://localhost:3000",
      origin: "http://localhost:3000",
    }),
    true,
  );
  assert.equal(
    isAllowedApiOrigin({
      surface: "path",
      requestOrigin: "http://localhost:3000",
      origin: "http://localhost:4000",
    }),
    false,
  );
  assert.equal(
    isAllowedApiOrigin({
      surface: "path",
      requestOrigin: "https://localhost:3000",
      origin: "http://localhost:3000",
    }),
    false,
  );
});

test("local and preview-style path mode keeps both surfaces reachable", () => {
  for (const path of ["/", "/about", "/app", "/app/send", "/login", "/create", "/api/wallet/me"]) {
    const res = proxy(new NextRequest(`http://localhost:3000${path}`));
    assert.equal(res.status, 200, path);
    assert.equal(getRedirectUrl(res), null, path);
    assert.equal(isRewrite(res), false, path);
  }
});

test("redirects cannot be turned into protocol-relative open redirects", () => {
  const doubleSlash = proxy(new NextRequest(`${MARKETING}/app//evil.example`));
  assert.equal(doubleSlash.status, 308);
  assert.equal(getRedirectUrl(doubleSlash), `${APP}//evil.example`);

  const protocolRelative = proxy(new NextRequest(`${MARKETING}//evil.example/app`));
  assert.notEqual(getRedirectUrl(protocolRelative), "https://evil.example/app");
  assert.ok(getRedirectUrl(protocolRelative) === null || getRedirectUrl(protocolRelative)?.startsWith(APP));
});

test("routing uses the request Host but ignores spoofed x-forwarded-host", () => {
  const marketingByHost = proxy(
    new NextRequest("http://localhost:3100/app/send?to=1", {
      headers: { Host: "spnodex.xyz" },
    }),
  );
  assert.equal(getRedirectUrl(marketingByHost), `${APP}/send?to=1`);

  const appByHost = proxy(
    new NextRequest("https://app.spnodex.xyz/", {
      headers: { Host: "spnodex.xyz" },
    }),
  );
  assert.equal(getRedirectUrl(appByHost), null);
  assert.equal(isRewrite(appByHost), false);
  assert.equal(appByHost.headers.get("x-middleware-request-x-spnodex-surface"), "marketing");

  const spoofed = proxy(
    new NextRequest("https://spnodex.xyz/about", {
      headers: { Host: "spnodex.xyz", "x-forwarded-host": "app.spnodex.xyz" },
    }),
  );
  assert.equal(spoofed.status, 200);
  assert.equal(spoofed.headers.get("x-middleware-request-x-spnodex-surface"), "marketing");
});

test("client-supplied nonce and forwarded-host values are ignored for routing and policy", () => {
  const req = new NextRequest(`${MARKETING}/about`, {
    headers: {
      "x-forwarded-host": "app.spnodex.xyz",
      "x-nonce": "client-value",
    },
  });
  const res = proxy(req);
  assert.equal(res.status, 200);
  assert.equal(getRedirectUrl(res), null);
  assert.equal(res.headers.get("x-middleware-request-x-spnodex-surface"), "marketing");

  const scriptPolicy = scriptPolicyOf(cspOf(res));
  const nonce = scriptPolicy.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce);
  assert.notEqual(nonce, "client-value");
  assert.notEqual(proxy(req).headers.get("Content-Security-Policy"), cspOf(res));

  const appReq = new NextRequest(`${MARKETING}/app`, {
    headers: { "x-forwarded-host": "app.spnodex.xyz" },
  });
  assert.equal(getRedirectUrl(proxy(appReq)), `${APP}/`);
});

test("document CSP preserves strict script nonces and compatible connect/form directives", () => {
  const res = proxy(new NextRequest(`${APP}/login`));
  const policy = cspOf(res);
  const scriptPolicy = scriptPolicyOf(policy);
  assert.match(scriptPolicy, /'strict-dynamic'/);
  assert.doesNotMatch(scriptPolicy, /'unsafe-inline'/);
  assert.match(policy, /connect-src 'self'/);
  assert.match(policy, /form-action 'self'/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /upgrade-insecure-requests/);
});
