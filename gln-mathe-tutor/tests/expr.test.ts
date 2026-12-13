import { describe, expect, it } from 'vitest'
import { compile, parseNumber, parseNumberList, sameFunction } from '../src/lib/expr'
import { check } from '../src/lib/check'

const ev = (s: string, x = 0) => compile(s)!.f(x)

describe('expression parser', () => {
  it('school notation', () => {
    expect(ev('1/3x^3', 3)).toBeCloseTo(9)
    expect(ev('1/3x³', 3)).toBeCloseTo(9)
    expect(ev('-x^2', 3)).toBeCloseTo(-9)
    expect(ev('(-2)^2')).toBeCloseTo(4)
    expect(ev('2x(x-3)', 4)).toBeCloseTo(8)
    expect(ev('-2/117(x-3)^2(x-9,75)', 0)).toBeCloseTo(1.5)
    expect(ev('f(x) = 0,75(x+1)²(x−2)', 1)).toBeCloseTo(-3)
    expect(ev('−40/9t^3+20t^2', 4.5)).toBeCloseTo(0)
    expect(ev('x^-1', 2)).toBeCloseTo(0.5)
    expect(ev('√3')).toBeCloseTo(Math.sqrt(3))
    expect(ev('sqrt(3)')).toBeCloseTo(Math.sqrt(3))
    expect(ev('arctan(27/104)')).toBeCloseTo(14.554, 2)
    expect(ev('1/4 x^4 - 2x^2 + C', 2)).toBeCloseTo(-4)
  })
  it('numbers with units', () => {
    expect(parseNumber('4,5 FE')).toBeCloseTo(4.5)
    expect(parseNumber('≈ 14,55°')).toBeCloseTo(14.55)
    expect(parseNumber('A = 31/6')).toBeCloseTo(31 / 6)
    expect(parseNumber('9,42 m³')).toBeCloseTo(9.42)
    expect(parseNumber('87 €')).toBeCloseTo(87)
    expect(parseNumber('-3 m^3/h')).toBeCloseTo(-3)
    expect(parseNumber('6,125 € pro Woche')).toBeCloseTo(6.125)
    expect(parseNumber('-90 m/s')).toBeCloseTo(-90)
    expect(parseNumber('113,33 cm')).toBeCloseTo(113.33)
    expect(parseNumber('t = 18,8 Wochen')).toBeCloseTo(18.8)
    expect(parseNumber('x')).toBeNull()
  })
  it('number lists', () => {
    expect(parseNumberList('0; 3')).toEqual([0, 3])
    expect(parseNumberList('x1 = -2 und x2 = 1')).toEqual([-2, 1])
    expect(parseNumberList('±3')).toEqual([3, -3])
    expect(parseNumberList('-4, 0, 4')).toEqual([-4, 0, 4])
    expect(parseNumberList('0,5; 2')).toEqual([0.5, 2])
    expect(parseNumberList('3 9,75')).toEqual([3, 9.75])
  })
  it('antiderivative compare', () => {
    expect(sameFunction(compile('-1/12t^3+t^2-3t+5')!, compile('-1/12x^3+x^2-3x')!, true)).toBe(true)
    expect(sameFunction(compile('-1/4t^3+t^2-3t')!, compile('-1/12x^3+x^2-3x')!, true)).toBe(false)
  })
})

describe('checker', () => {
  it('num with sign / area', () => {
    expect(check({ kind: 'num', value: 4.5, area: true }, '-4,5').type).toBe('betrag')
    expect(check({ kind: 'num', value: -4.5 }, '4,5').type).toBe('vorzeichen')
    expect(check({ kind: 'num', value: 2 / 3 }, '0,67').ok).toBe(true)
    expect(check({ kind: 'num', value: 2 / 3 }, '0,7').ok).toBe(false)
    expect(check({ kind: 'num', value: 14.554 }, '14,55°').ok).toBe(true)
    expect(check({ kind: 'num', value: 5.0625 }, '5,06').ok).toBe(true)
    expect(check({ kind: 'num', value: 31 / 6 }, '1,83', { known: [{ value: 11 / 6, type: 'intervall', msg: 'x' }] }).type).toBe('intervall')
    expect(check({ kind: 'num', value: 3 }, 'abc').invalid).toBe(true)
  })
  it('nums', () => {
    expect(check({ kind: 'nums', values: [-2, 1] }, '1; -2').ok).toBe(true)
    expect(check({ kind: 'nums', values: [-4, 0, 4] }, '4; -4').msg).toMatch(/fehlen/)
  })
  it('expr', () => {
    expect(check({ kind: 'expr', expr: '-2/117x^3+7/26x^2-15/13x+3/2' }, '-2/117(x-3)^2(x-9,75)').ok).toBe(true)
    expect(check({ kind: 'expr', expr: '1/3x^3-3/2x^2', anti: true }, '1/3x^3 - 3/2x^2 + C').ok).toBe(true)
    expect(check({ kind: 'expr', expr: '-18/5x' }, '18/5x').type).toBe('vorzeichen')
  })
})
