// AI provider abstraction.
//  - "server": our own proxy (/api/ai) that holds the Anthropic API key (Vercel or `npm start`)
//  - "artifact": inside a Claude artifact the viewer's own Claude account answers (window.claude.use("sample"))
// The rest of the app only calls `callAi` / `callAiJson` and never sees which one is active.
import { create } from "zustand";
import { BASE_SYSTEM_PROMPT, JSON_RULES } from "../../shared/basePrompt.js";
import type { Settings } from "../data/types";

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiCall {
  instructions: string; // task-specific system instructions
  messages: AiMessage[]; // must end with a user message
  images?: Blob[];
  schema?: Record<string, unknown>; // JSON mode when set
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
  onText?: (text: string) => void; // whole text so far
  signal?: AbortSignal;
  /** Chat turns and "another example" must not be replayed from cache (artifact provider). */
  fresh?: boolean;
}

export interface AiResult {
  text: string;
  truncated: boolean;
}

export class AiError extends Error {
  code: string;
  partial?: string;
  constructor(code: string, message: string, partial?: string) {
    super(message);
    this.code = code;
    this.partial = partial;
  }
}

export interface AiProvider {
  kind: "server" | "artifact";
  label: string;
  images: boolean;
  maxImagesPerCall: number;
  call(req: AiCall): Promise<AiResult>;
}

// ---------------------------------------------------------------- server provider

function apiUrl(settings: Settings): string {
  const base = settings.serverUrl.trim().replace(/\/+$/, "");
  return `${base}/api/ai`;
}

async function blobToBase64(b: Blob): Promise<string> {
  const buf = new Uint8Array(await b.arrayBuffer());
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < buf.length; i += chunk) bin += String.fromCharCode(...buf.subarray(i, i + chunk));
  return btoa(bin);
}

function imageType(b: Blob): string {
  return ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(b.type) ? b.type : "image/jpeg";
}

export function serverProvider(getSettings: () => Settings, model = ""): AiProvider {
  return {
    kind: "server",
    label: model ? `Eigener Server (${model})` : "Eigener Server",
    images: true,
    maxImagesPerCall: 8, // keeps requests below the 4.5 MB body limit of serverless hosts
    async call(req) {
      const settings = getSettings();
      const images = req.images?.length
        ? await Promise.all(req.images.map(async (b) => ({ mediaType: imageType(b), data: await blobToBase64(b) })))
        : [];
      let res: Response;
      try {
        res = await fetch(apiUrl(settings), {
          method: "POST",
          headers: { "content-type": "application/json", ...(settings.accessCode ? { "x-access-code": settings.accessCode } : {}) },
          body: JSON.stringify({
            mode: req.schema ? "json" : "text",
            instructions: req.instructions,
            messages: req.messages,
            images,
            schema: req.schema,
            effort: req.effort ?? settings.effort,
            maxTokens: req.maxTokens,
          }),
          signal: req.signal,
        });
      } catch (e) {
        if (req.signal?.aborted) throw new AiError("cancelled", "Abgebrochen.");
        throw new AiError("network", "Keine Verbindung zum Server. Bist du online?");
      }
      if (!res.ok) {
        let msg = `Serverfehler ${res.status}`;
        try {
          const j = await res.json();
          if (j?.error) msg = j.error;
        } catch {
          /* ignore */
        }
        const code = res.status === 401 ? "needs_code" : res.status === 403 ? "forbidden" : res.status === 429 ? "rate_limited" : res.status === 413 ? "too_large" : "http";
        throw new AiError(code, msg);
      }
      if (!res.body) throw new AiError("http", "Leere Antwort vom Server.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let text = "";
      let truncated = false;
      let error: AiError | null = null;
      const handle = (line: string) => {
        if (!line.trim()) return;
        let ev: { type: string; text?: string; code?: string; message?: string; stopReason?: string };
        try {
          ev = JSON.parse(line);
        } catch {
          return;
        }
        if (ev.type === "delta" && ev.text) {
          text += ev.text;
          req.onText?.(text);
        } else if (ev.type === "error") {
          error = new AiError(ev.code || "upstream", ev.message || "Unbekannter Fehler.", text);
        } else if (ev.type === "done") {
          truncated = ev.stopReason === "max_tokens";
        }
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            handle(buffer.slice(0, nl));
            buffer = buffer.slice(nl + 1);
          }
        }
        handle(buffer);
      } catch {
        if (req.signal?.aborted) throw new AiError("cancelled", "Abgebrochen.", text);
        throw new AiError("network", "Die Verbindung wurde unterbrochen.", text);
      }
      if (error) throw error;
      if (!text.trim()) throw new AiError("empty", "Die KI hat keine Antwort geliefert.");
      return { text, truncated };
    },
  };
}

export async function checkServer(
  settings: Settings,
): Promise<{ ok: boolean; configured: boolean; needsCode: boolean; codeOk?: boolean; model: string } | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    const headers: Record<string, string> = settings.accessCode ? { "x-access-code": settings.accessCode } : {};
    const res = await fetch(apiUrl(settings), { signal: ctl.signal, cache: "no-store", headers });
    clearTimeout(t);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("json")) return null; // e.g. static host returned index.html
    const j = await res.json();
    return j && j.ok ? j : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- artifact provider (Claude viewer)

interface SampleError {
  code: string;
  message: string;
  text?: string;
}
type SampleFn = ((
  input: string | AiMessage[],
  opts?: Record<string, unknown>,
) => Promise<{ text: string; truncated: boolean }>) & { limits?: () => Promise<{ images?: { maxCount: number } }> };

declare global {
  interface Window {
    claude?: { use: (name: string) => Promise<unknown> };
  }
}

export function inArtifact(): boolean {
  return typeof window !== "undefined" && typeof window.claude?.use === "function";
}

export async function artifactProvider(): Promise<AiProvider | null> {
  if (!inArtifact()) return null;
  let sample: SampleFn | null = null;
  try {
    sample = (await Promise.race([
      window.claude!.use("sample"),
      new Promise((r) => setTimeout(() => r(null), 15000)),
    ])) as SampleFn | null;
  } catch {
    sample = null;
  }
  if (!sample) return null;
  let maxImages = 0;
  try {
    const lim = await sample.limits?.();
    maxImages = lim?.images?.maxCount ?? 0;
  } catch {
    maxImages = 0;
  }
  const fn = sample;
  return {
    kind: "artifact",
    label: "Dein Claude-Konto",
    images: maxImages > 0,
    maxImagesPerCall: Math.max(maxImages, 0),
    async call(req) {
      // No system role here: the standing rules go into a leading user turn.
      const rules = [
        BASE_SYSTEM_PROMPT,
        req.instructions,
        req.schema ? `${JSON_RULES}\nJSON-Schema der Antwort:\n${JSON.stringify(req.schema)}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");
      const turns: AiMessage[] = [{ role: "user", content: `[Anweisungen für dich als Tutor]\n${rules}` }, ...req.messages];
      const opts: Record<string, unknown> = {
        onText: ({ text }: { text: string }) => req.onText?.(text),
        signal: req.signal,
        modelTier: req.effort === "high" ? "complex" : "default",
      };
      if (req.fresh) opts.cache = false;
      if (req.images?.length && maxImages > 0) opts.images = req.images.slice(0, maxImages);
      try {
        const r = await fn(turns, opts);
        return { text: r.text, truncated: r.truncated };
      } catch (e) {
        const err = e as SampleError;
        const map: Record<string, string> = {
          not_granted: "Du hast der App den Zugriff auf Claude nicht erlaubt.",
          rate_limited: "Gerade zu viele Anfragen – bitte später erneut versuchen.",
          refused: "Die KI hat diese Anfrage abgelehnt. Formuliere sie bitte anders.",
          prompt_too_large: "Zu viel Text auf einmal – wähle weniger Seiten aus.",
          session_expired: "Bitte melde dich bei Claude erneut an.",
          cancelled: "Abgebrochen.",
        };
        throw new AiError(err?.code || "upstream", map[err?.code] || err?.message || "KI-Fehler.", err?.text);
      }
    },
  };
}

// ---------------------------------------------------------------- status store + detection

export type AiState = "checking" | "ready" | "off" | "unavailable" | "needs-code";

interface AiStatus {
  state: AiState;
  provider: AiProvider | null;
  message: string;
  setStatus: (s: Partial<Omit<AiStatus, "setStatus">>) => void;
}

export const useAi = create<AiStatus>()((set) => ({
  state: "checking",
  provider: null,
  message: "",
  setStatus: (s) => set(s),
}));

let detectRun = 0;

/** Detects which AI provider can be used with the current settings and updates `useAi`. */
export async function detectAi(getSettings: () => Settings): Promise<void> {
  const run = ++detectRun;
  const settings = getSettings();
  const set = (s: Partial<Omit<AiStatus, "setStatus">>) => {
    if (run === detectRun) useAi.getState().setStatus(s);
  };
  if (settings.aiMode === "off") return set({ state: "off", provider: null, message: "KI ist in den Einstellungen ausgeschaltet." });
  set({ state: "checking", provider: null, message: "KI-Verbindung wird geprüft …" });

  if (settings.aiMode === "artifact" || (settings.aiMode === "auto" && inArtifact())) {
    const p = await artifactProvider();
    if (p) return set({ state: "ready", provider: p, message: "" });
    if (settings.aiMode === "artifact") {
      return set({ state: "unavailable", provider: null, message: "Claude ist hier nicht verfügbar (die App läuft nicht als Claude-Artefakt)." });
    }
    // Inside an artifact there is no server at the page's own address: only ask one that was set explicitly.
    if (inArtifact() && !settings.serverUrl.trim()) {
      return set({
        state: "unavailable",
        provider: null,
        message: "Die KI über dein Claude-Konto ist gerade nicht erreichbar (bist du angemeldet?). Die eingebauten Lerninhalte funktionieren trotzdem vollständig.",
      });
    }
  }
  const health = await checkServer(settings);
  if (!health) {
    return set({
      state: "unavailable",
      provider: null,
      message: "Kein KI-Server erreichbar. Die eingebauten Lerninhalte funktionieren trotzdem vollständig.",
    });
  }
  if (!health.configured) {
    return set({ state: "unavailable", provider: null, message: "Der Server hat keinen API-Schlüssel (ANTHROPIC_API_KEY fehlt)." });
  }
  if (health.needsCode && !settings.accessCode) {
    return set({ state: "needs-code", provider: null, message: "Bitte gib in den Einstellungen den Zugangscode ein." });
  }
  if (health.needsCode && health.codeOk === false) {
    return set({ state: "needs-code", provider: null, message: "Der Zugangscode ist falsch. Prüfe ihn in den Einstellungen." });
  }
  set({ state: "ready", provider: serverProvider(getSettings, health.model), message: "" });
}

// ---------------------------------------------------------------- helpers used by the app

export function aiReady(): boolean {
  return useAi.getState().state === "ready" && !!useAi.getState().provider;
}

export async function callAi(req: AiCall): Promise<AiResult> {
  const p = useAi.getState().provider;
  if (!p) throw new AiError("no_ai", useAi.getState().message || "Keine KI verfügbar.");
  try {
    return await p.call(req);
  } catch (e) {
    if (e instanceof AiError && e.code === "needs_code") {
      useAi.getState().setStatus({ state: "needs-code", provider: null, message: e.message });
    }
    throw e;
  }
}

/** Tolerant JSON parsing: whole text, fenced block, or first { … last }. */
export function parseJsonLoose(text: string): unknown {
  const t = text.trim();
  try {
    return JSON.parse(t);
  } catch {
    /* continue */
  }
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) {
    try {
      return JSON.parse(fence[1]);
    } catch {
      /* continue */
    }
  }
  const a = t.indexOf("{");
  const b = t.lastIndexOf("}");
  if (a >= 0 && b > a) {
    try {
      return JSON.parse(t.slice(a, b + 1));
    } catch {
      /* continue */
    }
  }
  throw new AiError("invalid_json", "Die Antwort der KI konnte nicht gelesen werden. Bitte erneut versuchen.");
}

export async function callAiJson<T>(req: AiCall & { schema: Record<string, unknown> }, normalize: (raw: unknown) => T): Promise<T> {
  const r = await callAi(req);
  if (r.truncated) throw new AiError("truncated", "Die Antwort war zu lang und wurde abgeschnitten. Bitte weniger auf einmal anfragen.");
  return normalize(parseJsonLoose(r.text));
}
