import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000";

  const routes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/Marketplace", priority: 0.9, changeFrequency: "hourly" as const },
    { path: "/accommodation", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/services", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/groups", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/login", priority: 0.4, changeFrequency: "monthly" as const },
    { path: "/register", priority: 0.5, changeFrequency: "monthly" as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
