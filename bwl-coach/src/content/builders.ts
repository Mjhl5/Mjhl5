// Small helpers to write curriculum content compactly.
import type { GuidedStep, QuizQuestion } from "../data/types";

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pick<T>(r: () => number, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

export function randInt(r: () => number, min: number, max: number): number {
  return min + Math.floor(r() * (max - min + 1));
}

/** Shuffle options; the correct one is given as index 0 in content and tracked here. */
function shuffled(id: string, options: string[], correct = 0): { options: string[]; correctIndex: number } {
  const r = rng(hash(id));
  const idx = options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return { options: idx.map((i) => options[i]), correctIndex: idx.indexOf(correct) };
}

const baseQ: Omit<QuizQuestion, "id" | "type" | "question"> = {
  options: [],
  correctIndex: -1,
  answer: null,
  tolerance: 0,
  unit: "",
  modelAnswer: "",
  explanation: "",
  keywords: [],
};

/** Multiple choice – write the correct option FIRST, it gets shuffled. */
export function mc(id: string, question: string, options: string[], explanation: string): QuizQuestion {
  const s = shuffled(id, options);
  return { ...baseQ, id, type: "mc", question, ...s, modelAnswer: options[0], explanation };
}

export function numQ(
  id: string,
  question: string,
  answer: number,
  unit: string,
  modelAnswer: string,
  explanation: string,
  tolerance = 0,
): QuizQuestion {
  return { ...baseQ, id, type: "number", question, answer, unit, modelAnswer, explanation, tolerance };
}

export function textQ(id: string, question: string, modelAnswer: string, keywords: string[], explanation: string): QuizQuestion {
  return { ...baseQ, id, type: "text", question, modelAnswer, keywords, explanation };
}

const baseStep: Omit<GuidedStep, "id" | "prompt" | "kind"> = {
  answer: null,
  tolerance: 0,
  unit: "",
  options: [],
  correctIndex: -1,
  fn: null,
  modelAnswer: "",
  hints: [],
  wrongPatterns: [],
  keywords: [],
};

export function sNum(
  id: string,
  prompt: string,
  answer: number,
  unit: string,
  modelAnswer: string,
  hints: string[],
  wrongPatterns: { value: number; feedback: string }[] = [],
  tolerance = 0,
): GuidedStep {
  return { ...baseStep, id, prompt, kind: "number", answer, unit, modelAnswer, hints, wrongPatterns, tolerance };
}

export function sFn(id: string, prompt: string, slope: number, intercept: number, modelAnswer: string, hints: string[]): GuidedStep {
  return { ...baseStep, id, prompt, kind: "function", fn: { slope, intercept }, modelAnswer, hints };
}

/** Choice step – correct option FIRST, it gets shuffled. */
export function sChoice(id: string, prompt: string, options: string[], modelAnswer: string, hints: string[]): GuidedStep {
  const s = shuffled(id, options);
  return { ...baseStep, id, prompt, kind: "choice", ...s, modelAnswer, hints };
}

export function sText(id: string, prompt: string, modelAnswer: string, keywords: string[], hints: string[]): GuidedStep {
  return { ...baseStep, id, prompt, kind: "text", modelAnswer, keywords, hints };
}
