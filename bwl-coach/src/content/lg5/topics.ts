// Registry of built-in topics (offline, no AI needed): explanation, examples, quiz, practice.
import type { AreaId, Explanation, PracticeItem, QuizQuestion, WorkedExample } from "../../data/types";
import { euro, num, numTex } from "../../lib/format";
import { mc, numQ, pick, rng, textQ } from "../builders";
import { EXPLANATIONS } from "./explanations";
import * as G from "./generators";

const t = String.raw;

export interface BuiltinTopic {
  id: string;
  name: string;
  area: AreaId;
  section: string;
  explanation: Explanation;
  example: (seed: number) => WorkedExample;
  quiz: (seed: number) => QuizQuestion[];
  practice: (seed: number) => PracticeItem;
  aliases: string[]; // for matching AI-detected topic names
}

// ---------------------------------------------------------------- static question banks

const BANK: Record<string, QuizQuestion[]> = {
  kostenfunktion: [
    mc("kf1", "Welche Kosten sind **fix**?", ["Miete der Fertigungshalle", "Material pro Stück", "Verpackung pro Stück", "Akkordlohn pro Stück"], "Fixkosten fallen unabhängig von der Menge an – die Miete ist jeden Monat gleich hoch."),
    mc("kf2", "In $K(x) = 12x + 4.000$ bedeutet die Zahl 12 …", ["die variablen Stückkosten", "die Fixkosten", "den Preis", "die Menge"], "Die Zahl vor dem x sind die Kosten **pro Stück**."),
    mc("kf3", "Wie verlaufen die Gesamtkosten $K(x)$ im Diagramm?", ["Gerade, die bei $K_f$ auf der y-Achse beginnt", "Gerade durch den Nullpunkt", "Waagerechte Linie", "Fallende Gerade"], "Bei 0 Stück fallen bereits die Fixkosten an – deshalb beginnt die Gerade bei $K_f$."),
  ],
  erloesfunktion: [
    mc("e1", "Wie berechnet man den Gesamterlös bei einheitlichem Preis?", ["Preis · Menge", "Preis − Kosten", "Menge − Fixkosten", "Kosten · Menge"], "Jedes verkaufte Stück bringt den Preis p ein: $E(x) = p \\cdot x$."),
    mc("e2", "Wo beginnt der Graph der Erlösfunktion?", ["Im Nullpunkt (0 | 0)", "Bei den Fixkosten", "Bei der Gewinnschwelle", "Bei der Kapazitätsgrenze"], "Ohne Verkauf kein Erlös – deshalb ist $E(0) = 0$ (Ursprungsgerade)."),
    mc("e3", "Was gibt die Steigung der Erlösgeraden an?", ["Den Preis $p$ pro Stück", "Die Fixkosten", "Den Gewinn", "Die variablen Stückkosten"], "Die Steigung ist der Stückerlös, also der Preis ($p = E'$)."),
    mc("e4", "Der Erlös ist …", ["das Geld aus dem Verkauf, bevor Kosten abgezogen werden", "das, was nach Abzug der Kosten übrig bleibt", "die Summe aller Kosten", "der Preis pro Stück"], "Erlös = Umsatz. Was nach Abzug der Kosten übrig bleibt, ist der Gewinn."),
  ],
  gewinnfunktion: [
    mc("g1", "Welche Formel gilt für den Gewinn?", ["$G(x) = E(x) - K(x)$", "$G(x) = K(x) - E(x)$", "$G(x) = E(x) + K(x)$", "$G(x) = p \\cdot x$"], "GEWINN = ERLÖS − KOSTEN."),
    mc("g2", "Welche Gewinnfunktion ergibt sich aus $E(x) = 20x$ und $K(x) = 12x + 800$?", ["$G(x) = 8x - 800$", "$G(x) = 8x + 800$", "$G(x) = 32x - 800$", "$G(x) = 8x$"], "$20x - (12x + 800) = 8x - 800$ – Klammer beachten!"),
    mc("g3", "Wie hoch ist der Gewinn bei 0 verkauften Stück?", ["$-K_f$ (Verlust in Höhe der Fixkosten)", "0 €", "$+K_f$", "Er ist nicht definiert"], "$G(0) = 0 - K_f$: Ohne Verkauf bleiben die Fixkosten als Verlust."),
  ],
  gewinnschwelle: [
    mc("bep1", "Was gilt an der Gewinnschwelle?", ["$E(x) = K(x)$ und $G(x) = 0$", "Der Gewinn ist maximal", "Die Kosten sind 0", "$E(x) = 0$"], "An der Gewinnschwelle sind Erlös und Kosten gleich – weder Gewinn noch Verlust."),
    mc("bep2", "Wie berechnet man die Gewinnschwellenmenge?", ["$x = K_f : (p - k_v)$", "$x = K_f : p$", "$x = (p - k_v) : K_f$", "$x = K_f \\cdot (p - k_v)$"], "Jedes Stück deckt $p - k_v$ der Fixkosten."),
    mc("bep3", "Was liegt im Diagramm **links** von der Gewinnschwelle?", ["Die Verlustzone", "Die Gewinnzone", "Die Kapazitätsgrenze", "Das Gewinnmaximum"], "Links ist die Kostengerade über der Erlösgeraden → Verlust."),
    mc("bep4", "Wie nennt man den Schnittpunkt von Erlös- und Kostenkurve?", ["Gewinnschwelle (Break-Even-Point)", "Gewinnmaximum", "Kapazitätsgrenze", "Stückkostenminimum"], "Der Schnittpunkt ist die Gewinnschwelle."),
    mc("bep5", "In der Stückbetrachtung gilt an der Gewinnschwelle …", ["$k(x) = p$", "$k(x) = 0$", "$k_v = K_f$", "$p = 0$"], "Stückkosten = Preis → Stückgewinn 0."),
  ],
  gewinnmaximum: [
    mc("gm1", "Wo liegt bei linearem Kostenverlauf das Gewinnmaximum?", ["An der Kapazitätsgrenze", "An der Gewinnschwelle", "Bei der halben Kapazität", "Bei 0 Stück"], "Jedes weitere Stück erhöht den Gewinn – bis nichts mehr produziert werden kann."),
    mc("gm2", "Warum sinken die Stückkosten bis zur Kapazitätsgrenze?", ["Die Fixkosten verteilen sich auf mehr Stücke", "Die variablen Stückkosten sinken", "Der Preis steigt", "Die Fixkosten werden kleiner"], "Fixkostendegression: $K_f / x$ wird kleiner, $k_v$ bleibt gleich."),
    mc("gm3", "Wo liegt das Stückkostenminimum bei linearem Verlauf?", ["An der Kapazitätsgrenze", "An der Gewinnschwelle", "Bei 1 Stück", "Es gibt keins"], "Genau wie das Gewinnmaximum an der Kapazitätsgrenze."),
  ],
  beschaeftigungsgrad: [
    mc("bg1", "Was versteht man unter **Beschäftigung**?", ["Die tatsächlich genutzte Kapazität", "Die Zahl der Mitarbeiter", "Die maximale Kapazität", "Die Arbeitszeit pro Tag"], "Beschäftigung = genutzte Kapazität – nicht die Zahl der Beschäftigten!"),
    mc("bg2", "Welche Formel ist richtig?", ["genutzte Kapazität · 100 / Maximalkapazität", "Maximalkapazität · 100 / genutzte Kapazität", "genutzte Kapazität − Maximalkapazität", "Maximalkapazität / 100"], "Ist durch Möglich, mal 100."),
  ],
  kostenverschiebung: [
    mc("v1", "Die Miete steigt. Wie verändert sich die Kostengerade?", ["Parallelverschiebung nach oben", "Sie wird steiler", "Sie wird flacher", "Sie bleibt gleich"], "Miete = Fixkosten → nur der Startpunkt auf der y-Achse ändert sich."),
    mc("v2", "Der Rohstoffpreis pro kg steigt. Was passiert?", ["Die Kostengerade wird steiler", "Parallelverschiebung nach oben", "Die Erlösgerade wird flacher", "Nichts"], "Rohstoffe sind variable Kosten → die Steigung $k_v$ steigt."),
    mc("v3", "Der Verkaufspreis wird gesenkt. Wohin wandert die Gewinnschwelle?", ["Nach rechts", "Nach links", "Sie bleibt gleich", "Sie verschwindet"], "Kleinerer Nenner $p - k_v$ → größere Gewinnschwellenmenge."),
  ],
  anpassungsprozesse: [
    mc("a1", "Die Bandgeschwindigkeit wird erhöht. Das ist …", ["intensitätsmäßige Anpassung", "quantitative Anpassung", "zeitliche Anpassung", "keine Anpassung"], "Die Intensität (Tempo) wird verändert."),
    mc("a2", "Ein Unternehmen kauft eine weitere Maschine. Das ist …", ["quantitative Anpassung", "intensitätsmäßige Anpassung", "zeitliche Anpassung", "Rationalisierung"], "Die Anzahl der Produktionsfaktoren wird verändert."),
    mc("a3", "Überstunden und Nachtschichten sind …", ["zeitliche Anpassung", "quantitative Anpassung", "intensitätsmäßige Anpassung", "Outsourcing"], "Die Arbeitszeit wird verändert."),
    mc("a4", "Welche Anpassung eignet sich am besten **kurzfristig**?", ["Zeitliche Anpassung", "Quantitative Anpassung", "Keine – kurzfristig geht nichts", "Kauf einer neuen Fabrik"], "Überstunden/Zusatzschichten sind schnell umsetzbar und ohne Investition möglich."),
    mc("a5", "Was bleibt bei der zeitlichen Anpassung **konstant**?", ["Intensität und Anzahl der Produktionsfaktoren", "Arbeitszeit und Intensität", "Nur die Arbeitszeit", "Gar nichts"], "Nur die Arbeitszeit ändert sich."),
    mc("a6", "Kurzarbeit bei einem Absatzrückgang ist …", ["zeitliche Anpassung", "quantitative Anpassung", "intensitätsmäßige Anpassung", "eine Investition"], "Die Arbeitszeit wird verkürzt."),
  ],
  "zeitliche-anpassung-kosten": [
    mc("z1", "Für welche Stücke gilt der Überstundenzuschlag?", ["Nur für die Zusatzmenge", "Für alle Stücke", "Nur für die Normalmenge", "Für keine – er ist fix"], "Nur die in Überstunden gefertigten Stücke werden teurer."),
    mc("z2", "Wie sieht die Kostenkurve bei zeitlicher Anpassung aus?", ["Sie knickt ab der Normalmenge nach oben ab (wird steiler)", "Sie ist eine Gerade durch den Nullpunkt", "Sie verschiebt sich parallel", "Sie wird ab der Normalmenge flacher"], "Ab $\\bar{x}$ steigen die variablen Stückkosten → steilere Gerade."),
    mc("z3", "Variable Stückkosten von 10 € steigen um 60 %. Neue Stückkosten?", ["16 €", "70 €", "10,60 €", "6 €"], "$10 \\cdot 1{,}6 = 16$ €."),
  ],
};

// ---------------------------------------------------------------- generated (numeric) questions

function numericQuestions(topicId: string, seed: number): QuizQuestion[] {
  const s = G.beScenario(seed + 77);
  const db = s.p - s.kv;
  const r = rng(seed + 991);
  switch (topicId) {
    case "kostenfunktion":
      return [numQ(`kfn${seed}`, t`$K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$. Wie hoch sind die Gesamtkosten bei ${num(s.xmax)} Stück?`, s.kv * s.xmax + s.kf, "€", euro(s.kv * s.xmax + s.kf), t`$${numTex(s.kv)} \cdot ${numTex(s.xmax)} + ${numTex(s.kf)}$`)];
    case "erloesfunktion":
      return [numQ(`en${seed}`, t`Preis ${euro(s.p)}, verkauft werden ${num(s.sold)} Stück. Wie hoch ist der Erlös?`, s.p * s.sold, "€", euro(s.p * s.sold), t`$E = ${numTex(s.p)} \cdot ${numTex(s.sold)}$`)];
    case "gewinnfunktion":
      return [numQ(`gn${seed}`, t`$G(x) = ${numTex(db)}x - ${numTex(s.kf)}$. Wie hoch ist der Gewinn bei ${num(s.sold)} Stück?`, db * s.sold - s.kf, "€", euro(db * s.sold - s.kf), "Menge einsetzen. Negativ = Verlust.")];
    case "gewinnschwelle":
      return [numQ(`bn${seed}`, t`Fixkosten ${euro(s.kf)}, variable Stückkosten ${euro(s.kv)}, Preis ${euro(s.p)}. Bei welcher Menge liegt die Gewinnschwelle?`, s.kf / db, "Stück", `${num(s.kf / db)} Stück`, t`$x = ${numTex(s.kf)} : (${numTex(s.p)} - ${numTex(s.kv)}) = ${numTex(s.kf / db)}$`)];
    case "gewinnmaximum":
      return [numQ(`gmn${seed}`, t`$G(x) = ${numTex(db)}x - ${numTex(s.kf)}$, Kapazitätsgrenze ${num(s.xmax)} Stück. Wie hoch ist der maximale Gewinn?`, db * s.xmax - s.kf, "€", euro(db * s.xmax - s.kf), "Gewinnmaximum an der Kapazitätsgrenze: $x_{max}$ einsetzen.")];
    case "beschaeftigungsgrad": {
      const cap = pick(r, [2000, 4000, 5000, 8000]);
      const g = pick(r, [65, 75, 80, 87.5]);
      return [numQ(`bgn${seed}`, t`Kapazität ${num(cap)} Stück, produziert werden ${num((cap * g) / 100)} Stück. Beschäftigungsgrad in %?`, g, "%", `${num(g)} %`, t`$${numTex((cap * g) / 100)} \cdot 100 : ${numTex(cap)} = ${numTex(g)}$`)];
    }
    case "kostenverschiebung":
      return [numQ(`vn${seed}`, t`$K(x) = ${numTex(s.kv)}x + ${numTex(s.kf)}$, $p = ${numTex(s.p)}$. Die Fixkosten steigen um ${euro(db * 100)}. Neue Gewinnschwelle?`, (s.kf + db * 100) / db, "Stück", `${num((s.kf + db * 100) / db)} Stück`, t`$(${numTex(s.kf)} + ${numTex(db * 100)}) : ${numTex(db)}$`)];
    case "anpassungsprozesse":
      return [numQ(`an${seed}`, "3 Maschinen arbeiten 8 Stunden mit je 5 Teilen pro Stunde. Wie viele Teile entstehen pro Tag?", 120, "Teile", "120 Teile", "$x = \\lambda \\cdot n \\cdot T = 5 \\cdot 3 \\cdot 8 = 120$")];
    case "zeitliche-anpassung-kosten":
      return [numQ(`zn${seed}`, "$K_f = 5.000$ €, $k_v = 20$ €, 1.000 Stück normal, 200 Stück in Überstunden mit 25 % Zuschlag. Gesamtkosten?", 30000, "€", "30.000,00 €", "$5.000 + 20 \\cdot 1.000 + 25 \\cdot 200 = 30.000$")];
  }
  return [];
}

const TEXT_QUESTIONS: Record<string, QuizQuestion[]> = {
  gewinnschwelle: [
    textQ("bept", "Erkläre in einem Satz, was die Gewinnschwelle ist.", "Die Menge, bei der Erlöse und Kosten gleich hoch sind – es entsteht weder Gewinn noch Verlust.", ["erloes|umsatz", "kosten", "gleich|weder|null|0"], "Kernpunkte: Erlös = Kosten, Gewinn = 0."),
  ],
  anpassungsprozesse: [
    textQ("ant", "Erkläre die intensitätsmäßige Anpassung.", "Die Intensität (Leistung pro Zeiteinheit, z. B. Maschinengeschwindigkeit) wird verändert; Anzahl der Produktionsfaktoren und Arbeitszeit bleiben konstant.", ["intensitaet|geschwindigkeit|tempo|schneller|langsamer", "konstant|gleich"], "Wichtig: Was wird verändert und was bleibt konstant?"),
  ],
};

function makeQuiz(topicId: string) {
  return (seed: number): QuizQuestion[] => {
    const r = rng(seed * 101 + topicId.length);
    const bank = [...(BANK[topicId] ?? [])];
    // shuffle bank deterministically
    for (let i = bank.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [bank[i], bank[j]] = [bank[j], bank[i]];
    }
    const picked = bank.slice(0, 3);
    const extra = [...numericQuestions(topicId, seed), ...(TEXT_QUESTIONS[topicId] ?? []).slice(0, seed % 2 === 0 ? 1 : 0)];
    return [...picked, ...extra].slice(0, 5);
  };
}

// ---------------------------------------------------------------- registry

export const TOPICS: BuiltinTopic[] = [
  {
    id: "kostenfunktion",
    name: "Lineare Kostenfunktion",
    area: "klr",
    section: "5.5.4",
    explanation: EXPLANATIONS.kostenfunktion,
    example: G.exampleKostenfunktion,
    quiz: makeQuiz("kostenfunktion"),
    practice: G.practiceKostenfunktion,
    aliases: ["kostenfunktion", "gesamtkosten", "fixe und variable kosten", "kostenaufloesung", "mathematische kostenaufloesung"],
  },
  {
    id: "erloesfunktion",
    name: "Erlösfunktion",
    area: "klr",
    section: "5.5.5.1",
    explanation: EXPLANATIONS.erloesfunktion,
    example: G.exampleErloes,
    quiz: makeQuiz("erloesfunktion"),
    practice: G.practiceErloes,
    aliases: ["erloesfunktion", "erloes", "gesamterloes", "umsatz", "umsatzfunktion"],
  },
  {
    id: "gewinnfunktion",
    name: "Gewinnfunktion",
    area: "klr",
    section: "5.5.5",
    explanation: EXPLANATIONS.gewinnfunktion,
    example: G.exampleGewinnfunktion,
    quiz: makeQuiz("gewinnfunktion"),
    practice: G.practiceGewinnfunktion,
    aliases: ["gewinnfunktion", "gewinn", "gewinnberechnung"],
  },
  {
    id: "gewinnschwelle",
    name: "Gewinnschwelle (Break-Even-Point)",
    area: "klr",
    section: "5.5.5.2",
    explanation: EXPLANATIONS.gewinnschwelle,
    example: G.exampleGewinnschwelle,
    quiz: makeQuiz("gewinnschwelle"),
    practice: G.practiceGewinnschwelle,
    aliases: ["gewinnschwelle", "break even", "break-even", "nutzschwelle", "kritische punkte", "kritische menge", "schnittpunkt", "kosten zu decken", "kosten decken"],
  },
  {
    id: "gewinnmaximum",
    name: "Gewinnmaximum und Stückkostenminimum",
    area: "klr",
    section: "5.5.5.3/4",
    explanation: EXPLANATIONS.gewinnmaximum,
    example: G.exampleGewinnschwelle,
    quiz: makeQuiz("gewinnmaximum"),
    practice: G.practiceGewinnmaximum,
    aliases: ["gewinnmaximum", "stueckkostenminimum", "maximaler gewinn", "periodengewinn"],
  },
  {
    id: "beschaeftigungsgrad",
    name: "Kapazität und Beschäftigungsgrad",
    area: "beschaffung-produktion",
    section: "5.5.3",
    explanation: EXPLANATIONS.beschaeftigungsgrad,
    example: G.exampleBeschaeftigung,
    quiz: makeQuiz("beschaeftigungsgrad"),
    practice: G.practiceBeschaeftigung,
    aliases: ["beschaeftigungsgrad", "kapazitaet", "auslastung", "beschaeftigung"],
  },
  {
    id: "kostenverschiebung",
    name: "Verschiebung der kritischen Punkte",
    area: "klr",
    section: "5.5.6",
    explanation: EXPLANATIONS.kostenverschiebung,
    example: G.exampleVerschiebung,
    quiz: makeQuiz("kostenverschiebung"),
    practice: G.practiceVerschiebung,
    aliases: ["verschiebung", "kostenaenderung", "erloesaenderung", "preisaenderung", "kritische punkte verschieben"],
  },
  {
    id: "anpassungsprozesse",
    name: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    section: "5.5.7",
    explanation: EXPLANATIONS.anpassungsprozesse,
    example: G.exampleAnpassung,
    quiz: makeQuiz("anpassungsprozesse"),
    practice: G.practiceAnpassung,
    aliases: ["anpassung", "anpassungsprozesse", "intensitaetsmaessige", "quantitative anpassung", "zeitliche anpassung"],
  },
  {
    id: "zeitliche-anpassung-kosten",
    name: "Kosten bei zeitlicher Anpassung",
    area: "klr",
    section: "5.5.7",
    explanation: EXPLANATIONS["zeitliche-anpassung-kosten"],
    example: G.exampleZeitlicheKosten,
    quiz: makeQuiz("zeitliche-anpassung-kosten"),
    practice: G.practiceZeitlicheKosten,
    aliases: ["ueberstunden", "zusatzauftrag", "lohnzuschlag", "geknickte kostenkurve"],
  },
];

export const TOPIC_BY_ID: Record<string, BuiltinTopic> = Object.fromEntries(TOPICS.map((tp) => [tp.id, tp]));

/** Try to map a free topic name (e.g. from the AI) to a built-in topic. */
export function matchBuiltinTopic(name: string): BuiltinTopic | null {
  const n = name
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
  // Prefer more specific topics first
  const order = ["zeitliche-anpassung-kosten", "gewinnmaximum", "kostenverschiebung", "gewinnschwelle", "gewinnfunktion", "erloesfunktion", "beschaeftigungsgrad", "anpassungsprozesse", "kostenfunktion"];
  for (const id of order) {
    const tp = TOPIC_BY_ID[id];
    if (tp.aliases.some((a) => n.includes(a))) return tp;
  }
  return null;
}

/** Mixed practice across topics (used by "Üben" without a specific topic). */
export function practiceFor(topicId: string, seed: number): PracticeItem | null {
  const tp = TOPIC_BY_ID[topicId];
  if (!tp) return null;
  // every 4th item of a topic is a "explain in your own words" item where available
  if (seed % 4 === 3 && ["gewinnschwelle", "anpassungsprozesse", "gewinnmaximum"].includes(topicId)) {
    const idx = ["gewinnschwelle", "anpassungsprozesse", "gewinnmaximum"].indexOf(topicId);
    return G.practiceDefinition(idx);
  }
  return tp.practice(seed);
}
