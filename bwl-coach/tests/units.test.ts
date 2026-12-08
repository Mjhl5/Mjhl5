// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { parseJsonLoose } from "../src/ai/provider";
import { normChart, normExtraction, normGrade, normQuestion, normStep, normSteps } from "../src/ai/normalize";
import { noteFromPoints, notenpunkte } from "../src/lib/grading";
import { markdownToPlain, renderMarkdown } from "../src/lib/markdown";
import { formatPageRange, parsePageRange } from "../src/upload/pdf";
import { cleanFileTitle, looksLikeTask, splitOffline } from "../src/upload/offlineSplit";
import { offlineBreakEvenPlan, parseBreakEvenGivens, parseGermanNumber } from "../src/content/lg5/fromText";

// Excerpt in the shape the PDF reader produces (one line per text line, running header on every page).
const SCRIPT = `LERNGEBIET 5 – PRODUKTION UND KOSTEN FOS 12
5.5.5.4 Stückkostenminimum
Das Stückkostenminimum liegt wie das Gewinnmaximum ebenfalls an der Kapazitätsgrenze.
Beispiel:
Für einen Betrieb gelten folgende Daten:
Verkaufspreis: p = 10,00 €/ME, Fixkosten Kf = 2.000,00 €, variable Stückkosten 5,00 €/ME
a) Erstellen Sie die Kostenfunktion K(x), Erlösfunktion E(x) und die Gewinnfunktion G(x).
b) Berechnen Sie mathematisch die Gewinnschwelle.
a) K(x) = 5x + 2.000,00 E(x) = 10x
b) Gewinnschwelle
x = 400

LERNGEBIET 5 – PRODUKTION UND KOSTEN FOS 12
ÜBUNGSAUFGABE 12
1. Wie errechnet sich der
a. Gewinn bei linearer Kosten- und Erlösfunktion?
b. der Gesamterlös unter der Annahme, dass ein einheitlicher Preis pro Stück erzielt wird?
2. Was versteht man unter der Gewinnschwelle (Break-Even-Point)? Geben Sie auch die Formel an.
4. Die Elektronik-AG in Saarbrücken plant, einen Zweig-
betrieb zu errichten. Die Planung rechnet mit folgenden Daten:
• fixe Kosten je Periode: 50.000,00 €
a. Wie viele Taschenrechner muss die Elektronik-AG produzieren und absetzen, um gerade sämtliche Kosten zu
decken?

LERNGEBIET 5 – PRODUKTION UND KOSTEN FOS 12
b. Wie hoch ist der maximale Periodengewinn?
5.5.6 Ursachen für Verschiebungen der kritischen Punkte
2. Anpassungsmöglichkeit:
Theorietext, der keine Aufgabe ist.
ÜBUNGSAUFGABE 13
3. Die Möbelschreinerei „Holzwurm“ setzt derzeit 4 Schreiner ein.
Erläutern Sie, wie die Möbelschreinerei die Produktion mit den folgenden Anpassungsmöglichkeiten erhöhen kann.
*** E n d e ***`;

describe("offline task recognition", () => {
  const r = splitOffline(SCRIPT);
  const byNumber = Object.fromEntries(r.tasks.map((t, i) => [t.number, { ...t, include: r.include[i] }]));

  it("finds the exercises with their numbers", () => {
    expect(r.tasks.map((t) => t.number)).toEqual(["Beispiel a", "Beispiel b", "12.1 a", "12.1 b", "12.2", "12.4 a", "12.4 b", "13.3"]);
  });
  it("leaves out theory and printed solutions, and does not tick worked examples", () => {
    expect(r.tasks.some((t) => /Theorietext|x = 400|10x/.test(t.statement))).toBe(false);
    expect(byNumber["Beispiel a"].include).toBe(false);
    expect(byNumber["12.2"].include).toBe(true);
  });
  it("drops running headers, joins hyphenated words and keeps the shared situation as context", () => {
    expect(r.tasks.some((t) => /LERNGEBIET/.test(t.statement + t.context))).toBe(false);
    expect(byNumber["12.4 a"].context).toContain("Zweigbetrieb");
    expect(byNumber["12.4 a"].context).toContain("50.000,00 €");
    expect(byNumber["12.1 a"].context).toBe("Wie errechnet sich der");
    expect(byNumber["Beispiel b"].context).toContain("Fixkosten Kf = 2.000,00 €");
  });
  it("assigns built-in topics", () => {
    expect(byNumber["12.4 a"].topicName).toMatch(/Gewinnschwelle/);
    expect(byNumber["12.4 b"].topicName).toMatch(/Gewinnmaximum/);
    expect(byNumber["13.3"].topicName).toMatch(/Anpassung/);
    expect(byNumber["12.4 a"].kind).toBe("rechnen");
  });
  it("recognises the built-in LG 5 exercises", () => {
    expect(r.knownBuiltin).toBe(true);
    expect(splitOffline("Aufgabe 1: Berechnen Sie den Gewinn.").knownBuiltin).toBe(false);
  });
  it("keeps unstructured text as one task instead of losing it", () => {
    const one = splitOffline("Ein Unternehmen hat Fixkosten von 12.000 €.");
    expect(one.tasks).toHaveLength(1);
    expect(one.include).toEqual([true]);
  });
  it("handles plain 'Aufgabe n' worksheets", () => {
    const w = splitOffline("Aufgabe 1\nBerechnen Sie die Gewinnschwelle.\nAufgabe 2\nErläutern Sie den Begriff Kapazität.");
    expect(w.tasks.map((t) => t.number)).toEqual(["1", "2"]);
    expect(w.tasks[0].statement).toBe("Berechnen Sie die Gewinnschwelle.");
  });
  it("detects task-like text", () => {
    expect(looksLikeTask("Berechnen Sie den Gewinn.")).toBe(true);
    expect(looksLikeTask("Wie hoch ist der Gewinn?")).toBe(true);
    expect(looksLikeTask("Die Fixkosten bleiben konstant.")).toBe(false);
  });
  it("cleans file names into titles", () => {
    expect(cleanFileTitle("c5035ded-LG_5_Skript_Produktion_und_Kosten_-_SuS_3.pdf")).toBe("LG 5 Skript Produktion und Kosten – SuS 3");
    expect(cleanFileTitle("Arbeitsblatt.docx")).toBe("Arbeitsblatt");
  });
});

describe("page ranges", () => {
  it("parses ranges, single pages and clamps to the document", () => {
    expect(parsePageRange("41-43, 45", 51)).toEqual([41, 42, 43, 45]);
    expect(parsePageRange("50-60", 51)).toEqual([50, 51]);
    expect(parsePageRange("", 51)).toEqual([]);
  });
  it("formats ranges compactly", () => {
    expect(formatPageRange([45, 41, 42, 43])).toMatch(/41.43, 45/);
  });
});

describe("grading", () => {
  it("maps percentages to Notenpunkte", () => {
    expect(notenpunkte(1)).toBe(15);
    expect(notenpunkte(0.95)).toBe(15);
    expect(notenpunkte(0.5)).toBe(6);
    expect(notenpunkte(0.2)).toBe(1);
    expect(notenpunkte(0.1)).toBe(0);
  });
  it("maps Notenpunkte to grades", () => {
    expect(noteFromPoints(15)).toBe("1+");
    expect(noteFromPoints(13)).toBe("1-");
    expect(noteFromPoints(11)).toBe("2");
    expect(noteFromPoints(5)).toBe("4");
    expect(noteFromPoints(1)).toBe("5-");
    expect(noteFromPoints(0)).toBe("6");
  });
});

describe("normalising AI output", () => {
  it("turns broken multiple choice into a text question", () => {
    expect(normQuestion({ type: "mc", question: "?", options: ["a"], correctIndex: 3 }).type).toBe("text");
    expect(normQuestion({ type: "number", question: "?", answer: null }).type).toBe("text");
    const ok = normQuestion({ type: "number", question: "x?", answer: 400, tolerance: -1 });
    expect(ok).toMatchObject({ type: "number", answer: 400, tolerance: 1 });
  });
  it("validates guided steps and keeps only usable wrong patterns", () => {
    const st = normStep({ kind: "function", prompt: "K(x)?", fn: { slope: 30, intercept: 50000 }, wrongPatterns: [{ value: 2500, feedback: "x" }, { value: null, feedback: "y" }] });
    expect(st.kind).toBe("function");
    expect(st.fn).toEqual({ slope: 30, intercept: 50000 });
    expect(st.wrongPatterns).toHaveLength(1);
    expect(normStep({ kind: "function", prompt: "?" }).kind).toBe("text");
    const steps = normSteps([{ id: "a", prompt: "1" }, { id: "a", prompt: "2" }, { prompt: "" }]);
    expect(steps).toHaveLength(2);
    expect(new Set(steps.map((s) => s.id)).size).toBe(2);
  });
  it("rejects incomplete charts", () => {
    expect(normChart({ kind: "break-even", p: 50, kv: 30 })).toBeNull();
    expect(normChart({ kind: "pie" })).toBeNull();
    expect(normChart({ kind: "break-even", p: 50, kv: 30, kf: 50000, xmax: 4000 })).toMatchObject({ kf: 50000, xmax: 4000 });
  });
  it("cleans extractions", () => {
    const ex = normExtraction({ title: "", area: "quatsch", tasks: [{ statement: "Berechne x", kind: "foo" }, { statement: "  " }] });
    expect(ex.title).toBe("Hochgeladenes Material");
    expect(ex.tasks).toHaveLength(1);
    expect(ex.tasks[0]).toMatchObject({ number: "1", kind: "gemischt", chart: null });
  });
  it("clamps grades", () => {
    expect(normGrade({ verdict: "correct", score: 7 }).score).toBe(1);
    expect(normGrade({ verdict: "maybe" }).verdict).toBe("wrong");
  });
  it("parses JSON wrapped in prose or code fences", () => {
    expect(parseJsonLoose('{"a":1}')).toEqual({ a: 1 });
    expect(parseJsonLoose('Hier:\n```json\n{"a":2}\n```')).toEqual({ a: 2 });
    expect(parseJsonLoose('Antwort: {"a":3} fertig')).toEqual({ a: 3 });
    expect(() => parseJsonLoose("kein json")).toThrow();
  });
});

describe("markdown and math", () => {
  it("renders formulas with KaTeX and keeps them out of Markdown parsing", () => {
    const html = renderMarkdown("Gewinn: $G(x) = E(x) - K(x)$ und **fett**");
    expect(html).toContain("katex");
    expect(html).toContain("<strong>fett</strong>");
    expect(html).not.toContain("KXMATH");
  });
  it("strips scripts and event handlers", () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"><script>alert(2)</script>Text');
    expect(html).not.toMatch(/onerror|<script/i);
    expect(html).toContain("Text");
  });
  it("makes plain text for previews", () => {
    expect(markdownToPlain("**Hallo** $x^2$")).toMatch(/Hallo/);
  });
});

describe("offline steps from the numbers in a task", () => {
  it("reads German numbers", () => {
    expect(parseGermanNumber("12.000")).toBe(12000);
    expect(parseGermanNumber("50.000,00")).toBe(50000);
    expect(parseGermanNumber("4 000")).toBe(4000);
    expect(parseGermanNumber("2,5")).toBe(2.5);
  });
  it("finds the givens of the Elektronik-AG task", () => {
    const ctx = "• fixe Kosten je Periode: 50.000,00 €\n• variable Stückkosten: 30,00 €\n• Kapazität: 4 000 Stück/Periode\n• Verkaufspreis je Stück: 50,00 €";
    expect(parseBreakEvenGivens(ctx)).toMatchObject({ kf: 50000, kv: 30, p: 50, xmax: 4000 });
    const plan = offlineBreakEvenPlan("t", "Wie viele Taschenrechner muss die Elektronik-AG produzieren, um gerade sämtliche Kosten zu decken?", ctx)!;
    expect(plan.steps.map((s) => s.kind)).toEqual(["function", "function", "number"]);
    expect(plan.steps[2].answer).toBe(2500);
    expect(plan.chart).toMatchObject({ kind: "break-even", kf: 50000, xmax: 4000 });
    const max = offlineBreakEvenPlan("t", "Wie hoch ist der maximale Periodengewinn?", ctx)!;
    expect(max.steps.at(-1)!.answer).toBe(30000);
  });
  it("understands short pasted tasks", () => {
    const plan = offlineBreakEvenPlan("t", "Ein Betrieb hat Fixkosten von 12.000 €, variable Stückkosten von 8 € und verkauft zu 20 €. Berechnen Sie die Gewinnschwelle.", "")!;
    expect(plan.steps.at(-1)!.answer).toBe(1000);
    expect(plan.solution.learning).toContain("Gegeben");
  });
  it("computes the utilisation", () => {
    const plan = offlineBreakEvenPlan("t", "Nach Aufnahme der Produktion beträgt der Absatz 3 500 Taschenrechner pro Periode. Berechnen Sie den Beschäftigungsgrad.", "Kapazität: 4 000 Stück/Periode")!;
    expect(plan.steps).toHaveLength(1);
    expect(plan.steps[0].answer).toBeCloseTo(87.5);
  });
  it("invents nothing: missing numbers or other questions give no steps", () => {
    expect(offlineBreakEvenPlan("t", "Berechnen Sie die Gewinnschwelle.", "Fixkosten: 1.000 €")).toBeNull();
    expect(offlineBreakEvenPlan("t", "Erläutern Sie den Marketing-Mix.", "Fixkosten: 1.000 €, variable Stückkosten 2 €, Preis 5 €")).toBeNull();
  });
});
