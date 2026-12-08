import { useAi } from "../ai/provider";
import { markdownToPlain } from "../lib/markdown";
import { Icon } from "../components/Icon";
import { masteryTone, Progress } from "../components/ui";
import { AREA_BY_ID, areaName } from "../content/areas";
import { areaMastery, dueMistakes, overallStats, streakDays, useStore } from "../data/store";
import type { Task, Worksheet } from "../data/types";
import { pct, relTime } from "../lib/format";
import { href, paths } from "../router";
import { STATUS_LABEL } from "./TaskFlow";

function greeting(name: string) {
  const h = new Date().getHours();
  const g = h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend";
  return name ? `${g}, ${name}!` : `${g}!`;
}

export function lastActiveTask(worksheets: Worksheet[]): { ws: Worksheet; task: Task } | null {
  let best: { ws: Worksheet; task: Task } | null = null;
  for (const ws of worksheets)
    for (const task of ws.tasks)
      if (task.status === "in-arbeit" && (!best || task.progress.updatedAt > best.task.progress.updatedAt)) best = { ws, task };
  if (best) return best;
  for (const ws of worksheets) for (const task of ws.tasks) if (task.status === "neu") return { ws, task };
  return null;
}

export function wsProgress(ws: Worksheet) {
  const solved = ws.tasks.filter((t) => t.status === "geloest" || t.status === "mit-hilfe").length;
  return { solved, total: ws.tasks.length, ratio: ws.tasks.length ? solved / ws.tasks.length : 0 };
}

export function Dashboard() {
  const state = useStore();
  const ai = useAi();
  const stats = overallStats(state);
  const due = dueMistakes(state.mistakes);
  const streak = streakDays(state.activity);
  const areas = Object.fromEntries(Object.entries(areaMastery(state.topics)).filter(([, a]) => a!.attempts > 0));
  const cont = lastActiveTask(state.worksheets);
  const weak = Object.values(state.topics)
    .filter((t) => t.attempts >= 2 && t.mastery < 0.6)
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 4);
  const recent = [...state.activity].reverse().slice(0, 6);

  return (
    <div className="stack">
      <section className="hero">
        <h1>{greeting(state.settings.name)} 👋</h1>
        <p>{cont ? `Weiter geht's mit Aufgabe ${cont.task.number} – ${cont.task.title}.` : "Lade ein Arbeitsblatt hoch oder wähle ein Thema zum Lernen."}</p>
        <div className="row" style={{ marginTop: 14 }}>
          {cont ? (
            <a className="btn" href={href(paths.task(cont.ws.id, cont.task.id))}>
              <Icon name="play" size={18} /> {cont.task.status === "neu" ? "Loslegen" : "Weitermachen"}
            </a>
          ) : (
            <a className="btn" href={href(paths.upload())}>
              <Icon name="upload" size={18} /> Material hochladen
            </a>
          )}
          <a className="btn ghost" href={href(paths.upload())}>
            <Icon name="upload" size={18} /> Hochladen
          </a>
          {due.length > 0 && (
            <a className="btn ghost" href={href(paths.review())}>
              <Icon name="review" size={18} /> {due.length} Wiederholungen fällig
            </a>
          )}
        </div>
      </section>

      {ai.state !== "ready" && ai.state !== "checking" && (
        <div className="callout">
          <div className="callout-title">
            <Icon name="info" size={18} /> {ai.state === "off" ? "KI ausgeschaltet" : ai.state === "needs-code" ? "Zugangscode fehlt" : "Ohne KI-Verbindung"}
          </div>
          {ai.message} Die eingebauten Aufgaben (Übung 12 + 13) und alle Themen von LG 5 funktionieren trotzdem vollständig.{" "}
          <a href={href(paths.settings())}>Einstellungen</a>
        </div>
      )}

      <div className="grid cols-4">
        <div className="card stat">
          <span className="value">
            {streak} <span style={{ fontSize: "1.2rem" }}>🔥</span>
          </span>
          <span className="label">Tage in Folge gelernt</span>
        </div>
        <div className="card stat">
          <span className="value">
            {stats.solved}/{stats.tasks}
          </span>
          <span className="label">Aufgaben gelöst</span>
        </div>
        <div className="card stat">
          <span className="value">{stats.answers ? pct(stats.accuracy * 100, 0) : "–"}</span>
          <span className="label">Trefferquote ({stats.answers} Antworten)</span>
        </div>
        <a className="card stat" href={href(paths.review())} style={{ textDecoration: "none", color: "inherit" }}>
          <span className="value">{due.length}</span>
          <span className="label">Fehler zum Wiederholen</span>
        </a>
      </div>

      <div className="grid cols-2">
        <div className="card">
          <div className="card-title">
            <h2>📚 Deine Aufgaben</h2>
            <a className="btn sm ghost" href={href(paths.worksheets())}>
              Alle
            </a>
          </div>
          <div className="list">
            {state.worksheets.slice(0, 4).map((ws) => {
              const p = wsProgress(ws);
              return (
                <a key={ws.id} className="list-item" href={href(paths.worksheet(ws.id))}>
                  <div className="grow">
                    <div className="title">{ws.title}</div>
                    <div className="sub">
                      {p.solved} von {p.total} gelöst
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <Progress value={p.ratio} tone="good" />
                    </div>
                  </div>
                  <Icon name="arrowRight" size={18} />
                </a>
              );
            })}
            {state.worksheets.length === 0 && <p className="muted">Noch keine Aufgaben. Lade dein erstes Arbeitsblatt hoch!</p>}
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <h2>📈 Fortschritt nach Bereichen</h2>
          </div>
          {Object.keys(areas).length === 0 ? (
            <p className="muted">Sobald du Fragen beantwortest, siehst du hier, wie gut du die Bereiche beherrschst.</p>
          ) : (
            Object.entries(areas)
              .sort((a, b) => b[1]!.attempts - a[1]!.attempts)
              .map(([id, a]) => (
                <div className="area-bar" key={id}>
                  <span className="row" style={{ gap: 6, flexWrap: "nowrap", minWidth: 0 }}>
                    <span className="status-dot" style={{ background: AREA_BY_ID[id as keyof typeof AREA_BY_ID]?.color }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{AREA_BY_ID[id as keyof typeof AREA_BY_ID]?.short ?? areaName(id)}</span>
                  </span>
                  <Progress value={a!.mastery} tone={masteryTone(a!.mastery)} label={areaName(id)} />
                  <span className="small" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                    {pct(a!.mastery * 100, 0)}
                  </span>
                </div>
              ))
          )}
          {weak.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div className="label" style={{ marginBottom: 6 }}>
                Schwache Themen
              </div>
              <div className="chips">
                {weak.map((t) => (
                  <a key={t.topicId} className="chip" href={href(paths.practice(t.topicId))} style={{ textDecoration: "none", color: "inherit" }}>
                    {t.topicName} · {pct(t.mastery * 100, 0)}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid cols-2">
        <div className="card">
          <h2>⚡ Schnellstart</h2>
          <div className="grid cols-2" style={{ gap: 10 }}>
            <a className="btn" href={href(paths.learn())}>
              <Icon name="learn" size={18} /> Thema lernen
            </a>
            <a className="btn" href={href(paths.practice())}>
              <Icon name="practice" size={18} /> Üben
            </a>
            <a className="btn" href={href(paths.exam())}>
              <Icon name="exam" size={18} /> Prüfung simulieren
            </a>
            <a className="btn" href={href(paths.simulator())}>
              <Icon name="chart" size={18} /> Break-Even-Simulator
            </a>
          </div>
        </div>
        <div className="card">
          <h2>🕘 Zuletzt</h2>
          {recent.length === 0 ? (
            <p className="muted">Noch keine Aktivität.</p>
          ) : (
            <div className="list">
              {recent.map((a, i) => (
                <div className="list-item" key={i}>
                  <span className={"status-dot " + (a.correct === true ? "geloest" : a.correct === false ? "" : "in-arbeit")} style={a.correct === false ? { background: "var(--bad)" } : undefined} />
                  <div className="grow">
                    <div className="small">{markdownToPlain(a.label).replace(/\*\*|\$/g, "")}</div>
                  </div>
                  <span className="tiny muted">{relTime(a.ts)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {cont && (
        <p className="tiny muted center">
          Status deiner nächsten Aufgabe: {STATUS_LABEL[cont.task.status]}
        </p>
      )}
    </div>
  );
}
