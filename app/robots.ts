import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/login", "/create"] }],
    sitemap: "https://spnodex.xyz/sitemap.xml",
  };
}
