/* RW GLN Coach – Kapitel 5 als Erklärvideos: 5.4 Bewertung der Schulden, 5.5 Gliederung der Bilanz und Rücklagen, 5.6 Gliederung der GuV.
 * Quellen: Skript S. 23–28, Lösungen Nr. 359–378, FOS-Prüfungen 2014 (4.2–4.4) und 2015 (4.2.2), Abschlussprüfung 2024 (Aufgabe 4),
 * IKR-Blatt (§ 266, § 275). Widersprüche (GuV-Fassung, Rücklagen) werden im Video genannt und nicht entschieden. */
(function (RW) {
  'use strict';
  const K = RW.K5, P = RW.Gen.parts, ch = P.ch, bk = P.bk, num = P.num;
  function Q(q, o, a, why, wrong, extra) { return Object.assign({ q: q, o: o, a: a, why: why, wrong: wrong || [] }, extra || {}); }

  /* ====================================================================================================================
   * 5.4 BEWERTUNG DER SCHULDEN
   * ==================================================================================================================== */
  K.add('k5-54a', '5.4 a', 'Höchstwertprinzip und Fremdwährung umrechnen', {
    g: '5.4', topic: 'lg5-fw', steps: [0, 1], tasks: ['o-359'], place: 'bank', covers: ['54-hwp', '54-dkmk'],
    s: `
## hook | Einstieg
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380; prop g globe x=820 y=720 label="USD"
Holzform kauft Fremdbauteile in den USA, auf Rechnung: 15.000 US-Dollar. | say lena "15.000 Dollar?"
Wie viel ist das in Euro? Das hängt vom Kurs ab, und der ändert sich jeden Tag. | say weber "Der Kurs schwankt."
Mit welchem Wert steht diese Schuld in der Bilanz? | think lena "Welcher Kurs gilt?"

## intro | Worum geht es?
| place board
Heute geht es um die Bewertung von Schulden: das Höchstwertprinzip und das Umrechnen von Fremdwährung. | title "5.4 a" "Höchstwertprinzip und Fremdwährung" "DKMK · Euro = Fremdwährung ÷ Kurs"
Zwei Werkzeuge brauchst du. | clear; term "HWP" "Schulden: von zwei möglichen Werten der höhere" at=L w=1150; ~term "DKMK" "Devisenkassamittelkurs = Mittelwert aus Geld- und Briefkurs"

## explain | Einfach erklärt
| place board; pose teacher point
Bei Schulden ist Vorsicht umgekehrt: Lieber zu hoch als zu niedrig. Von zwei möglichen Werten nimmst du den höheren. Das ist das Höchstwertprinzip. | note "Vermögen → NWP (niedriger) · Schulden → HWP (höher)" at=L w=1150 id=n1 color=yellow
Fremdwährung rechnest du mit dem Devisenkassamittelkurs in Euro um. Er ist der Mittelwert aus Geldkurs und Briefkurs. | calc "DKMK = (Geldkurs + Briefkurs) ÷ 2" at=BL w=1150 id=c1
Der Kurs sagt, wie viel Dollar man für einen Euro bekommt. Deshalb teilst du: Euro gleich Fremdwährung geteilt durch Kurs. | calc+ "!Euro = Fremdwährungsbetrag ÷ Kurs" id=c1
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Beim Kauf steht der Kurs bei 1,3580 Dollar pro Euro. Frau Schulz teilt: 15.000 durch 1,3580. | calc "15.000 USD ÷ 1,3580 = 11.045,66 €" at=C w=600
Die Schuld wird mit 11.045,66 € gebucht. | say schulz "6010 an 4400"
Am 31. Dezember steht der Kurs bei 1,3450. Jetzt ist die Schuld 11.152,42 € wert, mehr als vorher! | calc+ "31.12.: 15.000 ÷ 1,3450 = 11.152,42 €"; mood lena surprised
Gestiegene Schuld heißt: Holzform muss mehr bezahlen. Ein Verlust von 106,76 €, noch nicht realisiert. | calc+ "!Verlust: 11.152,42 € − 11.045,66 € = 106,76 €"; say lena "Gestiegen = schlecht!"

## example | Beispiel mit echten Zahlen
| place board; table "Zeitpunkt|Kurs USD/€|Euro-Wert|Ergebnis" at=T w=1150 id=te
Zugang: Kurs 1,3580, Wert 11.045,66 €. | row+ "Zugang|1,3580|11.045,66 €|–" id=te
Variante b: Kurs am 31. Dezember 1,3450, Wert 11.152,42 €: Verlust 106,76 €. | row+ "31.12. (b)|1,3450|11.152,42 €|Verlust 106,76 €" id=te
Variante c: Kurs 1,3760, Wert 10.901,16 €: Gewinn 144,50 €. Beides nicht realisiert. | row+ "31.12. (c)|1,3760|10.901,16 €|Gewinn 144,50 €" id=te
Merke: Steigt der Kurs, sinkt der Euro-Wert der Schuld. Fällt der Kurs, steigt die Schuld. | note "Kurs ↑ → Schuld in € ↓ · Kurs ↓ → Schuld in € ↑" at=370,520 w=1150 color=blue

## steps | Schritt für Schritt
| place board; pose teacher point; list "So rechnest du" at=L w=1150
Schritt eins: DKMK nehmen, im Zweifel Geld- und Briefkurs mitteln. | list+ "DKMK bestimmen" style=num
Schritt zwei: Euro-Wert beim Zugang: Betrag durch Kurs. | list+ "Zugang: Betrag ÷ Kurs" style=num
Schritt drei: Euro-Wert am 31. Dezember: Betrag durch den Stichtagskurs. | list+ "31.12.: Betrag ÷ Stichtagskurs" style=num
Schritt vier: Vergleichen. Höher heißt Verlust, niedriger heißt Gewinn. Was du buchen darfst, hängt von der Restlaufzeit ab. | list+ "Vergleich → Verlust/Gewinn → Restlaufzeit entscheidet (5.4 b, c)" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 4400 at=R w=520
Zugang auf Ziel: #6010 Aufwendungen für Fremdbauteile an #4400, 11.045,66 €. | book 6010=11.045,66 an 4400=11.045,66 at=L w=600 id=b1 title="Zugang (Nr. 359)"; post t1 H "6010" 11.045,66 mark=new
Bei einem langfristigen Darlehen hieße der Zugang #2800 an #4250. | book 2800 an 4250 at=BL w=600 id=b2 title="Darlehen > 1 Jahr"
Am Jahresende wird abgeschlossen: #4400 an #8010 oder #4250 an #8010. | book 4400 an 8010 at=L w=600 id=b1 title="Abschluss"
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: den Kurs malnehmen statt teilen. Bei Mengennotierung wird geteilt. | calc "✗ 15.000 × 1,3580 = 20.370 €" at=L w=560 id=w1; no w1; ~calc "✓ 15.000 ÷ 1,3580 = 11.045,66 €" at=R w=560 id=r1; ~ok r1
Fehler zwei: Gewinn und Verlust verwechseln. Bei einer Schuld ist „gestiegen“ schlecht, also ein Verlust. | note "Schuld gestiegen = Verlust · Schuld gesunken = Gewinn" at=BL w=1150 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Schulden: Höchstwertprinzip, von zwei möglichen Werten der höhere. | list+ "Schulden → HWP"
Umrechnung mit dem Devisenkassamittelkurs: Euro gleich Fremdwährung geteilt durch Kurs. | list+ "Euro = Fremdwährung ÷ DKMK"
Schuld in Euro gestiegen: nicht realisierter Verlust. Gesunken: nicht realisierter Gewinn. | list+ "gestiegen = Verlust · gesunken = Gewinn"
?? q3
`,
    q: {
      q1: Q('Wie rechnest du 15.000 USD bei einem Kurs von 1,3580 USD/€ in Euro um?', ['15.000 ÷ 1,3580', '15.000 × 1,3580', '15.000 − 1,3580', '1,3580 ÷ 15.000'], 0,
        'Der Kurs sagt, wie viele Dollar ein Euro kostet. Also teilen: 15.000 geteilt durch 1,3580 gleich 11.045,66 €.',
        ['', 'Malnehmen ergibt 20.370 € – viel zu viel.', 'Subtrahieren ergibt keinen Sinn.', 'Umgedreht.'],
        { calc: ['15.000 USD ÷ 1,3580 USD/€ = 11.045,66 €'], twin: Q('25.000 CHF bei 1,6250 CHF/€. Euro-Wert?', ['15.384,62 €', '40.625,00 €', '16.250,00 €', '25.000,00 €'], 0, '25.000 ÷ 1,6250 = 15.384,62 €.', [], { calc: ['25.000 ÷ 1,6250 = 15.384,62 €'] }) }),
      q2: Q('Nr. 359 c: Zugangswert 11.045,66 €. Am 31.12. Kurs 1,3760 USD/€. Was ist passiert?', ['nicht realisierter Gewinn von 144,50 €', 'nicht realisierter Verlust von 144,50 €', 'Verlust von 106,76 €', 'nichts'], 0,
        '15.000 geteilt durch 1,3760 ergibt 10.901,16 €. Die Schuld ist um 144,50 € gesunken, also ein nicht realisierter Gewinn.',
        ['', 'Die Schuld ist gesunken – das ist gut, also Gewinn.', '106,76 € war Variante b mit Kurs 1,3450.', 'Der Euro-Wert hat sich geändert.'],
        { calc: ['15.000 ÷ 1,3760 = 10.901,16 €', '11.045,66 € − 10.901,16 € = 144,50 € (Schuld gesunken → Gewinn)'],
          twin: Q('Zugang 15.000 USD bei 1,3580 (11.045,66 €). Am 31.12. Kurs 1,3450. Ergebnis?', ['Verlust 106,76 €', 'Gewinn 106,76 €', 'Gewinn 144,50 €', 'kein Ergebnis'], 0, '15.000 ÷ 1,3450 = 11.152,42 € → Schuld gestiegen um 106,76 € → Verlust.', [], { calc: ['15.000 ÷ 1,3450 = 11.152,42 €', '11.152,42 € − 11.045,66 € = 106,76 €'] }) }),
      q3: Q('Prüfungsfrage: Was ist der Devisenkassamittelkurs?', ['der Mittelwert aus Geld- und Briefkurs', 'der höchste Kurs des Jahres', 'der Kurs beim Kauf', 'der Kurs der Zentralbank vom 1.1.'], 0,
        'Der Devisenkassamittelkurs ist der Mittelwert aus Geldkurs und Briefkurs. Mit ihm werden Fremdwährungsposten bewertet.',
        ['', 'Mit Höchstkursen wird nicht gerechnet.', 'Der Kurs beim Kauf ist nur der Zugangskurs.', 'Es gilt der Kurs am jeweiligen Tag.'],
        { kind: 'exam', twin: Q('Geldkurs 1,3550, Briefkurs 1,3610. DKMK?', ['1,3580', '1,3550', '1,3610', '2,7160'], 0, '(1,3550 + 1,3610) ÷ 2 = 1,3580.', [], { calc: ['(1,3550 + 1,3610) ÷ 2 = 1,3580'] }) })
    },
    cq: [
      Q('Welches Prinzip gilt für Schulden?', ['Höchstwertprinzip', 'Niederstwertprinzip', 'Realisationsprinzip', 'Stetigkeit'], 0, 'Von zwei Werten der höhere.'),
      Q('Kurs USD/€ steigt. Was passiert mit dem Euro-Wert einer Dollarschuld?', ['er sinkt', 'er steigt', 'er bleibt', 'er verdoppelt sich'], 0, 'Mehr Dollar pro Euro → weniger Euro nötig.'),
      Q('Welches Konto nimmt Kursverluste auf?', ['6940 Sonstige Aufwendungen', '5430 Sonstige Erträge', '7510 Zinsaufwendungen', '6010'], 0, '6940 (Kursverluste), 5430 (Kursgewinne).')
    ],
    sum: ['Schulden: Höchstwertprinzip – von zwei möglichen Werten der höhere (stille Reserven).', 'Fremdwährung zum Devisenkassamittelkurs (Mittel aus Geld- und Briefkurs).', 'Mengennotierung: Euro = Fremdwährung ÷ Kurs (nicht malnehmen!).', 'Schuld in Euro gestiegen = nicht realisierter Verlust; gesunken = nicht realisierter Gewinn.', 'Was gebucht wird, entscheidet die Restlaufzeit (> 1 Jahr / ≤ 1 Jahr).']
  });

  K.add('k5-54b', '5.4 b', 'Fremdwährungsdarlehen: Restlaufzeit über ein Jahr', {
    g: '5.4', topic: 'lg5-fw', steps: [2], tasks: [], place: 'bank', covers: ['54-lang'],
    s: `
## hook | Einstieg
| place bank; actor weber weber x=1250 face=l; actor lena lena x=380; prop g globe x=820 y=720 label="CHF"
Holzform nimmt für eine neue Halle ein Darlehen bei einer Schweizer Bank auf: 100.000 Franken, Laufzeit drei Jahre. | say weber "100.000 CHF, 3 Jahre."
Am 1. Oktober wird ausgezahlt. Der Kurs: 1,6000 Franken pro Euro. | ~money weber lena "62.500 €"
Was passiert am 31. Dezember, wenn sich der Kurs ändert? | think lena "Und wenn der Kurs fällt?"

## intro | Worum geht es?
| place board
Heute: Fremdwährungsschulden mit einer Restlaufzeit von mehr als einem Jahr, also langfristige Darlehen. | title "5.4 b" "Restlaufzeit über ein Jahr" "Höchstwertprinzip · 4250 · 6940 · 7510"
Hier gilt streng das Höchstwertprinzip. | clear; note "Restlaufzeit > 1 Jahr: der HÖHERE Wert aus Zugang und Stichtag" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point
Am 31. Dezember vergleichst du den Wert beim Zugang mit dem Wert am Stichtag. Angesetzt wird der höhere. | table "am 31.12. ist der Wert …|Ansatz|Buchung" "gestiegen|neuer, höherer Wert|6940 an 4250 (Differenz)" "gesunken|alter, höherer Wert|keine Buchung" at=T w=1150 id=tl
Gestiegen heißt Verlust. Der wird gebucht, weil nicht realisierte Verluste ausgewiesen werden müssen. | hlrow tl 1
Gesunken heißt Gewinn. Der wird nicht gebucht, nicht realisierte Gewinne dürfen nicht ausgewiesen werden. So bleibt das Imparitätsprinzip gewahrt. | hlrow tl 2
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Zugang: 100.000 Franken durch 1,6000 gleich 62.500 €. | calc "Zugang: 100.000 CHF ÷ 1,6000 = 62.500 €" at=C w=640
31. Dezember, Kurs 1,5625: 100.000 durch 1,5625 gleich 64.000 €. Die Schuld ist gestiegen. | calc+ "31.12.: 100.000 CHF ÷ 1,5625 = 64.000 € → gestiegen"; mood lena worried
Frau Schulz bucht den Kursverlust von 1.500 €. | calc+ "!Verlust 1.500 € → 6940 an 4250"; say schulz "Verlust muss rein."
Und wenn der Kurs auf 1,6500 gestiegen wäre? Dann wäre die Schuld nur noch 60.606,06 € wert. Gebucht würde nichts, es blieben 62.500 €. | say schulz "Gewinn bleibt draußen."

## example | Beispiel mit echten Zahlen
| place board; table "Kurs CHF/€|Euro-Wert|Ansatz|Buchung" at=T w=1150 id=te
Zugang bei 1,6000: 62.500 €. | row+ "Zugang 1,6000|62.500 €|62.500 €|2800 an 4250" id=te
Am Stichtag 1,5625: 64.000 €, angesetzt 64.000 €, Buchung #6940 an #4250, 1.500 €. | row+ "31.12. 1,5625|64.000 €|64.000 €|6940 an 4250 1.500 €" id=te
Am Stichtag 1,6500: 60.606,06 €, angesetzt bleiben 62.500 €, keine Buchung. | row+ "31.12. 1,6500|60.606,06 €|62.500 €|keine Buchung" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Euro-Wert beim Zugang und am Stichtag ausrechnen. | list+ "Zugangswert und Stichtagswert" style=num
Schritt zwei: Höheren Wert nehmen. | list+ "höherer Wert (HWP)" style=num
Schritt drei: Ist der Stichtagswert höher, die Differenz buchen: #6940 an #4250. Sonst nichts. | list+ "höher → 6940 an 4250 · niedriger → nichts" style=num
Schritt vier: Zinsen abgrenzen: Prozent mal Monate durch 12 mal Fremdwährungsbetrag, geteilt durch den Kurs. | list+ "Zinsen: % × Monate/12 × Betrag ÷ DKMK → 7510 an 4890" style=num

## booking | Buchungssätze und Konten
| place board
Kursverlust: #6940 an #4250, 1.500 €. | book 6940=1.500 an 4250=1.500 at=L w=1150 title="31.12. Kursverlust"
Zinsen: 4 Prozent für Oktober bis Dezember, bezahlt im neuen Jahr. 4 Prozent mal 3 durch 12 mal 100.000 Franken sind 1.000 Franken, durch 1,5625 gleich 640 €. | calc "4 % × 3/12 × 100.000 CHF = 1.000 CHF ÷ 1,5625 = 640 €" at=BL w=1150 id=cz
Buchung: #7510 an #4890, 640 €. Und am Ende wird das Darlehen abgeschlossen: #4250 an #8010. | book 7510=640 an 4890=640 at=BL w=1150 id=cz title="31.12. Zinsen (Aufwand alt, Zahlung neu)"
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: bei mehr als einem Jahr einen Kursgewinn buchen. Das verbietet das Höchstwertprinzip. | book 4250 an 5430 at=L w=560 id=w1 title="> 1 Jahr: Gewinn buchen"; no w1; ~note "> 1 Jahr: Kursgewinn → keine Buchung" at=R w=560 color=green
Fehler zwei: #4400 und #4250 verwechseln. #4250 ist das langfristige Darlehen, #4400 die Lieferantenschuld. | note "4250 Darlehen (lang) · 4400 Lieferant (kurz)" at=BL w=1150 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Restlaufzeit über ein Jahr: Höchstwertprinzip, der höhere Wert aus Zugang und Stichtag. | list+ "> 1 Jahr: höherer Wert (HWP)"
Wert gestiegen: #6940 an #4250 mit der Differenz. Wert gesunken: keine Buchung. | list+ "gestiegen: 6940 an 4250 · gesunken: nichts"
Zinsen: Prozent mal Monate durch 12 mal Betrag, durch den Kurs. Buchung #7510 an #4890. | list+ "Zinsen: 7510 an 4890"
?? q3
`,
    q: {
      q1: Q('Darlehen in Fremdwährung, Restlaufzeit 3 Jahre. Am 31.12. ist der Euro-Wert gesunken. Buchung?', ['keine Buchung', '4250 an 5430', '6940 an 4250', '4250 an 2800'], 0,
        'Bei mehr als einem Jahr gilt das Höchstwertprinzip: Der alte, höhere Wert bleibt. Der nicht realisierte Gewinn wird nicht gebucht.',
        ['', 'Einen nicht realisierten Gewinn darfst du hier nicht buchen.', 'Das wäre richtig, wenn der Wert GESTIEGEN wäre.', 'Es wird nichts zurückgezahlt.'],
        { twin: Q('Darlehen > 1 Jahr: Euro-Wert am 31.12. um 800 € gestiegen. Buchung?', ['6940 an 4250 800 €', 'keine Buchung', '4250 an 5430 800 €', '7510 an 4250 800 €'], 0, 'Gestiegen = Verlust → muss gebucht werden: 6940 an 4250.') }),
      q2: Q('100.000 CHF, Zugang zu 1,6000 (62.500 €). Am 31.12. Kurs 1,5625. Restlaufzeit 3 Jahre. Buchung?', ['6940 an 4250 1.500 €', 'keine Buchung', '4250 an 5430 1.500 €', '6940 an 4250 64.000 €'], 0,
        '100.000 durch 1,5625 ergibt 64.000 €. Die Schuld ist um 1.500 € gestiegen. Verlust buchen: #6940 an #4250, 1.500 €.',
        ['', 'Gestiegene Schulden müssen ausgewiesen werden.', 'Die Schuld ist gestiegen – das ist kein Gewinn.', 'Gebucht wird nur die Differenz.'],
        { calc: ['100.000 ÷ 1,5625 = 64.000 €', '64.000 € − 62.500 € = 1.500 € → 6940 an 4250'],
          twin: Q('Gleiches Darlehen, Kurs am 31.12. 1,6500 (60.606,06 €). Ansatz?', ['62.500 € – keine Buchung', '60.606,06 €', '64.000 €', '61.553,03 €'], 0, 'Gesunken → höherer Wert bleibt (62.500 €), keine Buchung.') }),
      q3: Q('Prüfungsfrage: Zinsen 4 % p. a. auf 100.000 CHF für Oktober bis Dezember, Zahlung im neuen Jahr, DKMK 31.12.: 1,5625 CHF/€. Buchung am 31.12.?', ['7510 an 4890 640 €', '7510 an 4890 1.000 €', '7510 an 4250 640 €', '7510 an 4890 2.560 €'], 0,
        '4 Prozent mal 3 durch 12 mal 100.000 Franken sind 1.000 Franken. Geteilt durch 1,5625 ergibt 640 €. Aufwand alt, Zahlung neu: #7510 an #4890.',
        ['', '1.000 sind Franken, nicht Euro – erst umrechnen.', 'Zinsen sind keine Darlehensschuld.', 'Das wären 4 % für ein ganzes Jahr in Euro.'],
        { kind: 'exam', calc: ['4 % × 3/12 × 100.000 CHF = 1.000 CHF', '1.000 CHF ÷ 1,5625 = 640 €'],
          twin: Q('Zinsen 6 % p. a. auf 50.000 USD für 2 Monate, DKMK 1,2500 USD/€. Abgrenzung?', ['400 €', '500 €', '3.000 €', '625 €'], 0, '6 % × 2/12 × 50.000 = 500 USD ÷ 1,25 = 400 €.', [], { calc: ['6 % × 2/12 × 50.000 USD = 500 USD', '500 ÷ 1,2500 = 400 €'] }) })
    },
    cq: [
      Q('Welches Konto ist das langfristige Darlehen?', ['4250', '4400', '4890', '2800'], 0, '4250 Langfristige Bankverbindlichkeiten.'),
      Q('Warum wird bei > 1 Jahr kein Kursgewinn gebucht?', ['Höchstwertprinzip: der höhere Wert bleibt; nicht realisierte Gewinne nicht ausweisen.', 'Weil es zu wenig ist.', 'Weil die Bank es verbietet.', 'Weil es Zinsen sind.'], 0, 'HWP + Imparität.'),
      Q('Wird bei > 1 Jahr das Imparitätsprinzip gewahrt?', ['Ja – Verluste gebucht, Gewinne nicht.', 'Nein, durchbrochen.', 'Nur bei Gewinnen.', 'Es gilt nicht.'], 0, 'Gewahrt.')
    ],
    practice: { id: 'k5p-54b', title: 'Darlehen in Fremdwährung', source: 'Aufgabe wie in der Prüfung (Skript S. 24)', level: 3,
      text: 'Am 1.10. nimmt die Holzform GmbH ein Darlehen über 100.000 CHF auf (Laufzeit 3 Jahre), Kurs bei Auszahlung 1,6000 CHF/€. Zinsen 4 % p. a., zahlbar jährlich nachträglich. DKMK am 31.12.: 1,5625 CHF/€.',
      parts: [num('Euro-Wert beim Zugang', 62500), num('Euro-Wert am 31.12.', 64000), bk('Bewertung am 31.12.', [['S', '6940', 1500], ['H', '4250', 1500]]), num('Zinsabgrenzung in € (Oktober–Dezember)', 640), bk('Zinsabgrenzung am 31.12.', [['S', '7510', 640], ['H', '4890', 640]])],
      hints: ['Euro = CHF ÷ Kurs', '> 1 Jahr: höherer Wert → Differenz 6940 an 4250', 'Zinsen: 4 % × 3/12 × 100.000 CHF ÷ 1,5625'], explain: '62.500 € → 64.000 € → 6940 an 4250 1.500 €; Zinsen 1.000 CHF ÷ 1,5625 = 640 € → 7510 an 4890.' },
    sum: ['Restlaufzeit > 1 Jahr (Darlehen, Zugang 2800 an 4250): Höchstwertprinzip.', 'Wert gestiegen → 6940 an 4250 (Differenz); gesunken → keine Buchung.', 'Imparitätsprinzip gewahrt: Verluste gebucht, Gewinne nicht.', 'Zinsen: % × Monate/12 × Fremdwährungsbetrag ÷ DKMK → 7510 an 4890.', 'Abschluss: 4250 an 8010.']
  });

  K.add('k5-54c', '5.4 c', 'Restlaufzeit bis ein Jahr und das Imparitätsprinzip', {
    g: '5.4', topic: 'lg5-fw', steps: [3, 4], tasks: ['o-359', 'o-360', 'o-362', 'o-372', 'o-378', 'o-fos14-4', 'o-fos15-422', 'o-24-4'], place: 'warehouse', covers: ['54-kurz'],
    s: `
## hook | Einstieg
| place warehouse; actor tom tom x=380; prop t truck x=1050 label="Import" color=#3d7bd9; prop b boxes x=640 label="CZK"
Holzform kauft Holz in Tschechien, auf Ziel, zahlbar in drei Monaten: 683.550 Kronen. | say tom "Holz aus Tschechien!"
Beim Zugang wurden 24.723,75 € gebucht. Am 31. Dezember ist die Schuld nur noch 24.575,58 € wert. | mood tom happy
Ein Gewinn von 148,17 €, nicht realisiert. Darf Holzform den buchen? Bei kurzen Laufzeiten ist die Antwort überraschend. | think tom "Gewinn buchen?"

## intro | Worum geht es?
| place board
Heute: Fremdwährungsschulden mit einer Restlaufzeit bis zu einem Jahr, zum Beispiel ein Einkauf auf Ziel. | title "5.4 c" "Restlaufzeit bis ein Jahr" "immer der Stichtagswert · Imparität durchbrochen oder gewahrt"
Hier gilt eine Sonderregel. | clear; note "≤ 1 Jahr: IMMER der Wert am Abschlussstichtag – egal ob höher oder niedriger" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point
Bei kurzen Laufzeiten wird immer zum Devisenkassamittelkurs am Abschlussstichtag bewertet. | table "am 31.12. ist der Wert …|Buchung|Imparitätsprinzip" "gesunken (Gewinn)|4400 an 5430|durchbrochen" "gestiegen (Verlust)|6940 an 4400|gewahrt" at=T w=1150 id=tk
Ist der Wert gesunken, wird ein nicht realisierter Gewinn gebucht. Das Imparitätsprinzip wird durchbrochen. | hlrow tk 1
Ist der Wert gestiegen, wird der Verlust gebucht. Das Imparitätsprinzip wird gewahrt. Diese Begründung will dein Lehrer in der Prüfung hören. | hlrow tk 2
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor tom tom x=360
Frau Schulz rechnet am 31. Dezember: 683.550 Kronen durch 27,8142. | calc "683.550 CZK ÷ 27,8142 = 24.575,58 €" at=C w=640
Gebucht waren 24.723,75 €. Die Schuld ist um 148,17 € gesunken. | calc+ "24.723,75 € − 24.575,58 € = 148,17 € gesunken"
Weil die Restlaufzeit unter einem Jahr liegt, gilt der Stichtagswert. Sie bucht den Gewinn. | calc+ "!≤ 1 Jahr → 4400 an 5430 148,17 €"; say schulz "Stichtagswert!"
Und sie schreibt die Begründung dazu: Das Imparitätsprinzip wurde durchbrochen. | say schulz "Imparität durchbrochen."; mood tom surprised

## example | Beispiel mit echten Zahlen
| place board; table "Aufgabe|Zugang|31.12.|Buchung" at=T w=1150 id=te
FOS 2015: 683.550 Kronen, Zugang 24.723,75 €, Stichtag 24.575,58 €: Gewinn 148,17 €. | row+ "FOS 2015 (CZK)|24.723,75 €|24.575,58 €|4400 an 5430 148,17" id=te
Nummer 359 b: 15.000 Dollar, Zugang 11.045,66 €, Stichtag 11.152,42 €: Verlust 106,76 €. | row+ "Nr. 359 b (USD)|11.045,66 €|11.152,42 €|6940 an 4400 106,76" id=te
Prüfung 2024: 9.767,34 Franken, Zugang 9.900 €, Stichtag 9.866 €: Gewinn 34 €, gebucht auf den Kreditor. | row+ "Prüfung 2024 (SFR)|9.900,00 €|9.866,00 €|44002 an 5430 34,00" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Restlaufzeit prüfen. Bis ein Jahr? Dann gilt immer der Stichtagswert. | list+ "≤ 1 Jahr? → Stichtagswert" style=num
Schritt zwei: Stichtagswert ausrechnen: Betrag durch DKMK am 31. Dezember. | list+ "Betrag ÷ DKMK 31.12." style=num
Schritt drei: Differenz zum Zugangswert buchen. Gesunken: Verbindlichkeit an #5430. Gestiegen: #6940 an Verbindlichkeit. | list+ "gesunken: 4400 an 5430 · gestiegen: 6940 an 4400" style=num
Schritt vier: Begründen: durchbrochen bei Gewinn, gewahrt bei Verlust. | list+ "Begründung: Gewinn → durchbrochen · Verlust → gewahrt" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 4400 at=R w=520
Zugang: #6000 an #4400, 24.723,75 €. | book 6000=24.723,75 an 4400=24.723,75 at=L w=600 id=b1 title="Zugang"; post t1 H "6000" 24.723,75
31. Dezember: #4400 an #5430, 148,17 €. Die Schuld sinkt im Soll. | book 4400=148,17 an 5430=148,17 at=L w=600 id=b1 title="31.12. Kursgewinn"; post t1 S "5430" 148,17 mark=new
Abschluss: #4400 an #8010, 24.575,58 €. In der Prüfung steht statt #4400 oft der Kreditor, zum Beispiel #44002. | book 4400=24.575,58 an 8010=24.575,58 at=BL w=600 title="Abschluss"; post t1 S "8010" 24.575,58
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: „gewahrt“ und „durchbrochen“ vertauschen. Wird ein nicht realisierter Gewinn gebucht, ist das Imparitätsprinzip durchbrochen. | note "Gewinn gebucht → DURCHBROCHEN · Verlust gebucht → GEWAHRT" at=L w=1150 id=n1 color=red
Fehler zwei: das Höchstwertprinzip auch bei kurzen Laufzeiten anwenden. Unter einem Jahr zählt immer der Stichtagswert. | note "≤ 1 Jahr: Stichtagswert (kein HWP) · > 1 Jahr: HWP" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Restlaufzeit bis ein Jahr: immer der Wert am Abschlussstichtag. | list+ "≤ 1 Jahr: Stichtagswert"
Gesunken: Verbindlichkeit an #5430, das Imparitätsprinzip wird durchbrochen. | list+ "gesunken: 4400 an 5430 → durchbrochen"
Gestiegen: #6940 an Verbindlichkeit, das Imparitätsprinzip wird gewahrt. | list+ "gestiegen: 6940 an 4400 → gewahrt"
Handnotiz deines Lehrers: Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden. | list+ "„Für GLN und Prüfung – sehr wichtig!!“" style=warn
?? q3
`,
    q: {
      q1: Q('Einkauf auf Ziel in Fremdwährung (≤ 1 Jahr). Am 31.12. ist der Euro-Wert gesunken. Buchung und Begründung?', ['4400 an 5430 – Imparitätsprinzip durchbrochen', 'keine Buchung – Imparitätsprinzip gewahrt', '6940 an 4400 – gewahrt', '4400 an 5430 – gewahrt'], 0,
        'Bei bis zu einem Jahr gilt immer der Stichtagswert. Der nicht realisierte Gewinn wird gebucht, #4400 an #5430. Damit ist das Imparitätsprinzip durchbrochen.',
        ['', 'Keine Buchung wäre bei > 1 Jahr richtig.', 'Der Wert ist gesunken – das ist ein Gewinn, kein Verlust.', 'Einen Gewinn zu buchen DURCHBRICHT das Imparitätsprinzip.'],
        { twin: Q('≤ 1 Jahr, Euro-Wert am 31.12. gestiegen. Buchung und Begründung?', ['6940 an 4400 – gewahrt', '4400 an 5430 – durchbrochen', 'keine Buchung', '6940 an 4250 – durchbrochen'], 0, 'Verlust buchen → Imparitätsprinzip gewahrt.') }),
      q2: Q('FOS 2015, 4.2.2: 683.550 CZK, Zugang 24.723,75 €. DKMK am 31.12.: 27,8142 CZK/€. Restlaufzeit ≤ 1 Jahr. Ansatz und Buchung?', ['24.575,58 € – 4400 an 5430 148,17 €', '24.723,75 € – keine Buchung', '24.575,58 € – 6940 an 4400 148,17 €', '24.871,92 € – 6940 an 4400 148,17 €'], 0,
        '683.550 geteilt durch 27,8142 ergibt 24.575,58 €. Restlaufzeit bis ein Jahr: Stichtagswert. Die Schuld sinkt um 148,17 €, also #4400 an #5430.',
        ['', 'Das wäre die Lösung bei > 1 Jahr.', 'Die Schuld ist gesunken – das ist ein Gewinn (5430).', 'Falsch gerechnet: teilen, nicht addieren.'],
        { calc: ['683.550 CZK ÷ 27,8142 = 24.575,58 €', '24.723,75 € − 24.575,58 € = 148,17 € (gesunken)'],
          twin: Q('Prüfung 2024: 9.767,34 SFR, Zugang 9.900,00 €. DKMK 31.12.: 0,9900 SFR/€. Buchung?', ['44002 an 5430 34,00 €', '6940 an 44002 34,00 €', 'keine Buchung', '44002 an 5430 9.866,00 €'], 0, '9.767,34 ÷ 0,9900 = 9.866,00 € → 34 € gesunken → Kreditor an 5430.', [], { calc: ['9.767,34 ÷ 0,9900 = 9.866,00 €', '9.900,00 € − 9.866,00 € = 34,00 €'] }) }),
      q3: Q('FOS 2014, 4.4: Rohstoffe aus dem Nicht-EU-Ausland, Zugang 6.875,00 €, Zahlungsziel unter einem Jahr. Am 31.12. sind 6.707,32 € anzusetzen. Beurteile nach HGB.', ['Bewertung zum DKMK am Stichtag; nicht realisierter Gewinn – Imparitätsprinzip durchbrochen', 'Höchstwertprinzip – 6.875,00 € bleiben', 'Imparitätsprinzip gewahrt', 'Niederstwertprinzip für Schulden'], 0,
        'Lehrer-Lösung: Bei Restlaufzeiten bis zu einem Jahr ist die Fremdwährungsverbindlichkeit zum Devisenkassamittelkurs am Abschlussstichtag zu bewerten. Dadurch entsteht ein nicht realisierter Gewinn, das Imparitätsprinzip wurde durchbrochen.',
        ['', 'Das HWP gilt bei > 1 Jahr.', 'Es wird ein Gewinn gezeigt – also durchbrochen.', 'Für Schulden gibt es kein Niederstwertprinzip.'],
        { kind: 'exam', calc: ['6.875,00 € − 6.707,32 € = 167,68 € nicht realisierter Gewinn'],
          twin: Q('Nr. 378 c: Euro-Wert der Dollarschuld (≤ 1 Jahr) am 31.12. um 120 € gestiegen. Buchung?', ['6940 an 4400 120 €', '4400 an 5430 120 €', 'keine Buchung', '6940 an 4250 120 €'], 0, 'Verlust → 6940 an 4400; Imparität gewahrt.') })
    },
    cq: [
      Q('Restlaufzeit ≤ 1 Jahr: Welcher Wert gilt?', ['immer der Wert am Abschlussstichtag', 'immer der höhere', 'immer der Zugangswert', 'der Durchschnitt'], 0, 'Stichtagswert (Skript S. 25).'),
      Q('Welches Konto nimmt den Kursgewinn auf?', ['5430', '5490', '5710', '6940'], 0, '5430 Andere sonstige betriebliche Erträge (Kursgewinne).'),
      Q('„Gewahrt“ oder „durchbrochen“: Verlust wird gebucht.', ['gewahrt', 'durchbrochen', 'weder noch', 'beides'], 0, 'Verluste auszuweisen entspricht dem Imparitätsprinzip.'),
      Q('Zugang einer Fremdwährungsschuld aus Rohstoffkauf auf Ziel?', ['6000 an 4400', '2800 an 4250', '4400 an 6000', '6940 an 4400'], 0, 'Aufwandsorientiert: 6000 an 4400 (bzw. 6010/6020/6030).')
    ],
    sum: ['Restlaufzeit ≤ 1 Jahr (Kauf auf Ziel, Zugang 60x0 an 4400): immer der Wert am Abschlussstichtag.', 'Gesunken → 4400 an 5430: nicht realisierter Gewinn, Imparitätsprinzip DURCHBROCHEN.', 'Gestiegen → 6940 an 4400: Verlust, Imparitätsprinzip GEWAHRT.', 'Abschluss: 4400 an 8010 (in Prüfungen oft Kreditor 440xx).', 'Handnotiz: nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden – sehr wichtig!']
  });

  /* ====================================================================================================================
   * 5.5 GLIEDERUNG DER BILANZ UND RÜCKLAGEN
   * ==================================================================================================================== */
  K.add('k5-55a', '5.5 a', 'Gliederung der Bilanz nach § 266', {
    g: '5.5', topic: 'lg5-bilanz', steps: [0], tasks: [], place: 'office', covers: ['55-gliederung'],
    s: `
## hook | Einstieg
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Alle Bewertungen sind fertig. Jetzt kommt alles in die Bilanz. | prop d doc x=780 y=660 label="Bilanz"
Aber die Bilanz ist kein Durcheinander. Jeder Posten hat seinen festen Platz, vorgegeben von Paragraf 266. | say schulz "Alles hat seinen Platz."
Wo steht die aktive Rechnungsabgrenzung? Und wo die Rückstellungen? | think lena "Wo kommt was hin?"

## intro | Worum geht es?
| place board
Heute geht es um die Gliederung der Bilanz einer kleinen Kapitalgesellschaft nach Paragraf 266. | title "5.5 a" "Gliederung der Bilanz" "§ 266 HGB · kleine Kapitalgesellschaft"
Links die Aktiva, rechts die Passiva, jeweils mit Großbuchstaben und römischen Ziffern. | clear; note "Aktiva: A, B, C · Passiva: A, B, C, D" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point
Aktiva: A Anlagevermögen mit Immateriellen, Sachanlagen und Finanzanlagen. B Umlaufvermögen mit Vorräten, Forderungen, Wertpapieren und flüssigen Mitteln. C Rechnungsabgrenzung. | bil b1 "A. Anlagevermögen" "-I. Immaterielle VG" "-II. Sachanlagen" "-III. Finanzanlagen" "B. Umlaufvermögen" "-I. Vorräte" "-II. Forderungen u. sonst. VG" "-III. Wertpapiere" "-IV. Flüssige Mittel" "C. Rechnungsabgrenzung (2900)" / at=T w=1150 title="Bilanz (§ 266, kleine KapG)"
Passiva: A Eigenkapital, B Rückstellungen, C Verbindlichkeiten, D Rechnungsabgrenzung. | bil b1 "A. Anlagevermögen" "-I. Immaterielle VG" "-II. Sachanlagen" "-III. Finanzanlagen" "B. Umlaufvermögen" "-I. Vorräte" "-II. Forderungen u. sonst. VG" "-III. Wertpapiere" "-IV. Flüssige Mittel" "C. Rechnungsabgrenzung (2900)" / "A. Eigenkapital" "-I. Gezeichnetes Kapital" "-II. Kapitalrücklage" "-III. Gewinnrücklagen" "-IV. Gewinn-/Verlustvortrag" "-V. Jahresüberschuss" "B. Rückstellungen" "C. Verbindlichkeiten" "D. Rechnungsabgrenzung (4900)" at=T w=1150 title="Bilanz (§ 266, kleine KapG)"
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz sortiert die Konten aus den letzten Videos ein. | say schulz "Einsortieren!"
Die Druckmaschine und der Transporter: Sachanlagen. Die Aktien: Finanzanlagen. | table "Konto|Bilanzposten" "0700 Maschinen, 0840 Fuhrpark|Aktiva A II Sachanlagen" "1500 Wertpapiere des AV|Aktiva A III Finanzanlagen" at=TR w=570 id=ts
Holz und Heizöl: Vorräte. Die zweifelhafte Forderung: Forderungen. Die vorausbezahlte Versicherung: Rechnungsabgrenzung. | row+ "2000, 2030 Stoffe|Aktiva B I Vorräte" id=ts; row+ "2400, 2470, 2690|Aktiva B II Forderungen" id=ts; row+ "2900 ARAP|Aktiva C" id=ts
Auf der Passivseite: Rückstellungen unter B, die Lieferantenschuld unter C, die Mietvorauszahlung unter D. | row+ "3900 Rückstellungen|Passiva B" id=ts; row+ "4400, 4250, 4890|Passiva C" id=ts; row+ "4900 PRAP|Passiva D" id=ts

## example | Beispiel mit echten Zahlen
| place board; bil b2 "A II Sachanlagen|180.000" "A III Finanzanlagen|150.000" "B I Vorräte|40.000" "B II Forderungen|30.000" "B IV Flüssige Mittel|20.000" "C RAP|900" / "A Eigenkapital|300.000" "B Rückstellungen|17.500" "C Verbindlichkeiten|100.400" "D RAP|3.000" at=T w=1150 title="Holzform GmbH, 31.12. (vereinfacht)"
Eine vereinfachte Bilanz der Holzform. Links das Vermögen, rechts die Herkunft der Mittel. | pose teacher point
Summe Aktiva: 420.900 €. Summe Passiva: ebenfalls 420.900 €. Beide Seiten sind immer gleich. | note "Σ Aktiva 420.900 € = Σ Passiva 420.900 €" at=370,560 w=1150 color=green

## steps | Schritt für Schritt
| place board; pose teacher point; list "So ordnest du ein" at=L w=1150
Schritt eins: Vermögen oder Herkunft der Mittel? Also Aktiva oder Passiva. | list+ "Aktiva oder Passiva?" style=num
Schritt zwei: Bleibt es lange im Unternehmen? Dann Anlagevermögen, sonst Umlaufvermögen. | list+ "lange → AV · kurz → UV" style=num
Schritt drei: Schulden: sicher sind Verbindlichkeiten, ungewiss sind Rückstellungen. | list+ "sicher → C Verbindlichkeiten · ungewiss → B Rückstellungen" style=num
Schritt vier: Rechnungsabgrenzungen stehen ganz unten: aktiv unter C, passiv unter D. | list+ "RAP: Aktiva C · Passiva D" style=num

## booking | Buchungssätze und Konten
| place board
Die Bilanz entsteht aus dem Schlussbilanzkonto #8010. Jeder Bestand wird dorthin abgeschlossen. | tk t1 8010 at=L w=560; post t1 S "2900 ARAP" 900; post t1 H "3900 Rückst." 17.500
Aktive Rechnungsabgrenzung: #8010 an #2900. Rückstellungen: #3900 an #8010. | book 8010=900 an 2900=900 at=R w=560 id=b1 title="Abschluss 2900"; ~book 3900=17.500 an 8010=17.500 at=BR w=560 id=b2 title="Abschluss 3900"
Aus dem Schlussbilanzkonto wird dann die gegliederte Bilanz nach Paragraf 266. | note "8010 → gegliederte Bilanz (§ 266)" at=BL w=560 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: die Rechnungsabgrenzungen bei den Forderungen oder Verbindlichkeiten einordnen. Sie haben eigene Posten: Aktiva C und Passiva D. | note "RAP: eigene Posten (Aktiva C · Passiva D) – nicht bei Forderungen!" at=L w=1150 id=n1 color=red
Fehler zwei: Rückstellungen zu den Verbindlichkeiten zählen. Sie stehen unter Passiva B, vor den Verbindlichkeiten. | note "Rückstellungen = Passiva B (vor C Verbindlichkeiten)" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Aktiva: A Anlagevermögen, B Umlaufvermögen, C Rechnungsabgrenzung. | list+ "Aktiva: A AV · B UV · C RAP"
Passiva: A Eigenkapital, B Rückstellungen, C Verbindlichkeiten, D Rechnungsabgrenzung. | list+ "Passiva: A EK · B Rückstellungen · C Verbindlichkeiten · D RAP"
Eigenkapital: gezeichnetes Kapital, Kapitalrücklage, Gewinnrücklagen, Gewinn- oder Verlustvortrag, Jahresüberschuss. | list+ "EK: I–V"
?? q3
`,
    q: {
      q1: Q('Wo steht die aktive Rechnungsabgrenzung (2900) in der Bilanz?', ['Aktiva C', 'Aktiva B II Forderungen', 'Passiva D', 'Aktiva A'], 0,
        'Die aktive Rechnungsabgrenzung hat einen eigenen Posten: Aktiva C.',
        ['', 'Sie ist keine Forderung – eigener Posten C.', 'Passiva D ist die passive Rechnungsabgrenzung (4900).', 'Aktiva A ist das Anlagevermögen.'],
        { twin: Q('Wo stehen Rückstellungen?', ['Passiva B', 'Passiva C', 'Aktiva B', 'Passiva A'], 0, 'Passiva B Rückstellungen.') }),
      q2: Q('In welchen Bilanzposten gehört das Konto 1500 Wertpapiere des Anlagevermögens?', ['Aktiva A III Finanzanlagen', 'Aktiva B III Wertpapiere', 'Aktiva A II Sachanlagen', 'Passiva C'], 0,
        'Wertpapiere, die langfristig gehalten werden, sind Finanzanlagen: Aktiva A III.',
        ['', 'B III sind Wertpapiere des Umlaufvermögens (kurzfristig).', 'Sachanlagen sind Grundstücke, Maschinen, Fahrzeuge.', 'Passiva C sind Verbindlichkeiten.'],
        { twin: Q('In welchen Posten gehört 2470 Zweifelhafte Forderungen?', ['Aktiva B II', 'Aktiva C', 'Passiva B', 'Aktiva A III'], 0, 'Auch zweifelhafte Forderungen sind Forderungen: B II.') }),
      q3: Q('Prüfungsfrage: Welche Gliederung der Passivseite (kleine Kapitalgesellschaft) ist richtig?', ['A Eigenkapital · B Rückstellungen · C Verbindlichkeiten · D Rechnungsabgrenzung', 'A Verbindlichkeiten · B Eigenkapital · C Rückstellungen', 'A Eigenkapital · B Verbindlichkeiten · C Rückstellungen · D RAP', 'A Rückstellungen · B Eigenkapital · C RAP'], 0,
        'Passiva nach Paragraf 266: A Eigenkapital, B Rückstellungen, C Verbindlichkeiten, D Rechnungsabgrenzungsposten.',
        ['', 'Das Eigenkapital steht immer zuerst.', 'Rückstellungen kommen VOR den Verbindlichkeiten.', 'Falsche Reihenfolge.'],
        { kind: 'exam', twin: Q('Wo steht der Jahresüberschuss in der Bilanz?', ['Passiva A V', 'Aktiva B IV', 'Passiva C', 'Passiva B'], 0, 'Eigenkapital A V Jahresüberschuss/-fehlbetrag.') })
    },
    cq: [
      Q('Was gehört unter Aktiva B IV?', ['Flüssige Mittel (Bank, Kasse)', 'Vorräte', 'Sachanlagen', 'Rückstellungen'], 0, 'B IV: Kassenbestand, Bankguthaben.'),
      Q('Wo steht 4900 PRAP?', ['Passiva D', 'Passiva C', 'Aktiva C', 'Passiva B'], 0, 'Passive Rechnungsabgrenzung = Passiva D.'),
      Q('Was ist Aktiva B I?', ['Vorräte', 'Forderungen', 'Finanzanlagen', 'Eigenkapital'], 0, 'Stoffe, Erzeugnisse, Waren.')
    ],
    practice: { id: 'k5p-55a', title: 'Konten den Bilanzposten zuordnen', source: 'Aufgabe wie in der Prüfung (Skript S. 26, § 266)', level: 1,
      text: 'Ordne die Konten den Posten der Bilanzgliederung nach § 266 HGB (kleine Kapitalgesellschaft) zu.',
      parts: [ch('0840 Fuhrpark', ['Aktiva A II Sachanlagen', 'Aktiva A III Finanzanlagen', 'Aktiva B I Vorräte', 'Aktiva C RAP'], 0),
        ch('2690 Sonstige Forderungen', ['Aktiva B II Forderungen und sonstige VG', 'Aktiva C RAP', 'Passiva C Verbindlichkeiten', 'Aktiva B IV Flüssige Mittel'], 0),
        ch('3800 Steuerrückstellungen', ['Passiva B Rückstellungen', 'Passiva C Verbindlichkeiten', 'Passiva A Eigenkapital', 'Passiva D RAP'], 0),
        ch('4900 Passive Rechnungsabgrenzung', ['Passiva D', 'Passiva C', 'Aktiva C', 'Passiva B'], 0)],
      hints: ['Aktiva: A AV · B UV · C RAP', 'Passiva: A EK · B Rückst. · C Verb. · D RAP'], explain: '0840 → A II · 2690 → B II · 3800 → Passiva B · 4900 → Passiva D.' },
    sum: ['§ 266 HGB (kleine KapG) – Aktiva: A Anlagevermögen (I Immaterielle, II Sachanlagen, III Finanzanlagen) · B Umlaufvermögen (I Vorräte, II Forderungen, III Wertpapiere, IV Flüssige Mittel) · C RAP (2900).', 'Passiva: A Eigenkapital (I Gezeichnetes Kapital, II Kapitalrücklage, III Gewinnrücklagen, IV Gewinn-/Verlustvortrag, V Jahresüberschuss) · B Rückstellungen · C Verbindlichkeiten · D RAP (4900).', 'RAP-Posten haben eigene Posten – nicht bei Forderungen/Verbindlichkeiten.', 'Die Bilanz entsteht aus dem Schlussbilanzkonto 8010.']
  });

  K.add('k5-55b', '5.5 b', 'Rücklagen: gesetzlich, offen und still', {
    g: '5.5', topic: 'lg5-bilanz', steps: [1], tasks: [], place: 'boardroom', covers: ['55-ruecklagen'],
    s: `
## hook | Einstieg
| place boardroom; actor p1 p1 x=330 label="Herr Klein · Vorstand"; actor p3 p3 x=1250 face=l label="Aktionär"
Die Sonnenrad AG hat ein gutes Jahr. Die Aktionäre wollen den ganzen Gewinn ausgezahlt bekommen. | say p3 "Alles auszahlen!"
Doch Vorstand Herr Klein sagt: Ein Teil muss im Unternehmen bleiben. Das schreibt das Gesetz vor. | say p1 "Erst die Rücklage!"
Warum? Und wie viel? | mood p3 surprised

## intro | Worum geht es?
| place board
Heute geht es um Rücklagen. Sie sind ein Polster im Eigenkapital, zum Beispiel für Verluste oder Investitionen. | title "5.5 b" "Rücklagen" "gesetzliche · offene · stille"
Drei Arten musst du unterscheiden. | clear; term "offene Rücklagen" "stehen in der Bilanz: Kapital- und Gewinnrücklagen" at=L w=1150; ~term "stille Rücklagen" "stehen NICHT in der Bilanz: Unterbewertung von Vermögen, Überbewertung von Schulden"; ~term "gesetzliche Rücklage" "Pflicht für die AG (Teil der Gewinnrücklagen)"

## explain | Einfach erklärt
| place board; pose teacher point
Die AG muss eine gesetzliche Rücklage bilden: jedes Jahr mindestens 5 Prozent des Jahresüberschusses, bis sie 10 Prozent des Grundkapitals erreicht. | calc "jährlich mind. 5 % des Jahresüberschusses" "bis zur Grenze: 10 % des Grundkapitals" at=L w=1150 title="Gesetzliche Rücklage (AG)"
Kleine Ergänzung zu deinem Skript: Nach Paragraf 150 Aktiengesetz zählen gesetzliche Rücklage und Kapitalrücklagen zusammen für die 10 Prozent. | note "⚡ Ergänzung: § 150 AktG zählt gesetzliche Rücklage + Kapitalrücklagen zusammen" at=BL w=1150 id=n1 color=blue
Offene Rücklagen siehst du in der Bilanz. Stille Rücklagen nicht. Sie entstehen durch vorsichtige Bewertung. | note "offen: sichtbar (Passiva A II, A III) · still: unsichtbar" at=BL w=1150 id=n1 color=green
?? q1

## story | Die Geschichte
| place boardroom; actor p1 p1 x=330 label="Vorstand"; actor p3 p3 x=1250 face=l label="Aktionär"
Die Sonnenrad AG hat ein Grundkapital von 1 Million Euro. Die Grenze liegt bei 10 Prozent, also 100.000 €. | calc "Grenze: 1.000.000 € × 10 % = 100.000 €" at=C w=620
In der gesetzlichen Rücklage sind bisher 90.000 €. Der Jahresüberschuss beträgt 80.000 €. | calc+ "bisher: 90.000 € · Jahresüberschuss: 80.000 €"
5 Prozent davon sind 4.000 €. Die müssen in die Rücklage. Danach sind es 94.000 €, die Grenze ist noch nicht erreicht. | calc+ "!80.000 € × 5 % = 4.000 € → Rücklage 94.000 €"; say p1 "4.000 € bleiben drin."
Der Aktionär ist einverstanden. Und er lernt noch etwas: Die Halle der AG ist viel mehr wert als in der Bilanz steht. Eine stille Rücklage. | mood p3 happy; say p3 "Stille Reserve!"

## example | Beispiel mit echten Zahlen
| place board; table "Rücklage|Beispiel|in der Bilanz?" at=T w=1150 id=te
Kapitalrücklage: zum Beispiel ein Aufgeld bei der Ausgabe neuer Aktien. | row+ "Kapitalrücklage|z. B. Aufgeld bei neuen Aktien|ja, Passiva A II" id=te
Gewinnrücklagen: einbehaltene Gewinne, dazu gehört die gesetzliche Rücklage. | row+ "Gewinnrücklagen|gesetzliche Rücklage 94.000 €|ja, Passiva A III" id=te
Stille Rücklage: Halle mit 200.000 € in der Bilanz, Marktwert 280.000 €. | row+ "stille Rücklage|Halle: Bilanz 200.000 €, Wert 280.000 € → 80.000 €|nein" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So rechnest du die gesetzliche Rücklage" at=L w=1150
Schritt eins: Grenze berechnen: Grundkapital mal 10 Prozent. | list+ "Grenze = Grundkapital × 10 %" style=num
Schritt zwei: Prüfen, wie viel schon in der Rücklage ist. | list+ "bisheriger Bestand" style=num
Schritt drei: 5 Prozent des Jahresüberschusses einstellen. | list+ "Zuführung = 5 % des Jahresüberschusses" style=num
Schritt vier: Nur bis die Grenze erreicht ist. Fehlt weniger, wird nur der fehlende Betrag eingestellt. | list+ "höchstens bis zur Grenze" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 3210 at=L w=520 name="Gesetzliche Rücklagen"
Die gesetzliche Rücklage hat im Kontenrahmen das Konto #3210. | post t1 H "AB" 90.000; post t1 H "Zuführung" 4.000 mark=new
Sie gehört zu den Gewinnrücklagen, Passiva A III. Die Kapitalrücklage ist #3100, Passiva A II. | note "3210 gesetzliche Rücklage → A III · 3100 Kapitalrücklage → A II" at=R w=560 color=yellow
Stille Rücklagen haben kein Konto. Man bucht sie nicht, man sieht sie nicht. | note "stille Rücklagen: kein Konto, keine Buchung" at=BL w=1150 color=blue
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: stille und offene Rücklagen verwechseln. Offen heißt sichtbar in der Bilanz. | note "offen = sichtbar · still = unsichtbar" at=L w=1150 id=n1 color=red
Fehler zwei: 10 Prozent des Jahresüberschusses einstellen. Richtig sind 5 Prozent des Jahresüberschusses, bis 10 Prozent des Grundkapitals erreicht sind. | note "5 % vom JÜ · Grenze 10 % vom Grundkapital" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Rücklagen sind ein Polster im Eigenkapital. | list+ "Rücklagen = Polster im Eigenkapital"
Offene Rücklagen stehen in der Bilanz: Kapital- und Gewinnrücklagen. Stille Rücklagen nicht. | list+ "offen: Kapital- und Gewinnrücklagen · still: nicht sichtbar"
Stille Rücklagen entstehen durch Unterbewertung von Vermögen oder Überbewertung von Schulden. | list+ "still: Vermögen ↓ oder Schulden ↑"
AG: gesetzliche Rücklage, jährlich mindestens 5 Prozent des Jahresüberschusses, bis 10 Prozent des Grundkapitals. | list+ "AG: 5 % vom JÜ bis 10 % vom Grundkapital"
?? q3
`,
    q: {
      q1: Q('Wie entstehen stille Rücklagen?', ['durch Unterbewertung von Vermögen oder Überbewertung von Schulden', 'durch Einbehalten von Gewinnen', 'durch Ausgabe neuer Aktien', 'durch Kredite'], 0,
        'Stille Rücklagen entstehen durch Unterbewertung von Vermögen oder Überbewertung von Schulden. Sie stehen nicht in der Bilanz.',
        ['', 'Einbehaltene Gewinne sind offene Gewinnrücklagen.', 'Das Aufgeld ist eine offene Kapitalrücklage.', 'Kredite sind Verbindlichkeiten.'],
        { twin: Q('Welche Rücklagen stehen in der Bilanz?', ['Kapital- und Gewinnrücklagen (offene)', 'stille Rücklagen', 'alle', 'keine'], 0, 'Offene Rücklagen: Passiva A II und A III.') }),
      q2: Q('AG: Grundkapital 1.000.000 €, gesetzliche Rücklage bisher 90.000 €, Jahresüberschuss 80.000 €. Zuführung?', ['4.000 €', '8.000 €', '10.000 €', '0 €'], 0,
        '5 Prozent des Jahresüberschusses sind 4.000 €. Die Grenze von 100.000 € ist danach noch nicht erreicht, also 4.000 €.',
        ['', '10 % des Jahresüberschusses – richtig sind 5 %.', 'Das wäre der Rest bis zur Grenze – aber pro Jahr gilt mind. 5 % des JÜ.', 'Die Grenze ist noch nicht erreicht.'],
        { calc: ['Grenze: 1.000.000 € × 10 % = 100.000 €', '80.000 € × 5 % = 4.000 €', '90.000 € + 4.000 € = 94.000 € < 100.000 € ✓'],
          twin: Q('Grundkapital 500.000 €, gesetzliche Rücklage bisher 48.000 €, Jahresüberschuss 60.000 €. Zuführung?', ['2.000 €', '3.000 €', '6.000 €', '0 €'], 0, '5 % wären 3.000 €, aber bis zur Grenze (50.000 €) fehlen nur 2.000 €.', [], { calc: ['Grenze 50.000 € − 48.000 € = 2.000 €', '5 % von 60.000 € = 3.000 € > 2.000 € → 2.000 €'] }) }),
      q3: Q('Prüfungsfrage: Was ist der Unterschied zwischen offenen und stillen Rücklagen?', ['offene stehen in der Bilanz, stille nicht', 'stille stehen in der Bilanz, offene nicht', 'beide stehen in der Bilanz', 'es gibt keinen'], 0,
        'Offene Rücklagen, also Kapital- und Gewinnrücklagen, stehen in der Bilanz. Stille Rücklagen sind nicht sichtbar.',
        ['', 'Genau umgekehrt.', 'Stille Rücklagen sieht man nicht.', 'Der Unterschied ist die Sichtbarkeit.'],
        { kind: 'exam', twin: Q('Zu welchen Rücklagen gehört die gesetzliche Rücklage?', ['Gewinnrücklagen', 'Kapitalrücklage', 'stille Rücklagen', 'Rückstellungen'], 0, 'Gesetzliche Rücklage = Teil der Gewinnrücklagen (A III).') })
    },
    cq: [
      Q('Wofür sind Rücklagen gut?', ['Polster für Verluste und Investitionen', 'Schulden bezahlen', 'Steuern sparen', 'Umsatz steigern'], 0, 'Rücklagen stärken das Eigenkapital.'),
      Q('Bis zu welcher Grenze muss die AG die gesetzliche Rücklage auffüllen (laut Skript)?', ['10 % des Grundkapitals', '5 % des Grundkapitals', '10 % des Jahresüberschusses', 'unbegrenzt'], 0, '10 % des Grundkapitals (§ 150 AktG: zusammen mit den Kapitalrücklagen).'),
      Q('Verwechsle nicht: Rücklagen und Rückstellungen. Was ist eine Rückstellung?', ['eine ungewisse Schuld (Passiva B)', 'ein Teil des Eigenkapitals', 'ein Vermögensposten', 'eine stille Reserve'], 0, 'Rücklagen = Eigenkapital; Rückstellungen = ungewisse Schulden.')
    ],
    practice: { id: 'k5p-55b', title: 'Gesetzliche Rücklage berechnen', source: 'Aufgabe wie in der Prüfung (Skript S. 26)', level: 2,
      text: 'Die Sonnenrad AG hat ein Grundkapital von 2.000.000 €. Die gesetzliche Rücklage beträgt bisher 150.000 € (keine Kapitalrücklagen). Jahresüberschuss: 120.000 €.',
      parts: [num('Grenze der gesetzlichen Rücklage', 200000), num('Zuführung in diesem Jahr (mind. 5 % des JÜ)', 6000), num('Gesetzliche Rücklage nach der Zuführung', 156000), ch('Wo steht die gesetzliche Rücklage in der Bilanz?', ['Passiva A III Gewinnrücklagen', 'Passiva A II Kapitalrücklage', 'Passiva B Rückstellungen', 'gar nicht – still'], 0)],
      hints: ['Grenze = 10 % des Grundkapitals', '5 % von 120.000 €'], explain: 'Grenze 200.000 €; Zuführung 6.000 €; danach 156.000 €; Passiva A III.' },
    sum: ['Rücklagen = Polster im Eigenkapital (für Verluste, Investitionen).', 'Offene Rücklagen stehen in der Bilanz: Kapitalrücklage (A II), Gewinnrücklagen (A III).', 'Stille Rücklagen stehen nicht in der Bilanz: Unterbewertung von Vermögen, Überbewertung von Schulden.', 'AG: gesetzliche Rücklage jährlich mind. 5 % des Jahresüberschusses, bis 10 % des Grundkapitals (⚡ § 150 AktG: zusammen mit Kapitalrücklagen).', 'Nicht verwechseln: Rücklage (Eigenkapital) ≠ Rückstellung (ungewisse Schuld).']
  });

  /* ====================================================================================================================
   * 5.6 GLIEDERUNG DER GUV
   * ==================================================================================================================== */
  K.add('k5-56a', '5.6 a', 'Die GuV nach dem Gesamtkostenverfahren', {
    g: '5.6', topic: 'lg5-guv', steps: [0, 1], tasks: [], place: 'factory', covers: ['56-gkv'],
    s: `
## hook | Einstieg
| place factory; actor lena lena x=330; actor tom tom x=1250 face=l
Holzform hat dieses Jahr Stühle gebaut, verkauft und ein paar auf Lager gelegt. | prop c1 chair x=700 s=0.9; prop c2 chair x=820 s=0.9; prop c3 chair x=940 s=0.9
Am Ende will Lena wissen: Wie viel ist übrig geblieben, nach Material, Löhnen, Abschreibungen und Steuern? | think lena "Was bleibt übrig?"
Die Gewinn- und Verlustrechnung beantwortet das, Stufe für Stufe. | say tom "Wie eine Treppe!"

## intro | Worum geht es?
| place board
Heute geht es um die Gliederung der GuV nach dem Gesamtkostenverfahren, so wie auf Seite 27 deines Skripts. | title "5.6 a" "GuV: Gesamtkostenverfahren" "Staffelform · Skript S. 27"
Die GuV steht in Staffelform: von oben nach unten, mit Zwischenergebnissen. | clear; note "Staffelform: Erträge − Aufwendungen, Stufe für Stufe, mit Zwischenergebnissen" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point
Zuerst die Gesamtleistung: Umsatzerlöse, plus oder minus Bestandsveränderungen, plus aktivierte Eigenleistungen und sonstige betriebliche Erträge. | calc "Umsatzerlöse ± Bestandsveränderungen + aktivierte Eigenleistungen + sonst. betr. Erträge" "= Gesamtleistung" at=T w=1150 id=cs
Minus Materialaufwand ergibt das Rohergebnis. Minus Personal, Abschreibungen und sonstige betriebliche Aufwendungen ergibt das Betriebsergebnis. | calc+ "− Materialaufwand = Rohergebnis" id=cs; calc+ "− Personal − Abschreibungen − sonst. betr. Aufwendungen = Betriebsergebnis" id=cs
Plus Finanzerträge, minus Finanzaufwendungen. Dann die Steuern vom Einkommen und Ertrag, dann die sonstigen Steuern. Am Ende: der Jahresüberschuss. | calc+ "± Finanzergebnis = Ergebnis der gewöhnlichen Geschäftstätigkeit (Skript)" id=cs; calc+ "± Steuern vom Einkommen und Ertrag = Ergebnis nach Steuern" id=cs; calc+ "!± sonstige Steuern = Jahresüberschuss/-fehlbetrag" id=cs
?? q1

## story | Die Geschichte
| place factory; actor lena lena x=330; actor schulz schulz x=1250 face=l
Holzform hat Stühle für 900.000 € verkauft. Außerdem sind Stühle für 20.000 € neu auf Lager. Die zählen zur Leistung dazu. | say schulz "Lager zählt mit!"
Das heißt Bestandsmehrung. Beim Gesamtkostenverfahren zählt alles, was produziert wurde, ob verkauft oder nicht. | prop b boxes x=760 label="+20.000 €"
Dann zieht Frau Schulz ab: das Holz und den Leim, die Löhne, die Abschreibungen, die Miete. | say schulz "Aufwand nach Arten."
Am Ende bleibt ein Jahresüberschuss von 60.000 €. | mood lena happy; say lena "60.000 € Gewinn!"

## example | Beispiel mit echten Zahlen
| place board; table "Posten|€" at=T w=1150 id=te
Umsatzerlöse 900.000 €, Bestandsmehrung 20.000 €, sonstige betriebliche Erträge 10.000 €: Gesamtleistung 930.000 €. | row+ "Umsatzerlöse + Bestandsmehrung + sonst. Erträge|930.000 (Gesamtleistung)" id=te
Minus Material 400.000 € ergibt das Rohergebnis 530.000 €. Minus Personal 300.000 €, Abschreibungen 60.000 €, sonstige Aufwendungen 70.000 €: Betriebsergebnis 100.000 €. | row+ "− Material 400.000|530.000 (Rohergebnis)" id=te; row+ "− Personal 300.000 − Abschr. 60.000 − sonst. 70.000|100.000 (Betriebsergebnis)" id=te
Finanzergebnis minus 10.000 €, Steuern vom Ertrag 27.000 €, sonstige Steuern 3.000 €: Jahresüberschuss 60.000 €. | row+ "± Finanz −10.000 · − Ertragsteuern 27.000 · − sonst. Steuern 3.000|!60.000 (Jahresüberschuss)" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So baust du die Staffel" at=L w=1150
Schritt eins: Gesamtleistung bilden. | list+ "Gesamtleistung" style=num
Schritt zwei: Materialaufwand abziehen, Rohergebnis. | list+ "− Material = Rohergebnis" style=num
Schritt drei: Personal, Abschreibungen, sonstige Aufwendungen abziehen, Betriebsergebnis. | list+ "− Personal, Abschreibungen, Sonstiges = Betriebsergebnis" style=num
Schritt vier: Finanzergebnis, dann Steuern vom Ertrag, dann sonstige Steuern. Ergebnis: Jahresüberschuss. | list+ "± Finanz · − Ertragsteuern · − sonstige Steuern = JÜ" style=num

## booking | Buchungssätze und Konten
| place board; table "Konto|GuV-Posten" "5000 Umsatzerlöse|Umsatzerlöse" "5200 Bestandsveränderungen|Bestandsveränderungen" "6000–6080|Materialaufwand" "6200, 6300, 6400|Personalaufwand" "6520, 6550|Abschreibungen" "5710 / 7510|Zinserträge / Zinsaufwendungen" "7700|Steuern vom Einkommen und Ertrag" "7020, 7030|sonstige Steuern" at=T w=1150 id=tk
Jedes Konto gehört zu einem GuV-Posten. Zum Beispiel #5000 zu den Umsatzerlösen und #6000 zum Materialaufwand. | hlrow tk 1
Achtung: Zinserträge #5710 gehören zum Finanzergebnis, nicht zur Gesamtleistung. | hlrow tk 6
Und die Kfz-Steuer #7030 ist eine sonstige Steuer, keine Steuer vom Ertrag. Die Gewerbesteuer #7700 dagegen ist eine Steuer vom Ertrag. | hlrow tk 8
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: Zinserträge zur Gesamtleistung zählen. Sie gehören ins Finanzergebnis. | note "5710 Zinserträge → Finanzergebnis, nicht Gesamtleistung" at=L w=1150 id=n1 color=red
Fehler zwei: Kfz-Steuer als Steuer vom Ertrag einordnen. Sie ist eine sonstige Steuer. | note "7030 Kfz-Steuer → sonstige Steuern" at=BL w=1150 id=n2 color=red
Achtung, Widerspruch: Dein Skript nennt noch das Ergebnis der gewöhnlichen Geschäftstätigkeit. Seit 2016 gibt es diesen Posten im Gesetz nicht mehr. Frag deinen Lehrer, welche Fassung er erwartet. | note "⚡ „Ergebnis der gewöhnlichen Geschäftstätigkeit“: im Skript ja, seit 2016 (BilRUG) nicht mehr im HGB" at=BL w=1150 id=n2 color=blue

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Gesamtleistung minus Materialaufwand ergibt das Rohergebnis. | list+ "Gesamtleistung − Material = Rohergebnis"
Minus Personal, Abschreibungen und sonstige Aufwendungen ergibt das Betriebsergebnis. | list+ "− Personal, Abschr., Sonstiges = Betriebsergebnis"
Plus Finanzergebnis, minus Steuern vom Ertrag und sonstige Steuern ergibt den Jahresüberschuss. | list+ "± Finanz − Steuern = Jahresüberschuss"
Beim Gesamtkostenverfahren zählt die ganze Produktion, auch was auf Lager geht. | list+ "GKV: ganze Produktion, Aufwand nach Arten"
?? q3
`,
    q: {
      q1: Q('Was ergibt „Gesamtleistung − Materialaufwand“?', ['Rohergebnis', 'Betriebsergebnis', 'Jahresüberschuss', 'Bruttoergebnis vom Umsatz'], 0,
        'Gesamtleistung minus Materialaufwand ist das Rohergebnis.',
        ['', 'Das Betriebsergebnis kommt erst nach Personal, Abschreibungen und sonstigen Aufwendungen.', 'Der Jahresüberschuss steht ganz unten.', 'Das ist ein Begriff aus dem Umsatzkostenverfahren.'],
        { twin: Q('Wohin gehören Bestandsveränderungen beim GKV?', ['in die Gesamtleistung', 'ins Finanzergebnis', 'zu den Steuern', 'gar nicht'], 0, 'Umsatzerlöse ± Bestandsveränderungen + … = Gesamtleistung.') }),
      q2: Q('Zu welchem GuV-Posten gehört 7030 Kraftfahrzeugsteuer?', ['sonstige Steuern', 'Steuern vom Einkommen und Ertrag', 'Materialaufwand', 'Finanzergebnis'], 0,
        'Die Kfz-Steuer ist eine sonstige Steuer. Steuern vom Einkommen und Ertrag sind zum Beispiel die Gewerbesteuer.',
        ['', 'Die Kfz-Steuer hängt nicht vom Gewinn ab.', 'Kein Material.', 'Keine Zinsen.'],
        { twin: Q('Zu welchem Posten gehört 5710 Zinserträge?', ['Finanzergebnis', 'Gesamtleistung', 'Umsatzerlöse', 'sonstige Steuern'], 0, 'Zinsen → Finanzergebnis.') }),
      q3: Q('Prüfungsfrage: Gesamtleistung 930.000 €, Material 400.000 €, Personal 300.000 €, Abschreibungen 60.000 €, sonstige Aufwendungen 70.000 €. Betriebsergebnis?', ['100.000 €', '530.000 €', '230.000 €', '170.000 €'], 0,
        '930.000 minus 400.000 ergibt das Rohergebnis von 530.000 €. Minus 300.000, 60.000 und 70.000 ergibt 100.000 € Betriebsergebnis.',
        ['', '530.000 € ist das Rohergebnis.', 'Hier fehlen Abschreibungen und sonstige Aufwendungen.', 'Hier fehlen die sonstigen Aufwendungen.'],
        { kind: 'exam', calc: ['930.000 € − 400.000 € = 530.000 € (Rohergebnis)', '530.000 € − 300.000 € − 60.000 € − 70.000 € = 100.000 € (Betriebsergebnis)'],
          twin: Q('Betriebsergebnis 100.000 €, Finanzergebnis −10.000 €, Ertragsteuern 27.000 €, sonstige Steuern 3.000 €. Jahresüberschuss?', ['60.000 €', '63.000 €', '90.000 €', '70.000 €'], 0, '100.000 − 10.000 − 27.000 − 3.000 = 60.000 €.', [], { calc: ['100.000 € − 10.000 € = 90.000 €', '90.000 € − 27.000 € = 63.000 € (nach Steuern)', '63.000 € − 3.000 € = 60.000 €'] }) })
    },
    cq: [
      Q('Wie gliedert das Gesamtkostenverfahren die Aufwendungen?', ['nach Arten (Material, Personal, Abschreibungen …)', 'nach Funktionen (Herstellung, Vertrieb, Verwaltung)', 'nach Kunden', 'gar nicht'], 0, 'GKV = Aufwandsarten.'),
      Q('Welches Konto gehört zum Personalaufwand?', ['6200 Löhne', '6000', '6520', '7510'], 0, '6200/6300/6400.'),
      Q('Was ist eine Bestandsmehrung?', ['mehr fertige/unfertige Erzeugnisse auf Lager als am Jahresanfang', 'mehr Geld auf der Bank', 'mehr Mitarbeiter', 'mehr Schulden'], 0, 'Lageraufbau → erhöht die Gesamtleistung.')
    ],
    practice: { id: 'k5p-56a', title: 'GuV-Staffel (GKV)', source: 'Aufgabe wie in der Prüfung (Skript S. 27)', level: 2,
      text: 'Umsatzerlöse 750.000 €, Bestandsminderung 15.000 €, sonstige betriebliche Erträge 5.000 €, Materialaufwand 320.000 €, Personalaufwand 250.000 €, Abschreibungen 40.000 €, sonstige betriebliche Aufwendungen 50.000 €, Zinsaufwendungen 8.000 €, Steuern vom Einkommen und Ertrag 20.000 €, sonstige Steuern 2.000 €.',
      parts: [num('Gesamtleistung', 740000), num('Rohergebnis', 420000), num('Betriebsergebnis', 80000), num('Jahresüberschuss', 50000)],
      hints: ['Bestandsminderung wird abgezogen: 750.000 − 15.000 + 5.000', '80.000 − 8.000 − 20.000 − 2.000'], explain: 'Gesamtleistung 740.000 € · Rohergebnis 420.000 € · Betriebsergebnis 80.000 € · Jahresüberschuss 50.000 €.' },
    sum: ['GKV (Skript S. 27): Gesamtleistung − Materialaufwand = Rohergebnis.', 'Rohergebnis − Personal − Abschreibungen − sonstige betriebliche Aufwendungen = Betriebsergebnis.', '± Finanzergebnis ± Steuern vom Einkommen und Ertrag = Ergebnis nach Steuern; ± sonstige Steuern = Jahresüberschuss/-fehlbetrag.', 'Konten: 5000 Umsatz · 6000–6080 Material · 6200/6300/6400 Personal · 6520/6550 Abschreibungen · 5710/7510 Zinsen · 7700 Ertragsteuern · 7020/7030 sonstige Steuern.', '⚡ „Ergebnis der gewöhnlichen Geschäftstätigkeit“ steht im Skript, gibt es seit 2016 nicht mehr – Lehrer fragen.']
  });

  K.add('k5-56b', '5.6 b', 'Das Umsatzkostenverfahren und der Vergleich', {
    g: '5.6', topic: 'lg5-guv', steps: [1], tasks: [], place: 'boardroom', covers: ['56-ukv'],
    s: `
## hook | Einstieg
| place boardroom; actor p1 p1 x=330 label="Vorstand"; actor aydin aydin x=1250 face=l
Die Sonnenrad AG zeigt ihre GuV anders als Holzform. Dort heißt es Herstellungskosten, Vertriebskosten, Verwaltungskosten. | say aydin "Umsatzkostenverfahren."
Kommt da etwas anderes heraus? | think p1 "Anderer Gewinn?"
Nein. Der Jahresüberschuss ist gleich. Nur der Weg dorthin ist ein anderer. | mood p1 happy

## intro | Worum geht es?
| place board
Heute geht es um das Umsatzkostenverfahren und den Vergleich mit dem Gesamtkostenverfahren. | title "5.6 b" "Umsatzkostenverfahren" "Skript S. 28 · § 275 Abs. 3"
Der Unterschied liegt in der Sortierung der Aufwendungen. | clear; table "|Gesamtkostenverfahren|Umsatzkostenverfahren" "Aufwand sortiert nach|Arten (Material, Personal, Abschreibung)|Funktionen (Herstellung, Vertrieb, Verwaltung)" "welche Leistung?|ganze Produktion (mit Lager)|nur das Verkaufte" "Jahresüberschuss|gleich|gleich" at=T w=1150 id=tv

## explain | Einfach erklärt
| place board; pose teacher point
Das Umsatzkostenverfahren beginnt mit den Umsatzerlösen und zieht die Herstellungskosten der verkauften Produkte ab. Das ergibt das Bruttoergebnis vom Umsatz. | calc "Umsatzerlöse − Herstellungskosten der verkauften Leistungen = Bruttoergebnis vom Umsatz" at=T w=1150 id=cu
Dann kommen Vertriebskosten, allgemeine Verwaltungskosten, sonstige betriebliche Erträge und Aufwendungen. | calc+ "− Vertriebskosten − allg. Verwaltungskosten + sonst. betr. Erträge − sonst. betr. Aufwendungen" id=cu
Danach das Finanzergebnis und die Steuern, genau wie beim Gesamtkostenverfahren. Am Ende steht derselbe Jahresüberschuss. | calc+ "± Finanzergebnis − Steuern vom Einkommen und Ertrag − sonstige Steuern" id=cu; calc+ "!= Jahresüberschuss (gleich wie beim GKV)" id=cu
?? q1

## story | Die Geschichte
| place boardroom; actor p1 p1 x=330 label="Vorstand"; actor aydin aydin x=1250 face=l
Dr. Aydin erklärt: Beim Umsatzkostenverfahren fragt man nicht, wofür das Geld ausgegeben wurde, sondern wo im Unternehmen. | say aydin "Wo, nicht wofür."
Die Löhne der Fabrik gehören zur Herstellung, die Löhne im Verkauf zum Vertrieb, die Löhne der Buchhaltung zur Verwaltung. | flow f1 "Herstellung|Fabrik" "Vertrieb|Verkauf, Werbung" "Verwaltung|Buchhaltung, Leitung" at=TR w=570
Und Stühle, die noch auf Lager stehen? Die tauchen beim Umsatzkostenverfahren gar nicht auf, nur das Verkaufte zählt. | mood p1 surprised
Darum braucht es hier keine Bestandsveränderungen. | say p1 "Ah, deshalb!"

## example | Beispiel mit echten Zahlen
| place board; table "Posten (UKV)|€" at=T w=1150 id=te
Umsatzerlöse 900.000 €, minus Herstellungskosten der verkauften Stühle 600.000 €: Bruttoergebnis 300.000 €. | row+ "Umsatzerlöse 900.000 − Herstellungskosten 600.000|300.000 (Bruttoergebnis)" id=te
Minus Vertrieb 120.000 €, Verwaltung 80.000 €, plus sonstige Erträge 10.000 €, minus sonstige Aufwendungen 10.000 €: 100.000 €. | row+ "− Vertrieb 120.000 − Verwaltung 80.000 + sonst. Ertr. 10.000 − sonst. Aufw. 10.000|100.000" id=te
Finanzergebnis minus 10.000 €, Steuern 27.000 € und 3.000 €: wieder ein Jahresüberschuss von 60.000 €. | row+ "± Finanz −10.000 − Steuern 27.000 − sonst. Steuern 3.000|!60.000 (Jahresüberschuss)" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So baust du die UKV-Staffel" at=L w=1150
Schritt eins: Umsatzerlöse minus Herstellungskosten der verkauften Leistungen, Bruttoergebnis vom Umsatz. | list+ "Umsatzerlöse − HK = Bruttoergebnis vom Umsatz" style=num
Schritt zwei: Vertriebs- und Verwaltungskosten abziehen. | list+ "− Vertrieb − Verwaltung" style=num
Schritt drei: Sonstige betriebliche Erträge dazu, sonstige Aufwendungen ab. | list+ "+ sonst. Erträge − sonst. Aufwendungen" style=num
Schritt vier: Finanzergebnis und Steuern wie beim Gesamtkostenverfahren. | list+ "± Finanz − Steuern = Jahresüberschuss" style=num

## booking | Buchungssätze und Konten
| place board
Auch beim Umsatzkostenverfahren werden die Erfolgskonten über das GuV-Konto abgeschlossen. Im Kontenrahmen ist #8020 das GuV-Konto für das Gesamtkostenverfahren. | tk t1 8020 at=L w=560 name="GuV-Konto (GKV)"
Für das Umsatzkostenverfahren werden die Aufwendungen nach Funktionen umgerechnet. Der Saldo, also der Gewinn, ist derselbe. | note "Saldo GKV = Saldo UKV = Jahresüberschuss" at=R w=560 color=green
Für die Prüfung wichtig: die Staffel und die Begriffe richtig zuordnen. | note "Bruttoergebnis vom Umsatz = nur UKV · Rohergebnis = nur GKV" at=BL w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: Bestandsveränderungen ins Umsatzkostenverfahren schreiben. Die gibt es nur beim Gesamtkostenverfahren. | note "Bestandsveränderungen: nur GKV" at=L w=1150 id=n1 color=red
Fehler zwei: Rohergebnis und Bruttoergebnis vom Umsatz verwechseln. | note "Rohergebnis (GKV) ≠ Bruttoergebnis vom Umsatz (UKV)" at=BL w=1150 id=n2 color=red
Und ein Widerspruch: Dein Skript zeigt auf Seite 28 neunzehn Posten, mit außerordentlichem Ergebnis. Das IKR-Blatt zeigt die aktuelle Fassung mit sechzehn Posten. Frag deinen Lehrer, welche gilt. | note "⚡ Skript S. 28: 19 Posten (mit „außerordentlich“) · IKR-Blatt: 16 Posten (seit 2016)" at=BL w=1150 id=n2 color=blue

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Umsatzkostenverfahren: Aufwand nach Funktionen, Herstellung, Vertrieb, Verwaltung. Nur das Verkaufte zählt. | list+ "UKV: nach Funktionen · nur das Verkaufte"
Umsatzerlöse minus Herstellungskosten ergibt das Bruttoergebnis vom Umsatz. | list+ "Umsatz − HK = Bruttoergebnis vom Umsatz"
Gesamtkostenverfahren: Aufwand nach Arten, die ganze Produktion mit Bestandsveränderungen. | list+ "GKV: nach Arten · mit Bestandsveränderungen"
Beide Verfahren führen zum gleichen Jahresüberschuss. | list+ "gleicher Jahresüberschuss"
?? q3
`,
    q: {
      q1: Q('Was zieht das Umsatzkostenverfahren zuerst von den Umsatzerlösen ab?', ['die Herstellungskosten der verkauften Leistungen', 'den Materialaufwand', 'die Bestandsveränderungen', 'die Steuern'], 0,
        'Zuerst die Herstellungskosten der zur Erzielung der Umsatzerlöse erbrachten Leistungen. Das ergibt das Bruttoergebnis vom Umsatz.',
        ['', 'Materialaufwand ist eine Aufwandsart – das ist GKV.', 'Bestandsveränderungen gibt es nur im GKV.', 'Steuern kommen am Ende.'],
        { twin: Q('Wie gliedert das UKV die Aufwendungen?', ['nach Funktionen: Herstellung, Vertrieb, Verwaltung', 'nach Arten: Material, Personal', 'nach Monaten', 'nach Kunden'], 0, 'UKV = Funktionen.') }),
      q2: Q('UKV: Umsatzerlöse 900.000 €, Herstellungskosten 600.000 €, Vertrieb 120.000 €, Verwaltung 80.000 €. Bruttoergebnis vom Umsatz?', ['300.000 €', '100.000 €', '180.000 €', '900.000 €'], 0,
        'Umsatzerlöse minus Herstellungskosten: 900.000 minus 600.000 gleich 300.000 €. Vertrieb und Verwaltung kommen erst danach.',
        ['', 'Da sind Vertrieb und Verwaltung schon abgezogen.', 'Da fehlt die Verwaltung – und das ist nicht das Bruttoergebnis.', 'Das sind nur die Umsatzerlöse.'],
        { calc: ['900.000 € − 600.000 € = 300.000 €'], twin: Q('Bruttoergebnis 300.000 €, Vertrieb 120.000 €, Verwaltung 80.000 €, sonstige Erträge 10.000 €, sonstige Aufwendungen 10.000 €. Ergebnis vor Finanzen?', ['100.000 €', '120.000 €', '200.000 €', '80.000 €'], 0, '300 − 120 − 80 + 10 − 10 = 100 Tsd. €.', [], { calc: ['300.000 − 120.000 − 80.000 + 10.000 − 10.000 = 100.000 €'] }) }),
      q3: Q('Prüfungsfrage: Führen Gesamtkostenverfahren und Umsatzkostenverfahren zum gleichen Jahresüberschuss?', ['Ja – nur die Gliederung der Aufwendungen ist anders.', 'Nein – das UKV zeigt immer mehr Gewinn.', 'Nein – das GKV zeigt immer mehr Gewinn.', 'Nur bei kleinen Kapitalgesellschaften.'], 0,
        'Ja. Beide führen zum selben Jahresüberschuss. Das Gesamtkostenverfahren gliedert nach Arten, das Umsatzkostenverfahren nach Funktionen.',
        ['', 'Der Gewinn ist gleich.', 'Der Gewinn ist gleich.', 'Das gilt für alle.'],
        { kind: 'exam', twin: Q('Welcher Posten kommt nur im Gesamtkostenverfahren vor?', ['Bestandsveränderungen', 'Umsatzerlöse', 'Steuern vom Einkommen und Ertrag', 'Jahresüberschuss'], 0, 'Bestandsveränderungen gehören zum GKV.') })
    },
    cq: [
      Q('Welcher Begriff gehört zum UKV?', ['Bruttoergebnis vom Umsatz', 'Rohergebnis', 'Gesamtleistung', 'Bestandsveränderungen'], 0, 'Bruttoergebnis vom Umsatz = UKV.'),
      Q('Löhne in der Fabrik gehören beim UKV zu …', ['den Herstellungskosten', 'den Vertriebskosten', 'den Verwaltungskosten', 'den Steuern'], 0, 'Funktion: Herstellung.'),
      Q('Wie viele Posten hat das UKV im IKR-Blatt (aktuelle Fassung)?', ['16', '19', '10', '25'], 0, 'IKR-Blatt: 16 Posten. Skript S. 28: 19 (ältere Fassung) – Lehrer fragen.')
    ],
    practice: { id: 'k5p-56b', title: 'GKV oder UKV?', source: 'Aufgabe wie in der Prüfung (Skript S. 27–28)', level: 1,
      text: 'Ordne die Begriffe dem richtigen Verfahren zu und berechne das Bruttoergebnis vom Umsatz: Umsatzerlöse 640.000 €, Herstellungskosten der verkauften Leistungen 410.000 €.',
      parts: [ch('Rohergebnis', ['Gesamtkostenverfahren', 'Umsatzkostenverfahren'], 0), ch('Vertriebskosten', ['Gesamtkostenverfahren', 'Umsatzkostenverfahren'], 1), ch('Bestandsveränderungen', ['Gesamtkostenverfahren', 'Umsatzkostenverfahren'], 0), num('Bruttoergebnis vom Umsatz', 230000)],
      hints: ['GKV: nach Arten, mit Lager · UKV: nach Funktionen', '640.000 − 410.000'], explain: 'Rohergebnis → GKV · Vertriebskosten → UKV · Bestandsveränderungen → GKV · Bruttoergebnis 230.000 €.' },
    sum: ['Umsatzkostenverfahren: Aufwendungen nach Funktionen (Herstellung, Vertrieb, Verwaltung); nur das Verkaufte zählt.', 'Umsatzerlöse − Herstellungskosten der verkauften Leistungen = Bruttoergebnis vom Umsatz.', '− Vertriebskosten − allgemeine Verwaltungskosten ± sonstige Erträge/Aufwendungen ± Finanzergebnis − Steuern = Jahresüberschuss.', 'GKV: nach Arten, mit Bestandsveränderungen, Rohergebnis. Beide Verfahren: gleicher Jahresüberschuss.', '⚡ Skript S. 28 (19 Posten, mit außerordentlichem Ergebnis) ≠ IKR-Blatt (16 Posten, aktuelle Fassung) – Lehrer fragen.']
  });
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
