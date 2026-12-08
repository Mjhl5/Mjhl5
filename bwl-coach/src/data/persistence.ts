// Persistence adapters. Default: localStorage on this device (private, no server).
// The Persistence interface keeps storage swappable (e.g. a sync server later) without touching the store.
import type { PersistedState } from "./types";

export interface Persistence {
  id: string;
  load(): Promise<PersistedState | null>;
  save(state: PersistedState): Promise<void>;
  clear(): Promise<void>;
}

const KEY = "bwl-coach-state-v1";

export const localPersistence: Persistence = {
  id: "local",
  async load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as PersistedState) : null;
    } catch {
      return null;
    }
  },
  async save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // Quota exceeded: drop old activity/chat and retry once
      const slim: PersistedState = {
        ...state,
        activity: state.activity.slice(-150),
        chat: state.chat.slice(-30),
        lessons: Object.fromEntries(Object.entries(state.lessons || {}).sort((a, b) => b[1].createdAt - a[1].createdAt).slice(0, 8)),
      };
      try {
        localStorage.setItem(KEY, JSON.stringify(slim));
      } catch {
        console.warn("Speichern fehlgeschlagen", e);
      }
    }
  },
  async clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable (e.g. blocked in an embedded view) */
    }
  },
};

export const memoryPersistence = (): Persistence => {
  let data: PersistedState | null = null;
  return {
    id: "memory",
    async load() {
      return data;
    },
    async save(s) {
      data = JSON.parse(JSON.stringify(s));
    },
    async clear() {
      data = null;
    },
  };
};

export function exportState(state: PersistedState): Blob {
  // only data (no functions / UI flags), and never the access code
  const clean: PersistedState = {
    version: state.version,
    settings: { ...state.settings, accessCode: "" },
    worksheets: state.worksheets,
    topics: state.topics,
    mistakes: state.mistakes,
    activity: state.activity,
    exams: state.exams,
    chat: state.chat,
    lessons: state.lessons,
  };
  return new Blob([JSON.stringify(clean, null, 1)], { type: "application/json" });
}
