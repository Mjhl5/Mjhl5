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
Aus diesen beiden Konten stellt der Vorstand Bilanz und Gewinn- und Verlustrechnung auf. | note "8010 → Bilanz · 8020 → Gewinn- und Verlustrechnung" at=BL w=1150 id=book color=green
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

  K.add('k5-512', '5.1.2', 'Bestandteile und Aufgaben des Jahresabschlusses', {
    g: '5.1', topic: 'lg5-ja', steps: [0], tasks: ['o-25-81'], place: 'bank', covers: ['512-bestand', '512-aufgaben'],
    s: `
## hook | Einstieg
| place bank; actor lena lena x=380; actor weber weber x=1250 face=l
Lena braucht einen Kredit für eine neue Maschine. Herr Weber von der Bank ist freundlich, aber er sagt: | prop m machine x=820 s=0.8 label="neue Maschine"
„Zeigen Sie mir zuerst Ihren Jahresabschluss.“ | say weber "Erst den Jahresabschluss, bitte!"; pose weber point
Warum will die Bank den sehen? Und was gehört da überhaupt hinein? | think lena "Was gehört da rein?"; mood lena worried

## intro | Worum geht es?
| place board
Heute klären wir zwei Fragen: Woraus besteht der Jahresabschluss? Und wozu braucht man ihn? | title "5.1.2" "Bestandteile und Aufgaben" "§ 242 und § 264 HGB"
Die Antwort steht im Handelsgesetzbuch, in den Paragrafen 242 und 264. | clear; term "§ 242 HGB" "gilt für jeden Kaufmann" at=L w=1150; ~term "§ 264 HGB" "Zusatz für Kapitalgesellschaften (AG, GmbH)"

## explain | Einfach erklärt
| place board; pose teacher point
Jeder Kaufmann macht am Jahresende eine Bilanz und eine Gewinn- und Verlustrechnung. Diese beiden zusammen sind der Jahresabschluss. | table "Unternehmen|Jahresabschluss besteht aus" "Einzelunternehmen, Personengesellschaften|Bilanz + GuV" at=L w=1150 id=tb
Kapitalgesellschaften, also AG und GmbH, brauchen zusätzlich einen Anhang. Er erklärt die Zahlen. | row+ "Kapitalgesellschaften (AG, GmbH)|Bilanz + GuV + Anhang" id=tb; hlrow tb 2
Und der Lagebericht? Er ergänzt den Abschluss, ist aber kein Bestandteil des Jahresabschlusses. | note "Lagebericht = Ergänzung, KEIN Bestandteil" at=BL w=1150 id=n1 color=red
?? q1

## story | Die Geschichte
| place office; actor lena lena x=330; actor schulz schulz x=1200 face=l
Zurück im Büro holt Frau Schulz den Jahresabschluss der Holzform GmbH aus dem Schrank. | prop f1 folder x=760 y=640 label="Bilanz"; ~prop f2 folder x=860 y=640 color=#2e9d5b label="GuV"; ~prop f3 folder x=960 y=640 color=#f08a24 label="Anhang"
Die Bilanz zeigt, was die Firma besitzt und wem sie etwas schuldet. | hl f1; say schulz "Vermögen und Schulden"
Die Gewinn- und Verlustrechnung zeigt, ob im Jahr Gewinn oder Verlust entstanden ist. Und der Anhang erklärt die Zahlen. | hl f2; ~hl f3
Mit dem Ordner gehen nun drei Leute zufrieden nach Hause: die Bank, das Finanzamt und die Gesellschafter. | mood lena happy; say lena "Jeder braucht den Abschluss!"

## example | Beispiel mit echten Zahlen
| place bank; actor weber weber x=330; actor lena lena x=1250 face=l; prop doc doc x=800 y=700 label="Jahresabschluss"
Die Holzform GmbH hat einen Jahresüberschuss von 120.000 €. | table "Wer?|braucht den Abschluss für …" at=TR w=560 id=tw
Die Bank prüft daran, ob Lena den Kredit zurückzahlen kann: Information für Gläubiger. | row+ "Bank (Gläubiger)|Information: Ist der Kredit sicher?" id=tw; pose weber think
Das Finanzamt berechnet daraus die Steuern: Grundlage der Besteuerung. | row+ "Finanzamt|Grundlage der Besteuerung" id=tw
Und die Gesellschafter sehen, wie viel Gewinn sie sich verteilen können: Grundlage der Gewinnverteilung. | row+ "Gesellschafter (Eigentümer)|Information + Gewinnverteilung" id=tw; mood lena happy

## steps | Schritt für Schritt
| place board; pose teacher point; list "So prüfst du die Bestandteile" at=L w=1150
Schritt eins: Welche Rechtsform hat das Unternehmen? | list+ "Rechtsform bestimmen" style=num
Schritt zwei: Bilanz und GuV braucht jeder. Das steht in Paragraf 242. | list+ "Immer: Bilanz + GuV (§ 242 HGB)" style=num
Schritt drei: Ist es eine Kapitalgesellschaft, kommt der Anhang dazu. Das steht in Paragraf 264. | list+ "AG/GmbH: + Anhang (§ 264 HGB)" style=num
Schritt vier: Den Lagebericht nennst du nicht als Bestandteil, er ergänzt den Abschluss nur. | list+ "Lagebericht: ergänzt, ist kein Bestandteil" style=warn

## booking | Buchungssätze und Konten
| place board; tk t1 8010 at=L w=520; tk t2 8020 at=R w=520
Bilanz und GuV entstehen aus den Abschlusskonten. | pose teacher think
Bestandskonten gehen ins Schlussbilanzkonto #8010: Aktivkonten im Soll, zum Beispiel #8010 an #2800, Passivkonten im Haben, zum Beispiel #4400 an #8010. | post t1 S "2800 Bank" ""; post t1 H "4400 Verb." ""; book 8010 an 2800 at=BL w=560 id=b1 title="Aktivkonto"; ~book 4400 an 8010 at=BR w=560 id=b2 title="Passivkonto"
Aufwands- und Ertragskonten gehen ins GuV-Konto #8020: #8020 an Aufwandskonto, Ertragskonto an #8020. | post t2 S "Aufwand" ""; post t2 H "Ertrag" ""; book 8020 an 6000 at=BL w=560 id=b1 title="Aufwandskonto"; ~book 5000 an 8020 at=BR w=560 id=b2 title="Ertragskonto"
Ist im GuV-Konto das Haben größer als das Soll, hat das Unternehmen Gewinn gemacht. | hl t2
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: den Lagebericht als Bestandteil nennen. Er ist eine Ergänzung, kein Bestandteil. | note "Bestandteil: Bilanz, GuV, (Anhang) · NICHT: Lagebericht" at=L w=1150 id=n1 color=red
Fehler zwei: den Anhang bei einem Einzelunternehmen verlangen. Den Anhang brauchen nur Kapitalgesellschaften. | note "Anhang nur bei AG und GmbH" at=BL w=1150 id=n2 color=yellow
Achtung, Widerspruch in deinem Skript auf Seite 2: Dort heißt es, der Anhang werde auch Lagebericht genannt. Fachlich sind Anhang und Lagebericht verschieden. Frag im Zweifel deinen Lehrer. | note "⚡ Skript S. 2: „Anhang … auch Lagebericht genannt“ – fachlich: Anhang ≠ Lagebericht" at=BL w=1150 id=n2 color=blue

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Jahresabschluss für jeden Kaufmann: Bilanz und Gewinn- und Verlustrechnung. | list+ "Jeder Kaufmann: Bilanz + GuV (§ 242)"
Kapitalgesellschaften zusätzlich: der Anhang. | list+ "AG/GmbH: + Anhang (§ 264)"
Der Lagebericht ist kein Bestandteil. | list+ "Lagebericht: kein Bestandteil" style=warn
Aufgaben: Information für Eigentümer und Gläubiger, Grundlage der Gewinnverteilung und Grundlage der Besteuerung. | list+ "Aufgaben: Information · Gewinnverteilung · Besteuerung"
?? q3
`,
    q: {
      q1: Q('Woraus besteht der Jahresabschluss einer GmbH?', ['Bilanz, GuV und Anhang', 'Bilanz und GuV', 'Bilanz, GuV, Anhang und Lagebericht', 'nur die Bilanz'], 0,
        'Eine GmbH ist eine Kapitalgesellschaft: Bilanz, Gewinn- und Verlustrechnung und Anhang. Der Lagebericht ergänzt, ist aber kein Bestandteil.',
        ['', 'Bilanz + GuV reicht beim Einzelunternehmen – Kapitalgesellschaften brauchen zusätzlich den Anhang.', 'Der Lagebericht ist kein Bestandteil des Jahresabschlusses.', 'Die Bilanz allein ist nie der ganze Jahresabschluss.'],
        { twin: Q('Woraus besteht der Jahresabschluss eines Einzelunternehmens?', ['Bilanz und GuV', 'Bilanz, GuV und Anhang', 'Bilanz und Lagebericht', 'GuV und Anhang'], 0, 'Für jeden Kaufmann gilt § 242 HGB: Bilanz + Gewinn- und Verlustrechnung. Der Anhang kommt nur bei Kapitalgesellschaften dazu.') }),
      q2: Q('Mit welcher Buchung wird ein Aufwandskonto abgeschlossen?', ['8020 GuV an Aufwandskonto', 'Aufwandskonto an 8020 GuV', '8010 SBK an Aufwandskonto', 'Aufwandskonto an 8010 SBK'], 0,
        'Aufwandskonten haben ihren Saldo im Haben. Er geht ins Soll des G-u-V-Kontos: #8020 an Aufwandskonto.',
        ['', 'So schließt du ein Ertragskonto ab (Ertragskonto an 8020).', 'Erfolgskonten gehen ins GuV-Konto, nicht ins Schlussbilanzkonto.', 'Erfolgskonten gehen ins GuV-Konto, nicht ins Schlussbilanzkonto.'],
        { twin: Q('Mit welcher Buchung wird das Konto 2800 Bank abgeschlossen?', ['8010 SBK an 2800', '2800 an 8010 SBK', '8020 GuV an 2800', '2800 an 8020 GuV'], 0, 'Bank ist ein Aktivkonto (Bestandskonto): Der Endbestand geht ins Soll des Schlussbilanzkontos, also 8010 an 2800.') }),
      q3: Q('Prüfung 2025 (Aufgabe 8.1): Die SaarKeramik GmbH ist eine mittelgroße Kapitalgesellschaft. Welche zwei Angaben sind Bestandteile ihres Jahresabschlusses?', ['Bilanz und Anhang', 'Lagebericht und Bilanz', 'Prüfungsbericht und GuV', 'Inventar und Bilanz'], 0,
        'Bestandteile sind Bilanz, Gewinn- und Verlustrechnung und, bei Kapitalgesellschaften, der Anhang. Lagebericht, Prüfungsbericht und Inventar gehören nicht dazu.',
        ['', 'Der Lagebericht ist kein Bestandteil.', 'Der Prüfungsbericht kommt vom Abschlussprüfer – er ist kein Bestandteil.', 'Das Inventar ist das Bestandsverzeichnis der Inventur, kein Teil des Jahresabschlusses.'],
        { kind: 'exam', say: 'Prüfung 2025, Aufgabe 8.1: Die SaarKeramik GmbH ist eine mittelgroße Kapitalgesellschaft. Welche zwei Angaben sind Bestandteile ihres Jahresabschlusses?',
          twin: Q('Welche Aufgabe hat der Jahresabschluss NICHT?', ['Werbung für neue Kunden', 'Information für Eigentümer und Gläubiger', 'Grundlage der Gewinnverteilung', 'Grundlage der Besteuerung'], 0, 'Die drei Aufgaben sind Information, Grundlage der Gewinnverteilung und Grundlage der Besteuerung.') })
    },
    cq: [
      Q('Welcher Paragraf verlangt von JEDEM Kaufmann Bilanz und GuV?', ['§ 242 HGB', '§ 264 HGB', '§ 253 HGB', '§ 255 HGB'], 0, '§ 242 HGB gilt für alle Kaufleute. § 264 ergänzt den Anhang für Kapitalgesellschaften.', ['', '§ 264 ist die Zusatzregel für Kapitalgesellschaften.', '§ 253 regelt die Bewertung.', '§ 255 definiert Anschaffungs- und Herstellungskosten.']),
      Q('Wofür nutzt das Finanzamt den Jahresabschluss?', ['als Grundlage der Besteuerung', 'zur Gewinnverteilung an die Gesellschafter', 'als Werbung', 'für die Inventur'], 0, 'Aus dem Gewinn werden die Steuern berechnet – Grundlage der Besteuerung.'),
      Q('Warum will eine Bank den Jahresabschluss sehen?', ['Sie ist Gläubigerin und will wissen, ob ihr Kredit sicher ist.', 'Sie verteilt den Gewinn.', 'Sie berechnet die Steuern.', 'Sie stellt den Abschluss auf.'], 0, 'Der Jahresabschluss informiert Eigentümer und Gläubiger – die Bank ist Gläubigerin.'),
      Q('Was ist der Lagebericht?', ['eine Ergänzung zum Jahresabschluss, aber kein Bestandteil', 'ein Bestandteil des Jahresabschlusses', 'ein anderes Wort für Anhang', 'das Inventar'], 0, 'Fachlich: Der Lagebericht ergänzt den Abschluss, ist aber kein Bestandteil. (Dein Skript S. 2 widerspricht sich hier – frag im Zweifel deinen Lehrer.)')
    ],
    sum: ['Jeder Kaufmann: Bilanz + Gewinn- und Verlustrechnung (§ 242 HGB).', 'Kapitalgesellschaften (AG, GmbH) zusätzlich: Anhang (§ 264 HGB).', 'Der Lagebericht ergänzt den Abschluss, ist aber kein Bestandteil.', 'Aufgaben: Information (Eigentümer, Gläubiger), Grundlage der Gewinnverteilung, Grundlage der Besteuerung.', 'Abschlusskonten: Bestandskonten → 8010 SBK, Erfolgskonten → 8020 GuV.']
  });

  K.add('k5-513', '5.1.3', 'Größenklassen, Prüfung und Offenlegung', {
    g: '5.1', topic: 'lg5-ja', steps: [2], tasks: [], place: 'factory', covers: ['513-groesse'],
    s: `
## hook | Einstieg
| place factory; actor lena lena x=380; actor tom tom x=1180 face=l
Die Holzform GmbH wächst: mehr Aufträge, neue Maschinen, neue Leute. | pose lena cheer; mood lena happy
Doch mit der Größe ändern sich die Pflichten. Muss jetzt ein Wirtschaftsprüfer kommen? Und wer darf die Zahlen sehen? | think lena "Wer muss alles prüfen?"; mood tom surprised

## intro | Worum geht es?
| place board
Heute geht es um die Größenklassen der Kapitalgesellschaften und was daraus folgt: Prüfung und Offenlegung. | title "5.1.3" "Größenklassen, Prüfung und Offenlegung" "Publizität"
Die Größe entscheidet, wie streng die Regeln sind. | clear; term "Größenklasse" "klein, mittelgroß oder groß (laut IKR-Blatt auch Kleinst-)" at=L w=1150; ~term "Offenlegung" "Jahresabschluss elektronisch veröffentlichen"

## explain | Einfach erklärt
| place board; pose teacher point
Es gibt drei Merkmale: Bilanzsumme, Umsatzerlöse und die Zahl der Arbeitnehmer. | list "Die drei Merkmale" "Bilanzsumme" "Umsatzerlöse" "Arbeitnehmer (im Jahresdurchschnitt)" at=L w=560 id=l1
Ein Unternehmen gehört zu einer Klasse, wenn es zwei von drei Grenzen einhält, und zwar an zwei Stichtagen hintereinander. | note "Regel: 2 von 3 Merkmalen · an 2 aufeinanderfolgenden Stichtagen" at=R w=560 id=n1 color=yellow
Kleine Kapitalgesellschaften müssen nicht geprüft werden. Offengelegt wird elektronisch, bis zum 31. Dezember des Folgejahres. | note "Kleine KapG: keine Prüfungspflicht · Offenlegung bis 31.12. des Folgejahres" at=BL w=1150 id=n2 color=green
Ob das eingehalten wird, überwacht das Bundesamt für Justiz. | ~hl n2
?? q1

## story | Die Geschichte
| place office; actor schulz schulz x=1200 face=l; actor lena lena x=330
Frau Schulz prüft die Holzform GmbH an zwei Stichtagen hintereinander. | prop c1 calendar x=700 y=600 s=0.7 month=DEZ day=31; ~prop c2 calendar x=880 y=600 s=0.7 month=DEZ day=31
Sie schaut auf drei Dinge: Wie groß ist die Bilanzsumme? Wie hoch sind die Umsatzerlöse? Wie viele Leute arbeiten hier? | table "Merkmal|Holzform" "Bilanzsumme|5 Mio. €" "Umsatzerlöse|14 Mio. €" "Arbeitnehmer|40" at=TR w=520 id=th
Dann vergleicht sie mit den Grenzen. Und hier wird es spannend: In deinen Unterlagen stehen verschiedene Grenzwerte. | mood schulz surprised; say schulz "Drei Tabellen?!"
Herr Hansen zeigt dir gleich alle drei. Welche gilt, sagt dir dein Lehrer. | say lena "Ich frage nach!"

## example | Beispiel mit echten Zahlen
| place board
Hier sind die Grenzen für „klein“ aus deinen drei Quellen. | table "Quelle|Bilanzsumme|Umsatz|Arbeitnehmer" "Skript S. 2 (alter Stand)|< 4,84 Mio. €|< 9,68 Mio. €|< 50" "IKR-Blatt 2025|≤ 6 Mio. €|≤ 12 Mio. €|≤ 50" "HGB seit 2024 (Ergänzung)|≤ 7,5 Mio. €|≤ 15 Mio. €|≤ 50" at=T w=1150 id=tg
Holzform hat 5 Millionen Euro Bilanzsumme, 14 Millionen Euro Umsatz und 40 Arbeitnehmer. | note "Holzform: 5 Mio. € · 14 Mio. € · 40 Arbeitnehmer" at=BL w=1150 id=n1 color=blue
Nach dem IKR-Blatt: Bilanzsumme ja, Umsatz nein, Arbeitnehmer ja. Zwei von drei, also klein. | hlrow tg 2; note "IKR-Blatt: 5 ≤ 6 ✓ · 14 ≤ 12 ✗ · 40 ≤ 50 ✓ → 2 von 3 → klein" at=BL w=1150 id=n1 color=green
Nach dem Skript wäre nur ein Merkmal erfüllt, also nicht klein, sondern mittelgroß. Die Quelle entscheidet über das Ergebnis! | note "Skript: 5 < 4,84 ✗ · 14 < 9,68 ✗ · 40 < 50 ✓ → nur 1 von 3 → mittelgroß" at=BL w=1150 id=n1 color=red

## steps | Schritt für Schritt
| place board; pose teacher point; list "So bestimmst du die Größenklasse" at=L w=1150
Schritt eins: Für jedes Merkmal prüfen, ob die Grenze eingehalten ist. | list+ "Bilanzsumme, Umsatz, Arbeitnehmer mit der Grenze vergleichen" style=num
Schritt zwei: Zählen. Sind mindestens zwei von drei eingehalten? | list+ "Mindestens 2 von 3 eingehalten?" style=num
Schritt drei: Gilt das an zwei Stichtagen hintereinander? Erst dann gehört das Unternehmen in diese Klasse. | list+ "An 2 aufeinanderfolgenden Stichtagen?" style=num
Schritt vier: Pflichten ableiten: Prüfung ja oder nein, und Offenlegung bis 31. Dezember des Folgejahres. | list+ "Pflichten: Prüfung? Offenlegung bis 31.12. Folgejahr" style=num

## booking | Buchungssätze und Konten
| place board; tk t1 8010 at=L w=520; tk t2 5000 at=R w=520
Auch hier wird nichts gebucht. Aber die Merkmale kommen direkt aus deinen Konten. | pose teacher think
Die Bilanzsumme ist die Summe einer Seite des Schlussbilanzkontos #8010. | post t1 S "Summe Aktiva" "Bilanzsumme"; hl t1
Die Umsatzerlöse findest du auf dem Konto #5000 Umsatzerlöse für eigene Erzeugnisse. | post t2 H "Verkäufe" "Umsatz"; hl t2
Und die Arbeitnehmer zählt die Personalabteilung, nicht die Buchhaltung. | note "Arbeitnehmer: Jahresdurchschnitt" at=BL w=1150 color=yellow
?? q2

## mistakes | Typische Fehler
| place board
Fehler eins: alle drei Merkmale verlangen. Zwei von drei reichen. | note "✗ 3 von 3 nötig  →  ✓ 2 von 3 reichen" at=L w=1150 id=n1 color=red
Fehler zwei: nur einen Stichtag ansehen. Es müssen zwei aufeinanderfolgende sein. | note "✓ an 2 aufeinanderfolgenden Stichtagen" at=BL w=1150 id=n2 color=red
Fehler drei: Grenzwerte aus verschiedenen Tabellen mischen. Nimm immer eine Quelle, am besten die, die dein Lehrer vorgibt. | note "Eine Tabelle – nicht mischen!" at=BL w=1150 id=n2 color=blue

## summary | Die Regeln
| place board; list "Das musst du können" at=L w=1150
Drei Merkmale: Bilanzsumme, Umsatzerlöse, Arbeitnehmer. | list+ "Merkmale: Bilanzsumme · Umsatzerlöse · Arbeitnehmer"
Zwei von drei Merkmalen an zwei aufeinanderfolgenden Stichtagen entscheiden. | list+ "2 von 3 · an 2 aufeinanderfolgenden Stichtagen"
Kleine Kapitalgesellschaften müssen nicht geprüft werden. Offenlegung bis 31. Dezember des Folgejahres, überwacht vom Bundesamt für Justiz. | list+ "Klein: keine Prüfungspflicht · Offenlegung bis 31.12. Folgejahr · Bundesamt für Justiz"
Die Grenzwerte sind in deinen Unterlagen verschieden. Frag deinen Lehrer, welche in der GLN gelten. | list+ "⚡ Grenzwerte: Skript ≠ IKR-Blatt ≠ HGB 2024 – Lehrer fragen" style=warn
?? q3
`,
    q: {
      q1: Q('Wann gehört ein Unternehmen zu einer Größenklasse?', ['wenn es 2 von 3 Merkmalen an 2 aufeinanderfolgenden Stichtagen erfüllt', 'wenn es alle 3 Merkmale an einem Stichtag erfüllt', 'wenn es 1 Merkmal erfüllt', 'wenn die Bilanzsumme passt'], 0,
        'Entscheidend sind zwei von drei Merkmalen, und zwar an zwei aufeinanderfolgenden Stichtagen.',
        ['', 'Drei von drei sind nicht nötig – und ein Stichtag reicht nicht.', 'Ein Merkmal reicht nicht, es müssen zwei sein.', 'Die Bilanzsumme ist nur eines von drei Merkmalen.'],
        { twin: Q('Bis wann muss der Jahresabschluss offengelegt werden (Geschäftsjahr = Kalenderjahr)?', ['bis 31.12. des Folgejahres', 'bis 31.3. des Folgejahres', 'sofort am 31.12.', 'gar nicht'], 0, 'Offenlegung elektronisch bis zum 31.12. des Folgejahres – das Bundesamt für Justiz überwacht das.') }),
      q2: Q('Nach dem IKR-Blatt 2025 gilt „klein“ bis 6 Mio. € Bilanzsumme, 12 Mio. € Umsatz, 50 Arbeitnehmer. Ein Unternehmen hat 7 Mio. €, 10 Mio. € und 45 Arbeitnehmer (an 2 Stichtagen). Klein?', ['ja – 2 von 3 Merkmalen erfüllt', 'nein – die Bilanzsumme ist zu hoch', 'nein – alle drei müssen passen', 'nur wenn der Lehrer zustimmt'], 0,
        'Bilanzsumme 7 Millionen über 6: nicht erfüllt. Umsatz 10 Millionen unter 12: erfüllt. 45 Arbeitnehmer unter 50: erfüllt. Zwei von drei, also klein.',
        ['', 'Ein Merkmal darf überschritten sein – zwei von drei reichen.', 'Es müssen nur zwei von drei passen.', 'Die Regel ist eindeutig: 2 von 3.'],
        { calc: ['Bilanzsumme 7 Mio. € ≤ 6 Mio. €? ✗', 'Umsatz 10 Mio. € ≤ 12 Mio. €? ✓', 'Arbeitnehmer 45 ≤ 50? ✓', '2 von 3 erfüllt → klein'],
          twin: Q('Gleiche Grenzen (6 / 12 / 50). Unternehmen: 5 Mio. €, 13 Mio. €, 60 Arbeitnehmer. Klein?', ['nein – nur 1 von 3 erfüllt', 'ja – die Bilanzsumme passt', 'ja – 2 von 3', 'das kann man nicht sagen'], 0, 'Nur die Bilanzsumme (5 ≤ 6) passt. Umsatz 13 > 12 und 60 > 50 Arbeitnehmer: nur 1 von 3 → nicht klein.', [], { calc: ['5 ≤ 6 ✓ · 13 ≤ 12 ✗ · 60 ≤ 50 ✗ → 1 von 3'] }) }),
      q3: Q('Prüfungsfrage: Welche Kapitalgesellschaften müssen ihren Jahresabschluss NICHT prüfen lassen?', ['kleine', 'mittelgroße', 'große', 'alle müssen prüfen lassen'], 0,
        'Kleine Kapitalgesellschaften sind nicht prüfungspflichtig. Offenlegen müssen aber alle, bis zum 31. Dezember des Folgejahres.',
        ['', 'Mittelgroße Kapitalgesellschaften müssen prüfen lassen.', 'Große Kapitalgesellschaften müssen prüfen lassen.', 'Kleine sind von der Prüfungspflicht befreit.'],
        { kind: 'exam', twin: Q('Wer überwacht die Offenlegung der Jahresabschlüsse?', ['das Bundesamt für Justiz', 'das Finanzamt', 'die Hauptversammlung', 'die Hausbank'], 0, 'Laut deinem Skript überwacht das Bundesamt für Justiz die Offenlegung.') })
    },
    cq: [
      Q('Welches ist KEIN Merkmal der Größenklassen?', ['Eigenkapitalquote', 'Bilanzsumme', 'Umsatzerlöse', 'Zahl der Arbeitnehmer'], 0, 'Die drei Merkmale sind Bilanzsumme, Umsatzerlöse und Arbeitnehmer.'),
      Q('Welche Grenze für Arbeitnehmer ist in allen drei deiner Quellen gleich (klein / mittelgroß)?', ['50 / 250', '10 / 50', '100 / 500', '25 / 250'], 0, 'Skript, IKR-Blatt und HGB 2024 nennen alle 50 (klein) und 250 (mittelgroß) Arbeitnehmer.'),
      Q('Was folgt daraus, wenn eine GmbH „klein“ ist?', ['keine Prüfungspflicht, aber Offenlegung', 'keine Offenlegung', 'kein Jahresabschluss', 'doppelte Prüfung'], 0, 'Klein = nicht prüfungspflichtig. Offengelegt wird trotzdem (bis 31.12. des Folgejahres).'),
      Q('Warum gibt es in deinen Unterlagen verschiedene Grenzwerte?', ['Die Werte wurden mehrfach gesetzlich angehoben – die Quellen haben verschiedene Stände.', 'Ein Druckfehler im HGB', 'Jedes Bundesland hat eigene Werte', 'Die Werte gelten nur für Banken'], 0, 'Skript (alter Stand), IKR-Blatt (2015–2023) und HGB seit 2024 sind verschiedene Stände. Welche gelten, sagt dein Lehrer.')
    ],
    practice: { id: 'k5p-513', title: 'Größenklasse bestimmen', source: 'Aufgabe wie in der Prüfung (Werte des IKR-Blatts 2025)', level: 2,
      text: 'Grenzen „klein“ laut IKR-Blatt 2025: Bilanzsumme ≤ 6 Mio. €, Umsatzerlöse ≤ 12 Mio. €, Arbeitnehmer ≤ 50. Die Nordlicht GmbH hat an den letzten beiden Stichtagen: Bilanzsumme 5,5 Mio. €, Umsatzerlöse 12,8 Mio. €, 48 Arbeitnehmer.',
      parts: [num('Wie viele der drei Merkmale hält die Nordlicht GmbH ein?', 2, { unit: '' }), ch('Größenklasse', ['klein', 'mittelgroß', 'groß'], 0, { why: '2 von 3 an zwei aufeinanderfolgenden Stichtagen → klein.' }), ch('Muss der Jahresabschluss geprüft werden?', ['nein', 'ja'], 0, { why: 'Kleine Kapitalgesellschaften sind nicht prüfungspflichtig.' })],
      hints: ['5,5 ≤ 6 ✓ · 12,8 ≤ 12 ✗ · 48 ≤ 50 ✓'], explain: 'Bilanzsumme und Arbeitnehmer sind eingehalten (2 von 3) → klein → keine Prüfungspflicht, Offenlegung bis 31.12. des Folgejahres.' },
    sum: ['Merkmale: Bilanzsumme, Umsatzerlöse, Arbeitnehmer.', 'Größenklasse: 2 von 3 Merkmalen an 2 aufeinanderfolgenden Stichtagen.', 'Kleine Kapitalgesellschaften: keine Prüfungspflicht.', 'Offenlegung elektronisch bis 31.12. des Folgejahres, überwacht vom Bundesamt für Justiz.', '⚡ Die Grenzwerte sind in Skript, IKR-Blatt und HGB 2024 verschieden – frag deinen Lehrer, welche in der GLN gelten.']
  });

})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
