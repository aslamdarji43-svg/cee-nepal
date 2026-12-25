import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CEE Nepal — MECEE-BL Medical Entrance Platform",
    short_name: "CEE Nepal",
    description:
      "Prepare for Nepal's MECEE-BL medical entrance with Smart Notes, interactive diagrams, numerical lab, PYQs, OMR practice, and offline revision.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#060F1E",
    theme_color: "#0B1F3A",
    categories: ["education", "medical"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Smart Notes",
        short_name: "Notes",
        url: "/dashboard/notes",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "OMR Practice",
        short_name: "OMR",
        url: "/dashboard/omr",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Numerical Lab",
        short_name: "Numericals",
        url: "/dashboard/numerical-lab",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
