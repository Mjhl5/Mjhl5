import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

// pdf.js needs its wasm image decoders (scanned PDFs: JBIG2/JPEG2000) and standard fonts at runtime.
// They are served from ./pdfjs/ in dev and copied into the build output.
function pdfjsAssets(): Plugin {
  const root = resolve("node_modules/pdfjs-dist");
  const dirs = ["wasm", "standard_fonts"];
  return {
    name: "pdfjs-assets",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = req.url?.match(/\/pdfjs\/(wasm|standard_fonts)\/([\w.-]+)$/);
        const file = m && join(root, m[1], m[2]);
        if (!file || !existsSync(file)) return next();
        res.setHeader("content-type", file.endsWith(".wasm") ? "application/wasm" : file.endsWith(".js") ? "text/javascript" : "application/octet-stream");
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      for (const d of dirs) {
        for (const f of readdirSync(join(root, d))) {
          if (f.startsWith("LICENSE") || f.startsWith("quickjs")) continue;
          this.emitFile({ type: "asset", fileName: `pdfjs/${d}/${f}`, source: readFileSync(join(root, d, f)) });
        }
      }
    },
  };
}

// Relative base: the build works on any host path (Vercel, GitHub Pages, local server, Claude artifact).
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    pdfjsAssets(),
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
        globIgnores: ["pdfjs/**"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    proxy: { "/api": "http://127.0.0.1:8787" },
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 2000,
  },
});
