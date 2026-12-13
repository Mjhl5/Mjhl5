// Random exercise generators ("Übungen"). Every solution is computed exactly
// with fractions (Poly/Frac). Each drill also carries an independent numerical
// self-check (chk) that is run thousands of times in the test suite.
import type { Answer, ErrorType, GraphSpec, KnownError, ModuleId } from './types'
import { F, Frac, P, Poly, pick, randInt, texFracDec, texNum } from '../lib/poly'
import { C } from './fns'
import { check } from '../lib/check'

export interface DrillStep {
  frage: string
  answer: Answer
  errType: ErrorType
  known?: KnownError[]
  tipp?: string
}

export interface Drill {
  text: string
  graph?: GraphSpec
  steps: DrillStep[]
  loesung: string
  chk: () => boolean
}

export interface Generator {
  id: string
  title: string
  module: ModuleId
  desc: string
  make: (rnd?: () => number) => Drill
}

type R = () => number

// ── numeric helpers (independent of the exact computation) ──
const nd = (f: (x: number) => number, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h)
function integ(f: (x: number) => number, a: number, b: number, n = 4000) {
  // composite Simpson
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2)
  return (s * h) / 3
}
const absInteg = (f: (x: number) => number, a: number, b: number, n = 20000) => {
  const h = (b - a) / n
  let s = 0
  for (let i = 0; i < n; i++) s += Math.abs(f(a + (i + 0.5) * h))
  return s * h
}
const close = (a: number, b: number, tol = 1e-5) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b))
const deg = (m: number) => (Math.atan(m) * 180) / Math.PI

const nz = (a: number, b: number, rnd: R) => {
  let v = 0
  while (v === 0) v = randInt(a, b, rnd)
  return v
}
const LEAD = [F(1), F(-1), F(2), F(-2), F(1, 2), F(-1, 2), F(1, 3), F(-1, 3), F(1, 4), F(-1, 4)]
const fx = (p: Poly, name = 'f', v = 'x') => `${name}(${v}) = ${p.tex(v)}`
const ftxt = (f: Frac) => texFracDec(f, 3)
const paren = (f: Frac | number) => {
  const v = typeof f === 'number' ? F(f) : f
  return v.n < 0 ? `(${v.tex()})` : v.tex()
}

function viewFor(fns: ((x: number) => number)[], x: [number, number], pad = 1): GraphSpec['y'] {
  let lo = Infinity
  let hi = -Infinity
  for (const f of fns)
    for (let i = 0; i <= 100; i++) {
      const y = f(x[0] + ((x[1] - x[0]) * i) / 100)
      if (Number.isFinite(y)) {
        lo = Math.min(lo, y)
        hi = Math.max(hi, y)
      }
    }
  lo = Math.min(lo, 0)
  hi = Math.max(hi, 0)
  const span = Math.max(hi - lo, 2)
  return [Math.floor(lo - span * 0.08 - pad * 0.2), Math.ceil(hi + span * 0.08 + pad * 0.2)]
}
const gridFor = (span: number): number => (span > 30 ? 5 : span > 14 ? 2 : span > 6 ? 1 : 0.5)

function randPoly(rnd: R, degree: number, maxC = 5): Poly {
  const c: Frac[] = []
  for (let i = 0; i < degree; i++) c.push(F(randInt(-maxC, maxC, rnd)))
  c.push(pick(LEAD, rnd))
  return new Poly(c)
}

// ═════════════════════════════════ generators ═════════════════════════════════

const ableitung: Generator = {
  id: 'ableitung',
  title: 'Ableiten',
  module: 'm3',
  desc: "f'(x) und f''(x) mit der Potenzregel",
  make(rnd = Math.random) {
    const f = randPoly(rnd, pick([3, 3, 4], rnd))
    const d1 = f.deriv()
    const d2 = d1.deriv()
    const known: KnownError[] = []
    if (!f.c[0].isZero())
      known.push({ expr: d1.add(P(f.c[0])).txt(), type: 'ableitung', msg: 'Die Zahl ohne $x$ fällt beim Ableiten weg.' })
    known.push({ expr: f.anti().txt(), type: 'ableitung', msg: 'Das ist aufgeleitet. Ableiten: Exponent nach vorne, Exponent minus 1.' })
    return {
      text: `Gegeben ist $${fx(f)}$.`,
      steps: [
        {
          frage: "Bilde $f'(x)$.",
          answer: { kind: 'expr', expr: d1.txt() },
          errType: 'ableitung',
          known,
          tipp: 'Potenzregel: $x^n \\to n \\cdot x^{n-1}$. Die Zahl ohne $x$ fällt weg.',
        },
        {
          frage: "Bilde $f''(x)$.",
          answer: { kind: 'expr', expr: d2.txt() },
          errType: 'ableitung',
          tipp: "Leite $f'(x)$ noch einmal ab.",
        },
      ],
      loesung: `Jeden Summanden einzeln ableiten (Exponent nach vorne, Exponent minus 1):\n$$f'(x) = ${d1.tex()}$$\n$$f''(x) = ${d2.tex()}$$`,
      chk: () => [-2.3, -0.7, 0.4, 1.9].every((x) => close(d1.num(x), nd(f.fn(), x), 1e-4) && close(d2.num(x), nd(d1.fn(), x), 1e-4)),
    }
  },
}

const stamm: Generator = {
  id: 'stamm',
  title: 'Stammfunktion',
  module: 'm6',
  desc: 'Aufleiten und C bestimmen',
  make(rnd = Math.random) {
    const f = new Poly([F(randInt(-6, 6, rnd)), F(randInt(-6, 6, rnd)), F(nz(-4, 4, rnd) * 3), ...(rnd() < 0.5 ? [F(nz(-3, 3, rnd) * 4)] : [])])
    const Fp = f.anti()
    const x0 = pick([0, 1, 2], rnd)
    const y0 = randInt(-4, 6, rnd)
    const Cc = F(y0).sub(Fp.at(x0))
    return {
      text: `Gegeben ist $${fx(f)}$.`,
      steps: [
        {
          frage: 'Gib eine Stammfunktion $F(x)$ an.',
          answer: { kind: 'expr', expr: Fp.txt(), anti: true },
          errType: 'integration',
          known: [{ expr: f.deriv().txt(), type: 'integration', msg: 'Das ist abgeleitet. Aufleiten: Exponent + 1, durch den neuen Exponenten teilen.' }],
          tipp: 'Aufleiten: $x^n \\to \\frac{1}{n+1}x^{n+1}$. Probe: Ableiten muss $f$ ergeben.',
        },
        {
          frage: `Die Stammfunktion soll durch den Punkt $P(${x0}|${y0})$ gehen. Bestimme $C$.`,
          answer: { kind: 'num', value: Cc.val() },
          errType: 'rechen',
          tipp: `Setze $x = ${x0}$ in $F(x) + C$ ein und setze das gleich $${y0}$.`,
        },
      ],
      loesung: `$$F(x) = ${Fp.tex()} + C$$\nPunkt einsetzen: $F(${x0}) + C = ${y0}$ → $${Fp.at(x0).tex()} + C = ${y0}$ → $C = ${ftxt(Cc)}$.`,
      chk: () =>
        [-1.7, 0.3, 2.2].every((x) => close(nd(Fp.fn(), x), f.num(x), 1e-4)) && close(Fp.num(x0) + Cc.val(), y0, 1e-9),
    }
  },
}

const integral: Generator = {
  id: 'integral',
  title: 'Bestimmtes Integral',
  module: 'm6',
  desc: '∫ f(x) dx = F(b) − F(a)',
  make(rnd = Math.random) {
    const f = new Poly([F(randInt(-5, 5, rnd)), F(randInt(-4, 4, rnd)), F(nz(-3, 3, rnd) * 3)])
    const a = randInt(-3, 1, rnd)
    const b = a + randInt(1, 3, rnd)
    const Fp = f.anti()
    const Fa = Fp.at(a)
    const Fb = Fp.at(b)
    const val = Fb.sub(Fa)
    const known: KnownError[] = []
    if (Math.abs(Fa.val()) > 0.05) {
      known.push({ value: Fb.val(), type: 'formel', msg: 'Du hast nur $F(b)$ berechnet. Es fehlt: $- F(a)$.' })
      known.push({ value: Fb.add(Fa).val(), type: 'vorzeichen', msg: 'Es heißt $F(b) \\mathbf{-} F(a)$. Setze $F(a)$ in Klammern.' })
    }
    return {
      text: `Berechne $\\displaystyle\\int_{${a}}^{${b}} \\left(${f.tex()}\\right)dx$.`,
      steps: [
        {
          frage: 'Gib eine Stammfunktion $F(x)$ an.',
          answer: { kind: 'expr', expr: Fp.txt(), anti: true },
          errType: 'integration',
        },
        {
          frage: 'Berechne den Wert des Integrals.',
          answer: { kind: 'num', value: val.val() },
          errType: 'rechen',
          known,
          tipp: `Rechne $F(${b})$ und $F(${paren(a)})$ getrennt aus, dann $F(${b}) - F(${paren(a)})$.`,
        },
      ],
      loesung: `$$F(x) = ${Fp.tex()}$$\n$F(${b}) = ${Fb.tex()}$, $F(${a}) = ${Fa.tex()}$\n$$\\int_{${a}}^{${b}} f(x)\\,dx = ${Fb.tex()} - ${paren(Fa)} = ${ftxt(val)}$$`,
      chk: () => close(integ(f.fn(), a, b), val.val(), 1e-6),
    }
  },
}

const flaecheAchse: Generator = {
  id: 'flaeche-achse',
  title: 'Fläche mit der x-Achse',
  module: 'm6',
  desc: 'Nullstellen, aufteilen, Beträge addieren',
  make(rnd = Math.random) {
    const s = pick([F(1), F(-1), F(1, 2), F(-1, 2)], rnd)
    const r1 = randInt(-3, 1, rnd)
    const r2 = r1 + randInt(2, 4, rnd)
    const f = P(r1 * r2, -(r1 + r2), 1).scale(s)
    const split = rnd() < 0.6
    let a = r1
    let b = r2
    if (split) {
      if (rnd() < 0.5) a = r1 - randInt(1, 2, rnd)
      else b = r2 + randInt(1, 2, rnd)
    }
    const pts = [a, ...[r1, r2].filter((r) => r > a && r < b), b]
    const parts = pts.slice(1).map((p, i) => f.integral(pts[i], p))
    const area = parts.reduce((acc, p) => acc.add(p.abs()), F(0))
    const whole = f.integral(a, b)
    const known: KnownError[] = []
    if (split && Math.abs(whole.val() - area.val()) > 0.05)
      known.push({ value: Math.abs(whole.val()), type: 'intervall', msg: `Im Intervall liegt eine Nullstelle. Teile dort auf und addiere die **Beträge**!` })
    const lo = Math.min(a, r1) - 1
    const hi = Math.max(b, r2) + 1
    const fn = f.fn()
    const y = viewFor([fn], [lo, hi])
    return {
      text: split
        ? `Gegeben ist $${fx(f)}$. Berechne den Inhalt der Fläche, die der Graph von $f$ im Intervall $[${a}; ${b}]$ mit der x-Achse einschließt.`
        : `Gegeben ist $${fx(f)}$. Berechne den Inhalt der Fläche, die der Graph von $f$ mit der x-Achse einschließt.`,
      graph: {
        x: [lo, hi],
        y,
        grid: [1, gridFor(y[1] - y[0])],
        curves: [{ f: fn, color: C.f, label: 'f' }],
        areas: pts.slice(1).map((p, i) => ({
          top: (x: number) => Math.max(fn(x), 0),
          bottom: (x: number) => Math.min(fn(x), 0),
          from: pts[i],
          to: p,
          color: i % 2 ? C.area2 : C.area,
        })),
      },
      steps: [
        {
          frage: 'Berechne die Nullstellen von $f$.',
          answer: { kind: 'nums', values: [r1, r2] },
          errType: 'rechen',
          tipp: 'Setze $f(x) = 0$. Teile durch den Faktor vor $x^2$, dann pq-Formel.',
        },
        {
          frage: 'Wie groß ist die Fläche (in FE)?',
          answer: { kind: 'num', value: area.val(), area: true },
          errType: split ? 'intervall' : 'betrag',
          known,
          tipp: split ? 'Liegt eine Nullstelle im Intervall? Dann aufteilen!' : 'Integral zwischen den Nullstellen, dann Betrag.',
        },
      ],
      loesung:
        `Nullstellen: $x_1 = ${r1}$, $x_2 = ${r2}$. Stammfunktion: $F(x) = ${f.anti().tex()}$.\n` +
        pts
          .slice(1)
          .map((p, i) => `$\\int_{${pts[i]}}^{${p}} f(x)\\,dx = ${ftxt(parts[i])}$`)
          .join('\n') +
        `\n$$A = ${parts.map((p) => `\\left|${p.tex()}\\right|`).join(' + ')} = ${ftxt(area)} \\text{ FE}$$`,
      chk: () => close(absInteg(fn, a, b), area.val(), 1e-4) && close(fn(r1), 0, 1e-9) && close(fn(r2), 0, 1e-9),
    }
  },
}

const flaecheZwei: Generator = {
  id: 'flaeche-zwei',
  title: 'Fläche zwischen zwei Graphen',
  module: 'm7',
  desc: 'Schnittstellen, oben/unten, Fläche',
  make(rnd = Math.random) {
    const s = pick([F(1), F(-1), F(1, 2), F(-1, 2)], rnd)
    const p = randInt(-3, 1, rnd)
    const q = p + randInt(2, 4, rnd)
    const d = P(p * q, -(p + q), 1).scale(s)
    const g = P(randInt(-3, 3, rnd), randInt(-2, 2, rnd))
    const f = g.add(d)
    const area = d.integral(p, q).abs()
    const fOben = s.n < 0
    const fn = f.fn()
    const gn = g.fn()
    const xr: [number, number] = [p - 1.5, q + 1.5]
    const y = viewFor([fn, gn], xr)
    return {
      text: `Gegeben sind $${fx(f)}$ und $${fx(g, 'g')}$. Berechne den Inhalt der Fläche zwischen den Graphen.`,
      graph: {
        x: xr,
        y,
        grid: [1, gridFor(y[1] - y[0])],
        curves: [
          { f: fn, color: C.f, label: 'f' },
          { f: gn, color: C.g, label: 'g' },
        ],
      },
      steps: [
        {
          frage: 'Berechne die Schnittstellen von $f$ und $g$.',
          answer: { kind: 'nums', values: [p, q] },
          errType: 'rechen',
          tipp: 'Setze $f(x) = g(x)$, bringe alles auf eine Seite: $d(x) = f(x) - g(x) = 0$.',
        },
        {
          frage: 'Welche Funktion liegt zwischen den Schnittstellen oben?',
          answer: { kind: 'choice', options: ['f', 'g'], correct: fOben ? 0 : 1 },
          errType: 'obenunten',
          tipp: `Setze einen Testwert zwischen ${p} und ${q} in beide Funktionen ein.`,
        },
        {
          frage: 'Wie groß ist die Fläche (in FE)?',
          answer: { kind: 'num', value: area.val(), area: true },
          errType: 'integration',
        },
      ],
      loesung:
        `$d(x) = f(x) - g(x) = ${d.tex()}$\n` +
        `Schnittstellen: $d(x) = 0 \\Rightarrow x_1 = ${p}$, $x_2 = ${q}$.\n` +
        `Testwert $x = ${texNum((p + q) / 2, 1)}$: $f = ${texNum(fn((p + q) / 2), 3)}$, $g = ${texNum(gn((p + q) / 2), 3)}$ → **${fOben ? 'f' : 'g'}** liegt oben.\n` +
        `$D(x) = ${d.anti().tex()}$\n$$\\int_{${p}}^{${q}} d(x)\\,dx = ${ftxt(d.integral(p, q))} \\Rightarrow A = ${ftxt(area)} \\text{ FE}$$`,
      chk: () =>
        close(fn(p), gn(p), 1e-9) &&
        close(fn(q), gn(q), 1e-9) &&
        close(absInteg((x) => fn(x) - gn(x), p, q), area.val(), 1e-4) &&
        fn((p + q) / 2) > gn((p + q) / 2) === fOben,
    }
  },
}

const winkel: Generator = {
  id: 'winkel',
  title: 'Steigungswinkel',
  module: 'm5',
  desc: "f'(x₀), dann α = arctan(m)",
  make(rnd = Math.random) {
    let f: Poly
    let x0: number
    let m: Frac
    do {
      f = randPoly(rnd, pick([2, 3], rnd), 3)
      x0 = randInt(-2, 2, rnd)
      m = f.deriv().at(x0)
    } while (m.isZero() || Math.abs(m.val()) > 12)
    const neg = m.n < 0
    const alpha = deg(m.val())
    const known: KnownError[] = [
      { value: Math.atan(m.val()), type: 'formel', msg: 'Das ist das Bogenmaß. Stelle den Taschenrechner auf **DEG** (Grad).' },
    ]
    const fv = f.at(x0).val()
    if (Math.abs(fv - m.val()) > 0.05)
      known.push({ value: neg ? Math.abs(deg(fv)) : deg(fv), type: 'formel', msg: "Du hast $f(x_0)$ statt $f'(x_0)$ benutzt. Der Winkel kommt von der **Steigung**." })
    return {
      text: `Gegeben ist $${fx(f)}$.`,
      steps: [
        {
          frage: `Berechne die Steigung $f'(${x0})$.`,
          answer: { kind: 'num', value: m.val() },
          errType: 'ableitung',
        },
        {
          frage: neg
            ? `Bei $x = ${x0}$ fällt der Graph. Wie groß ist der Neigungswinkel (Betrag, in Grad)?`
            : `Wie groß ist der Steigungswinkel bei $x = ${x0}$ (in Grad)?`,
          answer: { kind: 'num', value: neg ? Math.abs(alpha) : alpha, tol: 0.06, abs: neg },
          errType: 'formel',
          known,
          tipp: '$\\alpha = \\arctan(m)$, Rechner auf DEG.',
        },
      ],
      loesung: `$f'(x) = ${f.deriv().tex()}$\n$f'(${x0}) = ${ftxt(m)}$\n$$\\alpha = \\arctan(${texNum(m.val(), 4)}) \\approx ${texNum(alpha, 2)}°$$${neg ? `\nNeigungswinkel (Betrag): $${texNum(Math.abs(alpha), 2)}°$` : ''}`,
      chk: () => close(Math.tan((alpha * Math.PI) / 180), nd(f.fn(), x0), 1e-4),
    }
  },
}

const tangente: Generator = {
  id: 'tangente',
  title: 'Tangente',
  module: 'm4',
  desc: 't(x) = f′(x₀)(x − x₀) + f(x₀)',
  make(rnd = Math.random) {
    const f = randPoly(rnd, pick([2, 3], rnd), 3)
    const x0 = randInt(-2, 2, rnd)
    const y0 = f.at(x0)
    const m = f.deriv().at(x0)
    const t = P(y0.sub(m.mul(x0)), m)
    const known: KnownError[] = []
    if (x0 !== 0) known.push({ expr: P(y0, m).txt(), type: 'formel', msg: 'Du hast $(x - x_0)$ vergessen. Richtig: $t(x) = m \\cdot (x - x_0) + f(x_0)$.' })
    const fn = f.fn()
    const xr: [number, number] = [x0 - 3, x0 + 3]
    const y = viewFor([fn], xr)
    return {
      text: `Gegeben ist $${fx(f)}$. Bestimme die Gleichung der Tangente an der Stelle $x_0 = ${x0}$.`,
      steps: [
        { frage: `Berechne $f(${x0})$.`, answer: { kind: 'num', value: y0.val() }, errType: 'rechen' },
        { frage: `Berechne $f'(${x0})$.`, answer: { kind: 'num', value: m.val() }, errType: 'ableitung' },
        {
          frage: 'Gib die Tangentengleichung $t(x)$ an.',
          answer: { kind: 'expr', expr: t.txt() },
          errType: 'formel',
          known,
          tipp: "$t(x) = f'(x_0)(x - x_0) + f(x_0)$, dann ausmultiplizieren.",
        },
      ],
      graph: {
        x: xr,
        y,
        grid: [1, gridFor(y[1] - y[0])],
        curves: [{ f: fn, color: C.f, label: 'f' }],
        points: [{ x: x0, y: y0.val() }],
      },
      loesung: `$f(${x0}) = ${ftxt(y0)}$; $f'(x) = ${f.deriv().tex()}$, $f'(${x0}) = ${ftxt(m)}$\n$$t(x) = ${m.tex()}\\,(x - ${paren(x0)}) + ${paren(y0)} = ${t.tex()}$$`,
      chk: () => close(t.num(x0), fn(x0), 1e-9) && close(nd(fn, x0), m.val(), 1e-4),
    }
  },
}

const normale: Generator = {
  id: 'normale',
  title: 'Normale',
  module: 'm4',
  desc: 'm_n = −1 / f′(x₀)',
  make(rnd = Math.random) {
    let f: Poly
    let x0: number
    let m: Frac
    do {
      f = randPoly(rnd, 2, 3)
      x0 = randInt(-2, 2, rnd)
      m = f.deriv().at(x0)
    } while (m.isZero())
    const y0 = f.at(x0)
    const mn = F(-1).div(m)
    const n = P(y0.sub(mn.mul(x0)), mn)
    return {
      text: `Gegeben ist $${fx(f)}$. Bestimme die Gleichung der Normalen an der Stelle $x_0 = ${x0}$.`,
      steps: [
        { frage: `Berechne die Tangentensteigung $f'(${x0})$.`, answer: { kind: 'num', value: m.val() }, errType: 'ableitung' },
        {
          frage: 'Berechne die Normalensteigung $m_n$.',
          answer: { kind: 'num', value: mn.val() },
          errType: 'formel',
          known: [
            ...(Math.abs(m.val()) !== 1 ? [{ value: -m.val(), type: 'formel' as const, msg: 'Nur das Vorzeichen gewechselt. Du musst auch den **Kehrwert** bilden.' }] : []),
            { value: F(1).div(m).val(), type: 'vorzeichen', msg: 'Kehrwert stimmt, aber das Vorzeichen muss wechseln.' },
          ],
          tipp: '$m_n = -\\frac{1}{m_t}$',
        },
        {
          frage: 'Gib die Normalengleichung $n(x)$ an.',
          answer: { kind: 'expr', expr: n.txt() },
          errType: 'formel',
          tipp: '$n(x) = m_n (x - x_0) + f(x_0)$',
        },
      ],
      loesung: `$f(${x0}) = ${ftxt(y0)}$; $f'(${x0}) = ${ftxt(m)}$\n$m_n = -\\frac{1}{${m.tex()}} = ${ftxt(mn)}$\n$$n(x) = ${mn.tex()}\\,(x - ${paren(x0)}) + ${paren(y0)} = ${n.tex()}$$`,
      chk: () => close(n.num(x0), f.num(x0), 1e-9) && close(nd(f.fn(), x0) * mn.val(), -1, 1e-4),
    }
  },
}

const extrem: Generator = {
  id: 'extrem',
  title: 'Extrempunkte',
  module: 'm3',
  desc: "f' = 0, f'' prüfen, y-Wert",
  make(rnd = Math.random) {
    const a = pick([F(1), F(-1), F(1, 3), F(-1, 3)], rnd)
    const p = randInt(-3, 2, rnd)
    const q = p + pick([2, 3, 4], rnd)
    const c = randInt(-3, 3, rnd)
    // f' = 3a (x-p)(x-q)
    const f = new Poly([F(c), a.mul(3 * p * q), a.mul(F(-3 * (p + q), 2)), a])
    const d1 = f.deriv()
    const hp = a.n > 0 ? p : q
    const yhp = f.at(hp)
    const fn = f.fn()
    const xr: [number, number] = [p - 1.5, q + 1.5]
    const y = viewFor([fn], xr)
    return {
      text: `Gegeben ist $${fx(f)}$.`,
      graph: { x: xr, y, grid: [1, gridFor(y[1] - y[0])], curves: [{ f: fn, color: C.f, label: 'f' }], trace: { curve: 0, deriv: d1.fn() } },
      steps: [
        { frage: "Bilde $f'(x)$.", answer: { kind: 'expr', expr: d1.txt() }, errType: 'ableitung' },
        {
          frage: "Löse $f'(x) = 0$ (Extremstellen).",
          answer: { kind: 'nums', values: [p, q] },
          errType: 'rechen',
          tipp: 'Teile durch den Faktor vor $x^2$, dann pq-Formel.',
        },
        {
          frage: 'An welcher Stelle liegt der **Hochpunkt**?',
          answer: { kind: 'num', value: hp },
          errType: 'formel',
          known: [{ value: hp === p ? q : p, type: 'formel', msg: "Dort ist $f'' > 0$ – das ist der Tiefpunkt." }],
          tipp: "Setze beide Stellen in $f''$ ein. $f'' < 0$ → Hochpunkt.",
        },
        { frage: 'Welchen y-Wert hat der Hochpunkt?', answer: { kind: 'num', value: yhp.val() }, errType: 'rechen', tipp: 'In $f$ (nicht in $f′$) einsetzen.' },
      ],
      loesung:
        `$f'(x) = ${d1.tex()} = 0 \\Rightarrow x_1 = ${p}$, $x_2 = ${q}$\n` +
        `$f''(x) = ${d1.deriv().tex()}$: $f''(${p}) = ${d1.deriv().at(p).tex()}$, $f''(${q}) = ${d1.deriv().at(q).tex()}$\n` +
        `$f''(${hp}) < 0$ → Hochpunkt $H(${hp}|${ftxt(yhp)})$`,
      chk: () =>
        close(nd(fn, p), 0, 1e-4) && close(nd(fn, q), 0, 1e-4) && fn(hp - 0.05) < fn(hp) && fn(hp + 0.05) < fn(hp),
    }
  },
}

const wende: Generator = {
  id: 'wende',
  title: 'Wendepunkt / steilste Stelle',
  module: 'm3',
  desc: "f'' = 0, Wendepunkt, Steigung dort",
  make(rnd = Math.random) {
    const a = pick([F(1), F(-1), F(1, 2), F(-1, 2), F(1, 3)], rnd)
    const xw = randInt(-2, 2, rnd)
    const f = new Poly([F(randInt(-3, 3, rnd)), F(randInt(-4, 4, rnd)), a.mul(-3 * xw), a])
    const d2 = f.deriv().deriv()
    const yw = f.at(xw)
    const mw = f.deriv().at(xw)
    const fn = f.fn()
    const xr: [number, number] = [xw - 3, xw + 3]
    const y = viewFor([fn], xr)
    return {
      text: `Gegeben ist $${fx(f)}$.`,
      graph: { x: xr, y, grid: [1, gridFor(y[1] - y[0])], curves: [{ f: fn, color: C.f, label: 'f' }], trace: { curve: 0, deriv: f.deriv().fn() } },
      steps: [
        { frage: "Bilde $f''(x)$.", answer: { kind: 'expr', expr: d2.txt() }, errType: 'ableitung' },
        { frage: 'Berechne die Wendestelle.', answer: { kind: 'num', value: xw }, errType: 'rechen', tipp: "$f''(x) = 0$ lösen." },
        { frage: 'Berechne den y-Wert des Wendepunkts.', answer: { kind: 'num', value: yw.val() }, errType: 'rechen' },
        {
          frage: 'Wie groß ist die Steigung im Wendepunkt (steilste/flachste Stelle)?',
          answer: { kind: 'num', value: mw.val() },
          errType: 'ableitung',
          tipp: "Setze die Wendestelle in $f'$ ein.",
        },
      ],
      loesung: `$f'(x) = ${f.deriv().tex()}$, $f''(x) = ${d2.tex()}$\n$f''(x) = 0 \\Rightarrow x_W = ${xw}$; $f'''(x) = ${d2.deriv().tex()} \\neq 0$\n$f(${xw}) = ${ftxt(yw)}$ → $W(${xw}|${ftxt(yw)})$\nSteigung: $f'(${xw}) = ${ftxt(mw)}$`,
      chk: () => close(nd((x) => nd(fn, x, 1e-3), xw, 1e-3), 0, 1e-3) && close(nd(fn, xw), mw.val(), 1e-4),
    }
  },
}

const CONTEXTS = [
  { name: 'Wasserbecken', what: 'Wassermenge', unit: 'm³', rate: 'm³ pro Stunde', t: 'Stunden', start: 'Zu Beginn sind', end: 'im Becken' },
  { name: 'Parkhaus', what: 'Anzahl der Autos', unit: 'Autos', rate: 'Autos pro Stunde', t: 'Stunden', start: 'Zu Beginn stehen', end: 'im Parkhaus' },
  { name: 'Aktie', what: 'Kurs', unit: '€', rate: '€ pro Woche', t: 'Wochen', start: 'Der Startkurs beträgt', end: '' },
]

const sachbestand: Generator = {
  id: 'sachbestand',
  title: 'Änderungsrate und Bestand',
  module: 'm6',
  desc: 'Integral der Rate + Anfangsbestand',
  make(rnd = Math.random) {
    const ctx = pick(CONTEXTS, rnd)
    const z = randInt(3, 8, rnd)
    const k = pick([1, 2, 3], rnd) * pick([1, -1], rnd)
    // r(t) = k (z - t)  → positive before z if k > 0
    const r = P(k * z, -k)
    const T = z + randInt(1, 3, rnd)
    const B0 = randInt(4, 12, rnd) * 10
    const change = r.integral(0, T)
    const end = change.add(B0)
    const rn = r.fn()
    const y = viewFor([rn], [0, T])
    return {
      text: `**${ctx.name}:** Die Änderungsrate der ${ctx.what} wird beschrieben durch $r(t) = ${r.tex('t')}$ (in ${ctx.rate}), $t$ in ${ctx.t}. ${ctx.start} ${B0} ${ctx.unit}${ctx.end ? ' ' + ctx.end : ''}.`,
      graph: {
        x: [-0.5, T + 0.5],
        y,
        grid: [1, gridFor(y[1] - y[0])],
        xLabel: `t in ${ctx.t}`,
        curves: [{ f: rn, color: C.d, label: 'r', from: 0, to: T }],
      },
      steps: [
        {
          frage: `Zu welchem Zeitpunkt ist die ${ctx.what} ${k > 0 ? 'am größten' : 'am kleinsten'}?`,
          answer: { kind: 'num', value: z },
          errType: 'sachzusammenhang',
          tipp: `Die Rate wechselt dort das Vorzeichen: $r(t) = 0$.`,
        },
        {
          frage: `Um wie viel ändert sich die ${ctx.what} von $t = 0$ bis $t = ${T}$?`,
          answer: { kind: 'num', value: change.val() },
          errType: 'integration',
          tipp: `Änderung $= \\int_0^{${T}} r(t)\\,dt$.`,
        },
        {
          frage: `Wie groß ist die ${ctx.what} zum Zeitpunkt $t = ${T}$ (in ${ctx.unit})?`,
          answer: { kind: 'num', value: end.val() },
          errType: 'sachzusammenhang',
          known: [
            { value: change.val(), type: 'sachzusammenhang', msg: `Das ist nur die Änderung. Der Anfangsbestand von ${B0} ${ctx.unit} kommt dazu.` },
            ...(Math.abs(r.num(T) - end.val()) > 0.05
              ? [{ value: r.num(T), type: 'sachzusammenhang' as const, msg: `$r(${T})$ ist die Rate zum Zeitpunkt ${T}, nicht der Bestand.` }]
              : []),
          ],
          tipp: 'Bestand = Anfangsbestand + Änderung.',
        },
      ],
      loesung: `$r(t) = 0 \\Rightarrow t = ${z}$. Vorher ist $r ${k > 0 ? '> 0' : '< 0'}$, danach $r ${k > 0 ? '< 0' : '> 0'}$ → bei $t = ${z}$ ${k > 0 ? 'Maximum' : 'Minimum'} der ${ctx.what}.\n$R(t) = ${r.anti().tex('t')}$\n$$\\int_0^{${T}} r(t)\\,dt = ${ftxt(change)}$$\nBestand: $${B0} + ${paren(change)} = ${ftxt(end)}$ ${ctx.unit}`,
      chk: () => close(B0 + integ(rn, 0, T), end.val(), 1e-6) && close(rn(z), 0, 1e-9),
    }
  },
}

const fstrich: Generator = {
  id: 'fstrich',
  title: "Graph von f' deuten",
  module: 'm1',
  desc: "Hoch-, Tief-, Wendepunkte am Graphen von f'",
  make(rnd = Math.random) {
    const s = pick([0.5, -0.5, 1, -1], rnd)
    const p = randInt(-4, 0, rnd)
    const q = p + pick([2, 4, 6], rnd)
    const d = (x: number) => s * (x - p) * (x - q)
    const mid = (p + q) / 2
    // s > 0: at p + → − (HP), at q − → + (TP)
    const hpAt = s > 0 ? p : q
    const tpAt = s > 0 ? q : p
    const pool: { text: string; ok: boolean; why: string }[] = []
    const useHp = rnd() < 0.5
    pool.push(
      useHp
        ? { text: `$f$ hat bei $x = ${hpAt}$ einen Hochpunkt.`, ok: true, why: `Bei $${hpAt}$ wechselt $f'$ von + nach − → Hochpunkt.` }
        : { text: `$f$ hat bei $x = ${tpAt}$ einen Hochpunkt.`, ok: false, why: `Bei $${tpAt}$ wechselt $f'$ von − nach + → **Tiefpunkt**.` },
    )
    const wpOk = rnd() < 0.5
    pool.push(
      wpOk
        ? { text: `$f$ hat bei $x = ${texNum(mid, 1)}$ einen Wendepunkt.`, ok: true, why: `Bei $${texNum(mid, 1)}$ hat $f'$ seinen Scheitel → Wendestelle von $f$.` }
        : { text: `$f$ hat bei $x = ${p}$ einen Wendepunkt.`, ok: false, why: `Bei $${p}$ hat $f'$ eine Nullstelle mit VZW → Extremstelle, keine Wendestelle. Wendestelle ist der Scheitel bei $${texNum(mid, 1)}$.` },
    )
    const steigt = s < 0
    const monoAsk = rnd() < 0.5
    pool.push(
      monoAsk
        ? { text: `$f$ ist im Intervall $[${p}; ${q}]$ streng monoton steigend.`, ok: steigt, why: `Zwischen $${p}$ und $${q}$ ist $f' ${steigt ? '> 0' : '< 0'}$ → $f$ ${steigt ? 'steigt' : 'fällt'}.` }
        : { text: `$f$ ist im Intervall $[${p}; ${q}]$ streng monoton fallend.`, ok: !steigt, why: `Zwischen $${p}$ und $${q}$ ist $f' ${steigt ? '> 0' : '< 0'}$ → $f$ ${steigt ? 'steigt' : 'fällt'}.` },
    )
    const xr: [number, number] = [p - 2, q + 2]
    const y = viewFor([d], xr)
    return {
      text: `Die Abbildung zeigt den Graphen der **Ableitung** $f'$ einer Funktion $f$ (Nullstellen bei $${p}$ und $${q}$). Wahr oder falsch?`,
      graph: { x: xr, y, grid: [1, gridFor(y[1] - y[0])], curves: [{ f: d, color: C.d, label: "f'" }] },
      steps: pool.map((st) => ({ frage: st.text, answer: { kind: 'tf' as const, correct: st.ok }, errType: 'grafik' as const, tipp: 'Wo liegt $f′$ über / unter der x-Achse? Wo wechselt das Vorzeichen?' })),
      loesung: pool.map((st) => `- ${st.text} → **${st.ok ? 'wahr' : 'falsch'}**: ${st.why}`).join('\n'),
      chk: () =>
        d(hpAt - 0.01) > 0 && d(hpAt + 0.01) < 0 && d(tpAt - 0.01) < 0 && d(tpAt + 0.01) > 0 && close(nd(d, mid), 0, 1e-6) && (d(mid) > 0) === steigt,
    }
  },
}

const nullstellenform: Generator = {
  id: 'nullstellenform',
  title: 'Nullstellenform',
  module: 'm2',
  desc: 'Ansatz, a bestimmen, ausmultiplizieren',
  make(rnd = Math.random) {
    const a = pick([F(1), F(-1), F(1, 2), F(-1, 2), F(2), F(1, 4)], rnd)
    const r1 = nz(-3, 3, rnd)
    let r2 = nz(-4, 4, rnd)
    while (r2 === r1) r2 = nz(-4, 4, rnd)
    const doppelt = rnd() < 0.5
    let r3 = nz(-4, 4, rnd)
    while (r3 === r1 || r3 === r2) r3 = nz(-4, 4, rnd)
    const lin = (r: number) => P(-r, 1)
    const base = doppelt ? lin(r1).mul(lin(r1)).mul(lin(r2)) : lin(r1).mul(lin(r2)).mul(lin(r3))
    const f = base.scale(a)
    const y0 = f.at(0)
    const fac = (r: number) => (r < 0 ? `(x + ${-r})` : `(x - ${r})`)
    const ansatz = doppelt ? `a${fac(r1)}^2${fac(r2)}` : `a${fac(r1)}${fac(r2)}${fac(r3)}`
    const desc = doppelt
      ? `berührt die x-Achse bei $x = ${r1}$, schneidet sie bei $x = ${r2}$`
      : `hat die Nullstellen $${r1}$, $${r2}$ und $${r3}$`
    const fn = f.fn()
    const roots = doppelt ? [r1, r2] : [r1, r2, r3]
    const xr: [number, number] = [Math.min(...roots, 0) - 1.5, Math.max(...roots, 0) + 1.5]
    const y = viewFor([fn], xr)
    return {
      text: `Der Graph einer Funktion 3. Grades ${desc} und geht durch den Punkt $(0|${y0.tex()})$.`,
      graph: { x: xr, y, grid: [1, gridFor(y[1] - y[0])], curves: [{ f: fn, color: C.f, label: 'f' }], points: [{ x: 0, y: y0.val() }] },
      steps: [
        {
          frage: 'Welcher Ansatz passt?',
          answer: {
            kind: 'choice',
            options: [`$f(x) = ${ansatz}$`, `$f(x) = ${doppelt ? `a${fac(-r1)}^2${fac(-r2)}` : `a${fac(-r1)}${fac(-r2)}${fac(-r3)}`}$`],
            correct: 0,
          },
          errType: 'vorzeichen',
          tipp: 'Nullstelle $x_1$ → Faktor $(x - x_1)$. Bei $-2$ also $(x + 2)$.',
        },
        {
          frage: 'Bestimme $a$.',
          answer: { kind: 'num', value: a.val() },
          errType: 'rechen',
          known: [{ value: -a.val(), type: 'vorzeichen', msg: 'Achte auf die Vorzeichen beim Einsetzen von $x = 0$.' }],
          tipp: `Setze $x = 0$ und $y = ${y0.tex()}$ in den Ansatz ein.`,
        },
        { frage: 'Gib $f(x)$ in Polynomform an.', answer: { kind: 'expr', expr: f.txt() }, errType: 'rechen', tipp: 'Klammern Schritt für Schritt ausmultiplizieren.' },
      ],
      loesung: `Ansatz: $f(x) = ${ansatz}$\n$f(0) = a \\cdot ${base.at(0).tex()} = ${y0.tex()} \\Rightarrow a = ${a.tex()}$\n$$f(x) = ${f.tex()}$$`,
      chk: () => roots.every((r) => close(fn(r), 0, 1e-9)) && close(fn(0), y0.val(), 1e-9),
    }
  },
}

/** remove "typical mistakes" that happen to coincide with the correct answer for these numbers */
function sanitize(d: Drill): Drill {
  for (const st of d.steps) {
    if (!st.known) continue
    st.known = st.known.filter((k) => {
      const inp = k.value !== undefined ? String(k.value) : k.expr ?? (k.values ? k.values.join(';') : null)
      return inp === null || !check(st.answer, inp).ok
    })
  }
  return d
}

export const generators: Generator[] = [fstrich, nullstellenform, ableitung, extrem, wende, tangente, normale, winkel, stamm, integral, flaecheAchse, sachbestand, flaecheZwei].map(
  (g) => ({ ...g, make: (rnd?: () => number) => sanitize(g.make(rnd)) }),
)

export const generatorById = Object.fromEntries(generators.map((g) => [g.id, g])) as Record<string, Generator>

/** which generators train which error type (used by "Fehleranalyse") */
export const GEN_FOR_ERROR: Record<ErrorType, string[]> = {
  ableitung: ['ableitung', 'extrem'],
  integration: ['stamm', 'integral'],
  vorzeichen: ['integral', 'normale', 'nullstellenform'],
  rechen: ['integral', 'winkel', 'extrem'],
  intervall: ['flaeche-achse'],
  betrag: ['flaeche-achse'],
  obenunten: ['flaeche-zwei'],
  formel: ['tangente', 'normale', 'winkel'],
  sachzusammenhang: ['sachbestand'],
  grafik: ['fstrich'],
}
