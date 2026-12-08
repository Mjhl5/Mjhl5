// High-level AI functions of the tutor: each one builds a focused prompt, asks for structured JSON and normalises it.
import { areaName } from "../content/areas";
import type { AreaId, ChatMessage, Explanation, GuidedStep, PracticeItem, QuizQuestion, Settings, Solution, Task, WorkedExample } from "../data/types";
import { uid } from "../lib/id";
import { AiError, callAi, callAiJson, useAi, type AiMessage } from "./provider";
import {
  normExample,
  normExplanation,
  normExtraction,
  normGrade,
  normQuestion,
  normQuiz,
  normSolution,
  normSteps,
  type Extraction,
  type Grade,
} from "./normalize";
import { exampleSchema, examGradeSchema, examSchema, extractSchema, gradeSchema, planSchema, practiceSchema, quizSchema, topicPackSchema } from "./schemas";

type Level = Settings["level"];

export function levelText(level: Level): string {
  if (level === "einsteiger") return "Der Schüler hat große Lücken: erkläre besonders kleinschrittig, mit sehr einfachen Worten und vielen Zwischenschritten.";
  if (level === "fortgeschritten") return "Der Schüler ist schon recht sicher: erkläre zügig, aber vollständig, und stelle auch anspruchsvollere Fragen.";
  return "Der Schüler hat normales FOS-12-Niveau: erkläre klar und vollständig, ohne Schritte zu überspringen.";
}

export function taskText(t: Pick<Task, "number" | "title" | "statement" | "context" | "givens" | "unclear" | "topicName" | "area">): string {
  return [
    `Aufgabe ${t.number}: ${t.title}`,
    `Bereich: ${areaName(t.area)} – Thema: ${t.topicName}`,
    t.context ? `Ausgangssituation:\n${t.context}` : "",
    `Aufgabenstellung:\n${t.statement}`,
    t.givens.length ? `Gegebene Werte:\n- ${t.givens.join("\n- ")}` : "",
    t.unclear.length ? `Unklare/unleserliche Stellen:\n- ${t.unclear.join("\n- ")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

// ---------------------------------------------------------------- 1. upload → tasks

export interface ExtractPage {
  label: string; // e.g. "Seite 3" or file name
  text: string; // extracted text (may be empty for photos)
  image?: Blob; // rendered page / photo
}

const EXTRACT_INSTRUCTIONS = `Deine Aufgabe jetzt: Lies das hochgeladene Unterrichtsmaterial (Text und/oder Bilder von Seiten, Fotos, Screenshots) und erkenne ALLE Aufgaben darin.
- Teile jede Aufgabe in ihre Teilaufgaben (a, b, c …) auf; jede Teilaufgabe wird ein eigener Eintrag in "tasks".
- Übernimm den Aufgabentext wörtlich und vollständig. Tabellen als Markdown-Tabelle, Formeln in LaTeX. Lies auch Handschrift, Diagramme und Tabellen sorgfältig.
- Gemeinsame Angaben (Ausgangssituation, Unternehmensdaten, Tabellen), die für mehrere Teilaufgaben gelten, gehören bei JEDER dieser Teilaufgaben in "context".
- Reine Theorie-/Erklärungsseiten ohne Arbeitsauftrag sind keine Aufgaben; erwähne sie kurz in "notes".
- Bestimme für jede Aufgabe den BWL-Bereich und das konkrete Thema. Auch Themen außerhalb der bekannten Bereiche sind erlaubt (dann area "sonstiges").
- Erfinde nichts. Wenn etwas unleserlich, abgeschnitten oder mehrdeutig ist, trage es in "unclear" der Aufgabe bzw. in "unreadable" ein und formuliere bei Bedarf eine Rückfrage in "questions".
- "chart" nur ausfüllen, wenn die Aufgabe ein lineares Kosten-/Erlös-/Gewinn-Diagramm betrifft und die Zahlen bekannt sind (break-even: p, kv, kf, xmax; kinked-costs: kv, kf, xNormal, kvNew, xmax).`;

/** Splits pages into batches the provider can handle, asks the AI per batch and merges the results. */
export async function aiExtract(
  pages: ExtractPage[],
  opts: { sourceLabel: string; hint?: string; signal?: AbortSignal; onProgress?: (done: number, total: number, preview: string) => void },
): Promise<Extraction> {
  const provider = useAi.getState().provider;
  if (!provider) throw new AiError("no_ai", "Keine KI verfügbar.");
  const maxImg = provider.images ? Math.max(1, provider.maxImagesPerCall) : 0;
  const hasImages = pages.some((p) => p.image);
  if (hasImages && !maxImg) {
    if (!pages.some((p) => p.text.trim())) {
      throw new AiError("images_unavailable", "In dieser Umgebung kann die KI keine Bilder lesen. Lade eine PDF mit Text hoch oder füge den Text ein.");
    }
  }
  const batches: ExtractPage[][] = [];
  let cur: ExtractPage[] = [];
  let chars = 0;
  for (const p of pages) {
    const imgs = cur.filter((x) => x.image && maxImg).length;
    if (cur.length && ((p.image && maxImg && imgs >= maxImg) || chars + p.text.length > 60000)) {
      batches.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(p);
    chars += p.text.length;
  }
  if (cur.length) batches.push(cur);

  const merged: Extraction = { title: "", subject: "", area: "sonstiges", notes: [], unreadable: [], questions: [], tasks: [] };
  for (let i = 0; i < batches.length; i++) {
    const b = batches[i];
    const textPart = b
      .map((p) => `### ${p.label}\n${p.text.trim() ? p.text.trim() : p.image ? "(nur als Bild vorhanden)" : "(leer)"}`)
      .join("\n\n");
    const images = maxImg ? b.filter((p) => p.image).map((p) => p.image!) : [];
    const imageNote = images.length ? `\n\nDie Bilder zeigen in dieser Reihenfolge: ${b.filter((p) => p.image).map((p) => p.label).join(", ")}.` : "";
    const prev = merged.tasks.length ? `\n\nBereits erkannte Aufgaben aus früheren Teilen: ${merged.tasks.map((t) => t.number).join(", ")}. Setze die Nummerierung passend fort und wiederhole keine Aufgaben.` : "";
    const content = `Material: ${opts.sourceLabel}${batches.length > 1 ? ` (Teil ${i + 1} von ${batches.length})` : ""}${opts.hint ? `\nHinweis des Schülers: ${opts.hint}` : ""}${imageNote}${prev}\n\nExtrahierter Text:\n${textPart}`;
    opts.onProgress?.(i, batches.length, "");
    const part = await callAiJson(
      {
        instructions: EXTRACT_INSTRUCTIONS,
        messages: [{ role: "user", content }],
        images,
        schema: extractSchema,
        effort: "medium",
        maxTokens: 32000,
        signal: opts.signal,
        onText: (t) => opts.onProgress?.(i, batches.length, t),
      },
      normExtraction,
    );
    if (!merged.title) {
      merged.title = part.title;
      merged.subject = part.subject;
      merged.area = part.area;
    }
    merged.notes.push(...part.notes);
    merged.unreadable.push(...part.unreadable);
    merged.questions.push(...part.questions);
    merged.tasks.push(...part.tasks);
  }
  opts.onProgress?.(batches.length, batches.length, "");
  return merged;
}

// ---------------------------------------------------------------- 2. explanation + example + quiz

export interface TopicPack {
  explanation: Explanation;
  example: WorkedExample;
  quiz: QuizQuestion[];
}

const PACK_INSTRUCTIONS = `Deine Aufgabe jetzt: Bereite die ersten drei Lernschritte zu einem BWL-Thema vor.
1. "explanation": Erkläre das Thema einfach und vollständig: worum es geht, alle wichtigen Fachbegriffe (keyTerms), die nötigen Formeln (formulas, LaTeX ohne $), ein Alltagsbeispiel und ein Unternehmensbeispiel, das allgemeine Vorgehen (howTo), einen Merksatz und typische Fehler.
2. "example": Rechne ein ÄHNLICHES Beispiel mit ANDEREN Zahlen als in der Originalaufgabe vollständig vor – Schritt für Schritt, jeder Schritt mit Erklärung, vollständiger Rechnung und Begründung ("why"). Verrate NICHT die Lösung der Originalaufgabe.
3. "quiz": 4 kurze Verständnisfragen zum Thema: 2 Multiple-Choice (type "mc", 3–4 Optionen, plausible Falschantworten), 1 Rechenfrage (type "number", eindeutiges Ergebnis, andere Zahlen als die Originalaufgabe), 1 Erklärfrage (type "text" mit keywords). Zu jeder Frage eine Erklärung, warum die Antwort richtig ist.
Bei reinen Erklär-/Theorieaufgaben ist das Beispiel ein ähnlicher Fall mit Musterantwort statt einer Rechnung (calculation dann leer).`;

export async function aiTopicPack(task: Task | null, topicName: string, area: AreaId, level: Level, signal?: AbortSignal, onText?: (t: string) => void): Promise<TopicPack> {
  const content = task
    ? `Thema: ${topicName} (${areaName(area)})\n\nDie Originalaufgabe, auf die der Schüler vorbereitet werden soll (nicht lösen!):\n\n${taskText(task)}`
    : `Thema: ${topicName} (${areaName(area)})\n\nDer Schüler möchte dieses Thema allgemein lernen.`;
  return callAiJson(
    {
      instructions: `${PACK_INSTRUCTIONS}\n\n${levelText(level)}`,
      messages: [{ role: "user", content }],
      schema: topicPackSchema,
      maxTokens: 16000,
      signal,
      onText,
    },
    (raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      const quiz = normQuiz(r.quiz);
      return { explanation: normExplanation(r.explanation), example: normExample(r.example), quiz };
    },
  );
}

export async function aiAnotherExample(topicName: string, area: AreaId, level: Level, avoid: string[], task?: Task | null, signal?: AbortSignal): Promise<WorkedExample> {
  const content = `Thema: ${topicName} (${areaName(area)})\n${task ? `\nOriginalaufgabe (nicht lösen, nur als Orientierung für die Art der Aufgabe):\n${taskText(task)}\n` : ""}\nBereits gezeigte Beispiele (nimm andere Zahlen und einen anderen Kontext): ${avoid.join("; ") || "keine"}`;
  return callAiJson(
    {
      instructions: `Deine Aufgabe jetzt: Rechne ein weiteres ähnliches Beispiel vollständig und Schritt für Schritt vor (jeder Schritt mit Erklärung, Rechnung, Begründung).\n\n${levelText(level)}`,
      messages: [{ role: "user", content }],
      schema: exampleSchema,
      maxTokens: 8000,
      signal,
      fresh: true,
    },
    normExample,
  );
}

export async function aiMoreQuestions(topicName: string, area: AreaId, level: Level, wrongTopics: string[], signal?: AbortSignal): Promise<QuizQuestion[]> {
  const content = `Thema: ${topicName} (${areaName(area)})\nDer Schüler hatte Schwierigkeiten bei: ${wrongTopics.join("; ") || "–"}`;
  return callAiJson(
    {
      instructions: `Deine Aufgabe jetzt: Erstelle 3 neue, etwas leichtere Verständnisfragen (mc, number oder text) genau zu den Schwierigkeiten des Schülers, jeweils mit Erklärung.\n\n${levelText(level)}`,
      messages: [{ role: "user", content }],
      schema: quizSchema,
      maxTokens: 6000,
      signal,
      fresh: true,
    },
    normQuiz,
  );
}

// ---------------------------------------------------------------- 4./5. guided steps + model solution

export interface Plan {
  steps: GuidedStep[];
  solution: Solution;
}

const PLAN_INSTRUCTIONS = `Deine Aufgabe jetzt: Zerlege die Originalaufgabe in kleine Lösungsschritte, die der Schüler SELBST bearbeitet, und schreibe danach die Musterlösung.
"steps" (3–10 Schritte, in sinnvoller Reihenfolge):
- Jeder Schritt ist eine Leitfrage ("prompt"), die zum nächsten Teilergebnis führt, ohne es zu verraten.
- kind "number" für Rechenergebnisse (answer = exaktes Ergebnis, tolerance passend, z. B. 0.01 für Euro-Beträge, 0.5 für Stückzahlen, die gerundet werden dürfen; unit angeben).
- kind "function" für lineare Funktionsgleichungen (fn.slope, fn.intercept), kind "choice" für Auswahl/Zuordnung, kind "text" für Erklärungen (mit keywords).
- "hints": genau 3 Hinweise mit steigender Hilfe (1: Denkanstoß, 2: Formel/Vorgehen, 3: fast die Lösung).
- "wrongPatterns": typische falsche Zahlenergebnisse mit Erklärung des Denkfehlers (nur bei number).
- "modelAnswer": die richtige Antwort auf den Schritt mit kurzem Rechenweg.
"solution":
- "learning": ausführliche Lernlösung (für jede Teilaufgabe: Was ist gefragt? Formel, Rechnung mit allen Zwischenschritten, Ergebnis mit Einheit, Begründung/Interpretation).
- "short": saubere, kurze Lösung wie für ein Arbeitsblatt oder eine Klassenarbeit (Rechenweg und Antwortsatz, ohne lange Erklärungen).
Rechne sorgfältig und prüfe jedes Ergebnis nach. Wenn Angaben fehlen oder unklar sind, triff KEINE stillen Annahmen: weise im ersten Schritt und in der Lösung ausdrücklich darauf hin.`;

export async function aiPlan(task: Task, level: Level, signal?: AbortSignal, onText?: (t: string) => void): Promise<Plan> {
  return callAiJson(
    {
      instructions: `${PLAN_INSTRUCTIONS}\n\n${levelText(level)}`,
      messages: [{ role: "user", content: taskText(task) }],
      schema: planSchema,
      maxTokens: 16000,
      signal,
      onText,
    },
    (raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      return { steps: normSteps(r.steps), solution: normSolution(r.solution) };
    },
  );
}

// ---------------------------------------------------------------- grading free-text answers

export async function aiGrade(input: { question: string; modelAnswer: string; studentAnswer: string; keywords?: string[]; context?: string }, signal?: AbortSignal): Promise<Grade> {
  const content = [
    input.context ? `Kontext der Aufgabe:\n${input.context}` : "",
    `Frage/Teilschritt:\n${input.question}`,
    `Erwartete Antwort (Musterlösung):\n${input.modelAnswer || "–"}`,
    input.keywords?.length ? `Wichtige Begriffe: ${input.keywords.join(", ")}` : "",
    `Antwort des Schülers:\n${input.studentAnswer}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return callAiJson(
    {
      instructions: `Deine Aufgabe jetzt: Bewerte die Antwort des Schülers fair. Inhalt zählt, nicht exakte Formulierung; Rechtschreibung ist egal. "correct", wenn alles Wesentliche stimmt; "partial", wenn etwas Wichtiges fehlt; "wrong", wenn es falsch ist. Erkläre in "feedback" genau, was gut ist und was fehlt oder falsch ist (und warum) – ermutigend und konkret, 2–5 Sätze.`,
      messages: [{ role: "user", content }],
      schema: gradeSchema,
      effort: "low",
      maxTokens: 3000,
      signal,
      fresh: true,
    },
    normGrade,
  );
}

// ---------------------------------------------------------------- practice + exam

export async function aiPractice(topicName: string, area: AreaId, level: Level, count: number, signal?: AbortSignal): Promise<PracticeItem[]> {
  const content = `Thema: ${topicName} (${areaName(area)})\nAnzahl Übungsaufgaben: ${count}`;
  return callAiJson(
    {
      instructions: `Deine Aufgabe jetzt: Erstelle neue Übungsaufgaben im Stil von FOS-12-Klassenarbeiten mit realistischen, eindeutigen Zahlen. Jede Aufgabe hat Lösungsschritte (wie bei einer geführten Aufgabe: Leitfragen, kind, answer/tolerance, 3 Hinweise, wrongPatterns, modelAnswer) und eine Musterlösung (learning + short). Rechne alle Ergebnisse sorgfältig nach.\n\n${levelText(level)}`,
      messages: [{ role: "user", content }],
      schema: practiceSchema,
      maxTokens: 20000,
      signal,
      fresh: true,
    },
    (raw) => {
      const items = ((raw ?? {}) as Record<string, unknown>).items;
      return (Array.isArray(items) ? items : []).map((it) => {
        const r = (it ?? {}) as Record<string, unknown>;
        return {
          id: uid("ai-pr-"),
          topicId: "",
          topicName,
          area,
          title: typeof r.title === "string" ? r.title : "Übungsaufgabe",
          statement: typeof r.statement === "string" ? r.statement : "",
          steps: normSteps(r.steps),
          solution: normSolution(r.solution),
          chart: null,
        } satisfies PracticeItem;
      }).filter((p) => p.statement && p.steps.length);
    },
  );
}

export interface ExamQuestion {
  question: QuizQuestion;
  points: number;
  topicName: string;
}

export async function aiExam(topics: string[], count: number, level: Level, signal?: AbortSignal): Promise<{ title: string; questions: ExamQuestion[] }> {
  const content = `Themen: ${topics.join("; ")}\nAnzahl Fragen: ${count}`;
  return callAiJson(
    {
      instructions: `Deine Aufgabe jetzt: Erstelle eine Prüfungssimulation wie eine FOS-12-Klassenarbeit: gemischte Fragen (Rechenaufgaben type "number" mit eindeutigem Ergebnis, Multiple-Choice "mc", Erklärfragen "text" mit keywords), steigende Schwierigkeit, realistische Punkte (1–6). modelAnswer und explanation werden erst nach der Abgabe gezeigt.\n\n${levelText(level)}`,
      messages: [{ role: "user", content }],
      schema: examSchema,
      maxTokens: 16000,
      signal,
      fresh: true,
    },
    (raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      const qs = Array.isArray(r.questions) ? r.questions : [];
      return {
        title: typeof r.title === "string" ? r.title : "Prüfungssimulation",
        questions: qs
          .map((q, i) => {
            const qq = (q ?? {}) as Record<string, unknown>;
            const pts = typeof qq.points === "number" ? Math.min(10, Math.max(1, Math.round(qq.points))) : 2;
            return { question: normQuestion(qq.question, i), points: pts, topicName: typeof qq.topicName === "string" ? qq.topicName : topics[0] };
          })
          .filter((q) => q.question.question),
      };
    },
  );
}

export async function aiExamGrade(
  items: { index: number; question: string; modelAnswer: string; keywords: string[]; answer: string; maxPoints: number }[],
  signal?: AbortSignal,
): Promise<{ results: { index: number; points: number; feedback: string }[]; overall: string }> {
  const content = items
    .map((it) => `### Frage ${it.index} (${it.maxPoints} Punkte)\n${it.question}\n\nErwartet: ${it.modelAnswer}\nBegriffe: ${it.keywords.join(", ") || "–"}\n\nAntwort des Schülers: ${it.answer || "(keine Antwort)"}`)
    .join("\n\n");
  return callAiJson(
    {
      instructions: `Deine Aufgabe jetzt: Bewerte die Antworten einer Prüfungssimulation wie eine faire Lehrkraft. Vergib pro Frage 0 bis maxPoints Punkte (halbe Punkte erlaubt) und begründe kurz. Fasse in "overall" Stärken, Schwächen und Wiederholungsempfehlungen zusammen.`,
      messages: [{ role: "user", content }],
      schema: examGradeSchema,
      effort: "low",
      maxTokens: 6000,
      signal,
      fresh: true,
    },
    (raw) => {
      const r = (raw ?? {}) as Record<string, unknown>;
      const res = Array.isArray(r.results) ? r.results : [];
      return {
        results: res.map((x) => {
          const xx = (x ?? {}) as Record<string, unknown>;
          return { index: Number(xx.index), points: Number(xx.points) || 0, feedback: String(xx.feedback ?? "") };
        }),
        overall: typeof r.overall === "string" ? r.overall : "",
      };
    },
  );
}

// ---------------------------------------------------------------- tutor chat

export interface ChatContext {
  task?: Task | null;
  currentStep?: GuidedStep | null;
  solutionRevealed?: boolean;
  topicName?: string;
}

export async function tutorChat(history: ChatMessage[], ctx: ChatContext, level: Level, onText: (t: string) => void, signal?: AbortSignal): Promise<string> {
  const parts: string[] = [
    "Du führst jetzt ein Nachhilfe-Gespräch. Antworte kurz und gezielt (meist 3–10 Sätze), mit Rechenschritten in LaTeX, und stelle am Ende oft eine kleine Rückfrage, die den Schüler zum Weiterdenken bringt.",
    levelText(level),
  ];
  if (ctx.task) {
    parts.push(`Der Schüler arbeitet gerade an dieser Aufgabe:\n\n${taskText(ctx.task)}`);
    if (ctx.currentStep) parts.push(`Aktueller Teilschritt: ${ctx.currentStep.prompt}\n(Interne Info, nicht verraten: richtige Antwort wäre ${ctx.currentStep.modelAnswer})`);
    parts.push(
      ctx.solutionRevealed
        ? "Die Musterlösung wurde bereits angezeigt – du darfst alles erklären."
        : "Die Musterlösung ist noch NICHT freigegeben: verrate keine Endergebnisse der Aufgabe, sondern hilf mit Hinweisen, Leitfragen und ähnlichen Beispielen mit anderen Zahlen. Erst wenn der Schüler nach mehreren Versuchen feststeckt, darfst du schrittweise mehr verraten.",
    );
  } else if (ctx.topicName) {
    parts.push(`Aktuelles Thema: ${ctx.topicName}`);
  }
  const msgs: AiMessage[] = history.slice(-20).map((m) => ({ role: m.role, content: m.content }));
  while (msgs.length && msgs[0].role === "assistant") msgs.shift();
  const r = await callAi({ instructions: parts.join("\n\n"), messages: msgs, effort: "low", maxTokens: 4000, onText, signal, fresh: true });
  return r.text;
}
