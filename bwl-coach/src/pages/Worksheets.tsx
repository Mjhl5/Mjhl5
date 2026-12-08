// Worksheets: list of all uploaded/built-in materials and the task overview of one worksheet
// (learning mode, worksheet mode, printable solution sheet, editing recognised tasks).
import { useState } from "react";
import { Icon } from "../components/Icon";
import { Callout, confirmDialog, copyText, Empty, Md, Progress, Seg } from "../components/ui";
import { AREA_BY_ID, AREAS, areaName } from "../content/areas";
import { aiReady } from "../ai/provider";
import { offlineBreakEvenPlan } from "../content/lg5/fromText";
import { matchBuiltinTopic } from "../content/lg5/topics";
import { emptyProgress } from "../content/lg5/worksheet";
import { useStore } from "../data/store";
import { isFramed } from "../lib/embed";
import type { AreaId, Task, Worksheet } from "../data/types";
import { uid } from "../lib/id";
import { builtinLessonFor } from "../upload/toWorksheet";
import { markdownToPlain } from "../lib/markdown";
import { relTime } from "../lib/format";
import { href, navigate, paths } from "../router";
import { wsProgress } from "./Dashboard";
import { STATUS_LABEL } from "./TaskFlow";

export function WorksheetList() {
  const worksheets = useStore((s) => s.worksheets);
  const removeWorksheet = useStore((s) => s.removeWorksheet);
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Aufgaben</h1>
          <p>Deine Arbeitsblätter, Übungen und hochgeladenen Materialien.</p>
        </div>
        <a className="btn primary" href={href(paths.upload())}>
          <Icon name="upload" size={18} /> Neues Material
        </a>
      </div>
      {worksheets.length === 0 ? (
        <div className="card">
          <Empty icon="📄" title="Noch keine Aufgaben">
            <a className="btn primary" href={href(paths.upload())}>
              Material hochladen
            </a>
          </Empty>
        </div>
      ) : (
        <div className="grid cols-2">
          {worksheets.map((ws) => {
            const p = wsProgress(ws);
            return (
              <div key={ws.id} className="card">
                <div className="row between" style={{ alignItems: "flex-start" }}>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ marginBottom: 2 }}>
                      <a href={href(paths.worksheet(ws.id))} style={{ color: "inherit", textDecoration: "none" }}>
                        {ws.title}
                      </a>
                    </h3>
                    <div className="small muted">{ws.subject || ws.source}</div>
                  </div>
                  {ws.builtIn ? <span className="badge good">eingebaut</span> : <span className="badge">{relTime(ws.createdAt)}</span>}
                </div>
                <div style={{ margin: "12px 0 6px" }}>
                  <Progress value={p.ratio} tone="good" />
                </div>
                <div className="row between">
                  <span className="small muted">
                    {p.solved} von {p.total} Aufgaben gelöst
                  </span>
                  <div className="row" style={{ gap: 6 }}>
                    {!ws.builtIn && (
                      <button
                        className="btn sm ghost danger"
                        onClick={async () => (await confirmDialog(`„${ws.title}“ wirklich löschen? Dein Fortschritt bei diesen Aufgaben geht verloren.`, { okLabel: "Löschen", danger: true })) && removeWorksheet(ws.id)}
                        aria-label="Löschen"
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    )}
                    <a className="btn sm primary" href={href(paths.worksheet(ws.id))}>
                      Öffnen
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

type Mode = "lernen" | "arbeitsblatt" | "loesungen";

export function WorksheetDetail({ wsId }: { wsId: string }) {
  const ws = useStore((s) => s.worksheets.find((w) => w.id === wsId));
  const [mode, setMode] = useState<Mode>("lernen");
  const [editing, setEditing] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const updateWorksheet = useStore((s) => s.updateWorksheet);
  const addTask = useStore((s) => s.addTask);
  if (!ws) {
    return (
      <div className="card">
        <h2>Arbeitsblatt nicht gefunden</h2>
        <a className="btn" href={href(paths.worksheets())}>
          Zur Übersicht
        </a>
      </div>
    );
  }
  const p = wsProgress(ws);
  const groups = groupByMain(ws.tasks);

  const newTask = () => {
    const t: Task = {
      id: uid("t-"),
      worksheetId: ws.id,
      number: String(ws.tasks.length + 1),
      title: "Neue Aufgabe",
      statement: "",
      context: "",
      area: "sonstiges",
      topicId: null,
      topicName: "Allgemeine BWL",
      kind: "gemischt",
      givens: [],
      unclear: [],
      chart: null,
      builtIn: false,
      lesson: {},
      progress: emptyProgress(),
      status: "neu",
    };
    addTask(ws.id, t);
    setEditing(t.id);
  };

  return (
    <div>
      <div className="crumbs">
        <a href={href(paths.worksheets())}>Aufgaben</a> › {ws.title}
      </div>
      <div className="page-head">
        <div>
          <h1>{ws.title}</h1>
          <p>{ws.subject}</p>
          <p className="small muted">{ws.source}</p>
        </div>
      </div>

      <div className="card">
        <div className="row between">
          <span style={{ fontWeight: 650 }}>
            {p.solved} von {p.total} gelöst
          </span>
          <Seg
            label="Modus"
            value={mode}
            onChange={setMode}
            options={[
              { value: "lernen", label: "🎓 Lernen" },
              { value: "arbeitsblatt", label: "📝 Arbeitsblatt" },
              { value: "loesungen", label: "✅ Lösungsblatt" },
            ]}
          />
        </div>
        <div style={{ marginTop: 10 }}>
          <Progress value={p.ratio} tone="good" />
        </div>
        <p className="small muted" style={{ margin: "10px 0 0" }}>
          {mode === "lernen"
            ? "Lernmodus: Jede Aufgabe in 5 Schritten – Erklärung, Beispiel, Wissenscheck, selbst lösen, Musterlösung."
            : mode === "arbeitsblatt"
              ? "Arbeitsblatt-Modus: Du springst direkt zum Lösen. Tipps und Tutor sind trotzdem da, wenn du sie brauchst."
              : "Lösungsblatt: Die kurzen Lösungen aller Aufgaben, die du schon bearbeitet hast – zum Vergleichen, Kopieren oder Drucken."}
        </p>
      </div>

      {ws.notes.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <Callout title="Hinweise zum Material" icon="info">
            <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
              {ws.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </Callout>
        </div>
      )}

      {mode !== "loesungen" ? (
        <div className="stack" style={{ marginTop: 14 }}>
          {groups.map(([main, tasks]) => (
            <div className="card" key={main}>
              <h3>{main.match(/^\d/) ? `Aufgabe ${main}` : main}</h3>
              <div className="list">
                {tasks.map((t) =>
                  editing === t.id ? (
                    <TaskEditor key={t.id} ws={ws} task={t} onClose={() => setEditing(null)} />
                  ) : (
                    <div key={t.id} className="list-item">
                      <span className={"status-dot " + t.status} title={STATUS_LABEL[t.status]} />
                      <a className="grow" href={href(paths.task(ws.id, t.id, mode === "arbeitsblatt" ? 3 : undefined))} style={{ color: "inherit", textDecoration: "none" }}>
                        <div className="title">
                          {t.number}: {t.title}
                        </div>
                        <div className="sub">
                          {t.topicName} · {STATUS_LABEL[t.status]}
                          {t.unclear.length > 0 ? " · ⚠️ unklare Stellen" : ""}
                        </div>
                      </a>
                      {!ws.builtIn && (
                        <button className="icon-btn" onClick={() => setEditing(t.id)} aria-label={`Aufgabe ${t.number} bearbeiten`}>
                          <Icon name="edit" size={17} />
                        </button>
                      )}
                      <a className="btn sm" href={href(paths.task(ws.id, t.id, mode === "arbeitsblatt" ? 3 : undefined))}>
                        {mode === "arbeitsblatt" ? "Lösen" : t.status === "neu" ? "Start" : "Weiter"}
                      </a>
                    </div>
                  ),
                )}
              </div>
            </div>
          ))}
          {!ws.builtIn && (
            <div className="row">
              <button className="btn" onClick={newTask}>
                <Icon name="plus" size={18} /> Aufgabe von Hand hinzufügen
              </button>
              <button
                className="btn ghost"
                onClick={() => {
                  const title = prompt("Neuer Titel für das Arbeitsblatt:", ws.title);
                  if (title?.trim()) updateWorksheet(ws.id, { title: title.trim() });
                }}
              >
                <Icon name="edit" size={18} /> Umbenennen
              </button>
            </div>
          )}
        </div>
      ) : (
        <SolutionSheet ws={ws} showAll={showAll} onShowAll={() => setShowAll(true)} />
      )}
    </div>
  );
}

function groupByMain(tasks: Task[]): [string, Task[]][] {
  const map = new Map<string, Task[]>();
  for (const t of tasks) {
    const main = t.number.match(/^(\d+(?:\.\d+)?)/)?.[1] ?? "Weitere Aufgaben";
    if (!map.has(main)) map.set(main, []);
    map.get(main)!.push(t);
  }
  return [...map.entries()];
}

function SolutionSheet({ ws, showAll, onShowAll }: { ws: Worksheet; showAll: boolean; onShowAll: () => void }) {
  const updateTask = useStore((s) => s.updateTask);
  const unlocked = (t: Task) => showAll || t.status === "geloest" || t.status === "mit-hilfe" || t.progress.solutionRevealed;
  const visible = ws.tasks.filter((t) => t.lesson.solution && unlocked(t));
  const locked = ws.tasks.filter((t) => !unlocked(t));
  const missing = ws.tasks.filter((t) => unlocked(t) && !t.lesson.solution);
  const all = visible.map((t) => `Aufgabe ${t.number}: ${t.title}\n${markdownToPlain(t.lesson.solution!.short)}`).join("\n\n");
  return (
    <div className="stack" style={{ marginTop: 14 }}>
      <div className="row no-print">
        <button className="btn sm" onClick={() => copyText(all)} disabled={!visible.length}>
          <Icon name="copy" size={16} /> Alles kopieren
        </button>
        {!isFramed() && (
          <button className="btn sm" onClick={() => window.print()} disabled={!visible.length}>
            <Icon name="print" size={16} /> Drucken / als PDF
          </button>
        )}
      </div>
      <div className="card">
        <h2 className="print-only">{ws.title} – Lösungen</h2>
        {visible.length === 0 && <p className="muted">Noch keine Lösungen freigeschaltet. Bearbeite zuerst die Aufgaben – danach erscheinen hier die sauberen Lösungen.</p>}
        {visible.map((t) => (
          <div key={t.id} style={{ marginBottom: 18, breakInside: "avoid" }}>
            <h3>
              Aufgabe {t.number}: {t.title}
            </h3>
            <Md text={t.lesson.solution!.short} />
          </div>
        ))}
      </div>
      {missing.length > 0 && <p className="small muted no-print">Für {missing.length} Aufgabe(n) wird die Lösung erst erstellt, wenn du sie öffnest.</p>}
      {locked.length > 0 && (
        <div className="callout no-print">
          <div className="callout-title">🔒 {locked.length} Aufgabe(n) noch nicht bearbeitet</div>
          <p>Am meisten lernst du, wenn du sie zuerst selbst löst.</p>
          <button
            className="btn sm"
            onClick={async () => {
              if (!(await confirmDialog("Alle Lösungen anzeigen? Die noch offenen Aufgaben zählen dann als „mit Hilfe gelöst“.", { okLabel: "Alle anzeigen" }))) return;
              for (const t of locked) updateTask(ws.id, t.id, (x) => ({ ...x, progress: { ...x.progress, solutionRevealed: true }, status: "mit-hilfe" }));
              onShowAll();
            }}
          >
            Trotzdem alle anzeigen
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Text or topic changed → content made for the old text is dropped. Built-in topic content stays; without AI,
 * break-even style tasks get new guided steps from the numbers in the new text.
 */
function freshContent(taskId: string, statement: string, context: string, topicId: string | null): Pick<Task, "lesson" | "chart" | "progress" | "status"> {
  const lesson = builtinLessonFor(topicId, 1);
  const plan = aiReady() ? null : offlineBreakEvenPlan(taskId, statement, context);
  if (plan) {
    lesson.steps = plan.steps;
    lesson.solution = plan.solution;
  }
  return { lesson, chart: plan?.chart ?? null, progress: emptyProgress(), status: "neu" };
}

function TaskEditor({ ws, task, onClose }: { ws: Worksheet; task: Task; onClose: () => void }) {
  const updateTask = useStore((s) => s.updateTask);
  const removeTask = useStore((s) => s.removeTask);
  const [d, setD] = useState({ number: task.number, title: task.title, statement: task.statement, context: task.context, topicName: task.topicName, area: task.area });
  const save = () => {
    const match = matchBuiltinTopic(`${d.topicName} ${d.title}`);
    const changedText = d.statement !== task.statement || d.context !== task.context || d.topicName !== task.topicName;
    updateTask(ws.id, task.id, (t) => ({
      ...t,
      ...d,
      topicId: match ? match.id : null,
      area: match ? match.area : d.area,
      unclear: d.statement !== task.statement ? [] : t.unclear,
      ...(changedText ? freshContent(t.id, d.statement, d.context, match ? match.id : null) : {}),
    }));
    onClose();
  };
  return (
    <div className="card soft" style={{ margin: "8px 0" }}>
      <div className="grid cols-2" style={{ gap: 10 }}>
        <div className="field">
          <label htmlFor="ed-num">Nummer</label>
          <input id="ed-num" className="input" value={d.number} onChange={(e) => setD({ ...d, number: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="ed-title">Titel</label>
          <input id="ed-title" className="input" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="ed-st">Aufgabentext</label>
        <textarea id="ed-st" className="input" rows={6} value={d.statement} onChange={(e) => setD({ ...d, statement: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="ed-ctx">Ausgangssituation / gemeinsame Angaben (optional)</label>
        <textarea id="ed-ctx" className="input" rows={3} value={d.context} onChange={(e) => setD({ ...d, context: e.target.value })} />
      </div>
      <div className="grid cols-2" style={{ gap: 10 }}>
        <div className="field">
          <label htmlFor="ed-topic">Thema</label>
          <input id="ed-topic" className="input" value={d.topicName} onChange={(e) => setD({ ...d, topicName: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="ed-area">Bereich</label>
          <select id="ed-area" className="input" value={d.area} onChange={(e) => setD({ ...d, area: e.target.value as AreaId })}>
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="row">
        <button className="btn primary" onClick={save} disabled={!d.statement.trim()}>
          Speichern
        </button>
        <button className="btn" onClick={onClose}>
          Abbrechen
        </button>
        <span className="spacer" />
        <button
          className="btn ghost danger"
          onClick={async () => {
            if (await confirmDialog(`Aufgabe ${task.number} löschen?`, { okLabel: "Löschen", danger: true })) {
              removeTask(ws.id, task.id);
              onClose();
            }
          }}
        >
          <Icon name="trash" size={16} /> Löschen
        </button>
      </div>
      <p className="tiny muted" style={{ margin: "8px 0 0" }}>
        Bereich-Farbe: <span className="status-dot" style={{ display: "inline-block", background: AREA_BY_ID[d.area]?.color }} /> {areaName(d.area)}
      </p>
    </div>
  );
}

export function openTask(wsId: string, taskId: string) {
  navigate(paths.task(wsId, taskId));
}
