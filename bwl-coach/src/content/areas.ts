import type { AreaId } from "../data/types";

export interface Area {
  id: AreaId;
  name: string;
  short: string;
  color: string; // accent color for badges/bars
  topics: string[]; // suggested sub-topics for "Lernen"
}

export const AREAS: Area[] = [
  {
    id: "klr",
    name: "Kosten- und Leistungsrechnung",
    short: "KLR",
    color: "#6366f1",
    topics: [
      "Lineare Kostenfunktion",
      "Erlösfunktion",
      "Gewinnfunktion",
      "Gewinnschwelle (Break-Even-Point)",
      "Gewinnmaximum und Stückkostenminimum",
      "Verschiebung der kritischen Punkte",
      "Kosten bei zeitlicher Anpassung",
      "Fixe und variable Kosten",
      "Sprungfixe Kosten",
      "Nutz- und Leerkosten",
      "Grenzkosten und Stückkosten",
      "Deckungsbeitragsrechnung",
      "Mathematische Kostenauflösung",
    ],
  },
  {
    id: "beschaffung-produktion",
    name: "Beschaffung und Produktion",
    short: "Prod.",
    color: "#0ea5e9",
    topics: [
      "Betriebliche Anpassungsprozesse",
      "Kapazität und Beschäftigungsgrad",
      "Fertigungsarten",
      "Produktionsfunktion",
      "Optimale Bestellmenge",
      "ABC-Analyse",
      "Qualitätsmanagement",
      "Rationalisierung und Outsourcing",
    ],
  },
  {
    id: "rechnungswesen",
    name: "Rechnungswesen",
    short: "ReWe",
    color: "#8b5cf6",
    topics: ["Aufgaben des Rechnungswesens", "Kosten und Aufwand", "Leistung und Ertrag", "Abgrenzungsrechnung"],
  },
  {
    id: "buchfuehrung",
    name: "Buchführung",
    short: "Buchf.",
    color: "#a855f7",
    topics: ["Buchungssätze", "Bestandskonten", "Erfolgskonten", "Umsatzsteuer", "Abschreibungen"],
  },
  {
    id: "bilanz-guv",
    name: "Bilanz und GuV",
    short: "Bilanz",
    color: "#d946ef",
    topics: ["Aufbau der Bilanz", "Gewinn- und Verlustrechnung", "Inventur und Inventar", "Bilanzanalyse"],
  },
  {
    id: "finanzierung",
    name: "Finanzierung",
    short: "Finanz.",
    color: "#ec4899",
    topics: ["Eigen- und Fremdfinanzierung", "Kredite und Darlehen", "Leasing", "Factoring"],
  },
  {
    id: "investition",
    name: "Investitionsrechnung",
    short: "Invest.",
    color: "#f43f5e",
    topics: ["Kostenvergleichsrechnung", "Gewinnvergleichsrechnung", "Rentabilitätsrechnung", "Amortisationsrechnung", "Kapitalwertmethode"],
  },
  {
    id: "marketing",
    name: "Marketing",
    short: "Mark.",
    color: "#f97316",
    topics: ["Marketing-Mix (4P)", "Marktforschung", "Produktlebenszyklus", "Preispolitik", "Kommunikationspolitik"],
  },
  {
    id: "personal",
    name: "Personalwirtschaft",
    short: "Personal",
    color: "#f59e0b",
    topics: ["Personalbedarfsplanung", "Entlohnungsformen", "Lohnabrechnung", "Arbeitsrecht-Grundlagen"],
  },
  {
    id: "unternehmensfuehrung",
    name: "Unternehmensführung",
    short: "Führung",
    color: "#84cc16",
    topics: ["Unternehmensziele", "Führungsstile", "Organisation (Aufbau/Ablauf)", "Rechtsformen"],
  },
  {
    id: "kennzahlen",
    name: "Wirtschaftliche Kennzahlen",
    short: "Kennz.",
    color: "#22c55e",
    topics: ["Produktivität", "Wirtschaftlichkeit", "Rentabilität", "Liquidität"],
  },
  {
    id: "kalkulation",
    name: "Kalkulation",
    short: "Kalk.",
    color: "#14b8a6",
    topics: ["Zuschlagskalkulation", "Handelskalkulation", "Divisionskalkulation", "Maschinenstundensatz"],
  },
  {
    id: "zinsrechnung",
    name: "Zinsrechnung",
    short: "Zinsen",
    color: "#06b6d4",
    topics: ["Einfache Zinsrechnung", "Zinseszins", "Effektivzins", "Skonto als Zins"],
  },
  {
    id: "sonstiges",
    name: "Weitere Themen",
    short: "Sonst.",
    color: "#64748b",
    topics: [],
  },
];

export const AREA_BY_ID: Record<AreaId, Area> = Object.fromEntries(AREAS.map((a) => [a.id, a])) as Record<AreaId, Area>;

export const AREA_IDS = AREAS.map((a) => a.id);

export function areaName(id: AreaId | string): string {
  return AREA_BY_ID[id as AreaId]?.name ?? "Weitere Themen";
}

export function normalizeArea(raw: string | undefined | null): AreaId {
  if (!raw) return "sonstiges";
  const s = raw.toLowerCase();
  if ((AREA_IDS as string[]).includes(s)) return s as AreaId;
  const map: [RegExp, AreaId][] = [
    [/kosten|leistungsrechnung|klr|break|gewinnschwelle|deckungsbeitrag/, "klr"],
    [/produktion|beschaffung|fertigung|anpassung|kapazit|lager|bestell/, "beschaffung-produktion"],
    [/buchf|buchung|konto|konten/, "buchfuehrung"],
    [/bilanz|guv|gewinn- und verlust/, "bilanz-guv"],
    [/finanzier|kredit|leasing|factoring/, "finanzierung"],
    [/investition|amortisation|kapitalwert/, "investition"],
    [/marketing|markt|preispolitik|werbung/, "marketing"],
    [/personal|lohn|gehalt|mitarbeiter/, "personal"],
    [/führung|fuehrung|organisation|unternehmensziel|rechtsform/, "unternehmensfuehrung"],
    [/kennzahl|rentabilit|produktivit|wirtschaftlichkeit|liquidit/, "kennzahlen"],
    [/kalkulation|zuschlag/, "kalkulation"],
    [/zins/, "zinsrechnung"],
    [/rechnungswesen/, "rechnungswesen"],
  ];
  for (const [re, id] of map) if (re.test(s)) return id;
  return "sonstiges";
}
