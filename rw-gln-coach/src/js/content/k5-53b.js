/* RW GLN Coach – Kapitel 5 als Erklärvideos: 5.3.4 Umlaufvermögen, 5.3.5 Forderungen.
 * Quellen: Skript S. 19–22, Seite d/e (Heizöl), FOS 2015 (permanente Durchschnittswertermittlung), Lösungen Nr. 345, 349, 350, 352,
 * Abschlussprüfungen 2023 (Aufgabe 3 und 5) und 2025 (Aufgabe 4). */
(function (RW) {
  'use strict';
  const K = RW.K5, P = RW.Gen.parts, ch = P.ch, bk = P.bk, num = P.num;
  function Q(q, o, a, why, wrong, extra) { return Object.assign({ q: q, o: o, a: a, why: why, wrong: wrong || [] }, extra || {}); }

  /* ====================================================================================================================
   * 5.3.4 UMLAUFVERMÖGEN
   * ==================================================================================================================== */
  K.add('k5-534a', '5.3.4 a', 'Umlaufvermögen: das strenge Niederstwertprinzip', {
    g: '5.3', topic: 'lg5-uv', steps: [0], tasks: ['o-s18-oel', 'o-23-3'], place: 'warehouse', covers: ['534-nwp'],
    s: `
## hook | Einstieg
| place warehouse; actor tom tom x=380; prop b barrel x=820 label="Heizöl"; prop b2 barrel x=960 label="Heizöl"
Im Lager von Holzform stehen 10.000 Liter Heizöl, gekauft für 0,55 € pro Liter. | say tom "10.000 Liter!"
Am 31. Dezember kostet Heizöl nur noch 0,52 €. Vielleicht steigt der Preis im Frühling wieder. | prop c calendar x=1200 y=560 s=0.7 month=DEZ day=31; mood tom worried
Muss Holzform trotzdem abwerten, auch wenn es nur vorübergehend sein könnte? | think tom "Nur vorübergehend?"

## intro | Worum geht es?
| place board
Heute geht es um die Bewertung des Umlaufvermögens: Vorräte wie Stoffe, Erzeugnisse und Waren. | title "5.3.4 a" "Strenges Niederstwertprinzip" "Umlaufvermögen · § 253 Abs. 4"
Stoffe bewertest du zu Anschaffungskosten, Erzeugnisse zu Herstellungskosten. Dann gilt das strenge Niederstwertprinzip. | clear; term "Stoffe, Waren" "Anschaffungskosten" at=L w=1150; ~term "Erzeugnisse" "Herstellungskosten"; ~term "streng" "immer der niedrigere Wert – egal ob kurz oder dauerhaft"

## explain | Einfach erklärt
| place board; pose teacher point
Im Umlaufvermögen gilt: immer der niedrigere Wert aus Anschaffungskosten und Tageswert. Egal ob die Minderung kurz oder dauerhaft ist. | table "|Anlagevermögen|Umlaufvermögen" "Prinzip|gemildertes NWP|strenges NWP" "vorübergehend gesunken|nur Finanzanlagen: möglich|abwerten: Pflicht" "dauerhaft gesunken|abwerten|abwerten" at=T w=1150 id=tn
Steigt der Preis später wieder, wird zugeschrieben, aber nie über die Anschaffungskosten. | note "Wertaufholung im UV: höchstens bis zu den AK" at=370,450 w=1150 id=n1 color=green
?? q1

## story | Die Geschichte
| place warehouse; actor tom tom x=330; actor schulz schulz x=1250 face=l; prop b barrel x=800 label="0,52 €/l"
Jahr eins: Der Preis liegt am 31. Dezember bei 0,52 €. Frau Schulz bewertet mit 0,52 €. | say schulz "0,52 € pro Liter."
Jahr zwei: Der Preis steigt auf 0,60 €. Tom freut sich schon. | prop b barrel x=800 label="0,60 €/l"; mood tom happy
Aber Frau Schulz setzt nur 0,55 € an, die Anschaffungskosten. Mehr geht nicht. | say schulz "Höchstens 0,55 €!"; mood tom surprised
Die 5 Cent darüber sind ein nicht realisierter Gewinn. Und der darf nicht in die Bilanz. | think tom "Imparität!"

## example | Beispiel mit echten Zahlen
| place board; table "Zeitpunkt|Preis je Liter|Ansatz je Liter|10.000 Liter" at=T w=1150 id=te
Kauf: 0,55 € pro Liter, also 5.500 €. | row+ "Kauf|0,55 €|0,55 €|5.500 €" id=te
Ende Jahr eins: 0,52 €. Ansatz 0,52 €, also 5.200 €. | row+ "31.12. Jahr 1|0,52 €|0,52 €|5.200 €" id=te
Ende Jahr zwei: 0,60 €. Ansatz 0,55 €, also 5.500 €. | row+ "!31.12. Jahr 2|0,60 €|0,55 € (AK)|5.500 €" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So bewertest du Vorräte" at=L w=1150
Schritt eins: Anschaffungs- oder Herstellungskosten ermitteln. | list+ "AK bzw. HK ermitteln" style=num
Schritt zwei: Mit dem Tageswert am 31. Dezember vergleichen. | list+ "Tageswert am 31.12." style=num
Schritt drei: Den niedrigeren Wert nehmen, auch wenn es nur vorübergehend ist. | list+ "niedrigerer Wert (strenges NWP)" style=num
Schritt vier: Später gestiegen? Zuschreiben, aber höchstens bis zu den Anschaffungskosten. | list+ "Zuschreibung höchstens bis AK" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6030 at=L w=520; tk t2 2030 at=R w=520
Heizöl ist ein Betriebsstoff. Abwertung in Jahr eins: 10.000 Liter mal 3 Cent gleich 300 €. | calc "10.000 l × (0,55 € − 0,52 €) = 300 €" at=BL w=1150
Buchung: #6030 an #2030, 300 €. Wie beim Inventurabgleich in 5.2.1. | book 6030=300 an 2030=300 at=BL w=1150 id=calc title="Abwertung Jahr 1"; post t1 S "2030" 300 mark=new; post t2 S "AK" 5.500; post t2 H "6030" 300 mark=new
Im Konto #2030 stehen danach 5.200 €. | post t2 H "SB" 5.200; hl t2
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: das gemilderte Prinzip auf Vorräte anwenden. Im Umlaufvermögen ist es streng, Abwertung ist immer Pflicht. | note "UV: streng – auch vorübergehende Minderung abwerten!" at=L w=1150 id=n1 color=red
Fehler zwei: über die Anschaffungskosten zuschreiben. Bei 0,60 € bleibt es bei 0,55 €. | note "Zuschreibung nie über AK (0,55 €)" at=BL w=1150 id=n2 color=red
Fehler drei, aus der Prüfung 2023: „Das Anlagevermögen wird immer planmäßig abgeschrieben.“ Falsch! Grundstücke und Finanzanlagen werden nicht planmäßig abgeschrieben. | note "Prüfung 2023: nur ABNUTZBARES Anlagevermögen wird planmäßig abgeschrieben" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Vorräte: Stoffe und Waren zu Anschaffungskosten, Erzeugnisse zu Herstellungskosten. | list+ "Stoffe/Waren: AK · Erzeugnisse: HK"
Umlaufvermögen: strenges Niederstwertprinzip, immer der niedrigere Wert. | list+ "strenges NWP: immer der niedrigere Wert"
Zuschreibung bei Preisanstieg, aber höchstens bis zu den Anschaffungskosten. | list+ "Zuschreibung höchstens bis AK"
?? q3
`,
    q: {
      q1: Q('Vorräte: Der Tageswert liegt am 31.12. nur vorübergehend unter den Anschaffungskosten. Was gilt?', ['abwerten – im UV gilt das strenge NWP', 'nicht abwerten – nur vorübergehend', 'abwerten nur, wenn dauerhaft', 'zuschreiben'], 0,
        'Im Umlaufvermögen gilt das strenge Niederstwertprinzip: immer der niedrigere Wert, egal ob die Minderung vorübergehend ist.',
        ['', 'Das wäre das gemilderte Prinzip – es gilt nur im Anlagevermögen.', 'Dauerhaftigkeit ist im UV egal.', 'Der Wert ist gesunken, nicht gestiegen.'],
        { twin: Q('Mit welchem Wert werden fertige Erzeugnisse bewertet?', ['Herstellungskosten (oder niedrigerer Tageswert)', 'Verkaufspreis', 'Anschaffungskosten der Rohstoffe', 'Marktwert, auch wenn höher'], 0, 'Erzeugnisse zu HK, dann strenges NWP.') }),
      q2: Q('Heizöl: AK 0,55 €/l, im Jahr 1 auf 0,52 €/l gesunken, im Jahr 2 auf 0,60 €/l gestiegen. Ansatz je Liter im Jahr 2?', ['0,55 €', '0,60 €', '0,52 €', '0,575 €'], 0,
        'Der Preis ist wieder gestiegen, also wird zugeschrieben, aber höchstens bis zu den Anschaffungskosten von 0,55 €.',
        ['', 'Über die AK darf nicht bewertet werden – nicht realisierter Gewinn.', 'Der Grund der Abwertung ist weggefallen → Zuschreibung.', 'Einen Mittelwert gibt es nicht.'],
        { twin: Q('Holz: AK 2,00 €/Stück, Tageswert 31.12. 1,80 €. 4.000 Stück. Bilanzansatz?', ['7.200 €', '8.000 €', '800 €', '7.600 €'], 0, 'Strenges NWP: 4.000 × 1,80 € = 7.200 €.', [], { calc: ['4.000 × 1,80 € = 7.200 €'] }) }),
      q3: Q('Prüfung 2023, 3.2 d: „Bei der Durchschnittsbewertung ist das strenge NWP zu beachten: Man vergleicht die durchschnittlichen AK mit dem Tageswert und nimmt den niedrigeren.“ Stimmt das?', ['wahr', 'falsch – man nimmt den höheren', 'falsch – das gilt nur im Anlagevermögen', 'falsch – man nimmt immer die AK'], 0,
        'Wahr. Vorräte sind Umlaufvermögen, also gilt das strenge Niederstwertprinzip: Durchschnitt und Tageswert vergleichen, der niedrigere zählt.',
        ['', 'Für Vermögen gilt nie der höhere Wert.', 'Vorräte sind Umlaufvermögen.', 'Ist der Tageswert niedriger, zählt der Tageswert.'],
        { kind: 'exam', say: 'Prüfung 2023, Aufgabe 3.2 d: Bei der Durchschnittsbewertung ist das strenge Niederstwertprinzip zu beachten. Man vergleicht die durchschnittlichen Anschaffungskosten mit dem Tageswert und nimmt den niedrigeren. Stimmt das?',
          twin: Q('Prüfung 2023, 3.2 b: „Das Anlagevermögen wird immer planmäßig abgeschrieben.“', ['falsch – nur abnutzbares AV', 'wahr', 'falsch – nie', 'wahr, außer Maschinen'], 0, 'Nur abnutzbares AV; Grundstücke und Finanzanlagen nicht planmäßig.') })
    },
    cq: [
      Q('Nenne zwei Beispiele für Vorräte (Prüfung 2023, 3.1).', ['Rohstoffe und fertige Erzeugnisse', 'Maschinen und Gebäude', 'Aktien und Darlehen', 'Bank und Kasse'], 0, 'Vorräte: Roh-, Hilfs-, Betriebsstoffe, unfertige und fertige Erzeugnisse, Waren.'),
      Q('Was ist der Unterschied zwischen strengem und gemildertem NWP?', ['streng: immer der niedrigere · gemildert: nur bei dauerhafter Minderung', 'streng: nur Anlagen · gemildert: nur Vorräte', 'kein Unterschied', 'streng: höherer Wert'], 0, 'UV streng, AV gemildert.'),
      Q('Ist die Zuschreibung über die AK erlaubt?', ['Nein.', 'Ja, im UV.', 'Ja, bei Heizöl.', 'Nur einmal.'], 0, 'Höchstens bis zu den AK.')
    ],
    sum: ['Vorräte: Stoffe und Waren zu Anschaffungskosten, Erzeugnisse zu Herstellungskosten.', 'Umlaufvermögen: strenges Niederstwertprinzip – immer der niedrigere Wert (§ 253 Abs. 4).', 'Steigt der Wert wieder: Zuschreibung, höchstens bis zu den AK.', 'Heizöl: 0,55 → 0,52 → wieder 0,55 (nicht 0,60).', 'Abwertung von Stoffen: 60x0 an 20x0.']
  });

  K.add('k5-534b', '5.3.4 b', 'Einfacher gewogener Durchschnitt (§ 240 Abs. 4)', {
    g: '5.3', topic: 'lg5-uv', steps: [1], tasks: ['o-s19'], place: 'warehouse', covers: ['534-dsch'],
    s: `
## hook | Einstieg
| place warehouse; actor tom tom x=380; prop b1 box x=760 label="2,00 €"; prop b2 box x=900 label="1,80 €"; prop b3 box x=1040 label="2,35 €"
Tom kauft das ganze Jahr Kunststoffgriffe für Schränke, immer zu anderen Preisen. | say tom "Mal 1,80 €, mal 2,35 €!"
Am 31. Dezember liegen 5.000 Griffe im Lager. Aber von welchem Einkauf stammt welcher Griff? | mood tom worried
Niemand weiß es. Deshalb darf Holzform einen Durchschnitt bilden. | think tom "Durchschnitt?"

## intro | Worum geht es?
| place board
Heute lernst du die einfache Durchschnittsbewertung, auch gewogener Durchschnitt genannt. Paragraf 240 Absatz 4 erlaubt sie für gleichartige Vorräte. | title "5.3.4 b" "Einfacher gewogener Durchschnitt" "§ 240 Abs. 4 HGB · Skript S. 19"
Die Formel: | clear; calc "Ø-AK = Wert aus AB und Zugängen ÷ Menge aus AB und Zugängen" "Bilanzansatz = Inventurmenge × niedrigerer Wert (Ø-AK oder Tageswert)" at=L w=1150 title="Formel"

## explain | Einfach erklärt
| place board; pose teacher point
„Gewogen“ heißt: Jeder Preis zählt so stark, wie viel du zu diesem Preis gekauft hast. Deshalb rechnest du mit Werten, nicht mit dem Mittel der Preise. | note "gewogen = Gesamtwert ÷ Gesamtmenge (nicht: Preise addieren ÷ Anzahl)" at=L w=1150 id=n1 color=yellow
Danach vergleichst du den Durchschnitt mit dem Tageswert. Umlaufvermögen, also strenges Niederstwertprinzip: Der niedrigere zählt. | note "Ø-AK ↔ Tageswert → der niedrigere × Inventurmenge" at=BL w=1150 id=n2 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor tom tom x=360
Frau Schulz holt alle Rechnungen des Jahres heraus und schreibt sie in eine Tabelle. | prop d doc x=760 y=650 s=0.8 label="Rechnungen"
Anfangsbestand und alle Zugänge: Menge, Preis und Wert. | say schulz "Werte addieren!"
Am Ende teilt sie den Gesamtwert durch die Gesamtmenge. Heraus kommt 2,05 € pro Griff. | say schulz "Ø 2,05 €"
Der Tageswert am 31. Dezember ist 2,30 €. Der Durchschnitt ist niedriger, also gilt er. | mood tom happy

## example | Beispiel mit echten Zahlen
| place board; table "|Menge|Preis|Wert" at=T w=1150 id=te
Anfangsbestand 1.500 Stück zu 2,00 €, also 3.000 €. Zugang 4.500 Stück zu 1,80 €, also 8.100 €. | row+ "AB|1.500|2,00 €|3.000 €" id=te; row+ "Zugang|4.500|1,80 €|8.100 €" id=te
Zugänge 2.000 zu 2,10 €, 3.000 zu 2,35 € und 2.000 zu 2,15 €: 4.200 €, 7.050 € und 4.300 €. | row+ "Zugang|2.000|2,10 €|4.200 €" id=te; row+ "Zugang|3.000|2,35 €|7.050 €" id=te; row+ "Zugang|2.000|2,15 €|4.300 €" id=te
Summe: 13.000 Stück und 26.650 €. | row+ "!Summe|13.000||26.650 €" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; calc "Ø-AK = 26.650 € ÷ 13.000 Stück = 2,05 €" at=L w=1150 title="Rechenweg"
Schritt eins: Durchschnitt: 26.650 € durch 13.000 Stück gleich 2,05 €. | hl calc
Schritt zwei: Vergleich mit dem Tageswert von 2,30 €. 2,05 € ist niedriger. | calc+ "2,05 € < Tageswert 2,30 € → 2,05 € (strenges NWP)"
Schritt drei: Bilanzansatz: 5.000 Stück mal 2,05 € gleich 10.250 €. | calc+ "!Bilanzansatz: 5.000 × 2,05 € = 10.250 €"

## booking | Buchungssätze und Konten
| place board
Die Griffe sind Vorprodukte und Fremdbauteile. Im Schlussbilanzkonto stehen sie mit 10.250 €. | tk t1 2010 at=L w=520; post t1 H "SB 8010" 10.250
Weicht das Konto ab, buchst du die Differenz wie beim Inventurabgleich: #6010 an #2010. | book 6010 an 2010 at=BL w=1150 title="Bestand zu hoch → Differenz"
Wäre der Tageswert niedriger gewesen, zum Beispiel 1,95 €, dann gälte 1,95 €. | note "Tageswert 1,95 € < 2,05 € → 5.000 × 1,95 € = 9.750 €" at=R w=560 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: den Anfangsbestand vergessen. Er gehört in den Durchschnitt. | note "Anfangsbestand mitrechnen!" at=L w=1150 id=n1 color=red
Fehler zwei, aus der Prüfung 2023: die Menge durch die Inventurmenge teilen. Richtig: Wert durch Menge, beides aus Anfangsbestand und Zugängen. | note "✗ Menge ÷ Inventurmenge · ✓ Wert ÷ Menge (AB + Zugänge)" at=BL w=1150 id=n2 color=red
Fehler drei: den höheren Wert nehmen. Und zu früh runden: Runde nur Teilergebnisse auf zwei Nachkommastellen. | note "niedrigerer Wert · Teilergebnisse auf 2 Stellen runden" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Ø-Anschaffungskosten: Wert aus Anfangsbestand und Zugängen durch die Menge aus Anfangsbestand und Zugängen. | list+ "Ø-AK = Σ Wert ÷ Σ Menge (AB + Zugänge)"
Dann strenges Niederstwertprinzip: Durchschnitt oder Tageswert, der niedrigere. | list+ "Ø-AK ↔ Tageswert → niedrigerer"
Bilanzansatz: Inventurmenge mal diesen Wert. | list+ "Bilanzansatz = Inventurmenge × Wert"
?? q3
`,
    q: {
      q1: Q('Wie berechnest du die durchschnittlichen Anschaffungskosten beim gewogenen Durchschnitt?', ['Gesamtwert (AB + Zugänge) ÷ Gesamtmenge (AB + Zugänge)', 'Summe der Preise ÷ Anzahl der Preise', 'Menge ÷ Inventurmenge', 'Wert der Zugänge ÷ Inventurmenge'], 0,
        'Gewogen heißt: Gesamtwert aus Anfangsbestand und Zugängen geteilt durch die Gesamtmenge aus Anfangsbestand und Zugängen.',
        ['', 'Das wäre ein ungewogener Durchschnitt – große Einkäufe zählen sonst zu wenig.', 'Genau dieser Fehler stand in Prüfung 2023, 3.2 c.', 'Der Anfangsbestand fehlt, und durch die Inventurmenge teilt man nicht.'],
        { twin: Q('AB 100 Stück zu 3 €, Zugang 300 Stück zu 5 €. Gewogener Durchschnitt?', ['4,50 €', '4,00 €', '5,00 €', '3,50 €'], 0, '(300 + 1.500) ÷ 400 = 4,50 €.', ['', 'Das ist das ungewogene Mittel der Preise.', '', ''], { calc: ['100 × 3 € = 300 € · 300 × 5 € = 1.500 €', '1.800 € ÷ 400 = 4,50 €'] }) }),
      q2: Q('Skript S. 19: Ø-AK 2,05 €, Tageswert 2,30 €, Inventurbestand 5.000 Stück. Bilanzansatz?', ['10.250 €', '11.500 €', '26.650 €', '2,05 €'], 0,
        'Der Durchschnitt von 2,05 € ist niedriger als der Tageswert. 5.000 mal 2,05 € ergibt 10.250 €.',
        ['', 'Das wäre der Tageswert – der höhere Wert ist im UV verboten.', 'Das ist der Wert aller Zugänge, nicht des Endbestands.', 'Das ist der Stückwert, nicht der Bilanzansatz.'],
        { calc: ['26.650 € ÷ 13.000 = 2,05 €', '2,05 € < 2,30 € → 2,05 €', '5.000 × 2,05 € = 10.250 €'],
          twin: Q('Ø-AK 4,10 €, Tageswert 3,90 €, Inventurbestand 2.000 Stück. Bilanzansatz?', ['7.800 €', '8.200 €', '4.000 €', '3,90 €'], 0, 'Tageswert niedriger → 2.000 × 3,90 € = 7.800 €.', [], { calc: ['3,90 € < 4,10 € → 3,90 €', '2.000 × 3,90 € = 7.800 €'] }) }),
      q3: Q('Prüfungsaufgabe: AB 2.000 Stück zu 1,50 €, Zugänge 3.000 zu 1,70 € und 5.000 zu 1,62 €. Inventur 4.000 Stück, Tageswert 1,65 €. Bilanzansatz?', ['6.480 €', '6.600 €', '16.200 €', '6.413,33 €'], 0,
        'Gesamtwert: 3.000 plus 5.100 plus 8.100 gleich 16.200 € für 10.000 Stück, also 1,62 €. Das ist weniger als 1,65 €. 4.000 mal 1,62 € ergibt 6.480 €.',
        ['', 'Mit dem Tageswert von 1,65 € gerechnet – der ist höher.', 'Das ist der Gesamtwert aller Einkäufe.', 'Mit dem ungewogenen Mittel der Preise gerechnet.'],
        { kind: 'exam', calc: ['2.000 × 1,50 € = 3.000 € · 3.000 × 1,70 € = 5.100 € · 5.000 × 1,62 € = 8.100 €', '16.200 € ÷ 10.000 = 1,62 €', '1,62 € < 1,65 € → 4.000 × 1,62 € = 6.480 €'],
          twin: Q('AB 1.000 zu 10 €, Zugang 1.000 zu 12 €. Inventur 500 Stück, Tageswert 10,50 €. Bilanzansatz?', ['5.250 €', '5.500 €', '5.000 €', '11.000 €'], 0, 'Ø = 22.000 ÷ 2.000 = 11 €; Tageswert 10,50 € ist niedriger → 500 × 10,50 € = 5.250 €.', [], { calc: ['22.000 € ÷ 2.000 = 11,00 €', '10,50 € < 11,00 € → 500 × 10,50 € = 5.250 €'] }) })
    },
    cq: [
      Q('Welcher Paragraf erlaubt die Durchschnittsbewertung?', ['§ 240 Abs. 4', '§ 256', '§ 255', '§ 249'], 0, '§ 240 Abs. 4 HGB (Gruppenbewertung).'),
      Q('Gehört der Anfangsbestand in den Durchschnitt?', ['Ja.', 'Nein.', 'Nur wenn er groß ist.', 'Nur am 1. Januar.'], 0, 'Anfangsbestand + alle Zugänge.'),
      Q('Ø-AK 3,20 €, Tageswert 3,50 €. Welcher Wert zählt?', ['3,20 €', '3,50 €', '3,35 €', 'beide'], 0, 'Strenges NWP: der niedrigere.'),
      Q('Warum „gewogen“?', ['Jeder Preis zählt nach seiner Menge.', 'Weil man die Ware wiegt.', 'Weil alle Preise gleich zählen.', 'Weil es teurer ist.'], 0, 'Gewichtung mit den Mengen.')
    ],
    sum: ['Einfacher gewogener Durchschnitt (§ 240 Abs. 4): Ø-AK = Wert aus AB + Zugängen ÷ Menge aus AB + Zugängen.', 'Strenges NWP: Ø-AK mit Tageswert vergleichen, der niedrigere zählt.', 'Bilanzansatz = Inventurmenge × niedrigerer Wert.', 'Skript S. 19: 26.650 € ÷ 13.000 = 2,05 € < 2,30 € → 5.000 × 2,05 € = 10.250 €.', 'Anfangsbestand nicht vergessen; Teilergebnisse auf 2 Nachkommastellen runden.']
  });

  K.add('k5-534c', '5.3.4 c', 'Permanenter Durchschnitt', {
    g: '5.3', topic: 'lg5-uv', steps: [2], tasks: ['o-s20', 'o-fos15-perm', 'o-345'], place: 'warehouse', covers: ['534-perm'],
    s: `
## hook | Einstieg
| place warehouse; actor tom tom x=380; prop l laptop x=1200 y=620 s=0.9 label="Lager-Software"
Holzform hat jetzt eine Lager-Software. Sie rechnet nach jeder Bewegung einen neuen Durchschnitt aus. | say tom "Nach jedem Einkauf neu!"
Kommt Ware rein, ändert sich der Durchschnitt. Geht Ware raus, wird sie mit dem aktuellen Durchschnitt bewertet. | prop b box x=760 label="Zugang"
Das ist der permanente Durchschnitt. Er kam in der FOS-Prüfung 2015 als Tabelle dran. | think tom "Wie geht die Tabelle?"

## intro | Worum geht es?
| place board
Heute füllen wir die Tabelle der permanenten Durchschnittswertermittlung aus. | title "5.3.4 c" "Permanenter Durchschnitt" "Skript S. 20 · FOS-Prüfung 2015"
Zwei Regeln reichen. | clear; term "Zugang" "neuer Durchschnitt = neuer Gesamtwert ÷ neue Menge" at=L w=1150; ~term "Abgang" "zum aktuellen Durchschnitt bewerten – der Durchschnitt bleibt gleich"

## explain | Einfach erklärt
| place board; pose teacher point
Die Tabelle hat drei Spalten: Menge, Durchschnitt und Wert. Jede Zeile ist eine Bewegung im Lager. | table "Vorgang|Menge|Ø je Stück|Wert" at=T w=1150 id=tx
Bei einem Abgang ändert sich der Durchschnitt nicht. Menge und Wert sinken. | row+ "Abgang|−|bleibt|Menge × Ø" id=tx
Bei einem Zugang addierst du Menge und Wert und teilst neu. | row+ "Zugang|+|neu rechnen|alter Wert + Zugangswert" id=tx; hlrow tx 2
?? q1

## story | Die Geschichte
| place warehouse; actor tom tom x=330; actor schulz schulz x=1250 face=l
1. Januar: 800 Stück zu 4,20 €, das sind 3.360 €. | prop b1 box x=700 label="800 × 4,20 €"
Tom entnimmt 200 Stück. Bewertet zum aktuellen Durchschnitt von 4,20 €: 840 €. Es bleiben 600 Stück für 2.520 €. | say tom "200 raus zu 4,20 €"
Dann kommen 400 Stück zu 4,00 € dazu, also 1.600 €. | prop b2 box x=880 label="400 × 4,00 €"
Neue Menge 1.000, neuer Wert 4.120 €. Frau Schulz teilt: 4,12 € ist der neue Durchschnitt. | say schulz "Ø 4,12 €!"; mood tom happy

## example | Beispiel mit echten Zahlen
| place board; table "Vorgang|Menge|Ø je Stück|Wert" at=T w=1150 id=te
Anfangsbestand: 800 Stück, 4,20 €, 3.360 €. | row+ "AB 1.1.|800|4,20 €|3.360 €" id=te
Abgang: 200 Stück zu 4,20 €, also 840 €. Bestand: 600 Stück, 2.520 €. | row+ "− Abgang|200|4,20 €|840 €" id=te; row+ "= Bestand|600|4,20 €|2.520 €" id=te
Zugang: 400 Stück zu 4,00 €, also 1.600 €. Bestand: 1.000 Stück, 4.120 €. Neuer Durchschnitt 4,12 €. | row+ "+ Zugang|400|4,00 €|1.600 €" id=te; row+ "!= Bestand|1.000|4,12 €|4.120 €" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So füllst du die Tabelle" at=L w=1150
Schritt eins: Anfangsbestand eintragen: Menge mal Preis gleich Wert. | list+ "AB: Menge × Preis = Wert" style=num
Schritt zwei: Abgang: Menge mal aktueller Durchschnitt. Abziehen. Der Durchschnitt bleibt. | list+ "Abgang: Menge × aktueller Ø – abziehen" style=num
Schritt drei: Zugang: Menge mal Einkaufspreis. Dazuzählen. Neuen Durchschnitt rechnen: Wert durch Menge. | list+ "Zugang: addieren, dann Ø = Wert ÷ Menge" style=num
Schritt vier: Runde den Durchschnitt auf zwei Nachkommastellen und rechne damit weiter. Frag deinen Lehrer, wenn er es anders will. | list+ "Ø auf 2 Stellen runden (Nr. 345: Lehrer fragen)" style=num

## booking | Buchungssätze und Konten
| place board
Die Abgänge sind Verbrauch. Als Rohstoff gebucht: #6000 an #2000, 840 €, zum Durchschnittswert. | book 6000=840 an 2000=840 at=L w=1150 title="Abgang 200 Stück × 4,20 €"
Der Endbestand am 31. Dezember steht dann mit seinem Durchschnittswert im Schlussbilanzkonto. | tk t1 2000 at=BL w=520; post t1 S "AB" 3.360; post t1 S "Zugang" 1.600; post t1 H "6000" 840; post t1 H "SB" 4.120
Und auch hier gilt am Ende das strenge Niederstwertprinzip mit dem Tageswert. | note "Am 31.12.: Ø ↔ Tageswert → niedrigerer" at=BR w=560 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: den Abgang mit dem Zugangspreis bewerten. Richtig ist immer der aktuelle Durchschnitt. | note "Abgang × aktueller Ø – nicht × Zugangspreis" at=L w=1150 id=n1 color=red
Fehler zwei: nach einem Abgang einen neuen Durchschnitt rechnen. Der ändert sich nur bei Zugängen. | note "Neuer Ø nur nach Zugängen" at=BL w=1150 id=n2 color=red
Fehler drei: zu früh runden. Bei Nummer 345 ist der Durchschnitt nicht glatt. Rechne mit zwei Nachkommastellen weiter. | note "Nr. 345: Ø 51,0227… → 51,02 € (Lehrer fragen)" at=BL w=1150 id=n2 color=blue

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Nach jedem Zugang einen neuen Durchschnitt: Gesamtwert durch Gesamtmenge. | list+ "Zugang → neuer Ø = Wert ÷ Menge"
Jeder Abgang wird zum aktuellen Durchschnitt bewertet. Der Durchschnitt bleibt dabei gleich. | list+ "Abgang × aktueller Ø (Ø bleibt)"
Am Ende: strenges Niederstwertprinzip mit dem Tageswert. | list+ "31.12.: strenges NWP"
?? q3
`,
    q: {
      q1: Q('Permanenter Durchschnitt: Wie wird ein Abgang bewertet?', ['mit dem aktuellen Durchschnitt', 'mit dem letzten Einkaufspreis', 'mit dem Tageswert', 'mit dem ersten Einkaufspreis'], 0,
        'Jeder Abgang wird mit dem aktuellen Durchschnitt bewertet. Der Durchschnitt ändert sich dabei nicht.',
        ['', 'Das wäre eine Verbrauchsfolge – nicht der Durchschnitt.', 'Der Tageswert zählt erst am 31.12.', 'Das wäre Fifo.'],
        { twin: Q('Wann ändert sich der permanente Durchschnitt?', ['nach jedem Zugang', 'nach jedem Abgang', 'nur am 31.12.', 'nie'], 0, 'Nur Zugänge mit anderem Preis verändern den Ø.') }),
      q2: Q('FOS 2015: Bestand 600 Stück zu 4,20 € (2.520 €). Zugang 400 Stück zu 4,00 €. Neuer Durchschnitt?', ['4,12 €', '4,10 €', '4,00 €', '4,20 €'], 0,
        'Neuer Wert: 2.520 plus 1.600 gleich 4.120 €. Neue Menge: 1.000 Stück. 4.120 durch 1.000 ergibt 4,12 €.',
        ['', 'Das ist das ungewogene Mittel der beiden Preise.', 'Das ist nur der Zugangspreis.', 'Das ist der alte Durchschnitt.'],
        { calc: ['2.520 € + 400 × 4,00 € = 2.520 € + 1.600 € = 4.120 €', '600 + 400 = 1.000 Stück', '4.120 € ÷ 1.000 = 4,12 €'],
          twin: Q('Bestand 600 Stück zu 4,12 € (2.472 €). Zugang 600 Stück zu 4,08 €. Neuer Durchschnitt?', ['4,10 €', '4,08 €', '4,12 €', '4,00 €'], 0, '2.472 + 2.448 = 4.920 € ÷ 1.200 = 4,10 €.', [], { calc: ['600 × 4,08 € = 2.448 €', '2.472 € + 2.448 € = 4.920 €', '4.920 € ÷ 1.200 = 4,10 €'] }) }),
      q3: Q('FOS 2015 (Fortsetzung): Bestand 1.000 Stück, Ø 4,12 €. Abgang 400 Stück. Welcher Wert geht ab, welcher bleibt?', ['1.648 € ab, 2.472 € bleiben', '1.600 € ab, 2.520 € bleiben', '1.680 € ab, 2.440 € bleiben', '1.648 € ab, 4.120 € bleiben'], 0,
        '400 mal 4,12 € ergibt 1.648 €. Es bleiben 600 Stück, 4.120 minus 1.648 gleich 2.472 €. Der Durchschnitt bleibt 4,12 €.',
        ['', 'Mit dem Zugangspreis 4,00 € bewertet – falsch.', 'Mit dem alten Ø 4,20 € bewertet – der aktuelle ist 4,12 €.', 'Der Bestandswert muss sinken.'],
        { kind: 'exam', calc: ['400 × 4,12 € = 1.648 €', '4.120 € − 1.648 € = 2.472 € (600 Stück × 4,12 €)'],
          twin: Q('Bestand 500 Stück, Ø 6,00 €. Abgang 150 Stück. Restwert?', ['2.100 €', '900 €', '3.000 €', '2.250 €'], 0, '150 × 6 € = 900 € ab → 3.000 − 900 = 2.100 €.', [], { calc: ['500 × 6,00 € = 3.000 €', '150 × 6,00 € = 900 €', '3.000 € − 900 € = 2.100 €'] }) })
    },
    cq: [
      Q('Welche drei Spalten hat die Tabelle?', ['Menge, Ø je Stück, Wert', 'Soll, Haben, Saldo', 'Datum, Konto, Betrag', 'Preis, Rabatt, Skonto'], 0, 'Menge · Durchschnitt · Wert.'),
      Q('Neuer Durchschnitt nach einem Zugang = …', ['neuer Gesamtwert ÷ neue Menge', 'alter Ø + neuer Preis', '(alter Ø + neuer Preis) ÷ 2', 'Zugangswert ÷ Zugangsmenge'], 0, 'Gewogen: Wert durch Menge.'),
      Q('Bestand 200 Stück zu 5 € (1.000 €). Zugang 300 zu 6 €. Neuer Ø?', ['5,60 €', '5,50 €', '6,00 €', '5,00 €'], 0, '(1.000 + 1.800) ÷ 500 = 5,60 €.', [], { calc: ['1.000 € + 1.800 € = 2.800 € ÷ 500 = 5,60 €'] })
    ],
    sum: ['Permanenter Durchschnitt: Tabelle mit Menge, Ø je Stück, Wert.', 'Zugang: Wert und Menge addieren, neuer Ø = Wert ÷ Menge.', 'Abgang: zum aktuellen Ø bewerten – der Ø bleibt gleich.', 'FOS 2015: 800 × 4,20 → −200 → +400 × 4,00 → Ø 4,12 € → −400 → +600 × 4,08 → Ø 4,10 €.', 'Am 31.12. strenges NWP; Ø auf 2 Stellen runden (bei Nr. 345 Lehrer fragen).']
  });

  K.add('k5-534d', '5.3.4 d', 'Verbrauchsfolge: Fifo und Lifo (§ 256)', {
    g: '5.3', topic: 'lg5-uv', steps: [], tasks: [], place: 'supermarket', covers: ['534-fifo'],
    s: `
## hook | Einstieg
| place supermarket; actor kunde kunde x=400 label="Kundin"; actor max max x=1250 face=l label="Max · Marktleiter"
Im Frischmarkt räumt Max die Milch ein. Die neue Lieferung kommt nach hinten, die ältere Milch nach vorne. | pose max hold; say max "Alte Milch zuerst!"
So wird die älteste Ware zuerst verkauft. Das ist First in, first out. | mood kunde happy
In der Buchhaltung darf man sich so eine Reihenfolge vorstellen, egal wie die Ware wirklich rausgeht. | think kunde "Nur vorstellen?"

## intro | Worum geht es?
| place board
Heute geht es um die Verbrauchsfolgeverfahren nach Paragraf 256: Fifo und Lifo. | title "5.3.4 d" "Verbrauchsfolge: Fifo und Lifo" "§ 256 HGB"
Zwei Abkürzungen aus dem Englischen. | clear; term "Fifo" "first in – first out: die zuerst gekauften gehen zuerst raus" at=L w=1150; ~term "Lifo" "last in – first out: die zuletzt gekauften gehen zuerst raus"

## explain | Einfach erklärt
| place board; pose teacher point
Bei Fifo bleiben am Jahresende die zuletzt gekauften Teile im Lager. Bei Lifo die zuerst gekauften. | table "Verfahren|was geht zuerst raus?|was bleibt im Lager?" "Fifo|die ältesten|die neuesten" "Lifo|die neuesten|die ältesten" at=T w=1150 id=tv
Der Endbestand wird mit den Preisen der Teile bewertet, die im Lager bleiben. Und am Ende gilt wieder das strenge Niederstwertprinzip. | note "Endbestand × Preise der verbliebenen Teile → dann strenges NWP" at=BL w=1150 id=n1 color=green
Achtung: Dein Skript nennt auch Lofo und Hifo. Paragraf 256 erlaubt ausdrücklich nur Fifo und Lifo. Frag deinen Lehrer, ob die anderen in der GLN vorkommen. | note "⚡ Skript: auch Lofo/Hifo · § 256 HGB: nur Fifo und Lifo – Lehrer fragen" at=BL w=1150 id=n1 color=blue
?? q1

## story | Die Geschichte
| place warehouse; actor tom tom x=330; actor schulz schulz x=1250 face=l
Zurück zu Toms Kunststoffgriffen. Am Jahresende liegen 5.000 Stück im Lager. | prop b box x=760 label="5.000 Stück"
Frau Schulz probiert Fifo: Die letzten Einkäufe sind noch da, 2.000 zu 2,15 € und 3.000 zu 2,35 €. | say schulz "Fifo: 11.350 €"
Dann Lifo: Die ersten sind noch da, der Anfangsbestand von 1.500 zu 2,00 € und 3.500 zu 1,80 €. | say schulz "Lifo: 9.300 €"
Gleicher Bestand, drei Methoden, drei Werte: Fifo 11.350 €, Durchschnitt 10.250 €, Lifo 9.300 €. | mood tom surprised; say tom "Drei Werte?!"

## example | Beispiel mit echten Zahlen
| place board; calc "Endbestand 5.000 Stück (Daten wie Skript S. 19)" at=L w=1150 title="Fifo und Lifo"
Fifo: 2.000 mal 2,15 € plus 3.000 mal 2,35 € gleich 11.350 €. | calc+ "Fifo: 2.000 × 2,15 € + 3.000 × 2,35 € = 11.350 €"
Lifo: 1.500 mal 2,00 € plus 3.500 mal 1,80 € gleich 9.300 €. | calc+ "Lifo: 1.500 × 2,00 € + 3.500 × 1,80 € = 9.300 €"
Tageswert: 5.000 mal 2,30 € gleich 11.500 €. Beide Werte liegen darunter, also gelten sie. | calc+ "!Tageswert 5.000 × 2,30 € = 11.500 € → Fifo 11.350 € bzw. Lifo 9.300 €"

## steps | Schritt für Schritt
| place board; pose teacher point; list "So rechnest du" at=L w=1150
Schritt eins: Einkäufe der Reihe nach aufschreiben, mit dem Anfangsbestand. | list+ "Einkäufe in zeitlicher Reihenfolge (mit AB)" style=num
Schritt zwei: Fifo: Endbestand von den letzten Einkäufen nehmen. Lifo: von den ersten. | list+ "Fifo: von hinten · Lifo: von vorne" style=num
Schritt drei: Menge mal Preis je Schicht, dann addieren. | list+ "Schichten: Menge × Preis, addieren" style=num
Schritt vier: Mit dem Tageswert vergleichen, strenges Niederstwertprinzip. | list+ "Tageswert vergleichen (strenges NWP)" style=num

## booking | Buchungssätze und Konten
| place board
Gebucht wird wie immer: Der Endbestand steht im Schlussbilanzkonto, mit dem Wert nach Fifo oder Lifo. | tk t1 2010 at=L w=520; post t1 H "SB (Fifo)" 11.350
Ist das Konto höher, wird die Differenz zum Verbrauch gebucht: #6010 an #2010. | book 6010 an 2010 at=R w=560 title="Differenz"
Wichtig ist die Stetigkeit: Wer einmal Fifo wählt, bleibt dabei. | note "Stetigkeit: Methode beibehalten" at=BL w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: Fifo und Lifo vertauschen. Bei Fifo bleiben die neuesten Teile im Lager. | note "Fifo → die NEUESTEN bleiben · Lifo → die ÄLTESTEN bleiben" at=L w=1150 id=n1 color=red
Fehler zwei: den Anfangsbestand vergessen. Er ist die älteste Schicht. Fehler drei: das Niederstwertprinzip am Ende vergessen. | note "AB = älteste Schicht · am Ende strenges NWP" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Fifo: Die zuerst gekauften gehen zuerst raus, die neuesten bleiben. | list+ "Fifo: neueste bleiben"
Lifo: Die zuletzt gekauften gehen zuerst raus, die ältesten bleiben. | list+ "Lifo: älteste bleiben"
Danach strenges Niederstwertprinzip, und die Methode wird stetig beibehalten. | list+ "dann strenges NWP · Stetigkeit"
?? q3
`,
    q: {
      q1: Q('Bei Fifo bleiben am Jahresende im Lager …', ['die zuletzt gekauften Teile', 'die zuerst gekauften Teile', 'die billigsten Teile', 'die teuersten Teile'], 0,
        'First in, first out: Die ältesten gehen zuerst raus, also bleiben die zuletzt gekauften im Lager.',
        ['', 'Das ist Lifo.', 'Das wäre Lofo – nach § 256 nicht genannt.', 'Das wäre Hifo – nach § 256 nicht genannt.'],
        { twin: Q('Bei Lifo bleiben am Jahresende im Lager …', ['die zuerst gekauften Teile (inkl. AB)', 'die zuletzt gekauften Teile', 'nur der Anfangsbestand', 'gar nichts'], 0, 'Last in, first out → die ältesten bleiben.') }),
      q2: Q('AB 100 Stück zu 10 €, Zugang 1: 100 zu 12 €, Zugang 2: 100 zu 14 €. Endbestand 150 Stück. Wert nach Fifo?', ['2.000 €', '1.600 €', '1.800 €', '2.100 €'], 0,
        'Fifo: Die neuesten bleiben. 100 Stück zu 14 € und 50 Stück zu 12 €: 1.400 plus 600 gleich 2.000 €.',
        ['', 'Das ist Lifo (100 × 10 € + 50 × 12 €).', 'Das wäre der Durchschnitt (12 €).', '150 × 14 € – so viele Teile zu 14 € gibt es nicht.'],
        { calc: ['Fifo: 100 × 14 € = 1.400 € + 50 × 12 € = 600 €', '= 2.000 €'],
          twin: Q('Gleiche Daten (AB 100 × 10 €, 100 × 12 €, 100 × 14 €). Endbestand 150 Stück nach Lifo?', ['1.600 €', '2.000 €', '1.800 €', '1.500 €'], 0, 'Lifo: die ältesten bleiben: 100 × 10 € + 50 × 12 € = 1.600 €.', [], { calc: ['100 × 10 € + 50 × 12 € = 1.600 €'] }) }),
      q3: Q('Prüfungsfrage: Welche Verbrauchsfolgeverfahren nennt § 256 HGB?', ['Fifo und Lifo', 'Lofo und Hifo', 'nur den Durchschnitt', 'alle vier'], 0,
        'Paragraf 256 nennt Fifo und Lifo. Dein Skript erwähnt zusätzlich Lofo und Hifo. Frag deinen Lehrer, ob die in der GLN vorkommen.',
        ['', 'Lofo und Hifo stehen in deinem Skript, aber nicht in § 256.', 'Der Durchschnitt steht in § 240.', '§ 256 nennt nur Fifo und Lifo.'],
        { kind: 'exam', twin: Q('Fifo-Wert 11.350 €, Tageswert des Endbestands 11.000 €. Bilanzansatz?', ['11.000 €', '11.350 €', '11.175 €', '22.350 €'], 0, 'Strenges NWP: der niedrigere Wert.') })
    },
    cq: [
      Q('Wofür steht Fifo?', ['first in – first out', 'first in – final out', 'fixed in – fixed out', 'free in – free out'], 0, 'Zuerst rein, zuerst raus.'),
      Q('Welche Schicht ist der Anfangsbestand?', ['die älteste', 'die neueste', 'gar keine', 'die teuerste'], 0, 'Der AB ist zuerst da gewesen.'),
      Q('Gilt nach Fifo/Lifo noch das NWP?', ['Ja, strenges NWP mit dem Tageswert.', 'Nein.', 'Nur bei Lifo.', 'Nur bei Fifo.'], 0, 'Am Ende immer Vergleich mit dem Tageswert.')
    ],
    practice: { id: 'k5p-534d', title: 'Fifo und Lifo rechnen', source: 'Aufgabe wie in der Prüfung (Daten Skript S. 19)', level: 3,
      text: 'Anfangsbestand 1.500 Stück zu 2,00 €; Zugänge in dieser Reihenfolge: 4.500 zu 1,80 €, 2.000 zu 2,10 €, 3.000 zu 2,35 €, 2.000 zu 2,15 €. Inventurbestand 31.12.: 5.000 Stück, Tageswert 2,30 € je Stück.',
      parts: [num('Wert des Endbestands nach Fifo', 11350), num('Wert des Endbestands nach Lifo', 9300), num('Bilanzansatz nach Fifo (strenges NWP)', 11350)],
      hints: ['Fifo: von hinten – 2.000 × 2,15 € + 3.000 × 2,35 €', 'Lifo: von vorne – 1.500 × 2,00 € + 3.500 × 1,80 €', 'Tageswert 5.000 × 2,30 € = 11.500 € ist höher → Fifo-Wert bleibt'], explain: 'Fifo 11.350 € · Lifo 9.300 € · Tageswert 11.500 € → Bilanzansatz nach Fifo 11.350 €.' },
    sum: ['§ 256 HGB: Verbrauchsfolgeverfahren Fifo und Lifo.', 'Fifo: zuerst gekauft = zuerst verbraucht → die neuesten bleiben.', 'Lifo: zuletzt gekauft = zuerst verbraucht → die ältesten bleiben (inkl. AB).', 'Danach strenges NWP mit dem Tageswert; Methode stetig beibehalten.', '⚡ Skript nennt auch Lofo/Hifo – § 256 nur Fifo und Lifo; Lehrer fragen.']
  });

  /* ====================================================================================================================
   * 5.3.5 FORDERUNGEN
   * ==================================================================================================================== */
  K.add('k5-535a', '5.3.5 a', 'Forderungen: einwandfrei, zweifelhaft, uneinbringlich', {
    g: '5.3', topic: 'lg5-ford', steps: [0, 1], tasks: ['o-349', 'o-s21', 'o-25-4', 'o-23-5'], place: 'restaurant', covers: ['535-gruppen', '535-2470'],
    s: `
## hook | Einstieg
| place restaurant; actor koch koch x=1180 face=l; actor lena lena x=380; prop t table x=800 s=0.9
Die Trattoria Roma hat bei Holzform neue Tische und Stühle gekauft, auf Rechnung: 11.900 € brutto. | inv i1 "Holzform GmbH" "Rechnung Möbel" "Tische und Stühle|10.000" "19 % USt|1.900" total=11.900 at=TR
Doch Luca zahlt nicht. Dann die Nachricht: Für die Trattoria wurde ein Insolvenzantrag gestellt. | mood koch worried; ~mood lena surprised
Bekommt Holzform das Geld noch? Und wie steht die Forderung jetzt in der Bilanz? | think lena "Ist das Geld weg?"

## intro | Worum geht es?
| place board
Heute geht es um die Bewertung von Forderungen. Man teilt sie in drei Gruppen ein, wie eine Ampel. | title "5.3.5 a" "Forderungen bewerten" "einwandfrei · zweifelhaft · uneinbringlich"
Grün, gelb, rot. | clear; table "Gruppe|Bedeutung|Bewertung" "🟢 einwandfrei|Zahlung sicher|Nennbetrag" "🟡 zweifelhaft|Zahlung unsicher|wahrscheinlicher Wert, Umbuchung auf 2470" "🔴 uneinbringlich|Ausfall steht fest|voll abschreiben" at=L w=1150 id=ta

## explain | Einfach erklärt
| place board; pose teacher point
Zweifelhaft wird eine Forderung zum Beispiel bei einem Insolvenzantrag oder wenn Mahnungen erfolglos bleiben. | table "zweifelhaft, z. B.|uneinbringlich, z. B." "Insolvenzantrag gestellt|Insolvenz mangels Masse abgewiesen" "Mahnungen erfolglos|fruchtlos gepfändet, verjährt" at=T w=1150 id=tg
Zweifelhafte Forderungen werden zur Klarheit auf ein eigenes Konto umgebucht: #2470 zweifelhafte Forderungen. | note "Umbuchung: 2470 an 2400 – mit dem Bruttobetrag" at=BL w=1150 id=n1 color=yellow
Die Umsatzsteuer bleibt dabei noch unverändert. Sie wird erst korrigiert, wenn der Ausfall endgültig ist. | note "USt erst bei endgültigem Ausfall korrigieren!" at=BL w=1150 id=n1 color=red
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz bucht die Forderung an die Trattoria um. Sie ist jetzt zweifelhaft. | say schulz "2470 an 2400"
Der volle Bruttobetrag von 11.900 € wandert auf das Konto #2470. | tk t1 2400 at=TR w=520; post t1 S "Verkauf" 11.900; post t1 H "2470" 11.900 mark=new
Am Umsatzsteuerkonto ändert sich noch nichts. Vielleicht zahlt der Insolvenzverwalter ja noch etwas. | mood lena worried; think lena "Hoffentlich!"
Erst wenn feststeht, wie viel ausfällt, wird abgeschrieben. Das zeigt dir das nächste Video. | say schulz "Abwarten."

## example | Beispiel mit echten Zahlen
| place board; table "Datum|Vorgang|Buchung" at=T w=1150 id=te
Verkauf auf Ziel: #2400 11.900 € an #5000 10.000 € und #4800 1.900 €. | row+ "Verkauf|Erzeugnisse 10.000 € netto auf Ziel|2400 11.900 an 5000 10.000 / 4800 1.900" id=te
Insolvenzantrag: Umbuchung #2470 an #2400, 11.900 €. | row+ "Insolvenzantrag|Forderung wird zweifelhaft|2470 an 2400 11.900" id=te
Prüfung 2023: Kunde Kramer, Insolvenzverfahren eröffnet, Forderung 6.722,50 € brutto: #2470 an #24001. | row+ "Prüfung 2023|Insolvenz Kramer|2470 an 24001 6.722,50" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Gruppe bestimmen. Sicher, unsicher oder Ausfall fest? | list+ "Gruppe: einwandfrei · zweifelhaft · uneinbringlich" style=num
Schritt zwei: Zweifelhaft? Bruttobetrag auf #2470 umbuchen. | list+ "zweifelhaft → 2470 an 2400 (brutto)" style=num
Schritt drei: Umsatzsteuer noch nicht anfassen. | list+ "USt bleibt unverändert" style=num
Schritt vier: Steht der Ausfall fest, Nettobetrag abschreiben und Umsatzsteuer korrigieren. | list+ "Ausfall fest → abschreiben (nächstes Video)" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 2400 at=L w=520; tk t2 2470 at=R w=520
#2470 zweifelhafte Forderungen an #2400 Forderungen, 11.900 €. | book 2470=11.900 an 2400=11.900 at=BL w=1150 title="Umbuchung"; post t1 S "5000/4800" 11.900; post t1 H "2470" 11.900 mark=new; post t2 S "2400" 11.900 mark=new
Bei Debitoren-Konten wie in der Prüfung heißt das Gegenkonto zum Beispiel #24001. | book 2470=6.722,50 an 24001=6.722,50 at=BL w=1150 title="Prüfung 2023"
Warum überhaupt umbuchen? Aus Gründen der Bilanzklarheit. Einwandfreie und zweifelhafte Forderungen sollen getrennt sichtbar sein. | note "Grund: Bilanzklarheit" at=370,562 w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: bei der Umbuchung schon die Umsatzsteuer korrigieren. Die bleibt, bis der Ausfall feststeht. | note "Umbuchung: KEINE USt-Korrektur" at=L w=1150 id=n1 color=red
Fehler zwei: netto umbuchen. Umgebucht wird immer der Bruttobetrag. | note "Umbuchung immer brutto (11.900 €)" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Einwandfreie Forderungen: Nennbetrag. | list+ "einwandfrei → Nennbetrag"
Zweifelhafte: wahrscheinlicher Wert, Umbuchung #2470 an #2400 brutto, Umsatzsteuer bleibt. | list+ "zweifelhaft → 2470 an 2400 (brutto), USt bleibt"
Uneinbringliche: voll abschreiben, und dann die Umsatzsteuer korrigieren. | list+ "uneinbringlich → abschreiben + USt korrigieren"
?? q3
`,
    q: {
      q1: Q('Über das Vermögen eines Kunden wurde ein Insolvenzantrag gestellt. Zu welcher Gruppe gehört die Forderung?', ['zweifelhaft', 'einwandfrei', 'uneinbringlich', 'gar keine'], 0,
        'Ein Insolvenzantrag macht die Zahlung unsicher, aber der Ausfall steht noch nicht fest. Die Forderung ist zweifelhaft.',
        ['', 'Die Zahlung ist nicht mehr sicher.', 'Uneinbringlich erst, wenn der Ausfall feststeht (z. B. mangels Masse abgewiesen).', 'Jede Forderung gehört in eine Gruppe.'],
        { twin: Q('Das Insolvenzverfahren wird mangels Masse abgewiesen. Gruppe?', ['uneinbringlich', 'zweifelhaft', 'einwandfrei', 'keine'], 0, 'Der Ausfall steht fest → uneinbringlich.') }),
      q2: Q('Nr. 349: Eine Forderung über 5.950 € brutto wird zweifelhaft. Buchung?', ['2470 an 2400 5.950 €', '2470 an 2400 5.000 €', '6951 / 4800 an 2400 5.950 €', '2400 an 2470 5.950 €'], 0,
        'Umgebucht wird der Bruttobetrag: #2470 an #2400, 5.950 €. Die Umsatzsteuer bleibt noch.',
        ['', 'Umgebucht wird brutto, nicht netto.', 'Abgeschrieben wird erst, wenn der Ausfall feststeht.', 'Vertauscht.'],
        { twin: Q('Nr. 350: Forderung 1.190 € brutto wird zweifelhaft. Buchung?', ['2470 an 2400 1.190 €', '2470 an 2400 1.000 €', '6951 an 2400 1.000 €', '2400 an 2470 1.190 €'], 0, 'Brutto umbuchen: 2470 an 2400 1.190 €.') }),
      q3: Q('Nr. 349, Frage 2: Warum werden zweifelhafte Forderungen umgebucht?', ['aus Gründen der Bilanzklarheit – getrennt von den einwandfreien', 'weil die USt sofort erstattet wird', 'weil sie dann Ertrag sind', 'damit der Kunde schneller zahlt'], 0,
        'Aus Gründen der Bilanzklarheit: Zweifelhafte Forderungen sollen getrennt von den einwandfreien sichtbar sein.',
        ['', 'Die USt wird erst beim endgültigen Ausfall korrigiert.', 'Eine Umbuchung erzeugt keinen Ertrag.', 'Der Kunde merkt davon nichts.'],
        { kind: 'exam', twin: Q('Prüfung 2023, 5.1: In welche drei Gruppen teilt man Forderungen ein?', ['einwandfrei, zweifelhaft, uneinbringlich', 'kurz, mittel, lang', 'Inland, EU, Ausland', 'bar, unbar, offen'], 0, 'Die Ampel: einwandfrei · zweifelhaft · uneinbringlich.') })
    },
    cq: [
      Q('Wofür steht 2470?', ['Zweifelhafte Forderungen', 'Forderungen a. LL', 'Sonstige Forderungen', 'Vorsteuer'], 0, '2470 Zweifelhafte Forderungen.'),
      Q('Mit welchem Betrag wird umgebucht?', ['brutto', 'netto', 'nur die USt', 'gar nicht'], 0, 'Der volle Forderungsbetrag (brutto).'),
      Q('Was ist ein Grund für „uneinbringlich“?', ['fruchtlos gepfändet', 'Mahnung verschickt', 'Rechnung noch nicht fällig', 'Kunde hat Urlaub'], 0, 'Fruchtlos gepfändet, mangels Masse abgewiesen, verjährt.')
    ],
    sum: ['Drei Gruppen: einwandfrei (Nennbetrag) · zweifelhaft (wahrscheinlicher Wert) · uneinbringlich (voll abschreiben).', 'Zweifelhaft z. B. Insolvenzantrag, erfolglose Mahnungen; uneinbringlich z. B. mangels Masse abgewiesen, fruchtlos gepfändet, verjährt.', 'Umbuchung: 2470 an 2400 (bzw. 24001) – brutto, aus Gründen der Bilanzklarheit.', 'Die USt wird erst beim endgültigen Ausfall korrigiert.']
  });

  K.add('k5-535b', '5.3.5 b', 'Forderungsausfall: abschreiben, Quote und spätere Zahlung', {
    g: '5.3', topic: 'lg5-ford', steps: [2, 3], tasks: ['o-350', 'o-352', 'o-s21', 'o-25-4', 'o-23-5'], place: 'online', covers: ['535-ausfall', '535-5455'],
    s: `
## hook | Einstieg
| place online; actor lena lena x=330; actor schulz schulz x=1290 face=l
Das Insolvenzverfahren der Trattoria ist abgeschlossen. Der Insolvenzverwalter zahlt eine Quote von 40 Prozent. | say schulz "40 % Quote."
Von 11.900 € kommen also nur 4.760 €. Der Rest ist verloren. | ~money schulz lena "4.760 €"; mood lena worried
Und dann das: Ein anderer Kunde, dessen Forderung schon abgeschrieben war, zahlt plötzlich doch. Wie bucht man das? | think lena "Doch noch Geld?"

## intro | Worum geht es?
| place board
Heute lernst du, wie man einen Forderungsausfall abschreibt, mit und ohne Quote, und was passiert, wenn später doch noch Geld kommt. | title "5.3.5 b" "Forderungsausfall" "6951 · 4800 · 5455"
Drei Konten sind wichtig. | clear; term "6951" "Abschreibungen auf Forderungen – immer NETTO" at=L w=1150; ~term "4800" "Umsatzsteuer – wird beim Ausfall im SOLL korrigiert"; ~term "5455" "Erträge aus abgeschriebenen Forderungen"

## explain | Einfach erklärt
| place board; pose teacher point
Steht der Ausfall fest, schreibst du den Nettobetrag ab. Die Umsatzsteuer darin holst du vom Finanzamt zurück. Darum steht #4800 im Soll. | book 6951 4800 an 2470 at=L w=1150 title="Ausfall: 6951 (netto) + 4800 (USt) an 2470 (brutto)"
Kommt eine Quote, ist das Geld brutto. Nur der ausgefallene Teil wird abgeschrieben. | book 2800 6951 4800 an 2470 at=BL w=1150 title="Quote: 2800 (Quote brutto) + 6951 + 4800 an 2470"
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz rechnet: 40 Prozent von 11.900 € sind 4.760 €. Die kommen per Bank. | calc "11.900 € × 40 % = 4.760 € (Bank)" at=C w=600
Ausgefallen sind 60 Prozent, also 7.140 € brutto. Netto sind das 6.000 €, Umsatzsteuer 1.140 €. | calc+ "Ausfall: 11.900 € − 4.760 € = 7.140 € brutto"; calc+ "netto 6.000 € · USt 1.140 €"
Ein Jahr später: Ein anderer Kunde, dessen Forderung längst abgeschrieben ist, zahlt 5.950 €. | money lena schulz "5.950 €"; mood lena happy
Weil wieder Geld kommt, lebt auch die Umsatzsteuer wieder auf. 5.000 € sind Ertrag, 950 € Umsatzsteuer. | say schulz "USt lebt wieder auf!"

## example | Beispiel mit echten Zahlen
| place board; table "Fall|Buchung" at=T w=1150 id=te
Endgültiger Ausfall ohne Quote, 11.900 €: #6951 10.000 € und #4800 1.900 € an #2470 11.900 €. | row+ "Ausfall ganz|6951 10.000 / 4800 1.900 an 2470 11.900" id=te
Quote 40 Prozent: #2800 4.760 €, #6951 6.000 €, #4800 1.140 € an #2470 11.900 €. | row+ "Quote 40 %|2800 4.760 / 6951 6.000 / 4800 1.140 an 2470 11.900" id=te
Zahlung auf abgeschriebene Forderung, 5.950 €: #2800 an #5455 5.000 € und #4800 950 €. | row+ "spätere Zahlung|2800 5.950 an 5455 5.000 / 4800 950" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So rechnest du eine Quote" at=L w=1150
Schritt eins: Quote vom Bruttobetrag: 11.900 € mal 40 Prozent gleich 4.760 €. | list+ "Quote = brutto × % (4.760 €)" style=num
Schritt zwei: Ausfall brutto: 11.900 € minus 4.760 € gleich 7.140 €. | list+ "Ausfall brutto = Forderung − Quote (7.140 €)" style=num
Schritt drei: Netto und Umsatzsteuer trennen: 7.140 € durch 1,19 gleich 6.000 €, Umsatzsteuer 1.140 €. | list+ "÷ 1,19 → 6.000 € netto (6951) + 1.140 € USt (4800)" style=num
Schritt vier: Probe: 4.760 plus 6.000 plus 1.140 gleich 11.900. | list+ "Probe: Soll = Haben = 11.900 €" style=num

## booking | Buchungssätze und Konten
| place board
Quote: #2800 4.760 €, #6951 6.000 €, #4800 1.140 € an #2470 11.900 €. | book 2800=4.760 6951=6.000 4800=1.140 an 2470=11.900 at=L w=1150 id=b1 title="Quote 40 % (Skript S. 22)"
Spätere Zahlung: #2800 5.950 € an #5455 5.000 € und #4800 950 €. #4800 steht jetzt im Haben, die Steuerschuld lebt wieder auf. | book 2800=5.950 an 5455=5.000 4800=950 at=BL w=1150 id=b2 title="Zahlung auf abgeschriebene Forderung"
Nicht #2470, denn die Forderung ist ja schon ausgebucht. | note "Spätere Zahlung → 5455, nicht 2470!" at=L w=1150 id=b1 color=red
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: brutto abschreiben. Auf #6951 kommt immer der Nettobetrag. | note "6951 immer NETTO" at=L w=1150 id=n1 color=red
Fehler zwei: die Quote vom Nettobetrag rechnen. Die Quote bezieht sich auf die Bruttoforderung. | note "Quote vom BRUTTObetrag" at=BL w=1150 id=n2 color=red
Fehler drei: bei der späteren Zahlung #2470 buchen. Richtig sind #5455 und #4800. | note "spätere Zahlung: 5455 + 4800" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Endgültiger Ausfall: #6951 netto und #4800 Umsatzsteuer an #2470 brutto. | list+ "Ausfall: 6951 (netto) + 4800 an 2470 (brutto)"
Mit Quote: zusätzlich #2800 mit der Quote brutto, abgeschrieben wird nur der Rest. | list+ "Quote: 2800 (brutto) + 6951 + 4800 an 2470"
Zahlung auf abgeschriebene Forderung: #2800 an #5455 netto und #4800, weil die Umsatzsteuer wieder auflebt. | list+ "später: 2800 an 5455 (netto) + 4800 (USt lebt auf)"
?? q3
`,
    q: {
      q1: Q('Nr. 349: Forderung 5.950 € brutto (bereits auf 2470) wird endgültig uneinbringlich. Buchung?', ['6951 5.000 / 4800 950 an 2470 5.950', '6951 an 2470 5.950', '6951 5.950 / 4800 950 an 2470 6.900', '4800 an 2470 950'], 0,
        'Abgeschrieben wird netto: 5.950 durch 1,19 gleich 5.000 €. Die Umsatzsteuer von 950 € wird korrigiert, #4800 im Soll.',
        ['', 'Abschreibung immer netto – die USt wird getrennt korrigiert.', 'Soll und Haben müssen gleich sein – 5.950 € brutto.', 'Der Nettobetrag fehlt.'],
        { calc: ['5.950 € ÷ 1,19 = 5.000 € netto', '5.950 € − 5.000 € = 950 € USt'],
          twin: Q('Nr. 350: Forderung 1.190 € (auf 2470). 50 % kommen per Bank, der Rest ist uneinbringlich. Buchung?', ['2800 595 / 6951 500 / 4800 95 an 2470 1.190', '2800 595 / 6951 595 an 2470 1.190', '2800 500 / 6951 500 / 4800 190 an 2470 1.190', '6951 1.000 / 4800 190 an 2470 1.190'], 0, '50 % von 1.190 = 595 € Bank; Rest 595 € brutto = 500 € netto + 95 € USt.', [], { calc: ['1.190 € × 50 % = 595 €', '595 € ÷ 1,19 = 500 € netto · 95 € USt'] }) }),
      q2: Q('Nr. 352: Auf eine bereits abgeschriebene Forderung erhalten wir 1.785 € per Bank. Buchung?', ['2800 1.785 an 5455 1.500 / 4800 285', '2800 an 2470 1.785', '2800 an 5455 1.785', '2800 1.785 an 5430 1.500 / 4800 285'], 0,
        'Die Forderung ist schon ausgebucht. Der Nettobetrag von 1.500 € ist Ertrag aus abgeschriebenen Forderungen, #5455. Die Umsatzsteuer von 285 € lebt wieder auf, #4800 im Haben.',
        ['', '2470 ist schon ausgebucht.', 'Die USt fehlt – sie lebt wieder auf.', '5430 ist für sonstige Erträge wie Kassenüberschüsse. Hier: 5455.'],
        { calc: ['1.785 € ÷ 1,19 = 1.500 € netto', '1.785 € − 1.500 € = 285 € USt'],
          twin: Q('Abgeschriebene Forderung: Wir erhalten nachträglich 5.950 €. Buchung?', ['2800 5.950 an 5455 5.000 / 4800 950', '2800 an 2470 5.950', '2800 5.950 an 5455 5.950', '2800 5.950 an 2400 5.950'], 0, 'Ertrag netto + USt lebt auf.') }),
      q3: Q('Prüfung 2023, 5.3: Forderung 6.722,50 € (auf 2470). Nach der Insolvenz kommen nur 22 % per Bank. Buchung?', ['2800 1.478,95 / 6951 4.406,34 / 4800 837,21 an 2470 6.722,50', '2800 1.478,95 / 6951 5.243,55 an 2470 6.722,50', '2800 1.478,95 / 6951 4.406,34 an 2470 5.885,29', '6951 5.649,16 / 4800 1.073,34 an 2470 6.722,50'], 0,
        '22 Prozent von 6.722,50 € sind 1.478,95 € Bank. Ausfall brutto: 5.243,55 €. Netto: geteilt durch 1,19 gleich 4.406,34 €, Umsatzsteuer 837,21 €.',
        ['', 'Der Ausfall ist brutto – netto und USt müssen getrennt werden.', 'Soll und Haben müssen 6.722,50 € ergeben.', 'Die Quote von 22 % fehlt.'],
        { kind: 'exam', calc: ['6.722,50 € × 22 % = 1.478,95 € (Bank)', '6.722,50 € − 1.478,95 € = 5.243,55 € Ausfall brutto', '5.243,55 € ÷ 1,19 = 4.406,34 € netto (6951)', '5.243,55 € − 4.406,34 € = 837,21 € USt (4800)'],
          twin: Q('Skript S. 22: Forderung 11.900 €, Quote 40 %. Buchung?', ['2800 4.760 / 6951 6.000 / 4800 1.140 an 2470 11.900', '2800 4.760 / 6951 7.140 an 2470 11.900', '2800 4.000 / 6951 6.000 / 4800 1.900 an 2470 11.900', '6951 10.000 / 4800 1.900 an 2470 11.900'], 0, 'Quote brutto 4.760 €; Ausfall 7.140 € = 6.000 € netto + 1.140 € USt.', [], { calc: ['11.900 € × 40 % = 4.760 €', '7.140 € ÷ 1,19 = 6.000 €'] }) })
    },
    cq: [
      Q('Warum steht 4800 beim Ausfall im Soll?', ['Die USt wird vom Finanzamt erstattet – die Steuerschuld sinkt.', 'Weil es ein Aufwand ist.', 'Weil Geld kommt.', 'Zufall.'], 0, 'Kein Entgelt → keine USt-Schuld → Korrektur im Soll.'),
      Q('Warum steht 4800 bei der späteren Zahlung im Haben?', ['Die USt-Schuld lebt wieder auf (vereinnahmtes Entgelt).', 'Weil es Vorsteuer ist.', 'Weil 5455 im Soll steht.', 'Es steht gar nicht da.'], 0, 'Nr. 352: vereinnahmtes Entgelt → USt-Schuld.'),
      Q('Abschreibung auf 6951: netto oder brutto?', ['netto', 'brutto', 'halb', 'egal'], 0, 'Immer netto.'),
      Q('Prüfung 2025: Nachlass 30 % auf 6.545 €, Rest kommt per Bank. Wie viel kommt?', ['4.581,50 €', '1.963,50 €', '6.545,00 €', '3.850,00 €'], 0, '70 % von 6.545 € = 4.581,50 €.', [], { calc: ['6.545 € × 70 % = 4.581,50 €'] })
    ],
    sum: ['Endgültiger Ausfall: 6951 (netto) + 4800 (USt) an 2470 (brutto).', 'Quote: Bank (Quote, brutto) + 6951 (netto Ausfall) + 4800 (USt Ausfall) an 2470.', 'Quote vom Bruttobetrag rechnen; Ausfall ÷ 1,19 = netto.', 'Zahlung auf abgeschriebene Forderung: 2800 an 5455 (netto) + 4800 (USt lebt wieder auf).', 'Prüfung 2025 (Manz OHG) ist mehrdeutig formuliert – beide Wege werden akzeptiert, Lehrer fragen.']
  });
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
