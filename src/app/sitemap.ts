import type { MetadataRoute } from "next";
import { PDF_TOOLS } from "@/data/tools";
import { SITE_URL } from "@/lib/seo/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const toolRoutes: MetadataRoute.Sitemap = PDF_TOOLS.filter((t) => t.implemented).map((tool) => ({
    url: `${SITE_URL}${tool.route}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: tool.featured ? 0.85 : 0.75,
  }));

  return [...staticRoutes, ...toolRoutes];
}
