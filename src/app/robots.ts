import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tafe.bubt.edu.bd";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/apply", "/verify", "/ielts-portal", "/ielts-portal/tests", "/developer"],
        disallow: ["/admin", "/ielts-portal/admin", "/login", "/intern", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

