import type { ModuleId } from './types'

export interface PlanBlock {
  id: string
  title: string
  minutes: number
  prio: 'Pflicht' | 'Wichtig' | 'Wenn Zeit'
  module?: ModuleId
  link: string
  what: string
}

// Plan for the evening before the exam (about 7 hours in total if done completely).
// Order: foundations first (derivatives), then topics that build on each other.
export const PLAN: PlanBlock[] = [
  { id: 'p1', title: 'Grundlagen: Ableiten und Aufleiten', minutes: 20, prio: 'Pflicht', link: 'uebungen', what: 'Übungen „Ableiten“ und „Stammfunktion“ je 3×, bis es ohne Fehler klappt.' },
  { id: 'p2', title: 'Modul 1: Grafisches Ableiten', minutes: 40, prio: 'Pflicht', module: 'm1', link: 'modul-m1', what: 'Erklärung lesen, ILA 1 und ILA 8 durcharbeiten, Test.' },
  { id: 'p3', title: 'Modul 3: Extrempunkte und Sattelpunkt', minutes: 40, prio: 'Pflicht', module: 'm3', link: 'modul-m3', what: 'Fahrplan Extrempunkte sicher können. Sattelpunkt-Bedingungen merken.' },
  { id: 'p4', title: 'Modul 4: Tangenten und Normalen', minutes: 30, prio: 'Pflicht', module: 'm4', link: 'modul-m4', what: 'Tangentenformel auswendig, Normale = negativer Kehrwert.' },
  { id: 'p5', title: 'Modul 5: Steigungswinkel', minutes: 25, prio: 'Wichtig', module: 'm5', link: 'modul-m5', what: 'arctan, Rechner auf DEG, steilste Stelle = Wendestelle.' },
  { id: 'p6', title: 'Modul 2: Kurvendiskussion und Nullstellenform', minutes: 35, prio: 'Wichtig', module: 'm2', link: 'modul-m2', what: 'Carport-Aufgabe komplett, Ausmultiplizieren üben.' },
  { id: 'p7', title: 'Modul 6: Integralrechnung', minutes: 60, prio: 'Pflicht', module: 'm6', link: 'modul-m6', what: 'Integral ≠ Fläche! Änderungsrate und Bestand (Aktie, Wasserbecken).' },
  { id: 'p8', title: 'Modul 7: Flächen zwischen Graphen', minutes: 45, prio: 'Pflicht', module: 'm7', link: 'modul-m7', what: 'Fahrplan in 5 Schritten. Script S. 109–113 komplett.' },
  { id: 'p9', title: 'GLN-Prüfungssimulation', minutes: 90, prio: 'Wichtig', link: 'pruefung', what: 'Variante A (Originale) unter Zeitdruck. Danach Fehler ansehen.' },
  { id: 'p10', title: 'Fehler-Wiederholung', minutes: 30, prio: 'Pflicht', link: 'fehler', what: 'Alle offenen Fehler mit den Wiederholungsaufgaben üben.' },
  { id: 'p11', title: 'Morgen früh: Formeln + Kurztest', minutes: 20, prio: 'Wenn Zeit', link: 'formeln', what: 'Formelsammlung durchlesen, dann Kurztest (Variante C). Nichts Neues mehr lernen!' },
]
