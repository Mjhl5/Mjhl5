// @ts-check
// Vercel serverless function for /api/ai (Web-standard handlers, streaming response).
// Environment variables in the Vercel project: ANTHROPIC_API_KEY, APP_ACCESS_CODE, optional AI_MODEL.
import { handleAiRequest } from "../server/core.js";

/** @param {Request} request */
function ctx(request) {
  const fwd = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "?";
  return { ip: fwd.split(",")[0].trim(), isLoopback: false };
}

/** @param {Request} request */
export function GET(request) {
  return handleAiRequest(request, ctx(request));
}

/** @param {Request} request */
export function POST(request) {
  return handleAiRequest(request, ctx(request));
}
