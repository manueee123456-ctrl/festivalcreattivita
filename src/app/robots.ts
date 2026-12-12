import type { MetadataRoute } from "next";

/** Robots: indicizzazione consentita (Google Search Console), con sitemap. */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/controllore", "/radio", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
