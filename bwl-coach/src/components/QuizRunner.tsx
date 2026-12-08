// Step 3: knowledge check. One question at a time, immediate feedback; on mistakes it explains the error,
// shows the correct way and offers another worked example.
import { useEffect, useState } from "react";
import type { QuizQuestion, WorkedExample } from "../data/types";
import { useStore } from "../data/store";
import { checkQuestion } from "../lib/check";
import type { TopicRef } from "../lib/lesson";
import { AnswerInput, FeedbackBox, gradeText, useBusy, type GradedResult } from "./Answer";
import { Icon } from "./Icon";
import { ExampleView } from "./LessonViews";
import { Md, Progress, Spinner } from "./ui";

export function QuizRunner({
  questions,
  topic,
  onFinish,
  onRetry,
  moreExample,
  finishLabel = "Weiter",
}: {
  questions: QuizQuestion[];
  topic: TopicRef;
  onFinish: (score: number) => void;
  onRetry?: () => void;
  moreExample?: () => Promise<WorkedExample | null>;
  finishLabel?: string;
}) {
  const recordResult = useStore((s) => s.recordResult);
  const [idx, setIdx] = useState(0);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradedResult | null>(null);
  const [score, setScore] = useState<boolean[]>([]);
  const [extra, setExtra] = useState<WorkedExample | null>(null);
  const [extraErr, setExtraErr] = useState("");
  const [busy, run] = useBusy();
  const [exBusy, runEx] = useBusy();
  const q = questions[idx];
  const done = idx >= questions.length;

  useEffect(() => {
    setIdx(0);
    setScore([]);
    setValue("");
    setResult(null);
  }, [questions]);

  const submit = () =>
    run(async () => {
      if (!q || result?.verdict === "correct" || (result && result.verdict !== "unparsable" && result.verdict !== "needs-ai")) return;
      if (!value.trim()) return;
      let r: GradedResult = checkQuestion(q, value);
      if (q.type === "text") r = await gradeText({ question: q.question, modelAnswer: q.modelAnswer, studentAnswer: value, keywords: q.keywords });
      if (r.verdict === "unparsable") {
        setResult(r);
        return;
      }
      if (r.verdict === "needs-ai") {
        // no automatic check possible: show the model answer and let the student judge
        setResult({ verdict: "needs-ai", feedback: "Vergleiche deine Antwort selbst mit der Musterantwort:" });
        return;
      }
      const ok = r.verdict === "correct";
      setResult(r);
      setScore((s) => [...s, ok]);
      recordResult({
        topicId: topic.id,
        topicName: topic.name,
        area: topic.area,
        correct: ok,
        kind: "quiz",
        label: `Wissenscheck: ${topic.name}`,
        mistake: ok ? undefined : { question: q.question, studentAnswer: q.type === "mc" ? q.options[Number(value)] ?? value : value, correction: `${q.modelAnswer}\n\n${q.explanation}` },
      });
    });

  const selfJudge = (ok: boolean) => {
    setResult({ verdict: ok ? "correct" : "wrong", feedback: ok ? "Super, du hast es selbst richtig eingeschätzt." : "Kein Problem – lies dir die Musterantwort genau durch." });
    setScore((s) => [...s, ok]);
    recordResult({ topicId: topic.id, topicName: topic.name, area: topic.area, correct: ok, kind: "quiz", label: `Wissenscheck: ${topic.name}`, mistake: ok ? undefined : { question: q.question, studentAnswer: value, correction: q.modelAnswer } });
  };

  const next = () => {
    setIdx((i) => i + 1);
    setValue("");
    setResult(null);
    setExtra(null);
    setExtraErr("");
  };

  const loadExample = () =>
    runEx(async () => {
      setExtraErr("");
      try {
        const ex = await moreExample?.();
        if (ex) setExtra(ex);
      } catch (e) {
        setExtraErr(e instanceof Error ? e.message : "Beispiel konnte nicht geladen werden.");
      }
    });

  if (!questions.length) return <div className="card muted">Für dieses Thema gibt es noch keine Fragen.</div>;

  if (done) {
    const correct = score.filter(Boolean).length;
    const ratio = score.length ? correct / score.length : 0;
    return (
      <div className="card center">
        <div style={{ fontSize: "2.4rem" }}>{ratio >= 0.75 ? "🎉" : ratio >= 0.5 ? "👍" : "💪"}</div>
        <h2>
          {correct} von {score.length} richtig
        </h2>
        <p className="muted">
          {ratio >= 0.75
            ? "Stark! Du hast das Thema verstanden – jetzt geht es an die echte Aufgabe."
            : ratio >= 0.5
              ? "Gut! Schau dir die Fehler noch einmal an, dann bist du bereit."
              : "Das Thema sitzt noch nicht ganz. Lies die Erklärung oder das Beispiel noch einmal oder mach einen neuen Durchgang."}
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          {onRetry && (
            <button className="btn" onClick={onRetry}>
              <Icon name="refresh" size={18} /> Neue Fragen
            </button>
          )}
          <button className="btn primary" onClick={() => onFinish(ratio)}>
            {finishLabel} <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </div>
    );
  }

  const answered = !!result && result.verdict !== "unparsable" && result.verdict !== "needs-ai";
  return (
    <div className="card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <span className="badge primary">
          Frage {idx + 1} von {questions.length}
        </span>
        <span className="small muted">{score.filter(Boolean).length} richtig</span>
      </div>
      <Progress value={idx / questions.length} />
      <div style={{ margin: "16px 0 12px", fontSize: "1.05rem" }}>
        <Md text={q.question} />
      </div>
      <AnswerInput
        kind={q.type === "mc" ? "choice" : q.type === "number" ? "number" : "text"}
        value={value}
        onChange={(v) => !answered && setValue(v)}
        onSubmit={submit}
        options={q.options}
        unit={q.unit}
        disabled={answered}
        result={answered ? (result!.verdict === "correct" ? "correct" : "wrong") : null}
        correctIndex={q.correctIndex}
        revealCorrect
        autoFocus
      />
      {result && (
        <div style={{ marginTop: 12 }}>
          {result.verdict === "needs-ai" ? (
            <div className="callout primary">
              <Md text={result.feedback} />
              <div style={{ marginTop: 6 }}>
                <b>Musterantwort:</b> <Md text={q.modelAnswer} />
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
          ) : (
            <FeedbackBox
              result={result}
              modelAnswer={answered && result.verdict !== "correct" && q.type !== "mc" ? q.modelAnswer : undefined}
              explanation={answered ? q.explanation : undefined}
            />
          )}
        </div>
      )}
      {answered && result!.verdict !== "correct" && moreExample && (
        <div style={{ marginTop: 12 }}>
          {!extra && (
            <button className="btn" onClick={loadExample} disabled={exBusy}>
              {exBusy ? <Spinner /> : <Icon name="bulb" size={18} />} Zeig mir dazu noch ein Beispiel
            </button>
          )}
          {extraErr && <div className="callout bad small">{extraErr}</div>}
          {extra && (
            <div style={{ marginTop: 12 }}>
              <ExampleView ex={extra} revealAll />
            </div>
          )}
        </div>
      )}
      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}>
        {!answered && result?.verdict !== "needs-ai" && (
          <button className="btn primary" onClick={submit} disabled={busy || !value.trim()}>
            {busy ? <Spinner /> : <Icon name="check" size={18} />} Prüfen
          </button>
        )}
        {answered && (
          <button className="btn primary" onClick={next}>
            {idx + 1 < questions.length ? "Nächste Frage" : "Auswertung"} <Icon name="arrowRight" size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
