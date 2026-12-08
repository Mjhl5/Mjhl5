// Number generators for worked examples (Step 2) and practice tasks (Üben / Wiederholen).
// All results are computed exactly – no AI involved.
import type { PracticeItem, WorkedExample } from "../../data/types";
import { euro, euroTex, num, numTex } from "../../lib/format";
import { pick, rng, sChoice, sFn, sNum, sText } from "../builders";

const t = String.raw;

const COMPANIES = [
  { name: "Velo GmbH", product: "Fahrradhelme" },
  { name: "Bohne & Co. KG", product: "Kaffeemühlen" },
  { name: "PrintPro OHG", product: "bedruckte Tassen" },
  { name: "SolarTec GmbH", product: "Solar-Ladegeräte" },
  { name: "Holzspiel KG", product: "Holzspielzeug-Sets" },
  { name: "Saar-Textil AG", product: "Sporthosen" },
  { name: "Klangwerk GmbH", product: "Bluetooth-Lautsprecher" },
  { name: "GreenBottle GmbH", product: "Trinkflaschen" },
  { name: "Brettwerk KG", product: "Skateboards" },
  { name: "LumiTec AG", product: "LED-Schreibtischlampen" },
] as const;

export interface BEScenario {
  company: string;
  product: string;
  kf: number;
  kv: number;
  p: number;
  xmax: number;
  sold: number;
}

/** Break-even scenario with "nice" numbers: integer break-even quantity below capacity. */
export function beScenario(seed: number): BEScenario {
  const r = rng(seed * 7919 + 17);
  const c = pick(r, COMPANIES);
  const db = pick(r, [4, 5, 6, 8, 10, 12, 15, 20, 25]);
  const xgs = pick(r, [300, 400, 500, 600, 750, 800, 1000, 1200, 1500, 2000, 2500, 3000]);
  const kv = pick(r, [3, 5, 8, 12, 15, 18, 20, 24, 30, 35, 40, 45]);
  const kf = db * xgs;
  const xmax = Math.round((xgs * (1.4 + r() * 0.8)) / 100) * 100;
  const sold = Math.round((xgs * 0.9 + r() * (xmax - xgs * 0.9)) / 50) * 50;
  return { company: c.name, product: c.product, kf, kv, p: kv + db, xmax, sold: Math.min(sold, xmax) };
}

/** The example from the script (5.5.5.4) – familiar from class. */
export const SCRIPT_SCENARIO: BEScenario = {
  company: "Beispielbetrieb aus dem Skript",
  product: "Stück",
  kf: 2000,
  kv: 5,
  p: 10,
  xmax: 800,
  sold: 600,
};

// ---------------------------------------------------------------- worked examples

export function exampleGewinnschwelle(seed: number): WorkedExample {
  const s = seed === 0 ? SCRIPT_SCENARIO : beScenario(seed);
  const db = s.p - s.kv;
  const xgs = s.kf / db;
  const fromScript = seed === 0;
  return {
    title: fromScript ? "Beispiel aus deinem Skript (5.5.5)" : `Beispiel: ${s.company}`,
    statement: fromScript
      ? t`Für einen Betrieb gelten: Kapazitätsgrenze $x_{max} = ${numTex(s.xmax)}$ ME, Verkaufspreis $p = ${euroTex(s.p)}$/ME, Fixkosten $K_f = ${euroTex(s.kf)}$, variable Stückkosten $${euroTex(s.kv)}$/ME. Berechne die Gewinnschwelle und den maximalen Gewinn.`
      : t`Die ${s.company} stellt ${s.product} her. Fixkosten pro Periode: ${euro(s.kf)}, variable Stückkosten: ${euro(s.kv)}, Verkaufspreis: ${euro(s.p)} pro Stück, Kapazität: ${num(s.xmax)} Stück. Wie viele Stück muss sie verkaufen, um alle Kosten zu decken? Wie hoch ist der maximale Gewinn?`,
    givens: [t`$K_f = ${euroTex(s.kf)}$`, t`$k_v = ${euroTex(s.kv)}$`, t`$p = ${euroTex(s.p)}$`, t`$x_{max} = ${numTex(s.xmax)}$ Stück`],
    steps: [
      {
        title: "Kostenfunktion aufstellen",
        explanation: "Die Kosten bestehen aus Fixkosten und variablen Kosten pro Stück.",
        calculation: t`$$K(x) = k_v \cdot x + K_f = ${numTex(s.kv)}x + ${numTex(s.kf)}$$`,
        why: "Die Zahl vor dem x sind die Kosten pro Stück, die Zahl ohne x die Fixkosten.",
      },
      {
        title: "Erlösfunktion aufstellen",
        explanation: "Erlös = Preis · Menge.",
        calculation: t`$$E(x) = p \cdot x = ${numTex(s.p)}x$$`,
        why: "Bei 0 verkauften Stück gibt es keinen Erlös – deshalb kein fester Betrag.",
      },
      {
        title: "Gleichsetzen und nach x auflösen",
        explanation: "An der Gewinnschwelle sind Erlös und Kosten gleich groß.",
        calculation: t`$$\begin{aligned} E(x) &= K(x) \\ ${numTex(s.p)}x &= ${numTex(s.kv)}x + ${numTex(s.kf)} \quad |-${numTex(s.kv)}x \\ ${numTex(db)}x &= ${numTex(s.kf)} \quad |:${numTex(db)} \\ x &= ${numTex(xgs)} \end{aligned}$$`,
        why: t`Jedes Stück deckt $p - k_v = ${numTex(db)}$ € der Fixkosten. Man braucht also $${numTex(s.kf)} : ${numTex(db)}$ Stück, bis alle Fixkosten gedeckt sind.`,
      },
      {
        title: "Probe",
        explanation: "Setze die Menge in beide Funktionen ein – es muss dasselbe herauskommen.",
        calculation: t`$$E(${numTex(xgs)}) = ${numTex(s.p)} \cdot ${numTex(xgs)} = ${numTex(s.p * xgs)}\qquad K(${numTex(xgs)}) = ${numTex(s.kv)} \cdot ${numTex(xgs)} + ${numTex(s.kf)} = ${numTex(s.kv * xgs + s.kf)}$$`,
        why: "Die Probe zeigt, dass du dich nicht verrechnet hast.",
      },
      {
        title: "Maximaler Gewinn an der Kapazitätsgrenze",
        explanation: "Bei linearem Verlauf ist der Gewinn an der Kapazitätsgrenze am größten.",
        calculation: t`$$\begin{aligned} G(x) &= E(x) - K(x) = ${numTex(db)}x - ${numTex(s.kf)} \\ G(${numTex(s.xmax)}) &= ${numTex(db)} \cdot ${numTex(s.xmax)} - ${numTex(s.kf)} = ${numTex(db * s.xmax - s.kf)} \end{aligned}$$`,
        why: "Jedes weitere Stück bringt zusätzlich p − kᵥ ein – also wächst der Gewinn bis zur letzten möglichen Einheit.",
      },
    ],
    result: t`Die **Gewinnschwelle** liegt bei **${num(xgs)} Stück** (Erlös = Kosten = ${euro(s.p * xgs)}). Der **maximale Gewinn** beträgt **${euro(db * s.xmax - s.kf)}** bei ${num(s.xmax)} Stück.`,
    takeaway: t`Merke: $x_{GS} = \dfrac{K_f}{p - k_v}$ – Fixkosten geteilt durch den Betrag, den jedes Stück „übrig lässt“.`,
  };
}

export function exampleKostenfunktion(seed: number): WorkedExample {
  const r = rng(seed * 31 + 5);
  const x1 = pick(r, [800, 1000, 1200, 1400, 1500]);
  const x2 = x1 + pick(r, [400, 500, 600, 800]);
  const kv = pick(r, [12, 15, 18, 25, 35, 40]);
  const kf = pick(r, [8000, 12000, 15000, 20000, 24000]);
  const K1 = kv * x1 + kf;
  const K2 = kv * x2 + kf;
  return {
    title: "Beispiel: Kostenfunktion aus zwei Werten bestimmen",
    statement: t`Ein Betrieb hatte bei ${num(x1)} Stück Gesamtkosten von ${euro(K1)} und bei ${num(x2)} Stück Gesamtkosten von ${euro(K2)}. Stelle die Kostenfunktion auf.`,
    givens: [t`$K(${numTex(x1)}) = ${euroTex(K1)}$`, t`$K(${numTex(x2)}) = ${euroTex(K2)}$`],
    steps: [
      {
        title: "Variable Stückkosten berechnen",
        explanation: "Der Kostenunterschied entsteht nur durch die zusätzlichen Stücke.",
        calculation: t`$$k_v = \dfrac{\Delta K}{\Delta x} = \dfrac{${numTex(K2)} - ${numTex(K1)}}{${numTex(x2)} - ${numTex(x1)}} = \dfrac{${numTex(K2 - K1)}}{${numTex(x2 - x1)}} = ${numTex(kv)}$$`,
        why: "Fixkosten sind in beiden Werten gleich enthalten – im Unterschied fallen sie weg.",
      },
      {
        title: "Fixkosten berechnen",
        explanation: "Von den Gesamtkosten die variablen Kosten abziehen.",
        calculation: t`$$K_f = K(${numTex(x1)}) - k_v \cdot ${numTex(x1)} = ${numTex(K1)} - ${numTex(kv)} \cdot ${numTex(x1)} = ${numTex(kf)}$$`,
        why: "Was nicht variabel ist, ist fix.",
      },
      {
        title: "Kostenfunktion aufschreiben",
        explanation: "Werte einsetzen.",
        calculation: t`$$K(x) = ${numTex(kv)}x + ${numTex(kf)}$$`,
        why: "Form: K(x) = kᵥ · x + K_f.",
      },
    ],
    result: t`$K(x) = ${numTex(kv)}x + ${numTex(kf)}$`,
    takeaway: "Die Differenz der Kosten geteilt durch die Differenz der Mengen ergibt die variablen Stückkosten.",
  };
}

export function exampleErloes(seed: number): WorkedExample {
  const r = rng(seed * 13 + 3);
  const c = pick(r, COMPANIES);
  const p = pick(r, [8, 12, 15, 24, 35, 49, 60]);
  const x = pick(r, [150, 240, 500, 750, 1200]);
  return {
    title: `Beispiel: Erlös der ${c.name}`,
    statement: t`Die ${c.name} verkauft ${c.product} zu einem einheitlichen Preis von ${euro(p)}. Stelle die Erlösfunktion auf und berechne den Erlös bei ${num(x)} Stück.`,
    givens: [t`$p = ${euroTex(p)}$`, t`$x = ${numTex(x)}$`],
    steps: [
      {
        title: "Erlösfunktion aufstellen",
        explanation: "Erlös = Preis · Menge.",
        calculation: t`$$E(x) = ${numTex(p)}x$$`,
        why: "Jedes Stück bringt den Preis p ein.",
      },
      {
        title: "Menge einsetzen",
        explanation: "x durch die Menge ersetzen.",
        calculation: t`$$E(${numTex(x)}) = ${numTex(p)} \cdot ${numTex(x)} = ${numTex(p * x)}$$`,
        why: "So erhält man den Gesamterlös.",
      },
    ],
    result: t`$E(x) = ${numTex(p)}x$; bei ${num(x)} Stück beträgt der Erlös **${euro(p * x)}**.`,
    takeaway: "Die Erlösgerade beginnt im Nullpunkt und steigt mit dem Preis als Steigung.",
  };
}

export function exampleGewinnfunktion(seed: number): WorkedExample {
  const s = beScenario(seed + 101);
  const db = s.p - s.kv;
  const xLow = Math.round((s.kf / db) * 0.5 / 10) * 10 || 10;
  return {
    title: `Beispiel: Gewinnfunktion der ${s.company}`,
    statement: t`Fixkosten ${euro(s.kf)}, variable Stückkosten ${euro(s.kv)}, Preis ${euro(s.p)}. Stelle die Gewinnfunktion auf und berechne den Gewinn bei ${num(xLow)} und bei ${num(s.xmax)} Stück.`,
    givens: [t`$K_f = ${euroTex(s.kf)}$`, t`$k_v = ${euroTex(s.kv)}$`, t`$p = ${euroTex(s.p)}$`],
    steps: [
      {
        title: "E(x) und K(x) aufstellen",
        explanation: "Beide Funktionen werden für G(x) gebraucht.",
        calculation: t`$$E(x) = ${numTex(s.p)}x \qquad K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$$`,
        why: "Gewinn = Erlös − Kosten.",
      },
      {
        title: "Einsetzen – mit Klammer!",
        explanation: "Das Minus gilt für die gesamten Kosten.",
        calculation: t`$$\begin{aligned} G(x) &= ${numTex(s.p)}x - (${numTex(s.kv)}x + ${numTex(s.kf)}) \\ &= ${numTex(s.p)}x - ${numTex(s.kv)}x - ${numTex(s.kf)} \\ &= ${numTex(db)}x - ${numTex(s.kf)} \end{aligned}$$`,
        why: "Minus vor der Klammer dreht alle Vorzeichen in der Klammer um.",
      },
      {
        title: "Gewinn bei zwei Mengen",
        explanation: "Mengen einsetzen.",
        calculation: t`$$G(${numTex(xLow)}) = ${numTex(db)} \cdot ${numTex(xLow)} - ${numTex(s.kf)} = ${numTex(db * xLow - s.kf)} \qquad G(${numTex(s.xmax)}) = ${numTex(db * s.xmax - s.kf)}$$`,
        why: "Ein negativer Wert bedeutet Verlust.",
      },
    ],
    result: t`$G(x) = ${numTex(db)}x - ${numTex(s.kf)}$. Bei ${num(xLow)} Stück: **${euro(db * xLow - s.kf)}** (Verlust), bei ${num(s.xmax)} Stück: **${euro(db * s.xmax - s.kf)}** Gewinn.`,
    takeaway: "Die Gewinngerade startet bei −K_f und schneidet die x-Achse genau an der Gewinnschwelle.",
  };
}

export function exampleBeschaeftigung(seed: number): WorkedExample {
  const r = rng(seed * 17 + 11);
  const cap = pick(r, [2000, 2500, 4000, 5000, 8000, 12000]);
  const grade = pick(r, [60, 72.5, 75, 80, 85, 90, 95]);
  const ist = (cap * grade) / 100;
  return {
    title: "Beispiel: Beschäftigungsgrad",
    statement: t`Eine Maschine kann ${num(cap)} Stück pro Monat herstellen. Im März wurden ${num(ist)} Stück produziert. Berechne den Beschäftigungsgrad.`,
    givens: [t`Maximalkapazität: ${num(cap)} Stück`, t`genutzte Kapazität: ${num(ist)} Stück`],
    steps: [
      {
        title: "Formel aufschreiben",
        explanation: "Genutzte Kapazität im Verhältnis zur Maximalkapazität.",
        calculation: t`$$\text{BG} = \dfrac{\text{genutzte Kapazität} \cdot 100}{\text{Maximalkapazität}}$$`,
        why: "Der Beschäftigungsgrad zeigt die Auslastung in Prozent.",
      },
      {
        title: "Einsetzen und rechnen",
        explanation: "Werte einsetzen.",
        calculation: t`$$\text{BG} = \dfrac{${numTex(ist)} \cdot 100}{${numTex(cap)}} = ${numTex(grade)}\ \%$$`,
        why: "Unter 100 % bedeutet: Die Kapazität wird nicht voll genutzt.",
      },
    ],
    result: t`Der Beschäftigungsgrad beträgt **${num(grade)} %**.`,
    takeaway: "Ist durch Möglich mal 100 – nicht umgekehrt!",
  };
}

export function exampleVerschiebung(seed: number): WorkedExample {
  const s = beScenario(seed + 303);
  const db = s.p - s.kv;
  const dK = pick(rng(seed + 9), [500, 1000, 2000, 2500]) * (db >= 10 ? 2 : 1);
  const xOld = s.kf / db;
  const xNew = (s.kf + dK) / db;
  return {
    title: "Beispiel: Die Miete steigt",
    statement: t`Bisher gilt $K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$ und $E(x) = ${numTex(s.p)}x$. Die Miete steigt um ${euro(dK)}. Wie verändert sich die Gewinnschwelle?`,
    givens: [t`$K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$`, t`$E(x) = ${numTex(s.p)}x$`, t`Mieterhöhung: ${euro(dK)}`],
    steps: [
      {
        title: "Welche Kosten ändern sich?",
        explanation: "Miete ist unabhängig von der Menge → Fixkosten.",
        calculation: t`$$K_{neu}(x) = ${numTex(s.kv)}x + ${numTex(s.kf + dK)}$$`,
        why: "Die Kostengerade verschiebt sich parallel nach oben – die Steigung bleibt gleich.",
      },
      {
        title: "Alte und neue Gewinnschwelle",
        explanation: "Formel x = K_f / (p − kᵥ).",
        calculation: t`$$x_{alt} = \dfrac{${numTex(s.kf)}}{${numTex(db)}} = ${numTex(xOld)} \qquad x_{neu} = \dfrac{${numTex(s.kf + dK)}}{${numTex(db)}} = ${numTex(xNew, 2)}$$`,
        why: "Höhere Fixkosten müssen durch mehr verkaufte Stücke gedeckt werden.",
      },
    ],
    result: t`Die Gewinnschwelle steigt von **${num(xOld)}** auf **${num(xNew, 2)} Stück** – sie wandert nach rechts.`,
    takeaway: "Fixkosten ↑ → Parallelverschiebung von K(x) nach oben → Gewinnschwelle nach rechts.",
  };
}

export function exampleAnpassung(seed: number): WorkedExample {
  const r = rng(seed * 19 + 2);
  const n = pick(r, [2, 3, 4, 5]);
  const T = 8;
  const lam = pick(r, [2, 3, 4, 5, 6]);
  const x = lam * n * T;
  const factor = pick(r, [1.25, 1.5]);
  const target = x * factor;
  return {
    title: "Beispiel: Pizzeria passt sich an",
    statement: t`In einer Pizzeria backen ${n} Köche je ${lam} Pizzen pro Stunde, ${T} Stunden am Tag. Wegen eines Lieferdienst-Vertrags sollen ${num(target)} statt ${num(x)} Pizzen pro Tag gebacken werden. Zeige alle drei Anpassungsmöglichkeiten.`,
    givens: [t`$\lambda = ${numTex(lam)}$ Pizzen/Std.`, t`$n = ${n}$ Köche`, t`$T = ${T}$ Std.`, t`Ziel: $x = ${numTex(target)}$`],
    steps: [
      {
        title: "Ausgangslage mit x = λ · n · T",
        explanation: "Prüfen, ob die Zahlen stimmen.",
        calculation: t`$$x = ${lam} \cdot ${n} \cdot ${T} = ${numTex(x)}$$`,
        why: "Die Formel verbindet Tempo, Anzahl und Zeit.",
      },
      {
        title: "Intensitätsmäßig: schneller backen",
        explanation: "n und T bleiben gleich, λ wird gesucht.",
        calculation: t`$$\lambda = \dfrac{${numTex(target)}}{${n} \cdot ${T}} = ${numTex(target / (n * T))}\ \text{Pizzen/Std.}$$`,
        why: "Nur das Tempo ändert sich.",
      },
      {
        title: "Quantitativ: mehr Köche",
        explanation: "λ und T bleiben gleich, n wird gesucht.",
        calculation: t`$$n = \dfrac{${numTex(target)}}{${lam} \cdot ${T}} = ${numTex(target / (lam * T))}\ \text{Köche}$$`,
        why: "Nur die Anzahl der Produktionsfaktoren ändert sich.",
      },
      {
        title: "Zeitlich: länger arbeiten",
        explanation: "λ und n bleiben gleich, T wird gesucht.",
        calculation: t`$$T = \dfrac{${numTex(target)}}{${lam} \cdot ${n}} = ${numTex(target / (lam * n))}\ \text{Std.}$$`,
        why: "Nur die Arbeitszeit ändert sich (Überstunden → Zuschläge!).",
      },
    ],
    result: t`Mehr Tempo (**${num(target / (n * T))}** Pizzen/Std.), mehr Köche (**${num(target / (lam * T))}**) oder längere Arbeitszeit (**${num(target / (lam * n))} Std.**).`,
    takeaway: "Immer nur EINE Größe verändern – die anderen beiden bleiben konstant.",
  };
}

export function exampleZeitlicheKosten(seed: number): WorkedExample {
  const r = rng(seed * 23 + 7);
  const kf = pick(r, [5000, 8000, 12000, 15000]);
  const kv = pick(r, [8, 10, 20, 25, 40]);
  const xn = pick(r, [2000, 3000, 4000, 5000]);
  const xz = pick(r, [400, 500, 800, 1000]);
  const z = pick(r, [10, 20, 25, 50]);
  const kvn = kv * (1 + z / 100);
  const total = kf + kv * xn + kvn * xz;
  return {
    title: "Beispiel: Überstunden für einen Zusatzauftrag",
    statement: t`Ein Betrieb hat Fixkosten von ${euro(kf)} und variable Stückkosten von ${euro(kv)}. In der normalen Arbeitszeit schafft er ${num(xn)} Stück. Für einen Zusatzauftrag über ${num(xz)} Stück werden Überstunden mit ${z} % Zuschlag auf die variablen Stückkosten nötig. Berechne die Gesamtkosten.`,
    givens: [t`$K_f = ${euroTex(kf)}$`, t`$k_{v,alt} = ${euroTex(kv)}$`, t`$x_{alt} = ${numTex(xn)}$`, t`$x_{zusatz} = ${numTex(xz)}$`, t`Zuschlag: ${z} %`],
    steps: [
      {
        title: "Neue variable Stückkosten",
        explanation: "Zuschlag in Prozent auf die alten variablen Stückkosten.",
        calculation: t`$$k_{v,neu} = ${numTex(kv)} \cdot ${numTex(1 + z / 100)} = ${numTex(kvn)}$$`,
        why: t`+${z} % heißt: mal ${num(1 + z / 100)}.`,
      },
      {
        title: "Gesamtkosten",
        explanation: "Normalmenge zu alten, Zusatzmenge zu neuen Stückkosten.",
        calculation: t`$$\begin{aligned} K &= K_f + k_{v,alt} \cdot x_{alt} + k_{v,neu} \cdot x_{zusatz} \\ &= ${numTex(kf)} + ${numTex(kv)} \cdot ${numTex(xn)} + ${numTex(kvn)} \cdot ${numTex(xz)} \\ &= ${numTex(total)} \end{aligned}$$`,
        why: "Der Zuschlag gilt nur für die Stücke, die in Überstunden entstehen.",
      },
    ],
    result: t`Die Gesamtkosten betragen **${euro(total)}**.`,
    takeaway: "Geknickte Kostenkurve: ab der Normalmenge wird die Kostengerade steiler.",
  };
}

// ---------------------------------------------------------------- practice tasks

let practiceCounter = 0;
function pid(topic: string, seed: number) {
  practiceCounter++;
  return `p-${topic}-${seed}-${practiceCounter}`;
}

export function practiceGewinnschwelle(seed: number): PracticeItem {
  const s = beScenario(seed + 1000);
  const db = s.p - s.kv;
  const xgs = s.kf / db;
  const id = pid("gewinnschwelle", seed);
  return {
    id,
    topicId: "gewinnschwelle",
    topicName: "Gewinnschwelle (Break-Even-Point)",
    area: "klr",
    title: `Gewinnschwelle der ${s.company}`,
    statement: t`Die ${s.company} produziert ${s.product}. Fixe Kosten je Periode: **${euro(s.kf)}**, variable Stückkosten: **${euro(s.kv)}**, Verkaufspreis: **${euro(s.p)}**, Kapazität: **${num(s.xmax)} Stück**.
Berechne die Gewinnschwelle.`,
    steps: [
      sFn(id + "-k", "Stelle die Kostenfunktion $K(x)$ auf.", s.kv, s.kf, t`$K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$`, [
        "Form: $K(x) = k_v \\cdot x + K_f$.",
        t`$k_v = ${numTex(s.kv)}$, $K_f = ${numTex(s.kf)}$.`,
      ]),
      sFn(id + "-e", "Stelle die Erlösfunktion $E(x)$ auf.", s.p, 0, t`$E(x) = ${numTex(s.p)}x$`, [
        "Erlös = Preis · Menge.",
        t`Der Preis ist ${euro(s.p)}.`,
      ]),
      sNum(
        id + "-x",
        "Setze $E(x) = K(x)$ und berechne die Gewinnschwellenmenge.",
        xgs,
        "Stück",
        t`$${numTex(s.p)}x = ${numTex(s.kv)}x + ${numTex(s.kf)} \Rightarrow ${numTex(db)}x = ${numTex(s.kf)} \Rightarrow x = ${numTex(xgs)}$`,
        [
          "Bring alle x-Terme auf die linke Seite.",
          t`$${numTex(s.p)}x - ${numTex(s.kv)}x = ${numTex(db)}x$`,
          t`$x = ${numTex(s.kf)} : ${numTex(db)}$`,
        ],
        [
          { value: s.kf / s.p, feedback: "Du hast die Fixkosten nur durch den **Preis** geteilt. Jedes Stück deckt aber nur $p - k_v$, weil ein Teil für die variablen Kosten draufgeht." },
          { value: s.kf / s.kv, feedback: "Du hast durch die **variablen Stückkosten** geteilt. Richtig ist: durch $p - k_v$." },
          { value: s.kf / (s.p + s.kv), feedback: "Du hast $p + k_v$ gerechnet. Richtig ist die **Differenz** $p - k_v$." },
        ],
      ),
      sNum(id + "-g", "Wie hoch ist der maximale Gewinn (an der Kapazitätsgrenze)?", db * s.xmax - s.kf, "€", t`$G(${numTex(s.xmax)}) = ${numTex(db)} \cdot ${numTex(s.xmax)} - ${numTex(s.kf)} = ${euroTex(db * s.xmax - s.kf)}$`, [
        "Das Gewinnmaximum liegt bei linearem Verlauf an der Kapazitätsgrenze.",
        t`$G(x) = ${numTex(db)}x - ${numTex(s.kf)}$`,
      ], [{ value: db * s.xmax, feedback: "Du hast die **Fixkosten** nicht abgezogen." }]),
    ],
    solution: {
      learning: t`**1. Kostenfunktion:** $K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$

**2. Erlösfunktion:** $E(x) = ${numTex(s.p)}x$

**3. Gewinnschwelle:** $E(x) = K(x)$
$$\begin{aligned} ${numTex(s.p)}x &= ${numTex(s.kv)}x + ${numTex(s.kf)} \\ ${numTex(db)}x &= ${numTex(s.kf)} \\ x_{GS} &= ${numTex(xgs)} \end{aligned}$$
Jedes Stück deckt ${euro(db)} der Fixkosten. Ab ${num(xgs)} Stück sind alle Kosten gedeckt.

**4. Maximaler Gewinn:** an der Kapazitätsgrenze, weil jedes weitere Stück zusätzlich ${euro(db)} einbringt:
$G(${numTex(s.xmax)}) = ${numTex(db)} \cdot ${numTex(s.xmax)} - ${numTex(s.kf)} = ${euroTex(db * s.xmax - s.kf)}$`,
      short: t`$K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$; $E(x) = ${numTex(s.p)}x$
$E(x) = K(x) \Rightarrow ${numTex(db)}x = ${numTex(s.kf)} \Rightarrow x_{GS} = ${numTex(xgs)}$ Stück
$G_{max} = G(${numTex(s.xmax)}) = ${euroTex(db * s.xmax - s.kf)}$`,
    },
    chart: { kind: "break-even", p: s.p, kv: s.kv, kf: s.kf, xmax: s.xmax, xUnit: "Stück" },
  };
}

export function practiceKostenfunktion(seed: number): PracticeItem {
  const r = rng(seed * 41 + 2000);
  const x1 = pick(r, [600, 800, 1000, 1200, 1400]);
  const x2 = x1 + pick(r, [200, 400, 500, 600]);
  const kv = pick(r, [12, 15, 18, 22, 25, 35, 40]);
  const kf = pick(r, [6000, 9000, 12000, 18000, 20000, 25000]);
  const K1 = kv * x1 + kf;
  const K2 = kv * x2 + kf;
  const xq = x2 + 200;
  const id = pid("kostenfunktion", seed);
  return {
    id,
    topicId: "kostenfunktion",
    topicName: "Lineare Kostenfunktion",
    area: "klr",
    title: "Kostenfunktion bestimmen (Kostenauflösung)",
    statement: t`Ein Betrieb hatte folgende (lineare) Gesamtkosten:
- **${euro(K1)}** bei **${num(x1)} Stück**
- **${euro(K2)}** bei **${num(x2)} Stück**

Bestimme die Kostenfunktion und die Gesamtkosten bei ${num(xq)} Stück.`,
    steps: [
      sNum(id + "-kv", "Berechne die variablen Stückkosten $k_v$.", kv, "€", t`$k_v = \dfrac{${numTex(K2)} - ${numTex(K1)}}{${numTex(x2)} - ${numTex(x1)}} = ${numTex(kv)}$`, [
        "Der Kostenunterschied entsteht nur durch die zusätzlichen Stücke.",
        "$k_v = \\dfrac{K_2 - K_1}{x_2 - x_1}$",
        t`$\dfrac{${numTex(K2 - K1)}}{${numTex(x2 - x1)}}$`,
      ], [{ value: K1 / x1, feedback: "Das sind die **gesamten Stückkosten** $K/x$ (inkl. Fixkostenanteil). Gesucht ist nur der variable Teil: Kostendifferenz durch Mengendifferenz." }]),
      sNum(id + "-kf", "Berechne die Fixkosten $K_f$.", kf, "€", t`$K_f = ${numTex(K1)} - ${numTex(kv)} \cdot ${numTex(x1)} = ${numTex(kf)}$`, [
        "Fixkosten = Gesamtkosten − variable Kosten.",
        t`$K_f = ${numTex(K1)} - k_v \cdot ${numTex(x1)}$`,
      ]),
      sFn(id + "-fn", "Schreibe die Kostenfunktion auf.", kv, kf, t`$K(x) = ${numTex(kv)}x + ${numTex(kf)}$`, ["$K(x) = k_v \\cdot x + K_f$"]),
      sNum(id + "-kx", t`Berechne $K(${numTex(xq)})$.`, kv * xq + kf, "€", t`$K(${numTex(xq)}) = ${numTex(kv)} \cdot ${numTex(xq)} + ${numTex(kf)} = ${numTex(kv * xq + kf)}$`, [
        t`Setze ${num(xq)} für x ein.`,
      ]),
    ],
    solution: {
      learning: t`**Variable Stückkosten:** $k_v = \dfrac{\Delta K}{\Delta x} = \dfrac{${numTex(K2)} - ${numTex(K1)}}{${numTex(x2)} - ${numTex(x1)}} = \dfrac{${numTex(K2 - K1)}}{${numTex(x2 - x1)}} = ${euroTex(kv)}$
(Die Fixkosten sind in beiden Werten gleich – im Unterschied fallen sie weg.)

**Fixkosten:** $K_f = ${numTex(K1)} - ${numTex(kv)} \cdot ${numTex(x1)} = ${euroTex(kf)}$

**Kostenfunktion:** $K(x) = ${numTex(kv)}x + ${numTex(kf)}$

**Kosten bei ${num(xq)} Stück:** $K(${numTex(xq)}) = ${euroTex(kv * xq + kf)}$`,
      short: t`$k_v = ${euroTex(kv)}$; $K_f = ${euroTex(kf)}$; $K(x) = ${numTex(kv)}x + ${numTex(kf)}$; $K(${numTex(xq)}) = ${euroTex(kv * xq + kf)}$`,
    },
    chart: null,
  };
}

export function practiceErloes(seed: number): PracticeItem {
  const r = rng(seed * 43 + 3000);
  const c = pick(r, COMPANIES);
  const p = pick(r, [9, 14, 18, 24, 29, 45, 60]);
  const x = pick(r, [120, 250, 400, 750, 1500]);
  const E2 = p * pick(r, [300, 600, 900]);
  const id = pid("erloesfunktion", seed);
  return {
    id,
    topicId: "erloesfunktion",
    topicName: "Erlösfunktion",
    area: "klr",
    title: `Erlöse der ${c.name}`,
    statement: t`Die ${c.name} verkauft ${c.product} zu einem einheitlichen Preis von **${euro(p)}** pro Stück.
a) Stelle die Erlösfunktion auf. b) Berechne den Erlös bei ${num(x)} Stück. c) Wie viele Stück wurden verkauft, wenn der Erlös ${euro(E2)} beträgt?`,
    steps: [
      sFn(id + "-e", "a) Stelle die Erlösfunktion auf.", p, 0, t`$E(x) = ${numTex(p)}x$`, ["Erlös = Preis · Menge – ohne festen Betrag."]),
      sNum(id + "-ex", t`b) Berechne $E(${numTex(x)})$.`, p * x, "€", t`$E(${numTex(x)}) = ${numTex(p)} \cdot ${numTex(x)} = ${numTex(p * x)}$`, [t`$${numTex(p)} \cdot ${numTex(x)}$`]),
      sNum(id + "-x", t`c) Wie viele Stück ergeben einen Erlös von ${euro(E2)}?`, E2 / p, "Stück", t`$x = ${numTex(E2)} : ${numTex(p)} = ${numTex(E2 / p)}$`, [
        "Stelle $E(x) = p \\cdot x$ nach x um.",
        "$x = E : p$",
      ]),
    ],
    solution: {
      learning: t`a) Erlös = Preis · Menge → $E(x) = ${numTex(p)}x$ (Ursprungsgerade mit Steigung ${num(p)}).
b) $E(${numTex(x)}) = ${numTex(p)} \cdot ${numTex(x)} = ${euroTex(p * x)}$
c) $${numTex(E2)} = ${numTex(p)} \cdot x \Rightarrow x = ${numTex(E2)} : ${numTex(p)} = ${numTex(E2 / p)}$ Stück`,
      short: t`a) $E(x) = ${numTex(p)}x$  b) $${euroTex(p * x)}$  c) $${numTex(E2 / p)}$ Stück`,
    },
    chart: null,
  };
}

export function practiceGewinnfunktion(seed: number): PracticeItem {
  const s = beScenario(seed + 4000);
  const db = s.p - s.kv;
  const xgs = s.kf / db;
  const xLow = Math.max(10, Math.round((xgs * 0.6) / 10) * 10);
  const xHigh = Math.min(s.xmax, Math.round((xgs * 1.3) / 10) * 10);
  const id = pid("gewinnfunktion", seed);
  return {
    id,
    topicId: "gewinnfunktion",
    topicName: "Gewinnfunktion",
    area: "klr",
    title: `Gewinn der ${s.company}`,
    statement: t`Die ${s.company} hat Fixkosten von **${euro(s.kf)}**, variable Stückkosten von **${euro(s.kv)}** und verkauft ${s.product} für **${euro(s.p)}**.
Stelle die Gewinnfunktion auf und berechne den Gewinn bei ${num(xLow)} und bei ${num(xHigh)} Stück.`,
    steps: [
      sFn(id + "-g", "Stelle die Gewinnfunktion $G(x)$ auf (zusammengefasst).", db, -s.kf, t`$G(x) = ${numTex(db)}x - ${numTex(s.kf)}$`, [
        "$G(x) = E(x) - K(x)$",
        t`$G(x) = ${numTex(s.p)}x - (${numTex(s.kv)}x + ${numTex(s.kf)})$ – Klammer auflösen!`,
      ]),
      sNum(id + "-g1", t`Berechne $G(${numTex(xLow)})$.`, db * xLow - s.kf, "€", t`$G(${numTex(xLow)}) = ${numTex(db)} \cdot ${numTex(xLow)} - ${numTex(s.kf)} = ${numTex(db * xLow - s.kf)}$`, [
        "Setze die Menge in G(x) ein.",
        "Ein negatives Ergebnis ist hier möglich – das ist dann ein Verlust.",
      ], [{ value: db * xLow + s.kf, feedback: "Vorzeichenfehler bei den Fixkosten: Sie werden **abgezogen**." }]),
      sNum(id + "-g2", t`Berechne $G(${numTex(xHigh)})$.`, db * xHigh - s.kf, "€", t`$G(${numTex(xHigh)}) = ${numTex(db * xHigh - s.kf)}$`, ["Gleiches Vorgehen wie eben."]),
      sChoice(id + "-z", t`In welcher Zone liegt die Menge ${num(xLow)}?`, ["In der Verlustzone", "In der Gewinnzone", "Genau an der Gewinnschwelle"], "Verlustzone, weil der Gewinn negativ ist.", [
        "Schau auf das Vorzeichen deines Ergebnisses.",
      ]),
    ],
    solution: {
      learning: t`$$\begin{aligned} G(x) &= E(x) - K(x) = ${numTex(s.p)}x - (${numTex(s.kv)}x + ${numTex(s.kf)}) \\ &= ${numTex(db)}x - ${numTex(s.kf)} \end{aligned}$$
$G(${numTex(xLow)}) = ${euroTex(db * xLow - s.kf)}$ → **Verlust** (Verlustzone, weil weniger als ${num(xgs)} Stück).
$G(${numTex(xHigh)}) = ${euroTex(db * xHigh - s.kf)}$ → ${db * xHigh - s.kf >= 0 ? "**Gewinn**" : "Verlust"}.`,
      short: t`$G(x) = ${numTex(db)}x - ${numTex(s.kf)}$; $G(${numTex(xLow)}) = ${euroTex(db * xLow - s.kf)}$; $G(${numTex(xHigh)}) = ${euroTex(db * xHigh - s.kf)}$`,
    },
    chart: { kind: "break-even", p: s.p, kv: s.kv, kf: s.kf, xmax: s.xmax, xUnit: "Stück" },
  };
}

export function practiceGewinnmaximum(seed: number): PracticeItem {
  const s = beScenario(seed + 5000);
  const db = s.p - s.kv;
  const gmax = db * s.xmax - s.kf;
  const kmin = s.kv + s.kf / s.xmax;
  const id = pid("gewinnmaximum", seed);
  return {
    id,
    topicId: "gewinnmaximum",
    topicName: "Gewinnmaximum und Stückkostenminimum",
    area: "klr",
    title: `Maximaler Gewinn der ${s.company}`,
    statement: t`Daten der ${s.company}: $K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$, Preis ${euro(s.p)}, Kapazitätsgrenze ${num(s.xmax)} Stück.
Bestimme das Gewinnmaximum und das Stückkostenminimum.`,
    steps: [
      sChoice(id + "-w", "Bei welcher Menge liegt das Gewinnmaximum?", [t`Bei ${num(s.xmax)} Stück (Kapazitätsgrenze)`, t`Bei ${num(s.kf / db)} Stück (Gewinnschwelle)`, "Bei 0 Stück", t`Bei ${num(s.xmax / 2)} Stück`], "An der Kapazitätsgrenze, da bei linearem Verlauf jedes weitere Stück zusätzlichen Gewinn bringt.", [
        "Jedes Stück bringt $p - k_v$ zusätzlich ein. Wann hört der Gewinn auf zu steigen?",
      ]),
      sNum(id + "-g", "Berechne den maximalen Gewinn.", gmax, "€", t`$G(${numTex(s.xmax)}) = ${numTex(db)} \cdot ${numTex(s.xmax)} - ${numTex(s.kf)} = ${numTex(gmax)}$`, [
        t`$G(x) = (${numTex(s.p)} - ${numTex(s.kv)})x - ${numTex(s.kf)}$`,
      ], [{ value: db * s.xmax, feedback: "Fixkosten vergessen!" }, { value: s.p * s.xmax, feedback: "Das ist der **Erlös**, nicht der Gewinn." }]),
      sNum(id + "-k", "Berechne die minimalen Stückkosten $k(x_{max})$.", kmin, "€", t`$k = ${numTex(s.kv)} + \dfrac{${numTex(s.kf)}}{${numTex(s.xmax)}} = ${numTex(kmin)}$`, [
        "Stückkosten = $K(x) : x$ oder $k_v + K_f : x$.",
      ]),
    ],
    solution: {
      learning: t`Bei linearem Kostenverlauf steigt der Gewinn mit jedem Stück um $p - k_v = ${euroTex(db)}$. Das **Gewinnmaximum** liegt daher an der **Kapazitätsgrenze** ($x = ${numTex(s.xmax)}$):
$G_{max} = ${numTex(db)} \cdot ${numTex(s.xmax)} - ${numTex(s.kf)} = ${euroTex(gmax)}$

Wegen der Fixkostendegression sinken die Stückkosten bis zur Kapazitätsgrenze:
$k_{min} = ${numTex(s.kv)} + \dfrac{${numTex(s.kf)}}{${numTex(s.xmax)}} = ${euroTex(kmin)}$`,
      short: t`$G_{max} = G(${numTex(s.xmax)}) = ${euroTex(gmax)}$ (an der Kapazitätsgrenze); $k_{min} = ${euroTex(kmin)}$`,
    },
    chart: { kind: "unit-costs", p: s.p, kv: s.kv, kf: s.kf, xmax: s.xmax, xUnit: "Stück" },
  };
}

export function practiceBeschaeftigung(seed: number): PracticeItem {
  const r = rng(seed * 47 + 6000);
  const cap = pick(r, [1600, 2000, 2400, 3200, 4000, 5000, 6000]);
  const grade = pick(r, [62.5, 70, 75, 80, 87.5, 90]);
  const ist = (cap * grade) / 100;
  const grade2 = pick(r, [50, 60, 95]);
  const id = pid("beschaeftigungsgrad", seed);
  return {
    id,
    topicId: "beschaeftigungsgrad",
    topicName: "Kapazität und Beschäftigungsgrad",
    area: "beschaffung-produktion",
    title: "Beschäftigungsgrad berechnen",
    statement: t`Die Kapazität einer Fertigungsanlage beträgt **${num(cap)} Stück pro Monat**. Im Mai wurden **${num(ist)} Stück** hergestellt.
a) Berechne den Beschäftigungsgrad. b) Wie viele Stück müssten für einen Beschäftigungsgrad von ${grade2} % hergestellt werden?`,
    steps: [
      sNum(id + "-bg", "a) Beschäftigungsgrad in %?", grade, "%", t`$\dfrac{${numTex(ist)} \cdot 100}{${numTex(cap)}} = ${numTex(grade)}\ \%$`, [
        "Genutzte Kapazität · 100 / Maximalkapazität.",
      ], [{ value: (cap / ist) * 100, feedback: "Du hast den Bruch **umgedreht**. Oben steht die genutzte Kapazität." }, { value: 100 - grade, feedback: "Das ist die **ungenutzte** Kapazität in %." }]),
      sNum(id + "-x", t`b) Menge bei ${grade2} %?`, (cap * grade2) / 100, "Stück", t`$${numTex(cap)} \cdot ${grade2} : 100 = ${numTex((cap * grade2) / 100)}$`, [
        "Formel nach der genutzten Kapazität umstellen.",
        t`$${numTex(cap)} \cdot ${grade2} / 100$`,
      ]),
    ],
    solution: {
      learning: t`a) $\text{BG} = \dfrac{\text{genutzte Kapazität} \cdot 100}{\text{Maximalkapazität}} = \dfrac{${numTex(ist)} \cdot 100}{${numTex(cap)}} = ${numTex(grade)}\ \%$
b) $x = \dfrac{${numTex(cap)} \cdot ${grade2}}{100} = ${numTex((cap * grade2) / 100)}$ Stück`,
      short: t`a) ${num(grade)} %  b) ${num((cap * grade2) / 100)} Stück`,
    },
    chart: null,
  };
}

export function practiceVerschiebung(seed: number): PracticeItem {
  const s = beScenario(seed + 7000);
  const r = rng(seed * 53 + 7000);
  const db = s.p - s.kv;
  const variant = pick(r, ["kf", "kv", "p"] as const);
  const id = pid("kostenverschiebung", seed);
  let change = "";
  let newKf = s.kf;
  let newKv = s.kv;
  let newP = s.p;
  if (variant === "kf") {
    const d = Math.round((s.kf * pick(r, [0.1, 0.2, 0.25])) / 100) * 100;
    newKf = s.kf + d;
    change = `Die Miete für die Fertigungshalle steigt um ${euro(d)} pro Periode.`;
  } else if (variant === "kv") {
    const d = pick(r, [1, 2, 3]);
    newKv = s.kv + d;
    change = `Der Materialpreis steigt, die variablen Stückkosten erhöhen sich um ${euro(d)}.`;
  } else {
    const d = pick(r, [1, 2]);
    newP = s.p - d;
    change = `Wegen der Konkurrenz muss der Preis um ${euro(d)} gesenkt werden.`;
  }
  const newDb = newP - newKv;
  const xOld = s.kf / db;
  const xNew = newKf / newDb;
  return {
    id,
    topicId: "kostenverschiebung",
    topicName: "Verschiebung der kritischen Punkte",
    area: "klr",
    title: "Was passiert mit der Gewinnschwelle?",
    statement: t`Bisher gilt: $K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$, $E(x) = ${numTex(s.p)}x$ (Gewinnschwelle bei ${num(xOld)} Stück).
${change}
Berechne die neue Gewinnschwelle und beschreibe die Veränderung.`,
    steps: [
      sChoice(id + "-w", "Welcher Wert ändert sich?", variant === "kf" ? ["Die Fixkosten $K_f$", "Die variablen Stückkosten $k_v$", "Der Preis $p$"] : variant === "kv" ? ["Die variablen Stückkosten $k_v$", "Die Fixkosten $K_f$", "Der Preis $p$"] : ["Der Preis $p$", "Die Fixkosten $K_f$", "Die variablen Stückkosten $k_v$"], "", [
        "Miete = fix, Material pro Stück = variabel, Verkaufspreis = Erlös.",
      ]),
      variant === "p"
        ? sFn(id + "-f", "Wie lautet die neue Erlösfunktion?", newP, 0, t`$E_{neu}(x) = ${numTex(newP)}x$`, ["Nur der Preis ändert sich."])
        : sFn(id + "-f", "Wie lautet die neue Kostenfunktion?", newKv, newKf, t`$K_{neu}(x) = ${numTex(newKv)}x + ${numTex(newKf)}$`, ["Nur den geänderten Wert anpassen."]),
      sNum(id + "-x", "Berechne die neue Gewinnschwelle (in Stück, ggf. gerundet).", xNew, "Stück", t`$x_{GS} = \dfrac{${numTex(newKf)}}{${numTex(newP)} - ${numTex(newKv)}} = ${numTex(xNew)}$`, [
        "$x_{GS} = K_f / (p - k_v)$ mit den **neuen** Werten.",
      ], [{ value: xOld, feedback: "Das ist die **alte** Gewinnschwelle." }], 0.5),
      sChoice(id + "-r", "In welche Richtung verschiebt sich die Gewinnschwelle?", ["Nach rechts – man muss mehr verkaufen", "Nach links – man muss weniger verkaufen", "Sie bleibt gleich"], "", [
        "Vergleiche alte und neue Gewinnschwelle.",
      ]),
    ],
    solution: {
      learning: t`${change}
${variant === "kf" ? "→ Die **Fixkosten** steigen: Die Kostengerade verschiebt sich **parallel nach oben**." : variant === "kv" ? "→ Die **variablen Stückkosten** steigen: Die Kostengerade wird **steiler**." : "→ Der **Preis** sinkt: Die Erlösgerade wird **flacher**."}

Neue Gewinnschwelle: $x_{GS} = \dfrac{${numTex(newKf)}}{${numTex(newP)} - ${numTex(newKv)}} = ${numTex(xNew)}$ Stück (vorher ${num(xOld)} Stück).

Die Gewinnschwelle wandert **nach rechts**: Es müssen mehr Stück verkauft werden, um alle Kosten zu decken.`,
      short: t`Neue Gewinnschwelle: ${num(xNew)} Stück (vorher ${num(xOld)}); Verschiebung nach rechts.`,
    },
    chart: { kind: "break-even", p: newP, kv: newKv, kf: newKf, xmax: s.xmax, xUnit: "Stück" },
  };
}

const MEASURES: { text: string; type: 0 | 1 | 2 }[] = [
  // 0 = intensitätsmäßig, 1 = quantitativ, 2 = zeitlich
  { text: "Die Bandgeschwindigkeit wird von 40 auf 50 Teile pro Stunde erhöht.", type: 0 },
  { text: "Die Maschinen laufen wegen geringerer Nachfrage langsamer.", type: 0 },
  { text: "Akkordlohn/Prämienlohn soll die Mitarbeiter zu schnellerem Arbeiten motivieren.", type: 0 },
  { text: "Eine zusätzliche Verpackungsmaschine wird gekauft.", type: 1 },
  { text: "Zwei Aushilfen werden für die Produktion eingestellt.", type: 1 },
  { text: "Eine alte Fräsmaschine wird stillgelegt und verkauft.", type: 1 },
  { text: "Es wird eine Nachtschicht eingeführt.", type: 2 },
  { text: "Die Mitarbeiter arbeiten samstags zusätzlich.", type: 2 },
  { text: "Für drei Monate wird Kurzarbeit eingeführt.", type: 2 },
  { text: "Überstunden werden abgebaut.", type: 2 },
];
const TYPES = ["Intensitätsmäßige Anpassung", "Quantitative Anpassung", "Zeitliche Anpassung"];

export function practiceAnpassung(seed: number): PracticeItem {
  const r = rng(seed * 59 + 8000);
  const n = pick(r, [2, 4, 6]);
  const T = 8;
  const lam = pick(r, [1, 2, 3, 4]);
  const x = lam * n * T;
  const target = x * 1.5;
  const m = pick(r, MEASURES);
  const id = pid("anpassungsprozesse", seed);
  const order = [m.type, ...[0, 1, 2].filter((i) => i !== m.type)];
  return {
    id,
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    title: "Anpassung der Ausbringungsmenge",
    statement: t`In einer Werkstatt arbeiten **${n} Mitarbeiter** je **${T} Stunden** am Tag. Jeder schafft **${lam} Werkstück${lam > 1 ? "e" : ""} pro Stunde**. Die Tagesproduktion soll auf **${num(target)} Werkstücke** steigen.
Außerdem: „${m.text}“ – welche Anpassungsform ist das?`,
    steps: [
      sNum(id + "-x", "Wie viele Werkstücke werden derzeit pro Tag hergestellt?", x, "Stück", t`$x = \lambda \cdot n \cdot T = ${lam} \cdot ${n} \cdot ${T} = ${x}$`, ["$x = \\lambda \\cdot n \\cdot T$"]),
      sNum(id + "-l", "Intensitätsmäßig: Wie viele Werkstücke pro Stunde muss jeder schaffen?", target / (n * T), "Stück/Std.", t`$\lambda = ${numTex(target)} : (${n} \cdot ${T}) = ${numTex(target / (n * T))}$`, [
        "n und T bleiben gleich – stelle nach λ um.",
      ]),
      sNum(id + "-n", "Quantitativ: Wie viele Mitarbeiter werden insgesamt benötigt?", target / (lam * T), "Mitarbeiter", t`$n = ${numTex(target)} : (${lam} \cdot ${T}) = ${numTex(target / (lam * T))}$`, [
        "λ und T bleiben gleich – stelle nach n um.",
      ]),
      sNum(id + "-t", "Zeitlich: Wie viele Stunden pro Tag müssen alle arbeiten?", target / (lam * n), "Std.", t`$T = ${numTex(target)} : (${lam} \cdot ${n}) = ${numTex(target / (lam * n))}$`, [
        "λ und n bleiben gleich – stelle nach T um.",
      ]),
      sChoice(id + "-m", t`„${m.text}“ ist …`, order.map((i) => TYPES[i]), TYPES[m.type], ["Was wird verändert: Tempo, Anzahl oder Zeit?"]),
    ],
    solution: {
      learning: t`Ausgangslage: $x = ${lam} \cdot ${n} \cdot ${T} = ${x}$ Werkstücke.
- **Intensitätsmäßig:** $\lambda = ${numTex(target / (n * T))}$ Werkstücke pro Stunde (n, T konstant)
- **Quantitativ:** $n = ${numTex(target / (lam * T))}$ Mitarbeiter (λ, T konstant)
- **Zeitlich:** $T = ${numTex(target / (lam * n))}$ Stunden (λ, n konstant) – Lohnzuschläge und Arbeitszeitgesetz (i. d. R. max. 10 Std./Tag) beachten!

„${m.text}“ → **${TYPES[m.type]}**.`,
      short: t`$x = ${x}$; λ = ${num(target / (n * T))}; n = ${num(target / (lam * T))}; T = ${num(target / (lam * n))} Std.; Maßnahme: ${TYPES[m.type]}`,
    },
    chart: null,
  };
}

export function practiceZeitlicheKosten(seed: number): PracticeItem {
  const r = rng(seed * 61 + 9000);
  const kf = pick(r, [6000, 10000, 15000, 18000, 24000]);
  const kv = pick(r, [10, 20, 25, 40, 50]);
  const xn = pick(r, [1500, 2000, 2500, 4000]);
  const xz = pick(r, [300, 400, 500, 1000]);
  const z = pick(r, [2, 5, 10, 25, 40]);
  const kvn = Math.round(kv * (1 + z / 100) * 100) / 100;
  const total = kf + kv * xn + kvn * xz;
  const id = pid("zeitliche-anpassung-kosten", seed);
  return {
    id,
    topicId: "zeitliche-anpassung-kosten",
    topicName: "Kosten bei zeitlicher Anpassung",
    area: "klr",
    title: "Zusatzauftrag mit Überstunden",
    statement: t`Ein Hersteller hat bei einer maximalen Ausbringung von **${num(xn)} Stück** pro Periode die Kostenfunktion $K(x) = ${numTex(kv)}x + ${numTex(kf)}$.
Ein Zusatzauftrag über **${num(xz)} Stück** kann nur in Überstunden gefertigt werden. Die Überstunden erhöhen die variablen Stückkosten um **${z} %**.
Berechne die Gesamtkosten für ${num(xn + xz)} Stück.`,
    steps: [
      sNum(id + "-kv", "Wie hoch sind die variablen Stückkosten in den Überstunden?", kvn, "€", t`$${numTex(kv)} \cdot ${numTex(1 + z / 100)} = ${numTex(kvn)}$`, [
        t`+${z} % heißt: mal ${num(1 + z / 100)}.`,
      ], [{ value: kv + z, feedback: t`Du hast ${z} € addiert. Es sind aber ${z} **Prozent**.` }, { value: (kv * z) / 100, feedback: "Das ist nur der **Zuschlag**. Addiere ihn zu den alten Stückkosten." }]),
      sNum(id + "-k1", t`Gesamtkosten der normalen ${num(xn)} Stück (inkl. Fixkosten)?`, kf + kv * xn, "€", t`$${numTex(kv)} \cdot ${numTex(xn)} + ${numTex(kf)} = ${numTex(kf + kv * xn)}$`, [
        t`$K(${numTex(xn)})$ berechnen.`,
      ]),
      sNum(id + "-k2", t`Kosten der ${num(xz)} Zusatzstück?`, kvn * xz, "€", t`$${numTex(kvn)} \cdot ${numTex(xz)} = ${numTex(kvn * xz)}$`, [
        "Nur variable Kosten mit Zuschlag – die Fixkosten sind schon enthalten.",
      ]),
      sNum(id + "-k", "Gesamtkosten insgesamt?", total, "€", t`$${numTex(kf)} + ${numTex(kv)} \cdot ${numTex(xn)} + ${numTex(kvn)} \cdot ${numTex(xz)} = ${numTex(total)}$`, [
        "Addiere die beiden Teilergebnisse.",
      ], [
        { value: kf + kv * (xn + xz), feedback: "Du hast die Zusatzmenge mit den **alten** Stückkosten gerechnet." },
        { value: kf + kvn * (xn + xz), feedback: "Du hast den Zuschlag auf **alle** Stück gerechnet – er gilt nur für die Zusatzmenge." },
      ]),
    ],
    solution: {
      learning: t`Variable Stückkosten in den Überstunden: $k_{v,neu} = ${numTex(kv)} \cdot ${numTex(1 + z / 100)} = ${euroTex(kvn)}$
$$\begin{aligned} K &= K_f + k_{v,alt} \cdot x_{alt} + k_{v,neu} \cdot x_{zusatz} \\ &= ${numTex(kf)} + ${numTex(kv)} \cdot ${numTex(xn)} + ${numTex(kvn)} \cdot ${numTex(xz)} \\ &= ${numTex(kf)} + ${numTex(kv * xn)} + ${numTex(kvn * xz)} = ${euroTex(total)} \end{aligned}$$`,
      short: t`$K = ${numTex(kf)} + ${numTex(kv)} \cdot ${numTex(xn)} + ${numTex(kvn)} \cdot ${numTex(xz)} = ${euroTex(total)}$`,
    },
    chart: { kind: "kinked-costs", kf, kv, kvNew: kvn, xNormal: xn, xmax: xn + xz, xUnit: "Stück" },
  };
}

/** Free-text practice on definitions (keyword-checked offline, AI-checked online). */
export function practiceDefinition(seed: number): PracticeItem {
  const items = [
    {
      topicId: "gewinnschwelle",
      topicName: "Gewinnschwelle (Break-Even-Point)",
      q: "Erkläre in eigenen Worten, was die Gewinnschwelle ist.",
      a: "Die Gewinnschwelle ist die Menge, bei der Erlöse und Kosten gleich hoch sind. Es entsteht weder Gewinn noch Verlust ($E(x) = K(x)$, $G = 0$).",
      k: ["erloes|umsatz|einnahmen", "kosten", "gleich", "gewinn|verlust"],
    },
    {
      topicId: "anpassungsprozesse",
      topicName: "Betriebliche Anpassungsprozesse",
      q: "Erkläre die quantitative Anpassung und nenne ein Beispiel.",
      a: "Bei der quantitativen Anpassung wird die Anzahl der Produktionsfaktoren verändert (z. B. eine Maschine kaufen oder Mitarbeiter einstellen). Intensität und Arbeitszeit bleiben konstant.",
      k: ["anzahl", "maschine|mitarbeiter|personal|produktionsfaktor", "konstant|gleich"],
    },
    {
      topicId: "gewinnmaximum",
      topicName: "Gewinnmaximum und Stückkostenminimum",
      q: "Begründe, warum bei linearem Kostenverlauf das Gewinnmaximum an der Kapazitätsgrenze liegt.",
      a: "Jedes zusätzliche Stück bringt den gleichen zusätzlichen Gewinn $p - k_v$. Der Gewinn steigt also, solange produziert werden kann – bis zur Kapazitätsgrenze.",
      k: ["jedes|zusaetzlich|weitere", "steigt|waechst|mehr", "kapazitaet"],
    },
  ];
  const it = items[seed % items.length];
  const id = pid("def-" + it.topicId, seed);
  return {
    id,
    topicId: it.topicId,
    topicName: it.topicName,
    area: it.topicId === "anpassungsprozesse" ? "beschaffung-produktion" : "klr",
    title: "Erklären in eigenen Worten",
    statement: it.q,
    steps: [sText(id + "-t", it.q, it.a, it.k, ["Denk an die wichtigsten Fachbegriffe aus der Erklärung.", "Beginne mit: „Darunter versteht man …“"])],
    solution: { learning: it.a, short: it.a },
    chart: null,
  };
}
