// The core learning flow for one task: 1 Erklärung → 2 Beispiel → 3 Wissenscheck → 4 Selbst lösen → 5 Musterlösung.
import { useEffect, useMemo, useRef, useState } from "react";
import { AiError, useAi } from "../ai/provider";
import { aiAnotherExample, aiGrade, aiMoreQuestions, aiPlan, aiTopicPack, taskText } from "../ai/tutor";
import { FeedbackBox, useBusy, type GradedResult } from "../components/Answer";
import { TaskChart } from "../components/Chart";
import { ChatPanel } from "../components/ChatPanel";
import { Icon } from "../components/Icon";
import { ExampleView, ExplanationView } from "../components/LessonViews";
import { QuizRunner } from "../components/QuizRunner";
import { SolutionView } from "../components/SolutionView";
import { StepSolver } from "../components/StepSolver";
import { Callout, confirmDialog, Md, Spinner, Thinking } from "../components/ui";
import { areaName, AREA_BY_ID } from "../content/areas";
import { useStore } from "../data/store";
import type { ChatMessage, GuidedStep, QuizQuestion, Task, TaskProgress, WorkedExample } from "../data/types";
import { builtinTopicOf, seedOf, topicRefOf } from "../lib/lesson";
import { href, navigate, paths } from "../router";

const STEPS = [
  { short: "Erklärung", icon: "learn" },
  { short: "Beispiel", icon: "bulb" },
  { short: "Wissens­check", icon: "target" },
  { short: "Selbst lösen", icon: "edit" },
  { short: "Muster­lösung", icon: "check" },
];

// Running AI jobs survive re-renders/re-mounts (no double requests).
const jobs = new Map<string, Promise<void>>();

export const STATUS_LABEL: Record<Task["status"], string> = {
  neu: "Neu",
  "in-arbeit": "In Arbeit",
  geloest: "Gelöst",
  "mit-hilfe": "Mit Hilfe gelöst",
};

export function TaskFlowPage({ wsId, taskId, startStep }: { wsId: string; taskId: string; startStep?: number }) {
  // select stable references (a new object per render would loop)
  const ws = useStore((s) => s.worksheets.find((w) => w.id === wsId));
  const task = ws?.tasks.find((t) => t.id === taskId);
  if (!ws || !task) {
    return (
      <div className="card">
        <h2>Aufgabe nicht gefunden</h2>
        <p className="muted">Vielleicht wurde sie gelöscht.</p>
        <a className="btn" href={href(paths.worksheets())}>
          Zu den Aufgaben
        </a>
      </div>
    );
  }
  return <TaskFlow key={task.id} wsId={wsId} task={task} wsTitle={ws.title} siblings={ws.tasks} startStep={startStep} />;
}

function TaskFlow({ wsId, task, wsTitle, siblings, startStep }: { wsId: string; task: Task; wsTitle: string; siblings: Task[]; startStep?: number }) {
  const settings = useStore((s) => s.settings);
  const updateTask = useStore((s) => s.updateTask);
  const markLearned = useStore((s) => s.markLearned);
  const logActivity = useStore((s) => s.logActivity);
  const recordResult = useStore((s) => s.recordResult);
  const ai = useAi();
  const builtin = builtinTopicOf(task);
  const topic = topicRefOf(task);
  const step = task.progress.currentStep;

  const setProgress = (patch: Partial<TaskProgress>, status?: Task["status"]) =>
    updateTask(wsId, task.id, (t) => ({
      ...t,
      progress: { ...t.progress, ...patch, updatedAt: Date.now() },
      status: status ?? (t.status === "neu" ? "in-arbeit" : t.status),
    }));
  const setStep = (n: number) => {
    setProgress({ currentStep: n });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (startStep !== undefined && startStep !== task.progress.currentStep) setProgress({ currentStep: startStep });
    else if (task.status === "neu") setProgress({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------ content (built-in or AI)
  const [exampleSeed, setExampleSeed] = useState(() => seedOf(task.id));
  const [extraExample, setExtraExample] = useState<WorkedExample | null>(null);
  const [quizSeed, setQuizSeed] = useState(() => seedOf(task.id) + 1);
  const [quizOverride, setQuizOverride] = useState<QuizQuestion[] | null>(null);
  const explanation = task.lesson.explanation ?? builtin?.explanation;
  const example = extraExample ?? (builtin ? builtin.example(exampleSeed) : task.lesson.example);
  const quiz = useMemo(() => quizOverride ?? (builtin ? builtin.quiz(quizSeed) : (task.lesson.quiz ?? [])), [quizOverride, builtin, quizSeed, task.lesson.quiz]);
  const steps = task.lesson.steps ?? [];
  const solution = task.lesson.solution;

  const needPack = !builtin && !task.lesson.explanation;
  const needPlan = !steps.length || !solution;
  const [aiError, setAiError] = useState("");
  const [preview, setPreview] = useState("");
  const [, force] = useState(0);
  const ctl = useRef<AbortController | null>(null);
  const packKey = `pack:${task.id}`;
  const planKey = `plan:${task.id}`;

  const runJob = (key: string, fn: (signal: AbortSignal) => Promise<void>) => {
    if (jobs.has(key)) return;
    setAiError("");
    setPreview("");
    ctl.current = new AbortController();
    const p = fn(ctl.current.signal)
      .catch((e) => {
        if (!(e instanceof AiError && e.code === "cancelled")) setAiError(e instanceof Error ? e.message : "Fehler bei der KI-Anfrage.");
      })
      .finally(() => {
        jobs.delete(key);
        force((n) => n + 1);
      });
    jobs.set(key, p);
    force((n) => n + 1);
  };

  const generatePack = () =>
    runJob(packKey, async (signal) => {
      const pack = await aiTopicPack(task, task.topicName, task.area, settings.level, signal, setPreview);
      const st = useStore.getState();
      // share the pack with sibling tasks of the same topic that have none yet (saves AI cost)
      for (const t of siblings) {
        if (t.id === task.id || (t.topicName === task.topicName && !t.lesson.explanation && !builtinTopicOf(t))) {
          st.updateTask(wsId, t.id, (x) => ({ ...x, lesson: { ...x.lesson, ...pack } }));
        }
      }
    });

  const generatePlan = () =>
    runJob(planKey, async (signal) => {
      const plan = await aiPlan(task, settings.level, signal, setPreview);
      if (!plan.steps.length && !plan.solution.learning) throw new AiError("empty", "Die KI hat keine Lösungsschritte geliefert. Bitte erneut versuchen.");
      useStore.getState().updateTask(wsId, task.id, (x) => ({ ...x, lesson: { ...x.lesson, steps: plan.steps, solution: plan.solution } }));
    });

  const packRunning = jobs.has(packKey);
  const planRunning = jobs.has(planKey);

  useEffect(() => {
    if (ai.state !== "ready" || aiError) return;
    if (step <= 2 && needPack) generatePack();
    else if (step >= 3 && needPlan) generatePlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, ai.state, needPack, needPlan]);

  // ------------------------------------------------------------ tutor chat (per task, not persisted)
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [pendingQ, setPendingQ] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const currentStep: GuidedStep | null = steps[task.progress.stepIndex] ?? null;
  const chatRef = useRef<HTMLDivElement>(null);
  const askTutor = (s: GuidedStep) => {
    setChatOpen(true);
    setPendingQ(`Ich komme bei diesem Teilschritt nicht weiter: „${s.prompt.replace(/\s+/g, " ").slice(0, 200)}“. Kannst du mir helfen, ohne gleich die Lösung zu verraten?`);
    setTimeout(() => chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  // ------------------------------------------------------------ own answer + AI check
  const [own, setOwn] = useState(task.progress.ownAnswer);
  const [ownResult, setOwnResult] = useState<GradedResult | null>(null);
  const [ownBusy, runOwn] = useBusy();
  const checkOwn = () =>
    runOwn(async () => {
      setProgress({ ownAnswer: own });
      try {
        const g = await aiGrade({ question: taskText(task), modelAnswer: solution?.short || solution?.learning || "", studentAnswer: own });
        setOwnResult({ verdict: g.verdict, feedback: g.feedback, byAi: true });
        recordResult({ topicId: topic.id, topicName: topic.name, area: topic.area, correct: g.verdict === "correct", kind: "step", label: `Eigene Lösung: ${task.number}` });
      } catch (e) {
        setOwnResult({ verdict: "unparsable", feedback: e instanceof Error ? e.message : "Prüfung fehlgeschlagen." });
      }
    });

  const complete = () => {
    const withHelp = task.progress.hintsUsed > 0 || task.progress.solutionRevealed;
    setProgress({ currentStep: 4 }, withHelp ? "mit-hilfe" : "geloest");
    recordResult({ topicId: topic.id, topicName: topic.name, area: topic.area, correct: !withHelp, kind: "task-solved", label: `Aufgabe ${task.number} gelöst${withHelp ? " (mit Hilfe)" : ""}` });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const allStepsDone = steps.length > 0 && task.progress.stepIndex >= steps.length;
  const solutionUnlocked = allStepsDone || task.progress.solutionRevealed || task.status === "geloest" || task.status === "mit-hilfe";

  const [showTask, setShowTask] = useState(true);
  const idx = siblings.findIndex((t) => t.id === task.id);
  const nextTask = siblings[idx + 1];
  const area = AREA_BY_ID[task.area];

  const aiMissing = ai.state !== "ready" && ai.state !== "checking";

  return (
    <div>
      <div className="crumbs">
        <a href={href(paths.worksheets())}>Aufgaben</a> › <a href={href(paths.worksheet(wsId))}>{wsTitle}</a>
      </div>
      <div className="page-head">
        <div>
          <h1>
            Aufgabe {task.number}: {task.title}
          </h1>
          <div className="row" style={{ gap: 6 }}>
            <span className="badge">
              <span className="swatch" style={{ background: area?.color }} />
              {areaName(task.area)}
            </span>
            <span className="badge primary">{task.topicName}</span>
            <span className={"badge " + (task.status === "geloest" ? "good" : task.status === "mit-hilfe" ? "primary" : task.status === "in-arbeit" ? "warn" : "")}>
              {STATUS_LABEL[task.status]}
            </span>
            {task.builtIn && <span className="badge good">funktioniert offline</span>}
          </div>
        </div>
      </div>

      {/* original task */}
      <div className="card task-card">
        <div className="row between">
          <h3 style={{ margin: 0 }}>📄 Deine Aufgabe</h3>
          <button className="btn sm ghost no-print" onClick={() => setShowTask((v) => !v)} aria-expanded={showTask}>
            {showTask ? "Einklappen" : "Anzeigen"}
          </button>
        </div>
        {showTask && (
          <div style={{ marginTop: 10 }}>
            {task.context && (
              <div className="card soft" style={{ marginBottom: 10 }}>
                <Md text={task.context} />
              </div>
            )}
            <div className="statement">
              <Md text={task.statement} />
            </div>
            {task.givens.length > 0 && (
              <div className="givens">
                {task.givens.map((g) => (
                  <span className="badge" key={g}>
                    <Md text={g} inline />
                  </span>
                ))}
              </div>
            )}
            {task.unclear.length > 0 && (
              <div className="callout warn" style={{ marginTop: 10 }}>
                <div className="callout-title">
                  <Icon name="warn" size={18} /> Unklare Stellen
                </div>
                <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
                  {task.unclear.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
                <div className="small" style={{ marginTop: 6 }}>
                  Bitte prüfe diese Stellen im Original. Du kannst den Aufgabentext auf der Arbeitsblatt-Seite korrigieren.
                </div>
              </div>
            )}
            {task.chart && step >= 3 && (
              <div style={{ marginTop: 12 }}>
                <TaskChart spec={task.chart} />
              </div>
            )}
          </div>
        )}
      </div>

      <nav className="stepper" aria-label="Lernschritte" style={{ marginTop: 16 }}>
        {STEPS.map((s, i) => {
          const done =
            (i === 0 && step > 0) || (i === 1 && step > 1) || (i === 2 && task.progress.quizDone) || (i === 3 && allStepsDone) || (i === 4 && (task.status === "geloest" || task.status === "mit-hilfe") && step === 4);
          return (
            <button key={i} className={(step === i ? "active " : "") + (done ? "done" : "")} onClick={() => setStep(i)} aria-current={step === i ? "step" : undefined}>
              <span className="num">{done && step !== i ? <Icon name="check" size={14} /> : i + 1}</span>
              <span>{s.short}</span>
            </button>
          );
        })}
      </nav>

      {aiError && (
        <Callout tone="bad" title="Das hat nicht geklappt" icon="warn">
          <p>{aiError}</p>
          <button className="btn sm" onClick={() => (setAiError(""), step <= 2 ? generatePack() : generatePlan())}>
            <Icon name="refresh" size={16} /> Erneut versuchen
          </button>
        </Callout>
      )}

      {/* ---------------------------------------------------------------- 1 Erklärung */}
      {step === 0 && (
        <div className="stack">
          {explanation ? (
            <>
              <ExplanationView ex={explanation} />
              <div className="sticky-actions">
                <button
                  className="btn primary lg"
                  onClick={() => {
                    markLearned(topic.id, topic.name, topic.area);
                    setStep(1);
                  }}
                >
                  Verstanden – zum Beispiel <Icon name="arrowRight" size={18} />
                </button>
              </div>
            </>
          ) : packRunning ? (
            <Thinking label="Dein Tutor bereitet die Erklärung, ein Beispiel und Fragen vor … (ca. 20–60 Sekunden)" preview={preview} onCancel={() => ctl.current?.abort()} />
          ) : (
            <NoContent aiMissing={aiMissing} onGenerate={generatePack} what="eine Erklärung" />
          )}
        </div>
      )}

      {/* ---------------------------------------------------------------- 2 Beispiel */}
      {step === 1 && (
        <div className="stack">
          {example ? (
            <>
              <ExampleView key={example.title + exampleSeed} ex={example} />
              <MoreExampleButton
                canBuiltin={!!builtin}
                aiReady={ai.state === "ready"}
                onBuiltin={() => {
                  setExtraExample(null);
                  setExampleSeed((s) => s + 1);
                  logActivity({ kind: "example", topicId: topic.id, label: `Weiteres Beispiel: ${topic.name}` });
                }}
                onAi={async () => {
                  const ex = await aiAnotherExample(task.topicName, task.area, settings.level, [example.title], task);
                  setExtraExample(ex);
                }}
              />
              <div className="sticky-actions">
                <button className="btn" onClick={() => setStep(0)}>
                  <Icon name="arrowLeft" size={18} /> Erklärung
                </button>
                <button
                  className="btn primary lg"
                  onClick={() => {
                    logActivity({ kind: "example", topicId: topic.id, label: `Beispiel durchgearbeitet: ${topic.name}` });
                    setStep(2);
                  }}
                >
                  Zum Wissenscheck <Icon name="arrowRight" size={18} />
                </button>
              </div>
            </>
          ) : packRunning ? (
            <Thinking label="Das Beispiel wird vorbereitet …" preview={preview} onCancel={() => ctl.current?.abort()} />
          ) : (
            <NoContent aiMissing={aiMissing} onGenerate={generatePack} what="ein Beispiel" />
          )}
        </div>
      )}

      {/* ---------------------------------------------------------------- 3 Wissenscheck */}
      {step === 2 && (
        <div className="stack">
          {quiz.length ? (
            <QuizRunner
              key={quizSeed + (quizOverride ? "o" : "")}
              questions={quiz}
              topic={topic}
              finishLabel="Jetzt selbst lösen"
              onFinish={(score) => {
                setProgress({ quizDone: true, quizScore: score, currentStep: 3 });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onRetry={
                builtin
                  ? () => setQuizSeed((s) => s + 7)
                  : ai.state === "ready"
                    ? async () => {
                        try {
                          const qs = await aiMoreQuestions(task.topicName, task.area, settings.level, []);
                          if (qs.length) setQuizOverride(qs);
                        } catch (e) {
                          setAiError(e instanceof Error ? e.message : "Fehler");
                        }
                      }
                    : undefined
              }
              moreExample={
                builtin
                  ? async () => builtin.example(exampleSeed + 11 + Math.floor(Math.random() * 50))
                  : ai.state === "ready"
                    ? () => aiAnotherExample(task.topicName, task.area, settings.level, example ? [example.title] : [], task)
                    : undefined
              }
            />
          ) : packRunning ? (
            <Thinking label="Die Fragen werden vorbereitet …" preview={preview} onCancel={() => ctl.current?.abort()} />
          ) : (
            <NoContent aiMissing={aiMissing} onGenerate={generatePack} what="Verständnisfragen" />
          )}
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="btn ghost sm" onClick={() => setStep(3)}>
              Wissenscheck überspringen
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- 4 Selbst lösen */}
      {step === 3 && (
        <div className="stack">
          <Callout tone="primary" title="Jetzt bist du dran!" icon="edit">
            Löse die Aufgabe Schritt für Schritt selbst. Du bekommst nach jedem Schritt sofort Rückmeldung. Tipps gibt es, wenn du sie brauchst – die
            Lösung eines Schritts erst nach mehreren Versuchen.
          </Callout>
          {steps.length > 0 ? (
            allStepsDone ? (
              <div className="callout good">
                <div className="callout-title">🎉 Alle Teilschritte erledigt!</div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button className="btn primary" onClick={() => setStep(4)}>
                    Zur Musterlösung <Icon name="arrowRight" size={18} />
                  </button>
                  <button className="btn" onClick={() => setProgress({ stepIndex: 0, stepsDone: [] })}>
                    <Icon name="refresh" size={18} /> Nochmal von vorn
                  </button>
                </div>
              </div>
            ) : (
              <StepSolver
                steps={steps}
                progress={task.progress}
                onProgress={(p) => setProgress(p)}
                topic={topic}
                context={taskText(task)}
                onComplete={complete}
                onAskTutor={ai.state === "ready" ? askTutor : undefined}
              />
            )
          ) : planRunning ? (
            <Thinking label="Dein Tutor zerlegt die Aufgabe in kleine Schritte … (ca. 20–60 Sekunden)" preview={preview} onCancel={() => ctl.current?.abort()} />
          ) : (
            <NoContent aiMissing={aiMissing} onGenerate={generatePlan} what="geführte Lösungsschritte" />
          )}

          <div className="card">
            <h3>✍️ Deine eigene Lösung (Notizen)</h3>
            <p className="small muted">
              Schreib hier deine komplette Lösung auf – so wie du sie abgeben würdest.
              {ai.state === "ready" && solution ? " Die KI prüft sie auf Wunsch." : ""}
            </p>
            <textarea className="input" rows={5} value={own} onChange={(e) => setOwn(e.target.value)} onBlur={() => setProgress({ ownAnswer: own })} aria-label="Deine Lösung" />
            <div className="row" style={{ marginTop: 10 }}>
              {ai.state === "ready" && solution && (
                <button className="btn" onClick={checkOwn} disabled={ownBusy || own.trim().length < 3}>
                  {ownBusy ? <Spinner /> : <Icon name="sparkle" size={18} />} Von der KI prüfen lassen
                </button>
              )}
            </div>
            {ownResult && (
              <div style={{ marginTop: 10 }}>
                <FeedbackBox result={ownResult} />
              </div>
            )}
          </div>

          <div ref={chatRef} className="card">
            <div className="card-title">
              <h3>💬 Tutor fragen</h3>
              <button className="btn sm ghost" onClick={() => setChatOpen((v) => !v)} aria-expanded={chatOpen}>
                {chatOpen ? "Schließen" : "Öffnen"}
              </button>
            </div>
            {chatOpen ? (
              <ChatPanel
                messages={chat}
                setMessages={setChat}
                ctx={{ task, currentStep, solutionRevealed: solutionUnlocked }}
                suggestions={["Ich verstehe die Aufgabe nicht", "Welche Formel brauche ich?", "Gib mir einen kleinen Tipp", "Erklär mir das an einem Alltagsbeispiel"]}
                pending={pendingQ}
                onPendingHandled={() => setPendingQ(null)}
                maxHeight={380}
              />
            ) : (
              <p className="small muted" style={{ margin: 0 }}>
                Wenn du feststeckst, frag deinen Tutor. Er gibt dir Hinweise statt fertiger Lösungen.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------- 5 Musterlösung */}
      {step === 4 && (
        <div className="stack">
          {!solution ? (
            planRunning ? (
              <Thinking label="Die Musterlösung wird erstellt …" preview={preview} onCancel={() => ctl.current?.abort()} />
            ) : (
              <NoContent aiMissing={aiMissing} onGenerate={generatePlan} what="eine Musterlösung" />
            )
          ) : !solutionUnlocked ? (
            <div className="card center">
              <div style={{ fontSize: "2.2rem" }}>🔒</div>
              <h2>Erst selbst probieren!</h2>
              <p className="muted">Am meisten lernst du, wenn du die Aufgabe zuerst selbst löst. Die Musterlösung wartet hier auf dich.</p>
              <div className="row" style={{ justifyContent: "center" }}>
                <button className="btn primary" onClick={() => setStep(3)}>
                  Selbst lösen
                </button>
                <button
                  className="btn ghost"
                  onClick={async () => {
                    if (await confirmDialog("Musterlösung jetzt anzeigen? Die Aufgabe zählt dann als „mit Hilfe gelöst“.", { okLabel: "Anzeigen" })) {
                      setProgress({ solutionRevealed: true }, "mit-hilfe");
                      logActivity({ kind: "step", topicId: topic.id, label: `Musterlösung angesehen: ${task.number}` });
                    }
                  }}
                >
                  Trotzdem anzeigen
                </button>
              </div>
            </div>
          ) : (
            <>
              {(task.status === "geloest" || task.status === "mit-hilfe") && (
                <Callout tone="good" title={task.status === "geloest" ? "Super – ohne Hilfe gelöst! 🏆" : "Gelöst – mit etwas Hilfe 👍"}>
                  Vergleiche deine Lösung mit der Musterlösung. Achte besonders auf die Begründungen.
                </Callout>
              )}
              <SolutionView solution={solution} title={`Aufgabe ${task.number}: ${task.title}`} />
              <div className="sticky-actions">
                <a className="btn" href={href(paths.practice(topic.id))}>
                  <Icon name="practice" size={18} /> Ähnliche Aufgaben üben
                </a>
                {nextTask ? (
                  <button className="btn primary" onClick={() => navigate(paths.task(wsId, nextTask.id))}>
                    Nächste Aufgabe ({nextTask.number}) <Icon name="arrowRight" size={18} />
                  </button>
                ) : (
                  <a className="btn primary" href={href(paths.worksheet(wsId))}>
                    Zur Übersicht <Icon name="arrowRight" size={18} />
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function NoContent({ aiMissing, onGenerate, what }: { aiMissing: boolean; onGenerate: () => void; what: string }) {
  if (aiMissing) {
    return (
      <Callout title="Dafür brauche ich die KI" icon="info">
        <p>
          Für diese Aufgabe gibt es keine eingebauten Inhalte. Sobald die KI verbunden ist, erstellt sie {what} passend zu deiner Aufgabe.
        </p>
        <a className="btn sm" href={href(paths.settings())}>
          KI einrichten
        </a>
      </Callout>
    );
  }
  return (
    <div className="card center">
      <p className="muted">Hier fehlt noch {what}.</p>
      <button className="btn primary" onClick={onGenerate}>
        <Icon name="sparkle" size={18} /> Jetzt erstellen
      </button>
    </div>
  );
}

function MoreExampleButton({ canBuiltin, aiReady, onBuiltin, onAi }: { canBuiltin: boolean; aiReady: boolean; onBuiltin: () => void; onAi: () => Promise<void> }) {
  const [busy, run] = useBusy();
  const [err, setErr] = useState("");
  if (!canBuiltin && !aiReady) return null;
  return (
    <div className="row">
      <button
        className="btn"
        disabled={busy}
        onClick={() =>
          canBuiltin
            ? onBuiltin()
            : run(async () => {
                setErr("");
                try {
                  await onAi();
                } catch (e) {
                  setErr(e instanceof Error ? e.message : "Fehler");
                }
              })
        }
      >
        {busy ? <Spinner /> : <Icon name="refresh" size={18} />} Weiteres Beispiel mit neuen Zahlen
      </button>
      {err && <span className="small" style={{ color: "var(--bad)" }}>{err}</span>}
    </div>
  );
}
