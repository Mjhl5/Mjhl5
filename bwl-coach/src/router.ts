// Tiny hash router: works on every static host, inside the Claude artifact frame and offline.
import { useSyncExternalStore } from "react";

export interface Route {
  path: string[]; // e.g. ["aufgabe", wsId, taskId]
  query: URLSearchParams;
  raw: string;
}

function parse(): Route {
  const raw = decodeURI(window.location.hash.replace(/^#/, "")) || "/";
  const [p, q = ""] = raw.split("?");
  return { path: p.split("/").filter(Boolean), query: new URLSearchParams(q), raw };
}

let current = parse();
const listeners = new Set<() => void>();
window.addEventListener("hashchange", () => {
  current = parse();
  listeners.forEach((l) => l());
  window.scrollTo({ top: 0 });
});

export function useRoute(): Route {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}

export function navigate(to: string, replace = false) {
  const hash = "#" + (to.startsWith("/") ? to : "/" + to);
  if (replace) {
    history.replaceState(null, "", hash);
    current = parse();
    listeners.forEach((l) => l());
  } else {
    window.location.hash = hash;
  }
}

export function href(to: string): string {
  return "#" + (to.startsWith("/") ? to : "/" + to);
}

export const paths = {
  dashboard: () => "/",
  worksheets: () => "/blaetter",
  worksheet: (wsId: string) => `/blatt/${encodeURIComponent(wsId)}`,
  task: (wsId: string, taskId: string, step?: number) =>
    `/aufgabe/${encodeURIComponent(wsId)}/${encodeURIComponent(taskId)}${step !== undefined ? `?schritt=${step + 1}` : ""}`,
  upload: () => "/hochladen",
  learn: () => "/lernen",
  topic: (key: string) => `/lernen/${encodeURIComponent(key)}`,
  practice: (topic?: string) => (topic ? `/ueben?thema=${encodeURIComponent(topic)}` : "/ueben"),
  exam: () => "/pruefung",
  review: () => "/wiederholen",
  tutor: () => "/tutor",
  settings: () => "/einstellungen",
  simulator: () => "/simulator",
  progress: () => "/fortschritt",
};
