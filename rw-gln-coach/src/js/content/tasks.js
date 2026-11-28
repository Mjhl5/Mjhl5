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


  /* =====================================================================
   * Abschlussprüfungen FOS Saarland 2023, 2024, 2025 – nur die Teile zum Jahresabschluss (LG 5)
   * und zu Anschaffungskosten/Abschreibungen. Aufgabentexte original (gekürzt nur um Layout).
   * Amtliche Lösungen lagen NICHT vor → Lösungen selbst erstellt und nachgerechnet.
   * ===================================================================== */
  const SRC = function (y) { return 'Abschlussprüfung FOS Saarland ' + y + ' (Originaltext; Lösung selbst erstellt und nachgerechnet – keine amtliche Lösung)'; };
  function chw(label, opts, ans, why, wrong, opt) { const p = ch(label, opts, ans, Object.assign({ why: why }, opt || {})); p.wrongWhy = wrong || {}; return p; }
  function grid(label, cols, rows, opt) { return Object.assign({ type: 'grid', label: label, cols: cols, rows: rows }, opt || {}); }

  /* ---------- 2024 (PrintFix GmbH, kleine KapG) ---------- */
  add({ id: 'o-24-2', pr: 2024, topic: 'lg5-av', level: 3, exam: true, title: 'FOS 2024, Aufgabe 2.1–2.5 – Druckmaschine: Anschaffungskosten', source: SRC(2024),
    text: 'Die PrintFix GmbH kauft bei der Schwabel GmbH (Kreditor 44001, zugleich Debitor 24001) eine neue digitale Druckmaschine; die Montage führen Mitarbeiter der Schwabel GmbH aus.<br><b>Beleg 1 – Rechnung vom 15.06.2023:</b> Digitaldruckmaschine 95.399,00 € · Montage 1.500,00 € · USt 19 % 18.410,81 € · Rechnungsbetrag 115.309,81 € · zahlbar bis 29.06.2023 mit 2 % Skonto, innerhalb 30 Tage ohne Abzug.<br>Die PrintFix GmbH überweist den fälligen Rechnungsbetrag am 20.06.2023. Nach der Inbetriebnahme wird ein Mangel festgestellt; die Schwabel GmbH akzeptiert eine nachträgliche Preisminderung.<br><b>Beleg 2 – Gutschrift vom 25.08.2023:</b> 2.200,00 € zuzüglich 19 % USt 418,00 € = 2.618,00 €; der Betrag wird überwiesen.',
    parts: [bk('2.1 Eingangsrechnung vom 15.06.2023 (Beleg 1)', [['S', '0700', 96899], ['S', '2600', 18410.81], ['H', '4400', 115309.81]], { points: 3 }),
      bk('2.2 Überweisung des fälligen Rechnungsbetrags am 20.06.2023', [['S', '4400', 115309.81], ['H', '0700', 1937.98], ['H', '2600', 368.22], ['H', '2800', 113003.61]], { points: 4 }),
      bk('2.3 Gutschriftsanzeige vom 25.08.2023 (Beleg 2)', [['S', '2400', 2618], ['H', '0700', 2200], ['H', '2600', 418]], { points: 3 }),
      bk('2.4 Eingang der Gutschrift am 21.09.2023 per Banküberweisung', [['S', '2800', 2618], ['H', '2400', 2618]], { points: 2 }),
      num('2.5 Aktivierungspflichtige Anschaffungskosten der Druckmaschine', 92761.02, { points: 2, formula: true })],
    hints: ['Die Montage ist Anschaffungsnebenkosten – sie gehört mit auf 0700.', 'Am 20.06. ist die Skontofrist noch offen: 2 % Skonto. Netto-Skonto (2 % von 96.899) mindert die AK, die Vorsteuer wird um 2 % von 18.410,81 korrigiert.', 'Die Gutschrift kommt nach der Zahlung: Schwabel schuldet uns jetzt Geld → Debitor 24001.', 'AK = Preis + Montage − Skonto (netto) − Preisminderung (netto).'],
    explain: '2.1: 0700 96.899,00 / 2600 18.410,81 an 44001 115.309,81 (Montage = Anschaffungsnebenkosten). 2.2: Skonto 2.306,20 € brutto = 1.937,98 € netto (mindert die AK → 0700 im Haben) + 368,22 € Vorsteuerkorrektur; überwiesen 113.003,61 €. 2.3: Preisminderung mindert die AK; da schon bezahlt ist, entsteht eine Forderung an Schwabel: 24001 2.618,00 an 0700 2.200,00 / 2600 418,00. 2.4: 2800 an 24001 2.618,00. 2.5: 95.399,00 + 1.500,00 − 1.937,98 − 2.200,00 = 92.761,02 €. <b>Achtung:</b> Die handschriftlichen Einträge auf dem Blatt zu 2.1 und 2.2 sind falsch – dort fehlt die Montage (0700 95.399,00 → Soll ≠ Haben), und bei 2.2 wurden Bruttobeträge auf 0700 und 2600 gebucht.' });

  add({ id: 'o-24-26', pr: 2024, topic: 'g-afa', level: 2, exam: true, title: 'FOS 2024, Aufgabe 2.6–2.7 – Linear oder nach Leistung?', source: SRC(2024),
    text: 'Ein am 02.04.2023 erworbener Transporter hatte Anschaffungskosten in Höhe von 72.000,00 €. Die Nutzungsdauer gemäß AfA-Tabelle beträgt 9 Jahre. Die erwartete Gesamtkilometerleistung liegt bei 360.000 km. Im ersten Nutzungsjahr beträgt die Fahrleistung 20.000 km.',
    parts: [num('2.6.1 Lineare Abschreibung für das erste Nutzungsjahr', 6000, { points: 2, formula: true }),
      num('2.6.2 Leistungsabschreibung für das erste Nutzungsjahr', 4000, { points: 2, formula: true }),
      chw('2.6.3 Welche Abschreibungsart sollte ein nach maximalem Gewinn strebendes Unternehmen im ersten Jahr wählen?', ['Leistungsabschreibung – 4.000 € < 6.000 €: weniger Aufwand, also höherer Gewinn', 'Lineare Abschreibung – mehr Abschreibung bedeutet mehr Gewinn', 'Egal – beide Arten ergeben denselben Gewinn'], 0, 'Abschreibung ist Aufwand. Weniger Aufwand → höherer Gewinn.', { 1: 'Abschreibung ist Aufwand – mehr Abschreibung macht den Gewinn KLEINER.', 2: 'Im ersten Jahr unterscheiden sich die Beträge (6.000 € gegenüber 4.000 €), also auch der Gewinn.' }, { points: 2, errType: 'prinzip' }),
      bk('2.7 Buchung der gewählten Abschreibung am 31.12.2023', [['S', '6520', 4000], ['H', '0840', 4000]], { points: 2 })],
    hints: ['Linear: 72.000 ÷ 9 = 8.000 € pro Jahr – im ersten Jahr nur April bis Dezember (9 Monate).', 'Leistung: 72.000 ÷ 360.000 km = 0,20 € je km.', 'Weniger Abschreibung = weniger Aufwand = mehr Gewinn.'],
    explain: 'Linear: 72.000 ÷ 9 × 9/12 = 6.000 €. Leistung: 72.000 ÷ 360.000 = 0,20 €/km × 20.000 km = 4.000 €. Wer maximalen Gewinn will, wählt den geringeren Aufwand → Leistungsabschreibung. Buchung: 6520 an 0840 4.000 €.' });

  add({ id: 'o-24-31', pr: 2024, topic: 'lg5-rap', level: 2, exam: true, title: 'FOS 2024, Aufgabe 3.1 – Kfz-Steuer im Voraus (Screenshot)', source: SRC(2024),
    text: 'Screenshot der Buchhaltungssoftware der PrintFix GmbH: Datum 03.04.2023 · Buchungstext „Transporter 01.04.2023 bis 31.03.2024“ · Betrag (brutto) 408,00 € · Soll 7030 Kfz-Steuer · Haben 2800 Bank · Steuer: keine.',
    parts: [tx('3.1.1 Geben Sie den Geschäftsfall an', [['kfz steuer', 'kfzsteuer', 'kraftfahrzeugsteuer'], ['408'], ['bank', 'ueberw'], ['31 03 2024', '31 3 2024', 'voraus', 'zeitraum', '12 monate', 'bis maerz']], 3, 'Am 03.04.2023 wird die Kfz-Steuer für den Transporter für den Zeitraum 01.04.2023 bis 31.03.2024 in Höhe von 408,00 € per Bank überwiesen.', { points: 2 }),
      bk('3.1.2 Notwendiger Buchungssatz zum 31.12.2023', [['S', '2900', 102], ['H', '7030', 102]], { points: 2 })],
    hints: ['Gezahlt wurde für 12 Monate. Wie viele davon liegen im Jahr 2024?', 'Januar bis März 2024 = 3 Monate: 408 ÷ 12 × 3.', 'Geld schon bezahlt, Aufwand teilweise im neuen Jahr → aktive Rechnungsabgrenzung.'],
    explain: 'Vorauszahlung für 12 Monate. 3 Monate (Januar–März 2024) gehören ins neue Jahr: 408 ÷ 12 × 3 = 102 €. Aufwand kürzen, aktiv abgrenzen: 2900 an 7030 102,00 €.' });

  add({ id: 'o-24-32', pr: 2024, topic: 'lg5-abgr', level: 2, exam: true, title: 'FOS 2024, Aufgabe 3.2 – Kreditzinsen nachträglich', source: SRC(2024),
    text: 'Die Kreditzinsen in Höhe von insgesamt 600,00 € werden von uns vertragsgemäß nachträglich am 31. Januar 2023 für die Monate November, Dezember und Januar überwiesen.<br><small class="muted">Hinweis: So steht es im Original. Aus der Teilaufgabe „Buchungssatz zum 31.01.2024“ geht hervor, dass der 31. Januar 2024 gemeint ist.</small>',
    parts: [bk('Buchungssatz zum 31.12.2023', [['S', '7510', 400], ['H', '4890', 400]], { points: 2 }),
      bk('Buchungssatz zum 31.01.2024', [['S', '4890', 400], ['S', '7510', 200], ['H', '2800', 600]], { points: 3 })],
    hints: ['600 € für 3 Monate = 200 € pro Monat. November und Dezember gehören zu 2023.', 'Aufwand im alten Jahr, Zahlung erst im neuen → 4890.', 'Bei der Zahlung: 4890 auflösen; der Januar ist Aufwand 2024.'],
    explain: '31.12.2023: 7510 an 4890 400 € (Nov + Dez). 31.01.2024: 4890 400 € / 7510 200 € (Januar) an 2800 600 €.' });

  add({ id: 'o-24-33', pr: 2024, topic: 'lg5-rap', level: 2, exam: true, title: 'FOS 2024, Aufgabe 3.3 – Januarmiete im Voraus erhalten', source: SRC(2024),
    text: 'Für ein vermietetes Gebäude erhalten wir bereits am 30.12.2023 die Januarmiete in Höhe von 1.200,00 € per Banküberweisung.',
    parts: [bk('Buchungssatz zum 30.12.2023', [['S', '2800', 1200], ['H', '5401', 1200]], { points: 2 }),
      bk('Buchungssatz zum 31.12.2023', [['S', '5401', 1200], ['H', '4900', 1200]], { points: 2 })],
    hints: ['Am 30.12. wird zuerst die Zahlung gebucht (Mietertrag).', 'Am 31.12.: Der Ertrag gehört ins neue Jahr → Ertrag kürzen, passiv abgrenzen.'],
    explain: '30.12.: 2800 an 5401 1.200 €. 31.12.: 5401 an 4900 1.200 € (Geld vorher, Ertrag im neuen Jahr → PRAP). Wer am 30.12. gleich 2800 an 4900 bucht, braucht am 31.12. keine Buchung mehr – das ist fachlich gleichwertig; die Prüfung fragt aber beide Schritte einzeln ab.' });

  add({ id: 'o-24-34', pr: 2024, topic: 'lg5-rst', level: 3, exam: true, title: 'FOS 2024, Aufgabe 3.4 – Unwetterschaden: Rückstellung', source: SRC(2024),
    text: 'Durch ein Unwetter entstehen am 27.12.2023 Schäden am Firmengebäude. Das beauftragte Bauunternehmen Uwe Lattek GmbH (Kreditor 44003) erstellt am 28.12.2023 einen Kostenvoranschlag über 2.500,00 € netto. Die Reparatur wird am 10.01.2024 durchgeführt. Die Rechnung über 2.800,00 € netto bezahlt die PrintFix GmbH am 11.01.2024 per Banküberweisung.',
    parts: [bk('Buchungssatz zum 28.12.2023', [['S', '6160', 2500], ['H', '3900', 2500]], { points: 2 }),
      bk('Buchungssatz zum 11.01.2024', [['S', '3900', 2500], ['S', '6990', 300], ['S', '2600', 532], ['H', '2800', 3332]], { points: 4 })],
    hints: ['Der Schaden entstand 2023, die genaue Höhe ist noch ungewiss → Rückstellung (unterlassene Instandhaltung, nachgeholt in den ersten 3 Monaten).', 'Rückstellung mit dem Kostenvoranschlag (netto): Fremdinstandhaltung an Sonstige Rückstellungen.', 'Rechnung höher als die Rückstellung → 300 € periodenfremder Aufwand. Vorsteuer 19 % von 2.800 €.'],
    explain: '28.12.2023: 6160 an 3900 2.500 €. 11.01.2024: 3900 2.500 € / 6990 300 € / 2600 532 € an 2800 3.332 € (Rückstellung zu niedrig geschätzt → periodenfremder Aufwand).' });

  add({ id: 'o-24-4', pr: 2024, topic: 'lg5-fw', level: 3, exam: true, title: 'FOS 2024, Aufgabe 4 – Verbindlichkeit in Schweizer Franken', source: SRC(2024),
    text: 'Die PrintFix GmbH kauft am 10.12.2023 in der Schweiz bei der HelveticaColours AG (Kreditor 44002) eine Spezialdruckfarbe für 9.767,34 SFR. Bei Lieferung und Rechnungseingang am 15.12.2023 beträgt der Devisenkassamittelkurs 0,9866 SFR/€. Das Zahlungsziel beträgt 30 Tage. Am Bilanzstichtag beträgt der Devisenkassamittelkurs 0,9900 SFR/€. (Zölle werden vernachlässigt. Die Einfuhrumsatzsteuer ist bereits gebucht und bezahlt.)',
    parts: [bk('4.1 Buchungssatz bei Rechnungseingang am 15.12.2023', [['S', '6000', 9900], ['H', '4400', 9900]], { points: 2, alts: [[['S', '6020', 9900], ['H', '4400', 9900]]] }),
      num('4.2 Mit welchem Eurobetrag ist die Verbindlichkeit zu bilanzieren?', 9866, { points: 1, formula: true }),
      tx('4.2 Begründung', [['stichtag', 'abschlussstichtag', 'bilanzstichtag', '31 12'], ['ein jahr', '1 jahr', 'restlaufzeit', 'kurzfristig', '30 tage'], ['devisenkassamittelkurs', 'dkmk', 'kurs']], 2, 'Die Restlaufzeit beträgt höchstens ein Jahr (Zahlungsziel 30 Tage). Deshalb wird die Verbindlichkeit zum Devisenkassamittelkurs am Abschlussstichtag bewertet: 9.767,34 SFR ÷ 0,9900 SFR/€ = 9.866,00 €.', { points: 1 }),
      bk('4.3 Korrekturbuchung am Bilanzstichtag 31.12.2023', [['S', '4400', 34], ['H', '5430', 34]], { points: 2 }),
      chw('4.4 Gegen welchen Bewertungsgrundsatz wird hier verstoßen?', ['Imparitätsprinzip – ein nicht realisierter Gewinn wird ausgewiesen', 'Höchstwertprinzip – der höhere Wert wurde angesetzt', 'Niederstwertprinzip für Vermögen', 'Gegen keinen Grundsatz'], 0, 'Nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden. Bei Restlaufzeit ≤ 1 Jahr schreibt § 256a HGB den Stichtagskurs aber vor – das Imparitätsprinzip wird durchbrochen.', { 1: 'Nach dem Höchstwertprinzip bliebe der höhere Zugangswert (9.900 €). Angesetzt wird aber der niedrigere Stichtagswert.', 2: 'Es geht um eine Schuld, nicht um Vermögen.', 3: 'Doch: Es wird ein Gewinn gebucht, der noch nicht realisiert ist.' }, { points: 1, errType: 'prinzip' })],
    hints: ['Euro = SFR ÷ Kurs: 9.767,34 ÷ 0,9866.', 'Einfuhrumsatzsteuer ist schon gebucht → keine Vorsteuer in 4.1.', 'Am 31.12.: 9.767,34 ÷ 0,9900. Die Schuld ist gesunken → nicht realisierter Gewinn.', 'Restlaufzeit ≤ 1 Jahr → Stichtagswert, auch wenn er niedriger ist.'],
    explain: 'Zugang: 9.767,34 ÷ 0,9866 = 9.900,00 € → 6000 an 44002 9.900,00 € (Druckfarbe als Rohstoff; als Hilfsstoff 6020 wird ebenfalls akzeptiert). 31.12.: 9.767,34 ÷ 0,9900 = 9.866,00 €. Restlaufzeit ≤ 1 Jahr → Bewertung zum DKMK am Abschlussstichtag → 44002 an 5430 34,00 €. Verstoß gegen das Imparitätsprinzip (nicht realisierter Gewinn wird ausgewiesen).' });

  /* ---------- 2025 (SaarKeramik GmbH, mittelgroße KapG) ---------- */
  add({ id: 'o-25-2', pr: 2025, topic: 'lg5-av', level: 2, exam: true, title: 'FOS 2025, Aufgabe 2.1–2.2 – Grundstück: Anschaffungskosten', source: SRC(2025),
    text: 'Zum Bau eines neuen Hochregallagers kauft die SaarKeramik GmbH am 02.02.2024 in Saarbrücken ein unbebautes Grundstück im Wert von 2.700.000,00 €. Für das Grundstück fallen neben dem Kaufpreis Notar- und Grundbuchkosten sowie Grunderwerbsteuer und die jährliche Grundsteuer an. Der Kauf des Grundstücks ist bereits gebucht.<br><b>Beleg 1 – Notar, Kostenberechnung vom 19.02.2024:</b> Gebühr für Kaufvertrag 27.000,00 € + USt 19 % 5.130,00 € = 32.130,00 €.<br><b>Beleg 2 – Gerichtskasse, Kostenrechnung vom 06.03.2024:</b> Gebühr für Eigentumsumschreibung im Grundbuch 13.500,00 €.<br><b>Beleg 3 – Finanzamt, Bescheid vom 21.03.2024:</b> Grunderwerbsteuer 175.500,00 €.',
    parts: [bk('Eingangsrechnung am 19.02.2024 (Beleg 1)', [['S', '0500', 27000], ['S', '2600', 5130], ['H', '4400', 32130]], { points: 3 }),
      bk('Kostenrechnung der Gerichtskasse am 06.03.2024, sofort per Bank bezahlt (Beleg 2)', [['S', '0500', 13500], ['H', '2800', 13500]], { points: 2 }),
      bk('Bescheid vom Finanzamt am 21.03.2024, sofort per Bank bezahlt (Beleg 3)', [['S', '0500', 175500], ['H', '2800', 175500]], { points: 2 }),
      num('2.2 Aktivierungspflichtige Anschaffungskosten des Grundstücks', 2916000, { points: 2, formula: true })],
    hints: ['Notar, Grundbuch und Grunderwerbsteuer sind Anschaffungsnebenkosten → auf 0500 aktivieren (Kontenrahmen: „Aktivierungspflichtige Steuern“).', 'Die Vorsteuer des Notars gehört nicht zu den AK.', 'Die jährliche Grundsteuer ist laufender Aufwand (7020) – keine AK.'],
    explain: 'Notar: 0500 27.000 / 2600 5.130 an 4400 32.130. Grundbuch: 0500 an 2800 13.500. Grunderwerbsteuer: 0500 an 2800 175.500. AK = 2.700.000 + 27.000 + 13.500 + 175.500 = 2.916.000 € (ohne Vorsteuer, ohne Grundsteuer). <b>Achtung:</b> Auf dem Blatt steht handschriftlich „0400“ statt 4400 und bei der Gerichtskasse 2.700.000 € statt 13.500 €.' });

  add({ id: 'o-25-23', pr: 2025, topic: 'lg5-av', level: 3, exam: true, title: 'FOS 2025, Aufgabe 2.3 – Maschine mit Skonto (Kontoauszug)', source: SRC(2025),
    text: 'Die SaarKeramik GmbH hat am 11.03.2024 bei der Maschinenwerke ROBOT GmbH (Kreditor 44002) eine vollautomatische Verpackungsmaschine gekauft. Die Eingangsrechnung ist bereits gebucht.<br><b>Kontoauszug vom 20.03.:</b> Lastschrift Maschinenwerke ROBOT GmbH, Rech. Nr. 24-462 abzüglich 2 % Skonto – 104.374,90 €.',
    parts: [bk('Buchungssatz zum Kontoauszug', [['S', '4400', 106505], ['H', '0760', 1790], ['H', '2600', 340.10], ['H', '2800', 104374.90]], { points: 4, alts: [[['S', '4400', 106505], ['H', '0700', 1790], ['H', '2600', 340.10], ['H', '2800', 104374.90]]] })],
    hints: ['Die Lastschrift ist der Betrag NACH Skonto, also 98 % des Rechnungsbetrags.', 'Rechnungsbetrag = 104.374,90 ÷ 0,98 = 106.505,00 € → Skonto brutto 2.130,10 €.', 'Skonto netto = 2.130,10 ÷ 1,19 = 1.790,00 € (mindert die AK), Vorsteuerkorrektur 340,10 €.'],
    explain: '104.374,90 ÷ 0,98 = 106.505,00 € Rechnungsbetrag. Skonto 2.130,10 € brutto = 1.790,00 € netto + 340,10 € USt. Buchung: 44002 106.505,00 an 0760 1.790,00 / 2600 340,10 / 2800 104.374,90. Im Kontenrahmen gibt es 0760 Verpackungsanlagen und -maschinen; 0700 wird ebenfalls akzeptiert.' });

  add({ id: 'o-25-24', pr: 2025, topic: 'g-afa', level: 3, exam: true, title: 'FOS 2025, Aufgabe 2.4 – Anlagendatei und Verkauf eines Transporters', source: SRC(2025),
    text: 'Die SaarKeramik GmbH hat am 07.10.2021 einen Transporter gekauft (Anlagendatei: Konto 0840, Anschaffungskosten 40.500,00 €, lineare Abschreibung, Nutzungsdauer 9 Jahre). Das Fahrzeug wird am 23.02.2024 verkauft. Die entsprechende Ausgangsrechnung ist bereits gebucht. Mit dem Verkauf erzielt die SaarKeramik GmbH einen Erlös von brutto 34.510,00 €.',
    parts: [grid('2.4.1 Anlagendatei: fehlende Abschreibungsbeträge und Restbuchwerte', ['Betrag €', 'Restbuchwert €'], [
        { label: '07.10.2021 Anschaffung', cells: [g(40500), g(40500)] }, { label: '31.12.2021 zeitanteilige Abschreibung', cells: [a(1125), a(39375)] },
        { label: '31.12.2022 Abschreibung', cells: [a(4500), a(34875)] }, { label: '31.12.2023 Abschreibung', cells: [a(4500), a(30375)] },
        { label: '23.02.2024 zeitanteilige Abschreibung', cells: [a(750), a(29625)] }], { points: 3 }),
      bk('2.4.2 Buchung der zeitanteiligen Abschreibung am 23.02.2024', [['S', '6520', 750], ['H', '0840', 750]], { points: 2 }),
      bk('2.4.3 Ausbuchen des Restbuchwertes', [['S', '6979', 29625], ['H', '0840', 29625]], { points: 2 }),
      num('2.4.4 Erfolg aus dem Verkauf (Gewinn positiv, Verlust negativ)', -625, { points: 1, formula: true })],
    hints: ['40.500 ÷ 9 = 4.500 € pro Jahr = 375 € pro Monat.', '2021: Oktober bis Dezember = 3 Monate. 2024: Januar und Februar = 2 Monate.', 'Erfolg = Nettoerlös − Restbuchwert. Nettoerlös = 34.510 ÷ 1,19.'],
    explain: 'Abschreibung 375 €/Monat: 2021 1.125 € → 39.375 €; 2022 4.500 € → 34.875 €; 2023 4.500 € → 30.375 €; 2024 750 € → 29.625 €. Buchungen: 6520 an 0840 750 €; Restbuchwert ausbuchen: 6979 an 0840 29.625 €. Erfolg: 34.510 ÷ 1,19 = 29.000 € netto − 29.625 € = <b>Verlust 625 €</b>. (Auf dem Blatt steht bei 2.4.4 handschriftlich „29.625 − 750“ – das ist nicht der Erfolg.)' });

  add({ id: 'o-25-31', pr: 2025, topic: 'lg5-abgr', level: 2, exam: true, title: 'FOS 2025, Aufgabe 3.1 – Zinsen einer Geldanlage (Screenshot)', source: SRC(2025),
    text: 'Screenshot der SaarKeramik GmbH: Datum 31.12.2024 · Buchungstext „Geldanlage bis 31.05.25, Anteil 2024“ · Betrag 700,00 € · Soll 2690 Sonstige Forderungen · Haben 5710 Zinserträge · Steuer: keine.<br>Am 1. Juni 2025 werden die Zinsen für den gesamten Anlagezeitraum in Höhe von 4.200,00 € auf das Kontokorrentkonto überwiesen.',
    parts: [tx('3.1.1 Geben Sie den Geschäftsfall an', [['zins'], ['700'], ['2024', 'altes jahr', 'anteil'], ['2025', 'erst', 'spaeter', 'nachtraeglich', '31 05', 'juni']], 3, 'Wir haben Geld bis zum 31.05.2025 angelegt. Die Zinsen werden erst am Ende der Anlage (2025) gezahlt. Der Anteil für 2024 (700 €) ist Ertrag des alten Jahres und wird am 31.12.2024 als sonstige Forderung erfasst.', { points: 1 }),
      bk('3.1.2 Buchungssatz am 01.06.2025', [['S', '2800', 4200], ['H', '2690', 700], ['H', '5710', 3500]], { points: 3 })],
    hints: ['2690 im Soll, 5710 im Haben: Ertrag des alten Jahres, Geld kommt erst später.', 'Bei der Zahlung wird die Forderung (700 €) aufgelöst; der Rest ist Zinsertrag 2025.'],
    explain: '31.12.2024: Zinsertrag 2024 (700 €) als sonstige Forderung. 01.06.2025: 2800 4.200 an 2690 700 / 5710 3.500.' });

  add({ id: 'o-25-32', pr: 2025, topic: 'lg5-abgr', level: 2, exam: true, title: 'FOS 2025, Aufgabe 3.2 – Provisionsabrechnung für Dezember', source: SRC(2025),
    text: 'Der Handelsvertreter der SaarKeramik GmbH stellt am 31. Dezember seine Provisionsabrechnung für den Monat Dezember in Höhe von 5.800,00 € zuzüglich 19 % USt in Rechnung. Die Zahlung erfolgt am 6. Januar 2025.',
    parts: [bk('3.2.1 Buchungssatz am 31.12.2024', [['S', '6150', 5800], ['S', '2600', 1102], ['H', '4890', 6902]], { points: 3, alts: [[['S', '6150', 5800], ['S', '2600', 1102], ['H', '4400', 6902]]] }),
      bk('3.2.2 Zahlung per Banküberweisung am 06.01.2025', [['S', '4890', 6902], ['H', '2800', 6902]], { points: 2, alts: [[['S', '4400', 6902], ['H', '2800', 6902]]] })],
    hints: ['Aufwand im Dezember, Zahlung im Januar.', 'Rechnung liegt vor → Vorsteuer wird mitgebucht (Regel deines Lehrers: Rechnung da → Steuer ja).'],
    explain: '31.12.2024: 6150 5.800 / 2600 1.102 an 4890 6.902 (nach der Regel aus deinem Unterricht: Rechnung da → Steuer ja). 06.01.2025: 4890 an 2800 6.902. Weil die Rechnung schon vorliegt, ist auch 4400 statt 4890 vertretbar – beides wird akzeptiert.' });

  add({ id: 'o-25-33', pr: 2025, topic: 'lg5-rst', level: 2, exam: true, title: 'FOS 2025, Aufgabe 3.3 – Gewerbesteuer-Rückstellung', source: SRC(2025),
    text: 'Für das Jahr 2024 ist von einer Gewerbesteuerzahlung in Höhe von 14.500,00 € auszugehen. Die SaarKeramik GmbH erhält den Gewerbesteuerbescheid über 13.000,00 € am 15. April 2025 und zahlt sofort per Banküberweisung.',
    parts: [bk('3.3.1 Buchungssatz am 31.12.2024', [['S', '7700', 14500], ['H', '3800', 14500]], { points: 2 }),
      bk('3.3.2 Buchungssatz am 15.04.2025', [['S', '3800', 14500], ['H', '2800', 13000], ['H', '5490', 1500]], { points: 3 })],
    hints: ['Steuer für 2024, Höhe noch nicht sicher → Steuerrückstellung (3800).', 'Bescheid niedriger als die Rückstellung → Differenz ist periodenfremder Ertrag.'],
    explain: '31.12.2024: 7700 an 3800 14.500. 15.04.2025: 3800 14.500 an 2800 13.000 / 5490 1.500.' });

  add({ id: 'o-25-4', pr: 2025, topic: 'lg5-ford', level: 3, exam: true, title: 'FOS 2025, Aufgabe 4 – Forderung an die Manz OHG', source: SRC(2025),
    text: 'Eine Forderung an die Maschinenbau Manz OHG (Debitor 24001) steht seit einiger Zeit offen. Sie besteht seit dem 22.03.2024 und beträgt 6.545,00 € brutto. Die SaarKeramik GmbH rechnet am 09.11.2024 nicht mehr mit dem Eingang dieser Forderung. Am 20.11.2024 einigt sich die SaarKeramik GmbH mit der Manz OHG doch noch auf einen Nachlass in Höhe von 30,00 % der Forderung. Die restliche Zahlung geht am 10.12.2024 auf dem Konto der SaarKeramik GmbH ein.',
    parts: [bk('4.1 Buchungssatz am 09.11.2024', [['S', '2470', 6545], ['H', '2400', 6545]], { points: 2, alts: [[['S', '6951', 5500], ['S', '4800', 1045], ['H', '2400', 6545]]] }),
      bk('4.2 Buchungssatz am 10.12.2024', [['S', '2800', 4581.50], ['S', '6951', 1650], ['S', '4800', 313.50], ['H', '2470', 6545]], { points: 4, alts: [[['S', '2800', 4581.50], ['H', '5455', 3850], ['H', '4800', 731.50]]] })],
    hints: ['Die Forderung ist unsicher → zuerst auf 2470 umbuchen (brutto).', 'Nachlass 30 % von 6.545 = 1.963,50 € brutto = 1.650 € netto + 313,50 € USt. Zahlung 70 % = 4.581,50 €.', 'Schema wie die Insolvenzquote im Skript (S. 22).'],
    explain: 'Lösung nach dem Schema deines Skripts: 09.11.: Umbuchung 2470 an 24001 6.545 (2 Punkte = eine Zeile). 10.12.: 2800 4.581,50 / 6951 1.650,00 / 4800 313,50 an 2470 6.545,00. <b>Mehrdeutig formuliert:</b> „rechnet nicht mehr mit dem Eingang“ kann man auch als „uneinbringlich“ lesen. Dann: 09.11. 6951 5.500 / 4800 1.045 an 24001; 10.12. 2800 4.581,50 an 5455 3.850 / 4800 731,50. Beide Wege werden akzeptiert – frag deinen Lehrer, welcher gemeint ist. Die Punktzahlen (2 und 4) sprechen für den ersten Weg.' });

  add({ id: 'o-25-81', pr: 2025, topic: 'lg5-ja', level: 1, exam: true, title: 'FOS 2025, Aufgabe 8.1 – Bestandteile des Jahresabschlusses', source: SRC(2025),
    text: 'Um Erkenntnisse über die Vermögens-, Finanz- und Ertragslage des Unternehmens zu gewinnen, wertet die SaarKeramik GmbH (mittelgroße Kapitalgesellschaft) ihren Jahresabschluss im Rahmen der Bilanzanalyse aus. Nennen Sie zwei Bestandteile des Jahresabschlusses laut HGB.',
    parts: [tx('Zwei Bestandteile', [['bilanz'], ['guv', 'verlustrechnung', 'gewinn und verlust'], ['anhang']], 2, 'Bilanz, Gewinn- und Verlustrechnung (bei Kapitalgesellschaften zusätzlich der Anhang). Der Lagebericht ist kein Bestandteil.', { points: 2 })],
    hints: ['§ 242 HGB für alle Kaufleute, § 264 HGB zusätzlich für Kapitalgesellschaften.'],
    explain: 'Bilanz und GuV (bei der GmbH zusätzlich der Anhang). Der Lagebericht ergänzt den Abschluss, ist aber kein Bestandteil.' });

  /* ---------- 2023 (SpielSatzSieg GmbH, kleine KapG) ---------- */
  add({ id: 'o-23-2', pr: 2023, topic: 'lg5-av', level: 3, exam: true, title: 'FOS 2023, Aufgabe 2.1–2.4 – Multifunktionskopierer', source: SRC(2023),
    text: 'Die SpielSatzSieg GmbH stattet ihre Verwaltungs- und Entwicklungsabteilung mit einem neuen Multifunktionskopierer aus.<br><b>Beleg 1 – KOPIERER-Saarland GmbH (Kreditor 44001), Rechnung 589_2022 vom 27.04.2022:</b> Farbkopierer 9.792,00 € abzüglich 10 % Rabatt 979,20 € · Nettobetrag 8.812,80 € · + 19 % USt 1.674,43 € · Bruttobetrag 10.487,23 € · zahlbar innerhalb von 30 Tagen oder innerhalb von 10 Tagen nach Rechnungsdatum unter Abzug von 2 % Skonto.<br><b>Beleg 2 – Spedition Graf GmbH (Kreditor 44002), Rechnung 543/22 vom 28.04.2022:</b> Lieferung (Transport) 285,00 € · Aufbau und Inbetriebnahme 180,00 € · netto 465,00 € · + 19 % USt 88,35 € · brutto 553,35 € · zahlbar ohne Abzug innerhalb von 10 Tagen.<br>Beide Rechnungen werden am 03.05.2022 per Online-Banking bezahlt. Der Kopierer wird über eine betriebsgewöhnliche Nutzungsdauer von 7 Jahren linear abgeschrieben.',
    parts: [bk('2.1 Eingangsrechnung der KOPIERER-Saarland GmbH vom 27.04.2022', [['S', '0860', 8812.80], ['S', '2600', 1674.43], ['H', '4400', 10487.23]]),
      bk('2.1 Eingangsrechnung der Spedition Graf GmbH vom 28.04.2022', [['S', '0860', 465], ['S', '2600', 88.35], ['H', '4400', 553.35]]),
      bk('2.2 Ausgleich der Rechnung Nr. 589_2022 (Beleg 1) am 03.05.2022', [['S', '4400', 10487.23], ['H', '0860', 176.25], ['H', '2600', 33.49], ['H', '2800', 10277.49]], { alts: [[['S', '4400', 10487.23], ['H', '0860', 176.26], ['H', '2600', 33.49], ['H', '2800', 10277.48]]] }),
      bk('2.2 Ausgleich der Rechnung Nr. 543/22 (Beleg 2) am 03.05.2022', [['S', '4400', 553.35], ['H', '2800', 553.35]]),
      num('2.3 Aktivierungspflichtige Anschaffungskosten des Kopierers', 9101.55, { formula: true }),
      num('2.4 Zeitanteilige Abschreibung für 2022', 975.17, { formula: true }),
      bk('2.4 Buchung der Abschreibung am Jahresende', [['S', '6520', 975.17], ['H', '0860', 975.17]])],
    hints: ['Rabatt mindert den Preis (steht schon auf der Rechnung). Transport, Aufbau und Inbetriebnahme sind Anschaffungsnebenkosten → 0860.', 'Zahlung am 03.05. = innerhalb von 10 Tagen nach dem 27.04. → 2 % Skonto (nur Beleg 1).', 'AK = 8.812,80 + 465,00 − Skonto netto.', 'AfA 2022: AK ÷ 7 × 9/12 (April bis Dezember).'],
    explain: 'Skonto: 2 % von 10.487,23 = 209,74 € brutto → 176,25 € netto + 33,49 € USt; überwiesen 10.277,49 € (ebenfalls richtig: 2 % von 8.812,80 = 176,26 € netto, dann 10.277,48 €). AK = 8.812,80 + 465,00 − 176,25 = 9.101,55 €. AfA 2022 = 9.101,55 ÷ 7 × 9/12 = 975,17 € → 6520 an 0860.' });

  add({ id: 'o-23-25', pr: 2023, topic: 'g-afa', level: 3, exam: true, title: 'FOS 2023, Aufgabe 2.5 – Verkauf des alten Kopierers', source: SRC(2023),
    text: 'Die SpielSatzSieg GmbH verkauft am 18.05.2022 einen alten Kopierer für netto 1.350,00 € gegen Bankscheck. Der Kopierer wurde am 15.01.2017 zu Anschaffungskosten von 4.200,00 € erworben und wird ebenfalls über eine Nutzungsdauer von 7 Jahren linear abgeschrieben.',
    parts: [num('2.5.1 Restbuchwert zum Zeitpunkt des Verkaufs', 950, { formula: true }),
      bk('2.5.2 Buchungssatz für die Abschreibung 2022', [['S', '6520', 250], ['H', '0860', 250]]),
      bk('2.5.3 Alle weiteren Buchungen für den Verkauf (Erlös und Ausbuchen des Restbuchwerts)', [['S', '2800', 1606.50], ['S', '6979', 950], ['H', '5410', 1350], ['H', '4800', 256.50], ['H', '0860', 950]], { alts: [
        [['S', '2860', 1606.50], ['S', '6979', 950], ['H', '5410', 1350], ['H', '4800', 256.50], ['H', '0860', 950]],
        [['S', '2800', 1606.50], ['H', '0860', 950], ['H', '5460', 400], ['H', '4800', 256.50]]] }),
      num('2.5.4 Erfolg aus dem Verkauf (Gewinn positiv, Verlust negativ)', 400)],
    hints: ['4.200 ÷ 7 = 600 € pro Jahr = 50 € pro Monat. Der Januar 2017 zählt voll.', '2017–2021 = 5 Jahre = 3.000 € → Ende 2021: 1.200 €. 2022: Januar bis Mai = 5 Monate = 250 €.', 'Erlös: 2800 an 5410 + 4800. Restbuchwert: 6979 an 0860.'],
    explain: 'Restbuchwert: 4.200 − 3.000 − 250 = 950 €. Abschreibung 2022: 6520 an 0860 250 €. Verkauf: 2800 1.606,50 an 5410 1.350 / 4800 256,50; Abgang: 6979 an 0860 950. Erfolg: 1.350 − 950 = Gewinn 400 €. (Statt 2800 ist auch 2860 Schecks möglich.)' });

  add({ id: 'o-23-3', pr: 2023, topic: 'lg5-uv', level: 1, exam: true, title: 'FOS 2023, Aufgabe 3 – Vorräte: Beispiele und Aussagen prüfen', source: SRC(2023),
    text: '3.1 Nennen Sie zwei Beispiele für Vermögensgegenstände, die man in der Bilanz unter den Vorräten ausweist. 3.2 Beurteilen Sie folgende Aussagen. (In der Prüfung: Korrigieren Sie gegebenenfalls falsche Aussagen – die Korrektur steht nach dem Prüfen in der Erklärung.)',
    parts: [tx('3.1 Zwei Beispiele für Vorräte', [['rohstoff'], ['hilfsstoff'], ['betriebsstoff'], ['fremdbauteil'], ['unfertige'], ['fertige erzeugnis', 'fertigerzeugnis', 'erzeugnisse'], ['ware']], 2, 'Roh-, Hilfs- und Betriebsstoffe, unfertige und fertige Erzeugnisse, Waren (2 genügen).', { points: 1 }),
      ch('a) „Ausgangswert für die Bewertung von Vorratsvermögen sind die Anschaffungs- oder Herstellungskosten.“', ['wahr', 'falsch'], 0, { errType: 'prinzip', why: 'Wahr (§ 253 Abs. 1 HGB).', points: 0.5 }),
      ch('b) „Das Anlagevermögen wird immer planmäßig abgeschrieben.“', ['wahr', 'falsch'], 1, { errType: 'prinzip', why: 'Falsch: Nur abnutzbares Anlagevermögen wird planmäßig abgeschrieben. Nicht abnutzbares (z. B. Grundstücke, Finanzanlagen) nicht – dort nur außerplanmäßig bei dauerhafter Wertminderung.', points: 0.5 }),
      ch('c) „Bei der einfachen Durchschnittsbewertung erhält man die durchschnittlichen Anschaffungskosten, indem man die Menge aus Anfangsbestand und Zugängen durch die Inventurmenge teilt.“', ['wahr', 'falsch'], 1, { errType: 'formel', why: 'Falsch: Ø-AK = Wert (€) aus Anfangsbestand und Zugängen ÷ Menge aus Anfangsbestand und Zugängen.', points: 0.5 }),
      ch('d) „Bei der Durchschnittsbewertung ist das (strenge) Niederstwertprinzip zu beachten, d. h. man vergleicht die durchschnittlichen Anschaffungskosten mit dem Tageswert und muss den niedrigeren der beiden Werte für die Ermittlung des Bilanzansatzes auswählen.“', ['wahr', 'falsch'], 0, { errType: 'prinzip', why: 'Wahr: Umlaufvermögen → strenges NWP.', points: 0.5 })],
    hints: ['Vorräte = Bilanzposten B I: Stoffe, Erzeugnisse, Waren.', 'b) Wird ein Grundstück abgeschrieben?', 'c) Durchschnitt = Wert ÷ Menge.'],
    explain: '3.1: z. B. Rohstoffe, Hilfsstoffe, fertige Erzeugnisse. a) wahr. b) falsch – nur abnutzbares AV wird planmäßig abgeschrieben (Grundstücke, Finanzanlagen nicht). c) falsch – Ø-AK = Wert aus AB und Zugängen ÷ Menge aus AB und Zugängen. d) wahr.' });

  add({ id: 'o-23-41', pr: 2023, topic: 'lg5-abgr', level: 2, exam: true, title: 'FOS 2023, Aufgabe 4.1 – Mieter zahlt verspätet', source: SRC(2023),
    text: 'Die SpielSatzSieg GmbH erhält per Banküberweisung monatlich 2.200,00 € im Voraus aus einem Mietvertrag. Da sich der Mieter in Zahlungsschwierigkeiten befindet, zahlt er die November- und Dezembermiete des Jahres 2022 erst am 5. Januar 2023 zusammen mit der Januarmiete 2023.',
    parts: [bk('4.1.1 Buchungssatz am 31.12.2022', [['S', '2690', 4400], ['H', '5401', 4400]]),
      bk('4.1.2 Buchungssatz am 05.01.2023', [['S', '2800', 6600], ['H', '2690', 4400], ['H', '5401', 2200]])],
    hints: ['November und Dezember: Ertrag 2022, Geld erst 2023 → sonstige Forderung.', 'Am 5. Januar kommen 3 Mieten: zwei lösen die Forderung auf, eine ist Ertrag 2023.'],
    explain: '31.12.2022: 2690 an 5401 4.400 (2 × 2.200). 05.01.2023: 2800 6.600 an 2690 4.400 / 5401 2.200.' });

  add({ id: 'o-23-42', pr: 2023, topic: 'lg5-abgr', level: 2, exam: true, title: 'FOS 2023, Aufgabe 4.2 – Zinsen für eine Geldanlage', source: SRC(2023),
    text: 'Die SpielSatzSieg GmbH hat bei ihrer Hausbank 100.000,00 € für zwei Monate (Dezember 2022 und Januar 2023) angelegt. Der Zinssatz beträgt 2,40 % pro Jahr. Die Zinsen werden am 1. Februar 2023 auf das Bankkonto ausgezahlt.',
    parts: [num('4.2.1 Höhe der monatlichen Zinsgutschrift', 200, { formula: true }),
      bk('4.2.2 Buchungssatz am 31.12.2022', [['S', '2690', 200], ['H', '5710', 200]]),
      bk('4.2.3 Zahlung der Zinsen am 01.02.2023', [['S', '2800', 400], ['H', '2690', 200], ['H', '5710', 200]])],
    hints: ['100.000 × 2,40 % = 2.400 € pro Jahr ÷ 12.', 'Dezember: Ertrag 2022, Geld erst 2023 → 2690.'],
    explain: 'Monatlich 100.000 × 0,024 ÷ 12 = 200 €. 31.12.2022: 2690 an 5710 200. 01.02.2023: 2800 400 an 2690 200 / 5710 200.' });

  add({ id: 'o-23-43', pr: 2023, topic: 'lg5-rst', level: 3, exam: true, title: 'FOS 2023, Aufgabe 4.3 – Kosten für Jahresabschluss und Steuererklärung', source: SRC(2023),
    text: 'Der Steuerberater der SpielSatzSieg GmbH, Rudolf Best (Kreditor 44003), ist beauftragt, den Jahresabschluss und die Steuererklärung für das Geschäftsjahr 2022 zu erstellen. Sein Kostenvoranschlag für diese beratende Tätigkeit beläuft sich auf 3.300,00 € zuzüglich 19 % USt. Die Arbeiten für den Jahresabschluss 2022 finden im April 2023 statt. Am 07.05.2023 erhält die SpielSatzSieg GmbH die Rechnung des Steuerberaters über 3.748,50 € einschließlich 19 % USt.',
    parts: [chw('4.3.1 Muss der Sachverhalt im Jahresabschluss 2022 berücksichtigt werden?', ['Ja – Rückstellung: Die Kosten gehören wirtschaftlich zu 2022, ihre genaue Höhe ist aber noch ungewiss (Kostenvoranschlag, netto).', 'Ja – sonstige Verbindlichkeit (4890), weil der Betrag feststeht.', 'Nein – die Arbeit wird erst 2023 erledigt und bezahlt.', 'Ja – aktive Rechnungsabgrenzung (2900).'], 0, 'Verpflichtung für 2022, Höhe ungewiss → Rückstellung (Vorsichtsprinzip).', { 1: 'Es gibt nur einen Kostenvoranschlag – die genaue Höhe steht noch nicht fest. Ungewisse Höhe → Rückstellung.', 2: 'Verursacht sind die Kosten im Jahr 2022 (Abschluss und Steuererklärung für 2022). Aufwand des alten Jahres muss erfasst werden.', 3: 'Eine ARAP setzt voraus, dass im alten Jahr schon bezahlt wurde – hier wurde nichts bezahlt.' }, { errType: 'prinzip' }),
      bk('4.3.1 Buchungssatz am 31.12.2022', [['S', '6770', 3300], ['H', '3900', 3300]]),
      num('4.3.2 Um wie viel € ändert sich der Gewinn 2023? (Erhöhung positiv, Minderung negativ)', 150),
      bk('4.3.2 Buchungssatz am 07.05.2023', [['S', '3900', 3300], ['S', '2600', 598.50], ['H', '4400', 3748.50], ['H', '5490', 150]])],
    hints: ['Die Kosten betreffen den Abschluss 2022 – die Höhe ist aber nur geschätzt.', 'Rückstellung netto mit dem Kostenvoranschlag: 6770 an 3900.', 'Rechnung netto: 3.748,50 ÷ 1,19 = 3.150 €. Weniger als die Rückstellung → periodenfremder Ertrag.'],
    explain: '31.12.2022: Rückstellung für ungewisse Verbindlichkeiten: 6770 an 3900 3.300 €. Rechnung: 3.748,50 ÷ 1,19 = 3.150 € netto, Vorsteuer 598,50 €. Die Rückstellung war um 150 € zu hoch → der Gewinn 2023 steigt um 150 € (periodenfremder Ertrag). 07.05.2023: 3900 3.300 / 2600 598,50 an 44003 3.748,50 / 5490 150.' });

  add({ id: 'o-23-5', pr: 2023, topic: 'lg5-ford', level: 2, exam: true, title: 'FOS 2023, Aufgabe 5 – Forderungen bewerten, Insolvenzquote', source: SRC(2023),
    text: 'Die SpielSatzSieg GmbH muss ihre „Forderungen aus Lieferungen und Leistungen“ für den Jahresabschluss bewerten. Dazu teilt sie die Forderungen in Gruppen ein. Über das Vermögen des Kunden Björn Kramer e. K. (Debitor 24001) wird am 03.05.2022 ein Insolvenzverfahren eröffnet. Die Höhe der Forderung beträgt 6.722,50 € einschließlich 19 % USt. Nach Abschluss des Insolvenzverfahrens erhält die SpielSatzSieg GmbH am 25.11.2022 nur noch 22 % ihrer Forderung.',
    parts: [tx('5.1 Nennen Sie die drei Gruppen', [['einwandfrei'], ['zweifelhaft'], ['uneinbringlich']], 3, 'Einwandfreie, zweifelhafte und uneinbringliche Forderungen.'),
      bk('5.2.1 Buchungssatz am 03.05.2022', [['S', '2470', 6722.50], ['H', '2400', 6722.50]]),
      bk('5.2.2 Buchungssatz am 25.11.2022', [['S', '2800', 1478.95], ['S', '6951', 4406.34], ['S', '4800', 837.21], ['H', '2470', 6722.50]])],
    hints: ['Insolvenzeröffnung → zweifelhaft → Umbuchung brutto.', 'Quote 22 % (brutto) = 1.478,95 €. Ausfall 78 % = 5.243,55 € brutto.', 'Ausfall netto = 5.243,55 ÷ 1,19 = 4.406,34 €; USt 837,21 €.'],
    explain: '5.1: einwandfreie, zweifelhafte, uneinbringliche Forderungen. 03.05.: 2470 an 24001 6.722,50. 25.11.: 2800 1.478,95 / 6951 4.406,34 / 4800 837,21 an 2470 6.722,50.' });

  list.forEach(function (t) { t.gid = 'orig'; });
  const byId = {}; list.forEach(function (t) { byId[t.id] = t; });
  RW.Tasks = { list: list, byId: byId };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
