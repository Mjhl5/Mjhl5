// Step-1 explanations for the built-in topics of LG 5 (Skript "Produktion und Kosten", 5.5.4 – 5.5.7).
// Written in simple German for FOS 12 Wirtschaftsinformatik.
import type { Explanation } from "../../data/types";

const t = String.raw;

export const EXPLANATIONS: Record<string, Explanation> = {
  kostenfunktion: {
    title: "Lineare Kostenfunktion",
    intro: t`Jeder Betrieb hat **Kosten**. Ein Teil davon fällt immer an – egal, ob 0 oder 1.000 Stück produziert werden (**fixe Kosten**). Ein anderer Teil steigt mit jedem zusätzlichen Stück (**variable Kosten**).

Die **Kostenfunktion** $K(x)$ beschreibt, wie hoch die **Gesamtkosten** bei einer bestimmten Menge $x$ sind. Bei *linearem* Verlauf ist ihr Graph eine Gerade, die nicht im Nullpunkt beginnt, sondern bei den Fixkosten.`,
    keyTerms: [
      { term: "Menge x", definition: "Die produzierte bzw. abgesetzte Stückzahl, gemessen in ME (Mengeneinheiten) oder Stück." },
      { term: "Fixkosten $K_f$", definition: "Kosten, die unabhängig von der Menge immer gleich hoch sind, z. B. Miete, Gehälter, Versicherungen." },
      { term: "variable Stückkosten $k_v$", definition: "Kosten, die für **jedes einzelne** Stück anfallen, z. B. Material, Fertigungslohn pro Stück." },
      { term: "variable Gesamtkosten $K_v(x)$", definition: "Alle variablen Kosten zusammen: $k_v \\cdot x$." },
      { term: "Gesamtkosten $K(x)$", definition: "Fixkosten + variable Gesamtkosten." },
    ],
    formulas: [
      { name: "Kostenfunktion", formula: t`K(x) = k_v \cdot x + K_f`, meaning: "Gesamtkosten = Kosten pro Stück · Menge + Fixkosten" },
      { name: "Variable Gesamtkosten", formula: t`K_v(x) = k_v \cdot x`, meaning: "steigen proportional zur Menge" },
      { name: "Stückkosten", formula: t`k(x) = \dfrac{K(x)}{x} = k_v + \dfrac{K_f}{x}`, meaning: "Kosten pro Stück (sinken bei höherer Menge)" },
    ],
    everydayExample: t`**Handyvertrag:** Du zahlst 10 € Grundgebühr pro Monat (fix) und 0,09 € pro telefonierter Minute (variabel).
Deine Kostenfunktion: $K(x) = 0{,}09x + 10$. Bei 100 Minuten: $K(100) = 0{,}09 \cdot 100 + 10 = 19$ €.`,
    companyExample: t`**Bäckerei:** Miete und Gehälter kosten 4.000 € im Monat (fix). Zutaten und Energie kosten 0,25 € pro Brötchen (variabel).
$K(x) = 0{,}25x + 4.000$. Bei 20.000 Brötchen: $K(20.000) = 5.000 + 4.000 = 9.000$ €.`,
    howTo: [
      "Suche den Betrag, der **immer** anfällt (ohne „pro Stück“) → das sind die Fixkosten $K_f$.",
      "Suche den Betrag **pro Stück / je ME** → das sind die variablen Stückkosten $k_v$.",
      "Setze ein: $K(x) = k_v \\cdot x + K_f$.",
      "Für eine bestimmte Menge: Zahl für $x$ einsetzen und ausrechnen.",
    ],
    summary: t`Die Zahl **vor dem x** sind die Kosten **pro Stück**, die Zahl **ohne x** sind die **Fixkosten**.`,
    commonMistakes: [
      "Fixkosten mit $x$ multiplizieren – Fixkosten hängen **nicht** von der Menge ab.",
      "$k_v$ und $K_f$ vertauschen.",
      "Kleines $k$ (pro Stück) und großes $K$ (gesamt) verwechseln.",
    ],
  },

  erloesfunktion: {
    title: "Erlösfunktion",
    intro: t`Der **Erlös** (auch **Umsatz**) ist das Geld, das ein Unternehmen durch den **Verkauf** seiner Produkte einnimmt – noch **bevor** die Kosten abgezogen werden.

Im Skript wird angenommen, dass jedes Stück zum **gleichen Preis** $p$ verkauft wird. Dann gilt einfach: **Gesamterlös = Preis · Menge**. Verkauft man doppelt so viel, nimmt man doppelt so viel ein – der Erlös wächst **proportional** zur Menge.`,
    keyTerms: [
      { term: "Stückerlös", definition: "Erlös für ein einzelnes Stück – das ist genau der **Preis $p$**." },
      { term: "Gesamterlös $E(x)$", definition: "Erlös für alle verkauften Stücke zusammen." },
      { term: "proportional", definition: "Wächst im gleichen Verhältnis: doppelte Menge → doppelter Erlös." },
      { term: "Ursprungsgerade", definition: "Gerade, die im Nullpunkt (0 | 0) beginnt. Bei 0 verkauften Stück ist der Erlös 0 €." },
      { term: "Steigung", definition: "Wie stark die Gerade ansteigt. Bei der Erlösgeraden ist die Steigung der Preis $p$ (deshalb $p = E'$)." },
    ],
    formulas: [
      { name: "Stückerlös", formula: t`\text{Stückerlös} = p`, meaning: "Erlös pro Stück = Verkaufspreis" },
      { name: "Gesamterlös", formula: t`E(x) = p \cdot x`, meaning: "Preis · Menge" },
    ],
    everydayExample: t`**Waffelverkauf beim Schulfest:** Eine Waffel kostet 2 €. Verkaufst du 30 Waffeln, ist dein Erlös $E(30) = 2 \cdot 30 = 60$ €. Verkaufst du keine Waffel, ist dein Erlös 0 € – deshalb startet die Erlösgerade im Nullpunkt.`,
    companyExample: t`**Fahrradhändler:** Ein Helm wird für 45 € verkauft. Die Erlösfunktion lautet $E(x) = 45x$. Bei 120 verkauften Helmen: $E(120) = 45 \cdot 120 = 5.400$ €.`,
    howTo: [
      "Suche den **Verkaufspreis pro Stück** $p$.",
      "Schreibe die Funktion: $E(x) = p \\cdot x$ (ohne festen Betrag!).",
      "Für eine bestimmte Menge: $x$ einsetzen.",
      "Graph: Gerade durch den Nullpunkt, Steigung = Preis.",
    ],
    summary: t`**Erlös = Preis · Menge**: $E(x) = p \cdot x$. Die Erlösgerade beginnt **immer im Nullpunkt**.`,
    commonMistakes: [
      "Erlös und **Gewinn** verwechseln – der Erlös ist das Geld **vor** Abzug der Kosten.",
      "Einen festen Betrag in $E(x)$ einbauen – die Erlösfunktion hat keinen.",
      "Preis $p$ mit den variablen Stückkosten $k_v$ verwechseln.",
    ],
  },

  gewinnfunktion: {
    title: "Gewinnfunktion",
    intro: t`Ganz wichtig im Skript: **GEWINN = ERLÖS – KOSTEN**.

Der Gewinn ist das, was übrig bleibt, wenn man von den Einnahmen (Erlös) alle Kosten abzieht. Ist das Ergebnis **negativ**, macht das Unternehmen **Verlust**.

Bei linearen Funktionen kann man die Gewinnfunktion direkt aufstellen, indem man $E(x)$ und $K(x)$ einsetzt.`,
    keyTerms: [
      { term: "Gewinn $G(x)$", definition: "Erlös minus Kosten bei der Menge $x$." },
      { term: "Verlust", definition: "Negativer Gewinn: Die Kosten sind höher als der Erlös." },
      { term: "Stückgewinn $g(x)$", definition: "Gewinn pro Stück: Preis minus Stückkosten, $g(x) = p - k(x)$." },
      { term: "$p - k_v$", definition: "Betrag, den **jedes** verkaufte Stück zur Deckung der Fixkosten beiträgt (später: *Deckungsbeitrag pro Stück*)." },
    ],
    formulas: [
      { name: "Grundformel", formula: t`G(x) = E(x) - K(x)`, meaning: "Gewinn = Erlös − Kosten" },
      { name: "Eingesetzt", formula: t`G(x) = p \cdot x - (k_v \cdot x + K_f)`, meaning: "Klammer nicht vergessen!" },
      { name: "Zusammengefasst", formula: t`G(x) = (p - k_v) \cdot x - K_f`, meaning: "lineare Gewinnfunktion" },
    ],
    everydayExample: t`**Waffelstand:** Das Waffeleisen kostet 20 € Miete (fix), der Teig 0,50 € pro Waffel, Verkaufspreis 2 €.
$G(x) = 2x - (0{,}5x + 20) = 1{,}5x - 20$.
Bei 10 Waffeln: $G(10) = 15 - 20 = -5$ € (Verlust). Bei 20 Waffeln: $G(20) = 30 - 20 = 10$ € Gewinn.`,
    companyExample: t`**Druckerei für Tassen:** Fixkosten 3.000 €, variable Stückkosten 4 €, Preis 10 €.
$G(x) = 10x - (4x + 3.000) = 6x - 3.000$. Bei 800 Tassen: $G(800) = 4.800 - 3.000 = 1.800$ €.`,
    howTo: [
      "Stelle $E(x) = p \\cdot x$ auf.",
      "Stelle $K(x) = k_v \\cdot x + K_f$ auf.",
      "Schreibe $G(x) = E(x) - K(x)$ und setze $K(x)$ **in Klammern** ein.",
      "Klammer auflösen (Minus dreht beide Vorzeichen) und die $x$-Terme zusammenfassen.",
      "Für eine Menge den Gewinn berechnen: Zahl für $x$ einsetzen.",
    ],
    summary: t`$G(x) = E(x) - K(x) = (p - k_v)\cdot x - K_f$. Bei 0 Stück ist der Gewinn **$-K_f$** (Verlust in Höhe der Fixkosten).`,
    commonMistakes: [
      "Klammer vergessen: $p x - k_v x + K_f$ ist **falsch** – richtig ist $- K_f$.",
      "Annehmen, dass $G(0) = 0$ ist. Ohne Verkauf hat man trotzdem die Fixkosten → Verlust.",
      "Erlös als Gewinn angeben.",
    ],
  },

  gewinnschwelle: {
    title: "Gewinnschwelle (Break-Even-Point)",
    intro: t`Die **Gewinnschwelle** (englisch **Break-Even-Point**) ist die Menge, bei der **weder Gewinn noch Verlust** entsteht: Erlöse und Kosten sind genau gleich hoch.

- **Links** davon (weniger Stück) sind die Kosten höher als der Erlös → **Verlustzone**.
- **Rechts** davon (mehr Stück) ist der Erlös höher als die Kosten → **Gewinnzone**.

Im Diagramm ist die Gewinnschwelle der **Schnittpunkt** von Erlösgerade $E(x)$ und Kostengerade $K(x)$. Gleichzeitig schneidet dort die Gewinngerade $G(x)$ die x-Achse.`,
    keyTerms: [
      { term: "Gewinnschwelle / Break-Even-Point", definition: "Menge, bei der $E(x) = K(x)$ gilt und der Gewinn genau 0 € ist." },
      { term: "Gewinnschwellenmenge $x_{GS}$", definition: "Die Stückzahl an der Gewinnschwelle." },
      { term: "Verlustzone", definition: "Bereich links der Gewinnschwelle: $K(x) > E(x)$." },
      { term: "Gewinnzone", definition: "Bereich zwischen Gewinnschwelle und Kapazitätsgrenze: $E(x) > K(x)$." },
      { term: "Kapazitätsgrenze $x_{max}$", definition: "Die größte Menge, die der Betrieb herstellen kann." },
    ],
    formulas: [
      { name: "Bedingung", formula: t`E(x) = K(x) \;\Leftrightarrow\; G(x) = 0`, meaning: "Erlös = Kosten" },
      { name: "Gewinnschwellenmenge", formula: t`x_{GS} = \dfrac{K_f}{p - k_v}`, meaning: "Fixkosten geteilt durch (Preis − variable Stückkosten)" },
      { name: "Stückbetrachtung", formula: t`k(x) = p \;\Leftrightarrow\; g(x) = 0`, meaning: "Stückkosten = Preis" },
    ],
    everydayExample: t`**Waffelstand:** Pro Waffel bleiben $2 € - 0{,}50 € = 1{,}50$ € übrig. Damit müssen 20 € Miete gedeckt werden:
$x_{GS} = \dfrac{20}{1{,}5} \approx 13{,}3$. Ab der **14. Waffel** machst du Gewinn.`,
    companyExample: t`**Start-up für Handyhüllen:** Fixkosten 6.000 €, Material 4 € pro Hülle, Preis 10 €. Jede Hülle deckt $10 - 4 = 6$ € der Fixkosten.
$x_{GS} = \dfrac{6.000}{6} = 1.000$ Hüllen. Erst ab 1.000 verkauften Hüllen verdient das Start-up Geld.`,
    howTo: [
      "Kostenfunktion aufstellen: $K(x) = k_v \\cdot x + K_f$.",
      "Erlösfunktion aufstellen: $E(x) = p \\cdot x$.",
      "Gleichsetzen: $E(x) = K(x)$.",
      "Alle $x$-Terme auf eine Seite bringen: $p x - k_v x = K_f$.",
      "Durch $(p - k_v)$ teilen → $x_{GS}$.",
      "**Probe:** $E(x_{GS})$ und $K(x_{GS})$ müssen gleich sein.",
      "Graphisch: Wertetabelle, beide Geraden zeichnen, Schnittpunkt ablesen.",
    ],
    summary: t`**Gewinnschwelle:** $E(x) = K(x)$, also $x_{GS} = \dfrac{K_f}{p - k_v}$. Dort ist der Gewinn **genau 0 €**.`,
    commonMistakes: [
      "Fixkosten nur durch den **Preis** teilen. Jedes Stück deckt aber nur $p - k_v$, weil der Rest für die variablen Kosten draufgeht.",
      "Bei Kommaergebnissen nicht überlegen: Gewinn entsteht erst ab der **nächsten ganzen** Stückzahl.",
      "Die Einheit (Stück/ME) vergessen.",
    ],
  },

  gewinnmaximum: {
    title: "Gewinnmaximum und Stückkostenminimum",
    intro: t`Zwischen Gewinnschwelle und Kapazitätsgrenze arbeitet der Betrieb mit Gewinn. Aber **wo ist der Gewinn am größten?**

Bei **linearem** Kostenverlauf bringt **jedes zusätzliche Stück** den gleichen Betrag $p - k_v$ zusätzlich ein. Der Gewinn steigt also immer weiter – bis der Betrieb nicht mehr produzieren kann. Deshalb liegt das **Gewinnmaximum an der Kapazitätsgrenze**.

Genauso beim **Stückkostenminimum**: Die Fixkosten verteilen sich auf immer mehr Stück (Fixkostendegression), die variablen Stückkosten bleiben gleich. Die Stückkosten sinken also bis zur Kapazitätsgrenze.`,
    keyTerms: [
      { term: "Gewinnmaximum $G_{max}$", definition: "Der höchstmögliche Gewinn. Bei linearem Verlauf: an der Kapazitätsgrenze." },
      { term: "Kapazitätsgrenze $x_{max}$", definition: "Maximale Ausbringungsmenge des Betriebs." },
      { term: "Stückkostenminimum", definition: "Menge mit den geringsten Kosten pro Stück. Bei linearem Verlauf: ebenfalls an der Kapazitätsgrenze." },
      { term: "Fixkostendegression", definition: "Die Fixkosten pro Stück ($K_f / x$) sinken, je mehr produziert wird." },
    ],
    formulas: [
      { name: "Maximaler Gewinn", formula: t`G_{max} = G(x_{max}) = (p - k_v)\cdot x_{max} - K_f`, meaning: "Gewinn an der Kapazitätsgrenze" },
      { name: "oder", formula: t`G_{max} = E(x_{max}) - K(x_{max})`, meaning: "Erlös minus Kosten an der Kapazitätsgrenze" },
      { name: "Minimale Stückkosten", formula: t`k_{min} = k_v + \dfrac{K_f}{x_{max}}`, meaning: "Stückkosten an der Kapazitätsgrenze" },
    ],
    everydayExample: t`**Waffelstand:** Jede weitere Waffel bringt 1,50 € mehr Gewinn. Wenn der Teig für höchstens 60 Waffeln reicht, ist der Gewinn bei 60 Waffeln am größten: $G(60) = 1{,}5 \cdot 60 - 20 = 70$ €.`,
    companyExample: t`**Möbelhersteller:** Kapazität 1.000 Tische, $G(x) = 40x - 25.000$.
$G_{max} = G(1.000) = 40.000 - 25.000 = 15.000$ €. Stückkosten dort: $k = 60 + \dfrac{25.000}{1.000} = 85$ € (bei $k_v = 60$ €).`,
    howTo: [
      "Begründung aufschreiben: Bei linearem Verlauf liegt das Gewinnmaximum an der Kapazitätsgrenze.",
      "Gewinnfunktion $G(x) = (p - k_v)x - K_f$ aufstellen.",
      "$x_{max}$ einsetzen → $G_{max}$.",
      "Für das Stückkostenminimum: $k(x_{max}) = k_v + K_f / x_{max}$.",
    ],
    summary: t`Bei linearem Verlauf liegen **Gewinnmaximum** und **Stückkostenminimum** beide an der **Kapazitätsgrenze**.`,
    commonMistakes: [
      "Das Gewinnmaximum an der Gewinnschwelle vermuten – dort ist der Gewinn 0!",
      "Bei $G(x_{max})$ die Fixkosten vergessen.",
      "Die Begründung („wegen linearem Verlauf an der Kapazitätsgrenze“) weglassen – oft gibt es dafür Punkte.",
    ],
  },

  beschaeftigungsgrad: {
    title: "Kapazität und Beschäftigungsgrad",
    intro: t`Die **Kapazität** ist das **Leistungsvermögen** eines Betriebs: Wie viel kann er in einem Zeitraum maximal herstellen?

Die **Beschäftigung** ist die **tatsächlich genutzte** Kapazität – also wie viel wirklich produziert wird. (Achtung: Gemeint ist **nicht** die Zahl der Beschäftigten!)

Der **Beschäftigungsgrad** setzt beides ins Verhältnis und wird in **Prozent** angegeben.`,
    keyTerms: [
      { term: "Kapazität (Maximalkapazität)", definition: "Maximal mögliche Ausbringungsmenge pro Zeitabschnitt." },
      { term: "Beschäftigung", definition: "Tatsächlich genutzte Kapazität (z. B. tatsächlich produzierte Stück)." },
      { term: "Beschäftigungsgrad", definition: "Anteil der genutzten Kapazität an der Maximalkapazität in %." },
      { term: "Auslastung", definition: "Umgangssprachlich für den Beschäftigungsgrad." },
    ],
    formulas: [
      { name: "Beschäftigungsgrad", formula: t`\text{Beschäftigungsgrad}\ [\%] = \dfrac{\text{genutzte Kapazität} \cdot 100}{\text{Maximalkapazität}}`, meaning: "Ist-Menge im Verhältnis zur möglichen Menge" },
    ],
    everydayExample: t`**Kinosaal:** 200 Plätze (Kapazität), 150 Besucher (Beschäftigung). Auslastung: $\dfrac{150 \cdot 100}{200} = 75\ \%$.`,
    companyExample: t`**Automobilzulieferer (Skript):** Kapazität 500.000 Gehäuse, gefertigt werden 425.000. Beschäftigungsgrad: $\dfrac{425.000 \cdot 100}{500.000} = 85\ \%$.`,
    howTo: [
      "Maximalkapazität suchen (z. B. „Kapazität: … Stück/Periode“).",
      "Tatsächliche Menge (Absatz/Produktion) suchen.",
      "Tatsächliche Menge · 100 / Kapazität rechnen.",
      "Ergebnis mit **%** angeben.",
    ],
    summary: t`**Beschäftigungsgrad = genutzte Kapazität · 100 / Maximalkapazität** (in %).`,
    commonMistakes: [
      "Bruch umdrehen (Kapazität / Ist) → Ergebnis über 100 %, obwohl weniger produziert wird.",
      "Beschäftigung mit der Zahl der Mitarbeiter verwechseln.",
      "Das %-Zeichen vergessen.",
    ],
  },

  kostenverschiebung: {
    title: "Verschiebung der kritischen Punkte",
    intro: t`Kosten und Preise bleiben nicht immer gleich: Die Miete steigt, Rohstoffe werden teurer, die Konkurrenz zwingt zu Preissenkungen. Dann **verschieben sich die Geraden** im Diagramm – und damit auch die **Gewinnschwelle** und der **maximale Gewinn**.

Mit der Formel $x_{GS} = \dfrac{K_f}{p - k_v}$ siehst du sofort, was passiert:
- **Fixkosten steigen** → Zähler größer → Gewinnschwelle **nach rechts** (man muss mehr verkaufen).
- **Variable Kosten steigen** → Nenner kleiner → Gewinnschwelle **nach rechts**.
- **Preis sinkt** → Nenner kleiner → Gewinnschwelle **nach rechts**.`,
    keyTerms: [
      { term: "Parallelverschiebung", definition: "Fixkosten ändern sich → die Kostengerade verschiebt sich nach oben/unten, die Steigung bleibt gleich." },
      { term: "Steigungsänderung", definition: "Variable Stückkosten ändern sich → die Kostengerade wird steiler/flacher." },
      { term: "Erlösänderung", definition: "Preis ändert sich → die Erlösgerade wird steiler/flacher (startet aber weiter im Nullpunkt)." },
    ],
    formulas: [
      { name: "Fixkosten steigen um ΔK", formula: t`K_{neu}(x) = k_v \cdot x + (K_f + \Delta K)`, meaning: "Parallelverschiebung nach oben" },
      { name: "variable Kosten steigen um Δk", formula: t`K_{neu}(x) = (k_v + \Delta k) \cdot x + K_f`, meaning: "Gerade wird steiler" },
      { name: "Gewinnschwelle", formula: t`x_{GS} = \dfrac{K_f}{p - k_v}`, meaning: "zeigt alle Einflüsse auf einmal" },
    ],
    everydayExample: t`**Waffelstand:** Die Miete für das Waffeleisen steigt von 20 € auf 30 €. Bei 1,50 € pro Waffel brauchst du jetzt $30 / 1{,}5 = 20$ statt 14 Waffeln bis zur Gewinnschwelle.`,
    companyExample: t`**Skript-Beispiel:** $K(x) = 20x + 10.000$.
- Miete +100 € → $K(x) = 20x + 10.100$ (Parallelverschiebung).
- Rohstoff von 20 auf 22 €/kg → $K(x) = 22x + 10.000$ (steilere Gerade).`,
    howTo: [
      "Herausfinden, **welcher** Wert sich ändert: $K_f$, $k_v$ oder $p$?",
      "Neue Funktion aufschreiben (nur diesen Wert ändern!).",
      "Neue Gewinnschwelle bzw. neuen Gewinn berechnen.",
      "Mit dem alten Wert vergleichen und die Richtung beschreiben.",
    ],
    summary: t`Höhere Fixkosten, höhere variable Kosten oder ein niedrigerer Preis schieben die **Gewinnschwelle nach rechts** und **verringern** den maximalen Gewinn.`,
    commonMistakes: [
      "Bei steigenden Fixkosten die Steigung ändern – es ist eine **Parallel**verschiebung.",
      "Bei einer Preisänderung die Kostengerade verschieben – es ändert sich die **Erlös**gerade.",
    ],
  },

  anpassungsprozesse: {
    title: "Betriebliche Anpassungsprozesse",
    intro: t`Die Nachfrage ändert sich ständig. Dann muss ein Unternehmen seine **Ausbringungsmenge anpassen** – nach oben (mehr Aufträge) oder nach unten (Absatzrückgang).

Die Ausbringungsmenge hängt von drei Größen ab:
$$x = \lambda \cdot n \cdot T$$
- $\lambda$ (Lambda) = **Intensität**: Leistung pro Zeiteinheit (z. B. Stück pro Stunde)
- $n$ = **Anzahl** der Produktionsfaktoren (Maschinen, Mitarbeiter)
- $T$ = **Arbeitszeit**

Ändert man **eine** dieser Größen und hält die anderen konstant, erhält man die drei **Grundtypen** der Anpassung.`,
    keyTerms: [
      { term: "Intensitätsmäßige Anpassung", definition: "Die **Intensität** (Geschwindigkeit) wird verändert. Anzahl der Produktionsfaktoren und Arbeitszeit bleiben **konstant**. Beispiel: Maschinen laufen schneller/langsamer." },
      { term: "Quantitative Anpassung", definition: "Die **Anzahl** der Produktionsfaktoren wird verändert. Intensität und Arbeitszeit bleiben **konstant**. Beispiel: Maschine kaufen/verkaufen, Personal einstellen/abbauen." },
      { term: "Zeitliche Anpassung", definition: "Die **Arbeitszeit** wird verändert. Intensität und Anzahl der Produktionsfaktoren bleiben **konstant**. Beispiel: Überstunden, Zusatzschichten, Kurzarbeit." },
    ],
    formulas: [
      { name: "Ausbringungsmenge", formula: t`x = \lambda \cdot n \cdot T`, meaning: "Intensität · Anzahl · Zeit" },
      { name: "Intensität berechnen", formula: t`\lambda = \dfrac{x}{n \cdot T}`, meaning: "Leistung pro Faktor und Zeiteinheit" },
    ],
    everydayExample: t`**Pizzeria:** 2 Köche backen je 10 Pizzen pro Stunde, 8 Stunden lang → $x = 10 \cdot 2 \cdot 8 = 160$ Pizzen.
Mehr Pizzen? *Schneller backen* (intensitätsmäßig), *einen dritten Koch einstellen* (quantitativ) oder *länger öffnen* (zeitlich).`,
    companyExample: t`**Schoki KG (Skript):** Für einen Zusatzauftrag kann sie die Maschinen schneller laufen lassen (intensitätsmäßig), neue Mitarbeiter/Maschinen einsetzen (quantitativ) oder Überstunden und Nachtschichten einführen (zeitlich).`,
    howTo: [
      "Fragen: **Was** wird verändert – Tempo, Anzahl oder Zeit?",
      "Tempo/Geschwindigkeit/Durchsatz → intensitätsmäßig.",
      "Maschinen/Mitarbeiter mehr oder weniger → quantitativ.",
      "Stunden, Schichten, Überstunden, Kurzarbeit → zeitlich.",
      "Bei Rechnungen: $x = \\lambda \\cdot n \\cdot T$ nach der gesuchten Größe umstellen.",
    ],
    summary: t`**Zeitliche Anpassung** ist kurzfristig und kostengünstig (aber Lohnzuschläge und Arbeitszeitgesetz beachten). **Quantitative Anpassung** lohnt sich eher **langfristig** (Investitionen, Einstellungen).`,
    commonMistakes: [
      "Mehr Mitarbeiter (quantitativ) mit mehr Arbeitszeit (zeitlich) verwechseln.",
      "Vergessen zu sagen, was **konstant** bleibt – das gehört zur Erläuterung dazu.",
      "Bei zeitlicher Anpassung die Lohnzuschläge und gesetzlichen Arbeitszeitgrenzen übersehen.",
    ],
  },

  "zeitliche-anpassung-kosten": {
    title: "Kosten bei zeitlicher Anpassung",
    intro: t`Wenn ein Betrieb mehr produzieren will, als in der normalen Arbeitszeit möglich ist, kann er **Überstunden** oder **Zusatzschichten** einführen (zeitliche Anpassung).

Für die Überstunden müssen meist **Lohnzuschläge** bezahlt werden. Deshalb werden die **variablen Stückkosten** ab der Normalmenge $\bar{x}$ **teurer**. Im Diagramm entsteht eine **geknickte Kostenkurve**: ab $\bar{x}$ wird die Gerade steiler.

Wichtig: Der Zuschlag gilt nur für die **Zusatzmenge**, nicht für alle Stücke!`,
    keyTerms: [
      { term: "Normalmenge $\\bar{x}$", definition: "Menge, die ohne Überstunden hergestellt werden kann." },
      { term: "Zusatzmenge $x_{zusatz}$", definition: "Menge, die über die Normalmenge hinaus (in Überstunden) produziert wird." },
      { term: "$k_{v,alt}$", definition: "Variable Stückkosten in der normalen Arbeitszeit." },
      { term: "$k_{v,neu}$", definition: "Variable Stückkosten inkl. Überstundenzuschlag." },
    ],
    formulas: [
      { name: "bis zur Normalmenge", formula: t`K(x) = K_f + k_v \cdot x \quad (x \le \bar{x})`, meaning: "normale Kostenfunktion" },
      { name: "mit Zusatzmenge", formula: t`K(x) = K_f + k_{v,alt} \cdot x_{alt} + k_{v,neu} \cdot x_{zusatz}`, meaning: "Zuschlag nur auf die Zusatzmenge" },
      { name: "Zuschlag in %", formula: t`k_{v,neu} = k_{v,alt} \cdot \left(1 + \dfrac{\text{Zuschlag}}{100}\right)`, meaning: "z. B. +60 % → · 1,6" },
    ],
    everydayExample: t`**Nebenjob:** Normal bekommst du 13 € pro Stunde. Am Sonntag gibt es 50 % Zuschlag → 19,50 € pro Stunde. Arbeitest du 10 normale Stunden und 4 Sonntagsstunden: $10 \cdot 13 + 4 \cdot 19{,}5 = 208$ €.`,
    companyExample: t`**Schoki KG (Skript):** $K_f = 6.500$ €, $k_v = 10$ €, Normalmenge 5.000 Stück, Zusatzauftrag 1.000 Stück, Zuschlag 60 % → $k_{v,neu} = 16$ €.
$K = 6.500 + 10 \cdot 5.000 + 16 \cdot 1.000 = 72.500$ €.`,
    howTo: [
      "Neue variable Stückkosten berechnen: $k_{v,alt} \\cdot (1 + \\text{Zuschlag}/100)$.",
      "Kosten der Normalmenge: $K_f + k_{v,alt} \\cdot x_{alt}$.",
      "Kosten der Zusatzmenge: $k_{v,neu} \\cdot x_{zusatz}$.",
      "Beides addieren.",
      "Für die Skizze: Wertetabelle mit $x = 0$, $x = \\bar{x}$ und der neuen Gesamtmenge.",
    ],
    summary: t`$K = K_f + k_{v,alt} \cdot x_{alt} + k_{v,neu} \cdot x_{zusatz}$ – der **Zuschlag** gilt **nur für die Zusatzmenge**.`,
    commonMistakes: [
      "Den Zuschlag auf **alle** Stücke rechnen.",
      "Prozent als festen Betrag addieren (2 % ≠ 2 €).",
      "Die Fixkosten doppelt oder gar nicht ansetzen.",
    ],
  },
};
