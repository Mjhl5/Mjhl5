// Interactive break-even simulator: move the sliders and watch how the critical points shift.
import { useState } from "react";
import { BreakEvenChart, UnitCostChart } from "../components/Chart";
import { Md, Seg } from "../components/ui";
import { euro, num } from "../lib/format";

export function SimulatorPage() {
  const [p, setP] = useState(50);
  const [kv, setKv] = useState(30);
  const [kf, setKf] = useState(50000);
  const [xmax, setXmax] = useState(4000);
  const [x, setX] = useState(3500);
  const [view, setView] = useState<"gesamt" | "stueck">("gesamt");
  const db = p - kv;
  const xgs = db > 0 ? kf / db : null;
  const g = (q: number) => p * q - (kf + kv * q);
  const sliders: [string, number, (v: number) => void, number, number, number, string][] = [
    ["Preis p", p, setP, 1, 200, 1, "€"],
    ["Variable Stückkosten kv", kv, setKv, 0, 190, 1, "€"],
    ["Fixkosten Kf", kf, setKf, 0, 200000, 1000, "€"],
    ["Kapazität x_max", xmax, (v) => (setXmax(v), setX(Math.min(x, v))), 100, 10000, 100, "Stück"],
    ["Absatzmenge x", x, setX, 0, xmax, 10, "Stück"],
  ];
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Break-Even-Simulator</h1>
          <p>Verändere Preis, Kosten und Menge – und beobachte, wie sich Gewinnschwelle und Gewinn verschieben.</p>
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0, 1fr)", gap: 14 }}>
        <div className="card">
          <div className="row between" style={{ marginBottom: 10 }}>
            <Seg
              value={view}
              onChange={setView}
              label="Ansicht"
              options={[
                { value: "gesamt", label: "Gesamtkosten & Erlös" },
                { value: "stueck", label: "Stückkosten" },
              ]}
            />
          </div>
          {view === "gesamt" ? <BreakEvenChart p={p} kv={kv} kf={kf} xmax={xmax} /> : <UnitCostChart p={p} kv={kv} kf={kf} xmax={xmax} />}
        </div>
        <div className="grid cols-2">
          <div className="card">
            {sliders.map(([label, v, set, min, max, step, unit]) => (
              <div className="field" key={label}>
                <label>
                  <Md text={label.replace("x_max", "$x_{max}$").replace(" kv", " $k_v$").replace(" Kf", " $K_f$")} inline />: <b>{num(v)} {unit}</b>
                </label>
                <input className="range" type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} aria-label={label} />
              </div>
            ))}
          </div>
          <div className="card">
            <div className="grid cols-2" style={{ gap: 10 }}>
              <div className="kpi">
                <div className="k">Stückdeckungsbeitrag p − kv</div>
                <div className="v">{euro(db)}</div>
              </div>
              <div className="kpi">
                <div className="k">Gewinnschwelle x_GS</div>
                <div className="v">{xgs === null ? "keine" : `${num(xgs, 1)} Stück`}</div>
              </div>
              <div className="kpi">
                <div className="k">Gewinn bei x = {num(x)}</div>
                <div className="v" style={{ color: g(x) >= 0 ? "var(--good)" : "var(--bad)" }}>
                  {euro(g(x))}
                </div>
              </div>
              <div className="kpi">
                <div className="k">Beschäftigungsgrad</div>
                <div className="v">{num((x / xmax) * 100, 1)} %</div>
              </div>
              <div className="kpi">
                <div className="k">Max. Gewinn (bei x_max)</div>
                <div className="v">{euro(g(xmax))}</div>
              </div>
              <div className="kpi">
                <div className="k">Stückkosten bei x</div>
                <div className="v">{x > 0 ? euro(kf / x + kv) : "–"}</div>
              </div>
            </div>
            <div className="callout" style={{ marginTop: 12 }}>
              {db <= 0 ? (
                <span>Der Preis deckt nicht einmal die variablen Kosten – es gibt <b>keine</b> Gewinnschwelle. Jedes Stück vergrößert den Verlust.</span>
              ) : xgs !== null && xgs > xmax ? (
                <span>Die Gewinnschwelle liegt <b>über der Kapazität</b> – mit dieser Anlage ist kein Gewinn möglich.</span>
              ) : (
                <Md
                  text={`Ab **${num(Math.ceil(xgs!))} Stück** macht das Unternehmen Gewinn. Jedes weitere Stück bringt ${euro(db)} Deckungsbeitrag. Bei voller Auslastung ist der Gewinn maximal.`}
                />
              )}
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>
              Ausprobieren: Erhöhe die Fixkosten → die Gewinnschwelle wandert nach rechts. Erhöhe den Preis → sie wandert nach links.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
