// Shared types for the learning content.
// Text fields are "Tex strings": normal text with $inline math$, $$display math$$,
// **bold**, lines starting with "- " as lists and blank lines as paragraph breaks.

export type ModuleId = 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7'

export type ErrorType =
  | 'formel'
  | 'vorzeichen'
  | 'ableitung'
  | 'integration'
  | 'rechen'
  | 'intervall'
  | 'obenunten'
  | 'sachzusammenhang'
  | 'betrag'
  | 'grafik'

export type Answer =
  | { kind: 'num'; value: number; tol?: number; unit?: string; area?: boolean; abs?: boolean }
  | { kind: 'nums'; values: number[]; tol?: number }
  | { kind: 'expr'; expr: string; anti?: boolean; v?: 'x' | 't'; show?: string }
  | { kind: 'choice'; options: string[]; correct: number }
  | { kind: 'tf'; correct: boolean }

export interface KnownError {
  value?: number
  values?: number[]
  expr?: string
  choice?: number
  tf?: boolean
  type: ErrorType
  msg: string
}

export interface Step {
  id: string
  title: string
  /** Phase B: 1. Was machen wir? */
  was: string
  /** 2. Warum machen wir das? */
  warum: string
  /** 3. Welche Formel verwenden wir? */
  formel?: string
  /** 4. Woher kommen die eingesetzten Zahlen? */
  woher?: string
  /** 5. Was bedeutet das Ergebnis? */
  bedeutung?: string
  /** the calculation */
  rechnung: string
  /** question for interactive / independent mode */
  frage?: string
  answer?: Answer
  hints?: string[]
  /** simpler explanation, shown after 3 mistakes */
  alt?: string
  errType?: ErrorType
  known?: KnownError[]
  points?: number
  graph?: GraphSpec
}

export interface Part {
  id: string
  label: string
  frage: string
  steps: Step[]
  ergebnis: string
}

export interface Curve {
  f: (x: number) => number
  color?: string
  label?: string
  from?: number
  to?: number
  dashed?: boolean
}

export interface Area {
  top: (x: number) => number
  bottom?: (x: number) => number
  from: number
  to: number
  color?: string
}

export interface GraphSpec {
  x: [number, number]
  y: [number, number]
  curves: Curve[]
  areas?: Area[]
  points?: { x: number; y: number; label?: string; color?: string }[]
  vlines?: { x: number; label?: string; color?: string }[]
  xLabel?: string
  yLabel?: string
  grid?: [number, number]
  /** interactive tangent / slope explorer on curve index */
  trace?: { curve: number; deriv: (x: number) => number; label?: string }
  caption?: string
  height?: number
}

export interface Task {
  id: string
  module: ModuleId
  original: boolean
  /** original function from the material, but the question was added */
  erweitert?: boolean
  quelle: string
  title: string
  text: string
  graph?: GraphSpec
  parts: Part[]
  hinweis?: string
  zeit?: number
}

export interface Ref {
  task: string
  parts?: string[]
}

export interface ExplainBlock {
  title: string
  text: string
  graph?: GraphSpec
  merke?: string
  check?: { frage: string; answer: Answer; loesung: string }
}

export interface QuizItem {
  id: string
  level: 'leicht' | 'mittel' | 'gln'
  frage: string
  graph?: GraphSpec
  answer: Answer
  loesung: string
  errType: ErrorType
  known?: KnownError[]
  quelle?: string
}

export interface Module {
  id: ModuleId
  nr: number
  title: string
  short: string
  quellen: string
  ziele: string[]
  explain: ExplainBlock[]
  B: Ref[]
  C: Ref[]
  D: Ref[]
  E: Ref[]
  quiz: QuizItem[]
}

export const ERROR_LABEL: Record<ErrorType, string> = {
  formel: 'Formel falsch verwendet',
  vorzeichen: 'Vorzeichenfehler',
  ableitung: 'Ableitungsfehler',
  integration: 'Integrationsfehler',
  rechen: 'Rechenfehler',
  intervall: 'Falsches Intervall / Grenzen',
  obenunten: 'Obere und untere Funktion verwechselt',
  sachzusammenhang: 'Sachzusammenhang falsch gedeutet',
  betrag: 'Orientiertes Integral statt Fläche',
  grafik: 'Graph falsch gedeutet',
}

export const ERROR_TIP: Record<ErrorType, string> = {
  formel: 'Schreibe die Formel immer zuerst allgemein hin, dann setze ein.',
  vorzeichen: 'Setze negative Zahlen immer in Klammern: $(-2)^2 = 4$, aber $-2^2 = -4$.',
  ableitung: 'Potenzregel: Exponent nach vorne, Exponent minus 1. Zahlen ohne x fallen weg.',
  integration: 'Aufleiten: Exponent plus 1, dann durch den neuen Exponenten teilen. Kontrolle: ableiten!',
  rechen: 'Rechne Zwischenergebnisse als Bruch oder mit mindestens 3 Nachkommastellen.',
  intervall: 'Liegt eine Nullstelle oder ein Schnittpunkt im Intervall? Dann Fläche aufteilen!',
  obenunten: 'Prüfe mit einem Testwert, welche Funktion oben liegt – oder nimm einfach den Betrag.',
  sachzusammenhang: 'Änderungsrate ≠ Bestand. Das Integral der Rate ist die Änderung des Bestands.',
  betrag: 'Ein Integral kann negativ sein, eine Fläche nie. Fläche = Betrag des Integrals.',
  grafik: "Nullstelle von f' = waagerechte Tangente von f. Extremum von f' = Wendepunkt von f.",
}
