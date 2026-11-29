/* RW GLN Coach – Kapitel 5 als Erklärvideos: 5.2.1 Abgleich der Soll- und Istbestände, 5.2.2 a–c Zeitliche Abgrenzung (Teil 1).
 * Quellen: Skript S. 3–4 mit Aufgabenblatt (Nr. 1–10, Beispiele 1–5), Beamer-Lösungen 5.2.2, Abschlussprüfungen 2023–2025. */
(function (RW) {
  'use strict';
  const K = RW.K5, P = RW.Gen.parts, ch = P.ch, bk = P.bk, num = P.num;
  function Q(q, o, a, why, wrong, extra) { return Object.assign({ q: q, o: o, a: a, why: why, wrong: wrong || [] }, extra || {}); }

  /* ====================================================================================================================
   * 5.2.1 ABGLEICH DER SOLL- UND ISTBESTÄNDE
   * ==================================================================================================================== */
  K.add('k5-521a', '5.2.1 a', 'Soll gegen Ist: Die Inventur deckt Differenzen auf', {
    g: '5.2', topic: 'lg5-sollist', steps: [0], tasks: ['o-b2'], place: 'warehouse', covers: ['521-ursachen'],
    s: `
## hook | Einstieg
| place warehouse; actor tom tom x=420; prop w wood x=880 label="Holz"; prop l laptop x=1250 y=620 s=0.8 label="Konto: 25.000 €"
31. Dezember, Inventur bei Holzform. Tom zählt im Lager jedes Brett. | pose tom hold
Laut Buchhaltung müsste Holz für 25.000 € da sein. Tom zählt aber nur Holz für 18.000 €. | say tom "Nur 18.000 €?!"; mood tom surprised
Wo sind 7.000 € geblieben? Und welche Zahl stimmt jetzt? | hl l

## intro | Worum geht es?
| place board
Vor dem Jahresabschluss vergleichst du jedes Konto mit der Inventur: den Sollbestand mit dem Istbestand. | title "5.2.1 a" "Soll gegen Ist" "Abgleich der Soll- und Istbestände"
Zwei neue Begriffe: | clear; term "Sollbestand" "steht im Konto – so viel müsste laut Buchführung da sein" at=L w=1150; ~term "Istbestand" "zählt die Inventur – so viel ist wirklich da"

## explain | Einfach erklärt
| place board; pose teacher point
Die Inventur ist die Wahrheit. Was wirklich da ist, kommt in die Bilanz. | tk t1 2000 at=L w=520; post t1 S "Sollbestand" 25.000
Weicht das Konto ab, passt du es mit einer Nachbuchung an den Istbestand an. | post t1 H "Nachbuchung" 7.000 mark=new; note "Istbestand (Inventur) = 18.000 €" at=R w=560 id=n1 color=green
Dafür gibt es zwei Arten von Ursachen: Buchungsfehler und Wertänderungen, die noch nicht gebucht sind. | table "Buchungsfehler|nicht erfasste Wertänderungen" "falsches Konto|Schwund, Diebstahl" "doppelt gebucht|nicht gebuchte Belege" "Buchung fehlt|fehlende Abschreibung" "falscher Betrag oder Seite|Niederstwertprinzip nicht beachtet" at=BL w=1150 id=tu
?? q1

## story | Die Geschichte
| place warehouse; actor tom tom x=330; actor schulz schulz x=1250 face=l
Frau Schulz kommt ins Lager. Gemeinsam suchen sie die 7.000 €. | prop w wood x=760 label="18.000 €"
Kein Diebstahl, kein Wasserschaden. Dann fällt Tom etwas ein. | think tom "Moment …"
Im Herbst hat er Holz für die Produktion geholt und den Materialentnahmeschein nie abgegeben. | prop d doc x=980 y=620 s=0.7 label="Entnahmeschein"; mood tom worried
Das Holz wurde also verbraucht, aber nicht gebucht. Frau Schulz holt die Buchung jetzt nach. | say schulz "Das buchen wir nach!"; mood schulz happy

## example | Beispiel mit echten Zahlen
| place board; calc "Sollbestand Rohstoffe (Konto 2000): 25.000 €" at=L w=1150 title="Beispiel 2 aus deinem Skript"
Sollbestand laut Konto: 25.000 €. | hl calc
Istbestand laut Inventur: 18.000 €. | calc+ "Istbestand laut Inventur: 18.000 €"
Die Differenz: 25.000 € − 18.000 € = 7.000 €. Um so viel muss das Konto sinken. | calc+ "!Differenz: 25.000 € − 18.000 € = 7.000 €"
Ursache: nicht gebuchter Materialentnahmeschein, also Verbrauch, also Aufwand. | note "Ursache: Materialentnahmeschein fehlt → Aufwand" at=BL w=1150 color=yellow

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gleichst du ab" at=L w=1150
Schritt eins: Sollbestand aus dem Konto ablesen. | list+ "Sollbestand im Konto ablesen" style=num
Schritt zwei: Istbestand aus der Inventur nehmen. | list+ "Istbestand aus der Inventur" style=num
Schritt drei: Differenz berechnen und die Ursache klären. | list+ "Differenz + Ursache klären" style=num
Schritt vier: Nachbuchen, sodass das Konto genau den Istbestand zeigt. | list+ "Nachbuchen → Konto = Istbestand" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6000 at=L w=520; tk t2 2000 at=R w=520
Der Verbrauch ist Aufwand: Soll #6000 Aufwendungen für Rohstoffe. | book 6000=7.000 an 2000=7.000 at=BL w=1150 title="Nachbuchung"; post t1 S "2000" 7.000 mark=new
Der Bestand sinkt: Haben #2000 Rohstoffe. Der Buchungssatz lautet #6000 an #2000, 7.000 €. | post t2 S "AB" 25.000; post t2 H "6000" 7.000 mark=new
Jetzt zeigt das Konto #2000 genau 18.000 €, wie die Inventur. | post t2 H "SB 8010" 18.000; hl t2
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: das Konto für richtig halten und die Inventur anpassen. Es ist umgekehrt: Das Konto wird angepasst. | note "✗ Inventur anpassen  →  ✓ Konto an die Inventur anpassen" at=L w=1150 id=n1 color=red
Fehler zwei: die Differenz im Soll des Bestandskontos buchen. Fehlt Bestand, steht das Bestandskonto im Haben. | book 2000=7.000 an 6000=7.000 at=BL w=560 id=w1 title="falsch"; no w1; ~book 6000=7.000 an 2000=7.000 at=BR w=560 id=r1 title="richtig"; ~ok r1

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Sollbestand steht im Konto, Istbestand zählt die Inventur. | list+ "Soll = Konto · Ist = Inventur"
Die Inventur gilt. Das Konto wird mit einer Nachbuchung angepasst. | list+ "Die Inventur gilt → Nachbuchung"
Ursachen sind Buchungsfehler oder nicht erfasste Wertänderungen wie Schwund, Diebstahl oder fehlende Belege. | list+ "Ursachen: Buchungsfehler · nicht erfasste Wertänderungen"
?? q3
`,
    q: {
      q1: Q('Konto und Inventur zeigen verschiedene Bestände. Welcher Wert kommt in die Bilanz?', ['der Istbestand laut Inventur', 'der Sollbestand laut Konto', 'der Durchschnitt aus beiden', 'der höhere Wert'], 0,
        'Die Inventur ist die Wahrheit: In die Bilanz kommt der Istbestand. Das Konto wird mit einer Nachbuchung angepasst.',
        ['', 'Das Konto kann Fehler enthalten – deshalb macht man ja die Inventur.', 'Einen Durchschnitt gibt es hier nicht.', 'Es zählt, was wirklich da ist, nicht der höhere Wert.'],
        { twin: Q('Was ist der Sollbestand?', ['der Bestand laut Konto (Buchführung)', 'der Bestand laut Inventur', 'der Bestand, den man haben möchte', 'der Mindestbestand im Lager'], 0, 'Soll = was laut Buchführung da sein müsste. Ist = was die Inventur zählt.') }),
      q2: Q('Sollbestand Rohstoffe 25.000 €, Istbestand 18.000 €. Ursache: nicht gebuchter Materialentnahmeschein. Buchung?', ['6000 an 2000 7.000 €', '2000 an 6000 7.000 €', '6000 an 2000 18.000 €', '6940 an 2000 7.000 €'], 0,
        'Die Differenz ist 25.000 minus 18.000, also 7.000 €. Der Verbrauch ist Aufwand: #6000 an #2000, 7.000 €.',
        ['', 'Umgekehrt: Der Bestand sinkt, also steht 2000 im Haben.', 'Gebucht wird nur die Differenz, nicht der ganze Istbestand.', 'Verbrauch von Rohstoffen ist 6000 Aufwendungen für Rohstoffe, nicht 6940.'],
        { calc: ['25.000 € − 18.000 € = 7.000 €', 'Verbrauch → 6000 an 2000 7.000 €'],
          twin: Q('Sollbestand Rohstoffe 22.000 €, Istbestand 18.700 € (nicht gebuchter Entnahmeschein). Buchung?', ['6000 an 2000 3.300 €', '2000 an 6000 3.300 €', '6000 an 2000 18.700 €', '6020 an 2020 3.300 €'], 0, '22.000 − 18.700 = 3.300 € Verbrauch: 6000 an 2000.', [], { calc: ['22.000 € − 18.700 € = 3.300 €'] }) }),
      q3: Q('Prüfungsfrage: Welche Ursache ist ein Buchungsfehler – keine Wertänderung?', ['Eine Rechnung wurde auf das falsche Konto gebucht.', 'Ware wurde gestohlen.', 'Material ist verdunstet (Schwund).', 'Der Marktpreis der Stoffe ist gesunken.'], 0,
        'Ein falsches Konto ist ein Buchungsfehler. Diebstahl, Schwund und ein gesunkener Preis sind Wertänderungen, die noch nicht gebucht sind.',
        ['', 'Diebstahl ist eine nicht erfasste Wertänderung.', 'Schwund ist eine nicht erfasste Wertänderung.', 'Ein gesunkener Preis betrifft das Niederstwertprinzip – eine Wertänderung.'],
        { kind: 'exam', twin: Q('Welche Ursache ist eine nicht erfasste Wertänderung?', ['Ein Teil der Ware ist verdorben.', 'Eine Buchung wurde doppelt erfasst.', 'Ein Betrag wurde falsch eingetippt.', 'Soll und Haben wurden vertauscht.'], 0, 'Verderb ist eine Wertänderung. Die anderen drei sind Buchungsfehler.') })
    },
    cq: [
      Q('Was macht eine Nachbuchung?', ['Sie passt das Konto an den Istbestand an.', 'Sie passt die Inventur an das Konto an.', 'Sie storniert die Inventur.', 'Sie bucht den Gewinn.'], 0, 'Nach der Nachbuchung zeigt das Konto genau den Istbestand.'),
      Q('Welche Ursache ist ein Buchungsfehler?', ['Buchung fehlt', 'Diebstahl', 'Schwund', 'Niederstwertprinzip'], 0, 'Eine fehlende Buchung ist ein Buchungsfehler. Die anderen sind Wertänderungen.'),
      Q('Sollbestand 9.000 €, Istbestand 9.400 €. Was ist passiert?', ['Im Lager ist mehr als im Konto – das Konto muss steigen.', 'Es fehlt Ware.', 'Alles stimmt.', 'Die Inventur ist falsch.'], 0, 'Ist > Soll: Das Konto ist zu niedrig und wird um 400 € erhöht.', [], { calc: ['9.400 € − 9.000 € = 400 € mehr'] }),
      Q('Fehlt Bestand, auf welcher Seite steht das Bestandskonto in der Nachbuchung?', ['im Haben', 'im Soll', 'auf beiden Seiten', 'gar nicht'], 0, 'Ein Aktivkonto nimmt im Haben ab.')
    ],
    sum: ['Sollbestand = laut Konto, Istbestand = laut Inventur.', 'Die Inventur gilt: Das Konto wird mit einer Nachbuchung angepasst.', 'Ursachen: Buchungsfehler (falsches Konto, doppelt, fehlt, falscher Betrag/Seite) oder nicht erfasste Wertänderungen (Schwund, Diebstahl, fehlende Belege, Abschreibung, Niederstwertprinzip).', 'Fehlt Bestand: Aufwandskonto an Bestandskonto (z. B. 6000 an 2000).']
  });

  K.add('k5-521b', '5.2.1 b', 'Kassendifferenzen und vergessene Privatentnahmen', {
    g: '5.2', topic: 'lg5-sollist', steps: [1], tasks: ['o-ab7', 'o-ab3', 'o-b1', 'o-b3', 'o-ab2', 'o-ab6'], place: 'shop', covers: ['521-kasse', '521-privat'],
    s: `
## hook | Einstieg
| place shop; actor max max x=1180 face=l; actor lena lena x=360
Feierabend im Werksverkauf. Max zählt die Kasse. | pose max hold; prop k register x=1290 y=606 label="1.700,00 €"
Laut Kassenbuch müssten 2.000 € drin sein. Gezählt hat er 1.700 €. | say max "300 € fehlen!"; mood max surprised
Lena wird rot. Sie hat sich 300 € für privat genommen und es nicht aufgeschrieben. | mood lena worried; think lena "Ups, mein Privatgeld …"

## intro | Worum geht es?
| place board
Heute geht es um Differenzen in der Kasse und um Privatentnahmen, die niemand gebucht hat. | title "5.2.1 b" "Kassendifferenzen und Privatentnahmen" "Konten 2880 · 6940 · 5430 · 3001"
Drei Konten brauchst du dafür. | clear; term "6940" "Sonstige Aufwendungen – Kasse zu niedrig, kein Beleg" at=L w=1150; ~term "5430" "Andere sonstige betriebliche Erträge – Kasse zu hoch"; ~term "3001" "Privatkonto – Inhaberin nimmt Geld für sich"

## explain | Einfach erklärt
| place board; pose teacher point
Fehlt Geld und es gibt keinen Beleg, ist das ein Verlust für die Firma: ein sonstiger Aufwand. | table "Fall|Buchung" "Kasse zu niedrig, kein Beleg|6940 an 2880" at=L w=1150 id=tk
Ist mehr Geld in der Kasse als gebucht, ist das ein sonstiger Ertrag. | row+ "Kasse zu hoch, kein Beleg|2880 an 5430" id=tk
Hat die Inhaberin Geld für sich genommen, ist das eine Privatentnahme. Sie mindert das Eigenkapital, nicht den Gewinn. | row+ "Privatentnahme nicht gebucht|3001 an 2880" id=tk; hlrow tk 3
?? q1

## story | Die Geschichte
| place shop; actor schulz schulz x=1200 face=l; actor max max x=360
Ein paar Wochen später, wieder Inventur. Diesmal findet Max zwei Differenzen. | prop k register x=760 y=640 s=0.9 label="Inventur"
Am Montag lagen 800 € zu viel in der Kasse, am Freitag fehlten 2.000 €. Belege gibt es nicht. | say max "+800 und −2.000"
Max will schlau sein und nur die 1.200 € Saldo buchen. | think max "2.000 − 800 = 1.200?"; mood max happy
Frau Schulz schüttelt den Kopf. Zwei Differenzen sind zwei Buchungen, jede mit dem vollen Betrag. | say schulz "Nicht verrechnen!"; mood max surprised; pose schulz point

## example | Beispiel mit echten Zahlen
| place board; calc "Montag: Kasse + 800 € (kein Beleg)" at=L w=1150 title="Aufgabenblatt Nr. 7"
Montag: 800 € zu viel. Das ist ein sonstiger Ertrag von 800 €. | calc+ "→ 2880 an 5430 800 €"
Freitag: 2.000 € zu wenig. Das ist ein sonstiger Aufwand von 2.000 €. | calc+ "Freitag: Kasse − 2.000 € (kein Beleg)"; calc+ "→ 6940 an 2880 2.000 €"
Wer nur 1.200 € bucht, verrechnet Ertrag und Aufwand. Das ist auf deinem Blatt passiert, und es kostet Punkte. | calc+ "!Nicht verrechnen: beide Beträge voll buchen"

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Ist die Kasse zu hoch oder zu niedrig? | list+ "Ist > Soll oder Ist < Soll?" style=num
Schritt zwei: Gibt es einen Beleg oder einen Hinweis, zum Beispiel auf eine Privatentnahme? | list+ "Beleg/Hinweis? (z. B. Privatentnahme)" style=num
Schritt drei: Konto wählen: #6940, #5430 oder #3001. | list+ "Konto: 6940 · 5430 · 3001" style=num
Schritt vier: Jede Differenz einzeln und mit vollem Betrag buchen. | list+ "Jede Differenz einzeln, voller Betrag" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 2880 at=L w=520; tk t2 3001 at=R w=520
Lenas Privatentnahme: #3001 Privatkonto an #2880 Kasse, 300 €. | book 3001=300 an 2880=300 at=BL w=1150 title="Beispiel 1: Privatentnahme"; post t2 S "2880" 300 mark=new; post t1 H "3001" 300 mark=new
Überschuss ohne Beleg: #2880 an #5430, 800 €. | book 2880=800 an 5430=800 at=BL w=1150 title="Kasse zu hoch"; post t1 S "5430" 800 mark=new
Fehlbetrag ohne Beleg: #6940 an #2880, 2.000 €. | book 6940=2.000 an 2880=2.000 at=BL w=1150 title="Kasse zu niedrig"; post t1 H "6940" 2.000 mark=new
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: #6540 statt #6940. #6540 ist die Abschreibung auf geringwertige Wirtschaftsgüter. Auf deinem Blatt sah die 9 wie eine 5 aus. | note "6940 Sonstige Aufwendungen  ≠  6540 Abschreibungen auf GWG" at=L w=1150 id=n1 color=red
Fehler zwei: zwei Differenzen verrechnen. Fehler drei: eine Privatentnahme als Aufwand buchen. Privat ist nie Aufwand der Firma. | note "Nicht verrechnen · Privat = 3001, nie Aufwand" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Kasse zu niedrig ohne Beleg: #6940 an #2880. | list+ "Kasse zu niedrig: 6940 an 2880"
Kasse zu hoch ohne Beleg: #2880 an #5430. | list+ "Kasse zu hoch: 2880 an 5430"
Nicht gebuchte Privatentnahme: #3001 an #2880. | list+ "Privatentnahme: 3001 an 2880"
Mehrere Differenzen bucht man getrennt und mit vollen Beträgen. | list+ "Mehrere Differenzen: getrennt, voller Betrag" style=warn
?? q3
`,
    q: {
      q1: Q('Bei der Inventur liegen 150 € mehr in der Kasse als gebucht. Es gibt keinen Beleg. Welches Konto bekommt die 150 €?', ['5430 Andere sonstige betriebliche Erträge', '6940 Sonstige Aufwendungen', '3001 Privatkonto', '5000 Umsatzerlöse'], 0,
        'Mehr Geld ohne Beleg ist ein sonstiger Ertrag: #2880 an #5430, 150 €.',
        ['', '6940 nimmst du, wenn Geld FEHLT.', 'Das Privatkonto ist für Entnahmen der Inhaberin.', 'Ohne Beleg weißt du nicht, dass es ein Verkauf war – deshalb 5430.'],
        { twin: Q('In der Kasse fehlen 90 €, es gibt keinen Beleg. Buchung?', ['6940 an 2880 90 €', '2880 an 5430 90 €', '3001 an 2880 90 €', '6540 an 2880 90 €'], 0, 'Fehlbetrag ohne Beleg = sonstiger Aufwand: 6940 an 2880.', ['', 'Das wäre ein Überschuss.', 'Nur mit Hinweis auf eine Privatentnahme.', '6540 ist Abschreibung auf GWG.']) }),
      q2: Q('Aufgabenblatt Nr. 7: Kasse + 800 € und − 2.000 €, ohne Belege. Was buchst du?', ['2880 an 5430 800 € und 6940 an 2880 2.000 €', '6940 an 2880 1.200 €', '2880 an 5430 800 € und 6540 an 2880 2.000 €', '5430 an 2880 800 € und 2880 an 6940 2.000 €'], 0,
        'Zwei Differenzen sind zwei Buchungen mit vollen Beträgen: #2880 an #5430, 800 €, und #6940 an #2880, 2.000 €. Nicht verrechnen.',
        ['', 'Verrechnet! Ertrag und Aufwand werden getrennt gebucht.', '6540 ist das falsche Konto – richtig ist 6940.', 'Soll und Haben sind vertauscht.'],
        { show: 'book 2880=800 an 5430=800 at=BL w=560 id=book; book 6940=2.000 an 2880=2.000 at=BR w=560 id=bq2',
          twin: Q('Kasse: − 300 € und + 120 €, ohne Belege. Was buchst du?', ['6940 an 2880 300 € und 2880 an 5430 120 €', '6940 an 2880 180 €', '2880 an 5430 180 €', '3001 an 2880 300 €'], 0, 'Getrennt und voll: 300 € sonstiger Aufwand, 120 € sonstiger Ertrag.', ['', 'Nicht verrechnen.', 'Nicht verrechnen – und die Richtung stimmt nicht.', 'Kein Hinweis auf eine Privatentnahme.']) }),
      q3: Q('Prüfungsaufgabe (Beispiel 1): Inventur Kasse 1.700 €, Sollwert 2.000 €. Hinweis: nicht gebuchte Privatentnahme. Buchung?', ['3001 an 2880 300 €', '6940 an 2880 300 €', '2880 an 3001 300 €', '3001 an 2880 1.700 €'], 0,
        'Es fehlen 2.000 minus 1.700, also 300 €. Laut Hinweis war es eine Privatentnahme: #3001 an #2880, 300 €.',
        ['', 'Es gibt einen Hinweis: Privatentnahme. Dann nie 6940.', 'Soll und Haben vertauscht – die Kasse nimmt ab, steht also im Haben.', 'Gebucht wird die Differenz, nicht der Istbestand.'],
        { kind: 'exam', calc: ['2.000 € − 1.700 € = 300 €', 'Privatentnahme → 3001 an 2880 300 €'],
          twin: Q('Aufgabenblatt Nr. 6: Nicht gebuchte Privatentnahme von 6.000 € aus der Kasse. Buchung?', ['3001 an 2880 6.000 €', '6940 an 2880 6.000 €', '2880 an 3001 6.000 €', '7001 an 2880 6.000 €'], 0, 'Privatentnahme: 3001 Privatkonto an 2880 Kasse.', ['', 'Privat ist kein Aufwand.', 'Vertauscht.', 'Das Privatkonto heißt 3001 (auf deinem Blatt sah die 3 wie eine 7 aus).']) })
    },
    cq: [
      Q('Warum bucht man eine Privatentnahme nicht als Aufwand?', ['Sie mindert das Eigenkapital, nicht den Gewinn der Firma.', 'Weil sie zu klein ist.', 'Weil sie steuerfrei ist.', 'Weil sie ein Ertrag ist.'], 0, 'Privat hat mit dem Betrieb nichts zu tun – deshalb 3001 und nicht 6940.'),
      Q('Welche Kontonummer hat das Privatkonto im IKR?', ['3001', '7001', '2880', '6940'], 0, '3001 Privatkonto.'),
      Q('Kasse + 200 € und − 500 € (ohne Beleg). Wie viele Buchungen?', ['zwei', 'eine über 300 €', 'eine über 700 €', 'keine'], 0, 'Zwei getrennte Buchungen: 2880 an 5430 200 € und 6940 an 2880 500 €.'),
      Q('Was ist 6940?', ['Sonstige Aufwendungen', 'Abschreibungen auf GWG', 'Sonstige Erträge', 'Privatkonto'], 0, '6940 Sonstige Aufwendungen – z. B. Kassenfehlbeträge.')
    ],
    sum: ['Kasse zu niedrig, kein Beleg: 6940 an 2880.', 'Kasse zu hoch, kein Beleg: 2880 an 5430.', 'Nicht gebuchte Privatentnahme: 3001 an 2880.', 'Zwei Differenzen = zwei Buchungen mit vollen Beträgen (nie verrechnen).', 'Achte auf die 9: 6940 (nicht 6540), 3001 (nicht 7001).']
  });

  K.add('k5-521c', '5.2.1 c', 'Stoffe: Materialentnahmeschein und Niederstwertprinzip', {
    g: '5.2', topic: 'lg5-sollist', steps: [2], tasks: ['o-ab4', 'o-ab5', 'o-ab8', 'o-ab10', 'o-b2', 'o-b5'], place: 'factory', covers: ['521-stoffe'],
    s: `
## hook | Einstieg
| place factory; actor tom tom x=380; prop b barrel x=820 label="Schmieröl"; prop w box x=1180 label="Leim"
In der Werkhalle wird gebaut, gesägt, geschmiert. Dafür holt Tom ständig Material aus dem Lager. | pose tom hold
Für jede Entnahme gibt es einen Materialentnahmeschein. Aber manchmal geht einer verloren. | prop d doc x=560 y=620 s=0.7 label="Entnahmeschein"; ~exit d; mood tom worried
Und dann sinkt auch noch der Preis für Leim. Was bedeutet das für die Bilanz?

## intro | Worum geht es?
| place board
Heute geht es um Differenzen bei Roh-, Hilfs- und Betriebsstoffen. | title "5.2.1 c" "Stoffe: Entnahmeschein und Niederstwertprinzip" "60x0 an 20x0"
Jeder Stoff hat ein Bestandskonto in Klasse 2 und ein Aufwandskonto in Klasse 6. | clear; table "Stoff|Bestand|Aufwand" "Rohstoffe (Holz)|2000|6000" "Hilfsstoffe (Leim, Schrauben)|2020|6020" "Betriebsstoffe (Schmieröl, Heizöl)|2030|6030" at=L w=1150 id=ts

## explain | Einfach erklärt
| place board; pose teacher point
Ist laut Inventur weniger Stoff da als im Konto, gibt es zwei mögliche Gründe. | note "Ist < Soll" at=L w=1150 id=n0 color=blue
Erstens: Stoff wurde verbraucht, aber der Materialentnahmeschein nicht gebucht. | flow f1 "Entnahmeschein fehlt|Verbrauch nicht gebucht" at=BL w=1150
Zweitens: Der Wert ist gesunken. Nach dem Niederstwertprinzip nimmst du dann den niedrigeren Wert. | flow+ f1 "Wert gesunken|Niederstwertprinzip"
In beiden Fällen ist die Differenz Aufwand: Aufwandskonto an Bestandskonto. | flow+ f1 "beides Aufwand|60x0 an 20x0"
?? q1

## story | Die Geschichte
| place warehouse; actor tom tom x=330; actor schulz schulz x=1250 face=l
Inventur: Bei den Betriebsstoffen fehlen 1.800 €. Tom findet den Grund, einen Entnahmeschein, der nie in der Buchhaltung ankam. | prop b barrel x=760 label="Schmieröl"; say tom "Hier ist der Zettel!"
Bei den Hilfsstoffen ist alles da, aber der Marktpreis für Leim ist gefallen. | prop w box x=980 s=0.9 label="Leim"; mood schulz worried
Im Konto stehen 4.000 €, wert ist der Bestand am 31. Dezember nur noch 3.800 €. | say schulz "Nur noch 3.800 € wert!"
Nach dem Niederstwertprinzip muss Frau Schulz die 200 € abschreiben. | pose schulz point

## example | Beispiel mit echten Zahlen
| place board; table "Aufgabe|Soll|Ist / Wert|Differenz|Buchung" at=T w=1150 id=te
Nummer 5: Betriebsstoffe, Inventurdifferenz 1.800 €, Entnahmeschein nicht gebucht. | row+ "Nr. 5 Betriebsstoffe|12.800|11.000|1.800|6030 an 2030" id=te
Nummer 4: Hilfsstoffe, Soll 4.000 €, Niederstwert 3.800 €. | row+ "Nr. 4 Hilfsstoffe|4.000|3.800|200|6020 an 2020" id=te
Nummer 10: Rohstoffe, Soll 17.300 €, Niederstwert 16.400 €, also 900 € Abwertung. | row+ "Nr. 10 Rohstoffe|17.300|16.400|900|6000 an 2000" id=te; hlrow te 3

## steps | Schritt für Schritt
| place board; pose teacher point; list "So buchst du Stoffdifferenzen" at=L w=1150
Schritt eins: Welcher Stoff? Roh-, Hilfs- oder Betriebsstoff. | list+ "Stoffart bestimmen (Roh / Hilfs / Betriebs)" style=num
Schritt zwei: Differenz zwischen Soll und Ist oder zwischen Soll und Niederstwert berechnen. | list+ "Differenz: Soll − Ist bzw. Soll − Niederstwert" style=num
Schritt drei: Passendes Paar wählen: #6000 und #2000, #6020 und #2020 oder #6030 und #2030. | list+ "Kontenpaar: 6000/2000 · 6020/2020 · 6030/2030" style=num
Schritt vier: Aufwandskonto an Bestandskonto buchen. | list+ "60x0 an 20x0" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6020 at=L w=520; tk t2 2020 at=R w=520
Hilfsstoffe nach dem Niederstwertprinzip: #6020 an #2020, 200 €. | book 6020=200 an 2020=200 at=BL w=1150 title="Nr. 4"; post t1 S "2020" 200 mark=new; post t2 S "Soll" 4.000; post t2 H "6020" 200 mark=new
Danach zeigt das Konto #2020 genau den Wert von 3.800 €. | post t2 H "SB" 3.800; hl t2
Betriebsstoffe mit fehlendem Entnahmeschein: #6030 an #2030, 1.800 €. | book 6030=1.800 an 2030=1.800 at=BL w=1150 title="Nr. 5"
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: die Kontennamen verwechseln. Auf deinem Blatt bei Nummer 10 stand „Hilfsstoffe“, richtig ist: #6000 Aufwendungen für Rohstoffe, #2000 Rohstoffe. | note "6000/2000 = ROHstoffe · 6020/2020 = HILFSstoffe · 6030/2030 = BETRIEBSstoffe" at=L w=1150 id=n1 color=red
Fehler zwei: beim Niederstwertprinzip den ganzen Niederstwert buchen. Gebucht wird nur die Differenz. | note "Nur die Differenz buchen (4.000 − 3.800 = 200)" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Weniger Stoff als im Konto: Entnahmeschein nicht gebucht oder Wert gesunken. | list+ "Ursache: Entnahmeschein fehlt oder Niederstwertprinzip"
Beides ist Aufwand: #6000 an #2000, #6020 an #2020 oder #6030 an #2030. | list+ "60x0 an 20x0 (passendes Paar!)"
Gebucht wird immer nur die Differenz. | list+ "Nur die Differenz buchen"
?? q3
`,
    q: {
      q1: Q('Sollbestand Hilfsstoffe 4.000 €, Wert am 31.12. nach dem Niederstwertprinzip 3.800 €. Buchung?', ['6020 an 2020 200 €', '2020 an 6020 200 €', '6020 an 2020 3.800 €', '6000 an 2000 200 €'], 0,
        'Die Differenz ist 4.000 minus 3.800, also 200 €. Hilfsstoffe: #6020 an #2020, 200 €.',
        ['', 'Der Bestand sinkt – 2020 steht im Haben.', 'Nur die Differenz wird gebucht.', 'Hilfsstoffe sind 6020/2020, nicht Rohstoffe.'],
        { calc: ['4.000 € − 3.800 € = 200 €'], twin: Q('Sollbestand Rohstoffe 17.300 €, Niederstwert 16.400 €. Buchung?', ['6000 an 2000 900 €', '6020 an 2020 900 €', '2000 an 6000 900 €', '6000 an 2000 16.400 €'], 0, '17.300 − 16.400 = 900 € → 6000 an 2000.', [], { calc: ['17.300 € − 16.400 € = 900 €'] }) }),
      q2: Q('Aufgabenblatt Nr. 8: Istbestand Rohstoffe 15.000 €, Inventurdifferenz 3.700 €, nicht gebuchter Materialentnahmeschein. Buchung?', ['6000 an 2000 3.700 €', '6030 an 2030 3.700 €', '6000 an 2000 15.000 €', '2000 an 6000 3.700 €'], 0,
        'Die Differenz von 3.700 € ist Verbrauch von Rohstoffen: #6000 an #2000, 3.700 €.',
        ['', '6030/2030 sind Betriebsstoffe – hier geht es um Rohstoffe.', 'Gebucht wird die Differenz, nicht der Istbestand.', 'Vertauscht: Aufwand ins Soll, Bestand ins Haben.'],
        { twin: Q('Istbestand Betriebsstoffe 11.000 €, Inventurdifferenz 1.800 € (Entnahmeschein fehlt). Buchung?', ['6030 an 2030 1.800 €', '6020 an 2020 1.800 €', '6030 an 2030 11.000 €', '2030 an 6030 1.800 €'], 0, 'Betriebsstoffe: 6030 an 2030 mit der Differenz.') }),
      q3: Q('Beispiel 5 aus dem Skript: Sollbestand Rohstoffe 15.000 €, Bewertung nach strengem Niederstwertprinzip 10.000 €. Buchung?', ['6000 an 2000 5.000 €', '6000 an 2000 10.000 €', '2000 an 6000 5.000 €', '6550 an 2000 5.000 €'], 0,
        '15.000 minus 10.000 ergibt 5.000 € Abwertung: #6000 an #2000, 5.000 €.',
        ['', 'Nur die Differenz wird gebucht.', 'Vertauscht.', '6550 ist die außerplanmäßige Abschreibung auf Sachanlagen – Stoffe gehören ins Umlaufvermögen.'],
        { kind: 'exam', calc: ['15.000 € − 10.000 € = 5.000 €'], twin: Q('Sollbestand Betriebsstoffe 6.200 €, Niederstwert 5.900 €. Buchung?', ['6030 an 2030 300 €', '6020 an 2020 300 €', '6030 an 2030 5.900 €', '2030 an 6030 300 €'], 0, '6.200 − 5.900 = 300 € → 6030 an 2030.', [], { calc: ['6.200 € − 5.900 € = 300 €'] }) })
    },
    cq: [
      Q('Welches Konto gehört zu Leim und Schrauben?', ['2020 Hilfsstoffe', '2000 Rohstoffe', '2030 Betriebsstoffe', '2280 Waren'], 0, 'Hilfsstoffe gehen ins Produkt ein, sind aber Nebensache: Leim, Schrauben → 2020/6020.'),
      Q('Welches Konto gehört zu Schmieröl?', ['2030 Betriebsstoffe', '2020 Hilfsstoffe', '2000 Rohstoffe', '0840 Fuhrpark'], 0, 'Betriebsstoffe halten die Maschinen am Laufen: Schmieröl, Heizöl → 2030/6030.'),
      Q('Warum ist eine Abwertung nach dem Niederstwertprinzip Aufwand?', ['Weil das Vermögen an Wert verliert.', 'Weil Geld abfließt.', 'Weil es ein Buchungsfehler ist.', 'Weil Stoffe verkauft wurden.'], 0, 'Wertverlust = Aufwand, auch ohne Geldfluss.'),
      Q('Was ist ein Materialentnahmeschein?', ['Der Beleg, dass Material aus dem Lager in die Produktion ging.', 'Eine Eingangsrechnung.', 'Ein Lieferschein des Lieferanten.', 'Eine Inventurliste.'], 0, 'Er belegt den Verbrauch – fehlt er, fehlt die Buchung 60x0 an 20x0.')
    ],
    sum: ['Ist < Soll bei Stoffen: Entnahmeschein nicht gebucht oder Wert gesunken (Niederstwertprinzip).', 'Beides ist Aufwand: Aufwandskonto an Bestandskonto.', 'Paare: 6000/2000 Rohstoffe · 6020/2020 Hilfsstoffe · 6030/2030 Betriebsstoffe.', 'Gebucht wird nur die Differenz.']
  });

  K.add('k5-521d', '5.2.1 d', 'Falsches Konto: Storno, Neubuchung, Korrekturbuchung', {
    g: '5.2', topic: 'lg5-sollist', steps: [3], tasks: ['o-b4', 'o-ab1', 'o-ab9'], place: 'office', covers: ['521-korrektur'],
    s: `
## hook | Einstieg
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz prüft die Buchungen des Jahres. Plötzlich stockt sie. | pose schulz think
Ein Einkauf von Holz für 8.000 € wurde als Hilfsstoff gebucht. Holz ist aber ein Rohstoff! | inv i1 "Sägewerk Kern" "Rechnung Holz" "Eichenbretter (Rohstoff)|8.000" total=8.000 at=TR; mood schulz surprised
Wie macht man eine falsche Buchung wieder richtig, ohne zu radieren? | say lena "Radieren?"; say schulz "Nie!"

## intro | Worum geht es?
| place board
Heute lernst du, wie du eine Buchung auf dem falschen Konto berichtigst. | title "5.2.1 d" "Falsches Konto berichtigen" "Storno · Neubuchung · Korrekturbuchung"
Es gibt zwei Wege, und beide kommen in Prüfungen vor. | clear; term "Weg 1" "Stornobuchung (umgedreht) + Neubuchung (richtig)" at=L w=1150; ~term "Weg 2" "Korrekturbuchung in einem Satz: richtiges Konto an falsches Konto"

## explain | Einfach erklärt
| place board; pose teacher point
In der Buchführung wird nie radiert. Fehler werden durch neue Buchungen berichtigt. | note "Grundsatz: nicht radieren – gegenbuchen!" at=L w=1150 id=n1 color=yellow
Weg eins: Du drehst die falsche Buchung um. Das heißt Storno. Dann buchst du neu und richtig. | flow f1 "Storno|falsche Buchung umgedreht" "Neubuchung|richtige Buchung" at=BL w=1150
Weg zwei: Du buchst in einem Satz direkt um, vom falschen auf das richtige Konto: richtiges Konto an falsches Konto. | flow f2 "Korrekturbuchung|richtig an falsch" at=370,500 w=1150
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Die falsche Buchung lautete: #6020 an #4400, 8.000 €. Hilfsstoffe statt Rohstoffe. | book 6020=8.000 an 4400=8.000 at=TR w=560 id=bf title="falsch gebucht"; no bf
Frau Schulz macht es Schritt für Schritt: Erst dreht sie die Buchung um, dann bucht sie neu auf #6000. | say schulz "Storno, dann neu."
Lena schaut zu und fragt: Geht das nicht kürzer? | think lena "Geht's kürzer?"
Frau Schulz lächelt: Ja, mit einer Korrekturbuchung: #6000 an #6020. | say schulz "6000 an 6020!"; mood lena happy

## example | Beispiel mit echten Zahlen
| place board; table "Weg|Buchung|Betrag" at=T w=1150 id=tb
Die falsche Buchung war #6020 an #4400. | row+ "falsche Buchung|6020 an 4400|8.000 €" id=tb
Storno: alles umgedreht, #4400 an #6020. | row+ "1a Storno|4400 an 6020|8.000 €" id=tb
Neubuchung: richtig, #6000 an #4400. | row+ "1b Neubuchung|6000 an 4400|8.000 €" id=tb
Oder in einem Satz, die Korrekturbuchung: #6000 an #6020. | row+ "!2 Korrekturbuchung|6000 an 6020|8.000 €" id=tb

## steps | Schritt für Schritt
| place board; pose teacher point; list "So berichtigst du" at=L w=1150
Schritt eins: Schreib auf, wie falsch gebucht wurde. | list+ "Falsche Buchung aufschreiben" style=num
Schritt zwei: Schreib auf, wie es richtig gewesen wäre. | list+ "Richtige Buchung aufschreiben" style=num
Schritt drei: Storno ist die falsche Buchung umgedreht, die Neubuchung ist die richtige. | list+ "Storno = falsch umgedreht · Neubuchung = richtig" style=num
Schritt vier: Für die Korrekturbuchung streichst du das Konto, das in beiden gleich ist. Übrig bleibt: richtiges Konto an falsches Konto. | list+ "Korrektur: gleiches Konto streichen → richtig an falsch" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6020 at=L w=520; tk t2 6000 at=R w=520
Im Konto #6020 steht der falsche Betrag im Soll. | post t1 S "4400" 8.000
Die Korrekturbuchung #6000 an #6020 nimmt ihn dort heraus und stellt ihn auf #6000. | book 6000=8.000 an 6020=8.000 at=BL w=1150 title="Korrekturbuchung"; post t1 H "6000" 8.000 mark=new; post t2 S "6020" 8.000 mark=new
Jetzt ist #6020 ausgeglichen und #6000 zeigt den Rohstoffeinkauf. Genau so, als wäre richtig gebucht worden. | hl t1; ~hl t2
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: die Korrekturbuchung umdrehen. Richtig ist: richtiges Konto an falsches Konto. | book 6020=8.000 an 6000=8.000 at=L w=560 id=w1 title="falsch"; no w1; ~book 6000=8.000 an 6020=8.000 at=R w=560 id=r1 title="richtig"; ~ok r1
Fehler zwei: nur stornieren und die Neubuchung vergessen. Dann ist der Einkauf gar nicht mehr gebucht. | note "Storno allein reicht nie – Neubuchung nicht vergessen!" at=BL w=1150 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Nicht radieren: Fehler werden durch Buchungen berichtigt. | list+ "Nicht radieren – gegenbuchen"
Weg eins: Storno, also die falsche Buchung umgedreht, plus Neubuchung. | list+ "Storno (umgedreht) + Neubuchung"
Weg zwei: Korrekturbuchung, richtiges Konto an falsches Konto. | list+ "Korrekturbuchung: richtig an falsch"
?? q3
`,
    q: {
      q1: Q('Rohstoffeinkauf auf Ziel wurde auf 6020 statt auf 6000 gebucht. Wie lautet die Korrekturbuchung?', ['6000 an 6020', '6020 an 6000', '4400 an 6020', '6000 an 4400'], 0,
        'Korrekturbuchung: richtiges Konto an falsches Konto, also #6000 an #6020.',
        ['', 'Umgedreht – das wäre falsch an richtig.', 'Das ist nur das Storno (Weg 1).', 'Das ist nur die Neubuchung (Weg 1).'],
        { twin: Q('Betriebsstoffe wurden auf 6000 statt auf 6030 gebucht. Korrekturbuchung?', ['6030 an 6000', '6000 an 6030', '4400 an 6000', '6030 an 4400'], 0, 'Richtig an falsch: 6030 an 6000.') }),
      q2: Q('Aufgabenblatt Nr. 1: Hilfsstoffeinkauf 4.500 € auf Ziel wurde auf 6030 gebucht. Wie lautet das Storno?', ['4400 an 6030 4.500 €', '6030 an 4400 4.500 €', '6020 an 4400 4.500 €', '6020 an 6030 4.500 €'], 0,
        'Die falsche Buchung war #6030 an #4400. Das Storno dreht sie um: #4400 an #6030, 4.500 €.',
        ['', 'Das ist die falsche Buchung selbst.', 'Das ist die Neubuchung.', 'Das ist die Korrekturbuchung (Weg 2), nicht das Storno.'],
        { show: 'clear; table "Weg|Buchung" "falsch|6030 an 4400" "Storno|4400 an 6030" "Neubuchung|6020 an 4400" "Korrektur|6020 an 6030" at=L w=1150 id=tq',
          twin: Q('Falsch gebucht: 6000 an 4400 (2.900 €), richtig wäre 6030. Neubuchung?', ['6030 an 4400 2.900 €', '4400 an 6000 2.900 €', '6030 an 6000 2.900 €', '6000 an 6030 2.900 €'], 0, 'Die Neubuchung ist die richtige Buchung: 6030 an 4400.') }),
      q3: Q('Aufgabenblatt Nr. 9: Betriebsstoffeinkauf auf Ziel (2.900 €) wurde auf Aufwendungen für Rohstoffe gebucht. Korrekturbuchung?', ['6030 an 6000 2.900 €', '6000 an 6030 2.900 €', '6030 an 4400 2.900 €', '4400 an 6000 2.900 €'], 0,
        'Richtig wäre #6030 gewesen, gebucht wurde #6000. Korrekturbuchung: richtig an falsch, also #6030 an #6000, 2.900 €.',
        ['', 'Umgedreht: falsch an richtig.', 'Das ist die Neubuchung.', 'Das ist das Storno.'],
        { kind: 'exam', twin: Q('Rohstoffe (8.000 €) wurden auf Hilfsstoffe gebucht. Storno?', ['4400 an 6020 8.000 €', '6000 an 6020 8.000 €', '6020 an 4400 8.000 €', '6000 an 4400 8.000 €'], 0, 'Falsch war 6020 an 4400 → Storno 4400 an 6020.') })
    },
    cq: [
      Q('Was ist ein Storno?', ['die falsche Buchung umgedreht', 'die richtige Buchung', 'richtiges an falsches Konto', 'eine Inventurbuchung'], 0, 'Storno = Gegenbuchung der falschen Buchung (Soll und Haben vertauscht).'),
      Q('Warum radiert man in der Buchführung nicht?', ['Jede Änderung muss nachvollziehbar bleiben.', 'Weil Radiergummis verboten sind.', 'Weil es zu lange dauert.', 'Weil das Finanzamt radiert.'], 0, 'Ordnungsmäßige Buchführung: Änderungen müssen erkennbar sein – deshalb Gegenbuchungen.'),
      Q('Welches Konto verschwindet bei der Korrekturbuchung?', ['das Konto, das in falscher und richtiger Buchung gleich ist (hier 4400)', 'das richtige Konto', 'das falsche Konto', 'keins'], 0, 'Das gemeinsame Konto (4400) hebt sich auf – übrig bleibt richtig an falsch.'),
      Q('Korrekturbuchung „richtig an falsch“: Warum steht das falsche Konto im Haben?', ['Weil der falsch gebuchte Aufwand dort wieder herausgenommen wird.', 'Weil Haben immer falsch ist.', 'Weil es ein Ertrag ist.', 'Zufall.'], 0, 'Der Aufwand stand falsch im Soll – im Haben wird er wieder entfernt.')
    ],
    sum: ['Fehler werden nicht radiert, sondern durch Buchungen berichtigt.', 'Weg 1: Storno (falsche Buchung umgedreht) + Neubuchung (richtige Buchung).', 'Weg 2: Korrekturbuchung = richtiges Konto an falsches Konto.', 'Das gemeinsame Konto (z. B. 4400) fällt bei der Korrekturbuchung weg.']
  });

  /* ====================================================================================================================
   * 5.2.2 ZEITLICHE ABGRENZUNG (TEIL 1)
   * ==================================================================================================================== */
  K.add('k5-522a', '5.2.2 a', 'Zeitliche Abgrenzung: Sonstige Verbindlichkeiten', {
    g: '5.2', topic: 'lg5-abgr', steps: [0, 1], tasks: ['o-za-lt', 'o-za-bc'], place: 'realestate', covers: ['522-idee', '522-4890'],
    s: `
## hook | Einstieg
| place realestate; actor lena lena x=380; actor roth roth x=1250 face=l; prop k key x=820 y=740 s=0.8
Holzform hat bei Frau Roth eine Lagerhalle gemietet: 2.000 € im Monat. | pose roth give; say roth "2.000 € pro Monat"
Die Miete für Dezember überweist Lena aber erst am 10. Januar. | prop c calendar x=820 y=470 s=0.7 month=JAN day=10
Wohin gehört dieser Aufwand: ins alte Jahr, in dem Holzform die Halle genutzt hat, oder ins neue Jahr, in dem das Geld fließt? | think lena "Altes oder neues Jahr?"

## intro | Worum geht es?
| place board
Willkommen bei der zeitlichen Abgrenzung. Heute: die sonstigen Verbindlichkeiten, Konto #4890. | title "5.2.2 a" "Zeitliche Abgrenzung" "Sonstige Verbindlichkeiten · Konto 4890"
Die Grundregel: Aufwendungen und Erträge gehören in das Jahr, in dem sie entstehen, nicht in das Jahr der Zahlung. | clear; note "Periodengerechte Erfolgsermittlung: Aufwand und Ertrag ins Jahr, zu dem sie gehören" at=L w=1150 color=yellow

## explain | Einfach erklärt
| place board; pose teacher point
Die Halle wurde im Dezember genutzt. Also ist die Dezembermiete Aufwand des alten Jahres, auch wenn erst im Januar gezahlt wird. | cal c1 12 2 old="Dezember: Aufwand" new="Januar: Zahlung" title="Miete Dezember, gezahlt am 10. Januar" at=T w=700 pay=2
Am 31. Dezember schulden wir die Miete noch. Diese Schuld nennt man sonstige Verbindlichkeit. | note "Aufwand im alten Jahr · Zahlung im neuen Jahr → 4890 Sonstige Verbindlichkeiten" at=BL w=1150 id=n1 color=green
Wichtig: Bei der Zahlung im Januar entsteht kein neuer Aufwand. Wir bezahlen nur die Schuld. | note "Zahlung im Januar = Schuld begleichen, KEIN neuer Aufwand" at=BL w=1150 id=n1 color=blue
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
31. Dezember in der Buchhaltung. Frau Schulz geht die Verträge durch. | prop d doc x=780 y=640 s=0.8 label="Mietvertrag"
Die Dezembermiete ist noch offen. Sie bucht den Aufwand ins alte Jahr und notiert die Schuld. | say schulz "Aufwand jetzt, Zahlung später."
Am 10. Januar überweist Lena an Frau Roth. | ~money lena schulz "2.000 €"
Frau Schulz bucht nur noch die Schuld aus. Der Aufwand steht ja schon im alten Jahr. | mood schulz happy; say lena "Und kein Aufwand doppelt!"

## example | Beispiel mit echten Zahlen
| place board; table "Wann|Buchung|Warum" at=T w=1150 id=te
31. Dezember: #6700 Mieten an #4890 sonstige Verbindlichkeiten, 2.000 €. | row+ "31.12.|6700 an 4890 2.000 €|Aufwand des alten Jahres, Schuld offen" id=te
10. Januar: #4890 an #2800 Bank, 2.000 €. | row+ "10.01.|4890 an 2800 2.000 €|Schuld wird bezahlt – kein neuer Aufwand" id=te
So trägt das alte Jahr den Aufwand, und das neue Jahr bleibt sauber. | note "Altes Jahr: 2.000 € Aufwand · Neues Jahr: 0 € Aufwand" at=BL w=1150 color=green

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: In welches Jahr gehört der Aufwand? | list+ "Aufwand: welches Jahr?" style=num
Schritt zwei: Wann fließt das Geld? | list+ "Zahlung: welches Jahr?" style=num
Schritt drei: Aufwand alt, Zahlung neu? Dann am 31. Dezember: Aufwandskonto an #4890. | list+ "31.12.: Aufwandskonto an 4890" style=num
Schritt vier: Bei der Zahlung: #4890 an #2800. | list+ "Zahlung: 4890 an 2800" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 6700 at=L w=520; tk t2 4890 at=R w=520
31. Dezember: #6700 an #4890, 2.000 €. Soll #6700, weil Aufwand entsteht. Haben #4890, weil unsere Schuld wächst. | book 6700=2.000 an 4890=2.000 at=BL w=1150 title="31.12."; post t1 S "4890" 2.000 mark=new; post t2 H "6700" 2.000 mark=new
10. Januar: #4890 an #2800, 2.000 €. Die Schuld sinkt, also Soll #4890. | book 4890=2.000 an 2800=2.000 at=BL w=1150 title="10.01."; post t2 S "2800" 2.000 mark=new
Das Konto #4890 ist danach ausgeglichen. | hl t2
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: bei der Zahlung im Januar noch einmal Aufwand buchen. Dann wäre der Aufwand doppelt. | book 6700=2.000 an 2800=2.000 at=L w=560 id=w1 title="10.01. falsch"; no w1; ~book 4890=2.000 an 2800=2.000 at=R w=560 id=r1 title="10.01. richtig"; ~ok r1
Fehler zwei: #4890 mit #4850 verwechseln. In deiner Handschrift sieht die 9 oft wie eine 5 aus. #4850 ist ein anderes Konto. | note "4890 Sonstige Verbindlichkeiten – die 9 deutlich schreiben!" at=BL w=1150 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Aufwendungen und Erträge gehören in das Jahr, in dem sie entstehen. | list+ "Erfolg ins richtige Jahr (Periodenabgrenzung)"
Aufwand im alten Jahr, Zahlung im neuen: am 31. Dezember Aufwandskonto an #4890. | list+ "31.12.: Aufwandskonto an 4890"
Bei der Zahlung: #4890 an #2800, ohne neuen Aufwand. | list+ "Zahlung: 4890 an 2800 (kein neuer Aufwand)"
Sonstige Verbindlichkeiten entstehen, wenn im alten Jahr noch kein Geld geflossen ist. | list+ "Noch kein Geld geflossen → sonstige Verbindlichkeit"
?? q3
`,
    q: {
      q1: Q('Die Dezembermiete wird erst am 10. Januar bezahlt. In welches Jahr gehört der Aufwand?', ['ins alte Jahr', 'ins neue Jahr', 'zur Hälfte in jedes Jahr', 'in gar kein Jahr'], 0,
        'Die Halle wurde im Dezember genutzt. Der Aufwand gehört deshalb ins alte Jahr, auch wenn das Geld erst im Januar fließt.',
        ['', 'Entscheidend ist nicht die Zahlung, sondern wann der Aufwand entsteht.', 'Die ganze Dezembermiete gehört zum Dezember.', 'Jeder Aufwand gehört in ein Geschäftsjahr.'],
        { twin: Q('Die Stromrechnung für Dezember wird erst am 15. Januar bezahlt. Wohin gehört der Aufwand?', ['ins alte Jahr', 'ins neue Jahr', 'in die Bilanz als Forderung', 'nirgendwohin'], 0, 'Der Strom wurde im Dezember verbraucht → Aufwand des alten Jahres, Schuld über 4890.') }),
      q2: Q('Welche Buchung gehört zum 31. Dezember (Dezembermiete 2.000 €, Zahlung am 10.01.)?', ['6700 an 4890 2.000 €', '4890 an 2800 2.000 €', '6700 an 2800 2.000 €', '2690 an 6700 2.000 €'], 0,
        'Am 31. Dezember: #6700 an #4890, 2.000 €. Aufwand des alten Jahres, die Schuld ist noch offen.',
        ['', 'Das ist die Zahlung am 10. Januar.', 'Am 31.12. fließt noch kein Geld.', '2690 ist eine Forderung – wir schulden aber etwas.'],
        { twin: Q('Zahlung der Dezembermiete am 10. Januar (2.000 €). Buchung?', ['4890 an 2800 2.000 €', '6700 an 2800 2.000 €', '6700 an 4890 2.000 €', '2800 an 4890 2.000 €'], 0, 'Die Schuld wird bezahlt: 4890 an 2800 – kein neuer Aufwand.') }),
      q3: Q('Lückentext aus deinem Unterricht: Sonstige Forderungen und Verbindlichkeiten entstehen immer dann, wenn im alten Jahr noch kein … geflossen ist.', ['Geld', 'Aufwand', 'Ertrag', 'Umsatz'], 0,
        'Geld. Aufwand oder Ertrag ist schon entstanden, aber das Geld fließt erst im neuen Jahr.',
        ['', 'Der Aufwand ist ja schon entstanden – es fehlt das Geld.', 'Der Ertrag ist schon entstanden – es fehlt das Geld.', 'Es geht um den Zahlungsfluss, also Geld.'],
        { kind: 'exam', say: 'Lückentext aus deinem Unterricht: Sonstige Forderungen und Verbindlichkeiten entstehen immer dann, wenn im alten Jahr noch kein … was … geflossen ist?',
          twin: Q('Aufwendungen des alten Jahres, die erst im neuen Jahr zu Ausgaben führen, erfasst man auf …', ['4890 Sonstige Verbindlichkeiten', '2690 Sonstige Forderungen', '4900 PRAP', '3900 Sonstige Rückstellungen'], 0, 'Aufwand alt, Zahlung neu → 4890.') })
    },
    cq: [
      Q('Wofür steht 4890?', ['Übrige sonstige Verbindlichkeiten', 'Sonstige Forderungen', 'Passive Rechnungsabgrenzung', 'Verbindlichkeiten a. LL'], 0, '4890 = sonstige Verbindlichkeiten: Aufwand alt, Zahlung neu.'),
      Q('Was passiert beim Zahlen einer sonstigen Verbindlichkeit im neuen Jahr?', ['Die Schuld sinkt – kein neuer Aufwand.', 'Es entsteht noch einmal Aufwand.', 'Es entsteht Ertrag.', 'Nichts wird gebucht.'], 0, '4890 an 2800: Nur die Schuld wird beglichen.'),
      Q('Was bedeutet „periodengerecht“?', ['Aufwand und Ertrag ins Jahr, zu dem sie gehören', 'Zahlungen ins Jahr, in dem sie fließen', 'alles ins neue Jahr', 'alles ins alte Jahr'], 0, 'Nicht die Zahlung entscheidet, sondern die Zugehörigkeit des Erfolgs.'),
      Q('Welches Beispiel führt zu 4890?', ['Löhne für Dezember werden am 5. Januar gezahlt.', 'Miete für Januar wurde im Dezember bezahlt.', 'Zinsen für Dezember bekommen wir im Januar.', 'Kunde zahlt im Dezember die Januar-Miete.'], 0, 'Aufwand alt (Dezember-Löhne), Zahlung neu → 4890. Die anderen sind 2900, 2690 und 4900.')
    ],
    sum: ['Periodengerecht: Aufwand und Ertrag ins Jahr, in dem sie entstehen – nicht ins Jahr der Zahlung.', 'Aufwand alt, Zahlung neu: 31.12. Aufwandskonto an 4890.', 'Zahlung im neuen Jahr: 4890 an 2800 – kein neuer Aufwand.', 'Sonstige Verbindlichkeiten entstehen, wenn noch kein Geld geflossen ist.', 'Die 9 deutlich schreiben: 4890 (nicht 4850).']
  });

  K.add('k5-522b', '5.2.2 b', 'Sonstige Forderungen: Ertrag jetzt, Geld später', {
    g: '5.2', topic: 'lg5-abgr', steps: [2], tasks: ['o-23-41', 'o-23-42', 'o-25-31'], place: 'restaurant', covers: ['522-2690'],
    s: `
## hook | Einstieg
| place restaurant; actor koch koch x=1180 face=l; actor lena lena x=380
Holzform vermietet einen kleinen Laden an die Trattoria Roma: 2.200 € Miete im Monat, immer im Voraus. | prop k key x=780 y=760 s=0.7; say koch "Grazie!"
Doch Koch Luca hat Zahlungsschwierigkeiten. Die Miete für November und Dezember zahlt er erst am 5. Januar, zusammen mit der Januarmiete. | mood koch worried
Lena fragt sich: Ist das Geld für November und Dezember jetzt Ertrag des alten oder des neuen Jahres? | think lena "Ertrag – welches Jahr?"

## intro | Worum geht es?
| place board
Heute geht es um die sonstigen Forderungen, Konto #2690. Das ist das Gegenstück zu #4890. | title "5.2.2 b" "Sonstige Forderungen" "Konto 2690"
Ertrag im alten Jahr, Geld erst im neuen Jahr: Am 31. Dezember haben wir eine Forderung. | clear; note "Ertrag alt · Einnahme neu → 2690 Sonstige Forderungen" at=L w=1150 color=green

## explain | Einfach erklärt
| place board; pose teacher point
Luca hat den Laden im November und Dezember genutzt. Der Ertrag gehört also ins alte Jahr. | cal c1 11 3 old="Nov + Dez: Ertrag 4.400 €" new="Jan: Zahlung" title="Miete Trattoria" at=T w=820 pay=3
Am 31. Dezember steht uns das Geld zu, aber es ist noch nicht da. Das ist eine sonstige Forderung. | note "Uns steht Geld zu → Forderung → Aktivseite" at=BL w=1150 id=n1 color=blue
Wenn das Geld im Januar kommt, löst sich die Forderung auf. Neuer Ertrag entsteht dabei nur für den Januar. | note "Zahlung im Januar: Forderung + nur der Januar ist neuer Ertrag" at=BL w=1150 id=n1 color=green
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
31. Dezember: Frau Schulz bucht die zwei offenen Monatsmieten als Ertrag des alten Jahres. | say schulz "4.400 € stehen uns zu."
5. Januar: Luca überweist 6.600 €, drei Monatsmieten. | actor koch koch x=820; ~money koch schulz "6.600 €"
Frau Schulz teilt auf: 4.400 € gleichen die Forderung aus, 2.200 € sind Ertrag des neuen Jahres. | say schulz "4.400 + 2.200"; mood lena happy
So hat jedes Jahr genau seinen Ertrag. | exit koch

## example | Beispiel mit echten Zahlen
| place board; calc "Miete je Monat: 2.200 €" at=L w=1150 title="Prüfung 2023, Aufgabe 4.1"
November und Dezember: 2 × 2.200 € = 4.400 €, Ertrag des alten Jahres. | calc+ "Altes Jahr: 2 × 2.200 € = 4.400 € → 2690"
Am 5. Januar kommen 3 × 2.200 € = 6.600 €. | calc+ "Zahlung 5.1.: 3 × 2.200 € = 6.600 €"
Davon gleichen 4.400 € die Forderung aus, 2.200 € sind Januarmiete, also neuer Ertrag. | calc+ "!6.600 € = 4.400 € (Forderung) + 2.200 € (Ertrag Januar)"

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Welcher Ertrag gehört ins alte Jahr? | list+ "Ertrag des alten Jahres bestimmen" style=num
Schritt zwei: Am 31. Dezember: #2690 an Ertragskonto. | list+ "31.12.: 2690 an Ertragskonto" style=num
Schritt drei: Bei der Zahlung: #2800 an #2690, und nur der Teil für das neue Jahr geht an das Ertragskonto. | list+ "Zahlung: 2800 an 2690 (+ Ertrag nur für neues Jahr)" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 2690 at=L w=520; tk t2 5401 at=R w=520
31. Dezember: #2690 an #5401 Mieterträge, 4.400 €. Die Forderung wächst, der Ertrag entsteht. | book 2690=4.400 an 5401=4.400 at=BL w=1150 title="31.12."; post t1 S "5401" 4.400 mark=new; post t2 H "2690" 4.400 mark=new
5. Januar: #2800 6.600 € an #2690 4.400 € und an #5401 2.200 €. | book 2800=6.600 an 2690=4.400 5401=2.200 at=BL w=1150 title="05.01."; post t1 H "2800" 4.400 mark=new
Gleiches Prinzip bei Zinsen: #2690 an #5710 Zinserträge. | note "Zinsen für uns, Zahlung im neuen Jahr: 2690 an 5710" at=BL w=1150 id=book color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: #2690 mit #2900 verwechseln. #2900 bedeutet: Geld schon bezahlt. #2690 bedeutet: Geld kommt erst noch. | note "2690 = Geld kommt noch · 2900 = Geld schon bezahlt" at=L w=1150 id=n1 color=red
Fehler zwei: bei der Zahlung den ganzen Betrag als Ertrag buchen. Dann wäre der Ertrag des alten Jahres doppelt. | note "Zahlung: zuerst 2690 ausbuchen – nur der Rest ist neuer Ertrag" at=BL w=1150 id=n2 color=red
Und wieder die Handschrift: #2690, nicht #2650. | note "2690 – die 9 deutlich!" at=BL w=1150 id=n2 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Ertrag im alten Jahr, Geld im neuen: sonstige Forderung, Konto #2690. | list+ "Ertrag alt, Geld neu → 2690"
Am 31. Dezember: #2690 an Ertragskonto, zum Beispiel #5401 oder #5710. | list+ "31.12.: 2690 an 5401 / 5710"
Bei Zahlung: #2800 an #2690, und nur der Anteil des neuen Jahres ist neuer Ertrag. | list+ "Zahlung: 2800 an 2690 (+ Rest an Ertrag)"
?? q3
`,
    q: {
      q1: Q('Zinsen für ein von uns gewährtes Darlehen für Oktober–Dezember (300 €) kommen erst am 8. Januar. Buchung am 31.12.?', ['2690 an 5710 300 €', '5710 an 2690 300 €', '2800 an 5710 300 €', '7510 an 4890 300 €'], 0,
        'Die Zinsen sind Ertrag des alten Jahres, das Geld kommt später: #2690 an #5710, 300 €.',
        ['', 'Vertauscht: Die Forderung entsteht im Soll.', 'Am 31.12. ist noch kein Geld da.', 'Das wären Zinsen, die WIR zahlen müssen.'],
        { twin: Q('Am 8. Januar kommen die 300 € Zinsen. Buchung?', ['2800 an 2690 300 €', '2800 an 5710 300 €', '2690 an 2800 300 €', '5710 an 2690 300 €'], 0, 'Die Forderung wird ausgeglichen: 2800 an 2690 – kein neuer Ertrag.') }),
      q2: Q('Prüfung 2023, 4.1: Miete 2.200 €/Monat. November- und Dezembermiete kommen erst am 5. Januar mit der Januarmiete. Buchung am 5. Januar?', ['2800 6.600 an 2690 4.400 / 5401 2.200', '2800 an 5401 6.600', '2800 an 2690 6.600', '2690 an 5401 6.600'], 0,
        'Es kommen 6.600 €. 4.400 € gleichen die Forderung aus, die Januarmiete von 2.200 € ist Ertrag des neuen Jahres.',
        ['', 'Dann wären November und Dezember doppelt als Ertrag gebucht.', 'Die Januarmiete war keine Forderung – sie ist neuer Ertrag.', 'Am 5. Januar fließt Geld: 2800 muss im Soll stehen.'],
        { kind: 'q', calc: ['3 × 2.200 € = 6.600 € Zahlung', '2 × 2.200 € = 4.400 € Forderung (Nov + Dez)', '1 × 2.200 € = 2.200 € Ertrag Januar'],
          twin: Q('Zinsen 600 € für Nov–Jan (je 200 €) kommen am 1. Februar. Buchung am 1.2.?', ['2800 600 an 2690 400 / 5710 200', '2800 an 5710 600', '2800 an 2690 600', '2690 an 5710 600'], 0, 'Nov + Dez = 400 € waren Forderung, Januar 200 € ist neuer Ertrag.', [], { calc: ['600 € = 400 € (Forderung) + 200 € (Januar)'] }) }),
      q3: Q('Prüfung 2023, 4.2: 100.000 € für Dezember und Januar angelegt, 2,40 % Zinsen pro Jahr, Auszahlung am 1. Februar. Buchung am 31.12.?', ['2690 an 5710 200 €', '2690 an 5710 400 €', '2800 an 5710 200 €', '2690 an 5710 2.400 €'], 0,
        'Zinsen pro Monat: 100.000 mal 2,4 Prozent geteilt durch 12, also 200 €. Nur der Dezember gehört ins alte Jahr: #2690 an #5710, 200 €.',
        ['', '400 € sind beide Monate – der Januar gehört ins neue Jahr.', 'Das Geld kommt erst am 1. Februar.', '2.400 € wären die Zinsen für ein ganzes Jahr.'],
        { kind: 'exam', calc: ['100.000 € × 2,4 % = 2.400 € pro Jahr', '2.400 € ÷ 12 = 200 € pro Monat', 'Dezember (altes Jahr): 200 €'],
          twin: Q('Prüfung 2025, 3.1: Geldanlage bis 31.5., Zinsen 4.200 € kommen am 1. Juni. Anteil des alten Jahres: 700 €. Buchung am 1. Juni?', ['2800 4.200 an 2690 700 / 5710 3.500', '2800 an 5710 4.200', '2800 an 2690 4.200', '2690 an 5710 3.500'], 0, '700 € waren Forderung, 3.500 € sind Zinsertrag des neuen Jahres.', [], { calc: ['4.200 € − 700 € = 3.500 € Ertrag neues Jahr'] }) })
    },
    cq: [
      Q('Wofür steht 2690?', ['Übrige sonstige Forderungen', 'Aktive Rechnungsabgrenzung', 'Sonstige Verbindlichkeiten', 'Vorsteuer'], 0, '2690: Ertrag alt, Geld kommt im neuen Jahr.'),
      Q('Auf welcher Bilanzseite steht die sonstige Forderung?', ['Aktivseite', 'Passivseite', 'gar nicht', 'im Eigenkapital'], 0, 'Eine Forderung ist Vermögen → Aktivseite.'),
      Q('Was ist der Unterschied zwischen 2690 und 2900?', ['2690: Geld kommt noch · 2900: Geld schon bezahlt', '2690: Aufwand · 2900: Ertrag', 'kein Unterschied', '2690 passiv, 2900 aktiv'], 0, 'Beide sind aktiv. Entscheidend ist, ob das Geld schon geflossen ist.'),
      Q('Welches Beispiel führt zu 2690?', ['Unser Mieter zahlt die Dezembermiete erst im Januar.', 'Wir zahlen die Dezembermiete erst im Januar.', 'Wir zahlen die Januarmiete im Dezember.', 'Unser Mieter zahlt die Januarmiete im Dezember.'], 0, 'Ertrag alt (unsere Dezembermiete), Geld neu → 2690.')
    ],
    sum: ['Ertrag im alten Jahr, Geld im neuen → sonstige Forderung, Konto 2690 (Aktivseite).', '31.12.: 2690 an Ertragskonto (z. B. 5401 Mieterträge, 5710 Zinserträge).', 'Zahlung: 2800 an 2690 – nur der Anteil des neuen Jahres ist neuer Ertrag.', '2690 (Geld kommt noch) nicht mit 2900 (Geld schon bezahlt) verwechseln.']
  });

  K.add('k5-522c', '5.2.2 c', 'Anteilig abgrenzen und die Vorsteuer-Regel', {
    g: '5.2', topic: 'lg5-abgr', steps: [3, 4], tasks: ['o-24-32', 'o-25-32'], place: 'online', covers: ['522-anteil', '522-vst'],
    s: `
## hook | Einstieg
| place online; actor lena lena x=330; actor max max x=1300 face=l label="Max · Handelsvertreter"
Max verkauft als Handelsvertreter Möbel für den Onlineshop von Holzform und bekommt dafür Provision. | pose max present
Am 31. Dezember schickt er seine Rechnung für Dezember: 5.800 € plus Umsatzsteuer. Bezahlt wird am 6. Januar. | inv i1 "Max Berger, Handelsvertreter" "Provisionsabrechnung Dezember" "Provision|5.800" "19 % USt|1.102" total=6.902 at=TR
Und dann sind da noch Kreditzinsen, die über den Jahreswechsel laufen. Zwei Fragen: Wie viel gehört ins alte Jahr? Und was ist mit der Vorsteuer? | think lena "Und die Vorsteuer?"

## intro | Worum geht es?
| place board
Heute zwei Profi-Regeln der zeitlichen Abgrenzung: den Anteil berechnen und die Vorsteuer-Regel deines Lehrers. | title "5.2.2 c" "Anteilig abgrenzen und Vorsteuer" "Monate zählen · Rechnung da → Steuer ja"
Erst die Monate, dann die Steuer. | clear; term "anteilig" "nur der Teil, der ins alte Jahr gehört" at=L w=1150; ~term "Vorsteuer-Regel" "Rechnung da → Steuer ja // Rechnung nein → Steuer nein"

## explain | Einfach erklärt
| place board; pose teacher point
Läuft ein Betrag über den Jahreswechsel, teilst du ihn nach Monaten auf. Abgegrenzt wird nur der Anteil des alten Jahres. | cal c1 11 4 old="Nov + Dez: 600 €" new="Jan + Feb: 600 €" title="Zinsen Nov–Feb: 1.200 €, gezahlt Ende Februar" at=T w=900 pay=4
Und die Vorsteuer? Dein Lehrer sagt: Rechnung da, Steuer ja. Rechnung nein, Steuer nein. | table "31.12.|Buchung 31.12.|Zahlung" "Rechnung liegt vor|6150 + 2600 an 4890 (brutto)|4890 an 2800" "keine Rechnung|6150 an 4890 (netto)|4890 + 2600 an 2800" at=BL w=1150 id=tv
Ohne Rechnung darf die Vorsteuer erst im neuen Jahr gebucht werden, wenn die Rechnung kommt. | hlrow tv 2
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=360
Frau Schulz hat die Rechnung von Max am 31. Dezember auf dem Tisch. Rechnung da, Steuer ja! | inv i1 "Max Berger" "Provision Dezember" "Netto|5.800" "USt 19 %|1.102" total=6.902 at=TR; ~stamp "RECHNUNG DA" on=i1 color=green
Sie bucht die Provision als Aufwand, die Vorsteuer und die Schuld über 6.902 €. | say schulz "Mit Vorsteuer!"
Dann die Kreditzinsen: 600 € für November, Dezember und Januar, gezahlt am 31. Januar. | calc "600 € ÷ 3 Monate = 200 € pro Monat" at=C w=520
November und Dezember gehören ins alte Jahr: 400 €. Der Januar ist Aufwand des neuen Jahres. | calc+ "!Nov + Dez: 2 × 200 € = 400 € → 4890"; mood lena happy

## example | Beispiel mit echten Zahlen
| place board; table "Fall|31.12.|Zahlung" at=T w=1150 id=te
Provision mit Rechnung: #6150 5.800 € und #2600 1.102 € an #4890 6.902 €. | row+ "Provision (Rechnung da)|6150 5.800 / 2600 1.102 an 4890 6.902|4890 an 2800 6.902" id=te
Zinsen über den Jahreswechsel: #7510 an #4890, 400 €. | row+ "Zinsen Nov–Jan (600 €)|7510 an 4890 400|4890 400 / 7510 200 an 2800 600" id=te
Bei der Zahlung am 31. Januar kommen die 200 € für Januar als neuer Aufwand dazu. | hlrow te 2

## steps | Schritt für Schritt
| place board; pose teacher point; list "So gehst du vor" at=L w=1150
Schritt eins: Betrag durch Anzahl der Monate, das ergibt den Monatsbetrag. | list+ "Monatsbetrag = Betrag ÷ Monate" style=num
Schritt zwei: Monate im alten Jahr zählen und malnehmen. | list+ "Anteil alt = Monatsbetrag × Monate im alten Jahr" style=num
Schritt drei: Liegt am 31. Dezember eine Rechnung vor? Dann Vorsteuer sofort, sonst erst bei der Zahlung. | list+ "Rechnung da? → Vorsteuer jetzt, sonst später" style=num
Schritt vier: Bei der Zahlung #4890 ausbuchen und den Anteil des neuen Jahres als Aufwand dazu. | list+ "Zahlung: 4890 + Aufwand neues Jahr an 2800" style=num

## booking | Buchungssätze und Konten
| place board
31. Dezember: #6150 Vertriebsprovisionen 5.800 € und #2600 Vorsteuer 1.102 € an #4890, 6.902 €. | book 6150=5.800 2600=1.102 an 4890=6.902 at=L w=1150 title="31.12. Provision (Rechnung liegt vor)"
6. Januar: #4890 an #2800, 6.902 €. | book 4890=6.902 an 2800=6.902 at=BL w=1150 id=b2 title="06.01. Zahlung"
Weil die Rechnung schon da ist, wäre auch #4400 statt #4890 vertretbar. Beide Lösungen werden akzeptiert. | note "Rechnung liegt vor → 4400 auch vertretbar" at=BL w=1150 id=b2 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: den ganzen Betrag abgrenzen statt nur den Anteil des alten Jahres. | calc "✗ 7510 an 4890 600 €" at=L w=560 id=w1; no w1; ~calc "✓ 7510 an 4890 400 €" at=R w=560 id=r1; ~ok r1
Fehler zwei: Vorsteuer buchen, obwohl am 31. Dezember noch keine Rechnung da ist. | note "Rechnung nein → Steuer nein!" at=BL w=1150 id=n1 color=red
Fehler drei: bei der Zahlung den Anteil des neuen Jahres vergessen. | note "Zahlung: 4890 + 7510 (Januar) an 2800" at=BL w=1150 id=n1 color=red

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Über den Jahreswechsel: nur den Anteil des alten Jahres abgrenzen, über Monate gerechnet. | list+ "Anteil alt = Betrag ÷ Monate × Monate alt"
Rechnung da, Steuer ja: Vorsteuer schon am 31. Dezember, Buchung brutto über #4890. | list+ "Rechnung da → 2600 schon am 31.12."
Rechnung nein, Steuer nein: am 31. Dezember netto, Vorsteuer erst bei der Zahlung. | list+ "Rechnung nein → 2600 erst bei Zahlung"
Umsatzsteuerpflichtig sind zum Beispiel Provision, Stromabrechnung und Wartungsvertrag. | list+ "Beispiele: Provision · Strom · Wartungsvertrag"
?? q3
`,
    q: {
      q1: Q('Zinsen 1.200 € für November bis Februar werden Ende Februar gezahlt. Was buchst du am 31.12.?', ['7510 an 4890 600 €', '7510 an 4890 1.200 €', '7510 an 4890 300 €', '4890 an 7510 600 €'], 0,
        'Vier Monate, also 300 € pro Monat. November und Dezember gehören ins alte Jahr: 600 €. Buchung: #7510 an #4890, 600 €.',
        ['', 'Nur der Anteil des alten Jahres wird abgegrenzt.', '300 € ist nur ein Monat.', 'Vertauscht – der Aufwand steht im Soll.'],
        { calc: ['1.200 € ÷ 4 Monate = 300 € pro Monat', 'Nov + Dez: 2 × 300 € = 600 €'],
          twin: Q('Wartung 900 € für Dezember bis Februar, gezahlt im Februar (Konto 6160). Buchung am 31.12. (ohne Rechnung)?', ['6160 an 4890 300 €', '6160 an 4890 900 €', '6160 + 2600 an 4890 357 €', '4890 an 6160 300 €'], 0, 'Nur Dezember (1 von 3 Monaten) = 300 €, netto, weil noch keine Rechnung da ist.', [], { calc: ['900 € ÷ 3 = 300 € je Monat', 'Dezember: 300 €'] }) }),
      q2: Q('Prüfung 2025, 3.2: Provision Dezember 5.800 € + 19 % USt, Rechnung am 31.12., Zahlung am 6.1. Buchung am 31.12.?', ['6150 5.800 / 2600 1.102 an 4890 6.902', '6150 an 4890 5.800', '6150 an 2800 6.902', '4890 an 2800 6.902'], 0,
        'Die Rechnung liegt vor, also Steuer ja: #6150 5.800 € und #2600 1.102 € an #4890, 6.902 €.',
        ['', 'Ohne Vorsteuer wäre richtig, wenn KEINE Rechnung vorliegt.', 'Am 31.12. wird noch nicht gezahlt.', 'Das ist die Zahlung am 6. Januar.'],
        { calc: ['5.800 € × 19 % = 1.102 € Vorsteuer', '5.800 € + 1.102 € = 6.902 € brutto'],
          twin: Q('Stromabrechnung Dezember 400 € netto, die Rechnung kommt erst im Januar. Buchung am 31.12.?', ['6050 an 4890 400 €', '6050 400 / 2600 76 an 4890 476', '6050 an 2800 476 €', '4890 an 6050 400 €'], 0, 'Rechnung nein → Steuer nein: nur netto 6050 an 4890. Die Vorsteuer (76 €) kommt bei der Zahlung.', [], { calc: ['Vorsteuer später: 400 € × 19 % = 76 €'] }) }),
      q3: Q('Prüfung 2024, 3.2: Kreditzinsen 600 € für November, Dezember und Januar werden am 31.01. gezahlt. Buchung am 31.01.?', ['4890 400 / 7510 200 an 2800 600', '7510 an 2800 600', '4890 an 2800 600', '7510 an 4890 400'], 0,
        'Am 31. Dezember wurden 400 € abgegrenzt. Bei der Zahlung wird die Schuld ausgebucht und der Januar mit 200 € als neuer Aufwand gebucht.',
        ['', 'Dann wären November und Dezember doppelt Aufwand.', 'Der Januar (200 €) ist Aufwand des neuen Jahres und muss dazu.', 'Das ist die Buchung vom 31.12.'],
        { kind: 'exam', calc: ['600 € ÷ 3 = 200 € pro Monat', 'Nov + Dez = 400 € (4890) · Jan = 200 € (7510)'],
          twin: Q('Löhne 9.000 € für Dez–Feb werden Ende Februar gezahlt. Buchung Ende Februar?', ['4890 3.000 / 6200 6.000 an 2800 9.000', '6200 an 2800 9.000', '4890 an 2800 9.000', '4890 6.000 / 6200 3.000 an 2800 9.000'], 0, 'Dezember (3.000 €) wurde abgegrenzt; Januar und Februar (6.000 €) sind neuer Aufwand.', [], { calc: ['9.000 € ÷ 3 = 3.000 € pro Monat'] }) })
    },
    cq: [
      Q('Wie lautet die Vorsteuer-Regel deines Lehrers?', ['Rechnung da → Steuer ja · Rechnung nein → Steuer nein', 'Vorsteuer immer am 31.12.', 'Vorsteuer nie bei Abgrenzungen', 'Vorsteuer nur bei Bargeld'], 0, 'Ohne Rechnung kein Vorsteuerabzug – die Steuer kommt erst, wenn die Rechnung da ist.'),
      Q('Nenne ein umsatzsteuerpflichtiges Beispiel aus deinem Unterricht.', ['Stromabrechnung', 'Darlehenszinsen', 'Löhne', 'Versicherungsbeiträge'], 0, 'Provision, Strom und Wartungsvertrag sind umsatzsteuerpflichtig; Zinsen, Löhne und Versicherungen nicht.'),
      Q('600 € für 3 Monate, davon 2 im alten Jahr. Anteil altes Jahr?', ['400 €', '200 €', '600 €', '300 €'], 0, '600 ÷ 3 × 2 = 400 €.', [], { calc: ['600 € ÷ 3 × 2 = 400 €'] }),
      Q('Rechnung liegt am 31.12. vor. Welches Konto ist neben 4890 auch vertretbar?', ['4400 Verbindlichkeiten a. LL', '2690 Sonstige Forderungen', '4900 PRAP', '3900 Rückstellungen'], 0, 'Mit vorliegender Rechnung ist auch 4400 vertretbar – beides wird akzeptiert.')
    ],
    sum: ['Über den Jahreswechsel: nur der Anteil des alten Jahres (Betrag ÷ Monate × Monate alt).', 'Rechnung da → Steuer ja: 31.12. Aufwand + 2600 an 4890 (brutto), Zahlung 4890 an 2800.', 'Rechnung nein → Steuer nein: 31.12. Aufwand an 4890 (netto), Zahlung 4890 + 2600 an 2800.', 'Bei Zahlung: 4890 ausbuchen + Anteil des neuen Jahres als Aufwand.', 'Umsatzsteuerpflichtig: Provision, Strom, Wartungsvertrag.']
  });
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
