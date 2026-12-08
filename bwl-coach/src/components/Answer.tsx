// Answer input for numbers, functions, choices and text + checking (exact offline checks, AI for free text).
import { useState } from "react";
import { aiGrade } from "../ai/tutor";
import { aiReady } from "../ai/provider";
import { checkKeywords, type CheckResult } from "../lib/check";
import { Md } from "./ui";

export type AnswerKind = "number" | "choice" | "text" | "function";

export function AnswerInput({
  kind,
  value,
  onChange,
  onSubmit,
  options = [],
  unit = "",
  disabled,
  result,
  correctIndex,
  revealCorrect,
  autoFocus,
}: {
  kind: AnswerKind;
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  options?: string[];
  unit?: string;
  disabled?: boolean;
  result?: "correct" | "wrong" | null;
  correctIndex?: number;
  revealCorrect?: boolean;
  autoFocus?: boolean;
}) {
  if (kind === "choice") {
    return (
      <div className="choice-list" role="radiogroup">
        {options.map((o, i) => {
          const selected = value === String(i);
          let cls = "choice";
          if (result === "correct" && selected) cls += " correct";
          else if (result === "wrong" && selected) cls += " wrong";
          else if (result === "wrong" && revealCorrect && i === correctIndex) cls += " correct";
          else if (selected) cls += " selected";
          return (
            <button key={i} type="button" role="radio" aria-checked={selected} className={cls} disabled={disabled} onClick={() => onChange(String(i))}>
              <span className="key">{String.fromCharCode(65 + i)}</span>
              <Md text={o} inline />
            </button>
          );
        })}
      </div>
    );
  }
  if (kind === "text") {
    return (
      <textarea
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Antworte in eigenen Worten …"
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label="Deine Antwort"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSubmit?.();
        }}
      />
    );
  }
  return (
    <div className="input-group">
      <input
        className="input"
        value={value}
        inputMode={kind === "number" ? "decimal" : "text"}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={kind === "function" ? "z. B. K(x) = 30x + 50.000" : "Dein Ergebnis, z. B. 2.500 oder 87,5"}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit?.();
        }}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label="Deine Antwort"
      />
      {unit && kind === "number" && <span className="addon">{unit}</span>}
    </div>
  );
}

export interface GradedResult extends CheckResult {
  byAi?: boolean;
  correction?: string;
}

/** Grades a free-text answer: AI when available, otherwise keyword coverage. */
export async function gradeText(input: {
  question: string;
  modelAnswer: string;
  studentAnswer: string;
  keywords: string[];
  context?: string;
}): Promise<GradedResult> {
  if (aiReady()) {
    try {
      const g = await aiGrade(input);
      return { verdict: g.verdict, feedback: g.feedback, correction: g.correction, byAi: true };
    } catch {
      /* fall back to keywords */
    }
  }
  if (!input.keywords.length) return { verdict: "needs-ai", feedback: "" };
  const k = checkKeywords(input.studentAnswer, input.keywords);
  return { verdict: k.verdict, feedback: k.feedback };
}

export function useBusy() {
  const [busy, setBusy] = useState(false);
  const run = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true);
    try {
      return await fn();
    } finally {
      setBusy(false);
    }
  };
  return [busy, run] as const;
}

export function FeedbackBox({ result, modelAnswer, explanation }: { result: GradedResult; modelAnswer?: string; explanation?: string }) {
  const tone = result.verdict === "correct" ? "good" : result.verdict === "partial" ? "warn" : result.verdict === "unparsable" ? "primary" : "bad";
  const title =
    result.verdict === "correct" ? "✅ Richtig!" : result.verdict === "partial" ? "🟡 Fast – da fehlt noch etwas" : result.verdict === "unparsable" ? "🤔 Nicht erkannt" : "❌ Noch nicht richtig";
  return (
    <div className={"callout " + tone} role="status" aria-live="polite">
      <div className="callout-title">{title}</div>
      {result.feedback && result.feedback.replace(/[!.\s]/g, "") !== "Richtig" && <Md text={result.feedback.replace(/^Richtig!\s*/, "")} />}
      {result.correction && result.verdict !== "correct" && (
        <div style={{ marginTop: 6 }}>
          <b>So wäre es richtig:</b> <Md text={result.correction} />
        </div>
      )}
      {modelAnswer && (
        <div style={{ marginTop: 6 }}>
          <b>Richtige Antwort:</b> <Md text={modelAnswer} />
        </div>
      )}
      {explanation && (
        <div style={{ marginTop: 6 }}>
          <b>Warum?</b> <Md text={explanation} />
        </div>
      )}
      {result.byAi && <div className="tiny muted" style={{ marginTop: 6 }}>Bewertet von der KI</div>}
    </div>
  );
}
