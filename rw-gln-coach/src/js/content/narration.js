/* RW GLN Coach – Sprechertexte für den Videokurs.
 * Je Thema: why (Warum wichtig?), rule (Regel in Sprechform), formulas ([Anzeige, Sprechform?]),
 * steps: je Unterthema (Tafel der Lektion) eine Liste von Absätzen, die der Sprecher nacheinander sagt.
 * Inhalte nach Skript LG 5, Aufgabenblättern, Lehrer-Lösungen und den Abschlussprüfungen 2014/2015 und 2023–2025. */
(function (RW) {
  'use strict';
  const N = {};
  function def(id, o) { N[id] = o; }

  def('g-bilanz', {
    why: 'Die Bilanz ist die Grundlage für alles, was du in Rechnungswesen machst. Wer Aktiv- und Passivkonten sicher unterscheidet, findet bei jedem Buchungssatz die richtige Seite. Und der Jahresabschluss endet genau hier: mit einer fertigen Bilanz.',
    rule: 'Aktivkonten der Klassen 0 bis 2: Anfangsbestand und Zugänge im Soll, Abgänge im Haben. Passivkonten der Klassen 3 und 4: Anfangsbestand und Zugänge im Haben, Abgänge im Soll. Und immer gilt: Aktiva gleich Passiva.',
    formulas: [['Aktiva = Passiva'], ['Vermögen = Eigenkapital + Fremdkapital']],
    steps: [
      ['Stell dir vor, du machst am 31.12. ein Foto von einem Unternehmen. Dieses Foto nennen wir Bilanz.',
        'Die Bilanz hat zwei Seiten. Links stehen die Aktiva: alles, was das Unternehmen besitzt, zum Beispiel Maschinen, Rohstoffe, Forderungen und das Geld auf der Bank.',
        'Rechts stehen die Passiva. Sie zeigen, woher das Geld für dieses Vermögen kommt: aus eigenem Geld, dem Eigenkapital, oder aus geliehenem Geld, den Schulden.',
        'Weil jeder Euro Vermögen irgendwoher kommen muss, sind beide Seiten immer gleich groß. In unserem Beispiel sind es auf beiden Seiten hunderttausend Euro.'],
      ['Warum ist das so wichtig? Jeder Geschäftsfall verändert Posten der Bilanz.',
        'Wenn du weißt, ob ein Konto links oder rechts in der Bilanz steht, weißt du sofort, ob eine Zunahme ins Soll oder ins Haben gehört. Du musst also nicht raten, du kannst es ableiten.',
        'Und am Jahresende, im Lerngebiet fünf, baust du aus allen Konten wieder eine Bilanz zusammen. Der Kreis schließt sich.'],
      ['Jeder Bilanzposten bekommt ein eigenes Konto. Ein Konto sieht aus wie ein großes T: links steht Soll, rechts steht Haben.',
        'Der Trick ist ganz einfach: Der Anfangsbestand steht im Konto auf derselben Seite wie in der Bilanz. Beim Aktivkonto Bank also links im Soll, beim Passivkonto Verbindlichkeiten rechts im Haben.',
        'Zugänge kommen auf die Seite des Anfangsbestands. Abgänge kommen auf die andere Seite. Der Schlussbestand gleicht das Konto am Ende aus.'],
      ['Woran erkennst du schnell, ob ein Konto aktiv oder passiv ist? An der ersten Ziffer der Kontonummer.',
        'Die Kontenklassen null, eins und zwei sind Aktivkonten, also Vermögen. Die Kontenklassen drei und vier sind Passivkonten, also Kapital und Schulden.',
        'Merke dir besonders: Eine Forderung bedeutet, jemand schuldet uns Geld. Das ist aktiv. Eine Verbindlichkeit bedeutet, wir schulden Geld. Das ist passiv.']]
  });

  def('g-buchungssatz', {
    why: 'Der Buchungssatz ist die Sprache, in der du in jeder Klausur antwortest. Fast jede Aufgabe zum Jahresabschluss verlangt am Ende einen Buchungssatz. Mit den fünf Fragen sammelst du dort sichere Punkte.',
    rule: 'Erstens: Welche Konten sind betroffen? Zweitens: Welche Kontenart? Drittens: Zunahme oder Abnahme? Viertens: Daraus folgt Soll oder Haben. Fünftens: Prüfen, ob die Soll-Summe gleich der Haben-Summe ist.',
    formulas: [['Soll-Konto an Haben-Konto'], ['Summe Soll = Summe Haben']],
    steps: [
      ['Jeder Geschäftsfall verändert mindestens zwei Konten. Deshalb heißt das System doppelte Buchführung.',
        'Der Buchungssatz sagt kurz und genau, was passiert: zuerst das Soll-Konto, dann das Wort „an“, dann das Haben-Konto.',
        'Beispiel: Wir heben fünfhundert Euro von der Bank ab. Die Kasse wird mehr, die Bank wird weniger. Also: Kasse an Bank, fünfhundert Euro.'],
      ['Mit fünf Fragen findest du jeden Buchungssatz. Erstens: Welche Konten sind betroffen? Zweitens: Welche Kontenart ist es – aktiv, passiv, Aufwand oder Ertrag?',
        'Drittens: Nimmt das Konto zu oder ab? Viertens: Daraus folgt Soll oder Haben. Und fünftens die Kontrolle: Ist die Soll-Summe gleich der Haben-Summe?',
        'Im Beispiel überweist ein Kunde tausendeinhundertneunzig Euro. Die Bank nimmt zu, also Soll. Die Forderungen nehmen ab, also Haben. Bank an Forderungen.'],
      ['Manchmal sind mehr als zwei Konten betroffen. Dann sprechen wir von einem zusammengesetzten Buchungssatz.',
        'Beim Kauf eines Lastwagens stehen im Soll der Fuhrpark mit dem Nettobetrag und die Vorsteuer. Im Haben stehen die Kasse und die Bank.',
        'Wichtig ist nur: Die Summen müssen auf beiden Seiten gleich sein. Hier sind es siebenundvierzigtausendsechshundert Euro.'],
      ['In der Prüfung schreibst du den Buchungssatz in eine Tabelle: Soll-Konto, Soll-Betrag, Haben-Konto, Haben-Betrag.',
        'Verwende die vierstellige Kontonummer aus dem Kontenrahmen, am besten mit dem Namen dazu. Und prüfe am Ende kurz, ob beide Seiten gleich groß sind.']]
  });

  def('g-erfolg', {
    why: 'Fast jede Buchung im Jahresabschluss betrifft Aufwand oder Ertrag: Abgrenzungen, Rückstellungen, Abschreibungen. Du musst sicher erkennen, ob ein Vorgang das Unternehmen ärmer oder reicher macht – oder ob nur Werte getauscht werden.',
    rule: 'Aufwand steht immer im Soll, Ertrag immer im Haben. Ertrag minus Aufwand ergibt den Gewinn oder den Verlust.',
    formulas: [['Ertrag − Aufwand = Gewinn (oder Verlust)']],
    steps: [
      ['Jetzt kommen zwei neue Begriffe: Aufwand und Ertrag.',
        'Aufwand ist Werteverzehr. Das Unternehmen wird ärmer, zum Beispiel durch Miete, Löhne oder Material. Aufwandskonten findest du in den Klassen sechs und sieben.',
        'Ertrag ist Wertezuwachs. Das Unternehmen wird reicher, zum Beispiel durch Umsatzerlöse oder Zinserträge. Ertragskonten stehen in Klasse fünf.',
        'Ziehst du vom Ertrag den Aufwand ab, erhältst du den Gewinn – oder, wenn das Ergebnis negativ ist, den Verlust.'],
      ['Warum wird Aufwand im Soll gebucht? Aufwand und Ertrag sind Unterkonten des Eigenkapitals.',
        'Das Eigenkapital ist ein Passivkonto. Wird es weniger, steht das im Soll. Aufwand macht das Unternehmen ärmer – also Soll.',
        'Ertrag macht das Unternehmen reicher. Das Eigenkapital wächst, und das steht im Haben. Deshalb: Aufwand im Soll, Ertrag im Haben.'],
      ['Ein Beispiel: Wir überweisen die Miete. Es entsteht Aufwand, also Mietaufwendungen im Soll. Die Bank wird weniger, also Haben.',
        'Am Jahresende werden alle Aufwands- und Ertragskonten im GuV-Konto gesammelt. Der Saldo ist der Gewinn oder Verlust und geht ins Eigenkapital.']]
  });

  def('g-begriffe', {
    why: 'Dieses Thema ist die Grundlage für die zeitliche Abgrenzung – und die kam in jeder Abschlussprüfung von 2023 bis 2025 dran, jedes Mal mit mehreren Buchungssätzen.',
    rule: 'Liegt der Erfolg im alten Jahr und fließt das Geld erst im neuen: 4890 beim Aufwand, 2690 beim Ertrag. Fließt das Geld schon im alten Jahr und gehört der Erfolg ins neue: 2900 beim Aufwand, 4900 beim Ertrag. Liegt beides im gleichen Jahr, gibt es keine Abgrenzung.',
    formulas: [['Geld später → 2690 (Ertrag) / 4890 (Aufwand)'], ['Geld vorher → 2900 (Aufwand) / 4900 (Ertrag)']],
    steps: [
      ['Bei jedem Geschäftsfall kannst du zwei Fragen stellen. Erste Frage: Fließt Geld? Dann sprechen wir von Einzahlung oder Auszahlung.',
        'Zweite Frage: Wird das Unternehmen reicher oder ärmer? Dann sprechen wir von Ertrag oder Aufwand.',
        'Das ist nicht dasselbe! Wenn ein Kunde eine offene Rechnung bezahlt, fließt Geld. Verdient haben wir es aber schon beim Verkauf. Es ist also kein Ertrag.',
        'In deinem Unterricht werden Einnahme und Ausgabe einfach im Sinne von „Geld fließt“ verwendet. Für die Abgrenzung reicht das völlig.'],
      ['Das Handelsgesetzbuch sagt: Aufwand und Ertrag gehören in das Jahr, in dem sie wirtschaftlich entstehen – egal, wann bezahlt wird.',
        'Beispiel: Die Miete für Dezember wird erst am fünften Januar bezahlt. Der Aufwand gehört trotzdem ins alte Jahr, denn die Halle wurde im Dezember genutzt.',
        'Warum so streng? Sonst wäre der Gewinn falsch: in einem Jahr zu hoch und im nächsten zu niedrig.'],
      ['Jetzt kommt die wichtigste Tabelle für die zeitliche Abgrenzung. Es gibt genau vier Fälle.',
        'Liegt der Erfolg im alten Jahr und fließt das Geld erst im neuen Jahr, brauchst du beim Aufwand die sonstigen Verbindlichkeiten, Konto 4890, und beim Ertrag die sonstigen Forderungen, Konto 2690.',
        'Floss das Geld schon im alten Jahr, gehört der Erfolg aber ins neue Jahr, brauchst du die Rechnungsabgrenzung: beim Aufwand die aktive, Konto 2900, beim Ertrag die passive, Konto 4900.',
        'Merksatz: Geld kommt später – sonstige Forderung oder Verbindlichkeit. Geld kam vorher – Rechnungsabgrenzung.']]
  });

  def('g-ust', {
    why: 'Fast jede Rechnung enthält Umsatzsteuer. In vielen Prüfungsaufgaben steckt hier ein versteckter Punkt: beim Skonto, beim Forderungsausfall, bei der Abgrenzung mit Rechnung. Wer brutto und netto sicher trennt, verliert keine Punkte.',
    rule: 'Umsatzsteuer gleich Netto mal 19 Prozent. Brutto gleich Netto mal eins Komma eins neun. Netto gleich Brutto geteilt durch eins Komma eins neun. Beim Einkauf steht die Vorsteuer 2600 im Soll, beim Verkauf die Umsatzsteuer 4800 im Haben. Forderungen werden immer mit dem Nettobetrag abgeschrieben.',
    formulas: [['USt = Netto × 0,19'], ['Brutto = Netto × 1,19'], ['Netto = Brutto ÷ 1,19']],
    steps: [
      ['Der Staat bekommt auf fast jeden Verkauf 19 Prozent Umsatzsteuer. Das Unternehmen sammelt sie nur ein und gibt sie ans Finanzamt weiter.',
        'Deshalb ist die Umsatzsteuer für das Unternehmen weder Aufwand noch Ertrag. Man nennt sie einen durchlaufenden Posten.',
        'Kaufen wir ein, zahlen wir Steuer an den Lieferanten. Für uns ist das Vorsteuer, Konto 2600. Die holen wir uns vom Finanzamt zurück.',
        'Verkaufen wir, kassieren wir Steuer vom Kunden. Das ist Umsatzsteuer, Konto 4800. Die schulden wir dem Finanzamt.'],
      ['So rechnest du: Umsatzsteuer gleich Netto mal null Komma eins neun. Brutto gleich Netto mal eins Komma eins neun.',
        'Ist der Bruttobetrag gegeben, teilst du durch eins Komma eins neun. Fünftausendneunhundertfünfzig geteilt durch eins Komma eins neun ergibt fünftausend Euro netto.',
        'Achtung, häufiger Fehler: Neunzehn Prozent vom Bruttobetrag ist falsch. Der Bruttobetrag sind hundertneunzehn Prozent.'],
      ['Beim Einkauf auf Ziel buchst du den Aufwand oder die Anlage mit dem Nettobetrag und die Vorsteuer im Soll. Im Haben stehen die Verbindlichkeiten mit dem Bruttobetrag.',
        'Beim Verkauf auf Ziel steht die Forderung brutto im Soll. Im Haben stehen die Umsatzerlöse netto und die Umsatzsteuer.'],
      ['Die Umsatzsteuer begegnet dir im Jahresabschluss immer wieder.',
        'Beim Forderungsausfall holen wir die Umsatzsteuer zurück. Abgeschrieben wird nur der Nettobetrag.',
        'Bei der zeitlichen Abgrenzung gilt die Regel deines Lehrers: Rechnung da – Steuer ja. Rechnung nein – Steuer nein.',
        'Und kommt zu einer Rückstellung später die Rechnung, buchst du die Vorsteuer mit.']]
  });

  def('g-ikr', {
    why: 'Ein falsches Konto kostet in jeder Buchung Punkte – auch wenn der Gedanke richtig war. In der Prüfung hast du den Kontenrahmen. Du musst schnell die richtige Klasse finden und ähnliche Nummern sicher unterscheiden.',
    rule: 'Klasse 0: Sachanlagen. Klasse 1: Finanzanlagen. Klasse 2: Umlaufvermögen und aktive Abgrenzung. Klasse 3: Eigenkapital und Rückstellungen. Klasse 4: Verbindlichkeiten und passive Abgrenzung. Klasse 5: Erträge. Klassen 6 und 7: Aufwendungen. Klasse 8: Abschluss.',
    formulas: [['0–2 Aktiva · 3–4 Passiva · 5 Erträge · 6–7 Aufwand · 8 Abschluss', 'Klassen null bis zwei Aktiva, drei und vier Passiva, fünf Erträge, sechs und sieben Aufwand, acht Abschluss.']],
    steps: [
      ['Im Industriekontenrahmen hat jedes Konto eine vierstellige Nummer. Die erste Ziffer ist die Kontenklasse.',
        'Null bis zwei ist Vermögen, also Aktiva. Drei und vier sind Eigenkapital, Rückstellungen und Verbindlichkeiten, also Passiva. Fünf sind Erträge. Sechs und sieben sind Aufwendungen. Acht ist der Abschluss.',
        'In der Prüfung bekommst du den Kontenrahmen. Du musst die Nummern also nicht auswendig lernen – aber du musst wissen, in welcher Klasse du suchst.'],
      ['Viele Konten bilden Paare mit gleichen Endziffern. Rohstoffe 2000 gehören zu den Aufwendungen für Rohstoffe 6000.',
        'Forderungen 2400 und Verbindlichkeiten 4400, Vorsteuer 2600 und Umsatzsteuer 4800.',
        'Und ganz wichtig für den Jahresabschluss: sonstige Forderungen 2690 und sonstige Verbindlichkeiten 4890, aktive Abgrenzung 2900 und passive Abgrenzung 4900.'],
      ['Manche Nummern sehen sich sehr ähnlich. 6940 sind sonstige Aufwendungen, 6540 sind Abschreibungen auf geringwertige Wirtschaftsgüter.',
        '4890 sind sonstige Verbindlichkeiten, 4850 sind Verbindlichkeiten gegenüber Mitarbeitern. 4900 ist die passive Abgrenzung, 3900 sind Rückstellungen.',
        'Schau beim Abschreiben aus dem Kontenrahmen deshalb immer auch auf den Namen – nicht nur auf die Nummer.']]
  });

  def('g-stoffe', {
    why: 'Beim Soll-Ist-Abgleich am Jahresende passt du genau diese Stoffkonten an die Inventur an. Und bei Kassendifferenzen musst du erkennen, ob eine Privatentnahme dahintersteckt.',
    rule: 'Einkauf: Aufwandskonto des Stoffs plus Vorsteuer an Verbindlichkeiten. Privatentnahme: Privatkonto 3001 an Kasse oder Bank.',
    formulas: [['Einkauf: 6000/6010/6020/6030 + 2600 an 4400', 'Einkauf: Aufwandskonto des Stoffs plus Vorsteuer an Verbindlichkeiten.'], ['Privatentnahme: 3001 an 2880']],
    steps: [
      ['In deinem Unterricht werden Stoffe aufwandsorientiert eingekauft. Das heißt: Beim Einkauf buchst du sie sofort als Aufwand.',
        'Rohstoffe auf 6000, Fremdbauteile auf 6010, Hilfsstoffe auf 6020 und Betriebsstoffe auf 6030. Dazu die Vorsteuer, und im Haben die Verbindlichkeiten.',
        'Die Bestandskonten 2000 bis 2030 werden erst am Jahresende über die Inventur angepasst.'],
      ['Nimmt sich der Inhaber Geld für private Zwecke, ist das kein Aufwand. Das Unternehmen hat ja nichts verbraucht.',
        'Die Entnahme mindert das Eigenkapital über das Privatkonto 3001. Die Buchung lautet: Privatkonto an Kasse.']]
  });

  def('g-afa', {
    why: 'Abschreibungen kamen in allen drei Abschlussprüfungen von 2023 bis 2025 vor, meistens zusammen mit Anschaffungskosten und dem Verkauf einer Anlage – jedes Mal über zwanzig Punkte. Sie sind außerdem die Grundlage für die Bewertung des Anlagevermögens.',
    rule: 'Abschreibung pro Jahr gleich Anschaffungskosten geteilt durch Nutzungsdauer. Im ersten Jahr wird monatsgenau abgeschrieben. Gebucht wird 6520 an das Anlagekonto. Beim Verkauf wird der Restbuchwert mit 6979 ausgebucht.',
    formulas: [['AfA pro Jahr = AK ÷ Nutzungsdauer'], ['AfA im 1. Jahr = AfA pro Jahr ÷ 12 × Monate'], ['Leistungs-AfA = AK ÷ Gesamtleistung × Leistung des Jahres'], ['Erfolg beim Verkauf = Nettoerlös − Restbuchwert']],
    steps: [
      ['Eine Maschine wird jedes Jahr älter und verliert an Wert. Diesen Werteverzehr nennt man Abschreibung.',
        'Statt den ganzen Kaufpreis auf einmal als Aufwand zu buchen, verteilt man ihn auf die Jahre, in denen die Maschine genutzt wird – die Nutzungsdauer.'],
      ['Bei der linearen Abschreibung ist der Betrag jedes Jahr gleich: Anschaffungskosten geteilt durch Nutzungsdauer.',
        'Eine EDV-Anlage kostet zweihunderttausend Euro und wird fünf Jahre genutzt. Das sind vierzigtausend Euro Abschreibung pro Jahr.',
        'Der Buchwert sinkt jedes Jahr um diesen Betrag: Nach einem Jahr sind es hundertsechzigtausend, nach zwei Jahren hundertzwanzigtausend Euro.'],
      ['Gebucht wird: Abschreibungen auf Sachanlagen, Konto 6520, an das Anlagekonto. Das Anlagekonto wird direkt weniger, deshalb steht es im Haben.',
        'Ist eine Wertminderung dauerhaft und stärker, kommt eine außerplanmäßige Abschreibung auf Konto 6550 dazu.'],
      ['Im Jahr der Anschaffung wird monatsgenau abgeschrieben. Der Anschaffungsmonat zählt voll. Kaufst du am siebten Oktober, sind es Oktober, November und Dezember – also drei Monate.',
        'Wird eine Anlage verkauft, buchst du drei Dinge: erstens die Abschreibung bis zum Verkauf, zweitens den Erlös auf 5410 mit Umsatzsteuer, drittens das Ausbuchen des Restbuchwerts mit 6979 an das Anlagekonto.',
        'Der Erfolg ist Nettoerlös minus Restbuchwert. In der Prüfung 2023 war es ein Gewinn von vierhundert Euro, 2025 ein Verlust von sechshundertfünfundzwanzig Euro.',
        'Und die Leistungsabschreibung rechnest du so: Anschaffungskosten geteilt durch die Gesamtleistung, mal die Leistung des Jahres.']]
  });

  def('g-rechnen', {
    why: 'Zeitanteile, Prozent und Währungen brauchst du bei der Abgrenzung, bei Abschreibungen und bei Fremdwährungsverbindlichkeiten. Ein Rechenfehler hier zieht sich durch die ganze Aufgabe.',
    rule: 'Monate zählst du einschließlich Anfangs- und Endmonat. Euro gleich Fremdwährung geteilt durch Kurs. Zinsen gleich Kapital mal Zinssatz mal Monate geteilt durch zwölf. Teilergebnisse werden kaufmännisch auf zwei Nachkommastellen gerundet.',
    formulas: [['Anteil = Betrag ÷ Monate gesamt × Monate'], ['Euro = Fremdwährung ÷ Kurs'], ['Zinsen = Kapital × Zinssatz × Monate ÷ 12']],
    steps: [
      ['Viele Aufgaben im Jahresabschluss verlangen Zeitanteile. Du zählst die Monate immer einschließlich Anfangs- und Endmonat.',
        'Vom ersten Oktober bis zum 31.12. sind es Oktober, November und Dezember – also drei Monate.',
        'Der Anteil ist: Gesamtbetrag geteilt durch die Zahl aller Monate, mal die Monate, die du suchst.'],
      ['Wechselkurse stehen als Fremdwährung je ein Euro, zum Beispiel eins Komma drei fünf acht null Dollar für einen Euro.',
        'Willst du wissen, wie viel Euro das sind, teilst du: Fremdwährungsbetrag geteilt durch Kurs.',
        'Zur Kontrolle: Ist ein Euro mehr wert als ein Dollar, muss der Eurobetrag kleiner sein als der Dollarbetrag.'],
      ['Gerundet wird kaufmännisch auf zwei Nachkommastellen. Ist die dritte Stelle eine fünf oder größer, rundest du auf.',
        'In den Abschlussprüfungen steht ausdrücklich: Alle Teilergebnisse kaufmännisch auf zwei Nachkommastellen runden – und mit dem gerundeten Wert weiterrechnen.']]
  });

  def('lg5-ja', {
    why: 'Theoriefragen zum Jahresabschluss sind leichte Punkte: Bestandteile, Aufgaben, Größenklassen. In der Abschlussprüfung 2025 wurde zum Beispiel nach zwei Bestandteilen gefragt.',
    rule: 'Einzelunternehmen und Personengesellschaften: Bilanz und GuV. Kapitalgesellschaften: Bilanz, GuV und Anhang. Der Lagebericht ist kein Bestandteil. Die Größenklasse ergibt sich aus zwei von drei Merkmalen an zwei Stichtagen.',
    formulas: [['Kapitalgesellschaft: Bilanz + GuV + Anhang'], ['Größenklasse: 2 von 3 Merkmalen (Bilanzsumme, Umsatz, Arbeitnehmer)']],
    steps: [
      ['Am Ende jedes Geschäftsjahres muss jeder Kaufmann einen Jahresabschluss aufstellen.',
        'Bei Einzelunternehmen und Personengesellschaften besteht er aus Bilanz und Gewinn- und Verlustrechnung. Bei Kapitalgesellschaften wie der GmbH oder der AG kommt der Anhang dazu.',
        'Der Lagebericht ergänzt den Abschluss, ist aber kein Bestandteil. Genau danach wurde in der Prüfung 2025 gefragt.',
        'Der Jahresabschluss informiert Eigentümer und Gläubiger. Er ist die Grundlage für die Gewinnverteilung und für die Steuern.'],
      ['Schauen wir uns eine Aktiengesellschaft an. Der Vorstand stellt den Jahresabschluss auf – in den ersten drei Monaten, bei kleinen Kapitalgesellschaften in sechs Monaten.',
        'Der Abschlussprüfer prüft ihn. Danach prüft der Aufsichtsrat und stellt ihn fest.',
        'Die Hauptversammlung beschließt, was mit dem Gewinn passiert. Zum Schluss veröffentlicht der Vorstand den Abschluss.'],
      ['Wie viel geprüft und veröffentlicht werden muss, hängt von der Größe ab. Die Merkmale sind Bilanzsumme, Umsatzerlöse und die Zahl der Arbeitnehmer.',
        'Entscheidend sind zwei von drei Merkmalen an zwei aufeinanderfolgenden Stichtagen. Kleine Kapitalgesellschaften müssen nicht geprüft werden.',
        'Achtung: Die Schwellenwerte stehen in deinen Unterlagen unterschiedlich. Frag deinen Lehrer, welche in der Klausur gelten.']]
  });

  def('lg5-sollist', {
    why: 'Erst wenn die Konten mit der Inventur übereinstimmen, kann man einen richtigen Abschluss machen. Diese Buchungen sind kurz und bringen sichere Punkte – wenn du die Gegenkonten kennst.',
    rule: 'Fehlt Geld in der Kasse ohne Beleg: 6940 an Kasse. Zu viel Geld: Kasse an 5430. Privatentnahme: 3001 an Kasse. Fehlender Verbrauch von Stoffen: Aufwandskonto an Bestandskonto. Falsches Konto: richtiges Konto an falsches Konto.',
    formulas: [['Differenz = Istbestand − Sollbestand'], ['Kasse zu wenig: 6940 an 2880 · zu viel: 2880 an 5430'], ['Korrektur: richtiges Konto an falsches Konto']],
    steps: [
      ['Der erste Schritt des Jahresabschlusses ist der Abgleich von Soll und Ist.',
        'Im Konto steht der Sollbestand: das, was laut Buchführung da sein müsste. Die Inventur zählt den Istbestand: das, was wirklich da ist.',
        'Die Inventur ist die Wahrheit. Weicht das Konto ab, passt du es mit einer Nachbuchung an.',
        'Ursachen sind Buchungsfehler oder Wertänderungen, die nicht gebucht wurden – zum Beispiel Schwund, Diebstahl oder ein vergessener Beleg.'],
      ['Fehlt Geld in der Kasse und gibt es keinen Beleg, buchst du einen sonstigen Aufwand: 6940 an Kasse.',
        'Ist mehr Geld in der Kasse als gebucht, ist es ein sonstiger Ertrag: Kasse an 5430.',
        'Steckt eine Privatentnahme dahinter, buchst du Privatkonto an Kasse.',
        'Und ganz wichtig, das war ein Fehler auf deinem Aufgabenblatt Nummer sieben: Zwei Differenzen sind zwei getrennte Buchungen. Nicht verrechnen!'],
      ['Ist der Bestand an Stoffen laut Inventur niedriger, wurde ein Verbrauch nicht gebucht, oder der Wert ist gesunken.',
        'Beides ist Aufwand: das Aufwandskonto des Stoffs an das Bestandskonto. Zum Beispiel Aufwendungen für Betriebsstoffe an Betriebsstoffe.'],
      ['Wurde auf ein falsches Konto gebucht, gibt es zwei Wege.',
        'Erster Weg: Du stornierst die falsche Buchung, indem du sie umdrehst, und buchst danach richtig neu.',
        'Zweiter Weg, kürzer: die Korrekturbuchung. Sie lautet immer: richtiges Konto an falsches Konto.']]
  });

  def('lg5-abgr', {
    why: 'Die zeitliche Abgrenzung war in allen Abschlussprüfungen von 2023 bis 2025 dabei – mit Mieten, Zinsen und Provisionen. Das sind viele Buchungssätze und damit viele Punkte.',
    rule: 'Aufwand im alten Jahr, Zahlung im neuen: Aufwand an 4890. Ertrag im alten Jahr, Zahlung im neuen: 2690 an Ertrag. Abgegrenzt wird nur der Anteil des alten Jahres. Und: Rechnung da – Steuer ja. Rechnung nein – Steuer nein.',
    formulas: [['Anteil altes Jahr = Betrag ÷ Monate × Monate im alten Jahr'], ['31.12.: Aufwand an 4890 · 2690 an Ertrag'], ['Bei Zahlung: 4890 an 2800 · 2800 an 2690']],
    steps: [
      ['Manchmal gehört ein Aufwand oder Ertrag ins alte Jahr, das Geld fließt aber erst im neuen Jahr.',
        'Damit der Gewinn stimmt, buchst du am 31.12. trotzdem schon den Aufwand oder Ertrag – und merkst dir die offene Zahlung.',
        'Beim Aufwand ist das eine sonstige Verbindlichkeit, Konto 4890. Beim Ertrag eine sonstige Forderung, Konto 2690.'],
      ['Ein Beispiel: Die Miete für Dezember, zweitausend Euro, wird erst am zehnten Januar bezahlt.',
        'Am 31.12. buchst du: Mietaufwand an sonstige Verbindlichkeiten. Der Aufwand landet im alten Jahr, und wir merken uns die Schuld.',
        'Am zehnten Januar bezahlst du: sonstige Verbindlichkeiten an Bank. Achtung: Jetzt entsteht kein neuer Aufwand mehr.'],
      ['Umgekehrt beim Ertrag: Zinsen für das vierte Quartal, dreihundert Euro, bekommen wir erst am achten Januar.',
        'Am 31.12. buchst du: sonstige Forderungen an Zinserträge. Am achten Januar: Bank an sonstige Forderungen.'],
      ['Oft geht ein Zeitraum über den Jahreswechsel. Dann grenzt du nur den Anteil des alten Jahres ab.',
        'Zinsen für November bis Februar, insgesamt zwölfhundert Euro, werden Ende Februar bezahlt. November und Dezember gehören ins alte Jahr: sechshundert Euro.',
        'Am 31.12. also: Zinsaufwand an sonstige Verbindlichkeiten, sechshundert Euro. Bei der Zahlung löst du die sechshundert auf, und die anderen sechshundert sind Aufwand des neuen Jahres.'],
      ['Jetzt die Regel deines Lehrers für die Umsatzsteuer: Rechnung da – Steuer ja. Rechnung nein – Steuer nein.',
        'Liegt die Rechnung am 31.12. schon vor, buchst du die Vorsteuer gleich mit, und 4890 bekommt den Bruttobetrag.',
        'Liegt noch keine Rechnung vor, buchst du nur netto. Die Vorsteuer kommt erst bei der Zahlung dazu.']]
  });

  def('lg5-rap', {
    why: 'Aktive und passive Rechnungsabgrenzung kamen in den Abschlussprüfungen 2015 und 2024 dran. Wer die vier Fälle der Abgrenzungs-Tabelle sicher kann, holt hier volle Punkte.',
    rule: 'Ausgabe vor dem Stichtag, Aufwand danach: 2900 an Aufwand. Einnahme vor dem Stichtag, Ertrag danach: Ertrag an 4900. Abgegrenzt wird der Anteil, der ins neue Jahr gehört.',
    formulas: [['Betrag neues Jahr = Betrag ÷ Monate × Monate im neuen Jahr'], ['ARAP: 2900 an Aufwand · PRAP: Ertrag an 4900']],
    steps: [
      ['Jetzt ist es genau umgekehrt: Das Geld fließt schon im alten Jahr, der Aufwand oder Ertrag gehört aber ganz oder teilweise ins neue Jahr.',
        'Haben wir im Voraus bezahlt, haben wir noch einen Anspruch auf eine Leistung. Das ist die aktive Rechnungsabgrenzung, Konto 2900.',
        'Haben wir im Voraus Geld bekommen, schulden wir noch eine Leistung. Das ist die passive Rechnungsabgrenzung, Konto 4900.'],
      ['Am ersten Oktober überweisen wir die Kfz-Versicherung für zwölf Monate, zwölfhundert Euro. Zuerst wird alles als Aufwand gebucht.',
        'Aber nur Oktober bis Dezember gehören ins alte Jahr. Neun Monate gehören ins neue Jahr: neunhundert Euro.',
        'Am 31.12. kürzt du deshalb den Aufwand: aktive Rechnungsabgrenzung an Versicherungsbeiträge, neunhundert Euro. Am ersten Januar wird daraus wieder Aufwand.',
        'Genau so eine Aufgabe kam 2024 mit der Kfz-Steuer für einen Transporter.'],
      ['Am ersten Dezember erhalten wir die Miete für Dezember bis Februar, viertausendfünfhundert Euro. Zwei Monate davon gehören ins neue Jahr.',
        'Am 31.12. kürzt du den Ertrag: Mieterträge an passive Rechnungsabgrenzung, dreitausend Euro.',
        'Du kannst auch gleich bei der Zahlung abgrenzen: Bank an Mieterträge und passive Rechnungsabgrenzung. Beide Wege sind richtig.'],
      ['Eine typische Falle: Viele schreiben 3900 statt 4900. Das ist falsch.',
        '3900 sind Rückstellungen. Bei einer Rückstellung ist die Höhe ungewiss. Bei einer Vorauszahlung kennen wir den Betrag genau – wir haben das Geld ja schon.']]
  });

  def('lg5-rst', {
    why: 'Rückstellungen kamen 2023, 2024 und 2025 in der Abschlussprüfung vor: Steuerberater, Unwetterschaden, Gewerbesteuer. Fast immer werden die Bildung und die spätere Auflösung abgefragt.',
    rule: 'Bildung am 31.12.: Aufwand an Rückstellung, für Steuern 3800, sonst 3900. Auflösung: Rückstellung an Bank. War sie zu hoch, kommt der Rest auf 5490. War sie zu niedrig, kommt die Differenz auf 6990.',
    formulas: [['Bildung: Aufwand an 3800 / 3900'], ['Zu hoch geschätzt: Rest an 5490 · zu niedrig: 6990'], ['Differenz = Rückstellung − tatsächlicher Betrag (netto)']],
    steps: [
      ['Rückstellungen bildest du für Aufwand des alten Jahres, dessen Höhe oder Fälligkeit noch ungewiss ist. Du musst schätzen.',
        'Der Unterschied zur sonstigen Verbindlichkeit: Dort steht der Betrag genau fest. Bei der Rückstellung nicht.',
        'Typische Beispiele sind Steuernachzahlungen, Prozesskosten, Garantieverpflichtungen, Pensionen und unterlassene Instandhaltung.'],
      ['Am 31.12. buchst du: Aufwandskonto an Rückstellungskonto.',
        'Für Steuern wie die Gewerbesteuer nimmst du die Steuerrückstellungen, Konto 3800. Für alles andere die sonstigen Rückstellungen, Konto 3900.',
        'Gebildet wird mit dem geschätzten Nettobetrag, zum Beispiel aus einem Kostenvoranschlag.'],
      ['Im neuen Jahr kommt die Zahlung. Jetzt vergleichst du die Rückstellung mit dem tatsächlichen Betrag.',
        'War die Rückstellung zu hoch, ist der Rest ein periodenfremder Ertrag, Konto 5490.',
        'Passt sie genau, buchst du nur Rückstellung an Bank. War sie zu niedrig, ist die Differenz ein periodenfremder Aufwand, Konto 6990.'],
      ['Kommt eine Rechnung mit Umsatzsteuer, buchst du die Vorsteuer mit. So war es in der Prüfung 2014 mit einem Anwalt und 2024 mit der Reparatur nach einem Unwetter.',
        'Die Rückstellung wird aufgelöst, die Differenz geht auf 6990 oder 5490, die Vorsteuer auf 2600. Im Haben stehen Bank oder Verbindlichkeiten mit dem Bruttobetrag.']]
  });

  def('lg5-grunds', {
    why: 'Die Bewertungsgrundsätze sind die Begründungen, die du in Prüfungen aufschreiben musst – zum Beispiel: Gegen welchen Bewertungsgrundsatz wird verstoßen? Das wurde 2014 und 2024 gefragt.',
    rule: 'Für Vermögen gilt das Niederstwertprinzip, für Schulden das Höchstwertprinzip. Gewinne werden erst ausgewiesen, wenn sie realisiert sind. Imparitätsprinzip: Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden.',
    formulas: [['Vermögen: Niederstwertprinzip · Schulden: Höchstwertprinzip'], ['Imparität: nicht realisierte Verluste MÜSSEN, nicht realisierte Gewinne DÜRFEN NICHT ausgewiesen werden', 'Imparitätsprinzip: Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen nicht ausgewiesen werden.']],
    steps: [
      ['Wie viel ist eine Maschine wert? Der Kaufpreis? Der heutige Marktwert? Damit niemand seine Bilanz schönrechnet, schreibt das Handelsgesetzbuch die Bewertung vor.',
        'Oberstes Ziel ist der Schutz der Gläubiger durch Vorsicht: Vermögen lieber etwas zu niedrig, Schulden lieber etwas zu hoch.',
        'Die Werte der Handelsbilanz gelten grundsätzlich auch für die Steuerbilanz. Das nennt man Maßgeblichkeit.'],
      ['Paragraf 252 nennt die allgemeinen Grundsätze. Bilanzidentität: Die Eröffnungsbilanz ist die Schlussbilanz des Vorjahres. Going Concern: Wir gehen davon aus, dass das Unternehmen weiterläuft.',
        'Einzelbewertung: Jeder Gegenstand wird für sich bewertet. Stichtagsprinzip: Es zählen die Verhältnisse am 31.12. – auch wenn man etwas erst später erfährt.',
        'Dazu kommen Vorsicht, Periodenabgrenzung und Stetigkeit: Einmal gewählte Methoden werden beibehalten.'],
      ['Das Realisationsprinzip sagt: Gewinne werden erst ausgewiesen, wenn sie realisiert sind, also zum Beispiel durch einen Verkauf.',
        'Für Vermögen gilt das Niederstwertprinzip: von zwei Werten der niedrigere. Für Schulden gilt das Höchstwertprinzip: von zwei Werten der höhere.',
        'Und das wichtigste: das Imparitätsprinzip. Nicht realisierte Verluste müssen ausgewiesen werden, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden. Dein Lehrer hat dazu notiert: sehr wichtig für die GLN.']]
  });

  def('lg5-av', {
    why: 'Anschaffungskosten, Abschreibung und Bewertung des Anlagevermögens bringen in den Prüfungen besonders viele Punkte. 2023, 2024 und 2025 war Aufgabe zwei jedes Mal genau dazu.',
    rule: 'Anschaffungskosten gleich Kaufpreis plus Anschaffungsnebenkosten minus Preisminderungen, jeweils netto. Sachanlagen werden nur bei dauerhafter Wertminderung außerplanmäßig abgeschrieben. Eine Zuschreibung geht höchstens bis zu den Anschaffungskosten.',
    formulas: [['AK = Kaufpreis + Nebenkosten − Preisminderungen (netto)'], ['Skonto netto = Skonto brutto ÷ 1,19'], ['Wertansatz ≤ Anschaffungskosten']],
    steps: [
      ['Ein Anlagegut wird zuerst mit seinen Anschaffungskosten bewertet. Das steht in Paragraf 255.',
        'Zum Kaufpreis kommen die Anschaffungsnebenkosten: Transport, Montage, Aufbau. Beim Grundstück sind es Notar, Grundbuch und Grunderwerbsteuer.',
        'Abgezogen werden Preisminderungen: Rabatt, Skonto und eine nachträgliche Gutschrift – immer mit dem Nettobetrag.',
        'Nicht dazu gehören die Vorsteuer und laufende Kosten wie die jährliche Grundsteuer. Diese Aufgabe kam in jeder Abschlussprüfung von 2023 bis 2025.'],
      ['Anlagen bleiben lange im Unternehmen. Kurze Wertschwankungen spielen deshalb keine Rolle.',
        'Außerplanmäßig abgeschrieben wird nur bei einer dauerhaften Wertminderung, zum Beispiel nach einem Wasserschaden oder durch technischen Fortschritt. Das nennt man das gemilderte Niederstwertprinzip.',
        'Bei Finanzanlagen, zum Beispiel Aktien, darf man auch bei einer vorübergehenden Wertminderung abschreiben.'],
      ['Eine EDV-Anlage kostet zweihunderttausend Euro, die Nutzungsdauer ist fünf Jahre. Nach zwei Jahren steht sie mit hundertzwanzigtausend Euro in den Büchern.',
        'Im dritten Jahr werden planmäßig vierzigtausend Euro abgeschrieben. Wegen eines Nachfolgemodells ist sie aber nur noch zwanzigtausend Euro wert.',
        'Also kommen sechzigtausend Euro außerplanmäßige Abschreibung dazu. Gebucht wird 6520 mit vierzigtausend und 6550 mit sechzigtausend Euro an das Anlagekonto.'],
      ['Fällt der Grund für eine Abschreibung später weg, muss wieder zugeschrieben werden.',
        'Aber nie über die Anschaffungskosten hinaus. Bei den Aktien aus Aufgabe 337 sind die Anschaffungskosten von hundertfünfzigtausend Euro die Obergrenze – auch wenn der Kurs auf zweihunderttausend steigt.']]
  });

  def('lg5-uv', {
    why: 'Die Durchschnittsbewertung kam in den Prüfungen 2015 und 2023 dran – einmal als Rechnung und einmal als Wahr-oder-falsch-Aussage.',
    rule: 'Im Umlaufvermögen gilt das strenge Niederstwertprinzip. Durchschnitt gleich Summe der Werte geteilt durch Summe der Mengen, jeweils aus Anfangsbestand und Zugängen. Bilanzansatz gleich Inventurmenge mal den niedrigeren Wert aus Durchschnitt und Tageswert.',
    formulas: [['Ø = Summe Werte ÷ Summe Mengen (AB + Zugänge)', 'Durchschnitt gleich Summe der Werte geteilt durch Summe der Mengen.'], ['Bilanzansatz = Inventurmenge × niedrigerer Wert aus Ø und Tageswert', 'Bilanzansatz gleich Inventurmenge mal den niedrigeren Wert aus Durchschnitt und Tageswert.']],
    steps: [
      ['Im Umlaufvermögen, also bei den Vorräten, gilt das strenge Niederstwertprinzip: Es wird immer der niedrigere Wert genommen – aus Anschaffungskosten und Tageswert.',
        'Steigt der Preis später wieder, wird zugeschrieben, aber nie über die Anschaffungskosten.'],
      ['Wurde ein Stoff mehrmals zu verschiedenen Preisen gekauft, rechnest du einen Durchschnitt.',
        'Du addierst alle Werte aus dem Anfangsbestand und allen Zugängen und teilst durch alle Mengen. Hier sind das sechsundzwanzigtausendsechshundertfünfzig Euro geteilt durch dreizehntausend Stück: zwei Euro fünf.',
        'Dann vergleichst du mit dem Tageswert von zwei Euro dreißig. Der niedrigere Wert zählt. Fünftausend Stück mal zwei Euro fünf ergibt zehntausendzweihundertfünfzig Euro.',
        'Achtung: In der Prüfung 2023 stand die Aussage, man teile durch die Inventurmenge. Diese Aussage ist falsch.'],
      ['Beim permanenten Durchschnitt rechnest du nach jedem Zugang einen neuen Durchschnitt.',
        'Jeder Abgang wird zum aktuellen Durchschnitt bewertet. Danach kommt der nächste Zugang dazu, und du rechnest wieder: Wert geteilt durch Menge.']]
  });

  def('lg5-ford', {
    why: 'Die Forderungsbewertung kam in den Prüfungen 2023 und 2025 vor. Die Rechnung von brutto zu netto entscheidet hier über die Punkte.',
    rule: 'Zweifelhaft: 2470 an 2400 mit dem Bruttobetrag. Uneinbringlich: 6951 netto und 4800 an 2470 brutto. Bei einer Quote: Bank, 6951 und 4800 an 2470. Zahlung auf eine abgeschriebene Forderung: Bank an 5455 und 4800.',
    formulas: [['Zweifelhaft: 2470 an 2400 (brutto)'], ['Ausfall netto = Ausfall brutto ÷ 1,19'], ['Quote: 2800 + 6951 + 4800 an 2470']],
    steps: [
      ['Forderungen teilst du am Jahresende in drei Gruppen ein, wie bei einer Ampel.',
        'Einwandfreie Forderungen: Die Zahlung ist sicher. Sie bleiben mit dem Nennbetrag stehen.',
        'Zweifelhafte Forderungen: Die Zahlung ist unsicher, zum Beispiel wenn ein Insolvenzverfahren eröffnet wurde.',
        'Uneinbringliche Forderungen: Der Ausfall steht fest. Genau nach diesen drei Gruppen wurde in der Prüfung 2023 gefragt.'],
      ['Wird eine Forderung zweifelhaft, buchst du sie um: zweifelhafte Forderungen an Forderungen, mit dem Bruttobetrag.',
        'Die Umsatzsteuer bleibt dabei noch unverändert, denn noch ist nichts verloren.'],
      ['Steht der Ausfall fest, schreibst du den Nettobetrag ab, auf Konto 6951.',
        'Die Umsatzsteuer, die in der Forderung steckt, bekommen wir vom Finanzamt zurück. Deshalb steht 4800 im Soll.',
        'Im Haben steht die zweifelhafte Forderung mit dem Bruttobetrag.'],
      ['Oft bekommt man noch einen Teil zurück, die Insolvenzquote. Die Quote wird vom Bruttobetrag gerechnet und geht auf die Bank.',
        'Der Rest ist der Ausfall: netto auf 6951, die Steuer auf 4800. In der Prüfung 2023 waren es zweiundzwanzig Prozent Quote, 2025 ein Nachlass von dreißig Prozent.',
        'Zahlt ein Kunde später doch noch auf eine schon abgeschriebene Forderung, buchst du einen Ertrag auf 5455, und die Umsatzsteuer lebt wieder auf.']]
  });

  def('lg5-fw', {
    why: 'Dein Lehrer hat zur Fremdwährung geschrieben: für GLN und Prüfung sehr wichtig. Sie kam 2014, 2015 und 2024 in der Abschlussprüfung.',
    rule: 'Euro gleich Fremdwährung geteilt durch den Devisenkassamittelkurs. Restlaufzeit über ein Jahr: der höhere Wert, ein Gewinn wird nicht gebucht. Restlaufzeit bis ein Jahr: immer der Wert am Abschlussstichtag – gesunken 4400 an 5430, gestiegen 6940 an 4400.',
    formulas: [['Euro = Fremdwährung ÷ Kurs (DKMK)'], ['> 1 Jahr: höherer Wert · ≤ 1 Jahr: Wert am Stichtag'], ['≤ 1 Jahr gesunken: 4400 an 5430 · gestiegen: 6940 an 4400']],
    steps: [
      ['Kaufen wir im Ausland ein, schulden wir zum Beispiel Dollar oder Schweizer Franken. Wie viel das in Euro ist, hängt vom Kurs ab – und der ändert sich täglich.',
        'Bewertet wird mit dem Devisenkassamittelkurs. Und so rechnest du: Euro gleich Fremdwährung geteilt durch Kurs.'],
      ['Denk immer daran: Es geht um eine Schuld. Steigt ihr Eurowert, müssen wir mehr zahlen. Das ist ein Verlust.',
        'Sinkt ihr Eurowert, müssen wir weniger zahlen. Das ist ein Gewinn. Beide sind aber noch nicht realisiert, denn bezahlt haben wir noch nicht.'],
      ['Bei langen Laufzeiten, zum Beispiel einem Darlehen über fünf Jahre, gilt das Höchstwertprinzip: Der höhere Wert aus Zugang und Stichtag wird angesetzt.',
        'Ist der Wert gestiegen, buchst du den Verlust: 6940 an das Darlehenskonto. Ist er gesunken, buchst du gar nichts.'],
      ['Bei kurzen Laufzeiten bis zu einem Jahr wird immer der Wert am Abschlussstichtag angesetzt – egal, ob er höher oder niedriger ist.',
        'Ist der Wert gesunken, buchst du einen nicht realisierten Gewinn: Verbindlichkeiten an 5430. Das Imparitätsprinzip wird dabei durchbrochen.',
        'Ist er gestiegen, buchst du den Verlust: 6940 an Verbindlichkeiten. Das Imparitätsprinzip ist gewahrt.',
        'Genau das kam 2024 mit Schweizer Franken dran: Zahlungsziel dreißig Tage, und der Wert sank um vierunddreißig Euro.'],
      ['So schreibst du die Begründung in der Prüfung: Bei Restlaufzeiten bis zu einem Jahr ist die Fremdwährungsverbindlichkeit zum Devisenkassamittelkurs am Abschlussstichtag zu bewerten.',
        'Dadurch entsteht ein nicht realisierter Gewinn. Das Imparitätsprinzip wurde durchbrochen.']]
  });

  def('lg5-bilanz', {
    why: 'Am Ende des Abschlusses steht die fertige Bilanz. In Theoriefragen musst du Posten richtig einordnen und Rücklagen erklären können.',
    rule: 'Aktiva: A Anlagevermögen, B Umlaufvermögen, C Rechnungsabgrenzung. Passiva: A Eigenkapital, B Rückstellungen, C Verbindlichkeiten, D Rechnungsabgrenzung. Die gesetzliche Rücklage einer AG: jedes Jahr mindestens fünf Prozent des Jahresüberschusses, bis zehn Prozent des Grundkapitals erreicht sind.',
    formulas: [['Gesetzliche Rücklage: 5 % des JÜ, bis 10 % des Grundkapitals', 'Gesetzliche Rücklage: fünf Prozent des Jahresüberschusses, bis zehn Prozent des Grundkapitals erreicht sind.']],
    steps: [
      ['Kapitalgesellschaften gliedern ihre Bilanz nach Paragraf 266.',
        'Auf der Aktivseite stehen: A Anlagevermögen, B Umlaufvermögen und C Rechnungsabgrenzung. Auf der Passivseite: A Eigenkapital, B Rückstellungen, C Verbindlichkeiten und D Rechnungsabgrenzung.',
        'Sonstige Forderungen gehören zu B zwei, Forderungen und sonstige Vermögensgegenstände. Die aktive Abgrenzung 2900 steht unter C.'],
      ['Rücklagen sind ein Polster im Eigenkapital. Offene Rücklagen stehen in der Bilanz. Stille Rücklagen sieht man nicht – sie entstehen durch Unterbewertung von Vermögen oder Überbewertung von Schulden.',
        'Eine Aktiengesellschaft muss jedes Jahr mindestens fünf Prozent des Jahresüberschusses in die gesetzliche Rücklage stellen, bis zehn Prozent des Grundkapitals erreicht sind.']]
  });

  def('lg5-guv', {
    why: 'Die GuV zeigt, wie der Gewinn entstanden ist. In Klausuren wird oft gefragt, wo ein Konto in der Staffel steht oder was ein Zwischenergebnis bedeutet.',
    rule: 'Gesamtleistung minus Materialaufwand ergibt das Rohergebnis. Rohergebnis minus Personalaufwand, Abschreibungen und sonstige betriebliche Aufwendungen ergibt das Betriebsergebnis. Danach folgen Finanzergebnis und Steuern bis zum Jahresüberschuss.',
    formulas: [['Gesamtleistung − Materialaufwand = Rohergebnis'], ['Rohergebnis − Personal − Abschreibungen − sonst. Aufwand = Betriebsergebnis', 'Rohergebnis minus Personal, Abschreibungen und sonstiger Aufwand gleich Betriebsergebnis.']],
    steps: [
      ['Die GuV einer Kapitalgesellschaft wird in Staffelform aufgestellt: Man beginnt oben mit den Umsatzerlösen und zieht Schritt für Schritt ab.',
        'Umsatzerlöse, plus oder minus Bestandsveränderungen, plus aktivierte Eigenleistungen und sonstige betriebliche Erträge ergeben die Gesamtleistung.',
        'Minus Materialaufwand ergibt das Rohergebnis. Minus Personalaufwand, Abschreibungen und sonstige betriebliche Aufwendungen ergibt das Betriebsergebnis.',
        'Danach kommen das Finanzergebnis und die Steuern. Ganz unten steht der Jahresüberschuss oder Jahresfehlbetrag.'],
      ['Jetzt ordnest du Konten zu: Umsatzerlöse 5000, Materialaufwand die Konten 6000 bis 6080, Personalaufwand 6200 bis 6400, Abschreibungen 6520 und 6550.',
        'Die Gewerbesteuer gehört zu den Steuern vom Einkommen und Ertrag. Kfz-Steuer und Grundsteuer sind sonstige Steuern.']]
  });

  RW.Narration = N;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
