// Turns untrusted AI JSON into well-formed app data (defaults, clamping, ids). Never trusts shapes blindly.
import { normalizeArea } from "../content/areas";
import type { AreaId, ChartSpec, Explanation, GuidedStep, QuizQuestion, Solution, Task, WorkedExample } from "../data/types";
import { uid } from "../lib/id";

type R = Record<string, unknown>;
const rec = (v: unknown): R => (v && typeof v === "object" && !Array.isArray(v) ? (v as R) : {});
const s = (v: unknown, d = ""): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const n = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null);
const sa = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => s(x)).filter((x) => x.trim()) : []);
const ra = (v: unknown): R[] => (Array.isArray(v) ? v.map(rec) : []);

export function normExplanation(raw: unknown): Explanation {
  const r = rec(raw);
  return {
    title: s(r.title, "Erklärung"),
    intro: s(r.intro),
    keyTerms: ra(r.keyTerms)
      .map((k) => ({ term: s(k.term), definition: s(k.definition) }))
      .filter((k) => k.term),
    formulas: ra(r.formulas)
      .map((f) => ({ name: s(f.name), formula: s(f.formula).replace(/^\$+|\$+$/g, ""), meaning: s(f.meaning) }))
      .filter((f) => f.formula),
    everydayExample: s(r.everydayExample),
    companyExample: s(r.companyExample),
    howTo: sa(r.howTo),
    summary: s(r.summary),
    commonMistakes: sa(r.commonMistakes),
  };
}

export function normExample(raw: unknown): WorkedExample {
  const r = rec(raw);
  return {
    title: s(r.title, "Beispiel"),
    statement: s(r.statement),
    givens: sa(r.givens),
    steps: ra(r.steps).map((st, i) => ({
      title: s(st.title, `Schritt ${i + 1}`),
      explanation: s(st.explanation),
      calculation: s(st.calculation),
      why: s(st.why),
    })),
    result: s(r.result),
    takeaway: s(r.takeaway),
  };
}

export function normQuestion(raw: unknown, idx = 0): QuizQuestion {
  const r = rec(raw);
  let type = s(r.type) as QuizQuestion["type"];
  const options = sa(r.options);
  let correctIndex = n(r.correctIndex) ?? -1;
  const answer = n(r.answer);
  if (type === "mc" && (options.length < 2 || correctIndex < 0 || correctIndex >= options.length)) type = "text";
  if (type === "number" && answer === null) type = "text";
  if (!["mc", "number", "text"].includes(type)) type = "text";
  if (type !== "mc") correctIndex = -1;
  return {
    id: s(r.id) || uid(`q${idx}-`),
    type,
    question: s(r.question),
    options: type === "mc" ? options : [],
    correctIndex: Math.round(correctIndex),
    answer: type === "number" ? answer : null,
    tolerance: Math.abs(n(r.tolerance) ?? 0),
    unit: s(r.unit),
    modelAnswer: s(r.modelAnswer),
    explanation: s(r.explanation),
    keywords: sa(r.keywords),
  };
}

export function normQuiz(raw: unknown): QuizQuestion[] {
  const list = Array.isArray(raw) ? raw : ra(rec(raw).questions);
  const seen = new Set<string>();
  return list
    .map((q, i) => normQuestion(q, i))
    .filter((q) => q.question.trim())
    .map((q) => {
      // ids must be unique within a quiz
      if (seen.has(q.id)) q = { ...q, id: uid("q-") };
      seen.add(q.id);
      return q;
    });
}

export function normStep(raw: unknown, idx = 0): GuidedStep {
  const r = rec(raw);
  let kind = s(r.kind) as GuidedStep["kind"];
  const options = sa(r.options);
  let correctIndex = n(r.correctIndex) ?? -1;
  const answer = n(r.answer);
  const fnR = r.fn ? rec(r.fn) : null;
  const fn = fnR && n(fnR.slope) !== null && n(fnR.intercept) !== null ? { slope: n(fnR.slope)!, intercept: n(fnR.intercept)! } : null;
  if (kind === "choice" && (options.length < 2 || correctIndex < 0 || correctIndex >= options.length)) kind = "text";
  if (kind === "number" && answer === null) kind = "text";
  if (kind === "function" && !fn) kind = "text";
  if (!["number", "choice", "text", "function"].includes(kind)) kind = "text";
  if (kind !== "choice") correctIndex = -1;
  return {
    id: s(r.id) || `s${idx + 1}`,
    prompt: s(r.prompt),
    kind,
    answer: kind === "number" ? answer : null,
    tolerance: Math.abs(n(r.tolerance) ?? 0),
    unit: s(r.unit),
    options: kind === "choice" ? options : [],
    correctIndex: Math.round(correctIndex),
    fn: kind === "function" ? fn : null,
    modelAnswer: s(r.modelAnswer),
    hints: sa(r.hints),
    wrongPatterns: ra(r.wrongPatterns)
      .map((w) => ({ value: n(w.value), feedback: s(w.feedback) }))
      .filter((w): w is { value: number; feedback: string } => w.value !== null && !!w.feedback),
    keywords: sa(r.keywords),
  };
}

export function normSteps(raw: unknown): GuidedStep[] {
  const seen = new Set<string>();
  return ra(raw)
    .map((st, i) => normStep(st, i))
    .filter((st) => st.prompt.trim())
    .map((st, i) => {
      const id = seen.has(st.id) ? `s${i + 1}-${uid()}` : st.id;
      seen.add(id);
      return { ...st, id };
    });
}

export function normSolution(raw: unknown): Solution {
  const r = rec(raw);
  return { learning: s(r.learning), short: s(r.short) };
}

export function normChart(raw: unknown): ChartSpec | null {
  if (!raw) return null;
  const r = rec(raw);
  const kind = s(r.kind) as ChartSpec["kind"];
  if (!["break-even", "unit-costs", "kinked-costs"].includes(kind)) return null;
  const c: ChartSpec = { kind };
  for (const k of ["p", "kv", "kf", "xmax", "xNormal", "kvNew"] as const) {
    const v = n(r[k]);
    if (v !== null) c[k] = v;
  }
  const xu = s(r.xUnit);
  if (xu) c.xUnit = xu;
  // A break-even chart needs at least price, variable costs and fixed costs.
  if ((kind === "break-even" || kind === "unit-costs") && (c.p === undefined || c.kv === undefined || c.kf === undefined)) return null;
  if (kind === "kinked-costs" && (c.kv === undefined || c.kf === undefined || c.xNormal === undefined || c.kvNew === undefined)) return null;
  return c;
}

export interface ExtractedTask {
  number: string;
  title: string;
  statement: string;
  context: string;
  area: AreaId;
  topicName: string;
  kind: Task["kind"];
  givens: string[];
  unclear: string[];
  chart: ChartSpec | null;
}

export interface Extraction {
  title: string;
  subject: string;
  area: AreaId;
  notes: string[];
  unreadable: string[];
  questions: string[];
  tasks: ExtractedTask[];
}

export function normExtraction(raw: unknown): Extraction {
  const r = rec(raw);
  const area = normalizeArea(s(r.area));
  return {
    title: s(r.title).trim() || "Hochgeladenes Material",
    subject: s(r.subject),
    area,
    notes: sa(r.notes),
    unreadable: sa(r.unreadable),
    questions: sa(r.questions),
    tasks: ra(r.tasks)
      .map((t, i) => {
        const kind = s(t.kind) as Task["kind"];
        return {
          number: s(t.number) || String(i + 1),
          title: s(t.title) || `Aufgabe ${i + 1}`,
          statement: s(t.statement),
          context: s(t.context),
          area: t.area ? normalizeArea(s(t.area)) : area,
          topicName: s(t.topicName) || "Allgemeine BWL",
          kind: ["rechnen", "erklaeren", "zeichnen", "zuordnen", "gemischt"].includes(kind) ? kind : "gemischt",
          givens: sa(t.givens),
          unclear: sa(t.unclear),
          chart: normChart(t.chart),
        };
      })
      .filter((t) => t.statement.trim()),
  };
}

export interface Grade {
  verdict: "correct" | "partial" | "wrong";
  score: number;
  feedback: string;
  correction: string;
}

export function normGrade(raw: unknown): Grade {
  const r = rec(raw);
  const v = s(r.verdict);
  const verdict = v === "correct" || v === "partial" ? v : "wrong";
  const score = Math.min(1, Math.max(0, n(r.score) ?? (verdict === "correct" ? 1 : verdict === "partial" ? 0.5 : 0)));
  return { verdict, score, feedback: s(r.feedback), correction: s(r.correction) };
}
