// How the saved state is laid out as documents in the Claude account's private store (artifact mode).
// One document per part of the state, one per worksheet and one per lesson, so a change rewrites only
// the parts it touched and no document grows past the store's size limit. "meta" is written last and
// lists the documents that belong to the saved state, with its time stamp.
import type { PersistedState } from "./types";

/** Body of one stored document. `v` holds the part as JSON text, so any content fits the store's rules. */
export interface PartDoc {
  k: string; // kind: settings | topics | mistakes | activity | exams | chat | ws | l
  key: string; // worksheet id / lesson key; "" for single parts
  v: string;
}
export interface MetaDoc {
  k: "meta";
  savedAt: number;
  version: number;
  ids: string[];
}

/** Keep each document well under the store's 256 KiB limit. */
export const MAX_DOC_BYTES = 240_000;
const SINGLES = ["settings", "topics", "mistakes", "activity", "exams", "chat"] as const;

const enc = new TextEncoder();
const bytes = (s: string) => enc.encode(s).length;

/** Short stable id for any key (document ids allow only a few characters). */
export function hashKey(str: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9747b28c;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

/** Order-independent text form of a document body, to tell whether it changed. */
export function canon(body: Record<string, unknown> | undefined): string {
  if (!body) return "";
  return JSON.stringify(
    Object.keys(body)
      .sort()
      .map((k) => [k, body[k]]),
  );
}

function part(k: string, key: string, value: unknown): PartDoc {
  return { k, key, v: JSON.stringify(value) };
}

/** Split a state into documents. Parts that cannot be made small enough stay in this browser only. */
export function stateToDocs(s: PersistedState): { docs: Map<string, PartDoc>; meta: MetaDoc; skipped: string[] } {
  const docs = new Map<string, PartDoc>();
  const skipped: string[] = [];
  const put = (id: string, d: PartDoc, label: string) => {
    if (bytes(JSON.stringify(d)) <= MAX_DOC_BYTES) docs.set(id, d);
    else skipped.push(label);
  };

  for (const k of SINGLES) {
    let value: unknown = s[k];
    if (k === "settings") value = { ...s.settings, accessCode: "", serverUrl: "" }; // no secrets in the account store
    let d = part(k, "", value);
    // the growing lists get shortened until they fit
    if (k === "activity" || k === "chat") {
      const list = (k === "activity" ? s.activity : s.chat) ?? [];
      for (const keep of [300, 150, 60, 30, 10]) {
        if (bytes(JSON.stringify(d)) <= MAX_DOC_BYTES) break;
        d = part(k, "", list.slice(-keep));
      }
    }
    put(k, d, k);
  }
  for (const ws of s.worksheets ?? []) put("ws_" + hashKey(ws.id), part("ws", ws.id, ws), `Aufgabenblatt „${ws.title}“`);
  for (const [key, lesson] of Object.entries(s.lessons ?? {})) put("l_" + hashKey(key), part("l", key, lesson), `Lektion „${lesson.topicName}“`);

  const meta: MetaDoc = { k: "meta", savedAt: s.savedAt ?? 0, version: s.version, ids: [...docs.keys()] };
  return { docs, meta, skipped };
}

function parse(v: unknown): unknown {
  if (typeof v !== "string") return undefined;
  try {
    return JSON.parse(v);
  } catch {
    return undefined;
  }
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Rebuild a state from stored documents; null when nothing (complete) is stored. */
export function docsToState(list: { id: string; data: Record<string, unknown> | undefined }[]): PersistedState | null {
  const byId = new Map(list.filter((d) => d.data).map((d) => [d.id, d.data!]));
  const meta = byId.get("meta");
  if (!meta || meta.k !== "meta" || !Array.isArray(meta.ids)) return null;

  const out: PersistedState = {
    version: typeof meta.version === "number" ? meta.version : 1,
    savedAt: typeof meta.savedAt === "number" ? meta.savedAt : 0,
    settings: {} as PersistedState["settings"],
    worksheets: [],
    topics: {},
    mistakes: [],
    activity: [],
    exams: [],
    chat: [],
    lessons: {},
  };
  for (const id of meta.ids) {
    const d = typeof id === "string" ? byId.get(id) : undefined;
    if (!d) continue;
    const value = parse(d.v);
    if (value === undefined) continue;
    switch (d.k) {
      case "settings":
        if (isObj(value)) out.settings = value as unknown as PersistedState["settings"];
        break;
      case "topics":
        if (isObj(value)) out.topics = value as PersistedState["topics"];
        break;
      case "mistakes":
      case "activity":
      case "exams":
      case "chat":
        if (Array.isArray(value)) (out as unknown as Record<string, unknown>)[d.k] = value;
        break;
      case "ws":
        if (isObj(value) && typeof value.id === "string" && Array.isArray(value.tasks)) out.worksheets.push(value as unknown as PersistedState["worksheets"][number]);
        break;
      case "l":
        if (isObj(value) && typeof d.key === "string") out.lessons[d.key] = value as unknown as PersistedState["lessons"][string];
        break;
    }
  }
  return out;
}
