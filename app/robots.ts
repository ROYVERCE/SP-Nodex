import type { MetadataRoute } from "next";
import { MARKETING_ORIGIN } from "@/lib/routing";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app", "/login", "/create"] }],
    sitemap: `${MARKETING_ORIGIN}/sitemap.xml`,
  };
}
