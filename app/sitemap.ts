import type { MetadataRoute } from "next";
import { MARKETING_ORIGIN } from "@/lib/routing";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/about", "/learn", "/security", "/help", "/contact", "/terms", "/privacy"];
  return routes.map((route) => ({
    url: `${MARKETING_ORIGIN}${route || "/"}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
}
