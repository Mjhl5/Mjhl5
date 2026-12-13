export interface FormulaItem {
  name: string
  tex: string
  note?: string
}
export interface FormulaSection {
  title: string
  module?: string
  items: FormulaItem[]
}

export const FORMULAS: FormulaSection[] = [
  {
    title: 'Ableiten',
    module: 'm3',
    items: [
      { name: 'Potenzregel', tex: '(x^n)′ = n \\cdot x^{n-1}', note: 'Exponent nach vorne, Exponent minus 1.' },
      { name: 'Faktorregel', tex: '(a \\cdot x^n)′ = a \\cdot n \\cdot x^{n-1}' },
      { name: 'Konstante', tex: '(c)′ = 0', note: 'Zahlen ohne $x$ fallen weg.' },
      { name: 'Beispiel', tex: 'f(x) = 2x^3 - 5x + 7 \;\\Rightarrow\; f′(x) = 6x^2 - 5' },
    ],
  },
  {
    title: 'Kurvendiskussion',
    module: 'm3',
    items: [
      { name: 'Nullstellen', tex: 'f(x) = 0' },
      { name: 'y-Achsenabschnitt', tex: 'f(0)', note: 'Das absolute Glied (Zahl ohne $x$).' },
      { name: 'Extremstellen (notwendig)', tex: 'f′(x_0) = 0' },
      { name: 'Hochpunkt', tex: 'f′′(x_0) < 0' },
      { name: 'Tiefpunkt', tex: 'f′′(x_0) > 0' },
      { name: 'Wendestelle', tex: 'f′′(x_0) = 0 \\text{ und } f′′′(x_0) \\neq 0' },
      { name: 'Sattelpunkt', tex: 'f′(x_0) = 0,\; f′′(x_0) = 0,\; f′′′(x_0) \\neq 0' },
      { name: 'Steilste Stelle', tex: '\\text{Wendestelle: } f′′(x) = 0', note: 'Dort ist die Steigung am größten bzw. kleinsten.' },
    ],
  },
  {
    title: 'Nullstellenform',
    module: 'm2',
    items: [
      { name: 'Ansatz', tex: 'f(x) = a\\,(x - x_1)(x - x_2)(x - x_3)' },
      { name: 'Berührpunkt', tex: '(x - x_1)^2', note: 'Doppelte Nullstelle: Graph berührt die x-Achse.' },
      { name: 'a bestimmen', tex: '\\text{Punkt einsetzen, nach } a \\text{ auflösen}' },
      { name: 'Binomische Formeln', tex: '(x \\pm b)^2 = x^2 \\pm 2bx + b^2 \\qquad (x+b)(x-b) = x^2 - b^2' },
      { name: 'pq-Formel', tex: 'x^2 + px + q = 0 \\Rightarrow x_{1,2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}' },
      { name: 'Spiegeln / Verschieben', tex: '-f(x) \\text{ spiegelt an der x-Achse}, \; f(x) + c \\text{ verschiebt nach oben}' },
    ],
  },
  {
    title: 'Tangente und Normale',
    module: 'm4',
    items: [
      { name: 'Tangente', tex: 't(x) = f′(x_0)\\,(x - x_0) + f(x_0)' },
      { name: 'Normalensteigung', tex: 'm_n = -\\frac{1}{f′(x_0)}', note: 'Negativer Kehrwert.' },
      { name: 'Normale', tex: 'n(x) = -\\frac{1}{f′(x_0)}\\,(x - x_0) + f(x_0)' },
      { name: 'Senkrecht', tex: 'm_1 \\cdot m_2 = -1' },
      { name: 'Normale prüfen', tex: 'g(x_0) = f(x_0) \;\\text{ und }\; f′(x_0) \\cdot m_g = -1' },
    ],
  },
  {
    title: 'Steigungswinkel',
    module: 'm5',
    items: [
      { name: 'Winkel aus Steigung', tex: '\\alpha = \\arctan(m) = \\tan^{-1}(m)', note: 'Taschenrechner auf **DEG**!' },
      { name: 'Am Graphen', tex: '\\alpha = \\arctan\\big(f′(x_0)\\big)' },
      { name: 'Prozent', tex: '10\\,\\% \\text{ Steigung} \\Rightarrow m = 0{,}1' },
    ],
  },
  {
    title: 'Stammfunktion und Integral',
    module: 'm6',
    items: [
      { name: 'Potenzregel (Aufleiten)', tex: '\\int x^n\\,dx = \\frac{1}{n+1}x^{n+1} + C' },
      { name: 'Konstante', tex: '\\int a\\,dx = a x + C' },
      { name: 'Hauptsatz', tex: '\\int_a^b f(x)\\,dx = F(b) - F(a)' },
      { name: 'Probe', tex: 'F′(x) = f(x)' },
      { name: 'Fläche mit x-Achse', tex: 'A = \\left|\\int_{x_1}^{x_2} f\\right| + \\left|\\int_{x_2}^{x_3} f\\right| + \\dots', note: 'An Nullstellen aufteilen!' },
      { name: 'Symmetrie', tex: '\\text{Punktsymmetrisch: } \\int_{-a}^{a} f(x)\\,dx = 0' },
    ],
  },
  {
    title: 'Fläche zwischen zwei Graphen',
    module: 'm7',
    items: [
      { name: 'Differenzfunktion', tex: 'd(x) = f(x) - g(x)' },
      { name: 'Schnittstellen', tex: 'd(x) = 0' },
      { name: 'Fläche', tex: 'A = \\left|\\int_{x_1}^{x_2} \\big(f(x) - g(x)\\big)\\,dx\\right|' },
      { name: 'Mehrere Schnittstellen', tex: 'A = |I_1| + |I_2| + \\dots' },
    ],
  },
  {
    title: 'Änderungsrate und Bestand',
    module: 'm6',
    items: [
      { name: 'Bestand', tex: 'B(b) = B(a) + \\int_a^b r(t)\\,dt' },
      { name: 'Deutung', tex: 'r > 0: \\text{ Zunahme} \\qquad r < 0: \\text{ Abnahme}' },
      { name: 'Maximaler Bestand', tex: 'r(t) = 0 \\text{ mit VZW } + \\to -' },
      { name: 'Stärkste Zunahme', tex: 'r′(t) = 0 \\text{ (Hochpunkt der Rate)}' },
    ],
  },
]
