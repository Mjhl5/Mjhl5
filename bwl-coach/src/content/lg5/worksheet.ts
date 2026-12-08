// Built-in worksheet: Skript LG 5 "Produktion und Kosten", S. 38–47 (5.5.5 – 5.5.7), Übungsaufgaben 12 und 13.
// Task texts are taken verbatim from the script. Steps, hints and solutions are written for guided self-solving.
import type { ChartSpec, GuidedStep, Solution, Task, Worksheet } from "../../data/types";
import { sChoice, sFn, sNum, sText } from "../builders";

const t = String.raw;
export const LG5_WORKSHEET_ID = "builtin-lg5-ue12-13";

interface TaskDef {
  id: string;
  number: string;
  title: string;
  statement: string;
  context?: string;
  topicId: string;
  topicName: string;
  area: Task["area"];
  kind: Task["kind"];
  givens?: string[];
  chart?: ChartSpec;
  steps: GuidedStep[];
  solution: Solution;
}

const ELEKTRONIK_CONTEXT = t`Die **Elektronik-AG** in Saarbrücken plant, eine bestehende Fabrikhalle in Saarlouis zu mieten, um dort einen Zweigbetrieb zur Produktion von Taschenrechnern zu errichten. Die Planung rechnet mit folgenden Daten:
- fixe Kosten je Periode: **50.000,00 €**
- variable Stückkosten: **30,00 €**
- Kapazität: **4 000 Stück/Periode**
- Verkaufspreis je Stück: **50,00 €**`;

const ELEKTRONIK_CHART: ChartSpec = { kind: "break-even", p: 50, kv: 30, kf: 50000, xmax: 4000, xUnit: "Stück" };
const ELEKTRONIK_GIVENS = ["$K_f = 50.000$ €", "$k_v = 30$ €", "$x_{max} = 4.000$ Stück", "$p = 50$ €"];

const DEFS: TaskDef[] = [
  // ------------------------------------------------------------------ Übung 12
  {
    id: "u12-1a",
    number: "12.1 a",
    title: "Gewinn bei linearer Kosten- und Erlösfunktion",
    statement: "Wie errechnet sich der Gewinn bei linearer Kosten- und Erlösfunktion?",
    topicId: "gewinnfunktion",
    topicName: "Gewinnfunktion",
    area: "klr",
    kind: "erklaeren",
    steps: [
      sChoice("u12-1a-1", "Welche **Grundformel** gilt immer für den Gewinn?", ["Gewinn = Erlös − Kosten", "Gewinn = Kosten − Erlös", "Gewinn = Preis · Menge", "Gewinn = Erlös + Kosten"], "Gewinn = Erlös − Kosten", [
        "Im Skript steht dazu ein Kasten: GEWINN = …",
        "Der Gewinn ist das, was vom eingenommenen Geld **übrig bleibt**.",
      ]),
      sChoice("u12-1a-2", "Setze $E(x) = p \\cdot x$ und $K(x) = k_v \\cdot x + K_f$ ein. Welche Schreibweise ist richtig?", ["$G(x) = p \\cdot x - (k_v \\cdot x + K_f)$", "$G(x) = p \\cdot x - k_v \\cdot x + K_f$", "$G(x) = (p + k_v) \\cdot x - K_f$", "$G(x) = p \\cdot x - K_f \\cdot x$"], "$G(x) = p \\cdot x - (k_v \\cdot x + K_f)$", [
        "Es werden die **gesamten** Kosten abgezogen.",
        "Dafür brauchst du eine **Klammer** um $K(x)$.",
      ]),
      sChoice("u12-1a-3", "Fasse zusammen: $p \\cdot x - k_v \\cdot x - K_f = \\;?$", ["$(p - k_v) \\cdot x - K_f$", "$(p - k_v - K_f) \\cdot x$", "$(p + k_v) \\cdot x - K_f$", "$p \\cdot x - (k_v - K_f)$"], "$(p - k_v) \\cdot x - K_f$", [
        "Klammere bei den beiden x-Termen das $x$ aus.",
        "$K_f$ hat kein $x$ – es bleibt allein stehen.",
      ]),
      sText("u12-1a-4", "Formuliere jetzt deine Antwort für das Arbeitsblatt (ein Satz + Formel).", "Der Gewinn ergibt sich aus Erlös minus Kosten: $G(x) = E(x) - K(x) = p \\cdot x - (k_v \\cdot x + K_f) = (p - k_v) \\cdot x - K_f$.", ["erloes|e x|umsatz", "kosten|k x"], [
        "Beginne mit: „Der Gewinn ergibt sich aus …“",
        "Schreibe die Formel mit E(x) und K(x) dazu.",
      ]),
    ],
    solution: {
      learning: t`Grundsätzlich gilt (Skript 5.5.5): **GEWINN = ERLÖS − KOSTEN**.

Bei linearem Verlauf setzt man die beiden Funktionen ein:
- Erlösfunktion: $E(x) = p \cdot x$
- Kostenfunktion: $K(x) = k_v \cdot x + K_f$

$$\begin{aligned} G(x) &= E(x) - K(x) \\ &= p \cdot x - (k_v \cdot x + K_f) \\ &= p \cdot x - k_v \cdot x - K_f \\ &= (p - k_v) \cdot x - K_f \end{aligned}$$

**Wichtig:** Die Klammer um $K(x)$ nicht vergessen – das Minus gilt für **alle** Kosten, also auch für die Fixkosten.
Die Gewinnfunktion ist ebenfalls eine Gerade: Sie beginnt bei $-K_f$ (Verlust bei 0 Stück) und steigt pro Stück um $p - k_v$.`,
      short: t`Gewinn = Erlös − Kosten
$G(x) = E(x) - K(x) = p \cdot x - (k_v \cdot x + K_f) = (p - k_v) \cdot x - K_f$`,
    },
  },
  {
    id: "u12-1b",
    number: "12.1 b",
    title: "Gesamterlös bei einheitlichem Preis",
    statement: "Wie errechnet sich der Gesamterlös unter der Annahme, dass ein einheitlicher Preis pro Stück erzielt wird?",
    topicId: "erloesfunktion",
    topicName: "Erlösfunktion",
    area: "klr",
    kind: "erklaeren",
    steps: [
      sChoice("u12-1b-1", "Wovon hängt der Gesamterlös ab?", ["Vom Preis pro Stück und der abgesetzten Menge", "Nur von den Kosten", "Von den Fixkosten und der Menge", "Nur vom Preis"], "Vom Preis und der Menge.", [
        "Erlös = das Geld aus dem **Verkauf**.",
      ]),
      sNum("u12-1b-2", "Rechenprobe: Ein Betrieb verkauft 300 Stück zu je 12 €. Wie hoch ist der Gesamterlös?", 3600, "€", "$E(300) = 12 \\cdot 300 = 3.600$ €", [
        "Preis mal Menge.",
        "$12 \\cdot 300$",
      ], [{ value: 312, feedback: "Du hast addiert. Der Erlös ist Preis **mal** Menge." }]),
      sChoice("u12-1b-3", "Wie sieht der Graph der Erlösfunktion aus?", ["Eine Gerade durch den Nullpunkt (Ursprungsgerade)", "Eine Gerade, die bei den Fixkosten beginnt", "Eine waagerechte Linie", "Eine Kurve, die immer flacher wird"], "Ursprungsgerade", [
        "Wie hoch ist der Erlös, wenn 0 Stück verkauft werden?",
      ]),
      sText("u12-1b-4", "Schreibe deine Antwort für das Arbeitsblatt (mit Formel).", "Gesamterlös = Preis · Menge, also $E(x) = p \\cdot x$. Der Erlös wächst proportional zur Menge (Ursprungsgerade).", ["preis", "menge|stueck|absatz|x"], [
        "Erlös = … · …",
      ]),
    ],
    solution: {
      learning: t`Wird ein **einheitlicher Preis** pro Stück erzielt, ist der **Stückerlös = Preis $p$**.

Der Gesamterlös ist dann:
$$\text{Gesamterlös} = \text{Preis} \cdot \text{Menge} \qquad E(x) = p \cdot x$$

Der Erlös wächst **proportional** zur Menge: doppelte Menge → doppelter Erlös. Deshalb ist der Graph eine **Ursprungsgerade** (bei 0 Stück: 0 € Erlös). Die Steigung der Geraden ist der Preis ($p = E'$).

*Beispiel:* 300 Stück zu je 12 € → $E(300) = 3.600$ €.`,
      short: t`Gesamterlös = Preis · Menge: $E(x) = p \cdot x$ (Ursprungsgerade, Steigung = Preis p)`,
    },
  },
  {
    id: "u12-2",
    number: "12.2",
    title: "Gewinnschwelle (Break-Even-Point) – Begriff und Formel",
    statement: "Was versteht man unter der Gewinnschwelle (Break-Even-Point)? Geben Sie auch die Formel zur Berechnung an.",
    topicId: "gewinnschwelle",
    topicName: "Gewinnschwelle (Break-Even-Point)",
    area: "klr",
    kind: "erklaeren",
    steps: [
      sChoice("u12-2-1", "Was gilt **genau an** der Gewinnschwelle?", ["Erlöse = Kosten, der Gewinn ist 0", "Der Gewinn ist am größten", "Die Kosten sind am kleinsten", "Der Erlös ist 0"], "Erlöse = Kosten, Gewinn = 0", [
        "Gewinn**schwelle**: Ab hier beginnt der Gewinn. Wie hoch ist er genau an der Schwelle?",
      ]),
      sChoice("u12-2-2", "Welche Gleichung setzt man zur Berechnung an?", ["$E(x) = K(x)$", "$E(x) = 0$", "$K(x) = K_f$", "$G(x) = E(x)$"], "$E(x) = K(x)$", [
        "Erlöse und Kosten sind gleich hoch.",
      ]),
      sChoice("u12-2-3", "Löst man $p \\cdot x = k_v \\cdot x + K_f$ nach $x$ auf, erhält man …", ["$x_{GS} = \\dfrac{K_f}{p - k_v}$", "$x_{GS} = \\dfrac{K_f}{p}$", "$x_{GS} = \\dfrac{p - k_v}{K_f}$", "$x_{GS} = K_f \\cdot (p - k_v)$"], "$x_{GS} = K_f / (p - k_v)$", [
        "Zuerst $k_v \\cdot x$ auf die linke Seite bringen.",
        "$(p - k_v) \\cdot x = K_f$ – jetzt teilen.",
      ]),
      sText("u12-2-4", "Schreibe die Definition in eigenen Worten.", "Die Gewinnschwelle (Break-Even-Point) ist die Menge, bei der weder Gewinn noch Verlust entsteht, weil Erlöse und Kosten gleich hoch sind.", ["erloes|umsatz|einnahmen", "kosten", "gewinn|verlust", "menge|stueck|ausbringung"], [
        "Beginne mit: „Die Gewinnschwelle ist die Menge, bei der …“",
        "Erwähne Erlöse, Kosten und dass weder Gewinn noch Verlust entsteht.",
      ]),
    ],
    solution: {
      learning: t`**Gewinnschwelle (Break-Even-Point)** = die Menge, bei der **weder Gewinn noch Verlust** erzielt wird, bei der also **Kosten und Erlöse gleich** sind.

Im Diagramm ist das der Punkt, an dem
- die Gesamtkostenkurve $K(x)$ die Gesamterlöskurve $E(x)$ **schneidet**, bzw.
- die Stückkostenkurve $k(x)$ die Stückerlöskurve $p$ schneidet.

**Bedingung:** $E(x) = K(x) \;\Rightarrow\; G(x) = 0$ (Stückbetrachtung: $k(x) = p \Rightarrow g(x) = 0$)

**Formel:**
$$\begin{aligned} p \cdot x &= k_v \cdot x + K_f \\ (p - k_v) \cdot x &= K_f \\ x_{GS} &= \dfrac{K_f}{p - k_v} \end{aligned}$$

Links von der Gewinnschwelle liegt die **Verlustzone**, rechts davon (bis zur Kapazitätsgrenze) die **Gewinnzone**.`,
      short: t`Gewinnschwelle = Menge, bei der Erlöse und Kosten gleich sind (weder Gewinn noch Verlust).
$E(x) = K(x) \Rightarrow G(x) = 0$; $x_{GS} = \dfrac{K_f}{p - k_v}$`,
    },
  },
  {
    id: "u12-3",
    number: "12.3",
    title: "Skizze beschriften",
    statement: t`Ergänzen Sie bei der folgenden Skizze die Achsendimensionen und kennzeichnen Sie folgende Größen:
- Gesamtkosten $K(x)$
- Fixkosten $K_f$
- Gesamterlös $E(x)$
- Maximaler Gewinn $G_{max}$
- Verlustzone
- Gewinnschwellenmenge $x_{GS}$
- Kapazitätsgrenze $x_{Max}$
- Gewinnzone`,
    topicId: "gewinnschwelle",
    topicName: "Gewinnschwelle (Break-Even-Point)",
    area: "klr",
    kind: "zeichnen",
    chart: { kind: "break-even", p: 10, kv: 5, kf: 2000, xmax: 800, xUnit: "ME" },
    steps: [
      sChoice("u12-3-1", "Was gehört an die **y-Achse** (Kasten oben links)?", ["€ – Kosten und Erlöse in Euro", "Stück – die Menge", "% – der Beschäftigungsgrad", "h – die Arbeitszeit"], "€", [
        "Was wird nach oben abgetragen – Kosten und Erlöse. In welcher Einheit?",
      ]),
      sChoice("u12-3-2", "Welche Dimension gehört an die **x-Achse** (Kasten rechts neben dem x)?", ["Menge in Stück bzw. ME", "Euro", "Preis pro Stück", "Zeit"], "Stück / ME", [
        "Auf der x-Achse steht die Ausbringungsmenge.",
      ]),
      sChoice("u12-3-3", "Die steilere Gerade beginnt im **Nullpunkt**. Das ist …", ["der Gesamterlös $E(x)$", "die Gesamtkosten $K(x)$", "die Fixkosten $K_f$", "der maximale Gewinn"], "E(x)", [
        "Welche Größe ist bei 0 Stück genau 0 €?",
      ]),
      sChoice("u12-3-4", "Die flachere Gerade beginnt **oberhalb** des Nullpunkts auf der y-Achse. Das ist …", ["die Gesamtkosten $K(x)$", "der Gesamterlös $E(x)$", "die Gewinnschwelle", "die Kapazitätsgrenze"], "K(x)", [
        "Welche Größe ist bei 0 Stück schon größer als 0 – wegen der Fixkosten?",
      ]),
      sChoice("u12-3-5", "Die **waagerechte** Linie ist …", ["die Fixkosten $K_f$", "der Preis $p$", "der Gesamterlös", "die variablen Kosten"], "Kf", [
        "Welche Kosten bleiben bei jeder Menge gleich hoch?",
      ]),
      sChoice("u12-3-6", "Der Bereich zwischen den beiden Geraden **links** vom Schnittpunkt ist …", ["die Verlustzone (Kosten > Erlös)", "die Gewinnzone", "der maximale Gewinn", "die Fixkosten"], "Verlustzone", [
        "Welche Gerade liegt links oben – Kosten oder Erlös?",
      ]),
      sChoice("u12-3-7", "Der Bereich zwischen den Geraden **rechts** vom Schnittpunkt ist …", ["die Gewinnzone (Erlös > Kosten)", "die Verlustzone", "die Fixkosten", "die Kapazitätsgrenze"], "Gewinnzone", [
        "Rechts liegt die Erlösgerade über der Kostengeraden.",
      ]),
      sChoice("u12-3-8", "Der Kasten unter der **gestrichelten Linie** (beim Schnittpunkt) bekommt …", ["die Gewinnschwellenmenge $x_{GS}$", "die Kapazitätsgrenze $x_{Max}$", "die Fixkosten", "den maximalen Gewinn"], "xGS", [
        "Die gestrichelte Linie führt vom Schnittpunkt E = K senkrecht nach unten.",
      ]),
      sChoice("u12-3-9", "Die **geschweifte Klammer** ganz rechts zwischen den beiden Geraden zeigt …", ["den maximalen Gewinn $G_{max}$", "die Verlustzone", "die Fixkosten", "die Gewinnschwelle"], "Gmax", [
        "Am rechten Ende ist der Abstand zwischen Erlös und Kosten am größten.",
      ]),
      sChoice("u12-3-10", "Der Kasten auf der x-Achse am **rechten Ende** der Geraden bekommt …", ["die Kapazitätsgrenze $x_{Max}$", "die Gewinnschwellenmenge", "die Fixkosten", "den Preis"], "xMax", [
        "Weiter als bis zu dieser Menge kann der Betrieb nicht produzieren.",
      ]),
    ],
    solution: {
      learning: t`So beschriftest du die Skizze (von oben links im Uhrzeigersinn):

| Kasten in der Skizze | Beschriftung |
|---|---|
| oben links an der y-Achse | **€** (bzw. $K(x)$, $E(x)$ in €) |
| Kasten mit Strich in den Bereich zwischen den Geraden **rechts** vom Schnittpunkt | **Gewinnzone** |
| Kasten an der geschweiften Klammer ganz rechts | **maximaler Gewinn $G_{max}$** |
| Kasten am rechten Ende der **flacheren** Geraden | **Gesamtkosten $K(x)$** |
| Kasten mit Strich in den Bereich zwischen den Geraden **links** vom Schnittpunkt | **Verlustzone** |
| Kasten an der **steileren** Geraden (beginnt im Nullpunkt) | **Gesamterlös $E(x)$** |
| Kasten am Ende der **waagerechten** Linie | **Fixkosten $K_f$** |
| Kasten unter der gestrichelten Linie | **Gewinnschwellenmenge $x_{GS}$** |
| Kasten auf der x-Achse rechts (Ende der Geraden) | **Kapazitätsgrenze $x_{Max}$** |
| Kasten neben dem „x“ | **Stück / ME** |

**So erkennst du die Geraden:**
- $E(x)$ startet im **Nullpunkt** (ohne Verkauf kein Erlös) und ist **steiler**, weil $p > k_v$.
- $K(x)$ startet bei den **Fixkosten** auf der y-Achse.
- $K_f$ ist **waagerecht** (unabhängig von der Menge).
- Der **Schnittpunkt** ist die Gewinnschwelle, links davon Verlust, rechts davon Gewinn.
- Der größte Abstand zwischen $E$ und $K$ liegt an der Kapazitätsgrenze → $G_{max}$.

*Tipp:* Das Diagramm unten zeigt dieselbe Situation mit Zahlen aus dem Skript-Beispiel.`,
      short: t`y-Achse: € · x-Achse: Stück (ME) · steilere Gerade ab Nullpunkt: $E(x)$ · flachere Gerade ab y-Achse: $K(x)$ · waagerechte Linie: $K_f$ · links vom Schnittpunkt zwischen den Geraden: Verlustzone · rechts davon: Gewinnzone · unter der gestrichelten Linie: $x_{GS}$ · rechtes Ende auf der x-Achse: $x_{Max}$ · Klammer rechts: $G_{max}$`,
    },
  },
  {
    id: "u12-4a",
    number: "12.4 a",
    title: "Elektronik-AG: Gewinnschwelle rechnerisch und graphisch",
    statement: t`Wie viele Taschenrechner muss die Elektronik-AG produzieren und absetzen, um gerade sämtliche Kosten zu decken? Lösen Sie dieses Problem rechnerisch und graphisch!
(x-Achse: 500 Stück = 1 cm; y-Achse: 20.000,00 € = 1 cm)`,
    context: ELEKTRONIK_CONTEXT,
    givens: ELEKTRONIK_GIVENS,
    topicId: "gewinnschwelle",
    topicName: "Gewinnschwelle (Break-Even-Point)",
    area: "klr",
    kind: "rechnen",
    chart: ELEKTRONIK_CHART,
    steps: [
      sFn("u12-4a-1", "Stelle die **Kostenfunktion** $K(x)$ auf.", 30, 50000, "$K(x) = 30x + 50.000$", [
        "Die Kostenfunktion hat die Form $K(x) = k_v \\cdot x + K_f$.",
        "$k_v$ = variable Stückkosten, $K_f$ = fixe Kosten je Periode – beide stehen in den Daten.",
        "$k_v = 30$ und $K_f = 50.000$ einsetzen.",
      ]),
      sFn("u12-4a-2", "Stelle die **Erlösfunktion** $E(x)$ auf.", 50, 0, "$E(x) = 50x$", [
        "Erlös = Preis · Menge.",
        "Der Verkaufspreis je Stück ist 50 €.",
      ]),
      sNum("u12-4a-3", "Setze $E(x) = K(x)$ und löse nach $x$ auf. Wie viele Taschenrechner sind es?", 2500, "Stück", "$50x = 30x + 50.000 \\Rightarrow 20x = 50.000 \\Rightarrow x = 2.500$", [
        "Schreibe $50x = 30x + 50.000$ und bringe die x-Terme auf eine Seite.",
        "$50x - 30x = 20x$. Also $20x = 50.000$.",
        "Teile 50.000 durch 20.",
      ], [
        { value: 1000, feedback: "Du hast die Fixkosten durch den **Preis** (50 €) geteilt. Von jedem Taschenrechner bleiben aber nur $50 - 30 = 20$ € für die Fixkosten übrig – die anderen 30 € sind variable Kosten." },
        { value: 50000 / 30, feedback: "Du hast durch die **variablen Stückkosten** geteilt. Richtig ist: durch $p - k_v = 20$." },
        { value: 625, feedback: "Du hast $p + k_v = 80$ gerechnet. Richtig ist die **Differenz** $50 - 30 = 20$." },
      ]),
      sNum("u12-4a-4", "**Probe:** Wie hoch sind Erlös und Kosten an der Gewinnschwelle (in €)?", 125000, "€", "$E(2.500) = 50 \\cdot 2.500 = 125.000$ €; $K(2.500) = 30 \\cdot 2.500 + 50.000 = 125.000$ €", [
        "Setze $x = 2.500$ in $E(x) = 50x$ ein.",
        "Zur Kontrolle auch in $K(x)$ einsetzen – es muss dasselbe herauskommen.",
      ]),
      sNum("u12-4a-5", "Für die Zeichnung: Wie viele **cm** lang wird die x-Achse bis zur Kapazität von 4.000 Stück (500 Stück = 1 cm)?", 8, "cm", "$4.000 : 500 = 8$ cm", [
        "Wie oft passen 500 Stück in 4.000 Stück?",
      ]),
      sNum("u12-4a-6", "Wie viele **cm** hoch ist $E(4.000) = 200.000$ € auf der y-Achse (20.000 € = 1 cm)?", 10, "cm", "$200.000 : 20.000 = 10$ cm", [
        "Teile den Eurobetrag durch 20.000.",
      ]),
      sNum("u12-4a-7", "Und wie viele cm hoch sind die Fixkosten von 50.000 € (Startpunkt von $K(x)$)?", 2.5, "cm", "$50.000 : 20.000 = 2{,}5$ cm", [
        "Gleiches Prinzip: 50.000 : 20.000.",
      ]),
    ],
    solution: {
      learning: t`**Rechnerische Lösung**

1. Kostenfunktion: $K(x) = k_v \cdot x + K_f = 30x + 50.000$
2. Erlösfunktion: $E(x) = p \cdot x = 50x$
3. Gewinnschwelle: $E(x) = K(x)$
$$\begin{aligned} 50x &= 30x + 50.000 \quad |-30x \\ 20x &= 50.000 \quad |:20 \\ x &= 2.500 \end{aligned}$$
4. Probe: $E(2.500) = 125.000$ € $= K(2.500) = 30 \cdot 2.500 + 50.000 = 125.000$ € ✓

Die Elektronik-AG muss **2.500 Taschenrechner** produzieren und absetzen, um gerade alle Kosten zu decken. (Jeder Rechner deckt $50 - 30 = 20$ € der Fixkosten; $50.000 : 20 = 2.500$.)

**Graphische Lösung**

Wertetabelle:

| x (Stück) | 0 | 2.500 | 4.000 |
|---|---|---|---|
| $E(x)$ in € | 0 | 125.000 | 200.000 |
| $K(x)$ in € | 50.000 | 125.000 | 170.000 |
| $K_f$ in € | 50.000 | 50.000 | 50.000 |

Umrechnung in cm (x: 500 Stück = 1 cm; y: 20.000 € = 1 cm):
- x-Achse bis 4.000 Stück → **8 cm**; Gewinnschwelle 2.500 Stück → **5 cm**
- $K_f$ = 50.000 € → **2,5 cm** (waagerechte Linie)
- $K(x)$: von (0 | 2,5 cm) bis (8 cm | 8,5 cm)
- $E(x)$: von (0 | 0) bis (8 cm | 10 cm)
- Schnittpunkt bei (5 cm | 6,25 cm) → **2.500 Stück / 125.000 €**

Achsen beschriften: x-Achse „x [Stück]“, y-Achse „E(x), K(x) [€]“. Schnittpunkt markieren und gestrichelt auf die x-Achse loten.`,
      short: t`$K(x) = 30x + 50.000$; $E(x) = 50x$
$E(x) = K(x)$: $50x = 30x + 50.000 \Rightarrow 20x = 50.000 \Rightarrow x = 2.500$
→ Gewinnschwelle bei **2.500 Taschenrechnern** (Erlös = Kosten = 125.000 €).
Zeichnung: $E$ von (0|0) bis (4.000|200.000), $K$ von (0|50.000) bis (4.000|170.000), Schnittpunkt (2.500|125.000).`,
    },
  },
  {
    id: "u12-4b",
    number: "12.4 b",
    title: "Name des Schnittpunkts",
    statement: "Wie nennt man den Schnittpunkt von Erlös- und Kostenkurve?",
    context: ELEKTRONIK_CONTEXT,
    topicId: "gewinnschwelle",
    topicName: "Gewinnschwelle (Break-Even-Point)",
    area: "klr",
    kind: "erklaeren",
    chart: ELEKTRONIK_CHART,
    steps: [
      sText("u12-4b-1", "Wie heißt der Schnittpunkt von Erlös- und Kostenkurve?", "Gewinnschwelle (Break-Even-Point)", ["gewinnschwelle|break even|breakeven|nutzschwelle"], [
        "An diesem Punkt ist der Gewinn genau 0 €.",
        "Ab diesem Punkt beginnt der Gewinn – deutsches Wort mit „Gewinn…“.",
      ]),
      sChoice("u12-4b-2", "Was gilt an diesem Punkt?", ["$E(x) = K(x)$, der Gewinn ist 0 €", "Der Gewinn ist maximal", "Die Kosten sind 0 €", "Der Erlös ist maximal"], "E = K, G = 0", ["Die beiden Kurven schneiden sich – was bedeutet das für ihre Werte?"]),
    ],
    solution: {
      learning: t`Der Schnittpunkt von Erlös- und Kostenkurve heißt **Gewinnschwelle** (englisch **Break-Even-Point**).
Dort gilt $E(x) = K(x)$, also $G(x) = 0$ – weder Gewinn noch Verlust. Bei der Elektronik-AG liegt er bei **2.500 Stück** und **125.000 €**.`,
      short: t`Gewinnschwelle (Break-Even-Point)`,
    },
  },
  {
    id: "u12-4c",
    number: "12.4 c",
    title: "Maximaler Periodengewinn",
    statement: "Wie hoch ist der maximale Periodengewinn?",
    context: ELEKTRONIK_CONTEXT,
    givens: ELEKTRONIK_GIVENS,
    topicId: "gewinnmaximum",
    topicName: "Gewinnmaximum und Stückkostenminimum",
    area: "klr",
    kind: "rechnen",
    chart: ELEKTRONIK_CHART,
    steps: [
      sChoice("u12-4c-1", "Bei welcher Menge ist der Gewinn bei linearem Kostenverlauf am größten?", ["An der Kapazitätsgrenze: 4.000 Stück", "An der Gewinnschwelle: 2.500 Stück", "Bei 0 Stück", "Bei der halben Kapazität: 2.000 Stück"], "4.000 Stück", [
        "Jeder zusätzliche Taschenrechner bringt 20 € mehr Gewinn. Wann hört das auf?",
        "An der Gewinnschwelle ist der Gewinn genau 0 – das ist sicher nicht das Maximum.",
      ]),
      sFn("u12-4c-2", "Stelle die **Gewinnfunktion** $G(x) = E(x) - K(x)$ auf (zusammengefasst).", 20, -50000, "$G(x) = 50x - (30x + 50.000) = 20x - 50.000$", [
        "$G(x) = 50x - (30x + 50.000)$ – Klammer auflösen!",
        "$50x - 30x - 50.000$",
      ]),
      sNum("u12-4c-3", "Berechne den maximalen Periodengewinn $G(4.000)$.", 30000, "€", "$G(4.000) = 20 \\cdot 4.000 - 50.000 = 30.000$ €", [
        "Setze 4.000 in $G(x) = 20x - 50.000$ ein.",
        "$20 \\cdot 4.000 = 80.000$; davon noch die Fixkosten abziehen.",
      ], [
        { value: 80000, feedback: "Du hast die **Fixkosten** (50.000 €) noch nicht abgezogen." },
        { value: 130000, feedback: "Vorzeichenfehler: Die Fixkosten werden **abgezogen**, nicht addiert." },
        { value: 200000, feedback: "Das ist der **Erlös** bei 4.000 Stück, nicht der Gewinn." },
        { value: 0, feedback: "Das ist der Gewinn **an der Gewinnschwelle** – gesucht ist das Maximum an der Kapazitätsgrenze." },
      ]),
    ],
    solution: {
      learning: t`Bei **linearem** Kosten- und Erlösverlauf bringt jedes zusätzliche Stück den gleichen zusätzlichen Gewinn ($p - k_v = 20$ €). Der Gewinn ist deshalb an der **Kapazitätsgrenze** am größten: $x_{max} = 4.000$ Stück.

$$\begin{aligned} G(x) &= E(x) - K(x) = 50x - (30x + 50.000) = 20x - 50.000 \\ G(4.000) &= 20 \cdot 4.000 - 50.000 = 30.000 \end{aligned}$$

oder: $E(4.000) - K(4.000) = 200.000 - 170.000 = 30.000$ €

Der **maximale Periodengewinn beträgt 30.000,00 €** (bei 4.000 Stück).`,
      short: t`Gewinnmaximum an der Kapazitätsgrenze (linearer Verlauf):
$G(4.000) = E(4.000) - K(4.000) = 200.000 - 170.000 = 30.000{,}00$ €`,
    },
  },
  {
    id: "u12-4d",
    number: "12.4 d",
    title: "Beschäftigungsgrad bei 3 500 Stück",
    statement: "Nach Aufnahme der Produktion beträgt der Absatz 3 500 Taschenrechner pro Periode. Berechnen Sie den Beschäftigungsgrad.",
    context: ELEKTRONIK_CONTEXT,
    givens: ["Kapazität: 4.000 Stück/Periode", "Absatz: 3.500 Stück/Periode"],
    topicId: "beschaeftigungsgrad",
    topicName: "Kapazität und Beschäftigungsgrad",
    area: "beschaffung-produktion",
    kind: "rechnen",
    steps: [
      sChoice("u12-4d-1", "Welche Formel brauchst du?", ["genutzte Kapazität · 100 / Maximalkapazität", "Maximalkapazität · 100 / genutzte Kapazität", "genutzte Kapazität · Maximalkapazität", "(Maximalkapazität − genutzte Kapazität) / 100"], "BG = genutzte Kapazität · 100 / Maximalkapazität", [
        "Der Beschäftigungsgrad zeigt, wie viel Prozent der möglichen Menge tatsächlich genutzt wird.",
      ]),
      sNum("u12-4d-2", "Berechne den Beschäftigungsgrad in %.", 87.5, "%", "$\\dfrac{3.500 \\cdot 100}{4.000} = 87{,}5\\ \\%$", [
        "Genutzte Kapazität = 3.500, Maximalkapazität = 4.000.",
        "$3.500 \\cdot 100 : 4.000$",
      ], [
        { value: (4000 / 3500) * 100, feedback: "Du hast den Bruch **umgedreht**. Oben steht die genutzte Kapazität (3.500)." },
        { value: 12.5, feedback: "Das ist die **ungenutzte** Kapazität (100 % − 87,5 %)." },
        { value: 500, feedback: "Das ist die Differenz in Stück. Gesucht ist ein Prozentsatz." },
      ]),
    ],
    solution: {
      learning: t`Der Beschäftigungsgrad gibt an, wie viel Prozent der Kapazität tatsächlich genutzt werden (Skript 5.5.3.2):
$$\text{Beschäftigungsgrad} = \dfrac{\text{genutzte Kapazität} \cdot 100}{\text{Maximalkapazität}} = \dfrac{3.500 \cdot 100}{4.000} = 87{,}5\ \%$$

Die Elektronik-AG nutzt ihre Kapazität zu **87,5 %** (12,5 % bleiben ungenutzt).`,
      short: t`Beschäftigungsgrad $= \dfrac{3.500 \cdot 100}{4.000} = 87{,}5\ \%$`,
    },
  },

  // ------------------------------------------------------------------ Übung 13
  {
    id: "u13-1a",
    number: "13.1 a",
    title: "Grundtypen der betrieblichen Anpassung erläutern",
    statement: t`Durch einen Absatzrückgang muss ein Unternehmen seine Ausbringungsmenge an die veränderte Absatzlage anpassen.
a. Erläutern Sie die nachfolgenden Grundtypen der betrieblichen Anpassung: **intensitätsmäßige Anpassung**, **quantitative Anpassung**, **zeitliche Anpassung**.`,
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "erklaeren",
    steps: [
      sChoice("u13-1a-1", "Was wird bei der **intensitätsmäßigen** Anpassung verändert?", ["Die Intensität (Arbeits-/Maschinengeschwindigkeit); Anzahl der Produktionsfaktoren und Arbeitszeit bleiben konstant", "Die Anzahl der Maschinen oder Mitarbeiter", "Die Arbeitszeit", "Der Verkaufspreis"], "", [
        "„Intensität“ heißt so viel wie Tempo/Leistung pro Stunde.",
      ]),
      sChoice("u13-1a-2", "Was wird bei der **quantitativen** Anpassung verändert?", ["Die Anzahl der Produktionsfaktoren; Intensität und Arbeitszeit bleiben konstant", "Die Geschwindigkeit der Maschinen", "Die Arbeitszeit", "Die Qualität der Produkte"], "", [
        "„Quantität“ = Anzahl/Menge.",
      ]),
      sChoice("u13-1a-3", "Was wird bei der **zeitlichen** Anpassung verändert?", ["Die Arbeitszeit; Intensität und Anzahl der Produktionsfaktoren bleiben konstant", "Die Anzahl der Maschinen", "Die Maschinengeschwindigkeit", "Der Liefertermin"], "", [
        "Das Wort sagt es schon: Zeit.",
      ]),
      sText("u13-1a-4", "Erkläre die **zeitliche Anpassung** in eigenen Worten für die Tabelle (Was ändert sich? Was bleibt konstant?).", "Die Ausbringungsmenge wird durch eine Veränderung der Arbeitszeit angepasst (z. B. Kurzarbeit, Überstunden). Intensität und Anzahl der Produktionsfaktoren bleiben konstant.", ["arbeitszeit|zeit", "intensitaet|tempo|geschwindigkeit", "anzahl|produktionsfaktoren|maschinen|mitarbeiter"], [
        "Nenne, was verändert wird (die …).",
        "Nenne beide Größen, die konstant bleiben.",
      ]),
    ],
    solution: {
      learning: t`Alle drei Grundtypen lassen sich mit der Formel $x = \lambda \cdot n \cdot T$ erklären (Intensität · Anzahl · Zeit). Es wird jeweils **eine** Größe verändert, die anderen bleiben konstant.

| Grundtyp | Erläuterung |
|---|---|
| **intensitätsmäßige Anpassung** | Veränderung der **Intensität** eines Produktionsfaktors (z. B. Maschinen- oder Arbeitsgeschwindigkeit). Die **Anzahl** der Produktionsfaktoren und die **Arbeitszeit** bleiben **konstant**. |
| **quantitative Anpassung** | Veränderung der **Anzahl** der Produktionsfaktoren (z. B. Maschinen stilllegen/verkaufen, Personal abbauen). **Intensität** und **Arbeitszeit** bleiben **konstant**. |
| **zeitliche Anpassung** | Veränderung der **Arbeitszeit** (z. B. Kurzarbeit, Abbau von Überstunden). **Intensität** und **Anzahl** der Produktionsfaktoren bleiben **konstant**. |`,
      short: t`- **intensitätsmäßig:** Veränderung der Intensität (Geschwindigkeit) eines Produktionsfaktors; Anzahl der Produktionsfaktoren und Arbeitszeit bleiben konstant.
- **quantitativ:** Veränderung der Anzahl der Produktionsfaktoren; Intensität und Arbeitszeit bleiben konstant.
- **zeitlich:** Veränderung der Arbeitszeit; Intensität und Anzahl der Produktionsfaktoren bleiben konstant.`,
    },
  },
  {
    id: "u13-1b",
    number: "13.1 b",
    title: "Beste Anpassung für kurzfristige Absatzsteigerung",
    statement: "Erläutern Sie, welche Anpassungsmöglichkeit am besten zur kurzfristigen Absatzsteigerung geeignet ist. Begründen Sie Ihre Antwort.",
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "erklaeren",
    steps: [
      sChoice("u13-1b-1", "Welche Anpassung lässt sich am **schnellsten** und ohne Investition umsetzen?", ["Zeitliche Anpassung (Überstunden, Zusatzschichten)", "Quantitative Anpassung (neue Maschinen kaufen, Personal einstellen)", "Intensitätsmäßige Anpassung (Maschinen dauerhaft schneller laufen lassen)"], "Zeitliche Anpassung", [
        "Was kann ein Betrieb schon **morgen** ändern, ohne etwas zu kaufen?",
      ]),
      sChoice("u13-1b-2", "Warum ist die quantitative Anpassung eher **langfristig** sinnvoll?", ["Neue Maschinen/Mitarbeiter erfordern Investitionen und Zeit (Beschaffung, Einarbeitung)", "Weil sie gesetzlich verboten ist", "Weil sie die Arbeitszeit verkürzt", "Weil sie keine Kosten verursacht"], "", [
        "Denk an Kosten und Dauer, bis eine neue Maschine läuft.",
      ]),
      sChoice("u13-1b-3", "Was muss man bei der zeitlichen Anpassung **beachten**?", ["Lohnzuschläge für Überstunden und arbeitsrechtliche Vorschriften", "Sie erfordert hohe Investitionen", "Sie ist nur langfristig möglich", "Gar nichts"], "", [
        "Mitarbeiter bekommen für Überstunden meist mehr Geld – und es gibt Gesetze zur Arbeitszeit.",
      ]),
      sText("u13-1b-4", "Formuliere jetzt deine Begründung (2–3 Sätze).", "Am besten geeignet ist die zeitliche Anpassung, z. B. durch Überstunden oder Zusatzschichten. Sie ist kurzfristig durchführbar und kostengünstig, weil keine Investitionen nötig sind. Zu beachten sind Lohnzuschläge und arbeitsrechtliche Vorschriften.", ["zeitlich|ueberstunden|zusatzschicht|schicht", "kurzfristig|schnell|sofort", "investition|kostenguenstig|guenstig|kosten"], [
        "Nenne die Anpassungsform und ein Beispiel.",
        "Begründe mit „kurzfristig durchführbar“ und „keine Investitionen“.",
      ]),
    ],
    solution: {
      learning: t`Zur **kurzfristigen** Absatzsteigerung eignet sich am besten die **zeitliche Anpassung**, z. B. durch **Überstunden**, **Zusatz- oder Nachtschichten** oder Wochenendarbeit.

**Begründung:**
- Sie ist **kurzfristig durchführbar** – es müssen keine Maschinen gekauft oder Mitarbeiter gesucht und eingearbeitet werden.
- Sie ist **kostengünstig**, weil **keine Investitionen** nötig sind (die vorhandenen Maschinen und Mitarbeiter werden länger genutzt).
- Sie ist **umkehrbar**: Wenn die Nachfrage wieder sinkt, fallen die Überstunden einfach weg.

**Einschränkungen:** Für Überstunden/Nachtarbeit fallen meist **Lohnzuschläge** an (höhere variable Kosten), und **arbeitsrechtliche Vorschriften** (Arbeitszeitgesetz: in der Regel max. 10 Std. pro Werktag) müssen beachtet werden.

Die **quantitative** Anpassung (neue Maschinen, neues Personal) lohnt sich eher bei einer **langfristigen** Nachfragesteigerung; die **intensitätsmäßige** Anpassung führt zu höherem Verschleiß und Energieverbrauch.`,
      short: t`Am besten geeignet ist die **zeitliche Anpassung** (Überstunden, Zusatzschichten). Sie ist kurzfristig durchführbar und kostengünstig, da keine Investitionen nötig sind. Zu beachten: Lohnzuschläge und arbeitsrechtliche Vorschriften. Quantitative Anpassung lohnt sich nur langfristig.`,
    },
  },
  {
    id: "u13-1c",
    number: "13.1 c",
    title: "Beispiele bei Absatzrückgang",
    statement: "Geben Sie zu jeder Anpassungsart je ein Beispiel bei einem Absatzrückgang an.",
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "erklaeren",
    steps: [
      sChoice("u13-1c-1", "Beispiel für **intensitätsmäßige** Anpassung bei Absatzrückgang:", ["Die Maschinen laufen langsamer (weniger Stück pro Stunde)", "Eine Maschine wird verkauft", "Kurzarbeit wird eingeführt", "Es werden Überstunden angeordnet"], "", [
        "Intensität = Tempo. Bei weniger Absatz wird das Tempo …",
      ]),
      sChoice("u13-1c-2", "Beispiel für **quantitative** Anpassung bei Absatzrückgang:", ["Eine Maschine wird stillgelegt/verkauft oder Personal wird abgebaut", "Die Bandgeschwindigkeit sinkt", "Eine Schicht wird gestrichen", "Es wird eine Nachtschicht eingeführt"], "", [
        "Quantitativ = Anzahl der Maschinen/Mitarbeiter wird kleiner.",
      ]),
      sChoice("u13-1c-3", "Beispiel für **zeitliche** Anpassung bei Absatzrückgang:", ["Kurzarbeit oder Abbau von Überstunden", "Kauf einer neuen Maschine", "Maschinen laufen schneller", "Neue Mitarbeiter werden eingestellt"], "", [
        "Die Arbeitszeit wird verkürzt.",
      ]),
    ],
    solution: {
      learning: t`| Anpassungsart | Beispiel bei Absatzrückgang |
|---|---|
| **intensitätsmäßig** | Die Maschinen laufen **langsamer** (geringere Bandgeschwindigkeit, weniger Stück pro Stunde). |
| **quantitativ** | Eine Maschine wird **stillgelegt oder verkauft**; befristete Verträge werden nicht verlängert / **Personal wird abgebaut**. |
| **zeitlich** | **Kurzarbeit**, **Abbau von Überstunden**, Streichen einer Schicht (z. B. keine Samstagsschicht mehr). |`,
      short: t`intensitätsmäßig: Maschinen langsamer laufen lassen · quantitativ: Maschine stilllegen/verkaufen, Personal abbauen · zeitlich: Kurzarbeit, Überstunden abbauen`,
    },
  },
  {
    id: "u13-1d",
    number: "13.1 d",
    title: "Möglichkeiten bei steigender Nachfrage",
    statement: "Welche Möglichkeiten hat das Unternehmen bei einer steigenden Nachfrage?",
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "erklaeren",
    steps: [
      sChoice("u13-1d-1", "Welche Maßnahme gehört **nicht** dazu, wenn die Ausbringung steigen soll?", ["Kurzarbeit einführen", "Überstunden anordnen", "Eine neue Maschine kaufen", "Die Bandgeschwindigkeit erhöhen"], "Kurzarbeit", [
        "Eine der Maßnahmen verringert die Produktion.",
      ]),
      sText("u13-1d-2", "Nenne zu **jeder** der drei Anpassungsarten eine Möglichkeit bei steigender Nachfrage.", "Intensitätsmäßig: Maschinen schneller laufen lassen / Arbeitstempo erhöhen (z. B. durch Prämienlohn). Quantitativ: zusätzliche Maschinen kaufen, neue Mitarbeiter einstellen. Zeitlich: Überstunden, Zusatz-/Nachtschichten, Wochenendarbeit.", ["schneller|tempo|geschwindigkeit|intensitaet", "maschine|mitarbeiter|personal|einstellen|kaufen", "ueberstunden|schicht|wochenend|samstag|arbeitszeit"], [
        "Geh die drei Arten durch: Tempo, Anzahl, Zeit – jeweils **mehr**.",
      ]),
    ],
    solution: {
      learning: t`Das Unternehmen kann seine Ausbringungsmenge mit allen drei Grundtypen **erhöhen** ($x = \lambda \cdot n \cdot T$):

- **Intensitätsmäßige Anpassung:** Maschinen laufen **schneller**, das Arbeitstempo wird erhöht (z. B. Umstellung von Zeit- auf **Prämienlohn**, wie bei der Schoki KG).
- **Quantitative Anpassung:** **zusätzliche Maschinen** kaufen/mieten, **neue Mitarbeiter** einstellen (eher langfristig).
- **Zeitliche Anpassung:** **Überstunden**, **Zusatz- oder Nachtschichten**, Wochenendarbeit (kurzfristig, aber Lohnzuschläge).`,
      short: t`intensitätsmäßig: Maschinen/Arbeitstempo erhöhen (z. B. Prämienlohn) · quantitativ: zusätzliche Maschinen kaufen, Mitarbeiter einstellen · zeitlich: Überstunden, Zusatz-/Nachtschichten`,
    },
  },
  {
    id: "u13-2",
    number: "13.2",
    title: "Maßnahmen den Anpassungsformen zuordnen",
    statement: t`Ordnen Sie den verschiedenen Maßnahmen die einzelnen Anpassungsformen zu (zeitliche, intensitätsmäßige, quantitative Anpassung):
1. Erhöhung des stündlichen Tonnendurchsatzes am Elektro-Ofen
2. Verlängerung der Arbeitszeit von 8 auf 11 Stunden pro Tag
3. Produktiver Einsatz von zwei Verwaltungskräften am „kleinen“ Ofen`,
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "zuordnen",
    steps: [
      sChoice("u13-2-1", "„Erhöhung des **stündlichen Tonnendurchsatzes** am Elektro-Ofen“ ist …", ["intensitätsmäßige Anpassung", "zeitliche Anpassung", "quantitative Anpassung"], "", [
        "Mehr Tonnen **pro Stunde** – was wird verändert: Tempo, Anzahl oder Zeit?",
      ]),
      sChoice("u13-2-2", "„Verlängerung der **Arbeitszeit** von 8 auf 11 Stunden pro Tag“ ist …", ["zeitliche Anpassung", "intensitätsmäßige Anpassung", "quantitative Anpassung"], "", ["Was wird hier verlängert?"]),
      sChoice("u13-2-3", "„Produktiver Einsatz von **zwei Verwaltungskräften** am „kleinen“ Ofen“ ist …", ["quantitative Anpassung", "zeitliche Anpassung", "intensitätsmäßige Anpassung"], "", [
        "Es arbeiten **mehr Personen** in der Produktion – was ändert sich?",
      ]),
    ],
    solution: {
      learning: t`| Maßnahme | Zeitliche | Intensitätsmäßige | Quantitative |
|---|:-:|:-:|:-:|
| Erhöhung des stündlichen Tonnendurchsatzes am Elektro-Ofen | | **X** | |
| Verlängerung der Arbeitszeit von 8 auf 11 Stunden pro Tag | **X** | | |
| Produktiver Einsatz von zwei Verwaltungskräften am „kleinen“ Ofen | | | **X** |

**Begründung:** Der Tonnendurchsatz pro Stunde ist die **Intensität** ($\lambda$). Die Verlängerung der Arbeitszeit verändert $T$. Zwei zusätzliche Arbeitskräfte in der Produktion erhöhen die **Anzahl** der Produktionsfaktoren ($n$).`,
      short: t`1. intensitätsmäßige Anpassung · 2. zeitliche Anpassung · 3. quantitative Anpassung`,
    },
  },
  {
    id: "u13-3",
    number: "13.3",
    title: "Möbelschreinerei „Holzwurm“",
    statement: t`Die Möbelschreinerei „Holzwurm“ setzt derzeit 4 Schreiner zur Herstellung von 8 Schränken pro 8-Stunden-Schicht ein.
Die Produktionsgeschwindigkeit pro Schreiner und Tag ist also 2. Aufgrund steigender Nachfrage soll die Produktion auf 12 Schränke pro Tag erhöht werden.
Erläutern Sie, wie die Möbelschreinerei „Holzwurm“ die Produktion mit den folgenden Anpassungsmöglichkeiten erhöhen kann: intensitätsmäßige Anpassung, quantitative Anpassung, zeitliche Anpassung.`,
    givens: ["$n = 4$ Schreiner", "$T = 8$ Std. pro Tag", "derzeit 8 Schränke/Tag (2 pro Schreiner und Tag)", "Ziel: 12 Schränke/Tag"],
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "gemischt",
    steps: [
      sNum("u13-3-1", "Wie viele Schränke schafft **ein** Schreiner pro **Stunde**? (8 Schränke, 4 Schreiner, 8 Stunden)", 0.25, "Schränke/Std.", "$\\lambda = \\dfrac{8}{4 \\cdot 8} = 0{,}25$ Schränke pro Stunde", [
        "$x = \\lambda \\cdot n \\cdot T$ nach $\\lambda$ umstellen.",
        "$\\lambda = x : (n \\cdot T) = 8 : 32$",
      ], [{ value: 2, feedback: "2 Schränke schafft ein Schreiner pro **Tag** (8 Stunden). Gefragt ist pro **Stunde**." }]),
      sNum("u13-3-2", "**Intensitätsmäßig:** Wie viele Schränke muss jeder Schreiner pro 8-Stunden-Tag schaffen, damit insgesamt 12 entstehen?", 3, "Schränke/Tag", "$12 : 4 = 3$ Schränke pro Schreiner und Tag (statt 2) – Tempo +50 %", [
        "Anzahl (4) und Zeit (8 Std.) bleiben gleich – nur das Tempo ändert sich.",
        "12 Schränke auf 4 Schreiner verteilen.",
      ]),
      sNum("u13-3-3", "**Quantitativ:** Wie viele Schreiner werden **insgesamt** benötigt (Tempo 2 Schränke/Tag, 8 Stunden)?", 6, "Schreiner", "$12 : 2 = 6$ Schreiner (also 2 zusätzliche)", [
        "Tempo und Zeit bleiben gleich – nur die Anzahl ändert sich.",
        "Jeder Schreiner schafft 2 Schränke pro Tag.",
      ], [{ value: 2, feedback: "2 Schreiner werden **zusätzlich** gebraucht – gefragt ist die Anzahl **insgesamt**." }]),
      sNum("u13-3-4", "**Zeitlich:** Wie viele Stunden pro Tag müssen die 4 Schreiner arbeiten?", 12, "Std.", "$T = \\dfrac{12}{0{,}25 \\cdot 4} = 12$ Stunden (also 4 Überstunden pro Tag)", [
        "Tempo (0,25 Schränke/Std.) und Anzahl (4) bleiben gleich.",
        "$T = 12 : (0{,}25 \\cdot 4)$",
      ], [{ value: 4, feedback: "4 sind die **zusätzlichen** Stunden. Gefragt ist die gesamte Arbeitszeit pro Tag." }]),
    ],
    solution: {
      learning: t`Ausgangslage: $x = \lambda \cdot n \cdot T$ mit $n = 4$ Schreinern, $T = 8$ Stunden, $x = 8$ Schränke.
→ Jeder Schreiner schafft 2 Schränke pro Tag, also $\lambda = 8 : (4 \cdot 8) = 0{,}25$ Schränke pro Stunde.
Ziel: 12 Schränke pro Tag (+50 %).

| Anpassung | So erhöht „Holzwurm“ die Produktion |
|---|---|
| **Intensitätsmäßig** | Die 4 Schreiner arbeiten weiterhin 8 Stunden, aber **schneller**: Jeder fertigt **3 statt 2 Schränke** pro Tag (0,375 statt 0,25 pro Stunde; z. B. durch Prämienlohn, bessere Werkzeuge). $3 \cdot 4 = 12$ |
| **Quantitativ** | Es werden **2 zusätzliche Schreiner** eingestellt (insgesamt 6). Tempo (2 Schränke/Tag) und Arbeitszeit (8 Std.) bleiben gleich. $6 \cdot 2 = 12$ |
| **Zeitlich** | Die 4 Schreiner arbeiten **12 statt 8 Stunden** pro Tag (4 Überstunden bzw. Zusatzschicht). Tempo und Anzahl bleiben gleich. $0{,}25 \cdot 4 \cdot 12 = 12$ |

**Hinweis:** 12 Stunden pro Tag überschreiten das Arbeitszeitgesetz (in der Regel max. 10 Std. pro Werktag). In der Praxis müsste die zeitliche Anpassung z. B. mit einer Samstagsschicht oder einer Kombination der Anpassungsarten umgesetzt werden – und Überstundenzuschläge erhöhen die Kosten.`,
      short: t`- **Intensitätsmäßig:** Jeder der 4 Schreiner stellt in 8 Std. 3 statt 2 Schränke her (höheres Arbeitstempo) → $4 \cdot 3 = 12$.
- **Quantitativ:** 2 zusätzliche Schreiner einstellen (6 Schreiner à 2 Schränke) → $6 \cdot 2 = 12$.
- **Zeitlich:** Die 4 Schreiner arbeiten 12 statt 8 Std. pro Tag (Überstunden) → $4 \cdot 0{,}25 \cdot 12 = 12$.`,
    },
  },
  {
    id: "u13-4",
    number: "13.4",
    title: "Beste Anpassung zur kurzfristigen Absatzsteigerung",
    statement: "Erläutern Sie, welche Anpassungsmöglichkeit am besten zur kurzfristigen Absatzsteigerung geeignet ist. Begründen Sie Ihre Antwort.",
    topicId: "anpassungsprozesse",
    topicName: "Betriebliche Anpassungsprozesse",
    area: "beschaffung-produktion",
    kind: "erklaeren",
    steps: [
      sChoice("u13-4-1", "Bei „Holzwurm“: Was ist **morgen** schon umsetzbar?", ["Die Schreiner machen Überstunden (zeitliche Anpassung)", "Zwei neue Schreiner sind eingestellt und eingearbeitet", "Eine neue Fertigungshalle steht"], "", [
        "Was braucht keine Stellenanzeige, kein Vorstellungsgespräch und keine Einarbeitung?",
      ]),
      sText("u13-4-2", "Begründe deine Antwort in 2–3 Sätzen (Vorteile + was man beachten muss).", "Die zeitliche Anpassung (Überstunden, Zusatzschichten) ist am besten geeignet, weil sie kurzfristig umsetzbar ist und keine Investitionen erfordert. Nachteile sind Lohnzuschläge und die Grenzen des Arbeitszeitgesetzes.", ["zeitlich|ueberstunden|schicht", "kurzfristig|schnell|sofort", "investition|kostenguenstig|guenstig|einstell"], [
        "Nenne die Anpassungsart und ein Beispiel.",
        "Vorteil: schnell und ohne Investition. Beachten: Lohnzuschläge, Arbeitszeitgesetz.",
      ]),
    ],
    solution: {
      learning: t`Am besten zur **kurzfristigen** Absatzsteigerung geeignet ist die **zeitliche Anpassung** (Überstunden, Zusatz- oder Wochenendschichten).

**Begründung:**
- **sofort umsetzbar** – keine Suche, Einstellung und Einarbeitung neuer Mitarbeiter, kein Kauf von Maschinen,
- **keine Investitionen**, die vorhandenen Kapazitäten werden einfach länger genutzt,
- **flexibel und umkehrbar**, wenn die Nachfrage wieder sinkt.

**Zu beachten:** höhere variable Kosten durch **Lohnzuschläge** und **arbeitsrechtliche Grenzen** (Arbeitszeitgesetz, Betriebsrat). Die intensitätsmäßige Anpassung ist ebenfalls kurzfristig möglich, führt aber zu Überlastung, mehr Fehlern und höherem Verschleiß. Die quantitative Anpassung lohnt sich erst bei einer **dauerhaft** höheren Nachfrage.`,
      short: t`Die zeitliche Anpassung (Überstunden/Zusatzschichten) ist am besten geeignet: Sie ist kurzfristig umsetzbar, erfordert keine Investitionen und ist umkehrbar. Zu beachten sind Lohnzuschläge und das Arbeitszeitgesetz.`,
    },
  },
  {
    id: "u13-5",
    number: "13.5",
    title: "Sporty KG: Gesamtkosten bei Zusatzauftrag",
    statement: t`Der Textilhersteller „Sporty KG“ hat bei einer maximalen Ausbringungsmenge von 2 000 Stück pro Periode eine Kostenfunktion der Form $K(x) = 40x + 18.000$.
Die „World of Fitness GmbH“ stellt der „Sporty KG“ einen Zusatzauftrag in Aussicht. Bei Annahme dieser Zusatzaufträge müsste die „Sporty KG“ ihre Periodenkapazität auf 2 400 Stück erweitern. Diese zusätzlichen 400 Stück pro Periode könnte sie durch Überstunden herstellen, welche die variablen Stückkosten um 2 % erhöhen würden.
Berechnen Sie die Gesamtkosten für eine Ausbringungsmenge von 2 400 Stück pro Periode.`,
    givens: ["$K(x) = 40x + 18.000$ (bis 2.000 Stück)", "Zusatzmenge: 400 Stück", "Zuschlag: +2 % auf die variablen Stückkosten"],
    topicId: "zeitliche-anpassung-kosten",
    topicName: "Kosten bei zeitlicher Anpassung",
    area: "klr",
    kind: "rechnen",
    chart: { kind: "kinked-costs", kf: 18000, kv: 40, kvNew: 40.8, xNormal: 2000, xmax: 2400, xUnit: "Stück" },
    steps: [
      sNum("u13-5-1", "Wie hoch sind die variablen Stückkosten in den **Überstunden** (40 € + 2 %)?", 40.8, "€", "$40 \\cdot 1{,}02 = 40{,}80$ €", [
        "+2 % heißt: mal 1,02.",
        "$40 \\cdot 1{,}02$",
      ], [
        { value: 42, feedback: "Du hast 2 € addiert. Es sind aber 2 **Prozent** von 40 € = 0,80 €." },
        { value: 0.8, feedback: "Das ist nur der **Zuschlag**. Addiere ihn zu den 40 €." },
      ]),
      sNum("u13-5-2", "Wie hoch sind die Kosten der **normalen** 2.000 Stück (inkl. Fixkosten)?", 98000, "€", "$K(2.000) = 40 \\cdot 2.000 + 18.000 = 98.000$ €", [
        "Setze 2.000 in $K(x) = 40x + 18.000$ ein.",
      ], [{ value: 80000, feedback: "Die **Fixkosten** (18.000 €) fehlen noch." }]),
      sNum("u13-5-3", "Wie hoch sind die Kosten der **400 Zusatzstück**?", 16320, "€", "$40{,}80 \\cdot 400 = 16.320$ €", [
        "Nur variable Kosten mit Zuschlag – die Fixkosten sind schon in den 98.000 € enthalten.",
        "$40{,}80 \\cdot 400$",
      ], [{ value: 16000, feedback: "Du hast mit 40 € statt mit **40,80 €** gerechnet – der Zuschlag fehlt." }]),
      sNum("u13-5-4", "Wie hoch sind die **Gesamtkosten** für 2.400 Stück?", 114320, "€", "$18.000 + 40 \\cdot 2.000 + 40{,}80 \\cdot 400 = 114.320$ €", [
        "Addiere die Kosten der normalen Menge und der Zusatzmenge.",
        "$98.000 + 16.320$",
      ], [
        { value: 114000, feedback: "Du hast alle 2.400 Stück mit **40 €** gerechnet. Die 400 Überstunden-Stück kosten aber 40,80 €." },
        { value: 115920, feedback: "Du hast den Zuschlag auf **alle** 2.400 Stück gerechnet. Er gilt nur für die 400 Zusatzstück." },
        { value: 132320, feedback: "Die Fixkosten sind doppelt drin. Sie fallen nur **einmal** an." },
      ]),
    ],
    solution: {
      learning: t`Die zusätzlichen 400 Stück entstehen in **Überstunden** (zeitliche Anpassung). Nur für diese Stücke steigen die variablen Stückkosten um 2 %:
$$k_{v,neu} = 40 \cdot 1{,}02 = 40{,}80\ €$$

Formel aus dem Skript: $K(x) = K_f + k_{v,alt} \cdot x_{alt} + k_{v,neu} \cdot x_{zusatz}$
$$\begin{aligned} K(2.400) &= 18.000 + 40 \cdot 2.000 + 40{,}80 \cdot 400 \\ &= 18.000 + 80.000 + 16.320 \\ &= 114.320{,}00\ € \end{aligned}$$

Die Gesamtkosten für 2.400 Stück betragen **114.320,00 €**.

*Typische Fehler:* alle 2.400 Stück mit 40 € rechnen (114.000 €) oder den Zuschlag auf alle Stück rechnen (115.920 €).
Im Diagramm entsteht eine **geknickte Kostenkurve**: ab 2.000 Stück wird die Gerade etwas steiler.`,
      short: t`$k_{v,neu} = 40 \cdot 1{,}02 = 40{,}80$ €
$K = 18.000 + 40 \cdot 2.000 + 40{,}80 \cdot 400 = 18.000 + 80.000 + 16.320 = 114.320{,}00$ €`,
    },
  },
];

function emptyProgress(): Task["progress"] {
  return {
    currentStep: 0,
    quizDone: false,
    quizScore: 0,
    stepIndex: 0,
    stepsDone: [],
    hintsUsed: 0,
    wrongAttempts: 0,
    solutionRevealed: false,
    ownAnswer: "",
    updatedAt: 0,
  };
}

export function buildLg5Worksheet(): Worksheet {
  return {
    id: LG5_WORKSHEET_ID,
    title: "Kritische Punkte & Anpassungsprozesse – Übung 12 + 13",
    subject: "BWL · LG 5 Produktion und Kosten (Skript S. 38–47, Abschnitte 5.5.5–5.5.7)",
    createdAt: Date.UTC(2026, 11, 1, 9, 37),
    source: "ILA-Aufgaben von Herrn Luxenburger (01.12.26): Skript ab S. 38 bis Ende + Übungen 12 und 13",
    builtIn: true,
    notes: ["Eingebaut – funktioniert komplett ohne KI. Rechenschritte werden exakt geprüft."],
    tasks: DEFS.map((d) => ({
      id: d.id,
      worksheetId: LG5_WORKSHEET_ID,
      number: d.number,
      title: d.title,
      statement: d.statement,
      context: d.context ?? "",
      area: d.area,
      topicId: d.topicId,
      topicName: d.topicName,
      kind: d.kind,
      givens: d.givens ?? [],
      unclear: [],
      chart: d.chart ?? null,
      builtIn: true,
      lesson: { steps: d.steps, solution: d.solution },
      progress: emptyProgress(),
      status: "neu",
    })),
  };
}

export { emptyProgress };
