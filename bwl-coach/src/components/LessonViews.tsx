// Step 1 (explanation) and step 2 (worked example) views.
import { useState } from "react";
import type { Explanation, WorkedExample } from "../data/types";
import { Icon } from "./Icon";
import { Md, Tex } from "./ui";

export function ExplanationView({ ex }: { ex: Explanation }) {
  return (
    <div className="stack">
      <div className="card">
        <h2>{ex.title}</h2>
        <Md text={ex.intro} />
      </div>
      {ex.keyTerms.length > 0 && (
        <div className="card">
          <h3>Wichtige Fachbegriffe</h3>
          <div className="term-list">
            {ex.keyTerms.map((k) => (
              <div className="term" key={k.term}>
                <b>
                  <Md text={k.term} inline />
                </b>
                : <Md text={k.definition} inline />
              </div>
            ))}
          </div>
        </div>
      )}
      {ex.formulas.length > 0 && (
        <div className="card">
          <h3>Formeln</h3>
          {ex.formulas.map((f) => (
            <div className="formula-box" key={f.name + f.formula}>
              <div className="small muted" style={{ fontWeight: 650 }}>
                {f.name}
              </div>
              <Tex tex={f.formula} display />
              {f.meaning && <Md text={f.meaning} className="small" />}
            </div>
          ))}
        </div>
      )}
      {(ex.everydayExample || ex.companyExample) && (
        <div className="grid cols-2">
          {ex.everydayExample && (
            <div className="card">
              <h3>🧃 Beispiel aus dem Alltag</h3>
              <Md text={ex.everydayExample} />
            </div>
          )}
          {ex.companyExample && (
            <div className="card">
              <h3>🏭 Beispiel aus einem Unternehmen</h3>
              <Md text={ex.companyExample} />
            </div>
          )}
        </div>
      )}
      {ex.howTo.length > 0 && (
        <div className="card">
          <h3>So gehst du vor</h3>
          <ol className="md" style={{ paddingLeft: "1.3em", margin: 0 }}>
            {ex.howTo.map((h, i) => (
              <li key={i}>
                <Md text={h} inline />
              </li>
            ))}
          </ol>
        </div>
      )}
      {ex.summary && (
        <div className="merksatz">
          <div className="small" style={{ fontWeight: 750, marginBottom: 4 }}>
            💡 Merksatz
          </div>
          <Md text={ex.summary} />
        </div>
      )}
      {ex.commonMistakes.length > 0 && (
        <div className="callout warn">
          <div className="callout-title">
            <Icon name="warn" size={18} /> Typische Fehler – pass hier auf
          </div>
          <ul className="md" style={{ margin: 0, paddingLeft: "1.2em" }}>
            {ex.commonMistakes.map((m, i) => (
              <li key={i}>
                <Md text={m} inline />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Worked example; steps are revealed one by one so the student can think along. */
export function ExampleView({ ex, revealAll }: { ex: WorkedExample; revealAll?: boolean }) {
  const [shown, setShown] = useState(revealAll ? ex.steps.length : 1);
  const all = shown >= ex.steps.length;
  return (
    <div className="card">
      <div className="row between">
        <h2 style={{ margin: 0 }}>{ex.title}</h2>
        <span className="badge primary">Andere Zahlen als deine Aufgabe</span>
      </div>
      <div style={{ marginTop: 12 }}>
        <Md text={ex.statement} />
      </div>
      {ex.givens.length > 0 && (
        <div className="givens">
          {ex.givens.map((g) => (
            <span className="badge" key={g}>
              <Md text={g} inline />
            </span>
          ))}
        </div>
      )}
      {ex.steps.slice(0, shown).map((s, i) => (
        <div className="example-step" key={i}>
          <div style={{ fontWeight: 700 }}>
            Schritt {i + 1}: <Md text={s.title} inline />
          </div>
          <Md text={s.explanation} />
          {s.calculation && <Md text={s.calculation} />}
          {s.why && (
            <div className="why">
              <b>Warum?</b> <Md text={s.why} inline />
            </div>
          )}
        </div>
      ))}
      {!all ? (
        <button className="btn primary" onClick={() => setShown((n) => n + 1)}>
          Nächsten Schritt zeigen ({shown}/{ex.steps.length})
        </button>
      ) : (
        <div className="stack" style={{ marginTop: 10 }}>
          {ex.result && (
            <div className="callout good">
              <div className="callout-title">
                <Icon name="check" size={18} /> Ergebnis
              </div>
              <Md text={ex.result} />
            </div>
          )}
          {ex.takeaway && (
            <div className="merksatz">
              <Md text={ex.takeaway} />
            </div>
          )}
        </div>
      )}
      {!all && shown > 0 && (
        <button className="btn ghost sm" style={{ marginLeft: 8 }} onClick={() => setShown(ex.steps.length)}>
          Alle Schritte zeigen
        </button>
      )}
    </div>
  );
}
