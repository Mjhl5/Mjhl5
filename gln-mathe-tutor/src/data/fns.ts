// Functions from the original material (and their derivatives), used for graphs.

export const C = {
  f: '#2dd4bf', // teal – main function
  d: '#fb923c', // orange – derivative / second function
  g: '#60a5fa', // blue – second function / line
  area: '#3b82f6',
  area2: '#f472b6',
  t: '#facc15', // tangent
  n: '#f472b6', // normal
  pt: '#e2e8f0',
}

// ILA S. 101 – term not given in the material; traced from the original graph
// (maxima near (±3|2,8), minimum near (0|-0,75), zeros near ±1 and ±4,1).
export const ila1 = (x: number) => -0.04375 * (x * x - 1) * (x * x - 17)
export const ila1d = (x: number) => -0.04375 * (4 * x ** 3 - 36 * x)

// ILA S. 102/103 – carport
export const carF = (x: number) => (-2 / 117) * x ** 3 + (7 / 26) * x ** 2 - (15 / 13) * x + 3 / 2
export const carD = (x: number) => (2 / 117) * x ** 3 - (7 / 26) * x ** 2 + (15 / 13) * x + 5 / 2
export const carDd = (x: number) => (2 / 39) * x ** 2 - (7 / 13) * x + 15 / 13

// ILA S. 104 – Aufgabe 3
export const h3 = (x: number) => -0.25 * x ** 3 + 0.75 * x ** 2 + 0.75 * x - 3.5
export const h3d = (x: number) => -0.75 * x ** 2 + 1.5 * x + 0.75

// ILA S. 105 – Aufgabe 4
export const h4 = (x: number) => x ** 4 / 8 - (9 / 8) * x ** 2 + 3

// ILA S. 106 – Aufgabe 5
export const h5 = (x: number) => -(x ** 4) / 9 + 2 * x ** 2 - 9
export const h5d = (x: number) => (-4 / 9) * x ** 3 + 4 * x

// ILA S. 107 – Aufgabe 7
export const f7 = (x: number) => 0.4 * x ** 3 - 3.6 * x
export const f7d = (x: number) => 1.2 * x ** 2 - 3.6

// ILA S. 107 – Aufgabe 8.1 (graph of f'): zeros -5 and 1, vertex (-2|4,5)
export const f8d = (x: number) => -0.5 * (x + 5) * (x - 1)
// one possible f (antiderivative with C = 0), scaled view
export const f8 = (x: number) => -(x ** 3) / 6 - x ** 2 + 2.5 * x

// ILA S. 108 – Aufgabe 8.2 football
export const ball = (x: number) => -(x ** 3) / 288 + x ** 2 / 16
export const balld = (x: number) => -(x ** 2) / 96 + x / 8

// Script S. 109-113
export const s1f = (x: number) => x * x - 2 * x + 1
export const s1g = (x: number) => x + 1
export const s2af = (x: number) => -x * x + 2.5
export const s2ag = () => 1.5
export const s2bf = (x: number) => -x * x + 2
export const s2bg = (x: number) => x
export const s3f = (x: number) => -(x ** 3) / 8 + 1.5 * x + 2
export const s3g = (x: number) => -0.5 * x + 2

// Script S. 114-119
export const aktie = (t: number) => -(t * t) / 8 + 1.25 * t + 3
export const pflanze = (t: number) => (t * t * (10 - t) ** 2) / 100
export const f116 = (x: number) => 0.75 * (x + 1) ** 2 * (x - 2)
export const wasserD = (t: number) => -(t * t) / 4 + 2 * t - 3
export const wasser = (t: number) => -(t ** 3) / 12 + t * t - 3 * t + 10
export const raketeD = (t: number) => (-40 / 3) * t * t + 40 * t
