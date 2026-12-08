// @ts-check
// Local server: serves the built app (dist/) and the AI endpoint /api/ai on one port.
//   npm run build && npm start        → http://localhost:8787
//   npm run dev:api                   → only /api/ai (for "npm run dev", Vite proxies /api to it)
// Reads .env from the project folder if present (never commit it).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { handleAiRequest, readConfig, LIMITS } from "./core.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const envFile = join(root, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const apiOnly = process.argv.includes("--api-only");
const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || "127.0.0.1";
const dist = join(root, "dist");

/** @type {Record<string, string>} */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "SAMEORIGIN",
};

/**
 * @param {import("node:http").IncomingMessage} req
 * @returns {Promise<Buffer>}
 */
function readRaw(req) {
  return new Promise((resolveBody, reject) => {
    /** @type {Buffer[]} */
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > LIMITS.maxBodyBytes) {
        reject(Object.assign(new Error("too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolveBody(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 */
async function handleApi(req, res) {
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) controller.abort();
  });
  /** @type {Buffer | undefined} */
  let body;
  if (req.method === "POST") {
    try {
      body = await readRaw(req);
    } catch {
      res.writeHead(413, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Die Anfrage ist zu groß (zu viele oder zu große Bilder)." }));
      return;
    }
  }
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === "string") headers.set(k, v);
  }
  const request = new Request(`http://localhost${req.url}`, {
    method: req.method,
    headers,
    body: body && body.length ? new Uint8Array(body) : undefined,
    signal: controller.signal,
  });
  const addr = req.socket.remoteAddress || "";
  const isLoopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(addr);
  const response = await handleAiRequest(request, { ip: addr || "?", isLoopback, cfg: { ...readConfig(), signIn } });
  /** @type {Record<string, string>} */
  const outHeaders = { ...SECURITY_HEADERS };
  response.headers.forEach((v, k) => (outHeaders[k] = v));
  res.writeHead(response.status, outHeaders);
  if (!response.body) return res.end();
  const reader = response.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
  } catch {
    // client went away
  }
  res.end();
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 */
async function handleStatic(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405).end();
    return;
  }
  const url = new URL(req.url || "/", "http://localhost");
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith("/")) pathname += "index.html";
  const file = normalize(join(dist, pathname));
  if (!file.startsWith(dist + sep)) {
    res.writeHead(403).end();
    return;
  }
  let target = file;
  try {
    const s = await stat(target);
    if (!s.isFile()) throw new Error("not a file");
  } catch {
    // unknown path → app shell (hash routing), but real 404 for missing assets
    if (extname(pathname)) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Nicht gefunden");
      return;
    }
    target = join(dist, "index.html");
  }
  try {
    const data = await readFile(target);
    const ext = extname(target);
    const immutable = target.includes(`${sep}assets${sep}`);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "content-type": TYPES[ext] || "application/octet-stream",
      "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
    });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch {
    res.writeHead(500).end();
  }
}

const server = createServer((req, res) => {
  const path = (req.url || "/").split("?")[0];
  if (path === "/api/ai") {
    handleApi(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Interner Serverfehler." }));
    });
    return;
  }
  if (apiOnly) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Nur /api/ai (API-Modus)");
    return;
  }
  handleStatic(req, res);
});

/**
 * Without ANTHROPIC_API_KEY the local server can use the developer's `ant auth login` sign-in.
 * Listing models is free and shows whether that sign-in works.
 */
let signIn = false;
async function checkSignIn() {
  if (readConfig().apiKey) return false;
  try {
    await new Anthropic({ maxRetries: 0, timeout: 8000 }).models.list({ limit: 1 });
    return true;
  } catch {
    return false;
  }
}

server.listen(port, host, async () => {
  const cfg = readConfig();
  const where = `http://${host === "0.0.0.0" ? "localhost" : host}:${port}`;
  console.log(`BWL-Coach läuft auf ${where}${apiOnly ? " (nur API)" : ""}`);
  signIn = await checkSignIn();
  const code = cfg.accessCode ? ", Zugangscode erforderlich" : ", nur lokal ohne Zugangscode";
  console.log(
    cfg.apiKey
      ? `KI aktiv (Modell ${cfg.model}, API-Schlüssel)${code}`
      : signIn
        ? `KI aktiv (Modell ${cfg.model}, Anmeldung über ant auth login)${code}`
        : "Hinweis: Keine KI-Zugangsdaten – die App läuft nur mit den eingebauten Inhalten. Für die KI: `ant auth login` (oder ANTHROPIC_API_KEY in .env) und neu starten.",
  );
  if (!apiOnly && !existsSync(join(dist, "index.html"))) console.log("Hinweis: dist/ fehlt – erst `npm run build` ausführen.");
});
