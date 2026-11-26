/* RW GLN Coach – Originalaufgaben aus deinen Unterlagen (mit geprüften Lösungen).
 * „rekonstruiert“ = Der Aufgabentext lag nicht vor; er wurde aus den Werten deines Lösungsblatts bzw. der
 * Lehrer-Lösung formuliert. Werte, die unsicher lesbar waren, sind weggelassen oder markiert. */
(function (RW) {
  'use strict';
  const U = RW.U, P = RW.Gen.parts, bk = P.bk, num = P.num, ch = P.ch, tx = P.tx;
  const list = [];
  function add(t) { t.orig = true; t.level = t.level || 2; list.push(t); }

  /* ---------- 5.2.1 Aufgabenblatt „Abgleich der Soll- und Istbestände“ (Texte original) ---------- */
  const AB = 'Aufgabenblatt Soll-/Istbestände (LG 5, S. 5–6)';
  add({ id: 'o-ab1', topic: 'lg5-sollist', level: 3, title: 'Aufgabenblatt Nr. 1', source: AB,
    text: 'Hilfsstoffeinkauf auf Ziel (4.500,00 €) wurde auf dem Konto Aufwendungen für Betriebsstoffe gebucht. Falsche Buchung → Rückbuchung (Stornobuchung) und Neubuchung → Korrekturbuchung.',
    parts: [bk('Rückbuchung (Storno)', [['S', '4400', 4500], ['H', '6030', 4500]]), bk('Neubuchung', [['S', '6020', 4500], ['H', '4400', 4500]]), bk('Korrekturbuchung', [['S', '6020', 4500], ['H', '6030', 4500]], { net: true })],
    hints: ['Wie lautete die falsche Buchung? 6030 an 4400.', 'Storno = falsche Buchung umgedreht.', 'Korrekturbuchung: richtiges Konto an falsches Konto.'],
    explain: 'Storno: 4400 an 6030; Neubuchung: 6020 an 4400; in einem Satz (Korrektur): 6020 an 6030 4.500,00 €. Auf deinem Blatt fehlte die Korrekturbuchung.' });
  add({ id: 'o-ab2', topic: 'lg5-sollist', level: 1, title: 'Aufgabenblatt Nr. 2', source: AB, text: 'Nicht gebuchte Privatentnahme von 2.100,00 € (aus der Kasse).',
    parts: [bk('Nachbuchung', [['S', '3001', 2100], ['H', '2880', 2100]], { alts: [[['S', '3001', 2100], ['H', '2800', 2100]]] })], hints: ['Privatentnahmen mindern das Eigenkapital.', '3001 Privatkonto im Soll.'], explain: '3001 an 2880 2.100,00 €. Achtung: Privatkonto ist 3001 (nicht 7001).' });
  add({ id: 'o-ab3', topic: 'lg5-sollist', level: 2, title: 'Aufgabenblatt Nr. 3', source: AB, text: 'Inventurdifferenzen von − 1.000,00 € bzw. + 400,00 € beim Kassenkonto. Hinweis: Nachweis durch Belege nicht möglich.',
    parts: [bk('− 1.000,00 €', [['S', '6940', 1000], ['H', '2880', 1000]]), bk('+ 400,00 €', [['S', '2880', 400], ['H', '5430', 400]])], hints: ['Fehlbetrag = sonstiger Aufwand, Überschuss = sonstiger Ertrag.', '6940 bzw. 5430.'], explain: '6940 an 2880 1.000 (nicht 6540!) und 2880 an 5430 400.' });
  add({ id: 'o-ab4', topic: 'lg5-sollist', level: 1, title: 'Aufgabenblatt Nr. 4', source: AB, text: 'Sollbestand Hilfsstoffe 4.000,00 €, Niederstwertprinzip 3.800,00 €.',
    parts: [bk('Nachbuchung', [['S', '6020', 200], ['H', '2020', 200]])], hints: ['Bestand muss auf 3.800 sinken.', 'Aufwand an Bestandskonto.'], explain: '6020 an 2020 200,00 €.' });
  add({ id: 'o-ab5', topic: 'lg5-sollist', level: 1, title: 'Aufgabenblatt Nr. 5', source: AB, text: 'Istbestand Betriebsstoffe 11.000,00 €, Inventurdifferenz 1.800,00 €. Hinweis: Nicht gebuchter Materialentnahmeschein.',
    parts: [bk('Nachbuchung', [['S', '6030', 1800], ['H', '2030', 1800]])], hints: ['Der Verbrauch wurde nicht erfasst.'], explain: '6030 an 2030 1.800,00 €.' });
  add({ id: 'o-ab6', topic: 'lg5-sollist', level: 1, title: 'Aufgabenblatt Nr. 6', source: AB, text: 'Nicht gebuchte Privatentnahme von 6.000,00 € (aus der Kasse).',
    parts: [bk('Nachbuchung', [['S', '3001', 6000], ['H', '2880', 6000]], { alts: [[['S', '3001', 6000], ['H', '2800', 6000]]] })], hints: ['3001 an …'], explain: '3001 an 2880 6.000,00 €.' });
  add({ id: 'o-ab7', topic: 'lg5-sollist', level: 2, title: 'Aufgabenblatt Nr. 7', source: AB, text: 'Inventurdifferenz bei der Kasse: + 800,00 € und − 2.000,00 €. (Nachweis durch Belege nicht möglich.)',
    parts: [bk('+ 800,00 €', [['S', '2880', 800], ['H', '5430', 800]]), bk('− 2.000,00 €', [['S', '6940', 2000], ['H', '2880', 2000]])], hints: ['Zwei getrennte Fälle – jeder mit vollem Betrag!', 'Nicht 2.000 − 800 rechnen.'],
    explain: '2880 an 5430 800 und 6940 an 2880 2.000. Auf deinem Blatt stand 1.200 – dabei wurden die 800 doppelt verrechnet.' });
  add({ id: 'o-ab8', topic: 'lg5-sollist', level: 1, title: 'Aufgabenblatt Nr. 8', source: AB, text: 'Istbestand Rohstoffe 15.000,00 €, Inventurdifferenz 3.700,00 €. Hinweis: Nicht gebuchter Materialentnahmeschein.',
    parts: [bk('Nachbuchung', [['S', '6000', 3700], ['H', '2000', 3700]])], hints: ['Verbrauch nachbuchen.'], explain: '6000 an 2000 3.700,00 €.' });
  add({ id: 'o-ab9', topic: 'lg5-sollist', level: 3, title: 'Aufgabenblatt Nr. 9', source: AB, text: 'Betriebsstoffeinkauf auf Ziel (2.900,00 €) wurde auf Aufwendungen für Rohstoffe gebucht.',
    parts: [bk('Rückbuchung (Storno)', [['S', '4400', 2900], ['H', '6000', 2900]]), bk('Neubuchung', [['S', '6030', 2900], ['H', '4400', 2900]]), bk('Korrekturbuchung', [['S', '6030', 2900], ['H', '6000', 2900]], { net: true })],
    hints: ['Falsch gebucht: 6000 an 4400.', 'Richtig wäre 6030 an 4400.'], explain: 'Storno 4400 an 6000; Neu 6030 an 4400; Korrektur 6030 an 6000 2.900,00 €.' });
  add({ id: 'o-ab10', topic: 'lg5-sollist', level: 1, title: 'Aufgabenblatt Nr. 10', source: AB, text: 'Sollbestand Rohstoffe 17.300,00 €, Niederstwertprinzip 16.400,00 €.',
    parts: [bk('Nachbuchung', [['S', '6000', 900], ['H', '2000', 900]])], hints: ['Rohstoffe! Welche Konten gehören dazu?'], explain: '6000 Aufwendungen für Rohstoffe an 2000 Rohstoffe 900,00 € (auf deinem Blatt standen die Namen „Hilfsstoffe“ – die Nummern stimmten).' });

  /* ---------- 5.2.1 Beispiele S. 3–4 (Texte original) ---------- */
  const BS = 'Skript LG 5, S. 3–4 (Beispiele)';
  add({ id: 'o-b1', topic: 'lg5-sollist', level: 2, title: 'Beispiel 1', source: BS, text: 'Inventurbetrag der Kasse: 1.700,00 €, Sollwert: 2.000,00 € (Hinweis: Nicht gebuchte Privatentnahme).', parts: [bk('Nachbuchung', [['S', '3001', 300], ['H', '2880', 300]])], hints: ['Differenz berechnen.', 'Privatentnahme → 3001.'], explain: '3001 an 2880 300,00 €.' });
  add({ id: 'o-b2', topic: 'lg5-sollist', level: 1, title: 'Beispiel 2', source: BS, text: 'Istbestand Rohstoffe lt. Inventur: 18.000,00 €, Inventurdifferenz: 7.000,00 € (Hinweis: nicht gebuchter Materialentnahmeschein).', parts: [bk('Nachbuchung', [['S', '6000', 7000], ['H', '2000', 7000]])], hints: ['Verbrauch nachbuchen.'], explain: '6000 an 2000 7.000,00 €.' });
  add({ id: 'o-b3', topic: 'lg5-sollist', level: 1, title: 'Beispiel 3', source: BS, text: 'Inventurdifferenzen beim Kassenkonto (Nachweis durch Belege nicht möglich): a) + 200,00 € b) − 500,00 €.', parts: [bk('a) + 200,00 €', [['S', '2880', 200], ['H', '5430', 200]]), bk('b) − 500,00 €', [['S', '6940', 500], ['H', '2880', 500]])], hints: ['Plus → Ertrag 5430, Minus → Aufwand 6940.'], explain: 'a) 2880 an 5430 200 · b) 6940 an 2880 500.' });
  add({ id: 'o-b4', topic: 'lg5-sollist', level: 3, title: 'Beispiel 4', source: BS, text: 'Rohstoffeinkauf auf Ziel (8.000,00 €) wurde irrtümlich auf dem Konto Aufwendungen für Hilfsstoffe gebucht.',
    parts: [bk('Falsche Buchung', [['S', '6020', 8000], ['H', '4400', 8000]]), bk('1. Möglichkeit: Rückbuchung', [['S', '4400', 8000], ['H', '6020', 8000]]), bk('1. Möglichkeit: Neubuchung', [['S', '6000', 8000], ['H', '4400', 8000]]), bk('2. Möglichkeit: Korrekturbuchung', [['S', '6000', 8000], ['H', '6020', 8000]], { net: true })],
    hints: ['Erst die falsche Buchung aufschreiben.', 'Storno = umgedreht.'], explain: 'Falsch: 6020 an 4400. Storno: 4400 an 6020. Neu: 6000 an 4400. Korrektur: 6000 an 6020.' });
  add({ id: 'o-b5', topic: 'lg5-sollist', level: 1, title: 'Beispiel 5', source: BS, text: 'Sollbestand Rohstoffe: 15.000,00 €, Bewertung nach strengem Niederstwertprinzip: 10.000,00 €.', parts: [bk('Nachbuchung', [['S', '6000', 5000], ['H', '2000', 5000]])], hints: ['Differenz = 5.000.'], explain: '6000 an 2000 5.000,00 €.' });

  /* ---------- 5.2.2 Zeitliche Abgrenzung (Lehrer-LÖ, Lückentext) ---------- */
  add({ id: 'o-za-lt', topic: 'lg5-abgr', level: 1, title: 'Lückentext zeitliche Abgrenzung', source: 'Lehrer-Lösung 5.2.2 (Beamer)',
    text: 'Fülle den Lückentext aus der Stunde (5.2.2 e) aus.',
    parts: [ch('Aufwendungen des alten Jahres, die erst im neuen Jahr zu Ausgaben führen, werden zum Jahresschluss auf dem Konto … erfasst.', ['4890 Sonstige Verbindlichkeiten', '2690 Sonstige Forderungen', '4900 PRAP', '3900 Sonstige Rückstellungen'], 0, { errType: 'konto' }),
      ch('Erträge des alten Jahres, die erst im neuen Jahr zu Einnahmen führen, werden auf dem Konto … erfasst.', ['2690 Sonstige Forderungen', '4890 Sonstige Verbindlichkeiten', '2900 ARAP', '5490 Periodenfremde Erträge'], 0, { errType: 'konto' }),
      ch('Sonstige Forderungen und Verbindlichkeiten entstehen immer dann, wenn im alten Geschäftsjahr noch kein … geflossen ist, jedoch ein Ertrag oder Aufwand entstanden ist.', ['Geld', 'Aufwand', 'Ertrag'], 0),
      ch('Am 31.12. liegt noch keine Rechnung vor. Darf die Vorsteuer schon im alten Jahr verrechnet werden?', ['Nein – Rechnung nein → Steuer nein', 'Ja, immer', 'Ja, wenn die Leistung erbracht ist, auch ohne Rechnung'], 0, { errType: 'ust' })],
    hints: ['Alt = Aufwand/Ertrag, Neu = Geld.'], explain: 'Lehrer-Lösung: 4890 / 2690 / Geld; „Rechnung da → Steuer ja // Rechnung nein → Steuer nein“.' });
  add({ id: 'o-za-bc', topic: 'lg5-abgr', level: 2, title: 'Zeitliche Abgrenzung – Erklären', source: 'Lehrer-Lösung 5.2.2 b) und c)',
    text: 'b) Erläutere, wie mit Aufwendungen oder Erträgen zu verfahren ist, die sowohl das alte als auch das neue Geschäftsjahr betreffen. c) Nenne drei Beispiele für umsatzsteuerpflichtige Geschäftsfälle (bei der Abgrenzung).',
    parts: [tx('b) Erläuterung', [['zuordnen', 'zuzuordnen', 'zuordnung'], ['anteilig', 'aufteilen', 'aufgeteilt', 'verteilt', 'verteilen'], ['beide', 'beiden', 'alte und', 'altes und']], 2, 'Aufwendungen und Erträge, die teils das alte und teils das neue Geschäftsjahr betreffen, sind den einzelnen Geschäftsjahren entsprechend zuzuordnen, indem der Gesamtbetrag anteilig auf die beiden Geschäftsjahre verteilt wird.'),
      tx('c) Drei Beispiele', [['provision', 'handelsvertreter'], ['strom', 'energie'], ['wartung', 'reparatur', 'instandhaltung'], ['werbung'], ['beratung', 'anwalt'], ['telefon', 'telekommunikation']], 3, 'Provision eines Handelsvertreters, Stromabrechnung, Kosten für einen Wartungsvertrag.')],
    hints: ['Stichwort: anteilig.', 'Denk an Rechnungen mit Mehrwertsteuer: Provision, Strom, Wartung …'], explain: 'Lehrer-Lösung: anteilige Verteilung auf beide Jahre; Beispiele: Provision, Strom, Wartungsvertrag.' });

  /* ---------- 5.2 Rückstellungen (FOS 2014) ---------- */
  add({ id: 'o-fos14-33', topic: 'lg5-rst', level: 3, exam: true, title: 'FOS 2014, Aufgabe 3.3 (rekonstruiert)', source: 'Abschlussprüfung FOS RW 2014 – Lehrer-Lösung; Text rekonstruiert',
    text: 'Für einen Rechtsstreit wurde im Vorjahr eine Rückstellung über 15.000,00 € gebildet. Jetzt geht die Rechnung des Rechtsanwalts ein: 20.000,00 € netto zuzüglich 19 % USt, zahlbar innerhalb von 30 Tagen (Kreditor 44003).',
    parts: [bk('Buchung bei Rechnungseingang', [['S', '3900', 15000], ['S', '6990', 5000], ['S', '2600', 3800], ['H', '44003', 23800]], { points: 2 })],
    hints: ['Rückstellung zu niedrig geschätzt → Fall 3.', 'Mehrbetrag 5.000 → 6990; Vorsteuer 3.800.'], explain: '3900 15.000 / 6990 5.000 / 2600 3.800 an 44003 23.800 (4400 wird auch akzeptiert).' });
  add({ id: 'o-fos14-34', topic: 'lg5-rst', level: 2, exam: true, title: 'FOS 2014, Aufgabe 3.4', source: 'Abschlussprüfung FOS RW 2014 (Original)',
    text: 'Geben Sie zwei weitere Beispiele für Rückstellungen nach § 249 Abs. 1 HGB an.',
    parts: [tx('Zwei Beispiele', [['steuernachzahlung', 'gewerbesteuer', 'steuer'], ['prozess'], ['garantie', 'gewaehrleistung'], ['pension'], ['instandhaltung'], ['drohende verluste', 'schwebend']], 2, 'Ungewisse Verbindlichkeiten wie z. B. zu erwartende Steuernachzahlungen für Gewerbesteuer, Prozesskosten, Garantieverpflichtungen, drohende Verluste aus schwebenden Geschäften (2 genügen).', { points: 2 })],
    hints: ['Merke-Kasten S. 12.'], explain: 'Lehrer-Lösung: z. B. Steuernachzahlungen (Gewerbesteuer), Prozesskosten, Garantieverpflichtungen, drohende Verluste aus schwebenden Geschäften – 2 genügen.' });

  /* ---------- 5.2.2 PRAP (FOS 2015) ---------- */
  add({ id: 'o-fos15-32', topic: 'lg5-rap', level: 3, exam: true, title: 'FOS 2015, Aufgabe 3.2', source: 'Abschlussprüfung FOS RW 2015 (Original)',
    text: 'Geben Sie den zugrunde liegenden Geschäftsfall zu folgendem Buchungssatz vom 01.12.2014 an: <b>2800 4.500,00 an 5401 1.500,00 / 4900 3.000,00</b>.',
    parts: [ch('Geschäftsfall', ['Die Miete für von uns vermietete Geschäftsräume für die Monate Dezember bis Februar in Höhe von 4.500,00 € wird uns bereits am 1. Dezember überwiesen.', 'Wir überweisen die Miete für Dezember bis Februar (4.500,00 €) im Voraus.', 'Ein Mieter zahlt die Miete für Oktober bis Dezember (4.500,00 €) nachträglich.', 'Wir erhalten 4.500,00 € Zinsen, davon 3.000,00 € für das alte Jahr.'], 0, { errType: 'geschaeftsfall', points: 2.5 })],
    hints: ['Bank nimmt zu → wir erhalten Geld.', '5401 Mieterträge (1 Monat), 4900 PRAP (2 Monate im neuen Jahr).'], explain: 'Lehrer-Lösung: z. B. Die Miete für von uns vermietete Geschäftsräume für die Monate Dezember bis Februar in Höhe von 4.500,00 € wird uns bereits am 1. Dezember überwiesen.' });

  /* ---------- 5.3.3 Anlagevermögen (Nr. 337, 339, S. 18) ---------- */
  add({ id: 'o-337', topic: 'lg5-av', level: 2, exam: true, title: 'Nr. 337 – Aktienpaket', source: 'Zusatzmaterial 5.3.3, Lehrer-Lösung',
    text: 'Der Kaufpreis eines Aktienpakets betrug 150.000,00 €. a) Ende des 1. Geschäftsjahres beträgt der Kurswert 120.000,00 €. b) Ende des 2. Geschäftsjahres 140.000,00 €. c) Ende des 3. Geschäftsjahres 200.000,00 €. Geben Sie jeweils den Wertansatz an.',
    parts: [num('a) Wertansatz', 120000), num('b) Wertansatz', 140000), ch('b) Wie nennt man den Vorgang in b)?', ['Wertaufholung (Zuschreibung)', 'Außerplanmäßige Abschreibung', 'Realisierter Gewinn'], 0, { errType: 'begriff' }), num('c) Wertansatz', 150000),
      ch('c) Begründung', ['NWP: von AK (150.000) und Kurs (200.000) der niedrigere – AK sind die Obergrenze', 'Höchstwertprinzip', 'Stichtagsprinzip: Kurs am Stichtag'], 0, { errType: 'prinzip' })],
    hints: ['Das NWP besagt, dass von zwei möglichen Werten der niedrigere anzusetzen ist.'], explain: 'Lehrer-Lösung: a) 120.000 · b) 140.000 (Wertaufholung) · c) 150.000 – jeweils: Das NWP besagt, dass von zwei möglichen Werten der niedrigere anzusetzen ist.' });
  add({ id: 'o-339', topic: 'lg5-av', level: 3, exam: true, title: 'Nr. 339 – EDV-Anlage', source: 'Zusatzmaterial 5.3.3, Lehrer-Lösung',
    text: 'Kaufpreis der EDV-Anlage: 200.000,00 €, Nutzungsdauer 5 Jahre, lineare Abschreibung. Am Ende des 3. Geschäftsjahres beträgt der Wert nur noch 20.000,00 €, weil die Firma ein verbessertes Nachfolgemodell auf den Markt gebracht hat (technischer Fortschritt).',
    parts: [num('Abschreibung pro Jahr', 40000), bk('Buchung Ende 1. Jahr', [['S', '6520', 40000], ['H', '0860', 40000]]), num('Wertansatz Ende 1. Jahr', 160000), num('Wertansatz Ende 2. Jahr', 120000), num('Außerplanmäßige Abschreibung im 3. Jahr', 60000),
      bk('Buchung Ende 3. Jahr (planmäßig + außerplanmäßig)', [['S', '6520', 40000], ['S', '6550', 60000], ['H', '0860', 100000]])],
    hints: ['200.000 ÷ 5 = 40.000 pro Jahr.', 'Nach 3 Jahren planmäßig: 80.000 Buchwert; Ziel 20.000.'], explain: 'Lehrer-Lösung: 6520 40.000 / 6550 60.000 an 0860 100.000 (auch als zwei Sätze möglich).' });
  add({ id: 'o-s18-lager', topic: 'lg5-av', level: 1, title: 'S. 18 – Lagergebäude', source: 'Skript LG 5, S. 18 (Beispiel)',
    text: 'Ein Unternehmen kauft ein neues Lagergebäude für 300.000 € (AK). Ein schwerer Wasserschaden beschädigt das Fundament dauerhaft; der Marktwert liegt nur noch bei 200.000 €. Später wird der Schaden behoben und der Marktwert steigt auf 350.000 €.',
    parts: [num('Ansatz nach dem Wasserschaden', 200000), num('Ansatz nach Behebung des Schadens', 300000), ch('Welche Form des NWP gilt?', ['Gemildertes NWP (Anlagevermögen, dauerhafte Wertminderung)', 'Strenges NWP', 'Höchstwertprinzip'], 0, { errType: 'prinzip' })],
    hints: ['Dauerhafte Wertminderung → abschreiben.', 'Zuschreibung höchstens bis zu den AK.'], explain: 'Dauerhaft → 200.000. Später Zuschreibung, aber maximal auf 300.000 (AK), auch wenn der Marktwert 350.000 beträgt.' });
  add({ id: 'o-s18-oel', topic: 'lg5-uv', level: 1, title: 'S. 18 – Heizöl', source: 'Skript LG 5, S. 18 (Beispiel)',
    text: 'Eine Firma lagert Heizöl (Vorräte), gekauft für 0,55 € pro Liter. Im Laufe des Jahres fällt der Marktwert auf 0,52 € pro Liter. Ein Jahr später ist der Preis auf 0,60 € pro Liter gestiegen.',
    parts: [num('Wertansatz je Liter im 1. Jahr', 0.52, { unit: '€/l' }), num('Wertansatz je Liter im 2. Jahr', 0.55, { unit: '€/l' }), ch('Prinzip', ['Strenges NWP (UV) mit Zuschreibung bis zu den AK', 'Gemildertes NWP', 'Tageswertprinzip'], 0, { errType: 'prinzip' })],
    hints: ['Umlaufvermögen → immer der niedrigere Wert.'], explain: '1. Jahr 0,52 €/l (strenges NWP). 2. Jahr Zuschreibung auf 0,55 €/l (AK), nicht 0,60 €/l.' });

  /* ---------- 5.3.4 Durchschnittsbewertung ---------- */
  function g(v, dec) { return { given: v, dec: dec }; }
  function a(v, tol) { return tol ? { answer: v, tol: tol } : { answer: v }; }
  add({ id: 'o-s19', topic: 'lg5-uv', level: 2, title: 'S. 19 – Einfache Durchschnittsbewertung', source: 'Skript LG 5, S. 19',
    text: 'Einfache Durchschnittsbewertung nach § 240 Abs. 4 HGB. Inventurbestand 31.12.: 5.000 Stück, Tageswert am 31.12.: 2,30 € pro Stück.',
    parts: [{ type: 'grid', label: 'Werte', cols: ['Menge', 'AK je Einheit', 'Wert'], rows: [
      { label: '01.01. Anfangsbestand', cells: [g(1500, 0), g(2.00), a(3000)] }, { label: '05.02. Zugang', cells: [g(4500, 0), g(1.80), a(8100)] }, { label: '27.04. Zugang', cells: [g(2000, 0), g(2.10), a(4200)] },
      { label: '08.06. Zugang', cells: [g(3000, 0), g(2.35), a(7050)] }, { label: '15.10. Zugang', cells: [g(2000, 0), g(2.15), a(4300)] }, { label: 'Summe', cells: [{ answer: 13000, dec: 0 }, g(''), a(26650)] }] },
      num('Durchschnittliche Anschaffungskosten', 2.05), num('Bilanzansatz', 10250), ch('Begründung', ['Strenges NWP: Ø-AK 2,05 € < Tageswert 2,30 €', 'Tageswert ist maßgeblich', 'Gemildertes NWP'], 0, { errType: 'prinzip' })],
    hints: ['Summe Werte ÷ Summe Menge.', 'Niedrigerer Wert aus 2,05 und 2,30.'], explain: '26.650 ÷ 13.000 = 2,05 €. Bilanzansatz 5.000 × 2,05 = 10.250 € (strenges NWP).' });
  function permRows(seq) {
    return seq.map(function (s) {
      if (s[0] === 'AB') return { label: '01.01. Anfangsbestand', cells: [g(s[1], 0), g(s[2]), a(s[3])] };
      if (s[0] === '+') return { label: '+ ' + s[4] + ' Zugang', cells: [g(s[1], 0), g(s[2]), a(s[3])] };
      if (s[0] === '-') return { label: '− ' + s[4] + ' Abgang', cells: [g(s[1], 0), a(s[2], s[5]), a(s[3], s[6])] };
      return { label: '= Bestand' + (s[4] ? ' ' + s[4] : ''), cells: [{ answer: s[1], dec: 0 }, a(s[2], s[5]), a(s[3], s[6])] };
    });
  }
  add({ id: 'o-s20', topic: 'lg5-uv', level: 3, title: 'S. 20 – Permanente Durchschnittsbewertung', source: 'Skript LG 5, S. 20',
    text: 'Permanente Durchschnittsbewertung: Fülle die Tabelle aus (Abgänge zum aktuellen Durchschnittswert).',
    parts: [{ type: 'grid', label: 'Tabelle', cols: ['Menge', 'Einheitswert', 'Wert'], rows: permRows([
      ['AB', 1500, 2.00, 3000], ['+', 4500, 1.80, 8100, '05.02.'], ['=', 6000, 1.85, 11100], ['-', 3000, 1.85, 5550, '07.02.'], ['=', 3000, 1.85, 5550], ['+', 2000, 2.10, 4200, '27.04.'], ['=', 5000, 1.95, 9750],
      ['-', 4000, 1.95, 7800, '08.05.'], ['=', 1000, 1.95, 1950], ['+', 3000, 2.35, 7050, '08.06.'], ['=', 4000, 2.25, 9000], ['-', 1000, 2.25, 2250, '13.07.'], ['=', 3000, 2.25, 6750], ['+', 2000, 2.15, 4300, '15.10.'], ['=', 5000, 2.21, 11050, '31.12.']]) }],
    hints: ['Nach jedem Zugang: neuer Ø = Wert ÷ Menge.', 'Abgang = Menge × aktueller Ø.'], explain: 'Endbestand 31.12.: 5.000 Stück zu 2,21 € = 11.050,00 €.' });
  add({ id: 'o-345', topic: 'lg5-uv', level: 3, title: 'Nr. 345 – Permanente Durchschnittsbewertung', source: 'Aufgabenblatt Nr. 345 (Werte original)',
    text: 'Permanente Durchschnittsbewertung. Hinweis: Der Durchschnitt ab dem 10.08. ist nicht glatt (51,0227… €). Gerechnet wird mit dem gerundeten Ø (51,02 €) oder exakt – beide Rechenwege werden akzeptiert. ❓ Frag deinen Lehrer, welche Rundung er erwartet.',
    parts: [{ type: 'grid', label: 'Tabelle', cols: ['Menge', 'Einheitswert', 'Wert'], rows: permRows([
      ['AB', 2000, 45.00, 90000], ['-', 1000, 45.00, 45000, '20.01.'], ['=', 1000, 45.00, 45000], ['+', 3000, 50.00, 150000, '10.02.'], ['=', 4000, 48.75, 195000], ['-', 500, 48.75, 24375, '15.07.'], ['=', 3500, 48.75, 170625],
      ['+', 2000, 55.00, 110000, '10.08.'], ['=', 5500, 51.02, 280625, '', 0.011, 0.011], ['-', 3500, 51.02, 178575, '10.09.', 0.011, 10], ['=', 2000, 51.02, 102050, '', 0.011, 10], ['+', 1500, 58.00, 87000, '10.10.'],
      ['=', 3500, 54.01, 189050, '', 0.011, 10], ['-', 1000, 54.01, 54016.5, '15.12.', 0.011, 10], ['=', 2500, 54.01, 135033.75, '31.12.', 0.011, 3]]) }],
    hints: ['Wie S. 20.', 'Endbestand 2.500 Stück.'], explain: 'Endbestand 2.500 Stück, ca. 135.032,47 € (exakt) bzw. 135.035,00 € (mit gerundetem Ø). Ø am Ende ≈ 54,01 €.' });
  add({ id: 'o-fos15-perm', topic: 'lg5-uv', level: 3, exam: true, title: 'FOS 2015 – Permanente Durchschnittswertermittlung', source: 'Abschlussprüfung FOS RW 2015 – Lehrer-Lösung (Werte original)',
    text: 'Ermitteln Sie den Wert des Endbestands mit der permanenten Durchschnittswertermittlung (Anfangsbestand 800 Stück zu 4,20 €).',
    parts: [{ type: 'grid', label: 'Durchschnittswertermittlung', cols: ['Menge', 'AK je Einheit in €', 'Wert in €'], points: 4, rows: permRows([
      ['AB', 800, 4.20, 3360], ['-', 200, 4.20, 840, ''], ['=', 600, 4.20, 2520], ['+', 400, 4.00, 1600, ''], ['=', 1000, 4.12, 4120], ['-', 400, 4.12, 1648, ''], ['=', 600, 4.12, 2472],
      ['+', 600, 4.08, 2448, ''], ['=', 1200, 4.10, 4920], ['-', 200, 4.10, 820, ''], ['=', 1000, 4.10, 4100, 'Ende']]) }],
    hints: ['Nach Zugang: (2.520 + 1.600) ÷ 1.000.'], explain: 'Endbestand 1.000 Stück × 4,10 € = 4.100,00 €.' });

  /* ---------- 5.3.5 Forderungen (S. 21–22, Nr. 349–352) ---------- */
  add({ id: 'o-s21', topic: 'lg5-ford', level: 2, title: 'S. 21–22 – Forderungen (Beispiel)', source: 'Skript LG 5, S. 21–22 + Lehrer-Lösung',
    text: 'Wir verkaufen hergestellte Erzeugnisse im Wert von 10.000,00 € netto auf Ziel. Wir erfahren, dass über das Vermögen des Kunden der Antrag auf Eröffnung eines Insolvenzverfahrens gestellt wurde. <b>Variante 1:</b> a) Vor Aufstellung der Bilanz erfahren wir, dass das Insolvenzverfahren mangels Masse gar nicht erst eröffnet wurde. b) Im Folgejahr erhalten wir für die abgeschriebene Forderung eine Zahlung i. H. v. 5.950,00 € brutto per Banküberweisung. <b>Variante 2:</b> Das Insolvenzverfahren kommt zum Abschluss, die Erstattungsquote beträgt 40 % (Banküberweisung).',
    parts: [bk('Verkauf', [['S', '2400', 11900], ['H', '5000', 10000], ['H', '4800', 1900]]), bk('Umbuchung', [['S', '2470', 11900], ['H', '2400', 11900]]), bk('Variante 1 a)', [['S', '6951', 10000], ['S', '4800', 1900], ['H', '2470', 11900]]),
      bk('Variante 1 b)', [['S', '2800', 5950], ['H', '5455', 5000], ['H', '4800', 950]]), bk('Variante 2', [['S', '2800', 4760], ['S', '6951', 6000], ['S', '4800', 1140], ['H', '2470', 11900]])],
    hints: ['Umbuchung brutto, Abschreibung netto.', 'Quote = 40 % von 11.900 brutto.'], explain: 'Lehrer-Lösung: 2470 an 2400 11.900 · 6951 10.000 / 4800 1.900 an 2470 · 2800 5.950 an 5455 5.000 / 4800 950 · 2800 4.760 / 6951 6.000 / 4800 1.140 an 2470 11.900.' });
  add({ id: 'o-349', topic: 'lg5-ford', level: 2, title: 'Nr. 349 (rekonstruiert)', source: 'Lösungsblatt Nr. 349; Text rekonstruiert',
    text: 'Eine Forderung über 5.950,00 € (brutto, 19 % USt) wird zweifelhaft und später endgültig uneinbringlich.',
    parts: [bk('1 a) Umbuchung', [['S', '2470', 5950], ['H', '2400', 5950]]), bk('1 b) Abschreibung', [['S', '6951', 5000], ['S', '4800', 950], ['H', '2470', 5950]]),
      ch('2. Warum wird umgebucht?', ['Aus Gründen der Bilanzklarheit werden zweifelhafte Forderungen von den einwandfreien abgesondert', 'Weil die USt sofort berichtigt werden muss', 'Weil die Forderung erlischt'], 0), ch('3. Warum wird 4800 im Soll gebucht?', ['Bei Ausfall der Forderung wird die darin enthaltene USt vom Finanzamt erstattet', 'Weil wir Vorsteuer zahlen', 'Das ist ein Fehler'], 0, { errType: 'ust' })],
    hints: ['Netto = 5.950 ÷ 1,19.'], explain: '2470 an 2400 5.950 · 6951 5.000 / 4800 950 an 2470 5.950.' });
  add({ id: 'o-350', topic: 'lg5-ford', level: 2, title: 'Nr. 350 (rekonstruiert)', source: 'Lösungsblatt Nr. 350; Text rekonstruiert',
    text: 'Eine Forderung über 1.190,00 € (brutto) wird zweifelhaft. Später erhalten wir 50 % per Bank; der Rest ist uneinbringlich.',
    parts: [bk('1 a) Umbuchung', [['S', '2470', 1190], ['H', '2400', 1190]]), bk('1 b) Zahlungseingang und Abschreibung', [['S', '2800', 595], ['S', '6951', 500], ['S', '4800', 95], ['H', '2470', 1190]])],
    hints: ['Ausfall brutto 595 → netto 500, USt 95.'], explain: '2800 595 an 2470 595 und 6951 500 / 4800 95 an 2470 595 (oder in einem Satz).' });
  add({ id: 'o-352', topic: 'lg5-ford', level: 3, title: 'Nr. 352 (rekonstruiert)', source: 'Lösungsblatt Nr. 352; Text rekonstruiert',
    text: 'Auf eine bereits abgeschriebene Forderung erhalten wir nachträglich 1.785,00 € per Bank.',
    parts: [bk('1. Nachträgliche Zahlung', [['S', '2800', 1785], ['H', '5455', 1500], ['H', '4800', 285]]), ch('2. Begründung für 4800', ['Die Umsatzsteuerschuld lebt wieder auf, da ein vereinnahmtes Entgelt vorliegt', 'Vorsteuererstattung', 'Bilanzklarheit'], 0, { errType: 'ust' })],
    hints: ['5455 Erträge aus abgeschriebenen Forderungen.'], explain: '2800 1.785 an 5455 1.500 / 4800 285.' });

  /* ---------- 5.4 Fremdwährung (Nr. 359–378, FOS 2014/2015) ---------- */
  function fw(id, title, amt, cur, k0, acct, cases, note, lvl) {
    const v0 = U.r2(amt / k0);
    const parts = [num('Zugang: Wert in €', v0, { formula: true }), bk('Zugang: Buchung', [['S', acct, v0], ['H', '4400', v0]])];
    const expl = ['Zugang: ' + U.num(amt, 0) + ' ' + cur + ' ÷ ' + U.num(k0, 4) + ' = ' + U.eur(v0) + '.'];
    cases.forEach(function (c) {
      const v1 = U.r2(amt / c.k), d = U.r2(v0 - v1);
      parts.push(num(c.label + ' Bilanzansatz (Kurs ' + U.num(c.k, 4) + ')', v1));
      if (Math.abs(d) < 0.005) { parts.push(bk(c.label + ' Buchung', [])); expl.push(c.label + ' ' + U.eur(v1) + ' – keine Veränderung, keine Buchung.'); return; }
      parts.push(num(c.label + ' Differenz (Betrag)', Math.abs(d), { abs: true }));
      parts.push(ch(c.label + ' nicht realisierter …', ['Gewinn', 'Verlust'], d > 0 ? 0 : 1, { errType: 'vorzeichen' }));
      parts.push(ch(c.label + ' Imparitätsprinzip wird …', ['gewahrt', 'durchbrochen'], d > 0 ? 1 : 0, { errType: 'prinzip' }));
      parts.push(bk(c.label + ' Buchung', d > 0 ? [['S', '4400', d], ['H', '5430', d]] : [['S', '6940', -d], ['H', '4400', -d]]));
      expl.push(c.label + ' ' + U.eur(v1) + ' → ' + (d > 0 ? 'Gewinn ' + U.eur(d) + ' (4400 an 5430, durchbrochen)' : 'Verlust ' + U.eur(-d) + ' (6940 an 4400, gewahrt)') + '.');
    });
    add({ id: id, topic: 'lg5-fw', level: lvl || 2, title: title, source: 'Aufgabenblatt ' + title + ' (Werte aus deinem Lösungsblatt)',
      text: 'Kauf auf Ziel (Restlaufzeit ≤ 1 Jahr): ' + U.num(amt, 0) + ' ' + cur + ', DKMK beim Zugang ' + U.num(k0, 4) + ' ' + cur + '/€. Bewerte zum Jahresabschluss bei den angegebenen Kursen.' + (note ? ' ' + note : ''),
      parts: parts, hints: ['Euro = Fremdwährung ÷ Kurs.', 'Restlaufzeit ≤ 1 Jahr → immer Wert am Abschlussstichtag.', 'Gesunken → Gewinn (4400 an 5430); gestiegen → Verlust (6940 an 4400).'], explain: expl.join(' ') });
  }
  fw('o-359', 'Nr. 359', 15000, 'USD', 1.3580, '6010', [{ label: 'a)', k: 1.3580 }, { label: 'b)', k: 1.3450 }, { label: 'c)', k: 1.3760 }], '(Fall a) mit unverändertem Kurs 1,3580 so auf deinem Lösungsblatt.)');
  fw('o-360', 'Nr. 360', 25000, 'CHF', 1.6250, '6010', [{ label: 'a)', k: 1.7550 }, { label: 'b)', k: 1.5450 }]);
  fw('o-362', 'Nr. 362', 20000, 'USD', 1.3495, '6000', [{ label: 'b)', k: 1.3650 }], '⚠️ Teil a) ist weggelassen: Auf deinem Blatt steht Kurs 1,3485, gerechnet wurde aber mit 1,3425 – bitte im Buch prüfen.');
  fw('o-372', 'Nr. 372', 200000, 'USD', 1.3650, '6010', [{ label: 'a)', k: 1.3595 }, { label: 'b)', k: 1.3750 }], 'Hinweise: Wir haben gekauft (nicht verkauft); es handelt sich um Fremdbauteile.', 3);
  fw('o-378', 'Nr. 378', 20000, 'USD', 1.3550, '6000', [{ label: 'a)', k: 1.3725 }, { label: 'b)', k: 1.3495 }]);

  add({ id: 'o-fos14-4', topic: 'lg5-fw', level: 3, exam: true, title: 'FOS 2014, Aufgabe 4.2–4.4 (rekonstruiert)', source: 'Abschlussprüfung FOS RW 2014 – Lehrer-Lösung; Text rekonstruiert',
    text: 'Eine Rohstofflieferung aus dem Nicht-EU-Ausland wurde beim Zugang mit 6.875,00 € erfasst (Kreditor 44002, Zahlungsziel unter einem Jahr; Zoll und Einfuhrumsatzsteuer sind schon gebucht). Am 31.12.2013 ergibt sich zum Devisenkassamittelkurs ein Wert von 6.707,32 €.',
    parts: [bk('4.2 Buchung beim Zugang', [['S', '6000', 6875], ['H', '44002', 6875]]), num('4.3 Welcher Wert musste am 31.12.2013 angesetzt werden?', 6707.32, { points: 0.5 }),
      tx('4.3 Begründung', [['ein jahr', '1 jahr', 'restlaufzeit'], ['abschlussstichtag', 'stichtag', '31 12'], ['devisenkassamittelkurs', 'dkmk', 'kurs']], 2, 'Bei Restlaufzeiten bis zu einem Jahr ist die Fremdwährungsverbindlichkeit zum Devisenkassamittelkurs am Abschlussstichtag zu bewerten.', { points: 1 }),
      bk('Buchung am 31.12.2013', [['S', '4400', 167.68], ['H', '5430', 167.68]]),
      ch('4.4 Beurteilen Sie diese Bewertung (HGB, Schulden)', ['Das Imparitätsprinzip wurde durchbrochen. Nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden!', 'Das Imparitätsprinzip wurde gewahrt.', 'Das Höchstwertprinzip wurde eingehalten.'], 0, { errType: 'prinzip', points: 1.5 })],
    hints: ['Restlaufzeit ≤ 1 Jahr → Wert am Stichtag.', '6.875,00 − 6.707,32 = ?'], explain: 'Lehrer-Lösung: 6.707,32 € (0,5 P), Begründung (1,0 P): Bei Restlaufzeiten bis zu einem Jahr ist die FW-Verbindlichkeit zum DKMK am Abschlussstichtag zu bewerten. 4.4: Das Imparitätsprinzip wurde durchbrochen. Buchung 4400 an 5430 167,68 €.' });
  add({ id: 'o-fos15-422', topic: 'lg5-fw', level: 3, exam: true, title: 'FOS 2015, Aufgabe 4.2.2', source: 'Abschlussprüfung FOS RW 2015 (Original, Zugangswert aus der Lehrer-Lösung)',
    text: 'Eine Fremdwährungsverbindlichkeit über 683.550,00 CZK (Restlaufzeit ≤ 1 Jahr) wurde beim Zugang mit 24.723,75 € gebucht. In welcher Höhe ist die Fremdwährungsverbindlichkeit zum 31.12.2014 zu bewerten, wenn der Devisenkassamittelkurs zum Bilanzstichtag bei 27,8142 CZK/1 € liegt? Buchen Sie gegebenenfalls.',
    parts: [num('Bewertung zum 31.12.2014', 24575.58, { points: 2 }), num('Nicht realisierter Gewinn', 148.17), bk('Gegebenenfalls Buchung', [['S', '4400', 148.17], ['H', '5430', 148.17]], { points: 2 })],
    hints: ['683.550 ÷ 27,8142', 'Laufzeit ≤ 1 Jahr → Wert am Abschlussstichtag ansetzen.'], explain: 'Lehrer-Lösung: 683.550,00 CZK ÷ 27,8142 CZK/€ = 24.575,58 €. Bei Laufzeiten ≤ 1 Jahr muss der Wert am Abschlussstichtag angesetzt werden; nicht realisierter Gewinn 148,17 € (24.723,75 − 24.575,58) → 4400 an 5430.' });

  list.forEach(function (t) { t.gid = 'orig'; });
  const byId = {}; list.forEach(function (t) { byId[t.id] = t; });
  RW.Tasks = { list: list, byId: byId };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
