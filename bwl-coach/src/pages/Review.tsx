// "Wiederholen": spaced repetition of past mistakes (Leitner boxes) and weak topics.
import { useState } from "react";
import { Icon } from "../components/Icon";
import { Empty, masteryTone, Md, Progress } from "../components/ui";
import { TOPIC_BY_ID } from "../content/lg5/topics";
import { dueMistakes, useStore } from "../data/store";
import { inTime, pct } from "../lib/format";
import { href, paths } from "../router";

export function ReviewPage() {
  const mistakes = useStore((s) => s.mistakes);
  const topics = useStore((s) => s.topics);
  const reviewMistake = useStore((s) => s.reviewMistake);
  const removeMistake = useStore((s) => s.removeMistake);
  const logActivity = useStore((s) => s.logActivity);
  const due = dueMistakes(mistakes);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState("");
  const [session, setSession] = useState({ done: 0, right: 0 });
  const current = due[0];
  const open = mistakes.filter((m) => !m.resolved);
  const weak = Object.values(topics)
    .filter((t) => t.attempts > 0)
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 8);

  const rate = (ok: boolean) => {
    if (!current) return;
    reviewMistake(current.id, ok);
    logActivity({ kind: "review", topicId: current.topicId, correct: ok, label: `Wiederholt: ${current.topicName}` });
    setSession((s) => ({ done: s.done + 1, right: s.right + (ok ? 1 : 0) }));
    setRevealed(false);
    setAnswer("");
  };

  const topicLink = (id: string, name: string) => (TOPIC_BY_ID[id] ? paths.topic(id) : `${paths.topic(id)}?name=${encodeURIComponent(name)}`);
  const practiceLink = (id: string, name: string) => (TOPIC_BY_ID[id] ? paths.practice(id) : `${paths.practice(id)}&name=${encodeURIComponent(name)}`);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Wiederholen</h1>
          <p>Deine Fehler kommen in sinnvollen Abständen wieder – bis sie sitzen (nach 1, 3, 7 und 14 Tagen).</p>
        </div>
        {session.done > 0 && (
          <span className="badge good">
            Heute: {session.right}/{session.done} gewusst
          </span>
        )}
      </div>

      {current ? (
        <div className="card">
          <div className="row between" style={{ marginBottom: 8 }}>
            <span className="badge primary">{current.topicName}</span>
            <span className="small muted">
              noch {due.length} fällig · Stufe {current.box + 1}/5
            </span>
          </div>
          <Md text={current.question} />
          {!revealed ? (
            <>
              <textarea className="input" style={{ marginTop: 12 }} rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Überleg kurz und schreib deine Antwort auf (optional) …" aria-label="Deine Antwort" />
              <button className="btn primary" style={{ marginTop: 10 }} onClick={() => setRevealed(true)}>
                <Icon name="eye" size={18} /> Lösung aufdecken
              </button>
            </>
          ) : (
            <>
              <div className="callout" style={{ marginTop: 12 }}>
                <div className="small muted">Damals hast du geantwortet: {current.studentAnswer || "–"}</div>
                <div style={{ marginTop: 6 }}>
                  <b>Richtig ist:</b>
                  <Md text={current.correction} />
                </div>
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn good" onClick={() => rate(true)}>
                  <Icon name="check" size={18} /> Wusste ich
                </button>
                <button className="btn" onClick={() => rate(false)}>
                  <Icon name="refresh" size={18} /> Wusste ich nicht
                </button>
                <span className="spacer" />
                <a className="btn ghost sm" href={href(topicLink(current.topicId, current.topicName))}>
                  Thema wiederholen
                </a>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="card">
          <Empty icon="✅" title={open.length ? "Für heute alles wiederholt!" : "Keine Fehler zum Wiederholen"}>
            <p className="small">{open.length ? `${open.length} Fehler kommen später wieder dran.` : "Wenn du bei Fragen oder Aufgaben danebenliegst, landen sie automatisch hier."}</p>
          </Empty>
        </div>
      )}

      <div className="grid cols-2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>📉 Themen nach Beherrschung</h3>
          {weak.length === 0 ? (
            <p className="muted small">Noch keine Daten.</p>
          ) : (
            <div className="list">
              {weak.map((t) => (
                <div className="list-item" key={t.topicId}>
                  <div className="grow">
                    <div className="title small">{t.topicName}</div>
                    <div style={{ marginTop: 4 }}>
                      <Progress value={t.mastery} tone={masteryTone(t.mastery)} />
                    </div>
                  </div>
                  <span className="small muted" style={{ width: 40, textAlign: "right" }}>
                    {pct(t.mastery * 100, 0)}
                  </span>
                  <a className="btn sm" href={href(practiceLink(t.topicId, t.topicName))}>
                    Üben
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <h3>🗂️ Alle offenen Fehler ({open.length})</h3>
          {open.length === 0 ? (
            <p className="muted small">Keine.</p>
          ) : (
            <div className="list" style={{ maxHeight: 420, overflowY: "auto" }}>
              {open.slice(0, 60).map((m) => (
                <div className="list-item" key={m.id}>
                  <div className="grow">
                    <div className="small" style={{ fontWeight: 600 }}>
                      <Md text={m.question.length > 140 ? m.question.slice(0, 140) + " …" : m.question} inline />
                    </div>
                    <div className="sub">
                      {m.topicName} · nächste Wiederholung {m.nextReview <= Date.now() ? "jetzt" : inTime(m.nextReview)}
                    </div>
                  </div>
                  <button className="icon-btn" onClick={() => removeMistake(m.id)} aria-label="Fehler entfernen">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
