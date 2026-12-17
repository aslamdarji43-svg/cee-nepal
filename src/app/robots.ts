import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pathways", "/login", "/register", "/privacy", "/terms"],
        disallow: ["/dashboard", "/admin", "/api"],
      },
    ],
  };
}
