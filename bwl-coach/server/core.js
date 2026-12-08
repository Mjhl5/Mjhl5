// @ts-check
// Server-side AI proxy, shared by the local Node server (server/server.js) and the Vercel function (api/ai.js).
// - keeps the Anthropic API key on the server (it never reaches the browser)
// - checks the access code (timing-safe) and rate-limits per IP
// - validates the request and streams the answer back as NDJSON lines:
//   {"type":"delta","text":"..."}  …  {"type":"done",...} | {"type":"error","code":"...","message":"..."}
// Plain JavaScript (with JSDoc types) so it runs unchanged on every Node host.
import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";
import { BASE_SYSTEM_PROMPT, JSON_RULES } from "../shared/basePrompt.js";

/** @typedef {"image/jpeg"|"image/png"|"image/webp"|"image/gif"} ImageType */
/** @typedef {{ mediaType: ImageType, data: string }} AiImage */
/**
 * @typedef {Object} AiRequestBody
 * @property {"json"|"text"} mode
 * @property {string} instructions
 * @property {{ role: "user"|"assistant", content: string }[]} messages
 * @property {AiImage[]} images
 * @property {Record<string, unknown> | undefined} schema
 * @property {"low"|"medium"|"high"} effort
 * @property {number} maxTokens
 */
/**
 * @typedef {{ type: "delta", text: string }
 *   | { type: "done", stopReason: string | null, model: string, usage: { input: number, output: number } }
 *   | { type: "error", code: string, message: string }} AiEvent
 */
/**
 * @typedef {Object} ServerConfig
 * @property {string | undefined} apiKey
 * @property {string | undefined} accessCode
 * @property {string} model
 * @property {boolean} [signIn] local server only: no key, but the developer is signed in with `ant auth login`
 */

export const DEFAULT_MODEL = "claude-opus-5-5";

/** @param {Record<string, string | undefined>} [env] @returns {ServerConfig} */
export function readConfig(env = process.env) {
  return {
    apiKey: env.ANTHROPIC_API_KEY || undefined,
    accessCode: env.APP_ACCESS_CODE || undefined,
    model: env.AI_MODEL || DEFAULT_MODEL,
  };
}

export const LIMITS = {
  // Vercel caps request bodies at 4.5 MB; the client splits uploads into batches below this.
  maxBodyBytes: 12 * 1024 * 1024,
  maxImages: 20,
  maxMessages: 80,
  maxTextChars: 400_000,
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Models that support the server-side fallback ("default" chain) when the requested model declines.
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1", "claude-opus-5"]);

/**
 * @param {ServerConfig} cfg
 * @param {string | null | undefined} provided
 * @param {boolean} isLoopback
 * @returns {{ ok: true } | { ok: false, status: number, message: string }}
 */
export function checkAccess(cfg, provided, isLoopback) {
  if (!cfg.accessCode) {
    // Without an access code only requests from this computer are allowed (local use).
    if (isLoopback) return { ok: true };
    return {
      ok: false,
      status: 403,
      message: "Auf dem Server ist kein APP_ACCESS_CODE gesetzt. Aus Sicherheitsgründen ist die KI dann nur auf diesem Computer nutzbar.",
    };
  }
  const a = Buffer.from(String(provided || ""));
  const b = Buffer.from(cfg.accessCode);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, message: "Zugangscode falsch oder fehlt. Trage ihn in den Einstellungen ein." };
  }
  return { ok: true };
}

/**
 * Validates and normalises an incoming request body. Throws an Error with a German message on invalid input.
 * @param {unknown} raw
 * @returns {AiRequestBody}
 */
export function validateBody(raw) {
  if (!raw || typeof raw !== "object") throw new Error("Ungültige Anfrage.");
  const b = /** @type {Record<string, unknown>} */ (raw);
  const mode = b.mode === "json" ? "json" : "text";
  const instructions = typeof b.instructions === "string" ? b.instructions : "";
  const messages = Array.isArray(b.messages) ? b.messages : [];
  if (!messages.length) throw new Error("Keine Nachricht übergeben.");
  if (messages.length > LIMITS.maxMessages) throw new Error("Zu viele Nachrichten in einer Anfrage.");
  let chars = instructions.length;
  /** @type {AiRequestBody["messages"]} */
  const clean = messages.map((m) => {
    const mm = /** @type {Record<string, unknown>} */ (m && typeof m === "object" ? m : {});
    const role = mm.role === "assistant" ? "assistant" : "user";
    const content = typeof mm.content === "string" ? mm.content : "";
    chars += content.length;
    return { role, content };
  });
  if (clean[clean.length - 1].role !== "user") throw new Error("Die letzte Nachricht muss vom Schüler kommen.");
  if (clean.some((m) => !m.content.trim())) throw new Error("Leere Nachricht.");
  if (chars > LIMITS.maxTextChars) throw new Error("Der Text ist zu lang. Wähle weniger Seiten aus.");
  const imagesRaw = Array.isArray(b.images) ? b.images : [];
  if (imagesRaw.length > LIMITS.maxImages) throw new Error(`Höchstens ${LIMITS.maxImages} Bilder pro Anfrage.`);
  /** @type {AiImage[]} */
  const images = imagesRaw.map((img) => {
    const i = /** @type {Record<string, unknown>} */ (img && typeof img === "object" ? img : {});
    if (typeof i.data !== "string" || !i.data || typeof i.mediaType !== "string" || !IMAGE_TYPES.includes(i.mediaType)) {
      throw new Error("Ungültiges Bildformat.");
    }
    return { mediaType: /** @type {ImageType} */ (i.mediaType), data: i.data };
  });
  const effort = b.effort === "low" || b.effort === "high" ? b.effort : "medium";
  const maxTokens = typeof b.maxTokens === "number" && Number.isFinite(b.maxTokens) ? Math.round(Math.min(Math.max(b.maxTokens, 1024), 64000)) : 32000;
  const schema = mode === "json" && b.schema && typeof b.schema === "object" ? /** @type {Record<string, unknown>} */ (b.schema) : undefined;
  return { mode, instructions, messages: clean, images, schema, effort, maxTokens };
}

/** @param {AiRequestBody} body */
function buildMessages(body) {
  /** @type {import("@anthropic-ai/sdk").default.Beta.BetaMessageParam[]} */
  const msgs = body.messages.map((m) => ({ role: m.role, content: m.content }));
  if (body.images.length) {
    const last = msgs[msgs.length - 1];
    const text = typeof last.content === "string" ? last.content : "";
    last.content = [
      ...body.images.map((img) => ({
        type: /** @type {const} */ ("image"),
        source: { type: /** @type {const} */ ("base64"), media_type: img.mediaType, data: img.data },
      })),
      { type: "text", text },
    ];
  }
  return msgs;
}

/**
 * Runs one request against the Claude API and yields events.
 * @param {AiRequestBody} body
 * @param {ServerConfig} cfg
 * @param {AbortSignal} [signal]
 * @param {Anthropic} [client] injectable for tests
 * @returns {AsyncGenerator<AiEvent>}
 */
export async function* runAi(body, cfg, signal, client) {
  if (!cfg.apiKey && !cfg.signIn && !client) {
    yield { type: "error", code: "not_configured", message: "Auf dem Server ist kein ANTHROPIC_API_KEY hinterlegt." };
    return;
  }
  // Without a key the SDK uses the local `ant auth login` sign-in (only enabled by the local server).
  const anthropic = client ?? new Anthropic(cfg.apiKey ? { apiKey: cfg.apiKey, maxRetries: 2 } : { maxRetries: 2 });
  const rest = [body.mode === "json" ? JSON_RULES : "", body.instructions].filter(Boolean).join("\n\n");
  // The base prompt is identical for every request, so it is cached (cheaper repeated calls).
  /** @type {import("@anthropic-ai/sdk").default.Beta.BetaTextBlockParam[]} */
  const system = [{ type: "text", text: BASE_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }];
  if (rest) system.push({ type: "text", text: rest });
  const useFallback = FALLBACK_MODELS.has(cfg.model);
  /** @type {import("@anthropic-ai/sdk").default.Beta.BetaOutputConfig} */
  const outputConfig = { effort: body.effort };
  if (body.mode === "json" && body.schema) outputConfig.format = { type: "json_schema", schema: body.schema };
  try {
    const stream = anthropic.beta.messages.stream(
      {
        model: cfg.model,
        max_tokens: body.maxTokens,
        system,
        messages: buildMessages(body),
        output_config: outputConfig,
        ...(useFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: /** @type {const} */ ("default") } : {}),
      },
      { signal },
    );
    for await (const ev of stream) {
      if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
        yield { type: "delta", text: ev.delta.text };
      }
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      yield { type: "error", code: "refused", message: "Die KI hat diese Anfrage abgelehnt. Formuliere sie bitte anders." };
      return;
    }
    if (final.stop_reason === "max_tokens" && body.mode === "json") {
      yield { type: "error", code: "truncated", message: "Die Antwort wurde zu lang und abgeschnitten. Bitte weniger auf einmal anfragen (z. B. weniger Seiten)." };
      return;
    }
    yield {
      type: "done",
      stopReason: final.stop_reason,
      model: final.model,
      usage: { input: final.usage.input_tokens, output: final.usage.output_tokens },
    };
  } catch (err) {
    if (signal?.aborted) return;
    yield errorEvent(err);
  }
}

/** @param {unknown} err @returns {AiEvent} */
function errorEvent(err) {
  if (err instanceof Anthropic.AuthenticationError) {
    return { type: "error", code: "auth", message: "Der API-Schlüssel bzw. die Anmeldung auf dem Server ist ungültig oder abgelaufen." };
  }
  if (err instanceof Anthropic.CredentialsError) {
    return { type: "error", code: "auth", message: "Keine Anmeldung gefunden: `ant auth login` ausführen oder ANTHROPIC_API_KEY in .env eintragen." };
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { type: "error", code: "rate_limited", message: "Der KI-Dienst ist gerade ausgelastet – bitte kurz warten und erneut versuchen." };
  }
  if (err instanceof Anthropic.BadRequestError) {
    return { type: "error", code: "bad_request", message: "Die Anfrage wurde vom KI-Dienst abgelehnt: " + err.message };
  }
  if (err instanceof Anthropic.APIError) {
    return { type: "error", code: "upstream", message: `KI-Dienst nicht erreichbar (Fehler ${err.status ?? "?"}). Bitte später erneut versuchen.` };
  }
  return { type: "error", code: "upstream", message: "Verbindung zum KI-Dienst fehlgeschlagen." };
}

// --- very small in-memory rate limiter (per server instance) ---
/** @type {Map<string, { count: number, reset: number }>} */
const buckets = new Map();
/** @param {string} key */
export function rateLimit(key, max = 40, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count++;
  return b.count <= max;
}

/** @param {ServerConfig} cfg */
export function healthInfo(cfg) {
  return { ok: true, configured: Boolean(cfg.apiKey || cfg.signIn), needsCode: Boolean(cfg.accessCode), model: cfg.model };
}

/** @param {number} status @param {unknown} obj */
function jsonResponse(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

/**
 * Web-standard handler (Request → Response), used by the Node server and the Vercel function.
 * @param {Request} request
 * @param {{ ip: string, isLoopback: boolean, cfg?: ServerConfig, client?: Anthropic }} ctx
 * @returns {Promise<Response>}
 */
export async function handleAiRequest(request, ctx) {
  const cfg = ctx.cfg ?? readConfig();
  if (request.method === "GET") {
    // With a code in the header the health check also says whether it is right (rate-limited against guessing).
    const provided = request.headers.get("x-access-code");
    if (!cfg.accessCode || !provided) return jsonResponse(200, healthInfo(cfg));
    if (!rateLimit("code:" + ctx.ip, 20)) return jsonResponse(429, { error: "Zu viele Versuche. Bitte warte ein paar Minuten." });
    return jsonResponse(200, { ...healthInfo(cfg), codeOk: checkAccess(cfg, provided, false).ok });
  }
  if (request.method !== "POST") return jsonResponse(405, { error: "Nur GET und POST sind erlaubt." });

  const access = checkAccess(cfg, request.headers.get("x-access-code"), ctx.isLoopback);
  if (!access.ok) return jsonResponse(access.status, { error: access.message });
  if (!rateLimit(ctx.ip)) return jsonResponse(429, { error: "Zu viele Anfragen in kurzer Zeit. Bitte warte ein paar Minuten." });

  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > LIMITS.maxBodyBytes) return jsonResponse(413, { error: "Die Anfrage ist zu groß (zu viele oder zu große Bilder)." });
  /** @type {AiRequestBody} */
  let body;
  try {
    const raw = await request.text();
    if (raw.length > LIMITS.maxBodyBytes) return jsonResponse(413, { error: "Die Anfrage ist zu groß (zu viele oder zu große Bilder)." });
    body = validateBody(JSON.parse(raw));
  } catch (e) {
    return jsonResponse(400, { error: e instanceof SyntaxError ? "Ungültiges JSON." : e instanceof Error ? e.message : "Ungültige Anfrage." });
  }

  const encoder = new TextEncoder();
  const upstream = new AbortController();
  request.signal?.addEventListener("abort", () => upstream.abort());
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const ev of runAi(body, cfg, upstream.signal, ctx.client)) {
          controller.enqueue(encoder.encode(JSON.stringify(ev) + "\n"));
        }
      } catch (e) {
        controller.enqueue(encoder.encode(JSON.stringify(errorEvent(e)) + "\n"));
      } finally {
        controller.close();
      }
    },
    cancel() {
      upstream.abort();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
