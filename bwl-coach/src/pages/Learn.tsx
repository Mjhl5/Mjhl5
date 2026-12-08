// "Lernen": catalog of all BWL areas and topics; a topic lesson = explanation → example → knowledge check.
// Built-in topics (LG 5) work offline; every other topic is prepared once by the AI and cached.
import { useEffect, useRef, useState } from "react";
import { AiError, useAi } from "../ai/provider";
import { aiAnotherExample, aiTopicPack } from "../ai/tutor";
import { Icon } from "../components/Icon";
import { ExampleView, ExplanationView } from "../components/LessonViews";
import { QuizRunner } from "../components/QuizRunner";
import { Callout, masteryTone, Progress, Tabs, Thinking } from "../components/ui";
import { AREAS, areaName, normalizeArea } from "../content/areas";
import { matchBuiltinTopic, TOPIC_BY_ID, TOPICS } from "../content/lg5/topics";
import { useStore } from "../data/store";
import type { AreaId, WorkedExample } from "../data/types";
import { topicKey } from "../lib/id";
import { seedOf } from "../lib/lesson";
import { pct } from "../lib/format";
import { href, navigate, paths } from "../router";

export function LearnPage() {
  const topics = useStore((s) => s.topics);
  const ai = useAi();
  const [custom, setCustom] = useState("");
  const [filter, setFilter] = useState("");

  const openTopic = (name: string, area?: AreaId) => {
    const b = matchBuiltinTopic(name);
    if (b) return navigate(paths.topic(b.id));
    const key = topicKey(name);
    navigate(`${paths.topic(key)}?name=${encodeURIComponent(name)}&bereich=${area ?? normalizeArea(name)}`);
  };

  const f = filter.trim().toLowerCase();
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Lernen</h1>
          <p>Wähle ein Thema: erst verstehen, dann ein Beispiel, dann ein kurzer Wissenscheck.</p>
        </div>
      </div>

      <div className="card">
        <h3>🎯 Deine Hausaufgabe: LG 5 – Kritische Punkte & Anpassungsprozesse</h3>
        <p className="small muted">Skript S. 38–47 (ab 5.5.5.1 Erlösfunktion). Alle Themen funktionieren auch ohne KI.</p>
        <div className="list">
          {TOPICS.map((t) => {
            const st = topics[t.id];
            return (
              <a key={t.id} className="list-item" href={href(paths.topic(t.id))}>
                <span className="badge primary" style={{ minWidth: 64, justifyContent: "center" }}>
                  {t.section}
                </span>
                <div className="grow">
                  <div className="title">{t.name}</div>
                  {st && st.attempts > 0 && (
                    <div style={{ marginTop: 4, maxWidth: 240 }}>
                      <Progress value={st.mastery} tone={masteryTone(st.mastery)} label={`Beherrschung ${t.name}`} />
                    </div>
                  )}
                </div>
                {st?.learned && <span className="badge good">gelernt</span>}
                {st && st.attempts > 0 && <span className="small muted">{pct(st.mastery * 100, 0)}</span>}
                <Icon name="arrowRight" size={18} />
              </a>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>✨ Eigenes Thema</h3>
        <p className="small muted">Jedes BWL-Thema – auch wenn es hier nicht aufgelistet ist. {ai.state !== "ready" && "(braucht die KI)"}</p>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) openTopic(custom.trim());
          }}
        >
          <input className="input" style={{ flex: 1, minWidth: 200 }} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="z. B. Deckungsbeitragsrechnung, Leasing, Abschreibung …" aria-label="Eigenes Thema" />
          <button className="btn primary" disabled={!custom.trim()}>
            Lernen
          </button>
        </form>
      </div>

      <div className="row between" style={{ margin: "22px 0 10px" }}>
        <h2 style={{ margin: 0 }}>Alle Bereiche</h2>
        <input className="input" style={{ maxWidth: 260 }} value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Thema suchen …" aria-label="Thema suchen" />
      </div>
      <div className="grid cols-2">
        {AREAS.filter((a) => a.id !== "sonstiges").map((a) => {
          const list = a.topics.filter((t) => !f || t.toLowerCase().includes(f) || a.name.toLowerCase().includes(f));
          if (!list.length) return null;
          return (
            <div className="card" key={a.id}>
              <div className="row" style={{ marginBottom: 8 }}>
                <span className="status-dot" style={{ background: a.color }} />
                <h3 style={{ margin: 0 }}>{a.name}</h3>
              </div>
              <div className="chips">
                {list.map((t) => {
                  const b = matchBuiltinTopic(t);
                  return (
                    <button key={t} className="chip" onClick={() => openTopic(t, a.id)}>
                      {t}
                      {b ? " ✓" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="tiny muted" style={{ marginTop: 10 }}>
        ✓ = eingebaut, funktioniert ohne KI. Alle anderen Themen bereitet die KI beim ersten Öffnen vor und speichert sie.
      </p>
    </div>
  );
}

type LessonTab = "erklaerung" | "beispiel" | "check";

export function TopicPage({ topicKeyParam, name, area }: { topicKeyParam: string; name?: string; area?: string }) {
  const builtin = TOPIC_BY_ID[topicKeyParam] ?? null;
  const cached = useStore((s) => s.lessons[topicKeyParam]);
  const saveLesson = useStore((s) => s.saveLesson);
  const markLearned = useStore((s) => s.markLearned);
  const settings = useStore((s) => s.settings);
  const ai = useAi();
  const topicName = builtin?.name ?? cached?.topicName ?? name ?? "Thema";
  const topicArea: AreaId = builtin?.area ?? cached?.area ?? normalizeArea(area ?? topicName);
  const [tab, setTab] = useState<LessonTab>("erklaerung");
  const [seed, setSeed] = useState(() => seedOf(topicKeyParam + Date.now()));
  const [extra, setExtra] = useState<WorkedExample | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const ctl = useRef<AbortController | null>(null);

  const generate = async () => {
    setBusy(true);
    setError("");
    ctl.current = new AbortController();
    try {
      const pack = await aiTopicPack(null, topicName, topicArea, settings.level, ctl.current.signal, setPreview);
      saveLesson(topicKeyParam, { topicName, area: topicArea, ...pack, createdAt: Date.now() });
    } catch (e) {
      if (!(e instanceof AiError && e.code === "cancelled")) setError(e instanceof Error ? e.message : "Fehler");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!builtin && !cached && ai.state === "ready" && !busy && !error) void generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai.state, builtin, cached]);
  useEffect(() => () => ctl.current?.abort(), []);

  const explanation = builtin?.explanation ?? cached?.explanation;
  const example = extra ?? (builtin ? builtin.example(seed) : cached?.example);
  const quiz = builtin ? builtin.quiz(seed) : (cached?.quiz ?? []);
  const ref = { id: builtin ? builtin.id : topicKeyParam, name: topicName, area: topicArea };

  return (
    <div>
      <div className="crumbs">
        <a href={href(paths.learn())}>Lernen</a> › {areaName(topicArea)}
      </div>
      <div className="page-head">
        <div>
          <h1>{topicName}</h1>
          <div className="row" style={{ gap: 6 }}>
            <span className="badge">{areaName(topicArea)}</span>
            {builtin ? <span className="badge good">eingebaut · {builtin.section}</span> : cached ? <span className="badge primary">von der KI vorbereitet</span> : null}
          </div>
        </div>
        <a className="btn" href={href(paths.practice(ref.id) + (builtin ? "" : `&name=${encodeURIComponent(topicName)}&bereich=${topicArea}`))}>
          <Icon name="practice" size={18} /> Üben
        </a>
      </div>

      {!explanation ? (
        busy ? (
          <Thinking label="Dein Tutor bereitet das Thema vor … (ca. 20–60 Sekunden)" preview={preview} onCancel={() => ctl.current?.abort()} />
        ) : (
          <Callout tone={error ? "bad" : undefined} title={error ? "Das hat nicht geklappt" : "Dafür brauche ich die KI"} icon="info">
            <p>{error || "Dieses Thema ist nicht eingebaut. Verbinde die KI, dann erklärt sie es dir Schritt für Schritt."}</p>
            {ai.state === "ready" ? (
              <button className="btn sm" onClick={generate}>
                <Icon name="refresh" size={16} /> Erneut versuchen
              </button>
            ) : (
              <a className="btn sm" href={href(paths.settings())}>
                KI einrichten
              </a>
            )}
          </Callout>
        )
      ) : (
        <>
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "erklaerung", label: "1 · Erklärung" },
              { value: "beispiel", label: "2 · Beispiel" },
              { value: "check", label: "3 · Wissenscheck" },
            ]}
          />
          {tab === "erklaerung" && (
            <>
              <ExplanationView ex={explanation} />
              <div className="sticky-actions">
                <button
                  className="btn primary lg"
                  onClick={() => {
                    markLearned(ref.id, ref.name, ref.area);
                    setTab("beispiel");
                    window.scrollTo({ top: 0 });
                  }}
                >
                  Verstanden – zum Beispiel <Icon name="arrowRight" size={18} />
                </button>
              </div>
            </>
          )}
          {tab === "beispiel" && example && (
            <>
              <ExampleView key={example.title + seed} ex={example} />
              <div className="sticky-actions">
                {(builtin || ai.state === "ready") && (
                  <button
                    className="btn"
                    disabled={busy}
                    onClick={async () => {
                      if (builtin) return setSeed((s) => s + 1);
                      setBusy(true);
                      try {
                        setExtra(await aiAnotherExample(topicName, topicArea, settings.level, [example.title]));
                      } catch (e) {
                        setError(e instanceof Error ? e.message : "Fehler");
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    <Icon name="refresh" size={18} /> Neues Beispiel
                  </button>
                )}
                <button
                  className="btn primary"
                  onClick={() => {
                    setTab("check");
                    window.scrollTo({ top: 0 });
                  }}
                >
                  Zum Wissenscheck <Icon name="arrowRight" size={18} />
                </button>
              </div>
            </>
          )}
          {tab === "check" && (
            <QuizRunner
              key={seed}
              questions={quiz}
              topic={ref}
              finishLabel="Jetzt üben"
              onRetry={builtin ? () => setSeed((s) => s + 3) : undefined}
              moreExample={builtin ? async () => builtin.example(seed + 17) : ai.state === "ready" ? () => aiAnotherExample(topicName, topicArea, settings.level, []) : undefined}
              onFinish={() => navigate(paths.practice(ref.id) + (builtin ? "" : `&name=${encodeURIComponent(topicName)}&bereich=${topicArea}`))}
            />
          )}
        </>
      )}
    </div>
  );
}
