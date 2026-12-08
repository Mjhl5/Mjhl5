// "Üben": endless practice tasks per topic. Built-in topics generate new numbers offline; other topics via AI.
import { useEffect, useMemo, useState } from "react";
import { useAi } from "../ai/provider";
import { aiPractice } from "../ai/tutor";
import { TaskChart } from "../components/Chart";
import { Icon } from "../components/Icon";
import { SolutionView } from "../components/SolutionView";
import { StepSolver } from "../components/StepSolver";
import { Callout, masteryTone, Md, Progress, Thinking } from "../components/ui";
import { areaName, normalizeArea } from "../content/areas";
import { practiceFor, TOPIC_BY_ID, TOPICS } from "../content/lg5/topics";
import { useStore } from "../data/store";
import type { AreaId, PracticeItem, TaskProgress } from "../data/types";
import { topicKey } from "../lib/id";
import { pct } from "../lib/format";
import { href, navigate, paths } from "../router";

const freshProgress = (): Pick<TaskProgress, "stepIndex" | "stepsDone" | "hintsUsed" | "wrongAttempts"> => ({ stepIndex: 0, stepsDone: [], hintsUsed: 0, wrongAttempts: 0 });

export function PracticePage({ topicParam, name, area }: { topicParam?: string; name?: string; area?: string }) {
  if (!topicParam) return <PracticePicker />;
  return <PracticeSession key={topicParam} topicId={topicParam} name={name} area={area} />;
}

function PracticePicker() {
  const topics = useStore((s) => s.topics);
  const worksheets = useStore((s) => s.worksheets);
  const ai = useAi();
  const [custom, setCustom] = useState("");
  const weak = Object.values(topics)
    .filter((t) => t.attempts >= 2 && t.mastery < 0.6)
    .sort((a, b) => a.mastery - b.mastery);
  const wsTopics = useMemo(() => {
    const m = new Map<string, { name: string; area: AreaId }>();
    for (const ws of worksheets)
      for (const t of ws.tasks)
        if (!t.topicId || !TOPIC_BY_ID[t.topicId]) m.set(topicKey(t.topicName), { name: t.topicName, area: t.area });
    return [...m.entries()];
  }, [worksheets]);
  const go = (id: string, nm?: string, ar?: string) => navigate(paths.practice(id) + (nm ? `&name=${encodeURIComponent(nm)}&bereich=${ar ?? normalizeArea(nm)}` : ""));

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Üben</h1>
          <p>Neue Aufgaben mit neuen Zahlen – so oft du willst. Jeder Schritt wird sofort geprüft.</p>
        </div>
      </div>
      {weak.length > 0 && (
        <div className="card">
          <h3>💪 Empfohlen: deine schwächsten Themen</h3>
          <div className="list">
            {weak.slice(0, 4).map((t) => (
              <button key={t.topicId} className="list-item" onClick={() => go(t.topicId, TOPIC_BY_ID[t.topicId] ? undefined : t.topicName, t.area)}>
                <div className="grow">
                  <div className="title">{t.topicName}</div>
                  <div style={{ marginTop: 4, maxWidth: 260 }}>
                    <Progress value={t.mastery} tone={masteryTone(t.mastery)} />
                  </div>
                </div>
                <span className="small muted">{pct(t.mastery * 100, 0)}</span>
                <Icon name="arrowRight" size={18} />
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="card" style={{ marginTop: 14 }}>
        <h3>LG 5 – funktioniert offline</h3>
        <div className="list">
          {TOPICS.map((t) => (
            <button key={t.id} className="list-item" onClick={() => go(t.id)}>
              <span className="badge primary" style={{ minWidth: 64, justifyContent: "center" }}>
                {t.section}
              </span>
              <div className="grow title">{t.name}</div>
              {topics[t.id]?.attempts ? <span className="small muted">{pct(topics[t.id].mastery * 100, 0)}</span> : null}
              <Icon name="arrowRight" size={18} />
            </button>
          ))}
        </div>
      </div>
      {wsTopics.length > 0 && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3>Themen aus deinen Uploads {ai.state !== "ready" && <span className="badge">braucht KI</span>}</h3>
          <div className="chips">
            {wsTopics.map(([k, v]) => (
              <button key={k} className="chip" onClick={() => go(k, v.name, v.area)} disabled={ai.state !== "ready"}>
                {v.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="card" style={{ marginTop: 14 }}>
        <h3>Eigenes Thema {ai.state !== "ready" && <span className="badge">braucht KI</span>}</h3>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) go(topicKey(custom.trim()), custom.trim());
          }}
        >
          <input className="input" style={{ flex: 1, minWidth: 200 }} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="z. B. Zuschlagskalkulation" aria-label="Eigenes Thema" />
          <button className="btn primary" disabled={!custom.trim() || ai.state !== "ready"}>
            Üben
          </button>
        </form>
      </div>
    </div>
  );
}

function PracticeSession({ topicId, name, area }: { topicId: string; name?: string; area?: string }) {
  const builtin = TOPIC_BY_ID[topicId] ?? null;
  const settings = useStore((s) => s.settings);
  const recordResult = useStore((s) => s.recordResult);
  const stat = useStore((s) => s.topics[topicId]);
  const ai = useAi();
  const topicName = builtin?.name ?? name ?? stat?.topicName ?? "Thema";
  const topicArea: AreaId = builtin?.area ?? (area ? normalizeArea(area) : (stat?.area ?? "sonstiges"));
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 10000));
  const [queue, setQueue] = useState<PracticeItem[]>([]);
  const [item, setItem] = useState<PracticeItem | null>(null);
  const [prog, setProg] = useState(freshProgress());
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);

  const nextItem = async () => {
    setProg(freshProgress());
    setDone(false);
    setError("");
    if (builtin) {
      const s = seed + 1;
      setSeed(s);
      setItem(practiceFor(builtin.id, s));
      return;
    }
    if (queue.length) {
      setItem(queue[0]);
      setQueue(queue.slice(1));
      return;
    }
    if (ai.state !== "ready") {
      setError("Für dieses Thema brauche ich die KI.");
      return;
    }
    setBusy(true);
    setItem(null);
    try {
      const items = await aiPractice(topicName, topicArea, settings.level, 3);
      if (!items.length) throw new Error("Die KI hat keine Aufgaben geliefert. Bitte erneut versuchen.");
      setItem(items[0]);
      setQueue(items.slice(1));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fehler");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (builtin || ai.state === "ready") void nextItem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai.state === "ready"]);

  const ref = { id: topicId, name: topicName, area: topicArea };
  return (
    <div>
      <div className="crumbs">
        <a href={href(paths.practice())}>Üben</a> › {areaName(topicArea)}
      </div>
      <div className="page-head">
        <div>
          <h1>Üben: {topicName}</h1>
          <div className="row" style={{ gap: 6 }}>
            {stat && stat.attempts > 0 && <span className="badge">Beherrschung {pct(stat.mastery * 100, 0)}</span>}
            <span className="badge">{count} gelöst in dieser Runde</span>
          </div>
        </div>
        <a className="btn ghost" href={href(builtin ? paths.topic(builtin.id) : `${paths.topic(topicId)}?name=${encodeURIComponent(topicName)}&bereich=${topicArea}`)}>
          <Icon name="learn" size={18} /> Erklärung ansehen
        </a>
      </div>
      {busy && <Thinking label="Neue Übungsaufgaben werden erstellt …" />}
      {error && (
        <Callout tone="bad" title="Hinweis" icon="warn">
          <p>{error}</p>
          {ai.state === "ready" ? (
            <button className="btn sm" onClick={nextItem}>
              Erneut versuchen
            </button>
          ) : (
            <a className="btn sm" href={href(paths.settings())}>
              KI einrichten
            </a>
          )}
        </Callout>
      )}
      {item && (
        <div className="stack">
          <div className="card task-card">
            <h3>{item.title}</h3>
            <Md text={item.statement} />
            {item.chart && done && (
              <div style={{ marginTop: 12 }}>
                <TaskChart spec={item.chart} />
              </div>
            )}
          </div>
          {!done ? (
            <StepSolver
              steps={item.steps}
              progress={prog}
              onProgress={(p) => setProg((x) => ({ ...x, ...p }))}
              topic={ref}
              context={item.statement}
              onComplete={() => {
                setDone(true);
                setCount((c) => c + 1);
                recordResult({ ...ref, topicId: ref.id, topicName: ref.name, correct: prog.hintsUsed === 0, kind: "practice", label: `Übung gelöst: ${topicName}` });
              }}
            />
          ) : (
            <>
              <Callout tone="good" title={prog.hintsUsed === 0 ? "Klasse – ohne Hilfe gelöst! 🎉" : "Gelöst! 👍"} />
              <SolutionView solution={item.solution} title={item.title} />
            </>
          )}
          <div className="sticky-actions">
            <button className="btn primary lg" onClick={nextItem} disabled={busy}>
              {done ? "Nächste Aufgabe" : "Andere Aufgabe"} <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
