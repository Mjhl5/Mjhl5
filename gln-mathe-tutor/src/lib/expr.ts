// Small, safe expression parser for school maths input.
// Supports: numbers with decimal comma, fractions, + - * / ^, parentheses, implicit
// multiplication (2x, 1/3x^3, (x+1)(x-2)), x or t as variable, C as integration constant,
// sqrt / √, pi / π, superscripts ² ³ ⁴ ⁵.
// Implicit multiplication has the same precedence as * and / (left to right), so
// "1/3x^3" means (1/3)·x³ – exactly like in school notation.

type Node =
  | { k: 'n'; v: number }
  | { k: 'v'; name: string }
  | { k: 'neg'; a: Node }
  | { k: 'b'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  | { k: 'f'; name: 'sqrt' | 'tan' | 'arctan'; a: Node }

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string }

const SUP: Record<string, string> = { '²': '^2', '³': '^3', '⁴': '^4', '⁵': '^5', '¹': '^1' }

export function normalize(raw: string): string {
  let s = raw.trim()
  s = s.replace(/[−–—]/g, '-').replace(/[·×⋅∙]/g, '*').replace(/:/g, '/').replace(/÷/g, '/')
  s = s.replace(/[²³⁴⁵¹]/g, (m) => SUP[m])
  s = s.replace(/√/g, 'sqrt').replace(/π/g, 'pi')
  s = s.replace(/≈/g, '=')
  // keep only the right side of an equation like "f(x) = ..." or "x = 3"
  if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1)
  s = s.replace(/,/g, '.')
  s = s.replace(/\s+/g, '')
  s = s.replace(/\[/g, '(').replace(/\]/g, ')').replace(/\{/g, '(').replace(/\}/g, ')')
  return s
}

function tokenize(s: string): Tok[] {
  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/[0-9.]/.test(c)) {
      let j = i
      while (j < s.length && /[0-9.]/.test(s[j])) j++
      const str = s.slice(i, j)
      if ((str.match(/\./g) || []).length > 1 || str === '.') throw new Error('Zahl')
      out.push({ t: 'num', v: parseFloat(str) })
      i = j
      continue
    }
    if (/[a-zA-Z]/.test(c)) {
      const rest = s.slice(i).toLowerCase()
      const word = ['arctan', 'sqrt', 'tan', 'pi'].find((w) => rest.startsWith(w))
      if (word) {
        out.push({ t: 'id', v: word })
        i += word.length
        continue
      }
      out.push({ t: 'id', v: c })
      i++
      continue
    }
    if ('+-*/^()'.includes(c)) {
      out.push({ t: 'op', v: c })
      i++
      continue
    }
    throw new Error('Zeichen ' + c)
  }
  return out
}

class Parser {
  i = 0
  constructor(private toks: Tok[]) {}
  peek() {
    return this.toks[this.i]
  }
  next() {
    return this.toks[this.i++]
  }
  isOp(v: string) {
    const t = this.peek()
    return !!t && t.t === 'op' && t.v === v
  }
  parse(): Node {
    const n = this.expr()
    if (this.i < this.toks.length) throw new Error('Rest')
    return n
  }
  expr(): Node {
    let a = this.term()
    while (this.isOp('+') || this.isOp('-')) {
      const op = this.next().v as '+' | '-'
      a = { k: 'b', op, a, b: this.term() }
    }
    return a
  }
  startsPrimary() {
    const t = this.peek()
    if (!t) return false
    return t.t === 'num' || t.t === 'id' || (t.t === 'op' && t.v === '(')
  }
  term(): Node {
    let a = this.unary()
    for (;;) {
      if (this.isOp('*') || this.isOp('/')) {
        const op = this.next().v as '*' | '/'
        a = { k: 'b', op, a, b: this.unary() }
      } else if (this.startsPrimary()) {
        a = { k: 'b', op: '*', a, b: this.power() }
      } else break
    }
    return a
  }
  unary(): Node {
    if (this.isOp('-')) {
      this.next()
      return { k: 'neg', a: this.unary() }
    }
    if (this.isOp('+')) {
      this.next()
      return this.unary()
    }
    return this.power()
  }
  power(): Node {
    const base = this.primary()
    if (this.isOp('^')) {
      this.next()
      return { k: 'b', op: '^', a: base, b: this.unary() }
    }
    return base
  }
  primary(): Node {
    const t = this.next()
    if (!t) throw new Error('Ende')
    if (t.t === 'num') return { k: 'n', v: t.v }
    if (t.t === 'id') {
      if (t.v === 'sqrt' || t.v === 'tan' || t.v === 'arctan') {
        // sqrt3 or sqrt(3)
        const a = this.isOp('(') ? this.primary() : this.power()
        return { k: 'f', name: t.v, a }
      }
      if (t.v === 'pi') return { k: 'n', v: Math.PI }
      return { k: 'v', name: t.v }
    }
    if (t.t === 'op' && t.v === '(') {
      const n = this.expr()
      if (!this.isOp(')')) throw new Error('Klammer')
      this.next()
      return n
    }
    throw new Error('Unerwartet')
  }
}

function evalNode(n: Node, env: Record<string, number>): number {
  switch (n.k) {
    case 'n':
      return n.v
    case 'v': {
      const name = n.name.toLowerCase()
      if (name === 'c') return env.c ?? 0
      if (name === 'x' || name === 't') return env.x ?? NaN
      // any other single letter (like a, k) is unknown
      return NaN
    }
    case 'neg':
      return -evalNode(n.a, env)
    case 'f': {
      const a = evalNode(n.a, env)
      if (n.name === 'sqrt') return Math.sqrt(a)
      if (n.name === 'tan') return Math.tan((a * Math.PI) / 180)
      return (Math.atan(a) * 180) / Math.PI
    }
    case 'b': {
      const a = evalNode(n.a, env)
      const b = evalNode(n.b, env)
      switch (n.op) {
        case '+':
          return a + b
        case '-':
          return a - b
        case '*':
          return a * b
        case '/':
          return a / b
        case '^':
          return Math.pow(a, b)
      }
    }
  }
}

function usesVar(n: Node): boolean {
  switch (n.k) {
    case 'v':
      return n.name.toLowerCase() !== 'c'
    case 'n':
      return false
    case 'neg':
    case 'f':
      return usesVar(n.a)
    case 'b':
      return usesVar(n.a) || usesVar(n.b)
  }
}

export interface Compiled {
  f: (x: number) => number
  hasVar: boolean
}

export function compile(raw: string): Compiled | null {
  try {
    const s = normalize(raw)
    if (!s) return null
    const ast = new Parser(tokenize(s)).parse()
    return { f: (x: number) => evalNode(ast, { x, c: 0 }), hasVar: usesVar(ast) }
  } catch {
    return null
  }
}

const UNIT_WORDS =
  /\b(fe|flächeneinheiten|euro|grad|cm|meter|m|stunden|std|h|sekunden|s|wochen|woche|liter|l|ca|etwa|ungefähr)\b\.?/gi

function stripUnits(s: string): string {
  return s
    .replace(/\bpro\s+[a-zäöü]+/gi, ' ')
    .replace(/\/\s*(h|s|std|stunde|woche)\b\.?/gi, ' ')
    .replace(/c?m\s*(\^\s*3|³)/gi, ' ')
    .replace(/m\s*\/\s*s/gi, ' ')
    .replace(/[€°%]/g, ' ')
    .replace(UNIT_WORDS, ' ')
}

/** Parse a single numeric answer (units and "x =" are ignored). */
export function parseNumber(raw: string): number | null {
  let s = raw.replace(/≈/g, '=')
  if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1)
  s = stripUnits(s)
  const c = compile(s)
  if (!c || c.hasVar) return null
  const v = c.f(0)
  return Number.isFinite(v) ? v : null
}

/** Parse a list of numbers: "0; 3", "x1 = -2 und x2 = 1", "±3", "-4, 0, 4" (comma+space). */
export function parseNumberList(raw: string): number[] | null {
  let s = raw.replace(/±\s*([0-9.,√a-z()/]+)/gi, '$1;-$1')
  s = s.replace(/\+-\s*([0-9.,]+)/g, '$1;-$1')
  s = s.replace(/,\s+/g, ';')
  const chunks = s
    .split(/;|\bund\b|\boder\b|\n|\|/i)
    .flatMap((c) => {
      let t = c.trim()
      if (t.includes('=')) t = t.slice(t.lastIndexOf('=') + 1).trim()
      // "0 3" -> two numbers
      if (/^[-+]?[\d.,/]+\s+[-+]?[\d.,/]+/.test(t)) return t.split(/\s+/)
      return [t]
    })
    .filter((c) => c.trim() !== '')
  if (!chunks.length) return null
  const out: number[] = []
  for (const c of chunks) {
    const v = parseNumber(c)
    if (v === null) return null
    out.push(v)
  }
  return out
}

/** Compare two expressions numerically. anti: equal up to an additive constant. */
export function sameFunction(a: Compiled, b: Compiled, anti = false, relTol = 2e-3): boolean {
  const xs = [-2.37, -1.13, -0.41, 0.53, 1.29, 2.17, 3.07, 4.61]
  let d0: number | null = null
  let scale = 1
  const pairs: [number, number][] = []
  for (const x of xs) {
    const va = a.f(x)
    const vb = b.f(x)
    if (!Number.isFinite(va) || !Number.isFinite(vb)) return false
    pairs.push([va, vb])
    scale = Math.max(scale, Math.abs(vb))
  }
  // per-point tolerance: relative to the value at that point, plus a small share
  // of the overall size (so rounded coefficients pass, a wrong constant does not)
  for (const [va, vb] of pairs) {
    const d = va - vb
    const tol = relTol * Math.max(1, Math.abs(vb)) + 2e-4 * scale
    if (anti) {
      if (d0 === null) d0 = d
      if (Math.abs(d - d0) > 2 * tol) return false
    } else if (Math.abs(d) > tol) return false
  }
  return true
}
