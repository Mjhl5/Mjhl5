// Exact fractions and polynomials – used by the exercise generators so that
// every generated solution is computed exactly (no rounding surprises).

function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}

export class Frac {
  readonly n: number
  readonly d: number
  constructor(n: number, d = 1) {
    if (d === 0) throw new Error('Division durch 0')
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error('Frac braucht ganze Zahlen')
    const g = gcd(n, d)
    const s = d < 0 ? -1 : 1
    this.n = (s * n) / g
    this.d = (s * d) / g
  }
  static of(v: number | Frac): Frac {
    return v instanceof Frac ? v : new Frac(v)
  }
  add(o: number | Frac) {
    const b = Frac.of(o)
    return new Frac(this.n * b.d + b.n * this.d, this.d * b.d)
  }
  sub(o: number | Frac) {
    const b = Frac.of(o)
    return new Frac(this.n * b.d - b.n * this.d, this.d * b.d)
  }
  mul(o: number | Frac) {
    const b = Frac.of(o)
    return new Frac(this.n * b.n, this.d * b.d)
  }
  div(o: number | Frac) {
    const b = Frac.of(o)
    return new Frac(this.n * b.d, this.d * b.n)
  }
  neg() {
    return new Frac(-this.n, this.d)
  }
  abs() {
    return new Frac(Math.abs(this.n), this.d)
  }
  isZero() {
    return this.n === 0
  }
  val() {
    return this.n / this.d
  }
  /** TeX, e.g. \frac{7}{26} or -3 */
  tex(): string {
    if (this.d === 1) return String(this.n)
    return (this.n < 0 ? '-' : '') + `\\frac{${Math.abs(this.n)}}{${this.d}}`
  }
  /** plain text for input checking: -7/26 */
  txt(): string {
    return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`
  }
}

export const F = (n: number, d = 1) => new Frac(n, d)

/** polynomial: c[i] is the coefficient of x^i */
export class Poly {
  readonly c: Frac[]
  constructor(c: (number | Frac)[]) {
    const arr = c.map(Frac.of)
    while (arr.length > 1 && arr[arr.length - 1].isZero()) arr.pop()
    this.c = arr
  }
  get deg() {
    return this.c.length - 1
  }
  at(x: number | Frac): Frac {
    const X = Frac.of(x)
    let r = F(0)
    for (let i = this.c.length - 1; i >= 0; i--) r = r.mul(X).add(this.c[i])
    return r
  }
  num(x: number): number {
    let r = 0
    for (let i = this.c.length - 1; i >= 0; i--) r = r * x + this.c[i].val()
    return r
  }
  fn() {
    return (x: number) => this.num(x)
  }
  deriv(): Poly {
    return new Poly(this.c.slice(1).map((k, i) => k.mul(i + 1)))
  }
  anti(): Poly {
    return new Poly([F(0), ...this.c.map((k, i) => k.div(i + 1))])
  }
  add(o: Poly): Poly {
    const n = Math.max(this.c.length, o.c.length)
    return new Poly(Array.from({ length: n }, (_, i) => (this.c[i] ?? F(0)).add(o.c[i] ?? F(0))))
  }
  sub(o: Poly): Poly {
    return this.add(o.scale(-1))
  }
  scale(k: number | Frac): Poly {
    return new Poly(this.c.map((x) => x.mul(k)))
  }
  mul(o: Poly): Poly {
    const r: Frac[] = Array.from({ length: this.c.length + o.c.length - 1 }, () => F(0))
    this.c.forEach((a, i) => o.c.forEach((b, j) => (r[i + j] = r[i + j].add(a.mul(b)))))
    return new Poly(r)
  }
  /** definite integral from a to b */
  integral(a: number | Frac, b: number | Frac): Frac {
    const A = this.anti()
    return A.at(b).sub(A.at(a))
  }
  tex(v = 'x'): string {
    let s = ''
    for (let i = this.c.length - 1; i >= 0; i--) {
      const k = this.c[i]
      if (k.isZero()) continue
      const neg = k.n < 0
      const a = k.abs()
      const isOne = a.n === 1 && a.d === 1
      let coef = isOne && i > 0 ? '' : a.tex()
      const pow = i === 0 ? '' : i === 1 ? v : `${v}^{${i}}`
      if (coef && pow && a.d !== 1) coef = coef + ' '
      const term = coef + pow
      if (s === '') s = (neg ? '-' : '') + term
      else s += (neg ? ' - ' : ' + ') + term
    }
    return s || '0'
  }
  txt(v = 'x'): string {
    let s = ''
    for (let i = this.c.length - 1; i >= 0; i--) {
      const k = this.c[i]
      if (k.isZero()) continue
      const neg = k.n < 0
      const a = k.abs()
      const coef = a.n === 1 && a.d === 1 && i > 0 ? '' : a.txt()
      const pow = i === 0 ? '' : i === 1 ? v : `${v}^${i}`
      const term = coef + pow
      if (s === '') s = (neg ? '-' : '') + term
      else s += (neg ? ' - ' : ' + ') + term
    }
    return s || '0'
  }
}

export const P = (...c: (number | Frac)[]) => new Poly(c)

/** number formatted for TeX with German decimal comma */
export function texNum(v: number, digits = 2): string {
  const r = Math.round(v * 10 ** digits) / 10 ** digits
  return String(r).replace('.', '{,}')
}

/** Frac as TeX plus decimal if not an integer: \frac{7}{3} \approx 2{,}33 */
export function texFracDec(f: Frac, digits = 2): string {
  if (f.d === 1) return f.tex()
  return `${f.tex()} \\approx ${texNum(f.val(), digits)}`
}

export function randInt(a: number, b: number, rnd: () => number = Math.random) {
  return a + Math.floor(rnd() * (b - a + 1))
}

export function pick<T>(arr: T[], rnd: () => number = Math.random): T {
  return arr[Math.floor(rnd() * arr.length)]
}
