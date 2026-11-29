/* RW GLN Coach – Kapitel 5 als Erklärvideos: 5.2.2 d–f Rechnungsabgrenzung und Überblick, 5.2 c Rückstellungen.
 * Quellen: Aufgabe 312, FOS-Prüfung 2015 (3.2), FOS-Prüfung 2014 (3.3/3.4), Skript S. 12, Abschlussprüfungen 2023–2025. */
(function (RW) {
  'use strict';
  const K = RW.K5, P = RW.Gen.parts, ch = P.ch, bk = P.bk, num = P.num;
  function Q(q, o, a, why, wrong, extra) { return Object.assign({ q: q, o: o, a: a, why: why, wrong: wrong || [] }, extra || {}); }

  /* ====================================================================================================================
   * 5.2.2 d–f RECHNUNGSABGRENZUNG UND ÜBERBLICK
   * ==================================================================================================================== */
  K.add('k5-522d', '5.2.2 d', 'Aktive Rechnungsabgrenzung – im Voraus bezahlt', {
    g: '5.2', topic: 'lg5-rap', steps: [0, 1], tasks: ['o-24-31'], place: 'cardealer', covers: ['522-arap', '522-anteil'],
    s: `
## hook | Einstieg
| place cardealer; actor lena lena x=330; actor max max x=1290 face=l; prop van van x=820
Lena kauft für ihre Möbelfirma Holzform einen Lieferwagen im Autohaus Brenner. | pose max present; mood lena happy
Am 1. Oktober zahlt sie gleich die Versicherung: 1.200 € für zwölf Monate im Voraus. | ~money lena max "1.200 €"
Aber am 31. Dezember sind erst drei der zwölf Monate vorbei. Ist der ganze Betrag wirklich Aufwand des alten Jahres? | think lena "Alles Aufwand?"; mood lena worried

## intro | Worum geht es?
| place board
Heute geht es um die aktive Rechnungsabgrenzung, kurz {ARAP|A-Rap}, auf dem Konto #2900. | title "5.2.2 d" "Aktive Rechnungsabgrenzung" "Konto 2900 · ARAP"
Du brauchst sie, wenn das Geld schon im alten Jahr fließt, der Aufwand aber ganz oder teilweise ins neue Jahr gehört. | clear; term "Geld" "fließt im alten Jahr – wir zahlen im Voraus" at=L w=1150; ~term "Aufwand" "gehört ganz oder teilweise ins neue Jahr"

## explain | Einfach erklärt
| place board; pose teacher point
Jedes Geschäftsjahr bekommt nur den Aufwand, der wirklich zu ihm gehört. | cal c1 10 12 old="3 Monate: altes Jahr" new="9 Monate: neues Jahr" title="Versicherungsschutz 1. Oktober bis 30. September" at=T w=1150
Die Versicherung schützt uns von Oktober bis September: drei Monate im alten Jahr, neun im neuen. | hl c1
Für neun Monate haben wir also bezahlt, aber den Schutz noch nicht bekommen. | note "Wir haben noch Anspruch auf 9 Monate Versicherungsschutz." at=BL w=1150 id=n1 color=blue
Dieser Anspruch ist wie eine Forderung, deshalb steht er auf der Aktivseite der Bilanz. Daher der Name: aktive Rechnungsabgrenzung. | note "Anspruch auf Leistung = wie eine Forderung → Aktivseite" at=BL w=1150 id=n1 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1180 face=l; actor lena lena x=330
Im Büro hat Frau Schulz aus der Buchhaltung die Zahlung am 1. Oktober ganz normal gebucht. | inv i1 "Versicherung Nordstern" "Beitragsrechnung" "Kfz-Versicherung Lieferwagen 1.10. bis 30.9.|1.200" total=1.200 at=TR; ~stamp BEZAHLT on=i1 color=green
Das Konto Versicherungsbeiträge zeigt deshalb 1.200 € Aufwand. | say schulz "1.200 € Aufwand gebucht."
Am 31. Dezember schaut sie auf den Kalender und stutzt. | prop cal calendar x=760 y=620 s=0.8; mood schulz surprised; ~think schulz "9 Monate gehören ins neue Jahr!"
Sie nimmt den Teil des neuen Jahres aus dem Aufwand heraus und parkt ihn auf dem Konto #2900. | pose schulz point; mood schulz happy
Am 1. Januar holt sie ihn wieder heraus. Jetzt wird er Aufwand des neuen Jahres. | say lena "Clever!"; mood lena happy

## example | Beispiel mit echten Zahlen
| place board; calc "Zahlung am 1.10.: 1.200 € für 12 Monate" at=L w=1150 title="Die Zahlen"
Gezahlt wurden 1.200 € für zwölf Monate. | hl calc
Pro Monat sind das 1.200 € ÷ 12 = 100 €. | calc+ "1.200 € ÷ 12 = 100 € pro Monat"
Altes Jahr, Oktober bis Dezember: 3 × 100 € = 300 €. | calc+ "Altes Jahr: 3 Monate × 100 € = 300 €"
Neues Jahr, Januar bis September: 9 × 100 € = 900 €. Diese 900 € werden abgegrenzt. | calc+ "!Neues Jahr: 9 Monate × 100 € = 900 € → abgrenzen"

## steps | Schritt für Schritt
| place board; pose teacher point
Schritt eins, am 1. Oktober: Die Zahlung wird voll als Aufwand gebucht. | flow f1 "1.10.|Zahlung voll als Aufwand" at=T w=1150
Schritt zwei, am 31. Dezember: Der Anteil des neuen Jahres kommt aus dem Aufwand heraus und auf die aktive Rechnungsabgrenzung. | flow+ f1 "31.12.|Anteil neues Jahr → 2900"
Schritt drei, am 1. Januar: Die Abgrenzung wird aufgelöst und Aufwand des neuen Jahres. | flow+ f1 "1.1.|2900 auflösen → Aufwand"
Ergebnis: Das alte Jahr trägt nur 300 € Aufwand, das neue Jahr 900 €. | note "Altes Jahr: 300 € Aufwand · Neues Jahr: 900 € Aufwand" at=BL w=1150 color=green

## booking | Buchungssätze und Konten
| place board; tk t1 6900 at=L w=520; tk t2 2900 at=R w=520
Am 1. Oktober: #6900 Versicherungsbeiträge an #2800 Bank, 1.200 €. | book 6900=1.200 an 2800=1.200 at=BL w=1150 title="1.10. Zahlung"; post t1 S "2800 Bank" 1.200
Am 31. Dezember: #2900 an #6900, 900 €. Im Soll steht #2900, weil unser Anspruch, ein Aktivkonto, zunimmt. | book 2900=900 an 6900=900 at=BL w=1150 title="31.12. Abgrenzung"; post t2 S "6900" 900 mark=new; ~post t1 H "2900" 900 mark=new
Im Haben steht #6900, weil der Aufwand des alten Jahres sinkt. Im Konto bleiben genau 300 €. | hl t1
Am 1. Januar wird aufgelöst: #6900 an #2900, 900 €. | book 6900=900 an 2900=900 at=BL w=1150 title="1.1. Auflösung"
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: den Anteil des alten Jahres abgrenzen. Abgegrenzt wird immer der Teil, der ins neue Jahr gehört. | book 2900=300 an 6900=300 at=L w=560 id=w1 title="falsch"; no w1; ~book 2900=900 an 6900=900 at=R w=560 id=r1 title="richtig"; ~ok r1
Fehler zwei: #2900 mit #2690 verwechseln. #2690 nimmst du nur, wenn noch gar kein Geld geflossen ist. | note "2900 = Geld schon bezahlt · 2690 = Geld kommt erst noch" at=BL w=1150 id=n2 color=red
Fehler drei: die Auflösung am 1. Januar vergessen. Dann fehlt dem neuen Jahr der Aufwand. | note "1.1.: Aufwandskonto an 2900 – nicht vergessen!" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Geld im alten Jahr bezahlt, Aufwand ganz oder teilweise im neuen Jahr: aktive Rechnungsabgrenzung, Konto #2900. | list+ "Geld alt, Aufwand (teilweise) neu → 2900 ARAP"
Am 31. Dezember buchst du #2900 an das Aufwandskonto, nur mit dem Anteil des neuen Jahres. | list+ "31.12.: 2900 an Aufwand (Anteil neues Jahr)"
Am 1. Januar löst du auf: Aufwandskonto an #2900. | list+ "1.1.: Aufwand an 2900 (Auflösung)"
Und gerechnet wird über Monate: Betrag durch Laufzeit, mal Monate im neuen Jahr. | list+ "Betrag ÷ Laufzeit × Monate im neuen Jahr"
?? q3
`,
    q: {
      q1: Q('Am 1. Oktober zahlst du 1.200 € Versicherung für 12 Monate im Voraus. Welcher Teil gehört ins neue Jahr?', ['900 € (9 Monate)', '300 € (3 Monate)', '1.200 € (alles)', '0 € – bezahlt ist bezahlt'], 0,
        'Oktober bis Dezember sind drei Monate im alten Jahr. Die restlichen neun Monate, also 900 €, gehören ins neue Jahr.',
        ['', '300 € ist der Anteil des ALTEN Jahres (Oktober–Dezember). Abgegrenzt wird der Teil für das neue Jahr.', 'Nur der Anteil für die Zeit nach dem 31.12. gehört ins neue Jahr – nicht alles.', 'Bezahlt ist nicht gleich Aufwand: Aufwand ist der Verbrauch der Leistung, und 9 Monate Schutz kommen erst im neuen Jahr.'],
        { calc: ['1.200 € ÷ 12 Monate = 100 € pro Monat', '9 Monate (Januar–September) × 100 € = 900 €'],
          twin: Q('Am 1. November zahlst du 3.000 € Lagermiete für 6 Monate im Voraus. Welcher Betrag gehört ins neue Jahr?', ['2.000 €', '1.000 €', '3.000 €', '500 €'], 0, 'November und Dezember gehören ins alte Jahr, Januar bis April (4 Monate) ins neue: 4 × 500 € = 2.000 €.', ['', '1.000 € ist der Anteil des alten Jahres (2 Monate).', 'Nur der Anteil nach dem 31.12. – nicht alles.', '500 € ist nur ein Monat.'], { calc: ['3.000 € ÷ 6 = 500 € pro Monat', '4 Monate × 500 € = 2.000 €'] }) }),
      q2: Q('Welcher Buchungssatz ist am 31. Dezember richtig?', ['2900 an 6900 900 €', '6900 an 2900 900 €', '2900 an 6900 300 €', '2690 an 6900 900 €'], 0,
        'Am 31. Dezember wird der Anteil des neuen Jahres abgegrenzt: #2900 an #6900, 900 €. #2900 steht im Soll, weil der Anspruch zunimmt, #6900 im Haben, weil der Aufwand sinkt.',
        ['', 'Das ist die Auflösung am 1. Januar – am 31.12. ist es genau umgekehrt.', '300 € ist der Anteil des alten Jahres; der bleibt Aufwand. Abgegrenzt werden 900 €.', '2690 (sonstige Forderungen) nimmst du, wenn noch KEIN Geld geflossen ist. Hier wurde schon bezahlt → 2900.'],
        { show: 'book 2900=900 an 6900=900 at=BL w=1150 title="31.12. richtig"; ok book',
          twin: Q('Lagermiete 3.000 € für November bis April wurde am 1.11. bezahlt (Konto 6700). Buchung am 31.12.?', ['2900 an 6700 2.000 €', '6700 an 2900 2.000 €', '2900 an 6700 1.000 €', '4900 an 6700 2.000 €'], 0, 'Vier von sechs Monaten gehören ins neue Jahr: 2.000 €. Aktive Abgrenzung: 2900 an 6700.', ['', 'Umgekehrt – das ist die Auflösung am 1.1.', '1.000 € ist der Anteil des alten Jahres.', '4900 ist passiv (Geld erhalten). Wir haben bezahlt → 2900.'], { calc: ['3.000 € ÷ 6 × 4 = 2.000 €'] }) }),
      q3: Q('Prüfung 2024: Am 3.4. wurde die Kfz-Steuer für den Transporter für 1.4. bis 31.3. des Folgejahres bezahlt: 408 € (Konto #7030). Buchung am 31.12.?', ['2900 an 7030 102 €', '2900 an 7030 306 €', '7030 an 2900 102 €', '4900 an 7030 102 €'], 0,
        'Januar bis März des Folgejahres, also drei Monate, gehören ins neue Jahr: 408 € ÷ 12 × 3 = 102 €. Der Aufwand wird gekürzt und aktiv abgegrenzt: #2900 an #7030, 102 €.',
        ['', '306 € ist der Anteil des alten Jahres (April–Dezember) – der bleibt Aufwand.', 'Das wäre die Auflösung im neuen Jahr.', '4900 ist passiv. Wir haben aber bezahlt, nicht Geld erhalten.'],
        { kind: 'exam', say: 'Prüfung 2024: Am 3. April wurde die Kfz-Steuer für den Transporter bezahlt, für die Zeit vom 1. April bis 31. März des Folgejahres: 408 €, Konto #7030. Wie lautet die Buchung am 31. Dezember?', calc: ['408 € ÷ 12 = 34 € pro Monat', '3 Monate (Januar–März) × 34 € = 102 €'], show: 'book 2900=102 an 7030:Kfz-Steuer=102 at=BL w=1150 title="31.12. Prüfung 2024"',
          twin: Q('Am 1.9. zahlst du die Versicherung für ein Jahr: 2.400 € (6900). Buchung am 31.12.?', ['2900 an 6900 1.600 €', '2900 an 6900 800 €', '6900 an 2900 1.600 €', '2690 an 6900 1.600 €'], 0, 'September bis Dezember sind 4 Monate alt, Januar bis August 8 Monate neu: 2.400 € ÷ 12 × 8 = 1.600 €.', ['', '800 € ist der Anteil des alten Jahres.', 'Umgekehrt – das ist die Auflösung.', '2690 nur, wenn noch kein Geld geflossen ist.'], { calc: ['2.400 € ÷ 12 = 200 € pro Monat', '8 Monate × 200 € = 1.600 €'] }) })
    },
    cq: [
      Q('Wofür steht das Konto 2900?', ['Aktive Rechnungsabgrenzung (ARAP)', 'Sonstige Forderungen', 'Passive Rechnungsabgrenzung (PRAP)', 'Sonstige Rückstellungen'], 0, '2900 = ARAP: Wir haben im Voraus bezahlt und noch Anspruch auf die Leistung.', ['', 'Sonstige Forderungen = 2690.', 'PRAP = 4900.', 'Sonstige Rückstellungen = 3900.']),
      Q('Wann brauchst du eine aktive Rechnungsabgrenzung?', ['Geld im alten Jahr bezahlt, Aufwand (teilweise) im neuen Jahr', 'Aufwand im alten Jahr, Zahlung erst im neuen Jahr', 'Geld im alten Jahr erhalten, Ertrag im neuen Jahr', 'Ertrag im alten Jahr, Geld erst im neuen Jahr'], 0, 'ARAP: Wir zahlen vorher, die Leistung (der Aufwand) kommt später.', ['', 'Das ist der Fall für 4890 Sonstige Verbindlichkeiten.', 'Das ist die passive Rechnungsabgrenzung 4900.', 'Das ist der Fall für 2690 Sonstige Forderungen.']),
      Q('Warum steht die ARAP auf der Aktivseite der Bilanz?', ['Wir haben noch Anspruch auf eine Leistung – wie bei einer Forderung.', 'Sie ist eine Schuld.', 'Sie ist ein Ertrag.', 'Sie gehört zum Eigenkapital.'], 0, 'Wer im Voraus bezahlt hat, bekommt die Leistung noch. Das ist ein Vermögenswert, also Aktivseite.'),
      Q('Was passiert am 1. Januar mit der ARAP?', ['Sie wird aufgelöst: Aufwandskonto an 2900.', 'Nichts – sie bleibt das ganze Jahr stehen.', 'Sie wird überwiesen: 2900 an 2800.', 'Sie wird als Ertrag gebucht.'], 0, 'Am 1.1. wird aufgelöst, damit der Aufwand im neuen Jahr erscheint, wo er hingehört.'),
      Q('Am 1.12. werden 1.800 € Zinsen für 6 Monate im Voraus gezahlt (7510). Wie viel wird abgegrenzt?', ['1.500 €', '300 €', '1.800 €', '900 €'], 0, 'Ein Monat (Dezember) gehört ins alte Jahr, fünf Monate ins neue: 1.800 € ÷ 6 × 5 = 1.500 €.', ['', '300 € ist der Anteil des alten Jahres (Dezember).', 'Nur der Anteil des neuen Jahres wird abgegrenzt.', '900 € wären 3 Monate.'], { calc: ['1.800 € ÷ 6 = 300 € pro Monat', '5 Monate × 300 € = 1.500 €'] })
    ],
    sum: ['Geld im alten Jahr bezahlt, Aufwand (teilweise) im neuen Jahr → aktive Rechnungsabgrenzung, Konto 2900.', '31.12.: 2900 an Aufwandskonto – nur der Anteil des neuen Jahres.', '1.1.: Aufwandskonto an 2900 (Auflösung).', 'Rechnung: Betrag ÷ Laufzeit in Monaten × Monate im neuen Jahr.', 'Nicht verwechseln: 2690 = Geld kommt erst noch; 4900 = Geld im Voraus erhalten.']
  });
  K.add('k5-522e', '5.2.2 e', 'Passive Rechnungsabgrenzung – im Voraus erhalten', {
    g: '5.2', topic: 'lg5-rap', steps: [2, 3], tasks: ['o-fos15-32', 'o-24-33'], place: 'realestate', covers: ['522-prap'],
    s: `
## hook | Einstieg
| place realestate; actor roth roth x=1250 face=l label="Frau Roth · Mieterin"; actor lena lena x=380
Diesmal ist Holzform die Vermieterin: Frau Roth mietet von Lena Geschäftsräume, 1.500 € im Monat. | prop k key x=820 y=760 s=0.7; pose lena give
Am 1. Dezember überweist Frau Roth gleich die Miete für Dezember, Januar und Februar: 4.500 €. | ~money roth lena "4.500 €"
Lena freut sich über das Geld. Aber ist das alles Ertrag des alten Jahres? | mood lena happy; ~think lena "Alles Ertrag?"

## intro | Worum geht es?
| place board
Heute geht es um die passive Rechnungsabgrenzung, kurz {PRAP|P-Rap}, Konto #4900. | title "5.2.2 e" "Passive Rechnungsabgrenzung" "Konto 4900 · PRAP"
Geld schon im alten Jahr erhalten, der Ertrag gehört aber ganz oder teilweise ins neue Jahr. | clear; term "Geld" "erhalten im alten Jahr (Vorauszahlung an uns)" at=L w=1150; ~term "Ertrag" "gehört ganz oder teilweise ins neue Jahr"

## explain | Einfach erklärt
| place board; pose teacher point
Von den drei Monaten gehört nur der Dezember ins alte Jahr. Januar und Februar gehören ins neue Jahr. | cal c1 12 3 old="Dez: 1.500 €" new="Jan + Feb: 3.000 €" title="Miete Dezember bis Februar, erhalten am 1.12." at=T w=820 pay=1
Für Januar und Februar haben wir das Geld schon, schulden aber noch die Leistung: Frau Roth darf die Räume noch nutzen. | note "Wir schulden noch eine Leistung → wie eine Verbindlichkeit → Passivseite" at=BL w=1150 id=n1 color=blue
Deshalb heißt sie passive Rechnungsabgrenzung. Sie ist das Spiegelbild der aktiven. | note "ARAP 2900: wir haben vorausbezahlt · PRAP 4900: wir haben Vorauszahlung erhalten" at=BL w=1150 id=n1 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz kennt zwei Wege, und beide sind richtig. | say schulz "Zwei Wege – beide richtig!"
Weg A: Am 1. Dezember bucht sie alles als Mietertrag. Am 31. Dezember grenzt sie Januar und Februar ab, am 1. Januar löst sie wieder auf. | flow f1 "1.12.|alles Ertrag" "31.12.|3.000 abgrenzen" "1.1.|auflösen" at=T w=1100
Weg B, so wie in der FOS-Prüfung 2015: Sie teilt schon bei der Zahlung auf, 1.500 € Ertrag und 3.000 € passive Abgrenzung. | flow f2 "1.12.|sofort aufteilen: 1.500 Ertrag + 3.000 PRAP" at=BL w=900
Am Ende hat das alte Jahr in beiden Fällen genau 1.500 € Ertrag. | mood lena happy; say lena "Gleiches Ergebnis!"

## example | Beispiel mit echten Zahlen
| place board; calc "Erhalten am 1.12.: 4.500 € für 3 Monate" at=L w=1150 title="FOS-Prüfung 2015, Aufgabe 3.2"
Pro Monat: 4.500 € ÷ 3 = 1.500 €. | calc+ "4.500 € ÷ 3 = 1.500 € pro Monat"
Altes Jahr, also Dezember: 1.500 € Ertrag. | calc+ "Dezember: 1.500 € → Ertrag altes Jahr"
Neues Jahr, Januar und Februar: 2 × 1.500 € = 3.000 €. Diese 3.000 € werden passiv abgegrenzt. | calc+ "!Jan + Feb: 2 × 1.500 € = 3.000 € → 4900"

## steps | Schritt für Schritt
| place board; pose teacher point; table "Weg|Datum|Buchung" at=T w=1150 id=tw
Weg A, Schritt eins: am 1. Dezember #2800 an #5401, 4.500 €. | row+ "A|1.12.|2800 an 5401 4.500 €" id=tw
Schritt zwei: am 31. Dezember #5401 an #4900, 3.000 €. Schritt drei: am 1. Januar #4900 an #5401, 3.000 €. | row+ "A|31.12.|5401 an 4900 3.000 €" id=tw; ~row+ "A|1.1.|4900 an 5401 3.000 €" id=tw
Weg B in einem Satz: #2800 4.500 € an #5401 1.500 € und an #4900 3.000 €. | row+ "!B|1.12.|2800 4.500 an 5401 1.500 / 4900 3.000" id=tw

## booking | Buchungssätze und Konten
| place board; tk t1 5401 at=L w=520; tk t2 4900 at=R w=520
Am 31. Dezember, Weg A: #5401 an #4900, 3.000 €. Der Ertrag sinkt, also #5401 im Soll. | book 5401=3.000 an 4900=3.000 at=BL w=1150 title="31.12. Abgrenzung (Weg A)"; post t1 H "2800" 4.500; post t1 S "4900" 3.000 mark=new
Die Leistungsschuld wächst, also #4900 im Haben. Im Mietertrag bleiben genau 1.500 €. | post t2 H "5401" 3.000 mark=new; hl t1
Am 1. Januar wird aufgelöst: #4900 an #5401, und das neue Jahr bekommt seinen Ertrag. | book 4900=3.000 an 5401=3.000 at=BL w=1150 title="1.1. Auflösung"
?? q2

## mistakes | Typische Fehler
| place board
Prüfungsfalle aus Aufgabe 312: Dort stand #3900 statt #4900. #3900 ist eine Rückstellung, und die passt hier nicht. | book 5401=3.000 an 3900=3.000 at=L w=560 id=w1 title="Aufgabe 312: falsch"; no w1; ~book 5401=3.000 an 4900=3.000 at=R w=560 id=r1 title="richtig"; ~ok r1
Bei einer Rückstellung ist die Höhe ungewiss. Hier ist alles bekannt, wir haben das Geld ja schon. | note "Rückstellung = ungewiss · PRAP = alles bekannt" at=BL w=1150 id=n1 color=red
Und nicht den Anteil des alten Jahres abgrenzen: Abgegrenzt wird, was ins neue Jahr gehört. | note "Abgrenzen: den Anteil des NEUEN Jahres (3.000 €)" at=BL w=1150 id=n1 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Geld im alten Jahr erhalten, Ertrag ganz oder teilweise im neuen: passive Rechnungsabgrenzung, Konto #4900. | list+ "Geld erhalten alt, Ertrag (teilweise) neu → 4900 PRAP"
Weg A: am 31. Dezember Ertragskonto an #4900, am 1. Januar #4900 an Ertragskonto. | list+ "A: 31.12. Ertrag an 4900 · 1.1. 4900 an Ertrag"
Weg B: schon bei der Zahlung aufteilen. Beide Wege sind richtig. | list+ "B: 2800 an Ertrag + 4900 (sofort aufteilen)"
Passive Abgrenzung ist #4900, nie #3900. | list+ "4900 – nicht 3900!" style=warn
?? q3
`,
    q: {
      q1: Q('Ein Mieter zahlt uns im Dezember die Miete für Januar. Welcher Fall der Abgrenzung ist das?', ['Passive Rechnungsabgrenzung (4900)', 'Aktive Rechnungsabgrenzung (2900)', 'Sonstige Forderung (2690)', 'Sonstige Verbindlichkeit (4890)'], 0,
        'Geld im alten Jahr erhalten, Ertrag im neuen Jahr: passive Rechnungsabgrenzung, Konto #4900.',
        ['', 'Aktiv wäre es, wenn WIR im Voraus bezahlt hätten.', '2690 nimmst du, wenn das Geld erst noch kommt.', '4890 ist ein Aufwand, den wir noch zahlen müssen.'],
        { twin: Q('Wir haben im Dezember die Lagermiete für Januar bezahlt. Welcher Fall?', ['Aktive Rechnungsabgrenzung (2900)', 'Passive Rechnungsabgrenzung (4900)', 'Sonstige Forderung (2690)', 'Sonstige Verbindlichkeit (4890)'], 0, 'Wir haben vorausbezahlt, der Aufwand gehört ins neue Jahr → 2900.') }),
      q2: Q('Weg B (FOS 2015): Am 1.12. erhalten wir 4.500 € Miete für Dezember bis Februar. Welcher Buchungssatz ist richtig?', ['2800 4.500 an 5401 1.500 / 4900 3.000', '2800 4.500 an 5401 3.000 / 4900 1.500', '2800 an 5401 4.500', '2800 4.500 an 5401 1.500 / 3900 3.000'], 0,
        'Dezember gehört ins alte Jahr: 1.500 € Mietertrag. Januar und Februar, 3.000 €, kommen auf die passive Rechnungsabgrenzung.',
        ['', 'Vertauscht: Ertrag des alten Jahres ist nur der Dezember (1.500 €).', 'Das ist Weg A – dann musst du am 31.12. noch abgrenzen. Als Ein-Satz-Lösung fehlt die Abgrenzung.', '3900 ist eine Rückstellung – richtig ist 4900.'],
        { calc: ['4.500 € ÷ 3 = 1.500 € pro Monat', 'Dez = 1.500 € Ertrag · Jan + Feb = 3.000 € PRAP'],
          twin: Q('Am 1.11. erhalten wir 6.000 € Pacht für November bis April. Sofort aufgeteilt?', ['2800 6.000 an 5401 2.000 / 4900 4.000', '2800 6.000 an 5401 4.000 / 4900 2.000', '2800 an 4900 6.000', '2800 6.000 an 5401 2.000 / 2900 4.000'], 0, '6 Monate à 1.000 €: Nov + Dez = 2.000 € Ertrag, Jan–Apr = 4.000 € PRAP.', [], { calc: ['6.000 € ÷ 6 = 1.000 € pro Monat'] }) }),
      q3: Q('FOS 2015, 3.2: Gegeben ist der Buchungssatz vom 01.12.: 2800 4.500 an 5401 1.500 / 4900 3.000. Welcher Geschäftsfall liegt zugrunde?', ['Die Miete für vermietete Räume für Dezember bis Februar (4.500 €) wird uns am 1.12. überwiesen.', 'Wir überweisen die Miete für Dezember bis Februar im Voraus.', 'Ein Mieter zahlt die Miete für Oktober bis Dezember nachträglich.', 'Wir erhalten 4.500 € Zinsen, davon 3.000 € für das alte Jahr.'], 0,
        'Geld kommt herein, 1.500 € sind Mietertrag, 3.000 € sind passiv abgegrenzt. Also hat uns ein Mieter die Miete für Dezember bis Februar im Voraus überwiesen.',
        ['', 'Wir würden zahlen: Dann stünde 2800 im Haben.', 'Nachträglich gezahlte Miete wäre keine PRAP.', '5401 ist Mietertrag, keine Zinsen – und 4900 ist der Teil des NEUEN Jahres.'],
        { kind: 'exam', say: 'FOS-Prüfung 2015, Aufgabe 3.2: Gegeben ist der Buchungssatz vom 1. Dezember: #2800, 4.500 €, an #5401, 1.500 €, und an #4900, 3.000 €. Welcher Geschäftsfall liegt zugrunde?',
          twin: Q('Prüfung 2024, 3.3: Am 30.12. erhalten wir die Januarmiete 1.200 € (gebucht 2800 an 5401). Buchung am 31.12.?', ['5401 an 4900 1.200 €', '4900 an 5401 1.200 €', '2900 an 5401 1.200 €', '5401 an 3900 1.200 €'], 0, 'Der Ertrag gehört ins neue Jahr: Ertrag kürzen und passiv abgrenzen, 5401 an 4900.') })
    },
    cq: [
      Q('Wofür steht 4900?', ['Passive Rechnungsabgrenzung (PRAP)', 'Sonstige Verbindlichkeiten', 'Sonstige Rückstellungen', 'Aktive Rechnungsabgrenzung'], 0, '4900 = PRAP.'),
      Q('Warum ist die PRAP auf der Passivseite?', ['Wir schulden noch eine Leistung – wie eine Verbindlichkeit.', 'Weil sie Eigenkapital ist.', 'Weil Geld fehlt.', 'Weil sie ein Aufwand ist.'], 0, 'Wer im Voraus kassiert hat, muss noch leisten.'),
      Q('Sind Weg A und Weg B beide richtig?', ['Ja, das Ergebnis ist gleich.', 'Nein, nur Weg A.', 'Nein, nur Weg B.', 'Nur in der Prüfung 2015.'], 0, 'Beide führen zu 1.500 € Ertrag im alten Jahr – die App wertet beide als richtig.'),
      Q('Warum ist 3900 bei einer Vorauszahlung falsch?', ['Rückstellungen sind für ungewisse Schulden; hier ist alles bekannt.', 'Weil 3900 aktiv ist.', 'Weil 3900 ein Ertrag ist.', 'Weil 3900 nicht existiert.'], 0, 'PRAP: Betrag und Zeitraum sind bekannt, das Geld ist da → 4900.')
    ],
    sum: ['Geld im alten Jahr erhalten, Ertrag (teilweise) im neuen → passive Rechnungsabgrenzung 4900 (Passivseite).', 'Weg A: 2800 an Ertrag; 31.12. Ertrag an 4900; 1.1. 4900 an Ertrag.', 'Weg B (FOS 2015): 2800 an Ertrag (Anteil alt) + 4900 (Anteil neu) – gleich richtig.', 'Abgegrenzt wird der Anteil des neuen Jahres.', '4900, nicht 3900 (Fehler in Aufgabe 312).']
  });

  K.add('k5-522f', '5.2.2 f', 'Die vier Fälle der Abgrenzung im Überblick', {
    g: '5.2', topic: 'lg5-rap', steps: [0], tasks: ['o-za-lt'], place: 'street', covers: ['522-matrix', '522-idee'],
    s: `
## hook | Einstieg
| place street; actor lena lena x=300; actor schulz schulz x=1300 face=l
31. Dezember, kurz vor Feierabend. Frau Schulz hat noch vier Belege auf dem Tisch. | prop d1 doc x=600 y=640 s=0.6 label="1"; prop d2 doc x=720 y=640 s=0.6 label="2"; prop d3 doc x=840 y=640 s=0.6 label="3"; prop d4 doc x=960 y=640 s=0.6 label="4"
Jeder Beleg ist ein anderer Fall der zeitlichen Abgrenzung. | say schulz "Vier Belege, vier Konten!"
Wenn du die zwei richtigen Fragen stellst, findest du immer das richtige Konto. | think lena "Welche zwei Fragen?"

## intro | Worum geht es?
| place board
Heute fassen wir die zeitliche Abgrenzung zusammen: vier Fälle, vier Konten. | title "5.2.2 f" "Die vier Fälle im Überblick" "2690 · 4890 · 2900 · 4900"
Frage eins: Ist es Aufwand oder Ertrag? Frage zwei: Wann fließt das Geld, vorher oder nachher? | clear; note "1. Aufwand oder Ertrag?   2. Geld vorher (altes Jahr) oder nachher (neues Jahr)?" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point; table "|Aufwand (wir zahlen)|Ertrag (wir bekommen)" at=T w=1150 id=tm
Erfolg im alten Jahr, Geld erst im neuen: Bei Aufwand ist das #4890, bei Ertrag #2690. | row+ "Geld kommt erst im neuen Jahr|4890 Sonstige Verbindlichkeiten|2690 Sonstige Forderungen" id=tm
Geld schon im alten Jahr, Erfolg ganz oder teilweise im neuen: Bei Aufwand #2900, bei Ertrag #4900. | row+ "Geld schon im alten Jahr|2900 ARAP (aktive RAP)|4900 PRAP (passive RAP)" id=tm
Merke: Die „sonstigen“ entstehen, wenn noch kein Geld geflossen ist. Die Rechnungsabgrenzungen, wenn das Geld schon geflossen ist. | note "sonstige = Geld fehlt noch · RAP = Geld schon geflossen" at=BL w=1150 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1250 face=l; actor lena lena x=300
Beleg eins: Die Versicherung für das nächste Halbjahr wurde schon bezahlt. Aufwand, Geld vorher: #2900. | inv i1 "Beleg 1" "Versicherung Jan–Jun, bezahlt 15.12." "Beitrag|600" at=TR; stamp "2900" on=i1 color=blue
Beleg zwei: Ein Kunde hat die Januarmiete schon überwiesen. Ertrag, Geld vorher: #4900. | inv i1 "Beleg 2" "Mieteingang 28.12. für Januar" "Miete|900" at=TR; stamp "4900" on=i1 color=blue
Beleg drei: Die Stromrechnung für Dezember kommt erst im Januar. Aufwand, Geld nachher: #4890. | inv i1 "Beleg 3" "Strom Dezember (Rechnung im Januar)" "Strom netto|300" at=TR; stamp "4890" on=i1 color=blue
Beleg vier: Zinsen für unser Darlehen an einen Kunden kommen erst im Januar. Ertrag, Geld nachher: #2690. | inv i1 "Beleg 4" "Zinsen Dezember (Zahlung im Januar)" "Zinsen|150" at=TR; stamp "2690" on=i1 color=blue; mood schulz happy

## example | Beispiel mit echten Zahlen
| place board; table "Beleg|Fall|Buchung 31.12." at=T w=1150 id=te
Versicherung 600 € für Januar bis Juni, bezahlt im Dezember: #2900 an #6900, 600 €. | row+ "1 Versicherung Jan–Jun|Aufwand, Geld vorher|2900 an 6900 600 €" id=te
Januarmiete 900 € schon erhalten und als Ertrag gebucht: #5401 an #4900, 900 €. | row+ "2 Januarmiete erhalten|Ertrag, Geld vorher|5401 an 4900 900 €" id=te
Strom Dezember 300 € netto, Rechnung erst im Januar: #6050 an #4890, 300 €. | row+ "3 Strom Dezember|Aufwand, Geld nachher|6050 an 4890 300 €" id=te
Zinsen Dezember 150 €, Zahlung im Januar: #2690 an #5710, 150 €. | row+ "4 Zinsen für uns|Ertrag, Geld nachher|2690 an 5710 150 €" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "Der Entscheidungsweg" at=L w=1150
Schritt eins: Gehört der Erfolg ganz oder teilweise in ein anderes Jahr als die Zahlung? Wenn nein, keine Abgrenzung. | list+ "Erfolg und Zahlung im selben Jahr? → keine Abgrenzung" style=num
Schritt zwei: Aufwand oder Ertrag? | list+ "Aufwand oder Ertrag?" style=num
Schritt drei: Geld vorher oder nachher? | list+ "Geld vorher → RAP (2900/4900) · nachher → sonstige (4890/2690)" style=num
Schritt vier: Betrag anteilig über Monate berechnen und Vorsteuer-Regel beachten. | list+ "Anteil berechnen · Vorsteuer-Regel" style=num

## booking | Buchungssätze und Konten
| place board
Bei den Rechnungsabgrenzungen wird der Erfolg korrigiert: #2900 an Aufwand, Ertrag an #4900. Am 1. Januar wird aufgelöst. | book 2900 an 6900 at=L w=560 id=b1 title="ARAP"; ~book 5401 an 4900 at=R w=560 id=b2 title="PRAP"
Bei den sonstigen wird der Erfolg erst gebucht: Aufwand an #4890, #2690 an Ertrag. Bei der Zahlung wird ausgeglichen. | book 6050 an 4890 at=BL w=560 id=b3 title="sonstige Verb."; ~book 2690 an 5710 at=BR w=560 id=b4 title="sonstige Ford."
Aktiv sind #2900 und #2690, beides Ansprüche. Passiv sind #4900 und #4890, beides Schulden. | hide b4; note "Aktiv: 2900, 2690 (Ansprüche) · Passiv: 4900, 4890 (Schulden)" at=BL w=1150 id=b3 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: #2690 und #2900 verwechseln. Beide sind aktiv, aber bei #2900 ist das Geld schon geflossen. | note "2690 ↔ 2900: Ist das Geld schon geflossen?" at=L w=1150 id=n1 color=red
Fehler zwei: #4900 und #4890 verwechseln. Bei #4900 haben wir das Geld schon bekommen. | note "4890 ↔ 4900: Haben wir das Geld schon bekommen?" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Aufwand, Geld kommt später: #4890. Ertrag, Geld kommt später: #2690. | list+ "Geld nachher: Aufwand 4890 · Ertrag 2690"
Aufwand, Geld schon bezahlt: #2900. Ertrag, Geld schon erhalten: #4900. | list+ "Geld vorher: Aufwand 2900 · Ertrag 4900"
Immer nur den Anteil des richtigen Jahres buchen, und die Vorsteuer-Regel beachten. | list+ "Anteil berechnen · Vorsteuer-Regel"
?? q3
`,
    q: {
      q1: Q('Aufwand im alten Jahr, das Geld fließt erst im neuen Jahr. Welches Konto?', ['4890', '2690', '2900', '4900'], 0,
        'Aufwand und Geld später: Wir schulden noch etwas. Das ist eine sonstige Verbindlichkeit, #4890.',
        ['', '2690 wäre ein Ertrag, dessen Geld noch kommt.', '2900: Wir hätten schon bezahlt.', '4900: Wir hätten Geld schon erhalten.'],
        { twin: Q('Ertrag im alten Jahr, Geld kommt erst im neuen Jahr. Welches Konto?', ['2690', '4890', '2900', '4900'], 0, 'Uns steht Geld zu → sonstige Forderung 2690.') }),
      q2: Q('Im Dezember bezahlen wir die Kfz-Versicherung für Januar bis März (450 €, Konto 6900). Buchung am 31.12.?', ['2900 an 6900 450 €', '6900 an 4890 450 €', '5401 an 4900 450 €', '2690 an 6900 450 €'], 0,
        'Aufwand, Geld schon bezahlt, der ganze Zeitraum liegt im neuen Jahr: #2900 an #6900, 450 €.',
        ['', '4890 wäre richtig, wenn wir noch nicht bezahlt hätten.', '4900 ist für erhaltene Vorauszahlungen (Ertrag).', '2690 nur, wenn das Geld erst noch kommt.'],
        { twin: Q('Ein Kunde zahlt am 20.12. die Pacht für Januar (700 €), gebucht 2800 an 5401. Buchung am 31.12.?', ['5401 an 4900 700 €', '2900 an 5401 700 €', '2690 an 5401 700 €', '5401 an 4890 700 €'], 0, 'Ertrag, Geld schon erhalten → PRAP: 5401 an 4900.') }),
      q3: Q('Lückentext (5.2.2 e): Erträge des alten Jahres, die erst im neuen Jahr zu Einnahmen führen, werden auf dem Konto … erfasst.', ['2690 Sonstige Forderungen', '4890 Sonstige Verbindlichkeiten', '2900 ARAP', '5490 Periodenfremde Erträge'], 0,
        'Ertrag alt, Einnahme neu: Uns steht Geld zu. Das ist eine sonstige Forderung, #2690.',
        ['', '4890 ist für Aufwendungen, die wir noch zahlen müssen.', '2900 setzt voraus, dass WIR schon bezahlt haben.', '5490 brauchst du bei der Auflösung von Rückstellungen.'],
        { kind: 'exam', twin: Q('Lückentext: Aufwendungen des alten Jahres, die erst im neuen Jahr zu Ausgaben führen, werden auf … erfasst.', ['4890 Sonstige Verbindlichkeiten', '2690 Sonstige Forderungen', '4900 PRAP', '3900 Sonstige Rückstellungen'], 0, 'Aufwand alt, Ausgabe neu → 4890.') })
    },
    cq: [
      Q('Welche zwei Konten sind aktiv?', ['2900 und 2690', '4900 und 4890', '2900 und 4900', '2690 und 4890'], 0, '2900 und 2690 sind Ansprüche (Aktivseite).'),
      Q('Wann entstehen „sonstige“ Forderungen und Verbindlichkeiten?', ['wenn im alten Jahr noch kein Geld geflossen ist', 'wenn das Geld schon geflossen ist', 'nur bei Steuern', 'nur bei Mieten'], 0, 'Sonstige = Geld fehlt noch.'),
      Q('Welche Konten werden am 1. Januar aufgelöst?', ['2900 und 4900 (Rechnungsabgrenzungen)', '2690 und 4890', 'alle vier', 'keins'], 0, 'Die RAP-Posten werden am 1.1. aufgelöst; 2690/4890 werden bei der Zahlung ausgeglichen.'),
      Q('Strom für Dezember, Rechnung kommt im Januar. Welcher Fall?', ['Aufwand, Geld nachher → 4890', 'Aufwand, Geld vorher → 2900', 'Ertrag, Geld nachher → 2690', 'keine Abgrenzung'], 0, 'Verbrauch im Dezember, Zahlung später → 4890 (netto, weil noch keine Rechnung).')
    ],
    practice: { id: 'k5p-522f', title: 'Vier Belege am 31.12.', source: 'Aufgabe wie in der Prüfung (die vier Fälle)', level: 2,
      text: 'Buche die Abgrenzungen zum 31.12. (ganze Beträge gehören jeweils ins neue bzw. alte Jahr, keine Umsatzsteuer). 1) Am 15.12. wurde die Versicherung für Januar–Juni bezahlt: 600 € (gebucht auf 6900). 2) Am 28.12. ist die Januarmiete eines Mieters eingegangen: 900 € (gebucht auf 5401). 3) Der Strom für Dezember (300 €) wird im Januar abgerechnet und bezahlt. 4) Zinsen für Dezember aus einem von uns gewährten Darlehen (150 €) gehen im Januar ein.',
      parts: [bk('1) Versicherung', [['S', '2900', 600], ['H', '6900', 600]]), bk('2) Januarmiete', [['S', '5401', 900], ['H', '4900', 900]]), bk('3) Strom Dezember', [['S', '6050', 300], ['H', '4890', 300]]), bk('4) Zinsen Dezember', [['S', '2690', 150], ['H', '5710', 150]])],
      hints: ['Aufwand oder Ertrag? Geld vorher oder nachher?', 'Vorher: 2900 / 4900 · Nachher: 4890 / 2690'], explain: '1) 2900 an 6900 · 2) 5401 an 4900 · 3) 6050 an 4890 · 4) 2690 an 5710.' },
    sum: ['Aufwand, Geld nachher → 4890 · Ertrag, Geld nachher → 2690 (sonstige: noch kein Geld geflossen).', 'Aufwand, Geld vorher → 2900 ARAP · Ertrag, Geld vorher → 4900 PRAP (Geld schon geflossen).', 'Aktiv: 2900, 2690 · Passiv: 4900, 4890.', 'RAP-Posten am 1.1. auflösen; sonstige bei der Zahlung ausgleichen.']
  });

  /* ====================================================================================================================
   * 5.2 c RÜCKSTELLUNGEN
   * ==================================================================================================================== */
  K.add('k5-52ca', '5.2 c a', 'Rückstellungen bilden: Schulden mit ungewisser Höhe', {
    g: '5.2', topic: 'lg5-rst', steps: [0, 1], tasks: ['o-fos14-34', 'o-24-34', 'o-23-43'], place: 'factory', covers: ['52c-bildung'],
    s: `
## hook | Einstieg
| place factory; actor tom tom x=380; actor lena lena x=1250 face=l; prop cl cloud x=820 y=260
27. Dezember: Ein Unwetter beschädigt das Dach der Werkhalle. | mood tom surprised; say tom "Das Dach!"
Ein Bauunternehmen schätzt die Reparatur auf etwa 2.500 €. Repariert wird erst im Januar. | prop d doc x=820 y=700 s=0.7 label="Kostenvoranschlag"
Die genaue Rechnung kennt noch niemand. Gehört dieser Aufwand trotzdem ins alte Jahr? | think lena "Wie viel genau?"; mood lena worried

## intro | Worum geht es?
| place board
Heute geht es um Rückstellungen. Du bildest sie am 31. Dezember für Aufwand des alten Jahres, dessen Höhe oder Fälligkeit noch ungewiss ist. | title "5.2 c" "Rückstellungen bilden" "3700 · 3800 · 3900"
Man muss also schätzen. | clear; term "Rückstellung" "Schuld des alten Jahres, Höhe und/oder Fälligkeit ungewiss – geschätzt" at=L w=1150

## explain | Einfach erklärt
| place board; pose teacher point
Der Unterschied zur sonstigen Verbindlichkeit: Dort kennst du Höhe und Fälligkeit genau. | table "|Höhe|Fälligkeit|Konto" "Sonstige Verbindlichkeit|bekannt|bekannt|4890" "Rückstellung|geschätzt|ungewiss|3700 / 3800 / 3900" at=T w=1150 id=tv
Es gibt drei Konten: #3700 Pensionsrückstellungen, #3800 Steuerrückstellungen und #3900 sonstige Rückstellungen. | list "Konten" "3700 Pensionsrückstellungen" "3800 Steuerrückstellungen" "3900 Sonstige Rückstellungen" at=BL w=560 id=l1
Gebucht wird immer: Aufwandskonto an Rückstellungskonto. | note "Bildung am 31.12.: Aufwandskonto an 3x00" at=BR w=560 id=n1 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
28. Dezember: Der Kostenvoranschlag vom Bauunternehmen Lattek kommt: 2.500 € netto. | inv i1 "Uwe Lattek GmbH" "Kostenvoranschlag" "Dachreparatur (Schätzung)|2.500" at=TR; ~stamp "SCHÄTZUNG" on=i1 color=amber
Frau Schulz bildet eine Rückstellung über 2.500 €. So steht der Aufwand im alten Jahr, in dem der Schaden passiert ist. | say schulz "6160 an 3900!"
Gleich daneben liegt noch etwas: Der Steuerberater macht im Frühjahr den Jahresabschluss. Sein Kostenvoranschlag: 3.300 € netto. | inv i1 "Steuerberater Rudolf Best" "Kostenvoranschlag" "Jahresabschluss|3.300" at=TR
Auch das ist Aufwand des alten Jahres, mit unsicherer Höhe. Also wieder eine Rückstellung. | mood lena happy

## example | Beispiel mit echten Zahlen
| place board; table "Anlass|Buchung am 31.12." at=T w=1150 id=te
Unterlassene Instandhaltung, das Dach: #6160 Fremdinstandhaltung an #3900, 2.500 €. | row+ "Dachschaden (Prüfung 2024)|6160 an 3900 2.500 €" id=te
Steuerberatung für den Jahresabschluss: #6770 Rechts- und Beratungskosten an #3900, 3.300 €. | row+ "Steuerberater (Prüfung 2023)|6770 an 3900 3.300 €" id=te
Erwartete Gewerbesteuer-Nachzahlung: #7700 Gewerbesteuer an #3800, 14.500 €. | row+ "Gewerbesteuer (Prüfung 2025)|7700 an 3800 14.500 €" id=te
Erwartete Garantiefälle: #6980 an #3900. | row+ "Garantieverpflichtungen|6980 an 3900" id=te

## steps | Schritt für Schritt
| place board; pose teacher point; list "So bildest du eine Rückstellung" at=L w=1150
Schritt eins: Gehört der Aufwand ins alte Jahr? | list+ "Aufwand des alten Jahres?" style=num
Schritt zwei: Ist die Höhe oder die Fälligkeit ungewiss? Dann Rückstellung, sonst #4890. | list+ "Ungewiss? → Rückstellung · sicher → 4890" style=num
Schritt drei: Das passende Konto wählen: Pensionen #3700, Steuern #3800, alles andere #3900. | list+ "3700 Pensionen · 3800 Steuern · 3900 sonstige" style=num
Schritt vier: Am 31. Dezember mit dem geschätzten Betrag buchen: Aufwandskonto an Rückstellungskonto. | list+ "Aufwandskonto an 3x00 (Schätzbetrag)" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6160 at=L w=520; tk t2 3900 at=R w=520
Am 31. Dezember: #6160 an #3900, 2.500 €. | book 6160=2.500 an 3900=2.500 at=BL w=1150 title="Bildung 28.12./31.12."; post t1 S "3900" 2.500 mark=new; post t2 H "6160" 2.500 mark=new
Soll #6160, weil Aufwand entsteht. Haben #3900, weil die Rückstellung wie eine Schuld auf der Passivseite wächst. | hl t2
In der Bilanz stehen Rückstellungen auf der Passivseite unter B, zwischen Eigenkapital und Verbindlichkeiten. | note "Bilanz: Passiva B. Rückstellungen" at=BL w=1150 id=book color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: eine Rückstellung über #4890 buchen. #4890 ist nur für sichere Schulden. | note "Ungewiss → 3x00 · Sicher → 4890" at=L w=1150 id=n1 color=red
Fehler zwei: die Vorauszahlung eines Mieters als Rückstellung buchen. Das ist eine passive Rechnungsabgrenzung, #4900. | note "Vorauszahlung erhalten = 4900, keine Rückstellung (Aufgabe 312!)" at=BL w=1150 id=n2 color=red
Fehler drei: Vorsteuer bei der Bildung buchen. Es gibt noch keine Rechnung, also keine Vorsteuer. | note "Bildung: immer netto, ohne Vorsteuer" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Rückstellung: Aufwand des alten Jahres, Höhe oder Fälligkeit ungewiss, deshalb geschätzt. | list+ "Aufwand alt · Höhe/Fälligkeit ungewiss · geschätzt"
Konten: #3700 Pensionen, #3800 Steuern, #3900 sonstige. | list+ "3700 · 3800 · 3900"
Bildung am 31. Dezember: Aufwandskonto an Rückstellungskonto, netto. | list+ "Bildung: Aufwand an 3x00 (netto)"
Beispiele nach Paragraf 249: Steuernachzahlungen, Prozesskosten, Garantie, Pensionen, unterlassene Instandhaltung, drohende Verluste aus schwebenden Geschäften. | list+ "§ 249: Steuern · Prozess · Garantie · Pensionen · Instandhaltung · drohende Verluste"
?? q3
`,
    q: {
      q1: Q('Worin unterscheidet sich eine Rückstellung von einer sonstigen Verbindlichkeit?', ['Bei der Rückstellung sind Höhe und/oder Fälligkeit ungewiss.', 'Die Rückstellung ist ein Ertrag.', 'Die Rückstellung ist schon bezahlt.', 'Es gibt keinen Unterschied.'], 0,
        'Bei der sonstigen Verbindlichkeit kennst du Höhe und Fälligkeit. Bei der Rückstellung musst du schätzen.',
        ['', 'Rückstellungen entstehen aus Aufwand, nicht aus Ertrag.', 'Bezahlt wird erst später.', 'Der Unterschied ist die Unsicherheit.'],
        { twin: Q('Welches Konto nimmst du für eine erwartete Gewerbesteuer-Nachzahlung?', ['3800 Steuerrückstellungen', '3900 Sonstige Rückstellungen', '3700 Pensionsrückstellungen', '4890 Sonstige Verbindlichkeiten'], 0, 'Steuern → 3800. Die Höhe ist noch nicht sicher, deshalb keine 4890.') }),
      q2: Q('Prüfung 2024: Kostenvoranschlag für die Dachreparatur nach einem Unwetter: 2.500 € netto, Reparatur im Januar. Buchung im alten Jahr?', ['6160 an 3900 2.500 €', '6160 2.500 / 2600 475 an 3900 2.975', '6160 an 4890 2.500 €', '3900 an 6160 2.500 €'], 0,
        'Unterlassene Instandhaltung mit geschätzter Höhe: #6160 an #3900, 2.500 € netto.',
        ['', 'Bei der Bildung gibt es keine Rechnung – also keine Vorsteuer.', 'Die Höhe ist nur geschätzt → Rückstellung, nicht 4890.', 'Vertauscht: Aufwand ins Soll, Rückstellung ins Haben.'],
        { twin: Q('Prüfung 2023: Kostenvoranschlag Steuerberater für den Jahresabschluss: 3.300 € netto. Buchung am 31.12.?', ['6770 an 3900 3.300 €', '6770 an 3800 3.300 €', '6770 an 4400 3.300 €', '3900 an 6770 3.300 €'], 0, 'Beratungskosten (6770) mit ungewisser Höhe → sonstige Rückstellung 3900. 3800 ist nur für Steuern selbst.') }),
      q3: Q('FOS 2014, 3.4: Welche zwei Anlässe sind Beispiele für Rückstellungen nach § 249 HGB?', ['Prozesskosten und Garantieverpflichtungen', 'Mietvorauszahlung und Zinsen', 'Lohn für Dezember und Strom', 'Aktienkauf und Kredit'], 0,
        'Paragraf 249 nennt unter anderem Steuernachzahlungen, Prozesskosten, Garantie, Pensionen, unterlassene Instandhaltung und drohende Verluste aus schwebenden Geschäften.',
        ['', 'Mietvorauszahlungen sind Rechnungsabgrenzungen.', 'Das sind sonstige Verbindlichkeiten mit bekannter Höhe.', 'Das sind keine ungewissen Schulden.'],
        { kind: 'exam', twin: Q('Welches ist KEIN Anlass für eine Rückstellung nach § 249?', ['bereits bezahlte Januarmiete', 'Pensionszusagen', 'drohende Verluste aus schwebenden Geschäften', 'Steuernachzahlungen'], 0, 'Bezahlte Januarmiete ist eine aktive Rechnungsabgrenzung (2900).') })
    },
    cq: [
      Q('Welches Konto ist für Pensionszusagen?', ['3700', '3800', '3900', '4890'], 0, '3700 Pensionsrückstellungen.'),
      Q('Auf welcher Bilanzseite stehen Rückstellungen?', ['Passivseite', 'Aktivseite', 'gar nicht', 'im Anhang'], 0, 'Passiva B. Rückstellungen – sie sind Schulden mit ungewisser Höhe.'),
      Q('Warum bildet man Rückstellungen?', ['Damit Aufwand im richtigen Jahr steht und Schulden vorsichtig gezeigt werden.', 'Um Steuern zu sparen.', 'Um Gewinn zu erhöhen.', 'Weil das Geld schon bezahlt ist.'], 0, 'Periodengerecht und vorsichtig: Der Aufwand gehört ins alte Jahr.'),
      Q('Wird bei der Bildung einer Rückstellung Vorsteuer gebucht?', ['Nein, es gibt noch keine Rechnung.', 'Ja, immer.', 'Nur bei 3800.', 'Nur über 1.000 €.'], 0, 'Die Vorsteuer kommt erst mit der Rechnung bei der Auflösung.')
    ],
    sum: ['Rückstellung: Aufwand des alten Jahres mit ungewisser Höhe und/oder Fälligkeit (geschätzt).', 'Konten: 3700 Pensionen · 3800 Steuern · 3900 sonstige.', 'Bildung am 31.12.: Aufwandskonto an 3x00 – netto, ohne Vorsteuer.', '§ 249 HGB: Steuernachzahlungen, Prozesskosten, Garantie, Pensionen, unterlassene Instandhaltung, drohende Verluste aus schwebenden Geschäften.', 'Sichere Schuld → 4890; Vorauszahlung erhalten → 4900.']
  });

  K.add('k5-52cb', '5.2 c b', 'Rückstellungen auflösen: die drei Fälle', {
    g: '5.2', topic: 'lg5-rst', steps: [2, 3], tasks: ['o-fos14-33', 'o-25-33', 'o-24-34', 'o-23-43'], place: 'office', covers: ['52c-aufloesung'],
    s: `
## hook | Einstieg
| place office; actor anwalt anwalt x=1250 face=l; actor lena lena x=380; prop sc scale x=820 y=700 s=0.8
Holzform hatte einen Rechtsstreit. Im alten Jahr wurden dafür 15.000 € zurückgestellt. | say lena "15.000 € geschätzt."
Jetzt kommt die Rechnung des Anwalts: 20.000 € plus Umsatzsteuer. | inv i1 "Dr. Brandner, Rechtsanwalt" "Rechnung Rechtsstreit" "Honorar netto|20.000" "19 % USt|3.800" total=23.800 at=TR
Die Schätzung war zu niedrig. Was passiert mit den fehlenden 5.000 €? | mood lena worried; think lena "5.000 € mehr?"

## intro | Worum geht es?
| place board
Heute lösen wir Rückstellungen auf, wenn die Rechnung oder der Bescheid kommt. | title "5.2 c" "Rückstellungen auflösen" "Drei Fälle · 5490 · 6990"
Es gibt drei Fälle, je nachdem, ob die Schätzung zu hoch, genau richtig oder zu niedrig war. | clear; table "Fall|Rückstellung …|Buchung" "1|größer als die Zahlung|3x00 an 2800 + an 5490" "2|gleich|3x00 an 2800" "3|kleiner als die Zahlung|3x00 + 6990 an 2800" at=L w=1150 id=tf

## explain | Einfach erklärt
| place board; pose teacher point
Die Rückstellung wird immer ganz ausgebucht. Was danach noch fehlt oder übrig ist, ist eine Korrektur für das alte Jahr. | note "Rückstellung immer voll ausbuchen" at=L w=1150 id=n0 color=yellow
War sie zu hoch, entsteht ein periodenfremder Ertrag, Konto #5490. | flow f1 "zu hoch|Rest → 5490 periodenfremde Erträge" at=BL w=1150
War sie zu niedrig, entsteht ein periodenfremder Aufwand, Konto #6990. „Periodenfremd“, weil die Differenz eigentlich ins alte Jahr gehört hätte. | flow+ f1 "zu niedrig|Rest → 6990 periodenfremde Aufwendungen"
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz rechnet: Die Anwaltsrechnung ist 20.000 € netto, zurückgestellt waren 15.000 €. | calc "Rechnung netto 20.000 € − Rückstellung 15.000 € = 5.000 € zu wenig" at=C w=560
Also: 15.000 € aus der Rückstellung, 5.000 € periodenfremder Aufwand. | say schulz "Fall 3!"
Die Rechnung enthält 3.800 € Umsatzsteuer. Rechnung da, Steuer ja: Das ist Vorsteuer. | calc+ "Vorsteuer 19 % von 20.000 € = 3.800 €"
Bezahlt wird später, also schuldet Holzform dem Anwalt 23.800 €. | calc+ "!Brutto 23.800 € → Kreditor"; mood lena happy

## example | Beispiel mit echten Zahlen
| place board; table "Fall|Beispiel|Buchung" at=T w=1150 id=te
Fall 1, Prüfung 2025: Gewerbesteuer-Rückstellung 14.500 €, Bescheid 13.000 €: #3800 14.500 € an #2800 13.000 € und an #5490 1.500 €. | row+ "1 zu hoch|Gewerbesteuer 14.500 / 13.000|3800 14.500 an 2800 13.000 / 5490 1.500" id=te
Fall 2: Rückstellung und Zahlung gleich: Rückstellung an Bank. | row+ "2 gleich|z. B. 2.500 / 2.500|3900 an 2800 2.500" id=te
Fall 3, Prüfung 2024: Dachreparatur, Rückstellung 2.500 €, Rechnung 2.800 € netto, sofort bezahlt. | row+ "3 zu niedrig|Dach 2.500 / 2.800 netto|3900 2.500 / 6990 300 / 2600 532 an 2800 3.332" id=te; hlrow te 3

## steps | Schritt für Schritt
| place board; pose teacher point; list "So löst du auf" at=L w=1150
Schritt eins: Nettobetrag der Rechnung mit der Rückstellung vergleichen. | list+ "Netto-Rechnung ↔ Rückstellung vergleichen" style=num
Schritt zwei: Rückstellung voll ins Soll. | list+ "3x00 voll ins Soll" style=num
Schritt drei: Differenz: zu hoch, dann #5490 im Haben. Zu niedrig, dann #6990 im Soll. | list+ "Rest: 5490 (Haben) oder 6990 (Soll)" style=num
Schritt vier: Liegt eine Rechnung vor, Vorsteuer #2600 ins Soll. Gegenkonto: Bank oder Kreditor. | list+ "Rechnung? → 2600 · Bank oder Kreditor" style=num

## booking | Buchungssätze und Konten
| place board
FOS 2014: #3900 15.000 €, #6990 5.000 € und #2600 3.800 € an Kreditor #44003, 23.800 €. | book 3900=15.000 6990=5.000 2600=3.800 an 44003=23.800 at=L w=1150 title="FOS 2014, Aufgabe 3.3"
Probe: Soll 15.000 plus 5.000 plus 3.800 ergibt 23.800. Das Haben ist gleich. | calc "15.000 + 5.000 + 3.800 = 23.800 ✓" at=BL w=1150
Wichtig: Bei der Auflösung nimmst du #6990, nicht noch einmal das alte Aufwandskonto. | note "Differenz → 6990 (nicht das ursprüngliche Aufwandskonto)" at=BL w=1150 id=calc color=red
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: #5490 und #6990 vertauschen. Zu hoch geschätzt ergibt Ertrag, zu niedrig ergibt Aufwand. | note "zu hoch → 5490 Ertrag · zu niedrig → 6990 Aufwand" at=L w=1150 id=n1 color=red
Fehler zwei: die Vorsteuer bei Rechnungseingang vergessen. Fehler drei: die Rückstellung nur teilweise ausbuchen. | note "Vorsteuer nicht vergessen · Rückstellung immer voll ausbuchen" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Die Rückstellung wird bei Zahlung oder Rechnung immer voll ausgebucht. | list+ "Rückstellung voll ausbuchen"
Zu hoch geschätzt: der Rest geht an #5490 periodenfremde Erträge. | list+ "Fall 1: zu hoch → 5490"
Gleich: Rückstellung an Bank. Zu niedrig: der Rest auf #6990 periodenfremde Aufwendungen. | list+ "Fall 2: gleich · Fall 3: zu niedrig → 6990"
Kommt eine Rechnung, gehört die Vorsteuer dazu. | list+ "Rechnung → Vorsteuer 2600"
?? q3
`,
    q: {
      q1: Q('Rückstellung 14.500 €, die Zahlung beträgt nur 13.000 €. Wohin gehen die 1.500 €?', ['5490 Periodenfremde Erträge', '6990 Periodenfremde Aufwendungen', '7700 Gewerbesteuer', '2800 Bank'], 0,
        'Zu hoch geschätzt: Die 1.500 € sind ein Ertrag, der eigentlich zum alten Jahr gehört. Konto #5490.',
        ['', '6990 nimmst du, wenn die Rückstellung zu NIEDRIG war.', 'Den alten Aufwand bucht man nicht zurück – periodenfremder Ertrag.', 'Die Bank zahlt nur 13.000 €.'],
        { calc: ['14.500 € − 13.000 € = 1.500 € zu viel zurückgestellt'], twin: Q('Rückstellung 2.500 €, Rechnung 2.800 € netto. Wohin gehen die 300 €?', ['6990 Periodenfremde Aufwendungen', '5490 Periodenfremde Erträge', '6160 Fremdinstandhaltung', '3900 Rückstellung'], 0, 'Zu niedrig geschätzt → periodenfremder Aufwand 6990.', [], { calc: ['2.800 € − 2.500 € = 300 € zu wenig'] }) }),
      q2: Q('Prüfung 2025, 3.3: Gewerbesteuer-Rückstellung 14.500 €. Der Bescheid über 13.000 € kommt, es wird sofort überwiesen. Buchung?', ['3800 14.500 an 2800 13.000 / 5490 1.500', '3800 13.000 an 2800 13.000', '3800 14.500 / 6990 1.500 an 2800 16.000', '7700 an 2800 13.000'], 0,
        'Die Rückstellung wird voll ausgebucht: #3800 14.500 €. Bezahlt werden 13.000 €, der Rest von 1.500 € ist periodenfremder Ertrag, #5490.',
        ['', 'Die Rückstellung muss voll (14.500 €) ausgebucht werden.', 'Die Rückstellung war zu hoch, nicht zu niedrig.', 'Der Aufwand wurde schon im alten Jahr gebucht.'],
        { calc: ['Rückstellung 14.500 € − Zahlung 13.000 € = 1.500 € → 5490'],
          twin: Q('Rückstellung 3.300 € (Steuerberater). Rechnung 3.150 € netto + 598,50 € USt, auf Ziel (44003). Buchung?', ['3900 3.300 / 2600 598,50 an 44003 3.748,50 / 5490 150', '3900 3.150 / 2600 598,50 an 44003 3.748,50', '3900 3.300 / 6990 150 an 44003 3.450', '6770 an 44003 3.748,50'], 0, 'Zu hoch um 150 € → 5490. Vorsteuer, weil die Rechnung da ist.', [], { calc: ['3.748,50 € ÷ 1,19 = 3.150 € netto', '3.300 € − 3.150 € = 150 € → 5490'] }) }),
      q3: Q('Prüfung 2024: Rückstellung 2.500 € für das Dach. Rechnung 2.800 € netto + 19 % USt, sofort per Bank bezahlt. Buchung?', ['3900 2.500 / 6990 300 / 2600 532 an 2800 3.332', '3900 2.800 / 2600 532 an 2800 3.332', '3900 2.500 / 5490 300 / 2600 532 an 2800 3.332', '6160 2.800 / 2600 532 an 2800 3.332'], 0,
        'Rückstellung voll ausbuchen: 2.500 €. Die fehlenden 300 € sind periodenfremder Aufwand, #6990. Vorsteuer: 19 Prozent von 2.800 €, also 532 €. Bezahlt werden 3.332 €.',
        ['', 'Zurückgestellt waren nur 2.500 € – mehr kann nicht ausgebucht werden.', '5490 ist Ertrag – hier war die Schätzung zu niedrig.', 'Der Aufwand steht schon im alten Jahr; die Rückstellung muss weg.'],
        { kind: 'exam', calc: ['2.800 € − 2.500 € = 300 € → 6990', '2.800 € × 19 % = 532 € Vorsteuer', '2.800 € + 532 € = 3.332 € Bank'],
          twin: Q('FOS 2014: Rückstellung 15.000 €. Anwaltsrechnung 20.000 € netto + 3.800 € USt, auf Ziel (44003). Buchung?', ['3900 15.000 / 6990 5.000 / 2600 3.800 an 44003 23.800', '3900 20.000 / 2600 3.800 an 44003 23.800', '3900 15.000 / 5490 5.000 / 2600 3.800 an 44003 23.800', '6770 20.000 / 2600 3.800 an 44003 23.800'], 0, 'Fall 3 mit Rechnung: 5.000 € zu wenig → 6990, Vorsteuer 3.800 €.', [], { calc: ['20.000 € − 15.000 € = 5.000 € → 6990'] }) })
    },
    cq: [
      Q('Was bedeutet „periodenfremd“?', ['Die Differenz gehört eigentlich zum alten Jahr.', 'Der Betrag ist steuerfrei.', 'Der Betrag gehört zu einem anderen Unternehmen.', 'Es ist ein Buchungsfehler.'], 0, 'Die Schätzung war falsch – die Korrektur betrifft wirtschaftlich das alte Jahr.'),
      Q('Rückstellung 5.000 €, Zahlung genau 5.000 €. Buchung?', ['3900 an 2800 5.000 €', '3900 an 5490 5.000 €', '6990 an 2800 5.000 €', '2800 an 3900 5.000 €'], 0, 'Fall 2: keine Differenz – Rückstellung an Bank.'),
      Q('Welches Konto nimmst du für zu niedrig geschätzte Rückstellungen?', ['6990', '5490', '6940', '7700'], 0, '6990 Periodenfremde Aufwendungen.'),
      Q('Wird die Rückstellung bei der Auflösung voll oder nur teilweise ausgebucht?', ['immer voll', 'nur in Höhe der Zahlung', 'nur die Differenz', 'gar nicht'], 0, 'Immer voll – die Differenz geht auf 5490 oder 6990.')
    ],
    sum: ['Auflösung: Rückstellung immer voll ausbuchen.', 'Fall 1 (zu hoch): 3x00 an 2800 + an 5490 Periodenfremde Erträge.', 'Fall 2 (gleich): 3x00 an 2800.', 'Fall 3 (zu niedrig): 3x00 + 6990 Periodenfremde Aufwendungen an 2800.', 'Mit Rechnung: Vorsteuer 2600 dazu; Gegenkonto Bank oder Kreditor (z. B. 44003).']
  });

})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
