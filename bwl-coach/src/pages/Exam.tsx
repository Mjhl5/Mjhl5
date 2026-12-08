// "Prüfungssimulation": like a class test – no hints, no feedback until submission, timer, graded afterwards
// with points, Notenpunkte (0–15) and grade. Mistakes go into "Wiederholen".
import { useEffect, useMemo, useState } from "react";
import { useAi } from "../ai/provider";
import { aiExam, aiExamGrade, type ExamQuestion } from "../ai/tutor";
import { AnswerInput } from "../components/Answer";
import { Icon } from "../components/Icon";
import { Callout, Md, Thinking } from "../components/ui";
import { normalizeArea } from "../content/areas";
import { TOPIC_BY_ID, TOPICS } from "../content/lg5/topics";
import { useStore } from "../data/store";
import type { ExamResult } from "../data/types";
import { checkKeywords, checkQuestion } from "../lib/check";
import { topicKey, uid } from "../lib/id";
import { num, relTime } from "../lib/format";
import { matchBuiltinTopic } from "../content/lg5/topics";

/** Common German upper-secondary scale: percentage → Notenpunkte. */
export function notenpunkte(ratio: number): number {
  const p = ratio * 100;
  const limits = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 33, 27, 20];
  for (let i = 0; i < limits.length; i++) if (p >= limits[i]) return 15 - i;
  return 0;
}

export function noteFromPoints(np: number): string {
  if (np === 0) return "6";
  const base = 6 - Math.ceil(np / 3);
  const r = np % 3;
  return `${base}${r === 0 ? "+" : r === 2 ? "" : "-"}`;
}

const POINTS = { mc: 1, number: 2, text: 3 } as const;

function offlineExam(topicIds: string[], count: number): ExamQuestion[] {
  const seed = Math.floor(Math.random() * 100000);
  const pool: ExamQuestion[] = [];
  topicIds.forEach((id, i) => {
    const tp = TOPIC_BY_ID[id];
    if (!tp) return;
    for (const q of tp.quiz(seed + i * 31)) pool.push({ question: { ...q, id: `${id}-${q.id}` }, points: POINTS[q.type], topicName: tp.name });
  });
  // interleave topics, prefer a mix of question types
  const byType = (t: string) => pool.filter((p) => p.question.type === t);
  const mix: ExamQuestion[] = [];
  const lists = [byType("number"), byType("mc"), byType("text")].map((l) => l.sort(() => Math.random() - 0.5));
  while (mix.length < count && lists.some((l) => l.length)) for (const l of lists) if (l.length && mix.length < count) mix.push(l.shift()!);
  return mix;
}

type Phase = "setup" | "loading" | "running" | "grading" | "result";

interface Graded {
  points: number;
  feedback: string;
  correct: boolean;
}

export function ExamPage() {
  const ai = useAi();
  const settings = useStore((s) => s.settings);
  const exams = useStore((s) => s.exams);
  const worksheets = useStore((s) => s.worksheets);
  const addExam = useStore((s) => s.addExam);
  const recordResult = useStore((s) => s.recordResult);
  const logActivity = useStore((s) => s.logActivity);

  const [phase, setPhase] = useState<Phase>("setup");
  const [selected, setSelected] = useState<string[]>(TOPICS.slice(1, 6).map((t) => t.id));
  const [customTopics, setCustomTopics] = useState("");
  const [count, setCount] = useState(8);
  const [minutes, setMinutes] = useState(30);
  const [source, setSource] = useState<"offline" | "ai">("offline");
  const [title, setTitle] = useState("Prüfungssimulation");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [graded, setGraded] = useState<Graded[]>([]);
  const [overall, setOverall] = useState("");
  const [error, setError] = useState("");

  const extraTopics = useMemo(() => {
    const s = new Set<string>();
    for (const ws of worksheets) for (const t of ws.tasks) if (!t.topicId) s.add(t.topicName);
    return [...s];
  }, [worksheets]);

  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const remaining = minutes > 0 ? Math.max(0, started + minutes * 60000 - now) : null;
  useEffect(() => {
    if (phase === "running" && remaining === 0) void submit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, phase]);

  const start = async () => {
    setError("");
    setPhase("loading");
    try {
      let qs: ExamQuestion[];
      let t = "Prüfungssimulation";
      const custom = customTopics
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (source === "ai") {
        const names = [...selected.map((id) => TOPIC_BY_ID[id]?.name ?? id), ...custom];
        const r = await aiExam(names, count, settings.level);
        qs = r.questions;
        t = r.title;
      } else {
        qs = offlineExam(selected, count);
        t = "Prüfungssimulation LG 5";
      }
      if (!qs.length) throw new Error("Keine Fragen erstellt – wähle mindestens ein Thema.");
      setTitle(t);
      setQuestions(qs);
      setAnswers(qs.map(() => ""));
      setStarted(Date.now());
      setNow(Date.now());
      setPhase("running");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fehler");
      setPhase("setup");
    }
  };

  const submit = async (timeUp = false) => {
    if (phase !== "running") return;
    if (!timeUp && answers.some((a) => !a.trim()) && !confirm("Es sind noch Fragen offen. Trotzdem abgeben?")) return;
    setPhase("grading");
    const res: Graded[] = [];
    const textItems: { index: number; question: string; modelAnswer: string; keywords: string[]; answer: string; maxPoints: number }[] = [];
    questions.forEach((q, i) => {
      const a = answers[i] ?? "";
      if (q.question.type === "text") {
        textItems.push({ index: i, question: q.question.question, modelAnswer: q.question.modelAnswer, keywords: q.question.keywords, answer: a, maxPoints: q.points });
        res[i] = { points: 0, feedback: "", correct: false };
      } else {
        const r = a.trim() ? checkQuestion(q.question, a) : { verdict: "wrong" as const, feedback: "Keine Antwort." };
        const ok = r.verdict === "correct";
        res[i] = { points: ok ? q.points : r.verdict === "partial" ? q.points / 2 : 0, feedback: r.feedback, correct: ok };
      }
    });
    let overallText = "";
    if (textItems.length) {
      let aiDone = false;
      if (ai.state === "ready") {
        try {
          const g = await aiExamGrade(textItems.map((t) => ({ ...t, index: t.index + 1 })));
          for (const r of g.results) {
            const i = r.index - 1;
            const q = questions[i];
            if (!q || q.question.type !== "text") continue;
            const pts = Math.max(0, Math.min(q.points, Math.round(r.points * 2) / 2));
            res[i] = { points: pts, feedback: r.feedback, correct: pts >= q.points * 0.75 };
          }
          overallText = g.overall;
          aiDone = true;
        } catch {
          aiDone = false;
        }
      }
      if (!aiDone) {
        for (const t of textItems) {
          const k = t.answer.trim() ? checkKeywords(t.answer, t.keywords) : { verdict: "wrong" as const, feedback: "Keine Antwort.", coverage: 0 };
          const pts = Math.round(t.maxPoints * ("coverage" in k ? k.coverage : 0) * 2) / 2;
          res[t.index] = { points: pts, feedback: k.feedback + " (automatisch nach Schlüsselbegriffen bewertet)", correct: k.verdict === "correct" };
        }
      }
    }
    // record results for progress + "Wiederholen"
    questions.forEach((q, i) => {
      const b = matchBuiltinTopic(q.topicName);
      recordResult({
        topicId: b ? b.id : topicKey(q.topicName),
        topicName: b ? b.name : q.topicName,
        area: b ? b.area : normalizeArea(q.topicName),
        correct: res[i].correct,
        kind: "exam",
        label: `Prüfung: ${q.question.question.slice(0, 50)}`,
        mistake: res[i].correct ? undefined : { question: q.question.question, studentAnswer: answers[i] || "(keine Antwort)", correction: `${q.question.modelAnswer}\n\n${q.question.explanation}` },
      });
    });
    const max = questions.reduce((s, q) => s + q.points, 0);
    const pts = res.reduce((s, r) => s + r.points, 0);
    const np = notenpunkte(max ? pts / max : 0);
    const result: ExamResult = {
      id: uid("ex-"),
      ts: Date.now(),
      title,
      points: pts,
      maxPoints: max,
      notenpunkte: np,
      note: noteFromPoints(np),
      durationSec: Math.round((Date.now() - started) / 1000),
      items: questions.map((q, i) => ({ question: q.question.question, answer: answers[i], points: res[i].points, maxPoints: q.points, feedback: res[i].feedback })),
    };
    addExam(result);
    logActivity({ kind: "exam", topicId: "exam", label: `Prüfungssimulation: ${num(pts, 1)}/${max} Punkte (${np} NP)` });
    setGraded(res);
    setOverall(overallText);
    setPhase("result");
    window.scrollTo({ top: 0 });
  };

  // ------------------------------------------------------------ views
  if (phase === "loading") return <Thinking label="Die Prüfung wird zusammengestellt …" />;
  if (phase === "grading") return <Thinking label="Deine Antworten werden bewertet …" />;

  if (phase === "running") {
    const mm = remaining !== null ? Math.floor(remaining / 60000) : 0;
    const ss = remaining !== null ? Math.floor((remaining % 60000) / 1000) : 0;
    const answered = answers.filter((a) => a.trim()).length;
    return (
      <div>
        <div className="page-head">
          <div>
            <h1>{title}</h1>
            <p>Keine Hilfen, keine Rückmeldung bis zur Abgabe – wie in der echten Klassenarbeit.</p>
          </div>
          <div className="card" style={{ padding: "10px 16px" }}>
            <div className="row" style={{ gap: 8 }}>
              <Icon name="clock" size={18} />
              <span className="timer" style={{ color: remaining !== null && remaining < 120000 ? "var(--bad)" : undefined }}>
                {remaining !== null ? `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}` : "ohne Zeit"}
              </span>
            </div>
            <div className="tiny muted">
              {answered}/{questions.length} beantwortet
            </div>
          </div>
        </div>
        <div className="stack">
          {questions.map((q, i) => (
            <div className="card" key={q.question.id + i}>
              <div className="row between" style={{ marginBottom: 8 }}>
                <span className="badge primary">Aufgabe {i + 1}</span>
                <span className="small muted">
                  {q.points} {q.points === 1 ? "Punkt" : "Punkte"}
                </span>
              </div>
              <Md text={q.question.question} />
              <div style={{ marginTop: 10 }}>
                <AnswerInput
                  kind={q.question.type === "mc" ? "choice" : q.question.type === "number" ? "number" : "text"}
                  value={answers[i]}
                  onChange={(v) => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))}
                  options={q.question.options}
                  unit={q.question.unit}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="sticky-actions">
          <button className="btn primary lg" onClick={() => submit()}>
            <Icon name="check" size={18} /> Abgeben
          </button>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    const max = questions.reduce((s, q) => s + q.points, 0);
    const pts = graded.reduce((s, r) => s + r.points, 0);
    const np = notenpunkte(max ? pts / max : 0);
    return (
      <div className="stack">
        <div className="card center">
          <div className="small muted">{title}</div>
          <div className="grade-big" style={{ margin: "10px 0" }}>
            {np} NP
          </div>
          <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>
            Note {noteFromPoints(np)} · {num(pts, 1)} von {max} Punkten ({num((pts / Math.max(1, max)) * 100, 0)} %)
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>
            Richtwert nach der üblichen Notenpunkte-Tabelle. Deine Lehrkraft kann anders bewerten.
          </p>
          {overall && (
            <div className="callout primary" style={{ textAlign: "left", marginTop: 10 }}>
              <Md text={overall} />
            </div>
          )}
        </div>
        {questions.map((q, i) => {
          const g = graded[i];
          return (
            <div className="card" key={i}>
              <div className="row between" style={{ marginBottom: 8 }}>
                <span className={"badge " + (g.correct ? "good" : g.points > 0 ? "warn" : "bad")}>
                  Aufgabe {i + 1}: {num(g.points, 1)}/{q.points} P.
                </span>
                <span className="small muted">{q.topicName}</span>
              </div>
              <Md text={q.question.question} />
              <div className="small" style={{ marginTop: 8 }}>
                <b>Deine Antwort:</b>{" "}
                {q.question.type === "mc" && answers[i] !== "" ? <Md text={q.question.options[Number(answers[i])] ?? "–"} inline /> : answers[i] || <i>keine</i>}
              </div>
              {!g.correct && (
                <div className="callout" style={{ marginTop: 8 }}>
                  <b>Richtig:</b> <Md text={q.question.modelAnswer} />
                  {q.question.explanation && <Md text={q.question.explanation} className="small" />}
                </div>
              )}
              {g.feedback && q.question.type === "text" && (
                <div className="small muted" style={{ marginTop: 6 }}>
                  <Md text={g.feedback} />
                </div>
              )}
            </div>
          );
        })}
        <div className="sticky-actions">
          <button className="btn" onClick={() => setPhase("setup")}>
            Neue Prüfung
          </button>
        </div>
      </div>
    );
  }

  // setup
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Prüfungssimulation</h1>
          <p>Teste dich wie in einer Klassenarbeit: ohne Hilfe, mit Zeitlimit, Bewertung erst am Ende.</p>
        </div>
      </div>
      <div className="card">
        <h3>Themen</h3>
        <div className="chips">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              className={"chip" + (selected.includes(t.id) ? " active" : "")}
              aria-pressed={selected.includes(t.id)}
              onClick={() => setSelected((s) => (s.includes(t.id) ? s.filter((x) => x !== t.id) : [...s, t.id]))}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label htmlFor="ex-custom">Weitere Themen (nur mit KI, durch Komma getrennt)</label>
          <input id="ex-custom" className="input" value={customTopics} onChange={(e) => setCustomTopics(e.target.value)} placeholder={extraTopics.slice(0, 3).join(", ") || "z. B. Deckungsbeitragsrechnung, Leasing"} disabled={ai.state !== "ready"} />
        </div>
        <div className="grid cols-3">
          <div className="field">
            <label htmlFor="ex-count">Anzahl Aufgaben</label>
            <select id="ex-count" className="input" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[5, 8, 10, 12].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ex-time">Zeit</label>
            <select id="ex-time" className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {[10, 20, 30, 45, 60, 0].map((n) => (
                <option key={n} value={n}>
                  {n ? `${n} Minuten` : "ohne Zeitlimit"}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ex-src">Fragen</label>
            <select id="ex-src" className="input" value={source} onChange={(e) => setSource(e.target.value as "offline" | "ai")}>
              <option value="offline">Eingebaut (offline)</option>
              <option value="ai" disabled={ai.state !== "ready"}>
                Von der KI (abwechslungsreicher)
              </option>
            </select>
          </div>
        </div>
        {source === "offline" && customTopics.trim() && <div className="small muted">Eigene Themen werden nur bei „Von der KI“ berücksichtigt.</div>}
        {error && <Callout tone="bad">{error}</Callout>}
        <button className="btn primary lg" style={{ marginTop: 10 }} onClick={start} disabled={!selected.length && !(source === "ai" && customTopics.trim())}>
          <Icon name="play" size={18} /> Prüfung starten
        </button>
      </div>
      {exams.length > 0 && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3>Bisherige Ergebnisse</h3>
          <div className="list">
            {exams.slice(0, 8).map((e) => (
              <div className="list-item" key={e.id}>
                <div className="grow">
                  <div className="title">{e.title}</div>
                  <div className="sub">
                    {relTime(e.ts)} · {num(e.points, 1)}/{e.maxPoints} Punkte
                  </div>
                </div>
                <span className={"badge " + (e.notenpunkte >= 10 ? "good" : e.notenpunkte >= 5 ? "warn" : "bad")}>
                  {e.notenpunkte} NP · Note {e.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {ai.state === "ready" ? null : (
        <p className="tiny muted" style={{ marginTop: 10 }}>
          Ohne KI werden Erklärfragen nach Schlüsselbegriffen bewertet.
        </p>
      )}
    </div>
  );
}
