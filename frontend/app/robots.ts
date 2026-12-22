import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/Marketplace", "/accommodation", "/services", "/groups"],
        disallow: [
          "/cart",
          "/orders",
          "/profile",
          "/complete-profile",
          "/verify-email",
          "/reset-password",
          "/auth/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
