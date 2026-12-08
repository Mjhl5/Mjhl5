// Persistence adapters. Default: localStorage on this device (private, no server).
// Inside a Claude artifact, the artifact's private per-user database can be used instead (see artifactDb.ts).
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
      const slim: PersistedState = { ...state, activity: state.activity.slice(-150), chat: state.chat.slice(-30) };
      try {
        localStorage.setItem(KEY, JSON.stringify(slim));
      } catch {
        console.warn("Speichern fehlgeschlagen", e);
      }
    }
  },
  async clear() {
    localStorage.removeItem(KEY);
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
  const { settings, ...rest } = state;
  // never export the access code
  return new Blob([JSON.stringify({ ...rest, settings: { ...settings, accessCode: "" } }, null, 2)], {
    type: "application/json",
  });
}
