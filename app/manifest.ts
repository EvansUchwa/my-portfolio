import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Evans Djossouvi | Développeur Fullstack",
    short_name: "Evans D.",
    description: "Portfolio d'Evans Djossouvi, développeur fullstack React / Next.js.",
    start_url: "/",
    display: "standalone",
    background_color: "#121A33",
    theme_color: "#121A33",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
