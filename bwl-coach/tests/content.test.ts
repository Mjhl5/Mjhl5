import { describe, expect, it } from "vitest";
import { checkFunction, checkNumber, checkStep } from "../src/lib/check";
import { parseLinear, parseNumber } from "../src/lib/parse";
import { TOPICS, matchBuiltinTopic, practiceFor } from "../src/content/lg5/topics";
import { buildLg5Worksheet } from "../src/content/lg5/worksheet";
import { beScenario } from "../src/content/lg5/generators";

describe("parseNumber (German input)", () => {
  it.each([
    ["2.500", 2500],
    ["2500", 2500],
    ["2 500 Stück", 2500],
    ["87,5 %", 87.5],
    ["87.5", 87.5],
    ["30.000,00 €", 30000],
    ["114.320,00 €", 114320],
    ["0,25", 0.25],
    ["0.375", 0.375],
    ["-5.000", -5000],
    ["x = 2.500", 2500],
    ["K(4000) = 170.000", 170000],
    ["50000 / 20 = 2500", 2500],
    ["bei 2500 Stück", 2500],
    ["40,80", 40.8],
  ])("%s -> %d", (input, expected) => {
    expect(parseNumber(input)).toBeCloseTo(expected, 6);
  });

  it("rejects ambiguous text", () => {
    expect(parseNumber("weiß nicht")).toBeNull();
    expect(parseNumber("2500 und 3000")).toBeNull();
  });
});

describe("parseLinear", () => {
  it.each([
    ["K(x) = 30x + 50.000", 30, 50000],
    ["30x+50000", 30, 50000],
    ["50000 + 30x", 30, 50000],
    ["E(x)=50x", 50, 0],
    ["G(x) = 20x – 50.000", 20, -50000],
    ["20 · x - 50000", 20, -50000],
    ["0,5x + 20", 0.5, 20],
    ["x + 3", 1, 3],
  ])("%s", (input, s, i) => {
    const f = parseLinear(input);
    expect(f).not.toBeNull();
    expect(f!.slope).toBeCloseTo(s);
    expect(f!.intercept).toBeCloseTo(i);
  });
  it("rejects non-linear", () => {
    expect(parseLinear("x^2 + 3")).toBeNull();
    expect(parseLinear("hallo")).toBeNull();
  });
});

describe("checks", () => {
  it("recognises typical break-even mistakes", () => {
    const ws = buildLg5Worksheet();
    const step = ws.tasks.find((t) => t.id === "u12-4a")!.lesson.steps![2];
    expect(checkStep(step, "2500").verdict).toBe("correct");
    const wrong = checkStep(step, "1000");
    expect(wrong.verdict).toBe("wrong");
    expect(wrong.feedback).toContain("Preis");
  });
  it("detects swapped function parameters", () => {
    expect(checkFunction("50000x + 30", 30, 50000).feedback).toContain("vertauscht");
    expect(checkFunction("30x + 50000", 30, 50000).verdict).toBe("correct");
  });
  it("accepts percent as fraction", () => {
    expect(checkNumber("0,875", 87.5, 0, "%").verdict).toBe("correct");
  });
});

describe("built-in worksheet Übung 12/13", () => {
  const ws = buildLg5Worksheet();
  it("contains all tasks", () => {
    expect(ws.tasks.map((t) => t.number)).toEqual([
      "12.1 a", "12.1 b", "12.2", "12.3", "12.4 a", "12.4 b", "12.4 c", "12.4 d",
      "13.1 a", "13.1 b", "13.1 c", "13.1 d", "13.2", "13.3", "13.4", "13.5",
    ]);
  });
  it("has correct key results", () => {
    const ans = (task: string, i: number) => ws.tasks.find((t) => t.id === task)!.lesson.steps![i].answer;
    expect(ans("u12-4a", 2)).toBe(2500);
    expect(ans("u12-4c", 2)).toBe(30000);
    expect(ans("u12-4d", 1)).toBe(87.5);
    expect(ans("u13-3", 2)).toBe(6);
    expect(ans("u13-3", 3)).toBe(12);
    expect(ans("u13-5", 3)).toBe(114320);
    expect(40 * 1.02).toBeCloseTo(ans("u13-5", 0)!);
  });
  it("every task has steps, solution and a resolvable topic", () => {
    for (const t of ws.tasks) {
      expect(t.lesson.steps!.length).toBeGreaterThan(0);
      expect(t.lesson.solution!.short.length).toBeGreaterThan(5);
      expect(TOPICS.some((tp) => tp.id === t.topicId)).toBe(true);
      for (const s of t.lesson.steps!) {
        if (s.kind === "choice") expect(s.correctIndex).toBeGreaterThanOrEqual(0);
        if (s.kind === "number") expect(Number.isFinite(s.answer)).toBe(true);
        expect(s.hints.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("generators", () => {
  it("break-even scenarios are consistent", () => {
    for (let seed = 0; seed < 300; seed++) {
      const s = beScenario(seed);
      const xgs = s.kf / (s.p - s.kv);
      expect(Number.isInteger(xgs)).toBe(true);
      expect(xgs).toBeLessThan(s.xmax);
      expect(s.sold).toBeLessThanOrEqual(s.xmax);
    }
  });
  it("every topic produces example, quiz and practice for many seeds", () => {
    for (const tp of TOPICS) {
      for (let seed = 0; seed < 40; seed++) {
        const ex = tp.example(seed);
        expect(ex.steps.length).toBeGreaterThan(0);
        expect(ex.statement).not.toContain("NaN");
        expect(ex.statement).not.toContain("undefined");
        const quiz = tp.quiz(seed);
        expect(quiz.length).toBeGreaterThanOrEqual(3);
        for (const q of quiz) {
          if (q.type === "mc") expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          if (q.type === "number") expect(Number.isFinite(q.answer)).toBe(true);
        }
        const p = practiceFor(tp.id, seed)!;
        expect(p.steps.length).toBeGreaterThan(0);
        const json = JSON.stringify(p);
        expect(json).not.toContain("NaN");
        expect(json).not.toContain("undefined");
        expect(json).not.toContain("Infinity");
        for (const st of p.steps) {
          if (st.kind === "number") {
            expect(Number.isFinite(st.answer)).toBe(true);
            // the model answer number must be accepted by the checker
            expect(checkStep(st, String(st.answer).replace(".", ",")).verdict).toBe("correct");
          }
          if (st.kind === "function") {
            expect(checkStep(st, `${st.fn!.slope}x + ${st.fn!.intercept}`.replace("+ -", "- ").replace(/\./g, ",")).verdict).toBe("correct");
          }
        }
      }
    }
  });
  it("maps AI topic names to built-in topics", () => {
    expect(matchBuiltinTopic("Break-Even-Analyse")!.id).toBe("gewinnschwelle");
    expect(matchBuiltinTopic("Zeitliche Anpassung und Überstunden")!.id).toBe("zeitliche-anpassung-kosten");
    expect(matchBuiltinTopic("Marketing-Mix")).toBeNull();
  });
});
