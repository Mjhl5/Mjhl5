import type { Module, ModuleId } from './types'
import { C, carD, f8d, ila1, ila1d, aktie, s1f, s1g } from './fns'

// Small helper functions used only for the explanation graphs.
const sq = (x: number) => x * x
const cub = (x: number) => x ** 3
const x3m3x = (x: number) => x ** 3 - 3 * x
const qf7 = (x: number) => -(x - 1) * (x - 4)
const qStamm = (x: number) => -0.5 * (x + 1) * (x - 3)
const nst = (x: number) => 0.25 * (x + 2) ** 2 * (x - 4)
const x3m4x = (x: number) => x ** 3 - 4 * x
const fx2 = (x: number) => -x * x + 3
const fminus1 = () => -1

export const modules: Module[] = [
  // ════════════════════════════════ M1 ════════════════════════════════
  {
    id: 'm1',
    nr: 1,
    title: 'Grafisches Ableiten und Aufleiten',
    short: "f ↔ f' am Graphen",
    quellen: 'ILA-Woche 3, S. 101, 104, 107–108',
    ziele: [
      "Aus dem Graphen von $f$ den Graphen von $f'$ skizzieren",
      "Aus dem Graphen von $f'$ Hoch-, Tief-, Wende- und Sattelpunkte von $f$ ablesen",
      'Aussagen über eine Stammfunktion $F$ am Graphen von $f$ prüfen',
    ],
    explain: [
      {
        title: 'Was ist die Ableitung?',
        text:
          "Stell dir vor, du wanderst auf dem Graphen von links nach rechts.\n\n- Geht es **bergauf**, ist die Steigung positiv.\n- Geht es **bergab**, ist die Steigung negativ.\n- Auf einem **Gipfel** oder im **Tal** ist es kurz waagerecht: Steigung $0$.\n\nDie **Ableitung** $f'(x)$ ist genau diese Steigung an der Stelle $x$.\n\nProbier es aus: Zieh im Graphen den Regler. Die gelbe Linie ist die Tangente. Ihre Steigung ist $f'(x)$.",
        graph: {
          x: [-5, 5],
          y: [-2, 4],
          grid: [1, 1],
          curves: [{ f: ila1, color: C.f, label: 'f' }],
          trace: { curve: 0, deriv: ila1d },
        },
        merke: "$f'(x)$ = Steigung von $f$ an der Stelle $x$.",
        check: {
          frage: "$f$ hat bei $x = 3$ einen Hochpunkt. Welchen Wert hat $f'(3)$?",
          answer: { kind: 'num', value: 0 },
          loesung: "Im Hochpunkt ist die Tangente waagerecht → $f'(3) = 0$.",
        },
      },
      {
        title: "Von f zu f' (grafisch ableiten)",
        text:
          "Du liest am Graphen von $f$ ab und überträgst es auf $f'$:\n\n- $f$ **steigt** → $f'$ liegt **über** der x-Achse.\n- $f$ **fällt** → $f'$ liegt **unter** der x-Achse.\n- $f$ hat **Hoch- oder Tiefpunkt** → $f'$ hat eine **Nullstelle**.\n- $f$ hat einen **Wendepunkt** (steilste Stelle) → $f'$ hat dort einen **Hoch- oder Tiefpunkt**.\n\nIm Bild: türkis ist $f$, orange ist $f'$.",
        graph: {
          x: [-5, 5],
          y: [-3, 4],
          grid: [1, 1],
          curves: [
            { f: ila1, color: C.f, label: 'f' },
            { f: ila1d, color: C.d, label: "f'" },
          ],
        },
        merke: "Extremstelle von $f$ = Nullstelle von $f'$. Wendestelle von $f$ = Extremstelle von $f'$.",
        check: {
          frage: "$f$ fällt im Intervall $[1; 4]$. Liegt $f'$ dort über oder unter der x-Achse?",
          answer: { kind: 'choice', options: ['über der x-Achse', 'unter der x-Achse'], correct: 1 },
          loesung: "$f$ fällt → negative Steigung → $f'$ liegt unter der x-Achse.",
        },
      },
      {
        title: "Von f' zu f (rückwärts lesen)",
        text:
          "Jetzt ist der Graph von $f'$ gegeben. Achte auf die **Nullstellen** von $f'$ und auf den **Vorzeichenwechsel** (VZW):\n\n- VZW von **+ nach −** → $f$ hat einen **Hochpunkt** (erst bergauf, dann bergab).\n- VZW von **− nach +** → $f$ hat einen **Tiefpunkt**.\n- Nullstelle **ohne** VZW (Graph berührt nur) → **Sattelpunkt**.\n- Hoch- oder Tiefpunkt von $f'$ → **Wendepunkt** von $f$.\n\nIm Bild ist $f'$ aus ILA S. 107: Bei $-5$ wechselt $f'$ von − nach + (Tiefpunkt von $f$), bei $1$ von + nach − (Hochpunkt), der Scheitel bei $-2$ ist die Wendestelle.",
        graph: {
          x: [-7, 3],
          y: [-4, 5.5],
          grid: [1, 1],
          curves: [{ f: f8d, color: C.d, label: "f'" }],
          points: [
            { x: -5, y: 0, label: 'TP von f' },
            { x: 1, y: 0, label: 'HP von f' },
            { x: -2, y: 4.5, label: 'WP von f' },
          ],
        },
        merke: 'Immer zuerst fragen: Liegt $f\u2032$ über oder unter der x-Achse? Dann weißt du, ob $f$ steigt oder fällt.',
        check: {
          frage: "$f'$ wechselt bei $x = 2$ von + nach −. Dann hat $f$ bei $x = 2$ einen Tiefpunkt.",
          answer: { kind: 'tf', correct: false },
          loesung: '+ → − heißt: erst steigt $f$, dann fällt $f$ → **Hochpunkt**.',
        },
      },
      {
        title: 'Stammfunktion am Graphen',
        text:
          "Eine **Stammfunktion** $F$ ist eine Funktion mit $F' = f$. Das heißt: $f$ ist die Ableitung von $F$.\n\nDu benutzt also **dieselben Regeln** – nur heißen die Funktionen anders:\n\n- $f > 0$ → $F$ steigt. $f < 0$ → $F$ fällt.\n- Nullstelle von $f$ mit VZW + → − → **Hochpunkt** von $F$.\n- Extremstelle von $f$ → **Wendestelle** von $F$.\n\nIm Bild: $f(x) = -0,5(x+1)(x-3)$. Bei $x = 3$ wechselt $f$ von + nach − → $F$ hat dort einen Hochpunkt.",
        graph: {
          x: [-3, 5],
          y: [-3, 3],
          grid: [1, 1],
          curves: [{ f: qStamm, color: C.f, label: 'f' }],
          areas: [{ top: qStamm, from: -1, to: 3, color: C.area }],
        },
        merke: 'Stammfunktion $F$ zu $f$: $f$ spielt die Rolle der Ableitung.',
      },
      {
        title: 'Der Grad verändert sich',
        text:
          "Beim Ableiten wird der Grad um 1 **kleiner**, beim Aufleiten um 1 **größer**.\n\n- $f$ Grad 3 (kubisch) → $f'$ Grad 2 (Parabel) → $f''$ Grad 1 (Gerade).\n- Ist $f'$ eine Parabel, ist $f$ eine Funktion 3. Grades.",
        merke: "Parabel als $f'$ → $f$ hat Grad 3.",
        check: {
          frage: "Der Graph von $f'$ ist eine Gerade. Welchen Grad hat $f$?",
          answer: { kind: 'num', value: 2 },
          loesung: 'Gerade = Grad 1. Aufleiten → Grad 2 (Parabel).',
        },
      },
    ],
    B: [{ task: 'ila-1' }],
    C: [{ task: 'ila-8', parts: ['8.1.1', '8.1.2'] }],
    D: [{ task: 'ila-3', parts: ['3.2'] }],
    E: [{ task: 'n-m1' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: "$f$ hat bei $x = 2$ einen Hochpunkt. Welchen Wert hat $f'(2)$?",
        answer: { kind: 'num', value: 0 },
        loesung: "Im Hochpunkt ist die Tangente waagerecht: $f'(2) = 0$.",
        errType: 'grafik',
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: "$f$ ist im Intervall $[1; 4]$ streng monoton fallend. Welches Vorzeichen hat $f'$ dort?",
        answer: { kind: 'choice', options: ['positiv', 'negativ', 'null'], correct: 1 },
        loesung: "Fallend = negative Steigung → $f'(x) < 0$.",
        errType: 'grafik',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: "Der Graph von $f'$ hat bei $x = 1$ einen Hochpunkt. Was hat der Graph von $f$ bei $x = 1$?",
        answer: { kind: 'choice', options: ['einen Hochpunkt', 'einen Wendepunkt', 'eine Nullstelle'], correct: 1 },
        loesung: "Extremstelle von $f'$ = Wendestelle von $f$ (dort ist $f$ am steilsten).",
        errType: 'grafik',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: "Die Abbildung zeigt den Graphen von $f'$ mit $f'(x) = -(x-1)(x-4)$. An welcher Stelle hat $f$ einen **Tiefpunkt**?",
        graph: { x: [-1, 6], y: [-4, 3], grid: [1, 1], curves: [{ f: qf7, color: C.d, label: "f'" }] },
        answer: { kind: 'num', value: 1 },
        loesung: "Bei $x = 1$ wechselt $f'$ von − nach + → Tiefpunkt. (Bei $x = 4$ von + nach − → Hochpunkt.)",
        errType: 'grafik',
        known: [{ value: 4, type: 'grafik', msg: "Bei $x = 4$ wechselt $f'$ von + nach − – das ist ein Hochpunkt." }],
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: "Gleicher Graph $f'(x) = -(x-1)(x-4)$. An welcher Stelle hat $f$ einen **Wendepunkt**?",
        graph: { x: [-1, 6], y: [-4, 3], grid: [1, 1], curves: [{ f: qf7, color: C.d, label: "f'" }] },
        answer: { kind: 'num', value: 2.5 },
        loesung: "Wendestelle von $f$ = Extremstelle von $f'$. Der Scheitel liegt in der Mitte der Nullstellen: $\\frac{1+4}{2} = 2,5$.",
        errType: 'grafik',
      },
      {
        id: 'q6',
        level: 'mittel',
        frage: "Es gilt $f'(x) = x^2$. Was hat der Graph von $f$ bei $x = 0$?",
        answer: { kind: 'choice', options: ['einen Hochpunkt', 'einen Tiefpunkt', 'einen Sattelpunkt'], correct: 2 },
        loesung: "$f'(0) = 0$, aber $f' \\ge 0$ links und rechts → **kein** Vorzeichenwechsel → Sattelpunkt.",
        errType: 'grafik',
      },
      {
        id: 'q7',
        level: 'gln',
        frage: 'Die Abbildung zeigt den Graphen von $f$. $F$ ist eine Stammfunktion von $f$. Wahr oder falsch: „$F$ hat bei $x = 3$ einen Hochpunkt.“',
        graph: { x: [-3, 5], y: [-3, 3], grid: [1, 1], curves: [{ f: qStamm, color: C.f, label: 'f' }] },
        answer: { kind: 'tf', correct: true },
        loesung: "$F' = f$. Bei $x = 3$ wechselt $f$ von + nach − → $F$ hat dort einen Hochpunkt. **Wahr.**",
        errType: 'grafik',
      },
      {
        id: 'q8',
        level: 'gln',
        frage: "Der Graph von $f'$ ist eine nach unten geöffnete Parabel. Welche Aussage stimmt?",
        answer: {
          kind: 'choice',
          options: ["$f$ hat Grad 3, $f''$ ist eine Gerade", "$f$ hat Grad 1, $f''$ ist eine Parabel", "$f$ hat Grad 3, $f''$ ist eine Parabel"],
          correct: 0,
        },
        loesung: "Parabel = Grad 2. Aufleiten → $f$ hat Grad 3. Ableiten → $f''$ hat Grad 1 (Gerade).",
        errType: 'ableitung',
      },
    ],
  },

  // ════════════════════════════════ M2 ════════════════════════════════
  {
    id: 'm2',
    nr: 2,
    title: 'Kurvendiskussion und Nullstellenform',
    short: 'Carport, Nullstellenform, Polynomform',
    quellen: 'ILA-Woche 3, S. 102–103 (Carport), S. 104',
    ziele: [
      'Funktionsgleichung in Nullstellenform aufstellen und $a$ bestimmen',
      'Nullstellenform in Polynomform umwandeln (ausmultiplizieren)',
      'Ordinatenabschnitt, Extrem- und Wendepunkte im Sachzusammenhang deuten',
    ],
    explain: [
      {
        title: 'Die Nullstellenform',
        text:
          'Kennst du die Nullstellen einer Funktion, kannst du sie sofort als Produkt schreiben:\n$$f(x) = a\\,(x - x_1)(x - x_2)(x - x_3)$$\nWarum? Ein Produkt ist $0$, wenn **ein Faktor** $0$ ist. Setzt du $x = x_1$ ein, wird $(x - x_1) = 0$.\n\n**Achtung Vorzeichen:** Nullstelle bei $-2$ → Faktor $(x + 2)$. Nullstelle bei $4$ → Faktor $(x - 4)$.\n\n**Berühren** statt Schneiden → doppelte Nullstelle → Faktor im Quadrat, z. B. $(x+2)^2$.',
        graph: {
          x: [-4, 6],
          y: [-10, 4],
          grid: [1, 2],
          curves: [{ f: nst, color: C.f, label: 'f' }],
          points: [
            { x: -2, y: 0, label: 'berührt: (x+2)²' },
            { x: 4, y: 0, label: 'schneidet: (x−4)' },
          ],
          caption: '$f(x) = \\frac{1}{4}(x+2)^2(x-4)$',
        },
        merke: 'Nullstelle $x_1$ → Faktor $(x - x_1)$. Berührpunkt → Faktor hoch 2.',
        check: {
          frage: 'Welche Nullstellen hat $f(x) = 2(x + 1)(x - 3)$?',
          answer: { kind: 'nums', values: [-1, 3] },
          loesung: '$(x + 1) = 0 \\Rightarrow x = -1$; $(x - 3) = 0 \\Rightarrow x = 3$.',
        },
      },
      {
        title: 'Den Faktor a bestimmen',
        text:
          'Die Nullstellen legen nur fest, **wo** der Graph die x-Achse trifft. Wie **hoch** oder **flach** er ist, bestimmt der Faktor $a$.\n\nSo findest du $a$: Setze einen **weiteren Punkt** ein (oft den Schnittpunkt mit der y-Achse) und löse nach $a$ auf.\n\n**Beispiel:** $f(x) = a(x+2)^2(x-4)$ geht durch $(0|-4)$:\n$$-4 = a \\cdot 2^2 \\cdot (-4) = -16a \\Rightarrow a = \\frac{1}{4}$$',
        merke: 'Punkt einsetzen → Gleichung nach $a$ lösen.',
        check: {
          frage: '$f(x) = a(x - 1)(x - 4)$ geht durch $(0|-8)$. Bestimme $a$.',
          answer: { kind: 'num', value: -2 },
          loesung: '$-8 = a \\cdot (-1) \\cdot (-4) = 4a \\Rightarrow a = -2$.',
        },
      },
      {
        title: 'Von der Nullstellenform zur Polynomform',
        text:
          'Zum Ableiten und Integrieren brauchst du die **Polynomform** $ax^3 + bx^2 + cx + d$. Dafür multiplizierst du aus – **Schritt für Schritt**:\n\n1. Zuerst zwei Klammern ausmultiplizieren.\n2. Dann das Ergebnis mit der dritten Klammer.\n3. Zum Schluss mit $a$ multiplizieren.\n\n**Beispiel:** $(x+2)^2(x-4) = (x^2 + 4x + 4)(x - 4) = x^3 - 4x^2 + 4x^2 - 16x + 4x - 16 = x^3 - 12x - 16$',
        merke: 'Jeden Summanden der ersten Klammer mit jedem der zweiten multiplizieren. Dann gleiche Potenzen zusammenfassen.',
        check: {
          frage: 'Multipliziere aus: $(x - 1)(x + 3)$',
          answer: { kind: 'expr', expr: 'x^2+2x-3' },
          loesung: '$x^2 + 3x - x - 3 = x^2 + 2x - 3$',
        },
      },
      {
        title: 'Fahrplan Kurvendiskussion',
        text:
          '1. **Nullstellen:** $f(x) = 0$\n2. **y-Achsenabschnitt (Ordinatenabschnitt):** $f(0)$ – die Zahl ohne $x$\n3. **Ableitungen:** $f\u2032$, $f\u2032\u2032$, $f\u2032\u2032\u2032$\n4. **Extrempunkte:** $f\u2032(x) = 0$, dann $f\u2032\u2032$ prüfen\n5. **Wendepunkte:** $f\u2032\u2032(x) = 0$, dann $f\u2032\u2032\u2032 \\neq 0$\n6. **Steilste Stelle:** ist eine Wendestelle\n7. **Steigungswinkel:** $\\alpha = \\arctan(f\u2032(x))$\n\nBeim **Carport** (ILA S. 102) heißt das zum Beispiel: $d(0) = 2,5$ ist die Höhe am Anfang des Dachs.',
        graph: {
          x: [-0.5, 10.5],
          y: [-0.5, 5],
          grid: [1, 1],
          curves: [{ f: carD, color: C.f, label: 'd', from: 0, to: 9.75 }],
          points: [
            { x: 0, y: 2.5, label: 'd(0) = 2,5' },
            { x: 3, y: 4, label: 'HP' },
            { x: 7.5, y: carD(7.5), label: 'TP' },
          ],
          caption: 'Carport-Dach (ILA S. 102)',
        },
        merke: 'Ordinatenabschnitt = $f(0)$ = absolutes Glied.',
      },
      {
        title: 'Spiegeln und Verschieben',
        text:
          '- $-f(x)$ → Graph wird an der **x-Achse gespiegelt**.\n- $f(x) + 4$ → Graph wird um 4 **nach oben** verschoben.\n- $-f(x) + 4$ → erst spiegeln, dann 4 nach oben.\n\nGenau das passiert beim Carport: Das Dach $d$ ist $d(x) = -f(x) + 4$.',
        merke: 'Minus vor $f$ = spiegeln. Plus Zahl = nach oben schieben.',
      },
    ],
    B: [{ task: 'ila-2', parts: ['2.1.1'] }],
    C: [{ task: 'ila-2', parts: ['2.1.2', '2.3.1'] }],
    D: [
      { task: 'ila-2', parts: ['2.2.1'] },
      { task: 'ila-3', parts: ['3.3'] },
    ],
    E: [{ task: 'n-m2' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: 'Welche Nullstellen hat $f(x) = 2(x + 1)(x - 3)$?',
        answer: { kind: 'nums', values: [-1, 3] },
        loesung: 'Jeder Faktor gleich null: $x = -1$ und $x = 3$.',
        errType: 'vorzeichen',
        known: [{ values: [1, -3], type: 'vorzeichen', msg: '$(x + 1) = 0$ bei $x = -1$, nicht bei $+1$.' }],
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: 'Der Graph berührt die x-Achse bei $x = 3$. Welcher Faktor gehört in die Nullstellenform?',
        answer: { kind: 'choice', options: ['$(x - 3)$', '$(x - 3)^2$', '$(x + 3)^2$'], correct: 1 },
        loesung: 'Berühren = doppelte Nullstelle → $(x - 3)^2$.',
        errType: 'formel',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: 'An welchem y-Wert schneidet $f(x) = x^3 - 2x + 1,5$ die y-Achse?',
        answer: { kind: 'num', value: 1.5 },
        loesung: '$f(0) = 1,5$ – das absolute Glied.',
        errType: 'formel',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: '$f(x) = a(x - 1)(x - 4)$ geht durch $(0|-8)$. Bestimme $a$.',
        answer: { kind: 'num', value: -2 },
        loesung: '$-8 = a \\cdot (-1)(-4) = 4a \\Rightarrow a = -2$.',
        errType: 'rechen',
        known: [{ value: 2, type: 'vorzeichen', msg: '$(-1) \\cdot (-4) = +4$, also $-8 = 4a$ → $a = -2$.' }],
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: 'Multipliziere aus: $(x - 1)^2(x + 2)$',
        answer: { kind: 'expr', expr: 'x^3-3x+2' },
        loesung: '$(x^2 - 2x + 1)(x + 2) = x^3 + 2x^2 - 2x^2 - 4x + x + 2 = x^3 - 3x + 2$',
        errType: 'rechen',
      },
      {
        id: 'q6',
        level: 'mittel',
        frage: 'Der Graph von $g$ entsteht, wenn man den Graphen von $f$ an der x-Achse spiegelt und um 2 nach oben verschiebt. Wie lautet $g(x)$?',
        answer: { kind: 'choice', options: ['$-f(x) + 2$', '$f(-x) + 2$', '$-f(x) - 2$', '$f(x) + 2$'], correct: 0 },
        loesung: 'Spiegeln an der x-Achse: $-f(x)$. Nach oben: $+2$.',
        errType: 'formel',
      },
      {
        id: 'q7',
        level: 'gln',
        frage: '$f(x) = a \\cdot x^2(x - 6)$ geht durch $(3|-27)$. Bestimme $a$.',
        answer: { kind: 'num', value: 1 },
        loesung: '$f(3) = a \\cdot 9 \\cdot (-3) = -27a = -27 \\Rightarrow a = 1$.',
        errType: 'rechen',
      },
      {
        id: 'q8',
        level: 'gln',
        frage: 'Eine Funktion 3. Grades hat die Nullstellen $-2$, $2$ und $4$ und es gilt $f(0) = -8$. Gib $f(x)$ in Polynomform an.',
        answer: { kind: 'expr', expr: '-1/2x^3+2x^2+2x-8' },
        loesung:
          '$f(x) = a(x+2)(x-2)(x-4)$; $f(0) = a \\cdot 2 \\cdot (-2) \\cdot (-4) = 16a = -8 \\Rightarrow a = -\\frac{1}{2}$.\n$f(x) = -\\frac{1}{2}(x^2 - 4)(x - 4) = -\\frac{1}{2}x^3 + 2x^2 + 2x - 8$',
        errType: 'rechen',
      },
    ],
  },

  // ════════════════════════════════ M3 ════════════════════════════════
  {
    id: 'm3',
    nr: 3,
    title: 'Extrempunkte und Sattelpunkt',
    short: "f' = 0, f'' prüfen",
    quellen: 'ILA-Woche 3, S. 104–105 (und Carport S. 102)',
    ziele: [
      'Hoch- und Tiefpunkte mit $f\u2032$ und $f\u2032\u2032$ berechnen',
      'Wendepunkte mit $f\u2032\u2032$ und $f\u2032\u2032\u2032$ berechnen',
      'Einen Sattelpunkt erkennen und nachweisen',
    ],
    explain: [
      {
        title: 'Hoch- und Tiefpunkte',
        text:
          'Ein **Hochpunkt** ist wie ein Berggipfel, ein **Tiefpunkt** wie eine Talsohle. Dort ist die Tangente **waagerecht**.\n\n**Schritt 1 (notwendig):** $f\u2032(x) = 0$ lösen. Das sind die Kandidaten.\n\n**Schritt 2 (hinreichend):** Kandidat in $f\u2032\u2032$ einsetzen:\n\n- $f\u2032\u2032(x_0) < 0$ → **Hochpunkt** (Rechtskurve, „Kappe“ ∩)\n- $f\u2032\u2032(x_0) > 0$ → **Tiefpunkt** (Linkskurve, „Schale“ ∪)\n\n**Schritt 3:** y-Wert mit $f(x_0)$ – in die **Ausgangsfunktion** einsetzen!',
        graph: {
          x: [-2.5, 2.5],
          y: [-3, 3],
          grid: [0.5, 1],
          curves: [{ f: x3m3x, color: C.f, label: 'f' }],
          points: [
            { x: -1, y: 2, label: 'HP(−1|2)' },
            { x: 1, y: -2, label: 'TP(1|−2)' },
          ],
          trace: { curve: 0, deriv: (x) => 3 * x * x - 3 },
          caption: '$f(x) = x^3 - 3x$',
        },
        merke: "$f'' < 0$ → Hochpunkt. $f'' > 0$ → Tiefpunkt. (Minus = Mütze auf = oben.)",
        check: {
          frage: "$f'(2) = 0$ und $f''(2) = -3$. Was liegt bei $x = 2$ vor?",
          answer: { kind: 'choice', options: ['Hochpunkt', 'Tiefpunkt', 'Sattelpunkt'], correct: 0 },
          loesung: "$f''(2) < 0$ → Hochpunkt.",
        },
      },
      {
        title: 'Wendepunkte',
        text:
          'Fahr mit dem Fahrrad den Graphen entlang: Mal lenkst du nach links (Linkskurve), mal nach rechts (Rechtskurve). Der Punkt, an dem du **umlenkst**, ist der **Wendepunkt**. Dort ist der Graph am steilsten (oder am flachsten).\n\n**Notwendig:** $f\u2032\u2032(x) = 0$\n\n**Hinreichend:** $f\u2032\u2032\u2032(x_0) \\neq 0$',
        merke: 'Wendepunkt: $f\u2032\u2032 = 0$ und $f\u2032\u2032\u2032 \\neq 0$.',
        check: {
          frage: '$f(x) = x^3 - 3x$. An welcher Stelle liegt der Wendepunkt?',
          answer: { kind: 'num', value: 0 },
          loesung: '$f\u2032\u2032(x) = 6x = 0 \\Rightarrow x = 0$; $f\u2032\u2032\u2032 = 6 \\neq 0$.',
        },
      },
      {
        title: 'Der Sattelpunkt',
        text:
          'Ein **Sattelpunkt** ist ein Wendepunkt mit **waagerechter Tangente**. Stell dir eine Straße vor, die bergauf geht, kurz eben wird und dann **weiter bergauf** geht. Kein Gipfel – nur eine kurze Pause.\n\nBedingungen:\n$$f\u2032(x_0) = 0, \\quad f\u2032\u2032(x_0) = 0, \\quad f\u2032\u2032\u2032(x_0) \\neq 0$$\n\nBeispiel: $f(x) = x^3$ bei $x = 0$.',
        graph: {
          x: [-2, 2],
          y: [-3, 3],
          grid: [0.5, 1],
          curves: [{ f: cub, color: C.f, label: 'f' }],
          points: [{ x: 0, y: 0, label: 'Sattelpunkt' }],
          trace: { curve: 0, deriv: (x) => 3 * x * x },
        },
        merke: 'Sattelpunkt = Wendepunkt + waagerechte Tangente.',
      },
      {
        title: "Wenn f''(x₀) = 0 ist",
        text:
          'Ist $f\u2032(x_0) = 0$ **und** $f\u2032\u2032(x_0) = 0$, hilft $f\u2032\u2032$ nicht weiter. Dann prüfst du den **Vorzeichenwechsel** von $f\u2032$:\n\n- $f\u2032$ wechselt das Vorzeichen → Hoch- oder Tiefpunkt.\n- $f\u2032$ wechselt **nicht** → Sattelpunkt.\n\n**Beispiel:** $f(x) = x^4$: $f\u2032(0) = 0$, $f\u2032\u2032(0) = 0$. Aber $f\u2032(-1) = -4 < 0$ und $f\u2032(1) = 4 > 0$ → VZW → **Tiefpunkt**, kein Sattelpunkt!',
        graph: {
          x: [-1.8, 1.8],
          y: [-0.5, 3],
          grid: [0.5, 0.5],
          curves: [{ f: (x) => x ** 4, color: C.f, label: 'x⁴' }],
        },
        merke: '$f\u2032\u2032 = 0$ allein beweist keinen Sattelpunkt!',
      },
    ],
    B: [{ task: 'x-carport-extrem' }],
    C: [{ task: 'x-h5-kurve' }],
    D: [{ task: 'x-f7', parts: ['wp'] }],
    E: [{ task: 'n-m3' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: "Bilde $f'(x)$ für $f(x) = x^3 - 3x$.",
        answer: { kind: 'expr', expr: '3x^2-3' },
        loesung: "$f'(x) = 3x^2 - 3$",
        errType: 'ableitung',
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: 'Was ist die notwendige Bedingung für eine Extremstelle?',
        answer: { kind: 'choice', options: ["$f'(x) = 0$", '$f(x) = 0$', "$f''(x) = 0$"], correct: 0 },
        loesung: "Waagerechte Tangente: $f'(x) = 0$.",
        errType: 'formel',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: "$f'(2) = 0$ und $f''(2) = -3$. Was liegt bei $x = 2$ vor?",
        answer: { kind: 'choice', options: ['Hochpunkt', 'Tiefpunkt', 'Sattelpunkt'], correct: 0 },
        loesung: "$f''(2) < 0$ → Hochpunkt.",
        errType: 'formel',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: 'Bestimme die Extremstellen von $f(x) = x^3 - 3x$.',
        answer: { kind: 'nums', values: [-1, 1] },
        loesung: "$f'(x) = 3x^2 - 3 = 0 \\Rightarrow x^2 = 1 \\Rightarrow x = \\pm 1$",
        errType: 'rechen',
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: '$f(x) = x^3 - 3x$. Welchen y-Wert hat der **Hochpunkt**?',
        answer: { kind: 'num', value: 2 },
        loesung: "$f''(x) = 6x$; $f''(-1) = -6 < 0$ → HP bei $x = -1$; $f(-1) = -1 + 3 = 2$.",
        errType: 'ableitung',
        known: [{ value: -2, type: 'formel', msg: "$-2$ ist der Tiefpunkt (bei $x = 1$, $f''(1) = 6 > 0$)." }],
      },
      {
        id: 'q6',
        level: 'mittel',
        frage: "$f(x) = x^4$: $f'(0) = 0$ und $f''(0) = 0$. Ist $(0|0)$ ein Sattelpunkt?",
        answer: {
          kind: 'choice',
          options: ["Ja, weil $f''(0) = 0$ ist.", "Nein: $f'$ wechselt bei 0 von − nach + → Tiefpunkt."],
          correct: 1,
        },
        loesung: "$f'(x) = 4x^3$: links negativ, rechts positiv → VZW → Tiefpunkt.",
        errType: 'formel',
      },
      {
        id: 'q7',
        level: 'gln',
        frage: '$f(x) = x^3 + 3x^2 + 3x - 1$. An welcher Stelle hat $f$ einen Sattelpunkt?',
        answer: { kind: 'num', value: -1 },
        loesung:
          "$f'(x) = 3x^2 + 6x + 3 = 3(x + 1)^2 = 0 \\Rightarrow x = -1$; $f''(x) = 6x + 6$, $f''(-1) = 0$; $f''' = 6 \\neq 0$ → Sattelpunkt bei $x = -1$ ($f(-1) = -2$).",
        errType: 'ableitung',
      },
      {
        id: 'q8',
        level: 'gln',
        quelle: 'Funktion aus ILA S. 102 (Frage ergänzt)',
        frage:
          'Carport: $d(x) = \\frac{2}{117}x^3 - \\frac{7}{26}x^2 + \\frac{15}{13}x + \\frac{5}{2}$ hat bei $x = 7,5$ einen Tiefpunkt. Wie hoch ist das Dach dort (in m, 2 Nachkommastellen)?',
        answer: { kind: 'num', value: carD(7.5), tol: 0.006 },
        loesung: '$d(7,5) \\approx 7,212 - 15,144 + 8,654 + 2,5 \\approx 3,22$ m',
        errType: 'rechen',
      },
    ],
  },

  // ════════════════════════════════ M4 ════════════════════════════════
  {
    id: 'm4',
    nr: 4,
    title: 'Tangenten und Normalen',
    short: 'Wendetangente, Normale, prüfen',
    quellen: 'ILA-Woche 3, S. 107; Script Mathe S. 113',
    ziele: [
      'Tangentengleichung an einer Stelle $x_0$ aufstellen (auch Wendetangente)',
      'Normalengleichung aufstellen',
      'Prüfen, ob eine gegebene Gerade eine Normale ist',
    ],
    explain: [
      {
        title: 'Die Tangente',
        text:
          'Eine **Tangente** ist eine Gerade, die den Graphen in einem Punkt $P(x_0|f(x_0))$ **berührt** und dort **dieselbe Steigung** hat wie der Graph.\n\nDu brauchst nur zwei Zahlen:\n\n- den Punkt: $f(x_0)$\n- die Steigung: $f\u2032(x_0)$\n\n$$t(x) = f\u2032(x_0)\\,(x - x_0) + f(x_0)$$',
        graph: {
          x: [-2, 3],
          y: [-2, 5],
          grid: [1, 1],
          curves: [
            { f: sq, color: C.f, label: 'f' },
            { f: (x) => 2 * x - 1, color: C.t, label: 't', dashed: true },
          ],
          points: [{ x: 1, y: 1, label: 'P(1|1)' }],
          caption: '$f(x) = x^2$, Tangente bei $x_0 = 1$: $t(x) = 2x - 1$',
        },
        merke: '$t(x) = f\u2032(x_0)(x - x_0) + f(x_0)$',
        check: {
          frage: 'Bestimme die Tangente an $f(x) = x^2$ bei $x_0 = 1$.',
          answer: { kind: 'expr', expr: '2x-1' },
          loesung: '$f(1) = 1$, $f\u2032(1) = 2$ → $t(x) = 2(x - 1) + 1 = 2x - 1$.',
        },
      },
      {
        title: 'Die Normale',
        text:
          'Die **Normale** geht durch denselben Punkt, steht aber **senkrecht** (90°) auf der Tangente – wie die zwei Striche eines Pluszeichens.\n\nZwei Geraden sind senkrecht, wenn $m_t \\cdot m_n = -1$. Also:\n$$m_n = -\\frac{1}{f\u2032(x_0)}$$\n„Negativer Kehrwert“: Bruch umdrehen **und** Vorzeichen wechseln. Aus $2$ wird $-\\frac{1}{2}$.\n\n$$n(x) = -\\frac{1}{f\u2032(x_0)}\\,(x - x_0) + f(x_0)$$',
        graph: {
          x: [-2, 3],
          y: [-1, 4],
          grid: [1, 1],
          curves: [
            { f: sq, color: C.f, label: 'f' },
            { f: (x) => 2 * x - 1, color: C.t, label: 't', dashed: true },
            { f: (x) => -0.5 * x + 1.5, color: C.n, label: 'n', dashed: true },
          ],
          points: [{ x: 1, y: 1, label: 'P' }],
        },
        merke: '$m_t \\cdot m_n = -1$, also $m_n = -\\frac{1}{m_t}$.',
        check: {
          frage: 'Die Tangente hat die Steigung $4$. Welche Steigung hat die Normale?',
          answer: { kind: 'num', value: -0.25 },
          loesung: '$m_n = -\\frac{1}{4} = -0,25$.',
        },
      },
      {
        title: 'Die Wendetangente',
        text:
          'Die **Wendetangente** ist einfach die Tangente im **Wendepunkt**. Du rechnest also erst den Wendepunkt aus ($f\u2032\u2032 = 0$), dann die Tangente an dieser Stelle.\n\nIn ILA S. 107 ist der Wendepunkt $W(0|0)$ und $f\u2032(0) = -3,6$ → $t(x) = -3,6x$.',
        merke: 'Wendetangente: 1. Wendestelle, 2. Tangente an dieser Stelle.',
      },
      {
        title: 'Ist die Gerade eine Normale?',
        text:
          'Eine Gerade $g$ ist die Normale an der Stelle $x_0$, wenn **beide** Bedingungen erfüllt sind:\n\n1. $g$ geht durch den Punkt: $g(x_0) = f(x_0)$\n2. Die Steigung passt: $f\u2032(x_0) \\cdot m_g = -1$\n\nIst **eine** Bedingung falsch → keine Normale.',
        merke: 'Punkt prüfen **und** Steigung prüfen.',
      },
      {
        title: "Sonderfall f'(x₀) = 0",
        text:
          'Ist die Tangente waagerecht ($f\u2032(x_0) = 0$, z. B. im Hochpunkt), kannst du nicht durch $0$ teilen. Die Normale ist dann **senkrecht**: $x = x_0$.',
        merke: 'Waagerechte Tangente → senkrechte Normale $x = x_0$.',
      },
    ],
    B: [{ task: 'ila-7', parts: ['7.1'] }],
    C: [{ task: 'ila-7', parts: ['7.2'] }],
    D: [{ task: 's3', parts: ['3.3'] }],
    E: [{ task: 'n-m4' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: 'Die Tangente hat die Steigung $2$. Welche Steigung hat die Normale?',
        answer: { kind: 'num', value: -0.5 },
        loesung: '$m_n = -\\frac{1}{2}$.',
        errType: 'formel',
        known: [
          { value: -2, type: 'formel', msg: 'Nicht nur das Vorzeichen wechseln – auch den Kehrwert bilden.' },
          { value: 0.5, type: 'vorzeichen', msg: 'Kehrwert stimmt, aber das Vorzeichen muss wechseln: $-\\frac{1}{2}$.' },
        ],
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: 'Welche Formel beschreibt die Tangente an der Stelle $x_0$?',
        answer: {
          kind: 'choice',
          options: ["$t(x) = f'(x_0)(x - x_0) + f(x_0)$", "$t(x) = f(x_0)(x - x_0) + f'(x_0)$", "$t(x) = f'(x_0) \\cdot x + f(x_0)$"],
          correct: 0,
        },
        loesung: 'Steigung $f\u2032(x_0)$ vor die Klammer, Punkt $f(x_0)$ dazu.',
        errType: 'formel',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: 'Zwei Geraden stehen senkrecht aufeinander, wenn …',
        answer: { kind: 'choice', options: ['$m_1 \\cdot m_2 = -1$', '$m_1 = m_2$', '$m_1 + m_2 = 0$'], correct: 0 },
        loesung: 'Senkrecht: Produkt der Steigungen $= -1$.',
        errType: 'formel',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: 'Bestimme die Tangente an $f(x) = x^2$ bei $x_0 = 1$.',
        answer: { kind: 'expr', expr: '2x-1' },
        loesung: '$t(x) = 2(x - 1) + 1 = 2x - 1$',
        errType: 'formel',
        known: [{ expr: '2x+1', type: 'formel', msg: 'Du hast $(x - x_0)$ vergessen: $t(x) = 2(x - 1) + 1$.' }],
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: 'Bestimme die Normale an $f(x) = x^2$ bei $x_0 = 1$.',
        answer: { kind: 'expr', expr: '-1/2x+3/2' },
        loesung: '$n(x) = -\\frac{1}{2}(x - 1) + 1 = -\\frac{1}{2}x + 1,5$',
        errType: 'formel',
      },
      {
        id: 'q6',
        level: 'mittel',
        quelle: 'Funktion aus ILA S. 107 (Frage ergänzt)',
        frage: '$f(x) = \\frac{2}{5}x^3 - \\frac{18}{5}x$. Bestimme die Tangente bei $x_0 = 3$.',
        answer: { kind: 'expr', expr: '7.2x-21.6' },
        loesung: "$f(3) = 10,8 - 10,8 = 0$; $f'(x) = \\frac{6}{5}x^2 - \\frac{18}{5}$, $f'(3) = 7,2$ → $t(x) = 7,2(x - 3) = 7,2x - 21,6$",
        errType: 'formel',
      },
      {
        id: 'q7',
        level: 'gln',
        quelle: 'Funktion aus Script S. 113 (Frage ergänzt)',
        frage: '$f(x) = -\\frac{1}{8}x^3 + \\frac{3}{2}x + 2$. Bestimme die Normale bei $x_0 = 0$.',
        answer: { kind: 'expr', expr: '-2/3x+2' },
        loesung: "$f(0) = 2$; $f'(x) = -\\frac{3}{8}x^2 + \\frac{3}{2}$, $f'(0) = 1,5$ → $m_n = -\\frac{2}{3}$ → $n(x) = -\\frac{2}{3}x + 2$",
        errType: 'formel',
        known: [{ expr: '1.5x+2', type: 'formel', msg: 'Das ist die Tangente. Normale: negativer Kehrwert der Steigung.' }],
      },
      {
        id: 'q8',
        level: 'gln',
        frage: 'Wahr oder falsch: $g(x) = -x$ ist die Normale an $f(x) = x^3 - 2x$ an der Stelle $x_0 = 1$.',
        answer: { kind: 'tf', correct: true },
        loesung:
          "Punkt: $f(1) = -1$ und $g(1) = -1$ ✓. Steigung: $f'(x) = 3x^2 - 2$, $f'(1) = 1$; $1 \\cdot (-1) = -1$ ✓. Beide Bedingungen erfüllt → **wahr**.",
        errType: 'formel',
      },
    ],
  },

  // ════════════════════════════════ M5 ════════════════════════════════
  {
    id: 'm5',
    nr: 5,
    title: 'Steigungswinkel',
    short: 'α = arctan(m)',
    quellen: 'ILA-Woche 3, S. 103 (Carport), S. 108 (Fußball)',
    ziele: [
      'Aus einer Steigung den Steigungswinkel berechnen',
      'Steigungswinkel eines Graphen an einer Stelle berechnen',
      'Die steilste Stelle finden und deren Winkel angeben',
    ],
    explain: [
      {
        title: 'Steigung und Winkel',
        text:
          'Die Steigung $m$ sagt: „Gehe 1 nach rechts – wie weit geht es nach oben?“ Der **Steigungswinkel** $\\alpha$ ist der Winkel zwischen der Geraden und der x-Achse.\n\n$$\\tan(\\alpha) = m \\qquad \\Rightarrow \\qquad \\alpha = \\arctan(m)$$\n\nAlltag: Ein Verkehrsschild „10 % Steigung“ bedeutet $m = 0,1$ → $\\alpha = \\arctan(0,1) \\approx 5,71°$.\n\n**Taschenrechner auf DEG** (Grad) stellen! Die Taste heißt oft $\\tan^{-1}$.',
        graph: {
          x: [-0.5, 4],
          y: [-0.5, 3],
          grid: [1, 1],
          curves: [{ f: (x) => 0.5 * x, color: C.t, label: 'm = 0,5' }],
          caption: '$m = 0,5$ → $\\alpha = \\arctan(0,5) \\approx 26,57°$',
        },
        merke: '$\\alpha = \\arctan(m)$ – Rechner im DEG-Modus.',
        check: {
          frage: 'Steigung $m = 1$. Wie groß ist der Steigungswinkel in Grad?',
          answer: { kind: 'num', value: 45, tol: 0.06 },
          loesung: '$\\arctan(1) = 45°$.',
        },
      },
      {
        title: 'Winkel am Graphen',
        text:
          'Beim Graphen ändert sich die Steigung ständig. An der Stelle $x_0$ ist die Steigung $m = f\u2032(x_0)$. Also:\n\n1. $f\u2032(x)$ bilden\n2. $f\u2032(x_0)$ ausrechnen\n3. $\\alpha = \\arctan(f\u2032(x_0))$\n\nIst $f\u2032(x_0)$ negativ, kommt ein **negativer Winkel** heraus: Es geht bergab (Gefälle). Als Neigungswinkel gibst du dann den **Betrag** an.',
        merke: 'Zuerst ableiten, dann einsetzen, dann arctan.',
        check: {
          frage: '$f(x) = x^2$. Wie groß ist der Steigungswinkel bei $x = 1,5$ (in Grad)?',
          answer: { kind: 'num', value: (Math.atan(3) * 180) / Math.PI, tol: 0.06 },
          loesung: '$f\u2032(1,5) = 3$ → $\\alpha = \\arctan(3) \\approx 71,57°$.',
        },
      },
      {
        title: 'Die steilste Stelle',
        text:
          'Wo ist ein Graph am steilsten? Dort, wo die Steigung $f\u2032$ am größten (oder kleinsten) ist. Das ist ein Extrempunkt von $f\u2032$ – also eine **Wendestelle** von $f$.\n\n1. $f\u2032\u2032(x) = 0$ lösen → Wendestelle $x_W$\n2. $f\u2032(x_W)$ = größte Steigung\n3. Winkel mit $\\arctan$\n\nBeim Carport (ILA S. 103): $x_W = 5,25$, $d\u2032(5,25) = -\\frac{27}{104}$ → Neigung $\\approx 14,55°$.',
        merke: 'Steilste Stelle = Wendestelle.',
      },
    ],
    B: [{ task: 'ila-2', parts: ['2.3.2', '2.3.3'] }],
    C: [{ task: 'ila-8', parts: ['8.2.1', '8.2.2'] }],
    D: [
      { task: 'ila-8', parts: ['8.2.3'] },
      { task: 'x-f7', parts: ['winkel'] },
    ],
    E: [{ task: 'n-m5' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: 'Mit welcher Taschenrechner-Funktion berechnest du den Winkel aus der Steigung $m$?',
        answer: { kind: 'choice', options: ['$\\tan$', '$\\arctan$ ($\\tan^{-1}$)', '$\\sin$'], correct: 1 },
        loesung: '$\\alpha = \\arctan(m)$.',
        errType: 'formel',
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: 'Steigung $m = 1$. Steigungswinkel in Grad?',
        answer: { kind: 'num', value: 45, tol: 0.06 },
        loesung: '$\\arctan(1) = 45°$.',
        errType: 'formel',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: "$f(x) = x^2$. Berechne $f'(1,5)$.",
        answer: { kind: 'num', value: 3 },
        loesung: "$f'(x) = 2x$, $f'(1,5) = 3$.",
        errType: 'ableitung',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: 'Steigung $m = 0,5$. Steigungswinkel in Grad?',
        answer: { kind: 'num', value: (Math.atan(0.5) * 180) / Math.PI, tol: 0.06 },
        loesung: '$\\arctan(0,5) \\approx 26,57°$.',
        errType: 'formel',
        known: [{ value: 0.4636, type: 'formel', msg: 'Das ist das Bogenmaß (RAD). Stelle den Rechner auf DEG!' }],
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: '$f(x) = x^2$. Steigungswinkel bei $x = 1,5$ (Grad)?',
        answer: { kind: 'num', value: (Math.atan(3) * 180) / Math.PI, tol: 0.06 },
        loesung: "$f'(1,5) = 3$ → $\\arctan(3) \\approx 71,57°$.",
        errType: 'formel',
        known: [{ value: (Math.atan(2.25) * 180) / Math.PI, type: 'formel', msg: "Du hast $f(1,5)$ statt $f'(1,5)$ benutzt. Der Winkel kommt von der **Steigung**." }],
      },
      {
        id: 'q6',
        level: 'mittel',
        frage: 'Eine Straße hat 20 % Gefälle ($m = -0,2$). Wie groß ist der Neigungswinkel (Betrag, in Grad)?',
        answer: { kind: 'num', value: (Math.atan(0.2) * 180) / Math.PI, tol: 0.06, abs: true },
        loesung: '$\\arctan(-0,2) \\approx -11,31°$ → Neigungswinkel $11,31°$.',
        errType: 'formel',
      },
      {
        id: 'q7',
        level: 'gln',
        quelle: 'Funktion aus ILA S. 108 (Frage ergänzt)',
        frage: 'Fußball: $h(x) = -\\frac{1}{288}x^3 + \\frac{1}{16}x^2$. Steigungswinkel der Flugbahn bei $x = 3$ (Grad)?',
        answer: { kind: 'num', value: (Math.atan(0.28125) * 180) / Math.PI, tol: 0.06 },
        loesung: "$h'(x) = -\\frac{1}{96}x^2 + \\frac{1}{8}x$; $h'(3) = -0,09375 + 0,375 = 0,28125$ → $\\alpha \\approx 15,71°$.",
        errType: 'formel',
      },
      {
        id: 'q8',
        level: 'gln',
        quelle: 'Funktion aus ILA S. 102/103 (Frage ergänzt)',
        frage: "Carport: $d'(x) = \\frac{2}{39}x^2 - \\frac{7}{13}x + \\frac{15}{13}$. Steigungswinkel am Anfang ($x = 0$)?",
        answer: { kind: 'num', value: (Math.atan(15 / 13) * 180) / Math.PI, tol: 0.06 },
        loesung: "$d'(0) = \\frac{15}{13} \\approx 1,154$ → $\\alpha \\approx 49,09°$.",
        errType: 'formel',
      },
    ],
  },

  // ════════════════════════════════ M6 ════════════════════════════════
  {
    id: 'm6',
    nr: 6,
    title: 'Stammfunktionen und Integralrechnung',
    short: 'Aufleiten, Integral, Bestand',
    quellen: 'ILA-Woche 3, S. 104–108; Script Mathe S. 114–119',
    ziele: [
      'Stammfunktionen bilden (auch mit Bedingung für $C$)',
      'Bestimmte Integrale berechnen und orientierte Fläche von Flächeninhalt unterscheiden',
      'Änderungsrate und Bestand im Sachzusammenhang deuten',
    ],
    explain: [
      {
        title: 'Aufleiten = Rückwärts-Ableiten',
        text:
          'Eine **Stammfunktion** $F$ ist eine Funktion, deren Ableitung $f$ ergibt: $F\u2032 = f$.\n\n**Potenzregel rückwärts:** Exponent **plus 1**, dann **durch den neuen Exponenten** teilen.\n$$x^n \\;\\to\\; \\frac{1}{n+1}x^{n+1}$$\n\n- $3x^2 \\to x^3$\n- $x \\to \\frac{1}{2}x^2$\n- $5 \\to 5x$\n\n**+ C:** Eine Konstante fällt beim Ableiten weg. Darum gibt es unendlich viele Stammfunktionen: $F(x) + C$.\n\n**Kontrolle:** Leite dein $F$ ab. Kommt $f$ heraus? Dann stimmt es.',
        merke: 'Hoch 1 mehr, durch die neue Hochzahl teilen. Probe: ableiten!',
        check: {
          frage: 'Gib eine Stammfunktion von $f(x) = 4x^3 - 2x + 5$ an.',
          answer: { kind: 'expr', expr: 'x^4-x^2+5x', anti: true },
          loesung: '$F(x) = x^4 - x^2 + 5x (+C)$',
        },
      },
      {
        title: 'Das bestimmte Integral',
        text:
          '$$\\int_a^b f(x)\\,dx = F(b) - F(a)$$\n\n**Obere Grenze minus untere Grenze.** Das $C$ fällt dabei weg.\n\nAlltag: $f$ ist die **Geschwindigkeit**, mit der Wasser in eine Wanne läuft (Liter pro Minute). Das Integral von $a$ bis $b$ ist die **Wassermenge**, die in dieser Zeit dazukommt.\n\n**Tipp:** Schreibe $F(b)$ und $F(a)$ getrennt aus und setze negative Zahlen in Klammern.',
        merke: '$\\int_a^b f(x)\\,dx = F(b) - F(a)$',
        check: {
          frage: 'Berechne $\\int_0^2 3x^2\\,dx$.',
          answer: { kind: 'num', value: 8 },
          loesung: '$[x^3]_0^2 = 8 - 0 = 8$.',
        },
      },
      {
        title: 'Integral ≠ Fläche',
        text:
          'Das Integral zählt Flächen **unter** der x-Achse **negativ**. Darum kann ein Integral $0$ oder negativ sein – eine Fläche nie!\n\nIm Bild: $f(x) = x^3 - 4x$. Die blaue Fläche ist $+4$, die pinke $-4$. Das Integral von $-2$ bis $2$ ist $0$, die Fläche aber $8$.\n\n**So berechnest du Flächeninhalte:**\n\n1. Nullstellen im Intervall bestimmen\n2. An den Nullstellen **aufteilen**\n3. Jedes Teilintegral einzeln berechnen\n4. **Beträge** addieren',
        graph: {
          x: [-3, 3],
          y: [-4, 4],
          grid: [0.5, 1],
          curves: [{ f: x3m4x, color: C.f, label: 'f' }],
          areas: [
            { top: x3m4x, from: -2, to: 0, color: C.area },
            { top: () => 0, bottom: x3m4x, from: 0, to: 2, color: C.area2 },
          ],
        },
        merke: 'Fläche = Summe der **Beträge** der Teilintegrale.',
        check: {
          frage: '$\\int_1^3 f(x)\\,dx = -6$. Wie groß ist die Fläche zwischen Graph und x-Achse (keine Nullstelle dazwischen)?',
          answer: { kind: 'num', value: 6, area: true },
          loesung: 'Fläche $= |-6| = 6$ FE.',
        },
      },
      {
        title: 'Änderungsrate und Bestand',
        text:
          'Viele Anwendungsaufgaben geben nicht den Bestand, sondern die **Änderungsrate** an (z. B. € pro Woche, m³ pro Stunde).\n\n- **Rate > 0** → Bestand **nimmt zu**. **Rate < 0** → Bestand **nimmt ab**.\n- Nullstelle der Rate mit VZW → Bestand hat **Maximum oder Minimum**.\n- Maximum der Rate → **stärkste Zunahme** des Bestands.\n\n$$\\text{Bestand}(b) = \\text{Anfangsbestand} + \\int_a^b \\text{Rate}(t)\\,dt$$\n\nBeispiel Aktie (Script S. 114): Start 33 €, Rate $r(t)$. Nach 12 Wochen: $33 + 54 = 87$ €.',
        graph: {
          x: [-0.8, 20.5],
          y: [-27, 23],
          grid: [2, 5],
          xLabel: 't in Wochen',
          curves: [{ f: aktie, color: C.d, label: 'r', from: 0, to: 20 }],
          areas: [{ top: aktie, from: 0, to: 12, color: C.area }],
          caption: 'Fläche unter der Rate = Änderung des Kurses',
        },
        merke: 'Integral der Rate = **Änderung** des Bestands. Anfangsbestand dazurechnen!',
      },
      {
        title: 'Stammfunktion durch einen Punkt',
        text:
          'Manchmal soll $F$ durch einen bestimmten Punkt gehen. Dann bestimmst du $C$:\n\n1. $F(x) = \\ldots + C$ aufschreiben\n2. Punkt einsetzen\n3. Nach $C$ auflösen\n\n**Beispiel:** $f(x) = x^2$, $F$ soll durch $(1|0)$ gehen: $F(x) = \\frac{1}{3}x^3 + C$; $0 = \\frac{1}{3} + C \\Rightarrow C = -\\frac{1}{3}$.',
        merke: 'Punkt einsetzen → $C$ ausrechnen.',
      },
    ],
    B: [{ task: 'ila-3', parts: ['3.1'] }],
    C: [
      { task: 'ila-4' },
      { task: 's-wasser', parts: ['e', 'f'] },
    ],
    D: [{ task: 'ila-5' }, { task: 's-aktie', parts: ['b', 'c'] }],
    E: [{ task: 'n-m6a' }, { task: 'n-m6b' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: 'Gib eine Stammfunktion von $f(x) = 3x^2$ an.',
        answer: { kind: 'expr', expr: 'x^3', anti: true },
        loesung: '$F(x) = x^3 (+C)$',
        errType: 'integration',
        known: [{ expr: '6x', type: 'integration', msg: 'Das ist die Ableitung. Aufleiten: Exponent + 1, durch den neuen Exponenten teilen.' }],
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: 'Gib eine Stammfunktion von $f(x) = 4x^3 - 2x + 5$ an.',
        answer: { kind: 'expr', expr: 'x^4-x^2+5x', anti: true },
        loesung: '$F(x) = x^4 - x^2 + 5x (+C)$',
        errType: 'integration',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: 'Berechne $\\int_0^2 3x^2\\,dx$.',
        answer: { kind: 'num', value: 8 },
        loesung: '$[x^3]_0^2 = 8$.',
        errType: 'integration',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: 'Berechne $\\int_{-1}^{2} (x^2 - 1)\\,dx$.',
        answer: { kind: 'num', value: 0 },
        loesung: '$\\left[\\frac{1}{3}x^3 - x\\right]_{-1}^{2} = \\left(\\frac{8}{3} - 2\\right) - \\left(-\\frac{1}{3} + 1\\right) = \\frac{2}{3} - \\frac{2}{3} = 0$. (Die Flächen über und unter der Achse heben sich auf.)',
        errType: 'vorzeichen',
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: 'Berechne den Inhalt der Fläche zwischen $f(x) = -x^2 + 4$ und der x-Achse.',
        answer: { kind: 'num', value: 32 / 3, area: true },
        loesung: 'Nullstellen $\\pm 2$; $\\left[-\\frac{1}{3}x^3 + 4x\\right]_{-2}^{2} = \\frac{16}{3} - \\left(-\\frac{16}{3}\\right) = \\frac{32}{3} \\approx 10,67$ FE',
        errType: 'integration',
      },
      {
        id: 'q6',
        level: 'mittel',
        frage: 'In einem Becken sind 5 Liter. Zufluss: $f(t) = 2t + 3$ (Liter pro Minute). Wie viele Liter sind nach 2 Minuten im Becken?',
        answer: { kind: 'num', value: 15 },
        loesung: '$\\int_0^2 (2t + 3)\\,dt = [t^2 + 3t]_0^2 = 10$ → $5 + 10 = 15$ Liter.',
        errType: 'sachzusammenhang',
        known: [
          { value: 10, type: 'sachzusammenhang', msg: 'Das ist nur der Zufluss. Die 5 Liter vom Anfang kommen dazu.' },
          { value: 7, type: 'sachzusammenhang', msg: '$f(2) = 7$ ist die Rate (L/min) bei $t = 2$, nicht die Menge.' },
        ],
      },
      {
        id: 'q7',
        level: 'gln',
        frage: 'Berechne den Inhalt der Fläche zwischen $f(x) = x^3 - 4x$ und der x-Achse über dem Intervall $[0; 3]$.',
        answer: { kind: 'num', value: 10.25, area: true },
        loesung:
          'Nullstelle $x = 2$ liegt im Intervall → aufteilen. $F(x) = \\frac{1}{4}x^4 - 2x^2$.\n$\\int_0^2 = -4$, $\\int_2^3 = \\frac{81}{4} - 18 + 4 = 6,25$.\n$A = 4 + 6,25 = 10,25$ FE',
        errType: 'intervall',
        known: [{ value: 2.25, type: 'intervall', msg: 'Das ist das Integral von 0 bis 3 – bei der Nullstelle $x = 2$ musst du aufteilen!' }],
      },
      {
        id: 'q8',
        level: 'gln',
        quelle: 'Funktion aus Script S. 114 (Frage ergänzt)',
        frage: 'Aktie: $r(t) = -\\frac{1}{8}t^2 + \\frac{5}{4}t + 3$ (€ pro Woche). Um wie viel € ändert sich der Kurs von Woche 12 bis Woche 20?',
        answer: { kind: 'num', value: -232 / 3, tol: 0.02 },
        loesung:
          '$R(t) = -\\frac{1}{24}t^3 + \\frac{5}{8}t^2 + 3t$; $R(20) = -\\frac{70}{3}$, $R(12) = 54$ → $-\\frac{70}{3} - 54 = -\\frac{232}{3} \\approx -77,33$ €. Der Kurs fällt um ca. 77,33 €.',
        errType: 'integration',
      },
    ],
  },

  // ════════════════════════════════ M7 ════════════════════════════════
  {
    id: 'm7',
    nr: 7,
    title: 'Flächen zwischen zwei Graphen',
    short: 'Schnittstellen, d = f − g',
    quellen: 'Script Mathe S. 109–113',
    ziele: [
      'Schnittstellen zweier Graphen berechnen',
      'Fläche zwischen zwei Graphen mit der Differenzfunktion berechnen',
      'Bei mehreren Schnittstellen oder vorgegebenem Intervall richtig aufteilen',
    ],
    explain: [
      {
        title: 'Die Idee',
        text:
          'Stell dir zwei Wege vor, dazwischen liegt ein Rasenstreifen. Wie groß ist der Rasen? Du nimmst an jeder Stelle die **Höhe zwischen den Wegen**: oben minus unten.\n\nGenau das macht die **Differenzfunktion**:\n$$d(x) = f(x) - g(x)$$\n$$A = \\left|\\int_a^b d(x)\\,dx\\right|$$\n\nIm Bild (Script S. 109): $g(x) = x + 1$ liegt oben, $f(x) = x^2 - 2x + 1$ unten.',
        graph: {
          x: [-1, 4],
          y: [-1, 5],
          grid: [1, 1],
          curves: [
            { f: s1f, color: C.f, label: 'f' },
            { f: s1g, color: C.g, label: 'g' },
          ],
          areas: [{ top: s1g, bottom: s1f, from: 0, to: 3, color: C.area }],
        },
        merke: 'Fläche zwischen zwei Graphen = Betrag des Integrals von $f - g$.',
      },
      {
        title: 'Fahrplan in 5 Schritten',
        text:
          '1. **Schnittstellen:** $f(x) = g(x)$ bzw. $d(x) = 0$ lösen\n2. **Differenzfunktion:** $d(x) = f(x) - g(x)$ – Klammer um $g$!\n3. **Stammfunktion** $D(x)$ bilden\n4. **Integral** zwischen benachbarten Schnittstellen\n5. **Betrag** nehmen (bei mehreren Teilflächen: Beträge addieren)',
        merke: '$d(x) = f(x) - (g(x))$ – die Klammer verhindert Vorzeichenfehler.',
        check: {
          frage: 'Bilde $d(x) = f(x) - g(x)$ für $f(x) = x^2 - x - 1$ und $g(x) = x + 2$.',
          answer: { kind: 'expr', expr: 'x^2-2x-3' },
          loesung: '$x^2 - x - 1 - (x + 2) = x^2 - 2x - 3$',
        },
      },
      {
        title: 'Wer liegt oben?',
        text:
          'Wenn du $d = \\text{oben} - \\text{unten}$ rechnest, ist das Integral positiv. Rechnest du andersherum, wird es negativ – **das ist kein Fehler**, wenn du am Ende den **Betrag** nimmst.\n\nWer oben liegt, findest du mit einem **Testwert** zwischen den Schnittstellen: Setze z. B. die Mitte in beide Funktionen ein.',
        merke: 'Mit Betrag ist es egal, ob du $f - g$ oder $g - f$ rechnest.',
        check: {
          frage: '$f(x) = x^2$ und $g(x) = x$ schneiden sich bei 0 und 1. Wer liegt dazwischen oben?',
          answer: { kind: 'choice', options: ['f', 'g'], correct: 1 },
          loesung: 'Testwert $0,5$: $f(0,5) = 0,25$, $g(0,5) = 0,5$ → $g$ liegt oben.',
        },
      },
      {
        title: 'Mehrere Teilflächen',
        text:
          'Gibt es **drei** Schnittstellen (oder liegt eine Schnittstelle **im vorgegebenen Intervall**), wechseln die Graphen oben/unten. Dann musst du **aufteilen**, sonst heben sich die Teile auf.\n\nIm Bild: $f(x) = -x^2 + 3$ und $g(x) = -1$ – nur eine Fläche. Bei Script S. 113 (Aufgabe 3) gibt es dagegen drei Schnittstellen ($-4$, $0$, $4$): $\\int_{-4}^{4} d = 0$, aber die Fläche ist $16$ FE.',
        graph: {
          x: [-3, 3],
          y: [-2, 4],
          grid: [1, 1],
          curves: [
            { f: fx2, color: C.f, label: 'f' },
            { f: fminus1, color: C.g, label: 'g' },
          ],
          areas: [{ top: fx2, bottom: fminus1, from: -2, to: 2, color: C.area }],
        },
        merke: 'Jede Schnittstelle zwischen den Grenzen ist eine neue Teilgrenze.',
      },
    ],
    B: [{ task: 's1a' }],
    C: [{ task: 's1b' }, { task: 's2a' }],
    D: [{ task: 's2b' }, { task: 's3', parts: ['3.2'] }],
    E: [{ task: 'n-m7a' }, { task: 'n-m7b' }],
    quiz: [
      {
        id: 'q1',
        level: 'leicht',
        frage: 'Berechne die Schnittstellen von $f(x) = x^2$ und $g(x) = x$.',
        answer: { kind: 'nums', values: [0, 1] },
        loesung: '$x^2 = x \\Rightarrow x^2 - x = x(x - 1) = 0 \\Rightarrow x = 0, x = 1$',
        errType: 'rechen',
        known: [{ values: [1], type: 'rechen', msg: 'Nicht durch $x$ teilen – dabei geht $x = 0$ verloren. Ausklammern!' }],
      },
      {
        id: 'q2',
        level: 'leicht',
        frage: 'Wie berechnet man die Fläche zwischen zwei Graphen (Schnittstellen $a$ und $b$)?',
        answer: {
          kind: 'choice',
          options: [
            '$A = \\left|\\int_a^b (f(x) - g(x))\\,dx\\right|$',
            '$A = \\int_a^b f(x)\\,dx \\cdot \\int_a^b g(x)\\,dx$',
            '$A = |f(b) - g(a)|$',
          ],
          correct: 0,
        },
        loesung: 'Differenzfunktion integrieren, Betrag nehmen.',
        errType: 'formel',
      },
      {
        id: 'q3',
        level: 'leicht',
        frage: '$f(x) = x^2$, $g(x) = x$. Welche Funktion liegt zwischen 0 und 1 oben?',
        answer: { kind: 'choice', options: ['f', 'g'], correct: 1 },
        loesung: 'Testwert $0,5$: $f = 0,25 < g = 0,5$ → $g$ oben.',
        errType: 'obenunten',
      },
      {
        id: 'q4',
        level: 'mittel',
        frage: 'Berechne die Fläche zwischen $f(x) = x^2$ und $g(x) = x$.',
        answer: { kind: 'num', value: 1 / 6, tol: 0.003, area: true },
        loesung: '$\\int_0^1 (x - x^2)\\,dx = \\left[\\frac{1}{2}x^2 - \\frac{1}{3}x^3\\right]_0^1 = \\frac{1}{6} \\approx 0,167$ FE',
        errType: 'integration',
      },
      {
        id: 'q5',
        level: 'mittel',
        frage: 'Bilde $d(x) = f(x) - g(x)$ für $f(x) = x^2 - x - 1$ und $g(x) = x + 2$.',
        answer: { kind: 'expr', expr: 'x^2-2x-3' },
        loesung: '$x^2 - x - 1 - (x + 2) = x^2 - 2x - 3$',
        errType: 'vorzeichen',
        known: [{ expr: 'x^2-2x+1', type: 'vorzeichen', msg: 'Klammer! $-(x + 2) = -x - 2$, also $-1 - 2 = -3$.' }],
      },
      {
        id: 'q6',
        level: 'mittel',
        frage: 'Berechne die Fläche zwischen $f(x) = -x^2 + 3$ und $g(x) = -1$.',
        answer: { kind: 'num', value: 32 / 3, area: true },
        loesung: '$d(x) = -x^2 + 4$, Schnittstellen $\\pm 2$; $\\left[-\\frac{1}{3}x^3 + 4x\\right]_{-2}^{2} = \\frac{32}{3} \\approx 10,67$ FE',
        errType: 'integration',
      },
      {
        id: 'q7',
        level: 'gln',
        frage: 'Berechne die Fläche zwischen $f(x) = x^2 - x - 1$ und $g(x) = x + 2$.',
        answer: { kind: 'num', value: 32 / 3, area: true },
        loesung:
          '$d(x) = x^2 - 2x - 3 = (x - 3)(x + 1)$ → Schnittstellen $-1$ und $3$.\n$D(x) = \\frac{1}{3}x^3 - x^2 - 3x$; $D(3) = -9$, $D(-1) = \\frac{5}{3}$ → $\\int = -\\frac{32}{3}$ → $A = \\frac{32}{3} \\approx 10,67$ FE',
        errType: 'integration',
      },
      {
        id: 'q8',
        level: 'gln',
        quelle: 'Script S. 113, Aufgabe 3 (Frage ergänzt)',
        frage: 'Bei Script S. 113 ist $\\int_{-4}^{4} (f(x) - g(x))\\,dx = 0$, die Fläche zwischen den Graphen aber 16 FE. Warum?',
        answer: {
          kind: 'choice',
          options: [
            'Die Teilflächen links und rechts von $x = 0$ haben verschiedene Vorzeichen und heben sich auf – man muss bei $x = 0$ aufteilen.',
            'Die Graphen schneiden sich nicht.',
            'Weil die Fläche in Wirklichkeit 0 FE groß ist.',
          ],
          correct: 0,
        },
        loesung: 'Bei $x = 0$ wechseln $f$ und $g$ oben/unten. Teilintegrale $-8$ und $8$ → Fläche $8 + 8 = 16$ FE.',
        errType: 'intervall',
      },
    ],
  },
]

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m])) as Record<ModuleId, Module>
