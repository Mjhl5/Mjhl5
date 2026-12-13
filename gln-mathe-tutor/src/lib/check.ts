import type { Answer, ErrorType, KnownError } from '../data/types'
import { compile, parseNumber, parseNumberList, sameFunction } from './expr'

export interface CheckResult {
  ok: boolean
  /** input could not be read – not counted as a mistake */
  invalid?: boolean
  empty?: boolean
  type?: ErrorType
  msg?: string
  /** correct but rounded rather roughly */
  rounded?: boolean
}

export function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '–'
  const r = Math.round(n * 10 ** digits) / 10 ** digits
  return r.toLocaleString('de-DE', { maximumFractionDigits: digits })
}

export function defaultTol(v: number): number {
  return Math.max(0.011, 0.002 * Math.abs(v))
}

export function answerText(a: Answer): string {
  switch (a.kind) {
    case 'num':
      return fmt(a.value, 3) + (a.unit ? ' ' + a.unit : '')
    case 'nums':
      return a.values.map((v) => fmt(v, 3)).join('; ')
    case 'expr':
      return a.show ?? a.expr
    case 'choice':
      return a.options[a.correct]
    case 'tf':
      return a.correct ? 'wahr' : 'falsch'
  }
}

export const INPUT_HELP: Record<Answer['kind'], string> = {
  num: 'Zahl eingeben, z. B. 4,5 oder 7/26 oder -3',
  nums: 'Mehrere Werte mit Semikolon trennen, z. B. -2; 1',
  expr: 'Term eingeben, z. B. -1/12x^3 + x^2 - 3x',
  choice: '',
  tf: '',
}

function near(u: number, v: number, tol: number) {
  return Math.abs(u - v) <= tol
}

function matchKnownNum(u: number, known: KnownError[] | undefined, tol: number) {
  return known?.find((k) => k.value !== undefined && near(u, k.value, Math.max(tol, defaultTol(k.value))))
}

export function check(
  a: Answer,
  input: string,
  opts: { errType?: ErrorType; known?: KnownError[] } = {},
): CheckResult {
  const fallback: ErrorType = opts.errType ?? 'rechen'
  if (a.kind === 'choice' || a.kind === 'tf') {
    if (input === '') return { ok: false, empty: true }
    if (a.kind === 'tf') {
      const val = input === 'wahr'
      if (val === a.correct) return { ok: true }
      const k = opts.known?.find((e) => e.tf === val)
      return { ok: false, type: k?.type ?? fallback, msg: k?.msg }
    }
    const idx = Number(input)
    if (idx === a.correct) return { ok: true }
    const k = opts.known?.find((e) => e.choice === idx)
    return { ok: false, type: k?.type ?? fallback, msg: k?.msg }
  }

  if (input.trim() === '') return { ok: false, empty: true }

  if (a.kind === 'num') {
    const raw = parseNumber(input)
    const u = raw !== null && a.abs ? Math.abs(raw) : raw
    if (u === null)
      return { ok: false, invalid: true, msg: 'Das kann ich nicht lesen. Beispiel: 4,5 oder 7/26 oder -0,25' }
    const v = a.value
    const tol = a.tol ?? defaultTol(v)
    if (near(u, v, tol)) return { ok: true }
    // accept a rough rounding (0.6 %) but say so
    if (a.tol === undefined && v !== 0 && Math.abs(u - v) / Math.abs(v) <= 0.006)
      return { ok: true, rounded: true, msg: `Richtig gerundet. Genauer: ${fmt(v, 3)}` }
    const k = matchKnownNum(u, opts.known, tol)
    if (k) return { ok: false, type: k.type, msg: k.msg }
    if (v !== 0 && near(u, -v, tol)) {
      if (a.area || u < 0)
        return a.area
          ? {
              ok: false,
              type: 'betrag',
              msg: 'Der Betrag stimmt, aber eine Fläche ist nie negativ. Nimm den Betrag des Integrals.',
            }
          : { ok: false, type: 'vorzeichen', msg: 'Fast! Nur das Vorzeichen ist falsch.' }
      return { ok: false, type: 'vorzeichen', msg: 'Fast! Nur das Vorzeichen ist falsch.' }
    }
    if (v !== 0 && (near(u, v * 10, tol * 10) || near(u, v / 10, tol / 10)))
      return { ok: false, type: 'rechen', msg: 'Die Ziffern stimmen, aber das Komma sitzt falsch.' }
    return { ok: false, type: fallback }
  }

  if (a.kind === 'nums') {
    const us = parseNumberList(input)
    if (!us)
      return { ok: false, invalid: true, msg: 'Das kann ich nicht lesen. Mehrere Werte mit Semikolon trennen: -2; 1' }
    const tol = a.tol ?? 0.011
    const rest = [...us]
    let hits = 0
    for (const v of a.values) {
      const i = rest.findIndex((u) => near(u, v, Math.max(tol, defaultTol(v))))
      if (i >= 0) {
        hits++
        rest.splice(i, 1)
      }
    }
    if (hits === a.values.length && rest.length === 0) return { ok: true }
    const k = opts.known?.find(
      (e) =>
        e.values &&
        e.values.length === us.length &&
        e.values.every((v) => us.some((u) => near(u, v, Math.max(tol, defaultTol(v))))),
    )
    if (k) return { ok: false, type: k.type, msg: k.msg }
    if (hits === us.length && hits < a.values.length)
      return {
        ok: false,
        type: fallback,
        msg: `Deine Werte stimmen, aber es fehlen ${a.values.length - hits} Lösung(en).`,
      }
    if (hits === a.values.length && rest.length > 0)
      return { ok: false, type: fallback, msg: 'Die richtigen Werte sind dabei, aber auch falsche.' }
    if (us.length === a.values.length && us.every((u) => a.values.some((v) => near(u, -v, tol))))
      return { ok: false, type: 'vorzeichen', msg: 'Die Beträge stimmen, die Vorzeichen nicht.' }
    return { ok: false, type: fallback }
  }

  // expression
  const user = compile(input)
  const exp = compile(a.expr)
  if (!exp) throw new Error('Bad expected expression ' + a.expr)
  if (!user)
    return {
      ok: false,
      invalid: true,
      msg: 'Das kann ich nicht lesen. Beispiel: -1/4x^3 + 2x - 3 (Potenz mit ^, Bruch mit /)',
    }
  if (sameFunction(user, exp, !!a.anti)) {
    return { ok: true }
  }
  for (const k of opts.known ?? []) {
    if (!k.expr) continue
    const ke = compile(k.expr)
    if (ke && sameFunction(user, ke, !!a.anti)) return { ok: false, type: k.type, msg: k.msg }
  }
  const neg = compile(`-(${a.expr})`)
  if (neg && sameFunction(user, neg, !!a.anti))
    return { ok: false, type: 'vorzeichen', msg: 'Fast! Das Vorzeichen des ganzen Terms ist falsch.' }
  if (!user.hasVar) return { ok: false, type: fallback, msg: `In deinem Term fehlt die Variable ${a.v ?? 'x'}.` }
  return { ok: false, type: fallback }
}
