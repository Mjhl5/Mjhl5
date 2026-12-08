import type { GuidedStep, QuizQuestion } from "../data/types";
import { num } from "./format";
import { normalizeText, parseLinear, parseNumber } from "./parse";

export type Verdict = "correct" | "partial" | "wrong" | "unparsable" | "needs-ai";

export interface CheckResult {
  verdict: Verdict;
  feedback: string; // md
}

function tol(expected: number, tolerance: number): number {
  // Default: allow rounding to 2 decimals or 0.5 % of the value, whatever is larger.
  if (tolerance > 0) return tolerance;
  return Math.max(0.011, Math.abs(expected) * 0.005);
}

export function checkNumber(
  input: string,
  expected: number,
  tolerance = 0,
  unit = "",
  wrongPatterns: { value: number; feedback: string }[] = [],
): CheckResult {
  const v = parseNumber(input);
  if (v == null) {
    return {
      verdict: "unparsable",
      feedback: "Ich konnte keine eindeutige Zahl erkennen. Schreib bitte nur das Ergebnis, z. B. `2.500` oder `87,5`.",
    };
  }
  const t = tol(expected, tolerance);
  if (Math.abs(v - expected) <= t) {
    return { verdict: "correct", feedback: `Richtig! **${num(v)}${unit ? " " + unit : ""}** stimmt.` };
  }
  if (unit.includes("%") && Math.abs(v * 100 - expected) <= t) {
    return {
      verdict: "correct",
      feedback: `Richtig – ${num(v, 4)} entspricht **${num(expected)} %**. Gib Prozentwerte am besten direkt in % an.`,
    };
  }
  for (const p of wrongPatterns) {
    if (Math.abs(v - p.value) <= tol(p.value, 0)) return { verdict: "wrong", feedback: p.feedback };
  }
  if (Math.abs(v - expected) <= Math.abs(expected) * 0.03) {
    return {
      verdict: "partial",
      feedback: `Fast! ${num(v)} liegt sehr nah dran. Prüfe deine Rundung bzw. die letzten Rechenschritte.`,
    };
  }
  if (expected !== 0 && Math.abs(Math.abs(v) - Math.abs(expected)) <= t) {
    return { verdict: "wrong", feedback: "Der Betrag stimmt, aber das **Vorzeichen** nicht. Ist es ein Gewinn (+) oder ein Verlust (−)?" };
  }
  const ratio = expected !== 0 ? v / expected : 0;
  if ([10, 100, 1000, 0.1, 0.01, 0.001].some((r) => Math.abs(ratio - r) < 1e-9)) {
    return { verdict: "wrong", feedback: "Du liegst um eine **Zehnerpotenz** daneben – prüfe Nullen und Kommastellen." };
  }
  return { verdict: "wrong", feedback: `${num(v)} ist leider nicht richtig.` };
}

export function checkFunction(input: string, slope: number, intercept: number): CheckResult {
  const f = parseLinear(input);
  if (!f) {
    return {
      verdict: "unparsable",
      feedback: "Ich konnte die Funktion nicht lesen. Schreib sie so: `30x + 50000` (Zahl vor dem x = Steigung, Zahl ohne x = fester Betrag).",
    };
  }
  const okS = Math.abs(f.slope - slope) <= tol(slope, 0);
  const okI = Math.abs(f.intercept - intercept) <= tol(intercept, 0);
  if (okS && okI) return { verdict: "correct", feedback: "Richtig! Die Funktion stimmt." };
  if (Math.abs(f.slope - intercept) <= tol(intercept, 0) && Math.abs(f.intercept - slope) <= tol(slope, 0) && slope !== intercept) {
    return {
      verdict: "wrong",
      feedback: "Du hast die beiden Zahlen **vertauscht**: Vor das **x** gehört der Betrag **pro Stück**, der feste Betrag steht **ohne x**.",
    };
  }
  if (okS && !okI) {
    return {
      verdict: "partial",
      feedback:
        intercept === 0
          ? "Die Steigung stimmt. Aber diese Funktion hat **keinen** festen Betrag – sie geht durch den Ursprung (bei 0 Stück ist der Wert 0)."
          : "Die Zahl vor dem **x** stimmt. Prüfe den **festen Betrag** (die Zahl ohne x).",
    };
  }
  if (!okS && okI) {
    return { verdict: "partial", feedback: "Der feste Betrag stimmt. Prüfe die Zahl **vor dem x** (Betrag pro Stück)." };
  }
  return { verdict: "wrong", feedback: "Die Funktion stimmt leider noch nicht." };
}

/** Offline fallback for text answers: keyword coverage. AI grading is preferred when available. */
export function checkKeywords(input: string, keywords: string[]): CheckResult & { missing: string[]; coverage: number } {
  const text = normalizeText(input);
  if (text.length < 3) {
    return { verdict: "unparsable", feedback: "Schreib bitte eine Antwort in ganzen Worten.", missing: keywords, coverage: 0 };
  }
  if (!keywords.length) return { verdict: "needs-ai", feedback: "", missing: [], coverage: 0 };
  const missing: string[] = [];
  let hits = 0;
  for (const k of keywords) {
    // a keyword may contain alternatives separated by "|"
    const alts = k.split("|").map((a) => normalizeText(a));
    if (alts.some((a) => a && text.includes(a))) hits++;
    else missing.push(k.split("|")[0]);
  }
  const coverage = hits / keywords.length;
  if (coverage >= 0.75) return { verdict: "correct", feedback: "Sehr gut – alle wichtigen Punkte sind drin.", missing, coverage };
  if (coverage >= 0.4) {
    return {
      verdict: "partial",
      feedback: `Teilweise richtig. Es fehlt noch: **${missing.join("**, **")}**.`,
      missing,
      coverage,
    };
  }
  return {
    verdict: "wrong",
    feedback: `Da fehlen noch wichtige Punkte: **${missing.join("**, **")}**.`,
    missing,
    coverage,
  };
}

export function checkStep(step: GuidedStep, input: string): CheckResult {
  switch (step.kind) {
    case "number":
      if (step.answer == null) return { verdict: "needs-ai", feedback: "" };
      return checkNumber(input, step.answer, step.tolerance, step.unit, step.wrongPatterns);
    case "function":
      if (!step.fn) return { verdict: "needs-ai", feedback: "" };
      return checkFunction(input, step.fn.slope, step.fn.intercept);
    case "choice": {
      const idx = Number(input);
      if (!Number.isInteger(idx) || idx < 0) return { verdict: "unparsable", feedback: "Bitte wähle eine Antwort aus." };
      return idx === step.correctIndex
        ? { verdict: "correct", feedback: "Richtig!" }
        : { verdict: "wrong", feedback: "Das ist leider nicht die richtige Antwort." };
    }
    case "text":
      return checkKeywords(input, step.keywords);
  }
}

export function checkQuestion(q: QuizQuestion, input: string): CheckResult {
  switch (q.type) {
    case "mc": {
      const idx = Number(input);
      if (!Number.isInteger(idx) || idx < 0) return { verdict: "unparsable", feedback: "Bitte wähle eine Antwort aus." };
      return idx === q.correctIndex
        ? { verdict: "correct", feedback: "Richtig!" }
        : { verdict: "wrong", feedback: `Leider falsch. Richtig ist: **${q.options[q.correctIndex] ?? ""}**` };
    }
    case "number":
      if (q.answer == null) return { verdict: "needs-ai", feedback: "" };
      return checkNumber(input, q.answer, q.tolerance, q.unit);
    case "text":
      return checkKeywords(input, q.keywords);
  }
}
