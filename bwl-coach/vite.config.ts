import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Relative base: the build works on any host path (Vercel, GitHub Pages, local server, Claude artifact).
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false, // registered manually in src/main.tsx (skipped inside iframes)
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "BWL-Coach – Dein KI-Nachhilfelehrer",
        short_name: "BWL-Coach",
        description: "Lerne BWL Schritt für Schritt: Arbeitsblätter hochladen, verstehen, üben, selbst lösen.",
        lang: "de",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "any",
        background_color: "#0f172a",
        theme_color: "#4f46e5",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,mjs}"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    proxy: { "/api": "http://localhost:8787" },
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 2000,
  },
});
