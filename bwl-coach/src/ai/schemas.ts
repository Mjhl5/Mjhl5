// JSON schemas for structured AI output (Claude structured outputs: every object closed, all keys required).
import { AREAS } from "../content/areas";

type Schema = Record<string, unknown>;

const str: Schema = { type: "string" };
const num: Schema = { type: "number" };
const int: Schema = { type: "integer" };
const bool: Schema = { type: "boolean" };
const strArr: Schema = { type: "array", items: str };
const nullable = (s: Schema): Schema => ({ anyOf: [s, { type: "null" }] });
const arr = (items: Schema): Schema => ({ type: "array", items });
const en = (values: readonly string[]): Schema => ({ type: "string", enum: [...values] });

export function obj(props: Record<string, Schema>, description?: string): Schema {
  return {
    type: "object",
    ...(description ? { description } : {}),
    properties: props,
    required: Object.keys(props),
    additionalProperties: false,
  };
}

const areaEnum = en(AREAS.map((a) => a.id));

export const explanationSchema = obj({
  title: str,
  intro: { type: "string", description: "Einfache Einführung (Markdown), 4–8 Sätze: Worum geht es, wozu braucht man das?" },
  keyTerms: arr(obj({ term: str, definition: str })),
  formulas: arr(obj({ name: str, formula: { type: "string", description: "LaTeX ohne $-Zeichen" }, meaning: { type: "string", description: "Was bedeuten die Zeichen? (Markdown)" } })),
  everydayExample: { type: "string", description: "Beispiel aus dem Alltag eines Jugendlichen (Markdown)" },
  companyExample: { type: "string", description: "Beispiel aus einem Unternehmen (Markdown)" },
  howTo: { type: "array", items: str, description: "Allgemeines Vorgehen in Schritten für solche Aufgaben" },
  summary: { type: "string", description: "Merksatz (1–3 Sätze)" },
  commonMistakes: { type: "array", items: str, description: "Typische Fehler von Schülern" },
});

export const exampleSchema = obj({
  title: str,
  statement: { type: "string", description: "Aufgabenstellung des ähnlichen Beispiels mit ANDEREN Zahlen als die Originalaufgabe" },
  givens: strArr,
  steps: arr(
    obj({
      title: str,
      explanation: { type: "string", description: "Was wird in diesem Schritt gemacht?" },
      calculation: { type: "string", description: "Vollständige Rechnung in LaTeX ($$...$$), kein Schritt übersprungen; leer, wenn nichts zu rechnen ist" },
      why: { type: "string", description: "Warum macht man das so?" },
    }),
  ),
  result: str,
  takeaway: { type: "string", description: "Was kann man sich aus dem Beispiel merken?" },
});

export const quizQuestionSchema = obj({
  id: str,
  type: en(["mc", "number", "text"]),
  question: str,
  options: { type: "array", items: str, description: "Nur bei mc: 3–4 Antwortmöglichkeiten, sonst leer" },
  correctIndex: { type: "integer", description: "Nur bei mc: Index der richtigen Option, sonst -1" },
  answer: { ...nullable(num), description: "Nur bei number: das exakte Ergebnis als Zahl, sonst null" },
  tolerance: { type: "number", description: "Erlaubte absolute Abweichung bei number (z. B. 0.01 bei Euro-Beträgen), sonst 0" },
  unit: { type: "string", description: "Einheit des Ergebnisses (z. B. €, Stück, %), sonst leer" },
  modelAnswer: { type: "string", description: "Die richtige Antwort, kurz" },
  explanation: { type: "string", description: "Warum ist das richtig? Welcher Denkfehler ist typisch?" },
  keywords: { type: "array", items: str, description: "Nur bei text: 2–5 Schlüsselbegriffe einer guten Antwort; Alternativen mit | trennen" },
});

export const quizSchema = obj({ questions: arr(quizQuestionSchema) });

export const guidedStepSchema = obj({
  id: str,
  prompt: { type: "string", description: "Leitfrage an den Schüler für diesen Teilschritt (verrät das Ergebnis NICHT)" },
  kind: en(["number", "choice", "text", "function"]),
  answer: { ...nullable(num), description: "Bei number: exaktes Ergebnis; sonst null" },
  tolerance: { type: "number", description: "Bei number: erlaubte absolute Abweichung, sonst 0" },
  unit: str,
  options: { type: "array", items: str, description: "Bei choice: Optionen, sonst leer" },
  correctIndex: { type: "integer", description: "Bei choice: Index der richtigen Option, sonst -1" },
  fn: { ...nullable(obj({ slope: num, intercept: num })), description: "Bei function (lineare Funktion y = slope·x + intercept), sonst null" },
  modelAnswer: { type: "string", description: "Richtige Antwort auf diesen Teilschritt mit Rechenweg" },
  hints: { type: "array", items: str, description: "3 Hinweise mit steigender Hilfe; der letzte verrät fast die Lösung" },
  wrongPatterns: arr(obj({ value: num, feedback: { type: "string", description: "Erklärung, welcher Denkfehler zu diesem falschen Ergebnis führt" } })),
  keywords: { type: "array", items: str, description: "Bei text: Schlüsselbegriffe einer guten Antwort (Alternativen mit |)" },
});

export const solutionSchema = obj({
  learning: { type: "string", description: "Ausführliche Lernlösung: jeder Schritt mit Erklärung, Formel, Rechnung und Begründung" },
  short: { type: "string", description: "Kurze, saubere Lösung wie für ein Arbeitsblatt / eine Klassenarbeit" },
});

const chartSchema = obj({
  kind: en(["break-even", "unit-costs", "kinked-costs"]),
  p: nullable(num),
  kv: nullable(num),
  kf: nullable(num),
  xmax: nullable(num),
  xNormal: nullable(num),
  kvNew: nullable(num),
  xUnit: nullable(str),
});

export const extractSchema = obj({
  title: { type: "string", description: "Kurzer Titel für das Material (z. B. 'Übung 12 – Break-Even')" },
  subject: { type: "string", description: "Fach/Lernfeld, falls erkennbar" },
  area: areaEnum,
  notes: { type: "array", items: str, description: "Kurze Hinweise zum Material (z. B. 'Seite 3 enthält nur Theorie')" },
  unreadable: { type: "array", items: str, description: "Stellen, die unleserlich oder abgeschnitten sind" },
  questions: { type: "array", items: str, description: "Rückfragen an den Schüler, falls etwas unklar ist" },
  tasks: arr(
    obj({
      number: { type: "string", description: "Aufgabennummer wie im Material (z. B. '12.4 a'); fortlaufend vergeben, wenn keine vorhanden" },
      title: { type: "string", description: "Kurzer Titel (max. 6 Wörter)" },
      statement: { type: "string", description: "Aufgabentext WÖRTLICH und vollständig (Tabellen als Markdown-Tabelle, Formeln in LaTeX)" },
      context: { type: "string", description: "Gemeinsame Ausgangssituation/Daten, die für diese Teilaufgabe gelten (wörtlich), sonst leer" },
      area: areaEnum,
      topicName: { type: "string", description: "Konkretes BWL-Thema, z. B. 'Gewinnschwelle (Break-Even-Point)'" },
      kind: en(["rechnen", "erklaeren", "zeichnen", "zuordnen", "gemischt"]),
      givens: { type: "array", items: str, description: "Gegebene Werte, z. B. 'Fixkosten: 50.000 €'" },
      unclear: { type: "array", items: str, description: "Was an DIESER Aufgabe unleserlich/unklar ist" },
      chart: { ...nullable(chartSchema), description: "Nur für lineare Kosten/Erlös-Diagramme mit bekannten Zahlen, sonst null" },
    }),
  ),
});

export const topicPackSchema = obj({
  explanation: explanationSchema,
  example: exampleSchema,
  quiz: arr(quizQuestionSchema),
});

export const planSchema = obj({
  steps: arr(guidedStepSchema),
  solution: solutionSchema,
});

export const gradeSchema = obj({
  verdict: en(["correct", "partial", "wrong"]),
  score: { type: "number", description: "0 bis 1" },
  feedback: { type: "string", description: "Rückmeldung an den Schüler: was ist gut, was fehlt oder ist falsch, und warum" },
  correction: { type: "string", description: "Wie eine richtige Antwort aussieht" },
});

export const practiceSchema = obj({
  items: arr(
    obj({
      title: str,
      statement: str,
      steps: arr(guidedStepSchema),
      solution: solutionSchema,
    }),
  ),
});

export const examSchema = obj({
  title: str,
  questions: arr(
    obj({
      question: quizQuestionSchema,
      points: { type: "integer", description: "Punkte (1–6)" },
      topicName: str,
    }),
  ),
});

export const examGradeSchema = obj({
  results: arr(obj({ index: int, points: num, feedback: str })),
  overall: { type: "string", description: "Gesamtrückmeldung: Stärken, Schwächen, was wiederholen" },
});

export const topicDetectSchema = obj({
  area: areaEnum,
  topicName: str,
  isBwl: bool,
});
