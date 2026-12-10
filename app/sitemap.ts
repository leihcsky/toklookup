import { siteUrl } from "@/lib/brand";
import type { MetadataRoute } from "next";

// Bump a page's date only when its visible content meaningfully changes.
const PAGES: {
  path: string;
  lastModified: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "/", lastModified: "2026-12-10", changeFrequency: "weekly", priority: 1 },
  { path: "/tiktok-region-finder", lastModified: "2026-12-10", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tiktok-story-viewer", lastModified: "2026-12-10", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tiktok-repost-viewer", lastModified: "2026-12-10", changeFrequency: "weekly", priority: 0.8 },
  { path: "/terms", lastModified: "2026-10-02", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", lastModified: "2026-12-09", changeFrequency: "yearly", priority: 0.3 },
  { path: "/data-removal", lastModified: "2026-09-18", changeFrequency: "yearly", priority: 0.3 },
  { path: "/contact", lastModified: "2026-09-18", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, lastModified, changeFrequency, priority }) => ({
    url: siteUrl(path),
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
  }));
}
