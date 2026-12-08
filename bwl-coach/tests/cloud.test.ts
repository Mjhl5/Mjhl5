// @vitest-environment jsdom
// Artifact mode: saving progress in the viewer's private Claude storage, tested against an in-memory
// stand-in for the platform's db (same call shapes: collection().doc().set/delete, onSnapshot).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canon, docsToState, hashKey, MAX_DOC_BYTES, stateToDocs } from "../src/data/cloudDocs";
import type { PersistedState } from "../src/data/types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until(fn: () => boolean, ms = 3000) {
  const t0 = Date.now();
  while (!fn()) {
    if (Date.now() - t0 > ms) throw new Error("timeout");
    await wait(10);
  }
}

// ------------------------------------------------------------------ fake platform db
type Body = Record<string, unknown>;
class FakeDb {
  docs = new Map<string, Body>(); // full path -> body
  writes: string[] = [];
  listeners: { prefix: string; next: (s: unknown) => void }[] = [];
  answer = true; // false: the store never answers (network gone)
  rejectWrites: string | null = null;

  snap(prefix: string) {
    const docs = [...this.docs.entries()]
      .filter(([p]) => p.startsWith(prefix + "/") && !p.slice(prefix.length + 1).includes("/"))
      .map(([p, b]) => ({ id: p.slice(prefix.length + 1), exists: true, data: () => Object.freeze(structuredClone(b)) }));
    return { docs, metadata: { fromCache: false, hasPendingWrites: false } };
  }
  notify() {
    for (const l of this.listeners) setTimeout(() => l.next(this.snap(l.prefix)), 5);
  }
  collection(path: string) {
    return {
      doc: (id: string) => ({
        set: async (b: Body) => {
          if (this.rejectWrites) throw { code: this.rejectWrites, message: "nope" };
          this.docs.set(path + "/" + id, structuredClone(b));
          this.writes.push("set:" + id);
          this.notify();
        },
        delete: async () => {
          this.docs.delete(path + "/" + id);
          this.writes.push("del:" + id);
          this.notify();
        },
      }),
      onSnapshot: (next: (s: unknown) => void) => {
        // a cached copy first (must be ignored), then the confirmed answer
        setTimeout(() => next({ docs: [], metadata: { fromCache: true, hasPendingWrites: false } }), 1);
        if (this.answer) {
          this.listeners.push({ prefix: path, next });
          setTimeout(() => next(this.snap(path)), 20);
        }
        return () => {};
      },
    };
  }
}

const UID = "viewer-1";
function installClaude(db: FakeDb | null) {
  (window as unknown as { claude: unknown }).claude = {
    use: async (name: string) => (name === "db" ? db : name === "user" ? { id: async () => UID } : null),
  };
}

let current: typeof import("../src/data/store") | null = null;
async function freshApp(local: PersistedState | null) {
  current?.flushSave(); // no save of an earlier test may land in this one
  vi.resetModules();
  localStorage.clear();
  if (local) localStorage.setItem("bwl-coach-state-v1", JSON.stringify(local));
  const store = await import("../src/data/store");
  await store.useStore.getState().hydrate();
  current = store;
  const sync = await import("../src/data/artifactSync");
  return { store, sync };
}

async function stateFrom(build: (s: PersistedState) => void, savedAt: number): Promise<PersistedState> {
  vi.resetModules();
  const { initialState } = await import("../src/data/store");
  const s = { ...(initialState() as PersistedState), savedAt };
  build(s);
  return s;
}

const fast = { loadTimeoutMs: 200, pushDelayMs: 20, retryMs: 50 };

beforeEach(() => localStorage.clear());
afterEach(() => {
  delete (window as unknown as { claude?: unknown }).claude;
});

// ------------------------------------------------------------------ document layout

describe("cloud document layout", () => {
  it("round-trips a state and keeps worksheet order", async () => {
    const s = await stateFrom((x) => {
      x.settings = { ...x.settings, name: "Kim", accessCode: "geheim123", serverUrl: "https://x.example" };
      x.worksheets = [{ ...x.worksheets[0], id: "ws-a", title: "A" }, ...x.worksheets];
      x.lessons = { "t:break-even": { topicName: "Break-even", area: "kosten", createdAt: 1 } as unknown as PersistedState["lessons"][string] };
      x.chat = [{ role: "user", content: "Hallo" } as PersistedState["chat"][number]];
    }, 1234);
    const { docs, meta, skipped } = stateToDocs(s);
    expect(skipped).toEqual([]);
    expect(meta.savedAt).toBe(1234);
    for (const id of docs.keys()) expect(id).toMatch(/^[A-Za-z0-9_\-.~:@+]+$/);
    // the access code never goes into the account store
    expect(docs.get("settings")!.v).not.toContain("geheim123");
    const list = [...docs.entries(), ["meta", meta] as const].map(([id, d]) => ({ id, data: JSON.parse(JSON.stringify(d)) }));
    const back = docsToState(list)!;
    expect(back.savedAt).toBe(1234);
    expect(back.worksheets.map((w) => w.id)).toEqual(s.worksheets.map((w) => w.id));
    expect(back.lessons["t:break-even"].topicName).toBe("Break-even");
    expect(back.chat).toHaveLength(1);
    expect(back.settings.name).toBe("Kim");
  });

  it("built-in worksheet fits into one document", async () => {
    const s = await stateFrom(() => {}, 1);
    const { docs } = stateToDocs(s);
    const ws = [...docs.values()].find((d) => d.k === "ws")!;
    expect(new TextEncoder().encode(JSON.stringify(ws)).length).toBeLessThan(MAX_DOC_BYTES);
  });

  it("shortens a huge chat and skips an oversized worksheet", async () => {
    const big = "x".repeat(5000);
    const s = await stateFrom((x) => {
      x.chat = Array.from({ length: 60 }, () => ({ role: "assistant", content: big }) as PersistedState["chat"][number]);
      x.worksheets = [{ ...x.worksheets[0], id: "huge", title: "Riesig", notes: [big.repeat(60)] }];
    }, 5);
    const { docs, meta, skipped } = stateToDocs(s);
    expect(JSON.parse(docs.get("chat")!.v).length).toBeLessThan(60);
    expect(skipped).toEqual(["Aufgabenblatt „Riesig“"]);
    expect(meta.ids).not.toContain("ws_" + hashKey("huge"));
  });

  it("ignores documents not listed in meta and broken JSON", () => {
    expect(docsToState([{ id: "settings", data: { k: "settings", key: "", v: "{}" } }])).toBeNull();
    const st = docsToState([
      { id: "meta", data: { k: "meta", savedAt: 9, version: 2, ids: ["chat", "topics"] } },
      { id: "chat", data: { k: "chat", key: "", v: "{kaputt" } },
      { id: "topics", data: { k: "topics", key: "", v: '{"a":{"topicId":"a"}}' } },
      { id: "ws_x", data: { k: "ws", key: "x", v: '{"id":"x","tasks":[]}' } },
    ])!;
    expect(st.chat).toEqual([]);
    expect(Object.keys(st.topics)).toEqual(["a"]);
    expect(st.worksheets).toEqual([]);
  });

  it("canon ignores key order", () => {
    expect(canon({ a: 1, b: "x" })).toBe(canon({ b: "x", a: 1 }));
  });
});

// ------------------------------------------------------------------ sync behaviour

describe("artifact sync", () => {
  it("stores nothing for an untouched fresh start, then saves after a change", async () => {
    const db = new FakeDb();
    installClaude(db);
    const { store, sync } = await freshApp(null);
    await sync.startArtifactSync(fast);
    await until(() => sync.useSync.getState().state === "on");
    await wait(80);
    expect(db.writes).toEqual([]);

    store.useStore.getState().updateSettings({ name: "Kim" });
    await until(() => db.docs.has(`data/users/${UID}/meta`));
    expect(db.writes.at(-1)).toBe("set:meta"); // meta is written last
    const saved = docsToState([...db.docs.entries()].map(([p, b]) => ({ id: p.split("/").pop()!, data: b })))!;
    expect(saved.settings.name).toBe("Kim");

    // a second change rewrites only what changed (+ meta)
    db.writes = [];
    store.useStore.getState().updateSettings({ name: "Kim B." });
    await until(() => db.writes.includes("set:meta"));
    expect(db.writes.sort()).toEqual(["set:meta", "set:settings"]);
  });

  it("loads the stored progress on a new device", async () => {
    const db = new FakeDb();
    const remote = await stateFrom((x) => (x.settings = { ...x.settings, name: "Vom PC" }), 5000);
    const { docs, meta } = stateToDocs(remote);
    for (const [id, d] of docs) db.docs.set(`data/users/${UID}/${id}`, { ...d });
    db.docs.set(`data/users/${UID}/meta`, { ...meta });
    installClaude(db);
    const { store, sync } = await freshApp(null);
    await sync.startArtifactSync(fast);
    await until(() => store.useStore.getState().settings.name === "Vom PC");
    await wait(80);
    expect(db.writes.filter((w) => w !== "set:ws_" + hashKey("builtin-lg5-ue12-13"))).toEqual([]);
  });

  it("newer progress in this browser wins and is uploaded", async () => {
    const db = new FakeDb();
    const remote = await stateFrom((x) => (x.settings = { ...x.settings, name: "Alt" }), 1000);
    const { docs, meta } = stateToDocs(remote);
    for (const [id, d] of docs) db.docs.set(`data/users/${UID}/${id}`, { ...d });
    db.docs.set(`data/users/${UID}/meta`, { ...meta });
    const local = await stateFrom((x) => (x.settings = { ...x.settings, name: "Neu" }), 9000);
    installClaude(db);
    const { store, sync } = await freshApp(local);
    await sync.startArtifactSync(fast);
    await until(() => (db.docs.get(`data/users/${UID}/meta`)?.savedAt as number) === 9000);
    expect(store.useStore.getState().settings.name).toBe("Neu");
    expect(JSON.parse(db.docs.get(`data/users/${UID}/settings`)!.v as string).name).toBe("Neu");
  });

  it("takes over changes saved on another device while open", async () => {
    const db = new FakeDb();
    installClaude(db);
    const { store, sync } = await freshApp(null);
    await sync.startArtifactSync(fast);
    await until(() => sync.useSync.getState().state === "on");
    const other = await stateFrom((x) => (x.settings = { ...x.settings, name: "iPhone" }), Date.now() + 1000);
    const { docs, meta } = stateToDocs(other);
    for (const [id, d] of docs) db.docs.set(`data/users/${UID}/${id}`, { ...d });
    db.docs.set(`data/users/${UID}/meta`, { ...meta });
    db.notify();
    await until(() => store.useStore.getState().settings.name === "iPhone");
  });

  it("writes nothing when the store does not answer", async () => {
    const db = new FakeDb();
    db.answer = false;
    installClaude(db);
    const { store, sync } = await freshApp(null);
    await sync.startArtifactSync(fast);
    store.useStore.getState().updateSettings({ name: "Kim" });
    await until(() => sync.useSync.getState().state === "unreachable");
    await wait(100);
    expect(db.writes).toEqual([]);
    // the browser copy still has it
    await until(() => JSON.parse(localStorage.getItem("bwl-coach-state-v1") ?? "{}").settings?.name === "Kim");
  });

  it("stops quietly when saving is not allowed", async () => {
    const db = new FakeDb();
    db.rejectWrites = "invalid_argument";
    installClaude(db);
    const { store, sync } = await freshApp(null);
    await sync.startArtifactSync(fast);
    await until(() => sync.useSync.getState().state === "on");
    store.useStore.getState().updateSettings({ name: "Kim" });
    await until(() => sync.useSync.getState().state === "readonly");
  });

  it("stays local when there is no Claude storage", async () => {
    installClaude(null);
    const { sync } = await freshApp(null);
    await sync.startArtifactSync(fast);
    expect(sync.useSync.getState().state).toBe("off");
  });
});
