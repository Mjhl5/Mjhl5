// Offline guided steps for uploaded break-even tasks: reads fixed costs, variable unit costs, price, capacity
// and sales from the task text and builds the solving steps from exactly those numbers. If a number the
// question needs is not in the text, no steps are built (nothing is invented) and the AI takes over.
import type { ChartSpec, GuidedStep, Solution } from "../../data/types";
import { euro, euroTex, num, numTex } from "../../lib/format";
import { sFn, sNum } from "../builders";

const t = String.raw;

export interface BreakEvenGivens {
  kf?: number;
  kv?: number;
  p?: number;
  xmax?: number;
  sold?: number;
}

/** German number: "12.000", "50.000,00", "4 000", "2,5" → number */
export function parseGermanNumber(raw: string): number | null {
  let s = raw.trim().replace(/\s(?=\d{3}\b)/g, "");
  if (/,\d+$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

const NUM = String.raw`(\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:,\d+)?)`;
const GAP = String.raw`[^\d\n€]{0,40}?`;

function find(text: string, patterns: RegExp[]): number | undefined {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const v = parseGermanNumber(m[1]);
      if (v !== null && v > 0) return v;
    }
  }
  return undefined;
}

export function parseBreakEvenGivens(text: string): BreakEvenGivens {
  const s = text.replace(/ /g, " ");
  const euroAfter = String.raw`\s*(?:€|EUR|Euro)`;
  return {
    kf: find(s, [
      new RegExp(String.raw`(?:fixe?n?\s+(?:gesamt)?kosten|fixkosten|fixe\s+gesamtkosten|K_?f\b)${GAP}${NUM}${euroAfter}`, "i"),
    ]),
    kv: find(s, [
      new RegExp(String.raw`(?:variablen?\s+st(?:ü|ue)ckkosten|variablen?\s+kosten\s+(?:je|pro)\s+st(?:ü|ue)ck|k_?v\b)${GAP}${NUM}${euroAfter}`, "i"),
    ]),
    p: find(s, [
      new RegExp(String.raw`(?:verkaufspreis|st(?:ü|ue)ckpreis|preis\s+(?:je|pro)\s+st(?:ü|ue)ck|marktpreis|\bpreis\b|\bp\s*=)${GAP}${NUM}${euroAfter}`, "i"),
      new RegExp(String.raw`verkauf\w*\s+(?:\w+\s+){0,3}?(?:zu|für|je)\s+(?:je\s+)?${NUM}${euroAfter}`, "i"),
    ]),
    xmax: find(s, [
      new RegExp(String.raw`(?:kapazit(?:ä|ae)t(?:sgrenze)?|x_?max|maximalen?\s+ausbringungsmenge|maximal\s+herstellbare?\s+menge)${GAP}${NUM}\s*(?:st(?:ü|ue)ck|ME|einheiten)`, "i"),
    ]),
    sold: find(s, [
      new RegExp(String.raw`(?:absatz|abgesetzt|verkauft|produziert|ausbringungsmenge)${GAP}${NUM}\s*(?:st(?:ü|ue)ck|ME|einheiten|\p{L}+\s+pro)`, "iu"),
    ]),
  };
}

export interface OfflinePlan {
  steps: GuidedStep[];
  solution: Solution;
  chart: ChartSpec | null;
  givens: string[];
}

/**
 * Builds guided steps for what the question asks (cost/revenue/profit function, break-even, maximum profit,
 * utilisation) from the numbers in the text. Returns null if the question is not of this type or a needed
 * number is missing.
 */
export function offlineBreakEvenPlan(id: string, statement: string, context: string): OfflinePlan | null {
  const q = statement.toLowerCase();
  const g = parseBreakEvenGivens(`${context}\n${statement}`);
  const asksBE = /gewinnschwelle|break.?even|nutzschwelle|kosten\s+(?:zu\s+)?decken|ohne\s+verlust|kritische\s+menge/.test(q);
  const asksMax = /maxim\w*\s+(?:perioden|gesamt)?gewinn|gewinnmaximum/.test(q);
  const asksGrad = /besch(?:ä|ae)ftigungsgrad|auslastung/.test(q);
  const asksK = /kostenfunktion/.test(q);
  const asksE = /erl(?:ö|oe)sfunktion/.test(q);
  const asksG = /gewinnfunktion/.test(q);
  if (!(asksBE || asksMax || asksGrad || asksK || asksE || asksG)) return null;
  const { kf, kv, p, xmax, sold } = g;
  const needsCost = asksK || asksBE || asksG || asksMax;
  if (needsCost && (kf === undefined || kv === undefined)) return null;
  if ((asksE || asksBE || asksG || asksMax) && p === undefined) return null;
  if (asksMax && xmax === undefined) return null;
  if (asksGrad && (xmax === undefined || sold === undefined)) return null;

  const steps: GuidedStep[] = [];
  const learn: string[] = [];
  const short: string[] = [];
  const db = p !== undefined && kv !== undefined ? p - kv : 0;
  if ((asksBE || asksMax || asksG) && db <= 0) return null; // price does not even cover variable costs

  if (needsCost) {
    steps.push(
      sFn(id + "-k", "Stelle die Kostenfunktion $K(x)$ auf.", kv!, kf!, t`$K(x) = ${numTex(kv!)}x + ${numTex(kf!)}$`, [
        "Form: $K(x) = k_v \\cdot x + K_f$.",
        t`$k_v = ${numTex(kv!)}$ (variable Stückkosten), $K_f = ${numTex(kf!)}$ (Fixkosten).`,
      ]),
    );
    learn.push(t`**Kostenfunktion:** $K(x) = k_v \cdot x + K_f = ${numTex(kv!)}x + ${numTex(kf!)}$`);
    short.push(t`$K(x) = ${numTex(kv!)}x + ${numTex(kf!)}$`);
  }
  if (asksE || asksBE || asksG || asksMax) {
    steps.push(
      sFn(id + "-e", "Stelle die Erlösfunktion $E(x)$ auf.", p!, 0, t`$E(x) = ${numTex(p!)}x$`, ["Erlös = Preis · Menge.", t`Der Preis ist ${euro(p!)}.`]),
    );
    learn.push(t`**Erlösfunktion:** $E(x) = p \cdot x = ${numTex(p!)}x$`);
    short.push(t`$E(x) = ${numTex(p!)}x$`);
  }
  if (asksG || asksMax) {
    steps.push(
      sFn(id + "-g", "Stelle die Gewinnfunktion $G(x) = E(x) - K(x)$ auf.", db, -kf!, t`$G(x) = ${numTex(db)}x - ${numTex(kf!)}$`, [
        "Ziehe die Kostenfunktion von der Erlösfunktion ab.",
        t`$${numTex(p!)}x - ${numTex(kv!)}x = ${numTex(db)}x$ – und die Fixkosten werden abgezogen.`,
      ]),
    );
    learn.push(t`**Gewinnfunktion:** $G(x) = E(x) - K(x) = ${numTex(p!)}x - (${numTex(kv!)}x + ${numTex(kf!)}) = ${numTex(db)}x - ${numTex(kf!)}$`);
    short.push(t`$G(x) = ${numTex(db)}x - ${numTex(kf!)}$`);
  }
  if (asksBE) {
    const xgs = kf! / db;
    const whole = Number.isInteger(xgs);
    steps.push(
      sNum(
        id + "-x",
        "Setze $E(x) = K(x)$ und berechne die Gewinnschwellenmenge.",
        xgs,
        "Stück",
        t`$${numTex(p!)}x = ${numTex(kv!)}x + ${numTex(kf!)} \Rightarrow ${numTex(db)}x = ${numTex(kf!)} \Rightarrow x = ${numTex(xgs)}$` +
          (whole ? "" : ` – aufgerundet ${num(Math.ceil(xgs))} Stück, denn erst dann sind alle Kosten gedeckt.`),
        ["Bring alle x-Terme auf eine Seite.", t`$${numTex(p!)}x - ${numTex(kv!)}x = ${numTex(db)}x$`, t`$x = ${numTex(kf!)} : ${numTex(db)}$`],
        [
          { value: kf! / p!, feedback: "Du hast die Fixkosten nur durch den **Preis** geteilt. Jedes Stück deckt aber nur $p - k_v$." },
          { value: kf! / kv!, feedback: "Du hast durch die **variablen Stückkosten** geteilt. Richtig ist: durch $p - k_v$." },
          { value: kf! / (p! + kv!), feedback: "Du hast $p + k_v$ gerechnet. Richtig ist die **Differenz** $p - k_v$." },
        ],
        whole ? 0 : 1,
      ),
    );
    learn.push(
      t`**Gewinnschwelle:** $E(x) = K(x)$
$$\begin{aligned} ${numTex(p!)}x &= ${numTex(kv!)}x + ${numTex(kf!)} \\ ${numTex(db)}x &= ${numTex(kf!)} \\ x_{GS} &= ${numTex(xgs)} \end{aligned}$$
Jedes Stück deckt ${euro(db)} der Fixkosten (Deckungsbeitrag $p - k_v$).` + (whole ? "" : ` Aufgerundet: ab ${num(Math.ceil(xgs))} Stück sind alle Kosten gedeckt.`),
    );
    short.push(t`$E(x) = K(x) \Rightarrow ${numTex(db)}x = ${numTex(kf!)} \Rightarrow x_{GS} = ${numTex(xgs)}$ Stück`);
  }
  if (asksMax) {
    const gmax = db * xmax! - kf!;
    steps.push(
      sNum(
        id + "-m",
        "Wie hoch ist der maximale Gewinn?",
        gmax,
        "€",
        t`$G(${numTex(xmax!)}) = ${numTex(db)} \cdot ${numTex(xmax!)} - ${numTex(kf!)} = ${euroTex(gmax)}$`,
        ["Bei linearem Verlauf liegt das Gewinnmaximum an der Kapazitätsgrenze.", t`Setze $x = ${numTex(xmax!)}$ in $G(x)$ ein.`],
        [{ value: db * xmax!, feedback: "Du hast die **Fixkosten** nicht abgezogen." }],
      ),
    );
    learn.push(t`**Maximaler Gewinn:** an der Kapazitätsgrenze, weil jedes weitere Stück ${euro(db)} mehr einbringt: $G(${numTex(xmax!)}) = ${numTex(db)} \cdot ${numTex(xmax!)} - ${numTex(kf!)} = ${euroTex(gmax)}$`);
    short.push(t`$G_{max} = G(${numTex(xmax!)}) = ${euroTex(gmax)}$`);
  }
  if (asksGrad) {
    const grad = (sold! / xmax!) * 100;
    steps.push(
      sNum(
        id + "-b",
        "Berechne den Beschäftigungsgrad in Prozent.",
        grad,
        "%",
        t`$\frac{${numTex(sold!)}}{${numTex(xmax!)}} \cdot 100 = ${numTex(grad, 2)}\ \%$`,
        ["Beschäftigungsgrad = tatsächliche Menge : Kapazität · 100.", t`$${numTex(sold!)} : ${numTex(xmax!)}$`],
        [{ value: sold! / xmax!, feedback: "Fast! Du musst noch **mal 100** rechnen, um Prozent zu bekommen." }],
        0.1,
      ),
    );
    learn.push(t`**Beschäftigungsgrad:** $\frac{\text{Ist-Menge}}{\text{Kapazität}} \cdot 100 = \frac{${numTex(sold!)}}{${numTex(xmax!)}} \cdot 100 = ${numTex(grad, 2)}\ \%$`);
    short.push(t`Beschäftigungsgrad $= ${numTex(grad, 2)}\ \%$`);
  }

  const givens = [
    kf !== undefined ? `Fixkosten $K_f$ = ${euro(kf)}` : "",
    kv !== undefined ? `variable Stückkosten $k_v$ = ${euro(kv)}` : "",
    p !== undefined ? `Preis $p$ = ${euro(p)}` : "",
    xmax !== undefined ? `Kapazität = ${num(xmax)} Stück` : "",
    sold !== undefined && asksGrad ? `Ist-Menge = ${num(sold)} Stück` : "",
  ].filter(Boolean);

  const chartX = xmax ?? (db > 0 && kf ? Math.ceil((2 * kf) / db / 100) * 100 : undefined);
  const chart: ChartSpec | null =
    kf !== undefined && kv !== undefined && p !== undefined && db > 0 ? { kind: "break-even", p, kv, kf, xmax: chartX, xUnit: "Stück" } : null;

  return {
    steps,
    solution: {
      learning: `**Gegeben:** ${givens.join(", ")}\n\n` + learn.map((l, i) => `**${i + 1}. ${l.slice(2)}`).join("\n\n"),
      short: short.join("\n\n"),
    },
    chart,
    givens,
  };
}
