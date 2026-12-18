import type { MetadataRoute } from "next";

const base = "https://spnodex.xyz";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/about", "/learn", "/security", "/help", "/contact", "/terms", "/privacy"];
  return routes.map((route) => ({
    url: `${base}${route || "/"}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
}
