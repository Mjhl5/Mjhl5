/* RW GLN Coach – Kapitel 5 als Erklärvideos: 5.3.1 Paragrafen, 5.3.2 Grundlagen der Bewertung, 5.3.3 Anlagevermögen.
 * Quellen: Skript S. 14–18 + Seite d/e, Lehrer-Lösungen Nr. 337 und 339, Abschlussprüfungen 2023–2025 (Anschaffungskosten, Abschreibung). */
(function (RW) {
  'use strict';
  const K = RW.K5, P = RW.Gen.parts, ch = P.ch, bk = P.bk, num = P.num;
  function Q(q, o, a, why, wrong, extra) { return Object.assign({ q: q, o: o, a: a, why: why, wrong: wrong || [] }, extra || {}); }

  /* ====================================================================================================================
   * 5.3.1 / 5.3.2 BEWERTUNG: PARAGRAFEN UND GRUNDSÄTZE
   * ==================================================================================================================== */
  K.add('k5-531', '5.3.1', 'Die Bewertungsparagrafen im HGB', {
    g: '5.3', topic: 'lg5-grunds', steps: [], tasks: [], place: 'office', covers: ['531-hgb'],
    s: `
## hook | Einstieg
| place office; actor aydin aydin x=1200 face=l; actor lena lena x=360; prop h doc x=780 y=660 label="HGB"
Die Wirtschaftsprüferin Dr. Aydin legt das Handelsgesetzbuch auf den Tisch. | say aydin "Für jede Zahl gibt es eine Regel."
Lena staunt: Für jede Zahl in der Bilanz gibt es einen Paragrafen, der sagt, mit welchem Wert sie drinstehen darf. | mood lena surprised
Fünf Paragrafen brauchst du für die Prüfung. Heute lernst du sie wie eine Landkarte. | think lena "Nur fünf? Gut!"

## intro | Worum geht es?
| place board
Bewerten heißt: Jedem Vermögensgegenstand und jeder Schuld einen Euro-Wert geben. | title "5.3.1" "Die Bewertungsparagrafen" "§ 240 · § 252 · § 253 · § 255 · § 256 HGB"
Damit niemand die Bilanz schönrechnet, schreibt das HGB vor, wie bewertet wird. | clear; note "Bewerten = jedem Posten einen Euro-Wert geben – nach festen Regeln" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point; table "Paragraf|Worum es geht" at=T w=1150 id=tp
Paragraf 252: die allgemeinen Bewertungsgrundsätze, zum Beispiel Vorsicht und Einzelbewertung. | row+ "§ 252|allgemeine Bewertungsgrundsätze (Nr. 1–6)" id=tp
Paragraf 253: Zugangs- und Folgebewertung. Höchstens Anschaffungskosten, Abschreibungen, Niederstwertprinzip und Wertaufholung. | row+ "§ 253|Zugangs- und Folgebewertung (Abs. 1–5)" id=tp
Paragraf 255: Was gehört zu den Anschaffungskosten und den Herstellungskosten? | row+ "§ 255|Anschaffungs- und Herstellungskosten" id=tp
Paragraf 256: vereinfachte Verfahren wie Fifo und Lifo. Und Paragraf 240: Inventar, Festwert und Gruppenbewertung mit dem gewogenen Durchschnitt. | row+ "§ 256|Bewertungsvereinfachung: Fifo, Lifo" id=tp; ~row+ "§ 240|Inventar, Festwert, Gruppenbewertung (Ø)" id=tp
?? q1

## story | Die Geschichte
| place warehouse; actor aydin aydin x=1250 face=l; actor tom tom x=330; prop w wood x=780 label="Holz"
Dr. Aydin geht mit Tom durchs Lager und zeigt auf das Holz. | pose aydin point
Was hat das Holz gekostet, mit Fracht und Rabatt? Das regelt Paragraf 255. | say aydin "§ 255: Anschaffungskosten"
Ist der Preis inzwischen gesunken? Dann gilt nach Paragraf 253 der niedrigere Wert. | say aydin "§ 253: niedrigerer Wert"
Und weil Tom gleichartiges Holz zu verschiedenen Preisen gekauft hat, darf er einen Durchschnitt bilden, nach Paragraf 240, oder Fifo und Lifo nutzen, nach Paragraf 256. | say tom "Durchschnitt ist einfacher!"; mood tom happy

## example | Beispiel mit echten Zahlen
| place board; calc "Holz: Kaufpreis 10.000 € + Fracht 400 € − Rabatt 500 €" at=L w=1150 title="Welcher Paragraf hilft?"
Kaufpreis 10.000 €, plus Fracht 400 €, minus Rabatt 500 €: Anschaffungskosten 9.900 €. Das ist Paragraf 255. | calc+ "= 9.900 € Anschaffungskosten (§ 255)"
Am 31. Dezember ist das Holz nur noch 9.500 € wert. Nach Paragraf 253 setzt du 9.500 € an. | calc+ "Tageswert 31.12.: 9.500 € → Ansatz 9.500 € (§ 253, niedrigerer Wert)"
Und warum der niedrigere Wert? Wegen der Vorsicht aus Paragraf 252. | calc+ "!Grund: Vorsicht (§ 252)"

## steps | Schritt für Schritt
| place board; pose teacher point; list "So findest du den richtigen Paragrafen" at=L w=1150
Frage eins: Wie viel hat es gekostet? Paragraf 255. | list+ "Was hat es gekostet? → § 255" style=num
Frage zwei: Mit welchem Wert steht es am 31. Dezember drin? Paragraf 253. | list+ "Wert am Stichtag? → § 253" style=num
Frage drei: Viele gleiche Teile zu verschiedenen Preisen? Paragraf 240 oder 256. | list+ "Viele gleiche Teile? → § 240 (Ø) / § 256 (Fifo, Lifo)" style=num
Frage vier: Welcher Grundsatz steckt dahinter? Paragraf 252. | list+ "Welcher Grundsatz? → § 252" style=num

## booking | Buchungssätze und Konten
| place board
Die Paragrafen sagen dir, welchen Betrag du buchst. Das Holz aus dem Beispiel wird um 400 € abgewertet. | calc "9.900 € − 9.500 € = 400 € Abwertung" at=L w=1150
Holz ist ein Rohstoff: #6000 an #2000, 400 €. Genau wie bei der Inventur in 5.2.1. | book 6000=400 an 2000=400 at=BL w=1150 title="Abwertung nach § 253"
Bei Anlagen heißt die Abwertung Abschreibung: #6520 planmäßig, #6550 außerplanmäßig. | note "Anlagen: 6520 planmäßig · 6550 außerplanmäßig" at=370,562 w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: Paragraf 255 und 253 verwechseln. 255 sagt, was die Anschaffungskosten sind. 253 sagt, wie hoch der Wert am Stichtag sein darf. | note "§ 255 = was kostet es? · § 253 = welcher Wert am Stichtag?" at=L w=1150 id=n1 color=red
Fehler zwei: Fifo und Lifo bei Paragraf 240 suchen. Die stehen in Paragraf 256. Der gewogene Durchschnitt steht in Paragraf 240. | note "Fifo/Lifo → § 256 · Durchschnitt → § 240" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Paragraf 252: allgemeine Bewertungsgrundsätze. | list+ "§ 252 allgemeine Grundsätze"
Paragraf 253: Wert am Stichtag, Abschreibungen, Niederstwertprinzip, Wertaufholung. | list+ "§ 253 Zugangs- und Folgebewertung"
Paragraf 255: Anschaffungs- und Herstellungskosten. | list+ "§ 255 Anschaffungs-/Herstellungskosten"
Paragraf 256: Fifo und Lifo. Paragraf 240: Inventar, Festwert und Durchschnitt. | list+ "§ 256 Fifo/Lifo · § 240 Inventar, Festwert, Ø"
?? q3
`,
    q: {
      q1: Q('Welcher Paragraf erklärt, was zu den Anschaffungskosten gehört?', ['§ 255 HGB', '§ 253 HGB', '§ 252 HGB', '§ 256 HGB'], 0,
        'Paragraf 255 definiert die Anschaffungs- und Herstellungskosten: Preis plus Nebenkosten minus Minderungen.',
        ['', '§ 253 regelt den Wert am Stichtag (Folgebewertung).', '§ 252 enthält die allgemeinen Grundsätze.', '§ 256 regelt Fifo und Lifo.'],
        { twin: Q('Wo stehen Fifo und Lifo?', ['§ 256 HGB', '§ 240 HGB', '§ 255 HGB', '§ 242 HGB'], 0, '§ 256: Bewertungsvereinfachungsverfahren (Fifo, Lifo).') }),
      q2: Q('Holz: Anschaffungskosten 9.900 €, Wert am 31.12. nur 9.500 €. Buchung?', ['6000 an 2000 400 €', '2000 an 6000 400 €', '6000 an 2000 9.500 €', '6550 an 2000 400 €'], 0,
        'Abgewertet wird um die Differenz von 400 €. Holz ist ein Rohstoff: #6000 an #2000, 400 €.',
        ['', 'Vertauscht: Der Bestand sinkt, also 2000 im Haben.', 'Gebucht wird nur die Differenz.', '6550 ist für Sachanlagen. Holz im Lager ist Umlaufvermögen.'],
        { calc: ['9.900 € − 9.500 € = 400 €'], twin: Q('Leim: AK 1.200 €, Wert am 31.12. 1.050 €. Buchung?', ['6020 an 2020 150 €', '6000 an 2000 150 €', '2020 an 6020 150 €', '6020 an 2020 1.050 €'], 0, 'Leim = Hilfsstoff: 6020 an 2020, Differenz 150 €.', [], { calc: ['1.200 € − 1.050 € = 150 €'] }) }),
      q3: Q('Prüfungsfrage: In welchem Paragrafen steht die Gruppenbewertung mit dem gewogenen Durchschnitt?', ['§ 240 HGB', '§ 256 HGB', '§ 252 HGB', '§ 255 HGB'], 0,
        'Paragraf 240 regelt Inventar, Festwert und die Gruppenbewertung mit dem gewogenen Durchschnitt. Fifo und Lifo stehen in Paragraf 256.',
        ['', '§ 256 regelt Fifo und Lifo.', '§ 252: allgemeine Grundsätze.', '§ 255: Anschaffungskosten.'],
        { kind: 'exam', twin: Q('Welcher Paragraf enthält die Wertaufholung (Zuschreibung)?', ['§ 253 HGB (Abs. 5)', '§ 255 HGB', '§ 240 HGB', '§ 264 HGB'], 0, 'Wertaufholung: § 253 Abs. 5.') })
    },
    cq: [
      Q('Welcher Paragraf enthält die allgemeinen Bewertungsgrundsätze?', ['§ 252', '§ 253', '§ 255', '§ 256'], 0, '§ 252 HGB.'),
      Q('Was regelt § 253?', ['Zugangs- und Folgebewertung (höchstens AK, Abschreibungen, NWP, Wertaufholung)', 'nur die Inventur', 'die Bestandteile des Jahresabschlusses', 'die Organe der AG'], 0, '§ 253: Wie hoch darf der Wert sein – beim Zugang und danach?'),
      Q('Was bedeutet „bewerten“?', ['jedem Posten einen Euro-Wert geben', 'Ware zählen', 'Geld überweisen', 'Konten abschließen'], 0, 'Zählen ist Inventur, bewerten heißt: Euro-Wert festlegen.')
    ],
    practice: { id: 'k5p-531', title: 'Paragrafen zuordnen', source: 'Aufgabe wie in der Prüfung (Theorie, Skript S. 14–16)', level: 1,
      text: 'Ordne jeder Frage den passenden Paragrafen des HGB zu.',
      parts: [ch('Was gehört zu den Anschaffungskosten einer Maschine?', ['§ 240', '§ 252', '§ 253', '§ 255', '§ 256'], 3, { why: '§ 255 Anschaffungs- und Herstellungskosten.' }),
        ch('Darf ich Vorräte nach Fifo bewerten?', ['§ 240', '§ 252', '§ 253', '§ 255', '§ 256'], 4, { why: '§ 256 Bewertungsvereinfachungsverfahren.' }),
        ch('Muss ich eine dauerhaft wertgeminderte Anlage abschreiben?', ['§ 240', '§ 252', '§ 253', '§ 255', '§ 256'], 2, { why: '§ 253 Abs. 3 – Folgebewertung.' }),
        ch('Was bedeutet der Grundsatz der Einzelbewertung?', ['§ 240', '§ 252', '§ 253', '§ 255', '§ 256'], 1, { why: '§ 252 allgemeine Bewertungsgrundsätze.' })],
      hints: ['255 = Kosten · 253 = Wert am Stichtag · 252 = Grundsätze · 256 = Fifo/Lifo · 240 = Inventar/Ø'], explain: '§ 255 · § 256 · § 253 · § 252.' },
    sum: ['§ 252: allgemeine Bewertungsgrundsätze.', '§ 253: Zugangs- und Folgebewertung (höchstens AK, Abschreibungen, Niederstwertprinzip, Wertaufholung).', '§ 255: Anschaffungs- und Herstellungskosten.', '§ 256: Bewertungsvereinfachung (Fifo, Lifo).', '§ 240: Inventar, Festwert, Gruppenbewertung mit gewogenem Durchschnitt.']
  });

  K.add('k5-532a', '5.3.2 a', 'Handelsbilanz, Steuerbilanz und Maßgeblichkeit', {
    g: '5.3', topic: 'lg5-grunds', steps: [0], tasks: [], place: 'bank', covers: ['532-hbstb'],
    s: `
## hook | Einstieg
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380
Herr Weber von der Bank leiht Holzform Geld. Er will eine vorsichtige Bilanz, damit sein Kredit sicher ist. | say weber "Bitte vorsichtig rechnen!"
Das Finanzamt dagegen will, dass der Gewinn nicht zu klein gerechnet wird, denn davon hängen die Steuern ab. | prop d doc x=820 y=680 s=0.8 label="Finanzamt"
Braucht Holzform jetzt zwei verschiedene Bilanzen? | think lena "Zwei Bilanzen?"

## intro | Worum geht es?
| place board
Heute geht es um die Handelsbilanz, die Steuerbilanz und den Maßgeblichkeitsgrundsatz. | title "5.3.2 a" "Handelsbilanz und Steuerbilanz" "Maßgeblichkeitsgrundsatz"
Zwei Bilanzen mit verschiedenen Zielen. | clear; term "Handelsbilanz" "nach HGB · Ziel: Gläubigerschutz durch Vorsicht" at=L w=1150; ~term "Steuerbilanz" "nach dem Einkommensteuergesetz (§§ 5–7 EStG) · Grundlage der Steuer"

## explain | Einfach erklärt
| place board; pose teacher point
Die Handelsbilanz schützt die Gläubiger. Deshalb gilt Vorsicht: Vermögen eher zu niedrig, Schulden eher zu hoch. | table "|Handelsbilanz|Steuerbilanz" "Gesetz|HGB|EStG §§ 5–7" "Ziel|Gläubigerschutz, Vorsicht|richtige Besteuerung" at=T w=1150 id=th
So entstehen stille Reserven: Werte, die in Wirklichkeit höher sind, als die Bilanz zeigt. | note "Vorsicht → stille Reserven (Vermögen zu niedrig / Schulden zu hoch)" at=BL w=1150 id=n1 color=blue
Und der Maßgeblichkeitsgrundsatz sagt: Die Handelsbilanz ist, mit Ausnahmen, auch maßgeblich für die Steuerbilanz. | note "Maßgeblichkeit: Handelsbilanz → (mit Ausnahmen) Grundlage der Steuerbilanz" at=BL w=1150 id=n1 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz erklärt Lena: Wir machen zuerst die Handelsbilanz, nach den Regeln des HGB. | prop d1 doc x=700 y=650 s=0.8 label="Handelsbilanz"
Daraus wird die Steuerbilanz abgeleitet. Nur wo das Steuerrecht etwas anderes verlangt, gibt es Abweichungen. | ~prop d2 doc x=900 y=650 s=0.8 label="Steuerbilanz"; ~arrow d1 d2 "maßgeblich"
Lena hat ein Grundstück für 100.000 € gekauft. Heute wäre es 180.000 € wert. | say lena "Und die 80.000 €?"
In der Bilanz bleibt es bei 100.000 €. Die 80.000 € sind eine stille Reserve, sie stehen nicht in der Bilanz. | say schulz "Stille Reserve!"; mood lena surprised

## example | Beispiel mit echten Zahlen
| place board; calc "Grundstück: Anschaffungskosten 100.000 €" at=L w=1150 title="Stille Reserve"
Gekauft für 100.000 €. | hl calc
Heute ist es 180.000 € wert. In der Bilanz bleiben 100.000 €, höchstens die Anschaffungskosten. | calc+ "Marktwert heute: 180.000 € → Bilanz: 100.000 €"
180.000 € minus 100.000 € ergibt 80.000 € stille Reserve. | calc+ "!Stille Reserve: 180.000 € − 100.000 € = 80.000 €"

## steps | Schritt für Schritt
| place board; pose teacher point; list "Der Weg zur Steuerbilanz" at=L w=1150
Schritt eins: Handelsbilanz nach HGB aufstellen, vorsichtig bewerten. | list+ "Handelsbilanz nach HGB (Vorsicht)" style=num
Schritt zwei: Prüfen, ob das Steuerrecht anders bewertet. | list+ "Weicht das Steuerrecht ab (EStG §§ 5–7)?" style=num
Schritt drei: Sonst gilt der Wert der Handelsbilanz auch steuerlich. | list+ "Sonst: Wert der Handelsbilanz übernehmen (Maßgeblichkeit)" style=num

## booking | Buchungssätze und Konten
| place board
Für die stille Reserve buchst du nichts. Ein Wertzuwachs über die Anschaffungskosten wird nicht gebucht. | book 0500 an 5440 at=L w=560 id=w1 title="80.000 € Wertzuwachs?"; no w1
Erst wenn das Grundstück verkauft wird, ist der Gewinn realisiert und wird gebucht. | note "Gewinn erst beim Verkauf (Realisationsprinzip)" at=BL w=1150 color=green
Das Grundstück steht deshalb weiter mit 100.000 € auf dem Konto #0500. | tk t1 0500 at=R w=520; post t1 S "AK" 100.000
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: denken, die Steuerbilanz sei völlig unabhängig. Sie baut auf der Handelsbilanz auf. | note "Steuerbilanz baut auf der Handelsbilanz auf (Maßgeblichkeit)" at=L w=1150 id=n1 color=red
Fehler zwei: Wertsteigerungen über die Anschaffungskosten buchen. Das ist nicht erlaubt. | note "Über AK: nie zuschreiben, nie buchen" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Handelsbilanz nach HGB: Gläubigerschutz durch Vorsicht. | list+ "Handelsbilanz: HGB · Gläubigerschutz · Vorsicht"
Steuerbilanz nach dem Einkommensteuergesetz, Paragrafen 5 bis 7. | list+ "Steuerbilanz: EStG §§ 5–7"
Maßgeblichkeit: Die Handelsbilanz gilt, mit Ausnahmen, auch für die Steuerbilanz. | list+ "Maßgeblichkeitsgrundsatz"
Vorsicht erzeugt stille Reserven: Vermögen zu niedrig oder Schulden zu hoch. | list+ "Stille Reserven: Vermögen ↓ oder Schulden ↑"
?? q3
`,
    q: {
      q1: Q('Was besagt der Maßgeblichkeitsgrundsatz?', ['Die Handelsbilanz ist (mit Ausnahmen) maßgeblich für die Steuerbilanz.', 'Die Steuerbilanz ist maßgeblich für die Handelsbilanz.', 'Die Bank bestimmt die Bilanz.', 'Der höchste Wert ist maßgeblich.'], 0,
        'Die Handelsbilanz ist, mit Ausnahmen, auch für die Steuerbilanz maßgeblich.',
        ['', 'Genau umgekehrt.', 'Die Bank ist Gläubigerin, sie bestimmt nichts.', 'Das hat mit dem Höchstwertprinzip nichts zu tun.'],
        { twin: Q('Welches Ziel hat die Handelsbilanz vor allem?', ['Gläubigerschutz durch Vorsicht', 'möglichst hohen Gewinn zeigen', 'Werbung', 'Steuern sparen'], 0, 'Gläubigerschutz → Vorsicht → stille Reserven.') }),
      q2: Q('Grundstück: Anschaffungskosten 100.000 €, Marktwert 180.000 €. Wie hoch ist die stille Reserve?', ['80.000 €', '180.000 €', '100.000 €', '0 €'], 0,
        '180.000 minus 100.000 ergibt 80.000 € stille Reserve. In der Bilanz stehen weiter 100.000 €.',
        ['', '180.000 € ist der Marktwert, nicht die Reserve.', '100.000 € ist der Bilanzwert.', 'Die Reserve ist da – sie steht nur nicht in der Bilanz.'],
        { calc: ['180.000 € − 100.000 € = 80.000 €'], twin: Q('Maschine: Buchwert 30.000 €, tatsächlicher Wert 45.000 €. Stille Reserve?', ['15.000 €', '45.000 €', '30.000 €', '75.000 €'], 0, '45.000 − 30.000 = 15.000 €.', [], { calc: ['45.000 € − 30.000 € = 15.000 €'] }) }),
      q3: Q('Prüfungsfrage: Wie entstehen stille Reserven?', ['durch Unterbewertung von Vermögen oder Überbewertung von Schulden', 'durch Überbewertung von Vermögen', 'durch Bareinzahlungen', 'durch Gewinnausschüttung'], 0,
        'Stille Reserven entstehen durch Unterbewertung von Vermögen oder Überbewertung von Schulden. Sie stehen nicht in der Bilanz.',
        ['', 'Überbewertung von Vermögen wäre gegen die Vorsicht – und erzeugt keine Reserve.', 'Bareinzahlungen erhöhen das Eigenkapital offen.', 'Ausschüttung mindert das Eigenkapital.'],
        { kind: 'exam', twin: Q('Nach welchem Gesetz wird die Steuerbilanz aufgestellt?', ['EStG §§ 5–7', 'GmbHG § 42a', 'AktG § 150', 'HGB § 266'], 0, 'Steuerbilanz: Einkommensteuergesetz §§ 5–7.') })
    },
    cq: [
      Q('Wen schützt die Handelsbilanz vor allem?', ['die Gläubiger', 'das Finanzamt', 'die Kunden', 'die Konkurrenz'], 0, 'Gläubigerschutz durch Vorsicht.'),
      Q('Stehen stille Reserven in der Bilanz?', ['Nein, sie sind „still“ – nicht sichtbar.', 'Ja, als eigener Posten.', 'Ja, im Anhang als Betrag.', 'Nur in der Steuerbilanz.'], 0, 'Stille Reserven sieht man nicht in der Bilanz.'),
      Q('Darf ein Grundstück über seine Anschaffungskosten hinaus bewertet werden?', ['Nein, höchstens mit den Anschaffungskosten.', 'Ja, mit dem Marktwert.', 'Ja, wenn die Bank zustimmt.', 'Nur in der Steuerbilanz.'], 0, 'Anschaffungswertprinzip: höchstens AK.')
    ],
    practice: { id: 'k5p-532a', title: 'Handelsbilanz und Steuerbilanz', source: 'Aufgabe wie in der Prüfung (Theorie, Skript S. 17)', level: 1,
      text: 'Ein Lagergrundstück wurde für 250.000 € gekauft. Der Marktwert am 31.12. beträgt 310.000 €.',
      parts: [num('Mit welchem Wert steht das Grundstück in der Handelsbilanz?', 250000), num('Wie hoch ist die stille Reserve?', 60000), ch('Welcher Grundsatz sorgt dafür, dass die Handelsbilanz auch für die Steuerbilanz gilt?', ['Maßgeblichkeitsgrundsatz', 'Imparitätsprinzip', 'Stetigkeit', 'Bilanzidentität'], 0, { why: 'Handelsbilanz maßgeblich für die Steuerbilanz.' })],
      hints: ['Höchstens Anschaffungskosten.', 'Stille Reserve = Marktwert − Bilanzwert.'], explain: 'Ansatz 250.000 € (höchstens AK), stille Reserve 60.000 €, Maßgeblichkeitsgrundsatz.' },
    sum: ['Handelsbilanz (HGB): Gläubigerschutz durch Vorsicht.', 'Steuerbilanz: Einkommensteuergesetz §§ 5–7.', 'Maßgeblichkeitsgrundsatz: Handelsbilanz gilt (mit Ausnahmen) auch für die Steuerbilanz.', 'Vorsicht erzeugt stille Reserven – Vermögen zu niedrig oder Schulden zu hoch, nicht in der Bilanz sichtbar.', 'Wertsteigerungen über die AK werden nicht gebucht.']
  });

  K.add('k5-532b', '5.3.2 b', 'Die allgemeinen Bewertungsgrundsätze (§ 252)', {
    g: '5.3', topic: 'lg5-grunds', steps: [1], tasks: [], place: 'office', covers: ['532-allg'],
    s: `
## hook | Einstieg
| place office; actor aydin aydin x=1220 face=l; actor schulz schulz x=360
Februar. Der Jahresabschluss ist fast fertig. Da ruft ein Kunde an. | prop ph phone x=780 y=680 s=0.8
Er ist pleite, und zwar schon seit Dezember. Holzform hat erst jetzt davon erfahren. | mood schulz surprised; say schulz "Seit Dezember pleite?"
Muss das noch in den alten Abschluss? Dr. Aydin sagt: Ja. Warum, erklären die Bewertungsgrundsätze. | say aydin "Stichtagsprinzip!"

## intro | Worum geht es?
| place board
Paragraf 252 nennt die allgemeinen Bewertungsgrundsätze. Sie gelten für jede Bewertung. | title "5.3.2 b" "Allgemeine Bewertungsgrundsätze" "§ 252 HGB"
Sieben Grundsätze, jeder mit einer einfachen Idee. | clear; flow f0 "Bilanz­identität" "Going Concern" "Einzel­bewertung" "Stichtag" "Vorsicht" "Perioden­abgrenzung" "Stetigkeit" at=T w=1150

## explain | Einfach erklärt
| place board; pose teacher point; table "Grundsatz|bedeutet einfach" at=T w=1150 id=tg
Bilanzidentität: Die Eröffnungsbilanz ist gleich der Schlussbilanz des Vorjahres. Going Concern: Wir gehen davon aus, dass das Unternehmen weiterläuft. | row+ "Bilanzidentität|Eröffnungsbilanz = Schlussbilanz Vorjahr" id=tg; row+ "Going Concern|Unternehmen läuft weiter (Fortführung)" id=tg
Einzelbewertung: Jeder Gegenstand wird für sich bewertet. Stichtagsprinzip: Es zählen die Verhältnisse am 31. Dezember, auch wenn man sie erst später erfährt. | row+ "Einzelbewertung|jeder Gegenstand für sich" id=tg; row+ "Stichtagsprinzip|Verhältnisse am 31.12. (wertaufhellend)" id=tg
Vorsicht: Risiken und Verluste berücksichtigen. Periodenabgrenzung: Erfolg ins richtige Jahr. Stetigkeit: Bewertungsmethoden beibehalten. | row+ "Vorsicht|Risiken berücksichtigen" id=tg; row+ "Periodenabgrenzung|Erfolg ins richtige Jahr" id=tg; row+ "Stetigkeit|Methoden beibehalten" id=tg
?? q1

## story | Die Geschichte
| place office; actor aydin aydin x=1220 face=l; actor schulz schulz x=360
Der Kunde war am 31. Dezember schon zahlungsunfähig. Holzform hat es nur später erfahren. | prop c calendar x=760 y=640 s=0.7 month=DEZ day=31
Diese Nachricht hellt die Lage am Stichtag auf. Man nennt das eine wertaufhellende Tatsache. | say aydin "Wertaufhellend!"
Weil der Abschluss noch nicht fertig ist, muss Frau Schulz das berücksichtigen. | pose schulz point
Und noch etwas: Letztes Jahr hat Holzform die Vorräte mit dem Durchschnitt bewertet. Dann bleibt es auch dieses Jahr dabei. Das ist Stetigkeit. | say schulz "Methode bleibt gleich."; mood schulz happy

## example | Beispiel mit echten Zahlen
| place board; table "Beispiel|Grundsatz" at=T w=1150 id=te
Schlussbilanz 31. Dezember: Bank 12.000 €. Eröffnungsbilanz 1. Januar: Bank 12.000 €. | row+ "SB 31.12. Bank 12.000 € = EB 1.1. Bank 12.000 €|Bilanzidentität" id=te
Holzform hat eine Maschine mit Gewinn und eine mit Verlust. Beide werden einzeln bewertet und nicht verrechnet. | row+ "Maschine A +5.000 €, Maschine B −3.000 € → nicht verrechnen|Einzelbewertung" id=te
Der Kunde war am 31. Dezember schon pleite, Holzform erfährt es im Februar. | row+ "Pleite am 31.12., bekannt im Februar|Stichtagsprinzip (wertaufhellend)" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So wendest du die Grundsätze an" at=L w=1150
Schritt eins: Startwerte aus der Schlussbilanz des Vorjahres übernehmen. | list+ "Startwerte = Schlussbilanz Vorjahr" style=num
Schritt zwei: Jeden Gegenstand einzeln bewerten, mit den Verhältnissen am 31. Dezember. | list+ "einzeln bewerten, Stand 31.12." style=num
Schritt drei: Vorsichtig sein und Erfolge dem richtigen Jahr zuordnen. | list+ "vorsichtig · periodengerecht" style=num
Schritt vier: Dieselben Methoden wie im Vorjahr verwenden. | list+ "Methoden beibehalten (Stetigkeit)" style=num

## booking | Buchungssätze und Konten
| place board
Die pleite Kundenforderung wird jetzt im alten Jahr bewertet. Das zeigt das Video zu den Forderungen genauer. | note "Wertaufhellend → im alten Jahr berücksichtigen (siehe 5.3.5)" at=L w=560 color=blue
Ist der Ausfall sicher, wird die Forderung abgeschrieben: #6951 netto und #4800 Umsatzsteuer an Forderungen. | book 6951 4800 an 2470 at=BL w=1150 title="Ausfall (5.3.5)"
Die Bilanzidentität siehst du an den Konten: Der Schlussbestand von #2800 ist der Anfangsbestand im neuen Jahr. | tk t1 2800 at=R w=520 name="Bank (neues Jahr)"; post t1 S "AB 1.1." 12.000
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: Gewinne und Verluste verschiedener Gegenstände verrechnen. Das verbietet die Einzelbewertung. | note "Einzelbewertung: nicht verrechnen!" at=L w=1150 id=n1 color=red
Fehler zwei: Wertaufhellende Nachrichten nach dem 31. Dezember ignorieren. Was am Stichtag schon so war, gehört hinein. | note "Wertaufhellend: Zustand am 31.12., später bekannt → berücksichtigen" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Bilanzidentität und Going Concern. | list+ "Bilanzidentität · Going Concern"
Einzelbewertung und Stichtagsprinzip mit wertaufhellenden Tatsachen. | list+ "Einzelbewertung · Stichtagsprinzip (wertaufhellend)"
Vorsicht, Periodenabgrenzung und Stetigkeit. | list+ "Vorsicht · Periodenabgrenzung · Stetigkeit"
?? q3
`,
    q: {
      q1: Q('Was bedeutet Bilanzidentität?', ['Die Eröffnungsbilanz entspricht der Schlussbilanz des Vorjahres.', 'Handelsbilanz und Steuerbilanz sind gleich.', 'Aktiva und Passiva sind gleich groß.', 'Jedes Jahr gleiche Methoden.'], 0,
        'Bilanzidentität: Die Eröffnungsbilanz eines Jahres ist identisch mit der Schlussbilanz des Vorjahres.',
        ['', 'Das ist die Maßgeblichkeit.', 'Das gilt für jede Bilanz, ist aber nicht Bilanzidentität.', 'Das ist Stetigkeit.'],
        { twin: Q('Was bedeutet „Going Concern“?', ['Man geht von der Fortführung des Unternehmens aus.', 'Das Unternehmen wird aufgelöst.', 'Man bewertet zum Verkaufswert.', 'Man geht vorsichtig vor.'], 0, 'Unternehmensfortführung.') }),
      q2: Q('Maschine A ist 5.000 € mehr wert als ihr Buchwert, Maschine B 3.000 € weniger. Was gilt?', ['B wird abgewertet, A bleibt beim Buchwert – nicht verrechnen.', 'Saldo +2.000 € buchen.', 'Nichts tun, es gleicht sich aus.', 'A aufwerten, B abwerten.'], 0,
        'Einzelbewertung: Jede Maschine für sich. B verliert Wert, also abwerten. Der Mehrwert von A wird nicht gebucht, er ist nicht realisiert.',
        ['', 'Verrechnen ist durch die Einzelbewertung verboten.', 'Es gleicht sich NICHT aus – jeder Gegenstand für sich.', 'Über den Buchwert wird nicht aufgewertet.'],
        { twin: Q('Welcher Grundsatz verbietet das Verrechnen von Gewinnen und Verlusten verschiedener Gegenstände?', ['Einzelbewertung', 'Stetigkeit', 'Bilanzidentität', 'Going Concern'], 0, 'Einzelbewertung: jeder Gegenstand für sich.') }),
      q3: Q('Prüfungsfrage: Ein Kunde war am 31.12. schon zahlungsunfähig, Holzform erfährt es im Februar vor der Aufstellung. Welcher Grundsatz?', ['Stichtagsprinzip – wertaufhellende Tatsache, berücksichtigen', 'Periodenabgrenzung – ins neue Jahr', 'Stetigkeit – nicht berücksichtigen', 'Going Concern – ignorieren'], 0,
        'Die Lage am 31. Dezember wird nur später bekannt. Das ist eine wertaufhellende Tatsache und wird im alten Abschluss berücksichtigt.',
        ['', 'Der Ausfall betrifft den Stand am 31.12., nicht das neue Jahr.', 'Stetigkeit betrifft Methoden, nicht Ereignisse.', 'Going Concern betrifft das eigene Unternehmen.'],
        { kind: 'exam', twin: Q('Welcher Grundsatz verlangt, Bewertungsmethoden beizubehalten?', ['Stetigkeit', 'Vorsicht', 'Einzelbewertung', 'Bilanzidentität'], 0, 'Stetigkeit.') })
    },
    cq: [
      Q('Welcher Grundsatz verlangt, Erfolge dem richtigen Jahr zuzuordnen?', ['Periodenabgrenzung', 'Stetigkeit', 'Einzelbewertung', 'Going Concern'], 0, 'Periodenabgrenzung – das hast du in 5.2.2 geübt.'),
      Q('Was ist eine wertaufhellende Tatsache?', ['Eine später bekannte Information über die Lage am Stichtag.', 'Ein Ereignis im neuen Jahr.', 'Eine Wertsteigerung.', 'Eine Steuerprüfung.'], 0, 'Sie „hellt“ den Zustand am 31.12. auf.'),
      Q('Welcher Grundsatz verlangt, Risiken zu berücksichtigen?', ['Vorsicht', 'Bilanzidentität', 'Stetigkeit', 'Going Concern'], 0, 'Vorsichtsprinzip.'),
      Q('Wie viele allgemeine Grundsätze lernst du aus § 252?', ['sieben', 'drei', 'zwei', 'zehn'], 0, 'Bilanzidentität, Going Concern, Einzelbewertung, Stichtag, Vorsicht, Periodenabgrenzung, Stetigkeit.')
    ],
    practice: { id: 'k5p-532b', title: 'Grundsätze erkennen', source: 'Aufgabe wie in der Prüfung (Theorie, Skript S. 17)', level: 1,
      text: 'Welcher allgemeine Bewertungsgrundsatz (§ 252 HGB) ist gemeint?',
      parts: [ch('„Die Eröffnungsbilanz 2025 übernimmt die Werte der Schlussbilanz 2024.“', ['Bilanzidentität', 'Stetigkeit', 'Vorsicht', 'Einzelbewertung'], 0),
        ch('„Wir bewerten die Vorräte wie im Vorjahr mit dem Durchschnitt.“', ['Bilanzidentität', 'Stetigkeit', 'Vorsicht', 'Einzelbewertung'], 1),
        ch('„Die Verluste aus Maschine B werden nicht mit dem Mehrwert von Maschine A verrechnet.“', ['Bilanzidentität', 'Stetigkeit', 'Vorsicht', 'Einzelbewertung'], 3),
        ch('„Ein Prozessrisiko wird berücksichtigt, obwohl das Urteil noch aussteht.“', ['Bilanzidentität', 'Stetigkeit', 'Vorsicht', 'Einzelbewertung'], 2)],
      hints: ['Gleiche Werte → Identität · gleiche Methode → Stetigkeit · einzeln → Einzelbewertung · Risiko → Vorsicht'], explain: 'Bilanzidentität · Stetigkeit · Einzelbewertung · Vorsicht.' },
    sum: ['Bilanzidentität: Eröffnungsbilanz = Schlussbilanz des Vorjahres.', 'Going Concern: Fortführung des Unternehmens.', 'Einzelbewertung: jeder Gegenstand für sich, nicht verrechnen.', 'Stichtagsprinzip: Verhältnisse am 31.12., auch wertaufhellende Tatsachen.', 'Vorsicht · Periodenabgrenzung · Stetigkeit.']
  });

  K.add('k5-532c', '5.3.2 c', 'Besondere Prinzipien: Realisation, NWP, HWP, Imparität', {
    g: '5.3', topic: 'lg5-grunds', steps: [2], tasks: [], place: 'bank', covers: ['532-bes'],
    s: `
## hook | Einstieg
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380; prop sh shares x=820 y=700 label="Aktien"
Holzform besitzt Aktien. Gekauft für 10.000 €. | say weber "Kurs heute: 13.000 €!"
Lena jubelt: 3.000 € Gewinn! Doch Herr Weber sagt: Dieser Gewinn darf nicht in die Bilanz. | mood lena happy; ~say lena "Gewinn!"
Wäre der Kurs gefallen, müsste der Verlust aber hinein. Ist das nicht unfair? | mood lena surprised; think lena "Ungleich?!"

## intro | Worum geht es?
| place board
Heute geht es um die besonderen Bewertungsprinzipien. Dein Lehrer hat dazu notiert: sehr wichtig für GLN und Prüfung! | title "5.3.2 c" "Besondere Bewertungsprinzipien" "Handnotiz: „sehr wichtig für GLN und Prüfung!!“"
Fünf Prinzipien, alle folgen aus der Vorsicht. | clear; flow f0 "Anschaffungs­wert" "Realisation" "Niederstwert" "Höchstwert" "Imparität" at=T w=1150

## explain | Einfach erklärt
| place board; pose teacher point; table "Prinzip|Regel" at=T w=1150 id=tp
Anschaffungswertprinzip: Vermögen höchstens mit den Anschaffungskosten. Realisationsprinzip: Gewinne erst ausweisen, wenn sie realisiert sind, also nach dem Verkauf. | row+ "Anschaffungswert|höchstens Anschaffungskosten" id=tp; row+ "Realisation|Gewinne erst nach Verkauf" id=tp
Niederstwertprinzip: Bei Vermögen von zwei Werten den niedrigeren. Höchstwertprinzip: Bei Schulden von zwei Werten den höheren. | row+ "Niederstwert (NWP)|Vermögen: der niedrigere Wert" id=tp; row+ "Höchstwert (HWP)|Schulden: der höhere Wert" id=tp
Imparitätsprinzip: Nicht realisierte Verluste müssen ausgewiesen werden, nicht realisierte Gewinne dürfen nicht ausgewiesen werden. Imparität heißt Ungleichbehandlung. | row+ "!Imparität|Verluste MÜSSEN, Gewinne DÜRFEN NICHT (nicht realisiert)" id=tp
?? q1

## story | Die Geschichte
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380
Jahr eins: Der Kurs der Aktien steigt auf 13.000 €. Noch nicht verkauft, also nicht realisiert. Bilanzwert: 10.000 €. | prop sh shares x=820 y=700 label="13.000 €"; say weber "Bleibt bei 10.000 €."
Jahr zwei: Der Kurs fällt auf 8.000 €. Auch nicht realisiert. Aber jetzt muss Holzform abwerten. | prop sh shares x=820 y=700 label="8.000 €"; mood lena worried
Lena versteht: Verluste kommen sofort in die Bilanz, Gewinne erst, wenn sie wirklich da sind. | think lena "Vorsicht schützt die Gläubiger."
Genau das ist die Ungleichbehandlung, das Imparitätsprinzip. | say weber "Imparität!"; mood lena happy

## example | Beispiel mit echten Zahlen
| place board; table "Situation|Wert|Ansatz|Prinzip" at=T w=1150 id=te
Aktien gekauft für 10.000 €, Kurs am 31. Dezember 13.000 €: Ansatz 10.000 €. | row+ "Kurs gestiegen|13.000 €|10.000 €|Anschaffungswert, Realisation" id=te
Kurs am 31. Dezember 8.000 €: Ansatz 8.000 €. | row+ "Kurs gefallen|8.000 €|8.000 €|Niederstwert, Imparität" id=te
Eine Schuld von 5.000 € steigt durch den Wechselkurs auf 5.400 €: Ansatz 5.400 €. | row+ "Schuld gestiegen|5.400 €|5.400 €|Höchstwert" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So entscheidest du" at=L w=1150
Schritt eins: Geht es um Vermögen oder um eine Schuld? | list+ "Vermögen oder Schuld?" style=num
Schritt zwei: Vermögen: der niedrigere von Anschaffungskosten und Tageswert. | list+ "Vermögen → niedrigerer Wert (NWP), höchstens AK" style=num
Schritt drei: Schuld: der höhere von Zugangswert und Tageswert. | list+ "Schuld → höherer Wert (HWP)" style=num
Schritt vier: Begründen: Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen nicht ausgewiesen werden. | list+ "Begründung: Imparitätsprinzip" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 1500 at=L w=520 name="Wertpapiere des AV"
Kursgewinn über die Anschaffungskosten: keine Buchung. | post t1 S "AK" 10.000; note "Kurs 13.000 € → keine Buchung" at=R w=560 id=n1 color=green
Kursverlust auf 8.000 €: Die Aktien werden abgeschrieben, #7400 an #1500, 2.000 €. | book 7400=2.000 an 1500=2.000 at=BL w=1150 title="Abschreibung auf Finanzanlagen"; post t1 H "7400" 2.000 mark=new
Bei einer Schuld, die steigt, wird der Verlust ebenfalls sofort gebucht. Das zeigt dir das Video zur Fremdwährung. | note "Schuld steigt → Verlust buchen (siehe 5.4)" at=R w=560 id=n1 color=blue
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: das Niederstwertprinzip auf Schulden anwenden. Für Schulden gilt das Höchstwertprinzip. | note "Vermögen → NWP · Schulden → HWP" at=L w=1150 id=n1 color=red
Fehler zwei: Imparitäts- und Realisationsprinzip verwechseln. Realisation sagt: Gewinne erst beim Verkauf. Imparität sagt: Verluste und Gewinne werden ungleich behandelt. | note "Realisation: Gewinn erst bei Verkauf · Imparität: Verluste ja, Gewinne nein" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Anschaffungswertprinzip: höchstens Anschaffungskosten. Realisationsprinzip: Gewinne erst nach dem Verkauf. | list+ "Anschaffungswert · Realisation"
Niederstwertprinzip für Vermögen, Höchstwertprinzip für Schulden. | list+ "NWP (Vermögen) · HWP (Schulden)"
Imparitätsprinzip: Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen nicht ausgewiesen werden. | list+ "Imparität: Verluste müssen, Gewinne dürfen nicht" style=warn
?? q3
`,
    q: {
      q1: Q('Was besagt das Imparitätsprinzip?', ['Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen nicht ausgewiesen werden.', 'Gewinne und Verluste werden gleich behandelt.', 'Nicht realisierte Gewinne müssen ausgewiesen werden.', 'Schulden werden mit dem niedrigeren Wert angesetzt.'], 0,
        'Imparität heißt Ungleichbehandlung: Nicht realisierte Verluste müssen ausgewiesen werden, nicht realisierte Gewinne dürfen nicht ausgewiesen werden.',
        ['', 'Genau das Gegenteil – „imparitätisch“ heißt ungleich.', 'Nicht realisierte Gewinne dürfen NICHT ausgewiesen werden.', 'Für Schulden gilt der höhere Wert (HWP).'],
        { twin: Q('Was besagt das Realisationsprinzip?', ['Gewinne dürfen erst ausgewiesen werden, wenn sie durch Verkauf realisiert sind.', 'Verluste dürfen nie ausgewiesen werden.', 'Schulden höher ansetzen.', 'Vermögen zum Marktwert ansetzen.'], 0, 'Gewinn erst beim Umsatz (Verkauf).') }),
      q2: Q('Aktien: Anschaffungskosten 10.000 €, Kurs am 31.12. 8.000 €. Buchung?', ['7400 an 1500 2.000 €', '1500 an 5440 2.000 €', 'keine Buchung', '7400 an 1500 8.000 €'], 0,
        'Der Kurs ist gefallen: Nicht realisierter Verlust, also abschreiben. #7400 Abschreibungen auf Finanzanlagen an #1500, 2.000 €.',
        ['', 'Zuschreibung wäre bei einem gestiegenen Wert (höchstens bis AK).', 'Verluste MÜSSEN ausgewiesen werden.', 'Nur die Differenz von 2.000 € wird gebucht.'],
        { calc: ['10.000 € − 8.000 € = 2.000 € Abschreibung'], twin: Q('Aktien: AK 10.000 €, Kurs am 31.12. 13.000 €. Buchung?', ['keine Buchung', '1500 an 5440 3.000 €', '1500 an 5430 3.000 €', '7400 an 1500 3.000 €'], 0, 'Nicht realisierte Gewinne dürfen nicht ausgewiesen werden.') }),
      q3: Q('Prüfungsfrage: Welches Prinzip gilt für Schulden?', ['Höchstwertprinzip', 'Niederstwertprinzip', 'Realisationsprinzip', 'Stetigkeit'], 0,
        'Für Schulden gilt das Höchstwertprinzip: Von zwei möglichen Werten wird der höhere angesetzt.',
        ['', 'Das NWP gilt für Vermögen.', 'Das Realisationsprinzip betrifft Gewinne.', 'Stetigkeit betrifft Methoden.'],
        { kind: 'exam', twin: Q('Eine Schuld steht mit 5.000 € in den Büchern, am Stichtag wäre sie 5.400 € wert. Ansatz nach HWP?', ['5.400 €', '5.000 €', '5.200 €', '400 €'], 0, 'Der höhere Wert: 5.400 €.') })
    },
    cq: [
      Q('Welches Prinzip gilt für Vermögen?', ['Niederstwertprinzip', 'Höchstwertprinzip', 'Imparitätsprinzip nur für Gewinne', 'keines'], 0, 'Vermögen → NWP.'),
      Q('Was heißt „imparitätisch“?', ['ungleich', 'gleich', 'sicher', 'vorläufig'], 0, 'Imparität = Ungleichbehandlung von Verlusten und Gewinnen.'),
      Q('Wann ist ein Gewinn „realisiert“?', ['wenn verkauft wurde', 'wenn der Kurs steigt', 'am 31.12.', 'wenn die Bank es sagt'], 0, 'Realisiert = durch Verkauf (Umsatz) entstanden.'),
      Q('Warum gibt es diese Prinzipien?', ['Gläubigerschutz durch Vorsicht', 'um Steuern zu sparen', 'um Gewinne zu zeigen', 'damit die Bilanz größer wird'], 0, 'Alle folgen aus dem Vorsichtsprinzip.')
    ],
    practice: { id: 'k5p-532c', title: 'Prinzipien anwenden', source: 'Aufgabe wie in der Prüfung (Skript S. 17, Handnotiz „sehr wichtig“)', level: 2,
      text: 'a) Aktien des Anlagevermögens: Anschaffungskosten 20.000 €, Kurswert am 31.12. 23.000 €. b) Eine langfristige Verbindlichkeit wurde mit 8.000 € erfasst; am 31.12. beträgt ihr Wert 8.600 €.',
      parts: [num('a) Wertansatz der Aktien', 20000), ch('a) Begründung', ['Nicht realisierte Gewinne dürfen nicht ausgewiesen werden (Imparitäts-/Realisationsprinzip).', 'Niederstwertprinzip: der höhere Wert', 'Höchstwertprinzip', 'Stetigkeit'], 0),
        num('b) Wertansatz der Verbindlichkeit', 8600), ch('b) Prinzip', ['Höchstwertprinzip', 'Niederstwertprinzip', 'Realisationsprinzip', 'Bilanzidentität'], 0, { why: 'Schulden: von zwei Werten der höhere.' })],
      hints: ['Vermögen: höchstens AK, niedrigerer Wert · Schulden: höherer Wert'], explain: 'a) 20.000 € (nicht realisierter Gewinn darf nicht gezeigt werden) · b) 8.600 € (Höchstwertprinzip).' },
    sum: ['Anschaffungswertprinzip: Vermögen höchstens mit den Anschaffungskosten.', 'Realisationsprinzip: Gewinne erst ausweisen, wenn sie durch Verkauf realisiert sind.', 'Niederstwertprinzip (Vermögen): der niedrigere Wert · Höchstwertprinzip (Schulden): der höhere Wert.', 'Imparitätsprinzip: Nicht realisierte Verluste MÜSSEN, nicht realisierte Gewinne DÜRFEN NICHT ausgewiesen werden.', 'Handnotiz deines Lehrers: sehr wichtig für GLN und Prüfung!']
  });

  /* ====================================================================================================================
   * 5.3.3 ANLAGEVERMÖGEN
   * ==================================================================================================================== */
  K.add('k5-533a', '5.3.3 a', 'Anschaffungskosten (§ 255) – in jeder Prüfung', {
    g: '5.3', topic: 'lg5-av', steps: [0], tasks: ['o-24-2', 'o-25-2', 'o-25-23', 'o-23-2'], place: 'factory', covers: ['533-ak'],
    s: `
## hook | Einstieg
| place factory; actor lena lena x=330; actor max max x=1250 face=l label="Max · Maschinenverkäufer"
Holzform kauft eine neue Druckmaschine für Möbelfronten. Max liefert sie und baut sie auf. | prop m machine x=800 label="Druckmaschine"; pose max present
Auf der Rechnung stehen die Maschine, die Montage und die Umsatzsteuer. Lena zahlt mit Skonto. Später gibt es noch eine Gutschrift wegen eines Mangels. | inv i1 "Schwabel GmbH" "Rechnung Druckmaschine" "Digitaldruckmaschine|95.399" "Montage|1.500" "USt 19 %|18.410,81" total=115.309,81 at=TR w=520
Mit welchem Wert kommt die Maschine in die Bilanz? Diese Frage kam in den Prüfungen 2023, 2024 und 2025! | think lena "Was sind die Anschaffungskosten?"

## intro | Worum geht es?
| place board
Heute geht es um die Anschaffungskosten nach Paragraf 255. Mit ihnen wird jede Anlage zuerst bewertet. | title "5.3.3 a" "Anschaffungskosten" "§ 255 HGB · Prüfungen 2023, 2024, 2025"
Die Formel ist einfach. | clear; calc "Anschaffungspreis (netto)" "+ Anschaffungsnebenkosten" "− Anschaffungspreisminderungen" "!= Anschaffungskosten" at=L w=1150 title="Formel"

## explain | Einfach erklärt
| place board; pose teacher point
Nebenkosten sind alles, was nötig ist, damit die Anlage betriebsbereit ist: Transport, Montage, Aufbau. Beim Grundstück: Notar, Grundbuch und Grunderwerbsteuer. | table "kommt dazu (+)|wird abgezogen (−)|gehört nicht dazu" "Montage, Transport, Aufbau|Rabatt|Vorsteuer" "Notar, Grundbuch, Grunderwerbsteuer|Skonto (netto)|laufende Kosten, z. B. Grundsteuer" "|Gutschrift wegen Mangel (netto)|" at=T w=1150 id=ta
Abgezogen werden Rabatt, Skonto und Gutschriften, immer netto. | hlrow ta 2
Nicht dazu gehört die Vorsteuer, die holt man vom Finanzamt zurück. Und laufende Kosten wie die jährliche Grundsteuer sind Aufwand. | note "Vorsteuer und laufende Kosten: nie in die Anschaffungskosten!" at=370,520 w=1150 color=red
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz bucht die Rechnung: Maschine und Montage zusammen 96.899 € auf das Anlagekonto. | book 0700=96.899 2600=18.410,81 an 44001=115.309,81 at=TR w=560 title="Eingangsrechnung"
Lena zahlt innerhalb der Skontofrist, 2 Prozent weniger. Das Skonto mindert die Anschaffungskosten. | say lena "2 % Skonto!"; ~money lena schulz "113.003,61 €"
Ein paar Wochen später: ein Mangel. Der Hersteller gibt 2.200 € netto zurück. Auch das mindert die Anschaffungskosten. | say schulz "Gutschrift: −2.200 €"
Am Ende steht die Maschine mit 92.761,02 € in den Büchern. | mood schulz happy

## example | Beispiel mit echten Zahlen
| place board; calc "Druckmaschine 95.399,00 €" at=L w=1150 title="Prüfung 2024, Aufgabe 2"
Kaufpreis 95.399 € plus Montage 1.500 € ergibt 96.899 €. | calc+ "+ Montage 1.500,00 € = 96.899,00 €"
Minus Skonto netto 1.937,98 €. | calc+ "− Skonto netto 1.937,98 €"
Minus Gutschrift wegen Mangel 2.200 €. Anschaffungskosten: 92.761,02 €. | calc+ "− Gutschrift netto 2.200,00 €"; calc+ "!= Anschaffungskosten 92.761,02 €"

## steps | Schritt für Schritt
| place board; pose teacher point; list "So rechnest du" at=L w=1150
Schritt eins: Nettopreis der Anlage nehmen. | list+ "Nettopreis" style=num
Schritt zwei: Alle Nebenkosten bis zur Betriebsbereitschaft dazu, netto. | list+ "+ Nebenkosten (netto)" style=num
Schritt drei: Rabatt, Skonto und Gutschriften abziehen, netto. Skonto rechnest du so: Skonto brutto geteilt durch 1,19. | list+ "− Minderungen (netto) · Skonto netto = Skonto brutto ÷ 1,19" style=num
Schritt vier: Vorsteuer und laufende Kosten weglassen. | list+ "Vorsteuer und laufende Kosten weglassen" style=num

## booking | Buchungssätze und Konten
| place board
Eingangsrechnung: #0700 96.899 € und #2600 18.410,81 € an Kreditor #44001. | book 0700=96.899 2600=18.410,81 an 44001=115.309,81 at=L w=1150 id=b1 title="15.06. Rechnung"
Zahlung mit Skonto: #44001 an #0700 1.937,98 €, an #2600 368,22 € und an #2800 113.003,61 €. | book 44001=115.309,81 an 0700=1.937,98 2600=368,22 2800=113.003,61 at=BL w=1150 id=b2 title="20.06. Zahlung mit 2 % Skonto"
Das Skonto steht im Haben des Anlagekontos, weil es die Anschaffungskosten mindert. | note "Skonto → Haben des Anlagekontos (mindert AK)" at=L w=1150 id=b1 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: die Vorsteuer zu den Anschaffungskosten zählen. Fehler zwei: das Skonto brutto abziehen statt netto. | note "AK immer netto: ohne Vorsteuer, Skonto netto" at=L w=1150 id=n1 color=red
Fehler drei: die jährliche Grundsteuer zu den Anschaffungskosten des Grundstücks zählen. Sie ist laufender Aufwand, #7020. | note "Grundsteuer = 7020 Aufwand, keine AK" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Anschaffungskosten: Preis plus Nebenkosten minus Minderungen, alles netto. | list+ "AK = Preis + Nebenkosten − Minderungen (netto)"
Nebenkosten: Transport, Montage, Aufbau. Beim Grundstück: Notar, Grundbuch, Grunderwerbsteuer. | list+ "Nebenkosten: Transport, Montage · Notar, Grundbuch, GrESt"
Minderungen: Rabatt, Skonto netto, Gutschriften netto. Nicht dazu: Vorsteuer und laufende Kosten. | list+ "Minderungen netto · ohne Vorsteuer, ohne laufende Kosten"
?? q3
`,
    q: {
      q1: Q('Was gehört NICHT zu den Anschaffungskosten einer Maschine?', ['die Vorsteuer', 'die Montage', 'der Transport', 'der Aufbau'], 0,
        'Die Vorsteuer holt sich das Unternehmen vom Finanzamt zurück. Sie ist kein Teil der Anschaffungskosten.',
        ['', 'Montage macht die Maschine betriebsbereit – sie gehört dazu.', 'Transport ist eine Anschaffungsnebenkosten.', 'Aufbau gehört dazu.'],
        { twin: Q('Was gehört zu den Anschaffungskosten eines Grundstücks?', ['Grunderwerbsteuer', 'jährliche Grundsteuer', 'Vorsteuer auf die Notarrechnung', 'Zinsen für den Kredit'], 0, 'Grunderwerbsteuer ist Nebenkosten. Grundsteuer ist laufender Aufwand, Vorsteuer wird erstattet.') }),
      q2: Q('Prüfung 2025: Grundstück 2.700.000 €, Notar 27.000 € netto, Grundbuch 13.500 €, Grunderwerbsteuer 175.500 €, jährliche Grundsteuer. Anschaffungskosten?', ['2.916.000 €', '2.921.130 €', '2.700.000 €', '2.875.500 €'], 0,
        'Kaufpreis plus Notar netto, Grundbuch und Grunderwerbsteuer: 2.916.000 €. Ohne Vorsteuer und ohne die laufende Grundsteuer.',
        ['', 'Da ist die Vorsteuer des Notars (5.130 €) mitgerechnet – die gehört nicht dazu.', 'Die Nebenkosten fehlen.', 'Notar und Grundbuch fehlen.'],
        { calc: ['2.700.000 € + 27.000 € + 13.500 € + 175.500 € = 2.916.000 €', 'ohne Vorsteuer 5.130 € · ohne Grundsteuer'],
          twin: Q('Maschine 50.000 € netto, Transport 800 € netto, 3 % Rabatt auf den Maschinenpreis. AK?', ['49.300 €', '50.800 €', '48.500 €', '58.652 €'], 0, '50.000 − 1.500 Rabatt + 800 Transport = 49.300 €.', [], { calc: ['50.000 € × 3 % = 1.500 € Rabatt', '50.000 € − 1.500 € + 800 € = 49.300 €'] }) }),
      q3: Q('Prüfung 2025, 2.3: Lastschrift für die Verpackungsmaschine abzüglich 2 % Skonto: 104.374,90 €. Wie hoch ist das Skonto netto (mindert die AK)?', ['1.790,00 €', '2.130,10 €', '2.087,50 €', '340,10 €'], 0,
        'Rechnungsbetrag: 104.374,90 geteilt durch 0,98 gleich 106.505 €. Skonto brutto: 2.130,10 €. Netto, also geteilt durch 1,19: 1.790 €.',
        ['', '2.130,10 € ist das Skonto brutto – die AK mindert nur der Nettobetrag.', 'Das sind 2 % vom Überweisungsbetrag – das Skonto bezieht sich auf den Rechnungsbetrag.', '340,10 € ist die Vorsteuerkorrektur.'],
        { kind: 'exam', calc: ['104.374,90 € ÷ 0,98 = 106.505,00 € Rechnungsbetrag', '106.505,00 € × 2 % = 2.130,10 € Skonto brutto', '2.130,10 € ÷ 1,19 = 1.790,00 € Skonto netto'],
          twin: Q('Prüfung 2023: Kopierer 8.812,80 € netto, Transport + Aufbau 465 € netto, Skonto netto 176,25 €. AK?', ['9.101,55 €', '9.277,80 €', '8.812,80 €', '10.830,85 €'], 0, '8.812,80 + 465,00 − 176,25 = 9.101,55 €.', [], { calc: ['8.812,80 € + 465,00 € − 176,25 € = 9.101,55 €'] }) })
    },
    cq: [
      Q('Wie lautet die Formel der Anschaffungskosten?', ['Preis + Nebenkosten − Minderungen', 'Preis + Vorsteuer', 'Preis − Abschreibung', 'Bruttopreis'], 0, '§ 255 HGB.'),
      Q('Skonto brutto 238 €. Wie viel mindert die AK?', ['200 €', '238 €', '38 €', '280 €'], 0, '238 ÷ 1,19 = 200 € netto.', [], { calc: ['238 € ÷ 1,19 = 200 €'] }),
      Q('Auf welcher Seite des Anlagekontos steht ein Skonto?', ['Haben – es mindert die AK', 'Soll', 'gar nicht', 'auf 5430'], 0, 'Die AK sinken → Haben des Anlagekontos.'),
      Q('Ist die Grundsteuer Teil der Anschaffungskosten?', ['Nein, laufender Aufwand (7020).', 'Ja.', 'Nur im ersten Jahr.', 'Nur bei Gebäuden.'], 0, 'Laufende Kosten gehören nie zu den AK.')
    ],
    sum: ['Anschaffungskosten = Anschaffungspreis + Nebenkosten − Minderungen (§ 255), alles netto.', 'Nebenkosten: Transport, Montage, Aufbau; beim Grundstück Notar, Grundbuch, Grunderwerbsteuer.', 'Minderungen: Rabatt, Skonto (netto = brutto ÷ 1,19), Gutschrift wegen Mangel (netto).', 'Nicht dazu: Vorsteuer, laufende Kosten (z. B. Grundsteuer 7020).', 'Skonto und Gutschrift stehen im Haben des Anlagekontos.']
  });

  K.add('k5-533b', '5.3.3 b', 'Planmäßige Abschreibung: linear und monatsgenau', {
    g: '5.3', topic: 'lg5-av', steps: [], tasks: ['o-24-26'], place: 'cardealer', covers: ['533-afa'],
    s: `
## hook | Einstieg
| place cardealer; actor lena lena x=330; actor max max x=1290 face=l; prop v van x=820 label="Transporter"
Am 2. April kauft Holzform einen Transporter für 72.000 €. | pose max present; say max "Hält 9 Jahre!"
Der Transporter wird jedes Jahr ein bisschen älter und weniger wert. Aber im ersten Jahr fährt er ja erst ab April. | think lena "Ganzes Jahr abschreiben?"
Wie viel Wertverlust gehört ins erste Jahr? | prop c calendar x=820 y=470 s=0.7 month=APR day=2

## intro | Worum geht es?
| place board
Heute geht es um die planmäßige Abschreibung: linear und monatsgenau. | title "5.3.3 b" "Planmäßige Abschreibung" "linear · monatsgenau · 6520"
Abnutzbare Anlagen verlieren über ihre Nutzungsdauer an Wert. Diesen Wertverlust verteilt man als Aufwand auf die Jahre. | clear; calc "Jährliche Abschreibung = Anschaffungskosten ÷ Nutzungsdauer" "Erstes Jahr: × Monate ab dem Kaufmonat ÷ 12" at=L w=1150 title="Formel"

## explain | Einfach erklärt
| place board; pose teacher point
Linear heißt: jedes volle Jahr derselbe Betrag. 72.000 € auf 9 Jahre sind 8.000 € pro Jahr. | calc "72.000 € ÷ 9 Jahre = 8.000 € pro Jahr" at=L w=1150 id=c1
Monatsgenau heißt: Im ersten Jahr zählen nur die Monate ab dem Kaufmonat. Gekauft im April, also April bis Dezember, das sind 9 Monate. | cal k1 4 9 old="April–Dezember: 9 Monate" title="1. Jahr" at=BL w=1150
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360; prop v van x=760 s=0.6 label="Transporter"
Frau Schulz rechnet am 31. Dezember die Abschreibung aus. | say schulz "8.000 € × 9/12"
Für das ganze Jahr wären es 8.000 €. Der Transporter war aber nur 9 Monate da. | calc "8.000 € × 9 ÷ 12 = 6.000 €" at=TR w=560
Also schreibt sie 6.000 € ab. Der Buchwert sinkt auf 66.000 €. | ~calc+ "!Buchwert: 72.000 € − 6.000 € = 66.000 €"; mood schulz happy
Ab dem zweiten Jahr sind es jedes Jahr 8.000 €, bis der Transporter abgeschrieben ist. | say lena "Klingt fair."

## example | Beispiel mit echten Zahlen
| place board; table "Jahr|Abschreibung|Buchwert am Ende" at=T w=1150 id=te
Jahr eins, ab April: 6.000 €. Buchwert 66.000 €. | row+ "1 (Apr–Dez)|6.000 €|66.000 €" id=te
Jahr zwei: 8.000 €. Buchwert 58.000 €. | row+ "2|8.000 €|58.000 €" id=te
Jahr drei: wieder 8.000 €. Buchwert 50.000 €. Und so weiter. | row+ "3|8.000 €|50.000 €" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So rechnest du" at=L w=1150
Schritt eins: Anschaffungskosten durch Nutzungsdauer laut AfA-Tabelle. | list+ "AK ÷ Nutzungsdauer = Jahresbetrag" style=num
Schritt zwei: Im Anschaffungsjahr die Monate ab dem Kaufmonat zählen, der Kaufmonat zählt mit. | list+ "Monate ab Kaufmonat (zählt mit)" style=num
Schritt drei: Jahresbetrag mal Monate geteilt durch 12. | list+ "Jahresbetrag × Monate ÷ 12" style=num
Schritt vier: Buchen: #6520 an das Anlagekonto. | list+ "6520 an Anlagekonto" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6520 at=L w=520; tk t2 0840 at=R w=520
Am 31. Dezember: #6520 Abschreibungen auf Sachanlagen an #0840 Fuhrpark, 6.000 €. | book 6520=6.000 an 0840=6.000 at=BL w=1150 title="31.12. Abschreibung"; post t1 S "0840" 6.000 mark=new
Das Anlagekonto sinkt im Haben, der Aufwand steht im Soll. | post t2 S "AK" 72.000; post t2 H "6520" 6.000 mark=new; ~post t2 H "SB" 66.000
Für einen Kopierer wäre es #0860, für eine Maschine #0700. Das Prinzip bleibt gleich. | note "Konto je nach Anlage: 0700 · 0840 · 0860" at=370,562 w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: im ersten Jahr das ganze Jahr abschreiben. Es zählen nur die Monate ab dem Kaufmonat. | calc "✗ 8.000 €" at=L w=560 id=w1; no w1; ~calc "✓ 8.000 € × 9/12 = 6.000 €" at=R w=560 id=r1; ~ok r1
Fehler zwei: den Kaufmonat vergessen. Gekauft am 2. April heißt: April zählt mit. | note "Kaufmonat zählt mit: April–Dezember = 9 Monate" at=BL w=1150 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Linear: Anschaffungskosten durch Nutzungsdauer, jedes volle Jahr gleich. | list+ "Linear: AK ÷ Nutzungsdauer"
Im Anschaffungsjahr monatsgenau: mal Monate ab dem Kaufmonat geteilt durch 12. | list+ "1. Jahr: × Monate ÷ 12 (Kaufmonat zählt)"
Buchung: #6520 an das Anlagekonto. | list+ "6520 an Anlagekonto"
?? q3
`,
    q: {
      q1: Q('Ein Transporter wird am 2. April gekauft. Wie viele Monate werden im ersten Jahr abgeschrieben?', ['9', '8', '12', '10'], 0,
        'April zählt mit: April bis Dezember sind 9 Monate.',
        ['', 'Der Kaufmonat April zählt mit – also 9, nicht 8.', 'Ein volles Jahr nur, wenn im Januar gekauft wurde.', 'Zähle nach: April bis Dezember = 9.'],
        { twin: Q('Kauf am 11. März. Monate im ersten Jahr?', ['10', '9', '12', '3'], 0, 'März bis Dezember = 10 Monate.') }),
      q2: Q('Prüfung 2023: Kopierer, AK 9.101,55 €, Nutzungsdauer 7 Jahre, gekauft im April. Abschreibung im ersten Jahr?', ['975,17 €', '1.300,22 €', '866,81 €', '9.101,55 €'], 0,
        '9.101,55 geteilt durch 7 ergibt 1.300,22 € pro Jahr. Mal 9 Monate geteilt durch 12: 975,17 €.',
        ['', 'Das ist ein volles Jahr – im ersten Jahr nur 9 Monate.', '8 Monate – der Kaufmonat April zählt mit.', 'Die Anlage wird über 7 Jahre verteilt.'],
        { calc: ['9.101,55 € ÷ 7 = 1.300,22 € pro Jahr', '1.300,22 € × 9 ÷ 12 = 975,17 €'],
          twin: Q('Maschine AK 60.000 €, ND 10 Jahre, gekauft im Juli. Abschreibung im 1. Jahr?', ['3.000 €', '6.000 €', '2.500 €', '3.500 €'], 0, '6.000 € × 6/12 = 3.000 € (Juli–Dezember = 6 Monate).', [], { calc: ['60.000 € ÷ 10 = 6.000 €', '6.000 € × 6 ÷ 12 = 3.000 €'] }) }),
      q3: Q('Prüfung 2024, 2.6: Transporter, AK 72.000 €, ND 9 Jahre, gekauft am 2.4. Lineare Abschreibung im 1. Jahr?', ['6.000 €', '8.000 €', '5.333,33 €', '4.000 €'], 0,
        '72.000 geteilt durch 9 ergibt 8.000 € im Jahr. Mal 9 Monate geteilt durch 12: 6.000 €. Die Prüfung verglich das mit der Leistungsabschreibung: 0,20 € pro Kilometer mal 20.000 km gleich 4.000 €.',
        ['', 'Ein volles Jahr – aber erst ab April.', '8 Monate gerechnet – der April zählt mit.', '4.000 € ist die Leistungsabschreibung (0,20 €/km × 20.000 km), nicht linear.'],
        { kind: 'exam', calc: ['72.000 € ÷ 9 = 8.000 € pro Jahr', '8.000 € × 9 ÷ 12 = 6.000 €', 'zum Vergleich Leistung: 72.000 € ÷ 360.000 km = 0,20 €/km × 20.000 km = 4.000 €'],
          twin: Q('Welches Konto bucht die planmäßige Abschreibung?', ['6520 Abschreibungen auf Sachanlagen', '6550 Außerplanmäßige Abschreibungen', '7400 Abschreibungen auf Finanzanlagen', '6951 Abschreibungen auf Forderungen'], 0, 'Planmäßig → 6520.') })
    },
    cq: [
      Q('Was bedeutet „linear“?', ['jedes volle Jahr derselbe Betrag', 'jedes Jahr mehr', 'nur im ersten Jahr', 'nach Kilometern'], 0, 'Gleichmäßige Verteilung.'),
      Q('AK 24.000 €, ND 6 Jahre. Jährliche Abschreibung?', ['4.000 €', '6.000 €', '2.400 €', '144.000 €'], 0, '24.000 ÷ 6 = 4.000 €.', [], { calc: ['24.000 € ÷ 6 = 4.000 €'] }),
      Q('Was ist der Buchwert?', ['AK minus bisherige Abschreibungen', 'der Marktwert', 'der Bruttopreis', 'die Abschreibung eines Jahres'], 0, 'Buchwert = AK − Abschreibungen.')
    ],
    sum: ['Linear: Jahresabschreibung = Anschaffungskosten ÷ Nutzungsdauer.', 'Monatsgenau im Anschaffungsjahr: Jahresbetrag × Monate ab Kaufmonat ÷ 12 (Kaufmonat zählt mit).', 'Buchung: 6520 Abschreibungen auf Sachanlagen an Anlagekonto (z. B. 0700, 0840, 0860).', 'Buchwert = Anschaffungskosten − bisherige Abschreibungen.']
  });

  K.add('k5-533c', '5.3.3 c', 'Außerplanmäßige Abschreibung und gemildertes Niederstwertprinzip', {
    g: '5.3', topic: 'lg5-av', steps: [1, 2], tasks: ['o-339', 'o-s18-lager'], place: 'office', covers: ['533-apl'],
    s: `
## hook | Einstieg
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360; prop e edv x=780 y=690
Holzform hat vor drei Jahren eine EDV-Anlage für 200.000 € gekauft. Geplant: 5 Jahre Nutzung. | say lena "Läuft doch noch!"
Jetzt bringt der Hersteller ein viel besseres Nachfolgemodell heraus. Die alte Anlage ist plötzlich nur noch 20.000 € wert. | mood lena surprised; ~say schulz "Nur noch 20.000 €!"
Reicht die normale Abschreibung? Oder muss mehr abgeschrieben werden? | think lena "Und jetzt?"

## intro | Worum geht es?
| place board
Heute geht es um die außerplanmäßige Abschreibung und das gemilderte Niederstwertprinzip im Anlagevermögen. | title "5.3.3 c" "Außerplanmäßige Abschreibung" "gemildertes Niederstwertprinzip · 6550"
Zwei Begriffe: | clear; term "außerplanmäßig" "zusätzliche Abschreibung bei einer unerwarteten Wertminderung" at=L w=1150; ~term "gemildertes NWP" "im Anlagevermögen nur bei DAUERHAFTER Wertminderung abschreiben"

## explain | Einfach erklärt
| place board; pose teacher point
Anlagen bleiben lange im Unternehmen. Kurze Wertschwankungen sind deshalb egal. | note "Kurze Schwankung → keine außerplanmäßige Abschreibung" at=L w=1150 id=n1 color=blue
Ist die Wertminderung aber dauerhaft, zum Beispiel durch Totalschaden, Wasserschaden oder technischen Fortschritt, muss außerplanmäßig abgeschrieben werden. | note "Dauerhaft (Totalschaden, Wasserschaden, technischer Fortschritt) → abschreiben" at=L w=1150 id=n1 color=green
Das nennt man das gemilderte Niederstwertprinzip, Paragraf 253 Absatz 3. Gemildert, weil nicht jeder niedrigere Wert zählt, nur ein dauerhafter. | note "§ 253 Abs. 3: gemildertes NWP (Anlagevermögen)" at=BL w=1150 id=n2 color=yellow
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360; prop e edv x=780 y=690
Frau Schulz rechnet: 200.000 € durch 5 Jahre, das sind 40.000 € pro Jahr. | calc "200.000 € ÷ 5 = 40.000 € pro Jahr" at=TR w=560
Nach zwei Jahren steht die Anlage mit 120.000 € in den Büchern. Im dritten Jahr kommen planmäßig 40.000 € dazu, Buchwert 80.000 €. | calc+ "Ende Jahr 3 planmäßig: 120.000 € − 40.000 € = 80.000 €"
Wert ist sie aber nur noch 20.000 €. Also schreibt Frau Schulz zusätzlich 60.000 € außerplanmäßig ab. | calc+ "!außerplanmäßig: 80.000 € − 20.000 € = 60.000 €"; mood schulz worried
Der technische Fortschritt ist dauerhaft. Die Abschreibung ist also Pflicht. | say schulz "Dauerhaft → Pflicht."

## example | Beispiel mit echten Zahlen
| place board; table "Schritt|Rechnung|Buchwert" at=T w=1150 id=te
Buchwert Ende Jahr zwei: 120.000 €. | row+ "Ende Jahr 2|200.000 − 2 × 40.000|120.000 €" id=te
Minus planmäßig 40.000 €: 80.000 €. | row+ "− planmäßig Jahr 3|40.000|80.000 €" id=te
Minus außerplanmäßig 60.000 €: 20.000 €. | row+ "!− außerplanmäßig|60.000|20.000 €" id=te
Zweites Beispiel: Lagergebäude für 300.000 €, ein Wasserschaden schädigt das Fundament dauerhaft, Wert 200.000 €. Ansatz 200.000 €. | note "Lagergebäude: 300.000 € → dauerhafter Wasserschaden → 200.000 €" at=370,520 w=1150 color=blue

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Planmäßige Abschreibung des Jahres rechnen. | list+ "planmäßig rechnen (6520)" style=num
Schritt zwei: Neuen Buchwert mit dem Wert am Stichtag vergleichen. | list+ "Buchwert ↔ Wert am Stichtag" style=num
Schritt drei: Ist der Wert niedriger und die Minderung dauerhaft? Dann die Differenz außerplanmäßig abschreiben. | list+ "dauerhaft niedriger? → Differenz außerplanmäßig (6550)" style=num
Schritt vier: Beides kann in einem Buchungssatz stehen. | list+ "zusammengesetzter Buchungssatz" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 0860 at=R w=520
#6520 40.000 € und #6550 60.000 € an #0860, 100.000 €. | book 6520=40.000 6550=60.000 an 0860=100.000 at=L w=600 title="Nr. 339 Lehrer-Lösung"; post t1 S "Buchwert" 120.000; post t1 H "6520" 40.000 mark=new; ~post t1 H "6550" 60.000 mark=new
#6520 ist die planmäßige, #6550 die außerplanmäßige Abschreibung. | post t1 H "SB" 20.000; hl t1
Im Konto bleibt genau der Stichtagswert von 20.000 €. | note "6520 planmäßig · 6550 außerplanmäßig" at=370,450 w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: bei einer kurzen Wertschwankung Sachanlagen außerplanmäßig abschreiben. Das gemilderte Prinzip verlangt Dauerhaftigkeit. | note "Kurzfristig gesunken? Bei Sachanlagen keine außerplanmäßige Abschreibung!" at=L w=1150 id=n1 color=red
Fehler zwei: #6520 und #6550 verwechseln. Fehler drei: die planmäßige Abschreibung im Schadensjahr vergessen. | note "6520 ≠ 6550 · planmäßige Abschreibung zuerst!" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Anlagevermögen: gemildertes Niederstwertprinzip, nur bei dauerhafter Wertminderung abschreiben. | list+ "Gemildertes NWP: nur bei dauerhafter Minderung"
Außerplanmäßig = Buchwert nach planmäßiger Abschreibung minus Stichtagswert. | list+ "außerplanmäßig = Buchwert − Stichtagswert"
Buchung: #6520 planmäßig und #6550 außerplanmäßig an Anlagekonto. | list+ "6520 + 6550 an Anlagekonto"
?? q3
`,
    q: {
      q1: Q('Wann muss eine Sachanlage außerplanmäßig abgeschrieben werden?', ['bei dauerhafter Wertminderung', 'bei jeder kurzen Wertschwankung', 'nie', 'nur wenn sie verkauft wird'], 0,
        'Im Anlagevermögen gilt das gemilderte Niederstwertprinzip: Außerplanmäßig abgeschrieben wird nur bei dauerhafter Wertminderung.',
        ['', 'Kurze Schwankungen spielen bei Anlagen keine Rolle.', 'Bei dauerhafter Minderung ist es Pflicht.', 'Abgeschrieben wird zum Stichtag, nicht erst beim Verkauf.'],
        { twin: Q('Welcher Grund ist eine dauerhafte Wertminderung?', ['technischer Fortschritt (Nachfolgemodell)', 'Preise schwanken diese Woche', 'Saisonflaute', 'Ferienzeit'], 0, 'Technischer Fortschritt, Totalschaden, Wasserschaden sind dauerhaft.') }),
      q2: Q('Nr. 339: EDV-Anlage AK 200.000 €, 5 Jahre. Ende Jahr 3 nur noch 20.000 € wert (Nachfolgemodell). Buchung Ende Jahr 3?', ['6520 40.000 / 6550 60.000 an 0860 100.000', '6550 an 0860 100.000', '6520 an 0860 40.000', '6520 60.000 / 6550 40.000 an 0860 100.000'], 0,
        'Planmäßig 40.000 €, außerplanmäßig der Rest bis 20.000 €, also 60.000 €. Zusammen: #6520 40.000 und #6550 60.000 an #0860, 100.000 €.',
        ['', 'Der planmäßige Anteil (40.000 €) gehört auf 6520.', 'Dann bliebe der Buchwert bei 80.000 € – zu hoch.', 'Die Beträge sind vertauscht.'],
        { calc: ['200.000 € ÷ 5 = 40.000 € pro Jahr', 'Buchwert Ende Jahr 3 planmäßig: 200.000 − 3 × 40.000 = 80.000 €', 'außerplanmäßig: 80.000 € − 20.000 € = 60.000 €'],
          twin: Q('Maschine: Buchwert nach planmäßiger Abschreibung 50.000 €, dauerhaft nur noch 35.000 € wert. Außerplanmäßige Abschreibung?', ['15.000 €', '35.000 €', '50.000 €', '0 €'], 0, '50.000 − 35.000 = 15.000 € → 6550.', [], { calc: ['50.000 € − 35.000 € = 15.000 €'] }) }),
      q3: Q('Skript S. 18: Lagergebäude, AK 300.000 €. Ein Wasserschaden beschädigt das Fundament dauerhaft, Wert 200.000 €. Ansatz?', ['200.000 €', '300.000 €', '250.000 €', '100.000 €'], 0,
        'Die Wertminderung ist dauerhaft. Nach dem gemilderten Niederstwertprinzip wird auf 200.000 € abgeschrieben.',
        ['', 'Bei dauerhafter Minderung muss abgeschrieben werden.', 'Einen Mittelwert gibt es nicht.', '100.000 € ist die Höhe der Abschreibung, nicht der Ansatz.'],
        { kind: 'exam', twin: Q('Sachanlage: Wert sinkt kurz und steigt im Januar wieder. Außerplanmäßig abschreiben?', ['nein – nur vorübergehend', 'ja – immer', 'ja – zur Hälfte', 'nur wenn verkauft'], 0, 'Gemildertes NWP: nur bei dauerhafter Minderung.') })
    },
    cq: [
      Q('Welches Konto nimmt die außerplanmäßige Abschreibung auf?', ['6550', '6520', '6951', '7400'], 0, '6550 Außerplanmäßige Abschreibungen auf Sachanlagen.'),
      Q('Warum „gemildert“?', ['Nicht jeder niedrigere Wert zählt – nur ein dauerhafter.', 'Weil weniger abgeschrieben wird.', 'Weil es freiwillig ist.', 'Weil nur die Hälfte gilt.'], 0, 'Im UV gilt das strenge NWP, im AV das gemilderte.'),
      Q('In welchem Paragrafen steht das gemilderte NWP?', ['§ 253 Abs. 3', '§ 255', '§ 240', '§ 249'], 0, '§ 253 Abs. 3 HGB.')
    ],
    sum: ['Anlagevermögen: gemildertes Niederstwertprinzip – außerplanmäßig nur bei dauerhafter Wertminderung (§ 253 Abs. 3).', 'Gründe: Totalschaden, Wasserschaden, technischer Fortschritt.', 'Erst planmäßig (6520), dann außerplanmäßig (6550) bis auf den Stichtagswert.', 'Nr. 339: 6520 40.000 / 6550 60.000 an 0860 100.000.']
  });

  K.add('k5-533d', '5.3.3 d', 'Finanzanlagen und Wertaufholung', {
    g: '5.3', topic: 'lg5-av', steps: [3], tasks: ['o-337', 'o-s18-lager'], place: 'bank', covers: ['533-fin'],
    s: `
## hook | Einstieg
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380; prop sh shares x=820 y=700 label="150.000 €"
Holzform hat ein Aktienpaket für 150.000 € gekauft, als langfristige Geldanlage. | say weber "Gute Wahl!"
Ende des ersten Jahres: Der Kurs fällt auf 120.000 €. Vielleicht nur vorübergehend. | prop sh shares x=820 y=700 label="120.000 €"; mood lena worried
Muss Holzform jetzt abschreiben? Und was passiert, wenn der Kurs wieder steigt? | think lena "Und wenn er steigt?"

## intro | Worum geht es?
| place board
Heute geht es um Finanzanlagen wie Aktien und um die Wertaufholung. | title "5.3.3 d" "Finanzanlagen und Wertaufholung" "Lehrer-Lösung Nr. 337"
Zwei Sonderregeln. | clear; term "Finanzanlagen" "Abschreibung auch bei vorübergehender Wertminderung möglich" at=L w=1150; ~term "Wertaufholung" "Grund weggefallen → zuschreiben, höchstens bis zu den AK (§ 253 Abs. 5)"

## explain | Einfach erklärt
| place board; pose teacher point
Bei Sachanlagen schreibst du nur bei dauerhafter Minderung ab. Finanzanlagen sind die Ausnahme: Hier ist die Abschreibung auch bei vorübergehender Minderung möglich. | table "|Sachanlagen|Finanzanlagen" "vorübergehend gesunken|keine Abschreibung|Abschreibung möglich" "dauerhaft gesunken|abschreiben|abschreiben" at=T w=1150 id=tf
Fällt der Grund für eine Abschreibung später weg, muss wieder zugeschrieben werden. Das ist die Wertaufholung. | note "Wertaufholung: Pflicht, wenn der Grund wegfällt" at=BL w=1150 id=n1 color=green
Aber nie über die Anschaffungskosten. Das wäre ein nicht realisierter Gewinn. | note "Obergrenze: Anschaffungskosten (Realisationsprinzip)" at=BL w=1150 id=n1 color=red
?? q1

## story | Die Geschichte
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380
Jahr eins: Kurs 120.000 €. Holzform setzt 120.000 € an. Der niedrigere Wert. | prop sh shares x=820 y=700 label="120.000 €"
Jahr zwei: Kurs 140.000 €. Der Grund fällt teilweise weg. Holzform schreibt zu, auf 140.000 €. | prop sh shares x=820 y=700 label="140.000 €"; mood lena happy
Jahr drei: Kurs 200.000 €! Lena will 200.000 € ansetzen. | prop sh shares x=820 y=700 label="200.000 €"; say lena "200.000 €!"
Herr Weber bremst: Höchstens die Anschaffungskosten, also 150.000 €. Der Rest ist nicht realisiert. | say weber "Maximal 150.000 €!"; mood lena surprised

## example | Beispiel mit echten Zahlen
| place board; table "Ende Jahr|Kurswert|Wertansatz|Warum" at=T w=1150 id=te
Jahr eins: Kurs 120.000 €, Ansatz 120.000 €. | row+ "1|120.000 €|120.000 €|niedrigerer Wert" id=te
Jahr zwei: Kurs 140.000 €, Ansatz 140.000 €. | row+ "2|140.000 €|140.000 €|Wertaufholung" id=te
Jahr drei: Kurs 200.000 €, Ansatz 150.000 €, die Anschaffungskosten sind die Obergrenze. | row+ "!3|200.000 €|150.000 €|AK = Obergrenze" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So bewertest du Aktien im Anlagevermögen" at=L w=1150
Schritt eins: Kurswert und Anschaffungskosten vergleichen. | list+ "Kurswert ↔ Anschaffungskosten" style=num
Schritt zwei: Kurs niedriger? Abschreiben ist möglich, auch wenn es vorübergehend ist. | list+ "niedriger → abschreiben (auch vorübergehend)" style=num
Schritt drei: Kurs wieder gestiegen? Zuschreiben bis zum neuen Wert. | list+ "wieder gestiegen → zuschreiben" style=num
Schritt vier: Nie über die Anschaffungskosten. | list+ "Obergrenze: Anschaffungskosten" style=warn

## booking | Buchungssätze und Konten
| place board; tk t1 1500 at=R w=520 name="Wertpapiere des AV"
Jahr eins, Abschreibung um 30.000 €: #7400 an #1500. | book 7400=30.000 an 1500=30.000 at=L w=600 id=b1 title="Jahr 1"; post t1 S "AK" 150.000; post t1 H "7400" 30.000 mark=new
Jahr zwei, Zuschreibung um 20.000 €: #1500 an #5440 Erträge aus Zuschreibungen. | book 1500=20.000 an 5440=20.000 at=L w=600 id=b1 title="Jahr 2"; post t1 S "5440" 20.000 mark=new
Jahr drei, Zuschreibung nur noch um 10.000 €, bis zu den 150.000 €. | book 1500=10.000 an 5440=10.000 at=L w=600 id=b1 title="Jahr 3"; post t1 S "5440" 10.000 mark=new
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: über die Anschaffungskosten zuschreiben. Fehler zwei: Die Wertaufholung vergessen, sie ist Pflicht, wenn der Grund wegfällt. | note "Zuschreiben ja – aber nie über die AK!" at=L w=1150 id=n1 color=red
Fehler drei: Die Finanzanlagen-Regel auf Maschinen übertragen. Vorübergehende Minderung ist nur bei Finanzanlagen ein Abschreibungsgrund. | note "vorübergehend: nur Finanzanlagen dürfen abgeschrieben werden" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Finanzanlagen: Abschreibung auch bei vorübergehender Wertminderung möglich. | list+ "Finanzanlagen: auch vorübergehend abschreiben"
Wertaufholung: Fällt der Grund weg, wird zugeschrieben. | list+ "Wertaufholung (§ 253 Abs. 5)"
Obergrenze sind immer die Anschaffungskosten. | list+ "Obergrenze: AK" style=warn
?? q3
`,
    q: {
      q1: Q('Aktien im Anlagevermögen: Der Kurs sinkt vorübergehend. Darf abgeschrieben werden?', ['Ja, bei Finanzanlagen auch bei vorübergehender Minderung.', 'Nein, nur bei dauerhafter Minderung.', 'Nein, Aktien werden nie abgeschrieben.', 'Ja, aber nur zur Hälfte.'], 0,
        'Finanzanlagen sind die Ausnahme vom gemilderten Prinzip: Abschreibung auch bei vorübergehender Wertminderung möglich.',
        ['', 'Das gilt für Sachanlagen, nicht für Finanzanlagen.', 'Auch Aktien werden abgeschrieben, wenn der Kurs fällt.', 'Abgeschrieben wird auf den niedrigeren Wert.'],
        { twin: Q('Was ist die Obergrenze bei einer Wertaufholung?', ['die Anschaffungskosten', 'der Kurswert', 'der doppelte Buchwert', 'es gibt keine'], 0, 'Nie über die AK (Realisationsprinzip).') }),
      q2: Q('Nr. 337: AK 150.000 €. Ende Jahr 3 steht der Kurs bei 200.000 €. Wertansatz?', ['150.000 €', '200.000 €', '140.000 €', '175.000 €'], 0,
        'Zugeschrieben wird höchstens bis zu den Anschaffungskosten: 150.000 €. Die 50.000 € darüber sind nicht realisiert.',
        ['', 'Über die AK darf nicht bewertet werden.', '140.000 € war der Ansatz in Jahr 2 – der Grund für die Minderung ist jetzt ganz weg.', 'Einen Mittelwert gibt es nicht.'],
        { twin: Q('Ende Jahr 2: Kurs 140.000 € (Vorjahr angesetzt 120.000 €, AK 150.000 €). Wertansatz?', ['140.000 €', '120.000 €', '150.000 €', '130.000 €'], 0, 'Wertaufholung auf 140.000 € – das liegt noch unter den AK.') }),
      q3: Q('Prüfungsfrage (Nr. 337): Ende Jahr 1 sinkt der Kurs des Aktienpakets (AK 150.000 €) auf 120.000 €. Wertansatz und Begründung?', ['120.000 € – nach dem Niederstwertprinzip der niedrigere von zwei Werten', '150.000 € – höchstens die AK', '120.000 € – nach dem Höchstwertprinzip', '135.000 € – Durchschnitt'], 0,
        'Lehrer-Lösung: 120.000 €. Das Niederstwertprinzip besagt, dass von zwei möglichen Werten der niedrigere anzusetzen ist.',
        ['', 'Die AK sind nur die Obergrenze – liegt der Wert darunter, gilt der niedrigere.', 'Das HWP gilt für Schulden.', 'Einen Durchschnitt gibt es nicht.'],
        { kind: 'exam', twin: Q('Lagergebäude: AK 300.000 €, nach dauerhaftem Schaden 200.000 €. Später behoben, Marktwert 350.000 €. Ansatz?', ['300.000 €', '350.000 €', '200.000 €', '250.000 €'], 0, 'Zuschreibung, aber höchstens bis zu den AK von 300.000 €.') })
    },
    cq: [
      Q('Welches Konto bucht die Abschreibung auf Aktien des Anlagevermögens?', ['7400', '6520', '6550', '6951'], 0, '7400 Abschreibungen auf Finanzanlagen.'),
      Q('Welches Konto nimmt Zuschreibungen auf Anlagen auf?', ['5440', '5430', '5490', '7400'], 0, '5440 Erträge aus Werterhöhungen von Gegenständen des AV (Zuschreibungen).'),
      Q('Ist die Wertaufholung freiwillig?', ['Nein, sie ist Pflicht, wenn der Grund wegfällt.', 'Ja, immer.', 'Nur bei Aktien.', 'Nur bei Gebäuden.'], 0, '§ 253 Abs. 5: Wertaufholungsgebot.')
    ],
    sum: ['Finanzanlagen: Abschreibung auch bei vorübergehender Wertminderung möglich (Ausnahme vom gemilderten NWP).', 'Wertaufholung (§ 253 Abs. 5): Fällt der Grund weg, wird zugeschrieben – Pflicht.', 'Obergrenze: immer die Anschaffungskosten (Realisationsprinzip).', 'Nr. 337: 120.000 € → 140.000 € → 150.000 €.', 'Buchungen: 7400 an 1500 (Abschreibung), 1500 an 5440 (Zuschreibung).']
  });
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
