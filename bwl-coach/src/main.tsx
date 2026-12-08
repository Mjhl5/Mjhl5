import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "katex/dist/katex.min.css";
import "./styles/app.css";
import { App } from "./App";
import { detectAi, inArtifact } from "./ai/provider";
import { flushSave, useStore } from "./data/store";
import type { ThemePref } from "./data/types";

function applyTheme(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b1020" : "#4f46e5");
  try {
    localStorage.setItem("bwl-theme", pref);
  } catch {
    /* ignore */
  }
}

async function boot() {
  await useStore.getState().hydrate();
  const getSettings = () => useStore.getState().settings;
  applyTheme(getSettings().theme);
  useStore.subscribe((s, prev) => {
    if (s.settings.theme !== prev.settings.theme) applyTheme(s.settings.theme);
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme(getSettings().theme));
  // save immediately when the app is hidden/closed (iPhone: switching apps)
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flushSave());
  window.addEventListener("pagehide", flushSave);

  void detectAi(getSettings);
  window.addEventListener("online", () => void detectAi(getSettings));

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  // In a Claude artifact the progress is also kept in the viewer's private Claude storage (same on every device).
  if (inArtifact()) void import("./data/artifactSync").then((m) => m.startArtifactSync());

  // Offline support / installable app. Not inside frames (e.g. Claude artifact viewer).
  if ("serviceWorker" in navigator && window.top === window.self && import.meta.env.PROD) {
    const { registerSW } = await import("virtual:pwa-register");
    registerSW({ immediate: true });
  }
}

void boot();
