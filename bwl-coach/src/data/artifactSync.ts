// Artifact mode: keeps the progress in the viewer's private area of the Claude account
// (db collection data/users/<id>), so it is the same on PC and iPhone. The browser copy stays
// as a fast start and as a fallback. Nothing is written before the stored copy has been read.
import { create } from "zustand";
import { toast } from "../components/ui";
import { canon, docsToState, stateToDocs } from "./cloudDocs";
import { applyExternalState, currentSnapshot, saveInfo, useStore } from "./store";

export type SyncState = "off" | "loading" | "on" | "unreachable" | "readonly" | "error";
interface SyncStatus {
  state: SyncState;
  note: string;
  lastSync: number;
}
export const useSync = create<SyncStatus>()(() => ({ state: "off", note: "", lastSync: 0 }));
const setSync = (p: Partial<SyncStatus>) => useSync.setState(p);

// Minimal shapes of the platform's db/user capabilities (only what is used here).
interface DbError {
  code?: string;
  message?: string;
}
interface DocSnap {
  id: string;
  exists: boolean;
  data(): Record<string, unknown> | undefined;
}
interface QuerySnap {
  docs: DocSnap[];
  metadata: { fromCache: boolean; hasPendingWrites: boolean };
}
interface DocRef {
  set(data: Record<string, unknown>): Promise<void>;
  delete(): Promise<void>;
}
interface CollectionRef {
  doc(id: string): DocRef;
  onSnapshot(next: (s: QuerySnap) => void, error?: (e: DbError) => void): () => void;
}
interface Db {
  collection(path: string): CollectionRef;
}
interface UserCap {
  id(): Promise<string | null>;
}

async function use<T>(name: string): Promise<T | null> {
  try {
    return ((await window.claude?.use(name)) as T | null) ?? null;
  } catch {
    return null;
  }
}

let started = false;

/** Timings can be shortened for tests. */
export async function startArtifactSync(opts: { loadTimeoutMs?: number; pushDelayMs?: number; retryMs?: number } = {}): Promise<void> {
  const LOAD_TIMEOUT_MS = opts.loadTimeoutMs ?? 10_000;
  const PUSH_DELAY_MS = opts.pushDelayMs ?? 1_500;
  const RETRY_MS = opts.retryMs ?? 20_000;
  if (started || typeof window.claude?.use !== "function") return;
  started = true;
  setSync({ state: "loading", note: "" });

  // While the store has not answered, nothing is written; after 10 s the page says so (and keeps waiting).
  let loaded = false;
  const timer = setTimeout(() => {
    if (!loaded) setSync({ state: "unreachable", note: "Dein Claude-Speicher antwortet gerade nicht. Dein Fortschritt bleibt vorerst nur in diesem Browser." });
  }, LOAD_TIMEOUT_MS);

  const [db, user] = await Promise.all([use<Db>("db"), use<UserCap>("user")]);
  let uid: string | null = null;
  try {
    uid = (await user?.id()) ?? null;
  } catch {
    uid = null;
  }
  if (!db || !uid) {
    clearTimeout(timer);
    setSync({ state: "off", note: "" });
    return;
  }
  const col = db.collection("data/users/" + uid);

  const known = new Map<string, string>(); // what the store holds, per document (canonical text)
  let syncedAt = 0; // time stamp of the state the store holds
  let disabled = false;
  let pushing = false;
  let again = false;
  let pushTimer: ReturnType<typeof setTimeout> | null = null;
  let skippedNoted = "";

  const remember = (docs: DocSnap[]) => {
    known.clear();
    for (const d of docs) if (d.exists) known.set(d.id, canon(d.data()));
  };

  const stop = (state: SyncState, note: string) => {
    disabled = true;
    setSync({ state, note });
  };

  const push = async (): Promise<void> => {
    if (disabled) return;
    if (pushing) {
      again = true;
      return;
    }
    const snap = currentSnapshot();
    if (!snap.savedAt) return; // never store untouched starter data
    pushing = true;
    try {
      const { docs, meta, skipped } = stateToDocs(snap);
      for (const [id, body] of docs) {
        const c = canon(body as unknown as Record<string, unknown>);
        if (known.get(id) === c) continue;
        await col.doc(id).set(body as unknown as Record<string, unknown>);
        known.set(id, c);
      }
      for (const id of [...known.keys()]) {
        if (id === "meta" || docs.has(id)) continue;
        await col.doc(id).delete();
        known.delete(id);
      }
      const mc = canon(meta as unknown as Record<string, unknown>);
      if (known.get("meta") !== mc) {
        await col.doc("meta").set(meta as unknown as Record<string, unknown>);
        known.set("meta", mc);
      }
      syncedAt = Math.max(syncedAt, meta.savedAt);
      const note = skipped.length ? `Zu groß für den Claude-Speicher, nur in diesem Browser: ${skipped.join(", ")}.` : "";
      setSync({ state: "on", note, lastSync: Date.now() });
      if (note && note !== skippedNoted) {
        skippedNoted = note;
        toast("Ein Teil ist zu groß zum Synchronisieren (siehe Einstellungen)");
      }
    } catch (e) {
      const code = (e as DbError)?.code ?? "unavailable";
      if (code === "invalid_argument") stop("readonly", "Speichern im Claude-Konto ist hier nicht erlaubt. Dein Fortschritt bleibt in diesem Browser.");
      else if (code === "quota_exceeded") stop("error", "Dein Claude-Speicher für diese App ist voll. Lösche alte Aufgabenblätter, dann klappt es wieder.");
      else if (code === "revoked" || code === "not_granted" || code.startsWith("capability_")) stop("off", "");
      else {
        // transient (unavailable / resource_exhausted): try again a little later
        setSync({ state: "error", note: "Speichern im Claude-Konto hat gerade nicht geklappt. Neuer Versuch folgt automatisch." });
        schedulePush(RETRY_MS);
      }
    } finally {
      pushing = false;
      if (again) {
        again = false;
        schedulePush();
      }
    }
  };

  const schedulePush = (ms = PUSH_DELAY_MS) => {
    if (disabled) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      void push();
    }, ms);
  };

  const begin = (snap: QuerySnap) => {
    loaded = true;
    clearTimeout(timer);
    remember(snap.docs);
    const remote = docsToState(snap.docs.map((d) => ({ id: d.id, data: d.exists ? d.data() : undefined })));
    const local = saveInfo();
    syncedAt = remote?.savedAt ?? 0;
    // The stored copy wins if this browser had nothing saved at start, or if it is newer.
    if (remote && (!local.hadSavedState || (remote.savedAt ?? 0) > local.savedAt)) {
      applyExternalState(remote);
      toast("Fortschritt aus deinem Claude-Konto geladen");
    }
    setSync({ state: "on", note: "", lastSync: Date.now() });
    useStore.subscribe(() => schedulePush());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && pushTimer) {
        clearTimeout(pushTimer);
        pushTimer = null;
        void push();
      }
    });
    schedulePush(0);
  };

  // Changes saved on another device while this page is open.
  const onRemote = (snap: QuerySnap) => {
    const meta = snap.docs.find((d) => d.id === "meta" && d.exists)?.data();
    const at = typeof meta?.savedAt === "number" ? meta.savedAt : 0;
    if (at <= syncedAt) return; // our own write, or nothing new
    if (pushing || saveInfo().savedAt > syncedAt) return; // unsaved local changes win
    const remote = docsToState(snap.docs.map((d) => ({ id: d.id, data: d.exists ? d.data() : undefined })));
    if (!remote) return;
    remember(snap.docs);
    syncedAt = at;
    applyExternalState(remote);
    toast("Neuer Stand von deinem anderen Gerät übernommen");
  };

  col.onSnapshot(
    (snap) => {
      // Only a confirmed answer counts: a cached copy can be old or incomplete.
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      if (!loaded) begin(snap);
      else onRemote(snap);
    },
    (err) => {
      if (!loaded) {
        clearTimeout(timer);
        loaded = true;
        stop("error", "Dein Claude-Speicher ist gerade nicht erreichbar. Dein Fortschritt bleibt vorerst nur in diesem Browser.");
      } else if (err?.code === "revoked") {
        stop("off", "");
      }
      // other errors after start: live updates stop, saving keeps working (or reports its own errors)
    },
  );
}
