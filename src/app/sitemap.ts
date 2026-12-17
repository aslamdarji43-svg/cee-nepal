import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000";

  const routes = [
    "",
    "/pathways",
    "/pathways/cee-mecee-bl",
    "/pathways/neb-pcb",
    "/pathways/prc",
    "/login",
    "/register",
    "/privacy",
    "/terms",
    "/feedback",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
