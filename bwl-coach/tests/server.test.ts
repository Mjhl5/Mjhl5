import { describe, expect, it } from "vitest";
import { handleAiRequest, validateBody, checkAccess } from "../server/core.js";

type Captured = { params?: Record<string, unknown> };

function fakeClient(chunks: string[], stopReason = "end_turn", captured: Captured = {}) {
  return {
    beta: {
      messages: {
        stream(params: Record<string, unknown>) {
          captured.params = params;
          return {
            async *[Symbol.asyncIterator]() {
              for (const text of chunks) yield { type: "content_block_delta", delta: { type: "text_delta", text } };
            },
            async finalMessage() {
              return { stop_reason: stopReason, model: "test-model", usage: { input_tokens: 10, output_tokens: 5 } };
            },
          };
        },
      },
    },
  } as never;
}

const cfg = { apiKey: "test", accessCode: "geheim123", model: "claude-opus-5-5" };

async function readNdjson(res: Response) {
  const text = await res.text();
  return text
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
}

function post(body: unknown, code?: string) {
  return new Request("http://x/api/ai", {
    method: "POST",
    headers: { "content-type": "application/json", ...(code ? { "x-access-code": code } : {}) },
    body: JSON.stringify(body),
  });
}

describe("server core", () => {
  it("health check reports configuration without secrets", async () => {
    const res = await handleAiRequest(new Request("http://x/api/ai"), { ip: "1", isLoopback: false, cfg });
    const j = await res.json();
    expect(j).toEqual({ ok: true, configured: true, needsCode: true, model: "claude-opus-5-5" });
    expect(JSON.stringify(j)).not.toContain("geheim");
  });

  it("health check can verify a code, without revealing it and with a guessing limit", async () => {
    const get = (code: string, ip: string) => handleAiRequest(new Request("http://x/api/ai", { headers: { "x-access-code": code } }), { ip, isLoopback: false, cfg });
    expect(((await (await get("geheim123", "h1")).json()) as { codeOk?: boolean }).codeOk).toBe(true);
    const wrong = (await (await get("falsch", "h1")).json()) as { codeOk?: boolean };
    expect(wrong.codeOk).toBe(false);
    expect(JSON.stringify(wrong)).not.toContain("geheim");
    let last = 200;
    for (let i = 0; i < 25; i++) last = (await get("rate" + i, "h2")).status;
    expect(last).toBe(429);
  });

  it("rejects wrong or missing access codes", async () => {
    const r1 = await handleAiRequest(post({ messages: [{ role: "user", content: "Hi" }] }), { ip: "2", isLoopback: false, cfg });
    expect(r1.status).toBe(401);
    const r2 = await handleAiRequest(post({ messages: [{ role: "user", content: "Hi" }] }, "falsch"), { ip: "2", isLoopback: false, cfg });
    expect(r2.status).toBe(401);
  });

  it("without access code only loopback is allowed", () => {
    const open = { ...cfg, accessCode: undefined };
    expect(checkAccess(open, undefined, true).ok).toBe(true);
    expect(checkAccess(open, undefined, false).ok).toBe(false);
  });

  it("validates bodies", () => {
    expect(() => validateBody({ messages: [] })).toThrow();
    expect(() => validateBody({ messages: [{ role: "assistant", content: "x" }] })).toThrow();
    expect(() => validateBody({ messages: [{ role: "user", content: "x" }], images: [{ mediaType: "text/html", data: "x" }] })).toThrow();
    const ok = validateBody({ mode: "json", messages: [{ role: "user", content: "x" }], schema: { type: "object" }, effort: "high", maxTokens: 999999 });
    expect(ok.maxTokens).toBe(64000);
    expect(ok.effort).toBe("high");
  });

  it("streams deltas and done, sends schema, images and fallbacks", async () => {
    const captured: Captured = {};
    const res = await handleAiRequest(
      post(
        {
          mode: "json",
          instructions: "Extrahiere Aufgaben.",
          messages: [{ role: "user", content: "Seite 1" }],
          images: [{ mediaType: "image/jpeg", data: "AAAA" }],
          schema: { type: "object", properties: {}, additionalProperties: false },
        },
        "geheim123",
      ),
      { ip: "3", isLoopback: false, cfg, client: fakeClient(['{"a":', "1}"], "end_turn", captured) },
    );
    expect(res.status).toBe(200);
    const events = await readNdjson(res);
    expect(events.filter((e) => e.type === "delta").map((e) => e.text).join("")).toBe('{"a":1}');
    expect(events.at(-1)).toMatchObject({ type: "done", stopReason: "end_turn" });
    const p = captured.params as Record<string, any>;
    expect(p.model).toBe("claude-opus-5-5");
    expect(p.fallbacks).toBe("default");
    expect(p.betas).toContain("server-side-fallback-2026-07-01");
    expect(p.output_config.format.type).toBe("json_schema");
    expect(p.thinking).toBeUndefined();
    expect(p.system[0].text).toContain("BWL-Coach");
    expect(p.system[1].text).toContain("Extrahiere Aufgaben.");
    expect(p.messages[0].content[0].type).toBe("image");
    expect(p.messages[0].content[1]).toEqual({ type: "text", text: "Seite 1" });
  });

  it("reports refusals and truncation as errors", async () => {
    const r1 = await handleAiRequest(post({ messages: [{ role: "user", content: "x" }] }, "geheim123"), {
      ip: "4",
      isLoopback: false,
      cfg,
      client: fakeClient(["..."], "refusal"),
    });
    expect((await readNdjson(r1)).at(-1)).toMatchObject({ type: "error", code: "refused" });
    const r2 = await handleAiRequest(post({ mode: "json", schema: {}, messages: [{ role: "user", content: "x" }] }, "geheim123"), {
      ip: "4",
      isLoopback: false,
      cfg,
      client: fakeClient(["{"], "max_tokens"),
    });
    expect((await readNdjson(r2)).at(-1)).toMatchObject({ type: "error", code: "truncated" });
  });

  it("no fallback params for models without fallback support", async () => {
    const captured: Captured = {};
    const res = await handleAiRequest(post({ messages: [{ role: "user", content: "x" }] }, "geheim123"), {
      ip: "5",
      isLoopback: false,
      cfg: { ...cfg, model: "claude-haiku-5-5" },
      client: fakeClient(["ok"], "end_turn", captured),
    });
    await res.text();
    expect((captured.params as Record<string, unknown>).fallbacks).toBeUndefined();
  });

  it("rate limits per IP", async () => {
    let last = 0;
    for (let i = 0; i < 45; i++) {
      const r = await handleAiRequest(post({ messages: [] }, "geheim123"), { ip: "flood", isLoopback: false, cfg });
      last = r.status;
    }
    expect(last).toBe(429);
  });
});
