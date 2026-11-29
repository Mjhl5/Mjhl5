/* RW GLN Coach – Kapitel 5 (Jahresabschluss) als Erklärvideos: Themenliste und Drehbücher.
 * Quellen: deine Unterlagen (Skript LG 5, Aufgabenblätter, Lehrer-Lösungen, FOS-Prüfungen 2014/2015, Abschlussprüfungen 2023–2025),
 * geprüft in docs/01_materialanalyse.md. Wo sich Quellen widersprechen, sagt das Video es offen (⚡) und entscheidet nicht.
 * Jedes Video: 1 Einstieg · 2 Worum geht es? · 3 Einfach erklärt · 4 Geschichte · 5 Beispiel · 6 Schritt für Schritt · 7 Buchungssätze/Konten ·
 * 8 Typische Fehler · 9 Regeln · 10 Prüfungsfrage – dazu Quiz nach den Erklärteilen, 3–5 Verständnisfragen, Praxisaufgabe, Zusammenfassung. */
(function (RW) {
  'use strict';
  const K = RW.K5, P = RW.Gen.parts, ch = P.ch, bk = P.bk, num = P.num, tx = P.tx;
  function Q(q, o, a, why, wrong, extra) { return Object.assign({ q: q, o: o, a: a, why: why, wrong: wrong || [] }, extra || {}); }

  /* ---------- Prüfungspunkte Kapitel 5 (aus der Materialanalyse) – jeder muss in mindestens einem Video vorkommen ---------- */
  K.CHECK = [
    ['511-organe', '5.1.1', 'Organe der AG: Vorstand stellt auf (3 bzw. 6 Monate), Abschlussprüfer prüft, Aufsichtsrat prüft/billigt, Hauptversammlung beschließt Gewinnverwendung, Vorstand veröffentlicht; Feststellung bei GmbH/AG'],
    ['512-bestand', '5.1.2', 'Bestandteile: Bilanz und GuV, bei Kapitalgesellschaften zusätzlich Anhang; Lagebericht ist kein Bestandteil (§ 242, § 264 HGB)'],
    ['512-aufgaben', '5.1.2', 'Aufgaben des Jahresabschlusses: Information, Grundlage der Gewinnverteilung, Grundlage der Besteuerung'],
    ['513-groesse', '5.1.3', 'Größenklassen: 2 von 3 Merkmalen an 2 aufeinanderfolgenden Stichtagen; Prüfungs- und Offenlegungspflicht; Offenlegung bis 31.12. des Folgejahres; Bundesamt für Justiz'],
    ['521-ursachen', '5.2.1', 'Sollbestand (Konto) gegen Istbestand (Inventur), Nachbuchung, Ursachen von Differenzen'],
    ['521-kasse', '5.2.1', 'Kassendifferenz ohne Beleg: 6940 an 2880 bzw. 2880 an 5430; zwei Differenzen nicht verrechnen'],
    ['521-privat', '5.2.1', 'Nicht gebuchte Privatentnahme: 3001 an 2880'],
    ['521-stoffe', '5.2.1', 'Nicht gebuchter Materialentnahmeschein und Niederstwertprinzip bei Stoffen: 60x0 an 20x0'],
    ['521-korrektur', '5.2.1', 'Falsches Konto: Storno + Neubuchung oder Korrekturbuchung (richtiges an falsches Konto)'],
    ['522-idee', '5.2.2', 'Periodengerechte Erfolgsermittlung: Aufwendungen und Erträge in das Jahr, zu dem sie gehören'],
    ['522-4890', '5.2.2', 'Sonstige Verbindlichkeiten 4890: Aufwand im alten Jahr, Zahlung im neuen Jahr'],
    ['522-2690', '5.2.2', 'Sonstige Forderungen 2690: Ertrag im alten Jahr, Zahlung im neuen Jahr'],
    ['522-anteil', '5.2.2', 'Anteilig abgrenzen über den Jahreswechsel (Monate rechnen)'],
    ['522-vst', '5.2.2', 'Vorsteuer-Regel deines Lehrers: Rechnung da → Steuer ja, Rechnung nein → Steuer nein'],
    ['522-arap', '5.2.2', 'Aktive Rechnungsabgrenzung 2900: im Voraus bezahlt, Abgrenzung am 31.12., Auflösung am 1.1.'],
    ['522-prap', '5.2.2', 'Passive Rechnungsabgrenzung 4900: im Voraus erhalten; zwei gleichwertige Buchungswege (FOS 2015); 4900 statt 3900'],
    ['522-matrix', '5.2.2', 'Die vier Fälle der zeitlichen Abgrenzung unterscheiden (Geld alt/neu, Erfolg alt/neu)'],
    ['52c-bildung', '5.2 c', 'Rückstellungen bilden: Aufwand des alten Jahres, Höhe/Fälligkeit ungewiss; § 249 HGB Beispiele; 3700/3800/3900'],
    ['52c-aufloesung', '5.2 c', 'Rückstellungen auflösen: drei Fälle (5490 / ohne Differenz / 6990), auch mit Eingangsrechnung und Vorsteuer'],
    ['531-hgb', '5.3.1', 'Die Bewertungsparagrafen: § 240, § 252, § 253, § 255, § 256 HGB'],
    ['532-hbstb', '5.3.2', 'Handelsbilanz und Steuerbilanz, Maßgeblichkeitsgrundsatz, Gläubigerschutz, stille Reserven'],
    ['532-allg', '5.3.2', 'Allgemeine Grundsätze (§ 252): Bilanzidentität, Going Concern, Einzelbewertung, Stichtagsprinzip (wertaufhellend), Vorsicht, Periodenabgrenzung, Stetigkeit'],
    ['532-bes', '5.3.2', 'Besondere Prinzipien: Anschaffungswert-, Realisations-, Niederstwert-, Höchstwert- und Imparitätsprinzip'],
    ['533-ak', '5.3.3', 'Anschaffungskosten (§ 255): Preis + Nebenkosten − Minderungen; Vorsteuer und laufende Kosten nicht'],
    ['533-afa', '5.3.3', 'Planmäßige Abschreibung linear und monatsgenau'],
    ['533-apl', '5.3.3', 'Außerplanmäßige Abschreibung, gemildertes Niederstwertprinzip (nur bei dauerhafter Wertminderung)'],
    ['533-fin', '5.3.3', 'Finanzanlagen: Abschreibung auch bei vorübergehender Wertminderung; Wertaufholung höchstens bis zu den AK'],
    ['534-nwp', '5.3.4', 'Umlaufvermögen: strenges Niederstwertprinzip; Zuschreibung höchstens bis zu den AK'],
    ['534-dsch', '5.3.4', 'Einfacher gewogener Durchschnitt (§ 240 Abs. 4) und Bilanzansatz'],
    ['534-perm', '5.3.4', 'Permanenter gewogener Durchschnitt (Tabelle, Abgänge zum aktuellen Durchschnitt)'],
    ['534-fifo', '5.3.4', 'Verbrauchsfolgeverfahren Fifo und Lifo (§ 256)'],
    ['535-gruppen', '5.3.5', 'Forderungen: einwandfrei, zweifelhaft, uneinbringlich'],
    ['535-2470', '5.3.5', 'Umbuchung zweifelhafter Forderungen auf 2470 (brutto)'],
    ['535-ausfall', '5.3.5', 'Ausfall: 6951 (netto) + 4800 (USt) an 2470; Quote'],
    ['535-5455', '5.3.5', 'Zahlungseingang auf abgeschriebene Forderung: 2800 an 5455 + 4800'],
    ['54-hwp', '5.4', 'Höchstwertprinzip für Schulden, stille Reserven'],
    ['54-dkmk', '5.4', 'Fremdwährung: Devisenkassamittelkurs, Euro = Fremdwährung ÷ Kurs'],
    ['54-lang', '5.4', 'Restlaufzeit > 1 Jahr: höherer Wert; 6940 an 4250 oder keine Buchung; Zinsen 7510 an 4890'],
    ['54-kurz', '5.4', 'Restlaufzeit ≤ 1 Jahr: Wert am Stichtag; 4400 an 5430 (Imparität durchbrochen) bzw. 6940 an 4400 (gewahrt)'],
    ['55-gliederung', '5.5', 'Bilanzgliederung nach § 266 (kleine Kapitalgesellschaft)'],
    ['55-ruecklagen', '5.5', 'Rücklagen: gesetzliche Rücklage der AG (10 % / 5 %), offene und stille Rücklagen'],
    ['56-gkv', '5.6', 'GuV nach dem Gesamtkostenverfahren (Staffel), Konten zuordnen'],
    ['56-ukv', '5.6', 'GuV nach dem Umsatzkostenverfahren, Vergleich mit dem Gesamtkostenverfahren']
  ];

  /* ====================================================================================================================
   * 5.1 AUFSTELLUNG DES JAHRESABSCHLUSSES
   * ==================================================================================================================== */
  K.add('k5-511', '5.1.1', 'Wer macht den Jahresabschluss? Die Organe', {
    g: '5.1', topic: 'lg5-ja', steps: [1], tasks: [], place: 'boardroom', covers: ['511-organe'],
    s: `
## hook | Einstieg
| place boardroom; actor p1 p1 x=430 label="Herr Klein · Vorstand"; actor p2 p2 x=1200 face=l label="Frau Berg · Aufsichtsrat"
Hallo, ich bin Herr Hansen. Willkommen zu Kapitel fünf: dem Jahresabschluss. | pose p1 wave
Wir sind bei der Sonnenrad AG, einem Fahrradhersteller. Das Geschäftsjahr ist gerade zu Ende. | prop doc doc x=820 y=640 s=0.8 label="Jahresabschluss"
Alle wollen wissen: Wie lief das Jahr? Aber wer kümmert sich eigentlich um den Abschluss? | think p2 "Wer macht was?"; mood p1 surprised

## intro | Worum geht es?
| place board
In diesem Video lernst du, wer bei einer Aktiengesellschaft am Jahresabschluss beteiligt ist. | title "5.1.1" "Wer macht den Jahresabschluss?" "Die Organe – Beispiel Aktiengesellschaft"
Es gibt fünf Stationen: Vorstand, Abschlussprüfer, Aufsichtsrat, Hauptversammlung und die Veröffentlichung. | clear; flow f0 "Vorstand" "Abschlussprüfer" "Aufsichtsrat" "Hauptversammlung" "Veröffentlichung" at=T w=1150

## explain | Einfach erklärt
| place board; pose teacher point
Stell dir einen Staffellauf vor: Jeder trägt den Jahresabschluss ein Stück weiter. | flow f1 "Vorstand|stellt auf" at=T w=1150
Der Vorstand stellt ihn auf: Bilanz, Gewinn- und Verlustrechnung und Lagebericht. | note "Frist: 3 Monate nach dem Stichtag · kleine Kapitalgesellschaft: 6 Monate" at=BL w=1150
Der Abschlussprüfer prüft alles und schreibt einen Prüfungsbericht. | flow+ f1 "Abschlussprüfer|prüft, berichtet"
Dann prüft der Aufsichtsrat. Billigt er den Abschluss, ist er festgestellt. | flow+ f1 "Aufsichtsrat|prüft, billigt"
Die Hauptversammlung beschließt, was mit dem Bilanzgewinn passiert. Zum Schluss veröffentlicht der Vorstand. | flow+ f1 "Hauptversammlung|Gewinnverwendung"; ~flow+ f1 "Vorstand|veröffentlicht"
?? q1

## story | Die Geschichte
| place boardroom; actor p1 p1 x=300 label="Herr Klein · Vorstand"; prop doc doc x=520 y=640 s=0.8 label="Bilanz · GuV"
In den ersten drei Monaten lässt Vorstand Herr Klein Bilanz, GuV und Lagebericht aufstellen. | pose p1 hold
Dann kommt die Wirtschaftsprüferin Dr. Aydin. Sie prüft Zahl für Zahl und schreibt ihren Prüfungsbericht. | actor aydin aydin x=800; ~say aydin "Prüfungsbericht: in Ordnung."
Herr Klein legt dem Aufsichtsrat alles vor: Abschluss, Lagebericht, Prüfungsbericht und einen Vorschlag für den Gewinn. | actor p2 p2 x=1280 face=l label="Frau Berg · Aufsichtsrat"; pose p1 give
Frau Berg prüft und billigt den Abschluss. Damit ist er festgestellt. | say p2 "Gebilligt!"; mood p2 happy
Später stimmen die Aktionäre in der Hauptversammlung über den Gewinn ab. Danach veröffentlicht der Vorstand den Abschluss. | exit aydin; actor p3 p3 x=1000 label="Aktionär"; pose p3 up

## example | Beispiel mit echten Zahlen
| place boardroom; actor p1 p1 x=280 label="Vorstand"; actor p3 p3 x=1330 face=l label="Aktionär"
Die Sonnenrad AG hat einen Bilanzgewinn von 400.000 €. | prop sh shares x=760 y=700 label="400.000 €"
Der Vorstand schlägt vor: 250.000 € Dividende für die Aktionäre und 150.000 € in die Gewinnrücklagen. | table "Vorschlag des Vorstands|Betrag" "Dividende an die Aktionäre|250.000 €" "Gewinnrücklagen|150.000 €" "!Bilanzgewinn|400.000 €" at=TR w=560
Entscheiden darf das aber nur die Hauptversammlung, also die Aktionäre. | pose p3 up; say p3 "Ich stimme zu!"
Und die Frist? Endet das Geschäftsjahr am 31. Dezember, muss bis 31. März aufgestellt sein, bei einer kleinen Kapitalgesellschaft bis 30. Juni. | prop cal calendar x=760 y=470 s=0.8 month=MÄR day=31

## steps | Schritt für Schritt
| place board; pose teacher point; list "Der Weg des Jahresabschlusses (AG)" at=L w=1150
Schritt eins: Der Vorstand stellt Bilanz, GuV und Lagebericht auf. | list+ "Vorstand stellt auf (3 Monate, kleine KapG 6 Monate)" style=num
Schritt zwei: Der Abschlussprüfer prüft und berichtet. | list+ "Abschlussprüfer prüft, schreibt Prüfungsbericht" style=num
Schritt drei: Der Vorstand legt dem Aufsichtsrat alles vor, mit dem Vorschlag zur Gewinnverwendung. | list+ "Vorlage an den Aufsichtsrat (mit Gewinnverwendungsvorschlag)" style=num
Schritt vier: Der Aufsichtsrat prüft und billigt, damit ist der Abschluss festgestellt. Bei der GmbH stellen die Gesellschafter fest. | list+ "Aufsichtsrat prüft und billigt = Feststellung (GmbH: Gesellschafter)" style=num
Schritt fünf: Die Hauptversammlung beschließt über den Bilanzgewinn. Schritt sechs: Der Vorstand veröffentlicht, laut Skript im Handelsregister und Bundesanzeiger. | list+ "Hauptversammlung: Verwendung des Bilanzgewinns" style=num; ~list+ "Vorstand veröffentlicht (Handelsregister, Bundesanzeiger)" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 8010 at=L w=520; tk t2 8020 at=R w=520
In diesem Unterpunkt wird nicht gebucht. Aber woher kommen die Zahlen für Bilanz und GuV? | pose teacher think
Alle Bestandskonten werden über das Schlussbilanzkonto #8010 abgeschlossen, zum Beispiel #8010 an #2800 für den Bankbestand. | post t1 S "2800 Bank" "Endbestand"; book 8010 an 2800 at=BL w=1150 title="Abschluss eines Aktivkontos"
Alle Aufwands- und Ertragskonten laufen über das GuV-Konto #8020. Sein Saldo ist der Gewinn oder Verlust des Jahres. | post t2 S "Aufwendungen" ""; post t2 H "Erträge" ""; hl t2
Aus diesen beiden Konten stellt der Vorstand Bilanz und Gewinn- und Verlustrechnung auf. | note "8010 → Bilanz · 8020 → Gewinn- und Verlustrechnung" at=BL w=1150 id=n1 color=green
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: Vorstand und Hauptversammlung verwechseln. Der Vorstand stellt auf, die Hauptversammlung entscheidet über den Gewinn. | table "Organ|Aufgabe" "Vorstand|stellt auf, veröffentlicht" "Hauptversammlung|beschließt Gewinnverwendung" at=L w=1150 id=tm
Fehler zwei: Der Abschlussprüfer stellt nichts auf und billigt nichts. Er prüft nur und berichtet. | row+ "Abschlussprüfer|prüft, berichtet (stellt nicht auf)" id=tm
Fehler drei: Bei der GmbH gibt es keinen Aufsichtsrat, der feststellt. Dort stellen die Gesellschafter den Abschluss fest. | row+ "GmbH|Gesellschafter stellen fest (§ 42a GmbHG)" id=tm; hlrow tm 4

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Der Vorstand stellt den Jahresabschluss auf: in drei Monaten, als kleine Kapitalgesellschaft in sechs. | list+ "Vorstand stellt auf (3 bzw. 6 Monate)"
Der Abschlussprüfer prüft, der Aufsichtsrat prüft und billigt, damit ist er festgestellt. | list+ "Prüfer prüft · Aufsichtsrat billigt = Feststellung"
Die Hauptversammlung beschließt über den Bilanzgewinn, der Vorstand veröffentlicht. | list+ "Hauptversammlung: Gewinnverwendung · Vorstand: Veröffentlichung"
Bei der GmbH stellen die Gesellschafter fest. | list+ "GmbH: Gesellschafter stellen fest"
?? q3
`,
    q: {
      q1: Q('Wer stellt bei einer AG den Jahresabschluss auf?', ['der Vorstand', 'der Aufsichtsrat', 'die Hauptversammlung', 'der Abschlussprüfer'], 0,
        'Der Vorstand stellt den Jahresabschluss auf. Der Aufsichtsrat prüft und billigt ihn, die Hauptversammlung entscheidet über den Gewinn.',
        ['', 'Der Aufsichtsrat prüft und billigt – er stellt nicht auf.', 'Die Hauptversammlung beschließt über die Verwendung des Bilanzgewinns, sie stellt nicht auf.', 'Der Abschlussprüfer prüft nur und schreibt einen Bericht.'],
        { twin: Q('Wer beschließt bei einer AG über die Verwendung des Bilanzgewinns?', ['die Hauptversammlung', 'der Vorstand', 'der Abschlussprüfer', 'das Finanzamt'], 0, 'Über den Bilanzgewinn entscheiden die Aktionäre in der Hauptversammlung. Der Vorstand macht nur einen Vorschlag.') }),
      q2: Q('Das Geschäftsjahr endet am 31. Dezember. Bis wann muss eine kleine Kapitalgesellschaft den Jahresabschluss aufstellen?', ['bis 30. Juni', 'bis 31. März', 'bis 31. Dezember des Folgejahres', 'am 31. Dezember'], 0,
        'Kleine Kapitalgesellschaften haben sechs Monate Zeit, also bis 30. Juni. Alle anderen haben drei Monate, also bis 31. März.',
        ['', '31. März gilt für mittelgroße und große Kapitalgesellschaften (3 Monate).', 'Der 31.12. des Folgejahres ist die Frist für die Offenlegung, nicht für die Aufstellung.', 'Am Stichtag selbst kann noch niemand fertig sein – erst danach wird aufgestellt.'],
        { calc: ['Stichtag 31.12. + 6 Monate = 30.6. (kleine Kapitalgesellschaft)', 'Stichtag 31.12. + 3 Monate = 31.3. (sonst)'],
          twin: Q('Mittelgroße AG, Geschäftsjahr = Kalenderjahr. Aufstellung bis …?', ['31. März', '30. Juni', '31. Dezember des Folgejahres', '28. Februar'], 0, 'Mittelgroße und große Kapitalgesellschaften: 3 Monate nach dem Stichtag, also bis 31. März.', [], { calc: ['31.12. + 3 Monate = 31.3.'] }) }),
      q3: Q('Prüfungsfrage: Wer stellt bei einer GmbH den Jahresabschluss fest?', ['die Gesellschafter', 'der Aufsichtsrat', 'der Abschlussprüfer', 'das Bundesamt für Justiz'], 0,
        'Bei der GmbH stellen die Gesellschafter den Jahresabschluss fest, nach Paragraf 42a GmbH-Gesetz. Bei der AG billigt ihn der Aufsichtsrat.',
        ['', 'Den Aufsichtsrat als feststellendes Organ hast du bei der AG.', 'Der Abschlussprüfer prüft nur.', 'Das Bundesamt für Justiz überwacht die Offenlegung, es stellt nichts fest.'],
        { kind: 'exam', whySay: 'Bei der GmbH stellen die Gesellschafter den Jahresabschluss fest, nach Paragraf zweiundvierzig a des GmbH-Gesetzes. Bei der AG billigt ihn der Aufsichtsrat.',
          twin: Q('Wer prüft den Jahresabschluss und schreibt einen Prüfungsbericht?', ['der Abschlussprüfer', 'der Vorstand', 'die Hauptversammlung', 'die Gesellschafter'], 0, 'Das ist die Aufgabe des Abschlussprüfers – zum Beispiel einer Wirtschaftsprüferin.') })
    },
    cq: [
      Q('Was legt der Vorstand dem Aufsichtsrat vor?', ['Jahresabschluss, Lagebericht, Prüfungsbericht und Vorschlag zur Gewinnverwendung', 'nur die Bilanz', 'nur den Prüfungsbericht', 'die Steuererklärung'], 0, 'Vorgelegt werden Jahresabschluss, Lagebericht, Prüfungsbericht und der Vorschlag, was mit dem Bilanzgewinn passieren soll.'),
      Q('Was bedeutet „festgestellt“?', ['Der Jahresabschluss ist gebilligt und damit verbindlich.', 'Der Prüfer hat einen Fehler festgestellt.', 'Der Gewinn ist ausgezahlt.', 'Der Abschluss ist veröffentlicht.'], 0, 'Feststellung = Billigung des Jahresabschlusses. Bei der AG durch den Aufsichtsrat (oder die Hauptversammlung), bei der GmbH durch die Gesellschafter.'),
      Q('Welche Reihenfolge stimmt?', ['aufstellen → prüfen → billigen → Gewinnverwendung beschließen → veröffentlichen', 'prüfen → aufstellen → veröffentlichen → billigen', 'veröffentlichen → aufstellen → prüfen', 'billigen → aufstellen → prüfen'], 0, 'Erst stellt der Vorstand auf, dann prüfen Abschlussprüfer und Aufsichtsrat, die Hauptversammlung beschließt über den Gewinn, zuletzt wird veröffentlicht.'),
      Q('Wie viel Zeit hat eine mittelgroße Kapitalgesellschaft für die Aufstellung?', ['3 Monate', '6 Monate', '12 Monate', '1 Monat'], 0, 'Drei Monate. Nur kleine Kapitalgesellschaften haben sechs Monate.')
    ],
    practice: { id: 'k5p-511', title: 'Wer macht was? (AG)', source: 'Aufgabe wie in der Prüfung (Theorie, aus dem Skript S. 1–2)', level: 1,
      text: 'Ordne die Aufgaben beim Jahresabschluss einer Aktiengesellschaft dem richtigen Organ zu.',
      parts: [ch('Stellt den Jahresabschluss auf', ['Vorstand', 'Aufsichtsrat', 'Hauptversammlung', 'Abschlussprüfer'], 0, { why: 'Der Vorstand stellt auf (3 bzw. 6 Monate).' }),
        ch('Prüft und schreibt einen Prüfungsbericht', ['Vorstand', 'Aufsichtsrat', 'Hauptversammlung', 'Abschlussprüfer'], 3, { why: 'Der Abschlussprüfer prüft und berichtet.' }),
        ch('Billigt den Jahresabschluss (Feststellung)', ['Vorstand', 'Aufsichtsrat', 'Hauptversammlung', 'Abschlussprüfer'], 1, { why: 'Der Aufsichtsrat prüft und billigt.' }),
        ch('Beschließt über die Verwendung des Bilanzgewinns', ['Vorstand', 'Aufsichtsrat', 'Hauptversammlung', 'Abschlussprüfer'], 2, { why: 'Das entscheiden die Aktionäre in der Hauptversammlung.' })],
      hints: ['Staffellauf: aufstellen → prüfen → billigen → Gewinn verwenden → veröffentlichen.'], explain: 'Vorstand stellt auf, Abschlussprüfer prüft, Aufsichtsrat billigt (Feststellung), Hauptversammlung beschließt die Gewinnverwendung, Vorstand veröffentlicht.' },
    sum: ['Der Vorstand stellt den Jahresabschluss auf: in 3 Monaten (kleine Kapitalgesellschaft: 6 Monate).', 'Der Abschlussprüfer prüft und berichtet.', 'Der Aufsichtsrat prüft und billigt – damit ist der Abschluss festgestellt (GmbH: die Gesellschafter).', 'Die Hauptversammlung beschließt über die Verwendung des Bilanzgewinns.', 'Der Vorstand veröffentlicht (laut Skript: Handelsregister, Bundesanzeiger).']
  });

  /* ====================================================================================================================
   * 5.2.2 ZEITLICHE ABGRENZUNG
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
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
