import type { ManifestOptions } from "vite-plugin-pwa";

export const pwaManifest: Partial<ManifestOptions> = {
  name: "Parbatte",
  short_name: "Parbatte",
  description: "Inland waterway navigation for France",
  theme_color: "#2563eb",
  background_color: "#f4f6f8",
  display: "standalone",
  orientation: "any",
  scope: "/",
  start_url: "/",
  icons: [
    {
      src: "pwa-192x192.png",
      sizes: "192x192",
      type: "image/png",
    },
    {
      src: "pwa-512x512.png",
      sizes: "512x512",
      type: "image/png",
    },
    {
      src: "pwa-512x512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
};
