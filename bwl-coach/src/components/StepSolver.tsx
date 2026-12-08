// Step 4: the student solves the task in small guided steps. Hints come in increasing strength;
// the answer of a step is only shown after several attempts. Every check is exact (numbers, functions, choices)
// or done by the AI (free text).
import { useEffect, useState } from "react";
import type { GuidedStep, TaskProgress } from "../data/types";
import { useStore } from "../data/store";
import { checkStep } from "../lib/check";
import type { TopicRef } from "../lib/lesson";
import { AnswerInput, FeedbackBox, gradeText, useBusy, type GradedResult } from "./Answer";
import { Icon } from "./Icon";
import { Md, Progress, Spinner } from "./ui";

type Prog = Pick<TaskProgress, "stepIndex" | "stepsDone" | "hintsUsed" | "wrongAttempts">;

export function StepSolver({
  steps,
  progress,
  onProgress,
  topic,
  context,
  onComplete,
  onAskTutor,
}: {
  steps: GuidedStep[];
  progress: Prog;
  onProgress: (patch: Partial<Prog>) => void;
  topic: TopicRef;
  context: string;
  onComplete: () => void;
  onAskTutor?: (step: GuidedStep) => void;
}) {
  const recordResult = useStore((s) => s.recordResult);
  const idx = Math.min(progress.stepIndex, steps.length);
  const step = steps[idx];
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradedResult | null>(null);
  const [hints, setHints] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [busy, run] = useBusy();

  useEffect(() => {
    setValue("");
    setResult(null);
    setHints(0);
    setAttempts(0);
    setRevealed(false);
  }, [idx, steps]);

  const finished = idx >= steps.length;

  const solveCurrent = () => onProgress({ stepsDone: [...new Set([...progress.stepsDone, step.id])] });

  const check = () =>
    run(async () => {
      if (!step || !value.trim()) return;
      let r: GradedResult = checkStep(step, value);
      if (step.kind === "text") {
        r = await gradeText({ question: step.prompt, modelAnswer: step.modelAnswer, studentAnswer: value, keywords: step.keywords, context });
      }
      if (r.verdict === "unparsable") {
        setResult(r);
        return;
      }
      if (r.verdict === "needs-ai") {
        setResult({ verdict: "needs-ai", feedback: "Hier kann ich deine Antwort nicht automatisch prüfen. Vergleiche sie mit der Musterantwort:" });
        return;
      }
      const ok = r.verdict === "correct";
      setResult(r);
      if (!ok) {
        setAttempts((a) => a + 1);
        onProgress({ wrongAttempts: progress.wrongAttempts + 1 });
      }
      recordResult({
        topicId: topic.id,
        topicName: topic.name,
        area: topic.area,
        correct: ok,
        kind: "step",
        label: `Teilschritt: ${step.prompt.slice(0, 60)}`,
        mistake: ok ? undefined : { question: step.prompt, studentAnswer: step.kind === "choice" ? (step.options[Number(value)] ?? value) : value, correction: step.modelAnswer },
      });
      if (ok) solveCurrent();
    });

  const showHint = () => {
    setHints((h) => Math.min(h + 1, step.hints.length));
    onProgress({ hintsUsed: progress.hintsUsed + 1 });
  };

  const reveal = () => {
    setRevealed(true);
    onProgress({ hintsUsed: progress.hintsUsed + 1, stepsDone: [...new Set([...progress.stepsDone, step.id])] });
  };

  const selfJudge = (ok: boolean) => {
    setResult({ verdict: ok ? "correct" : "wrong", feedback: ok ? "Gut eingeschätzt!" : "Lies die Musterantwort genau – und dann weiter." });
    recordResult({ topicId: topic.id, topicName: topic.name, area: topic.area, correct: ok, kind: "step", label: `Teilschritt: ${step.prompt.slice(0, 60)}` });
    solveCurrent();
    if (!ok) setRevealed(true);
  };

  const next = () => {
    const ni = idx + 1;
    onProgress({ stepIndex: ni });
    if (ni >= steps.length) onComplete();
  };

  const stepDone = !!step && (progress.stepsDone.includes(step.id) || revealed || result?.verdict === "correct");
  const canRevealStep = attempts >= 2 && hints >= Math.min(2, step?.hints.length ?? 0);

  return (
    <div className="stack">
      <div className="row between">
        <span className="small muted" style={{ fontWeight: 650 }}>
          {Math.min(idx + (stepDone ? 1 : 0), steps.length)} von {steps.length} Teilschritten
        </span>
        {progress.hintsUsed > 0 && <span className="badge warn">{progress.hintsUsed} Hilfen genutzt</span>}
      </div>
      <Progress value={(idx + (stepDone ? 1 : 0)) / Math.max(1, steps.length)} tone="good" />

      {steps.slice(0, idx).map((s, i) => (
        <div className="step-card solved" key={s.id}>
          <div className="step-head">
            <span className="n">
              <Icon name="check" size={16} />
            </span>
            <span>Teilschritt {i + 1}</span>
          </div>
          <Md text={s.prompt} />
          <div className="small" style={{ marginTop: 6 }}>
            <b>Lösung:</b> <Md text={s.modelAnswer} inline />
          </div>
        </div>
      ))}

      {!finished && step && (
        <div className="step-card current">
          <div className="step-head">
            <span className="n">{idx + 1}</span>
            <span>Teilschritt {idx + 1}</span>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Md text={step.prompt} />
          </div>
          <AnswerInput
            kind={step.kind}
            value={value}
            onChange={(v) => {
              if (stepDone) return;
              setValue(v);
              if (result && result.verdict !== "correct") setResult(null);
            }}
            onSubmit={check}
            options={step.options}
            unit={step.unit}
            disabled={stepDone}
            result={result?.verdict === "correct" ? "correct" : result?.verdict === "wrong" ? "wrong" : null}
            correctIndex={step.correctIndex}
            autoFocus
          />

          {result && result.verdict !== "needs-ai" && (
            <div style={{ marginTop: 12 }}>
              <FeedbackBox result={result} modelAnswer={result.verdict === "correct" ? step.modelAnswer : undefined} />
            </div>
          )}
          {result?.verdict === "needs-ai" && !stepDone && (
            <div className="callout primary" style={{ marginTop: 12 }}>
              <Md text={result.feedback} />
              <div style={{ marginTop: 6 }}>
                <b>Musterantwort:</b> <Md text={step.modelAnswer} />
              </div>
              <div className="row" style={{ marginTop: 10 }}>
                <button className="btn good sm" onClick={() => selfJudge(true)}>
                  Hatte ich so
                </button>
                <button className="btn sm" onClick={() => selfJudge(false)}>
                  Hatte ich nicht
                </button>
              </div>
            </div>
          )}

          {step.hints.slice(0, hints).map((h, i) => (
            <div className="hint-box" key={i}>
              <b>Tipp {i + 1}:</b> <Md text={h} inline />
            </div>
          ))}

          {revealed && (
            <div className="callout primary" style={{ marginTop: 12 }}>
              <div className="callout-title">Lösung dieses Teilschritts</div>
              <Md text={step.modelAnswer} />
              <div className="small muted" style={{ marginTop: 6 }}>
                Versuch es beim nächsten Schritt wieder selbst – du schaffst das!
              </div>
            </div>
          )}

          {!stepDone && attempts >= 2 && hints < step.hints.length && (
            <div className="small muted" style={{ marginTop: 10 }}>
              Du hängst fest? Hol dir einen Tipp – das ist völlig okay.
            </div>
          )}

          <div className="row" style={{ marginTop: 14 }}>
            {!stepDone && (
              <button className="btn primary" onClick={check} disabled={busy || !value.trim()}>
                {busy ? <Spinner /> : <Icon name="check" size={18} />} Prüfen
              </button>
            )}
            {!stepDone && hints < step.hints.length && (
              <button className="btn" onClick={showHint}>
                <Icon name="bulb" size={18} /> {hints === 0 ? "Tipp" : "Noch ein Tipp"}
              </button>
            )}
            {!stepDone && canRevealStep && (
              <button className="btn ghost" onClick={reveal}>
                <Icon name="eye" size={18} /> Lösung dieses Schritts
              </button>
            )}
            {onAskTutor && !stepDone && (
              <button className="btn ghost" onClick={() => onAskTutor(step)}>
                <Icon name="chat" size={18} /> Tutor fragen
              </button>
            )}
            <span className="spacer" />
            {stepDone && (
              <button className="btn primary" onClick={next}>
                {idx + 1 < steps.length ? "Nächster Teilschritt" : "Fertig – zur Musterlösung"} <Icon name="arrowRight" size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {!finished && idx + 1 < steps.length && <div className="small muted center">Noch {steps.length - idx - 1} weitere Teilschritte</div>}
    </div>
  );
}
