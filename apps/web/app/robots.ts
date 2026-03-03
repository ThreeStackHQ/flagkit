import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = "https://flagkit.threestack.io";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/(dashboard)/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
