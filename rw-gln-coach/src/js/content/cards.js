/* RW GLN Coach – Karteikarten (Active Recall + Spaced Repetition)
 * Kontonummern werden automatisch aus den Unterrichtskonten erzeugt. */
(function (RW) {
  'use strict';
  const C = [
    ['lg5-fw', 'Was besagt das Imparitätsprinzip?', 'Nicht realisierte Verluste MÜSSEN ausgewiesen werden, nicht realisierte Gewinne dürfen grundsätzlich NICHT ausgewiesen werden. (Handnotiz: „Für GLN und Prüfung – sehr wichtig!!“)'],
    ['lg5-fw', 'Fremdwährungsverbindlichkeit, Restlaufzeit ≤ 1 Jahr: Welcher Wert?', 'Immer der Wert am Abschlussstichtag (DKMK am 31.12.) – egal, ob höher oder niedriger.'],
    ['lg5-fw', 'Fremdwährungsverbindlichkeit, Restlaufzeit > 1 Jahr: Welcher Wert?', 'Der höhere Wert aus Zugang und Abschlussstichtag (Höchstwertprinzip).'],
    ['lg5-fw', 'Restlaufzeit ≤ 1 Jahr, Wert gesunken: Buchung?', '4400 an 5430 – nicht realisierter Gewinn; Imparitätsprinzip durchbrochen.'],
    ['lg5-fw', 'Restlaufzeit ≤ 1 Jahr, Wert gestiegen: Buchung?', '6940 an 4400 – nicht realisierter Verlust; Imparitätsprinzip gewahrt.'],
    ['lg5-fw', 'Darlehen in Fremdwährung (> 1 Jahr), Wert gestiegen: Buchung?', '6940 an 4250 (Differenz). Wert gesunken: keine Buchung.'],
    ['lg5-fw', 'Wie rechnet man Fremdwährung in Euro um?', 'Euro = Fremdwährungsbetrag ÷ Kurs (DKMK, „Fremdwährung je 1 €“).'],
    ['lg5-fw', 'Was ist der DKMK?', 'Devisenkassamittelkurs = Mittelwert aus Geld- und Briefkurs.'],
    ['lg5-fw', 'Höchstwertprinzip', 'Bei Schulden wird von zwei möglichen Werten der höhere angesetzt (Vorsicht). Beispiele: Fremdwährungsverbindlichkeiten, Hypotheken mit Disagio, Anleihen mit Agio/Disagio.'],
    ['lg5-grunds', 'Realisationsprinzip', 'Gewinne dürfen erst ausgewiesen werden, wenn sie realisiert sind (z. B. durch Verkauf). Die Anschaffungskosten sind Obergrenze.'],
    ['lg5-grunds', 'Stille Reserven entstehen durch …', 'Unterbewertung von Vermögen bzw. Überbewertung von Schulden.'],
    ['lg5-grunds', 'Maßgeblichkeitsgrundsatz', 'Die Wertansätze der Handelsbilanz gelten auch für die Steuerbilanz, sofern das Steuerrecht nicht zwingend etwas anderes vorschreibt.'],
    ['lg5-grunds', 'Stichtagsprinzip – was sind wertaufhellende Tatsachen?', 'Informationen, die nach dem 31.12. bekannt werden, aber Verhältnisse am Stichtag betreffen – sie sind noch zu berücksichtigen.'],
    ['lg5-grunds', 'Die 7 allgemeinen Bewertungsgrundsätze (§ 252)', 'Bilanzidentität, Unternehmensfortführung (Going Concern), Einzelbewertung, Stichtagsprinzip, Vorsicht, Periodenabgrenzung, Bewertungsstetigkeit.'],
    ['lg5-grunds', 'Anschaffungskosten (§ 255 Abs. 1)', 'Kaufpreis + Anschaffungsnebenkosten + nachträgliche AK − Anschaffungspreisminderungen.'],
    ['lg5-av', 'Gemildertes Niederstwertprinzip', 'Anlagevermögen: Abschreibung nur bei dauerhafter Wertminderung. Ausnahme Finanzanlagen: auch bei vorübergehender Wertminderung möglich.'],
    ['lg5-av', 'Wertaufholung (§ 253 Abs. 5)', 'Fällt der Grund für eine Wertminderung weg, muss zugeschrieben werden – aber höchstens bis zu den Anschaffungskosten.'],
    ['lg5-av', 'Konto für außerplanmäßige Abschreibungen auf Sachanlagen', '6550 (planmäßig: 6520).'],
    ['lg5-uv', 'Strenges Niederstwertprinzip', 'Umlaufvermögen: immer der niedrigere Wert aus AK/HK und Tageswert – auch bei nur vorübergehender Wertminderung.'],
    ['lg5-uv', 'Einfacher gewogener Durchschnitt', 'Ø = Gesamtwert aller Bestände (inkl. Anfangsbestand) ÷ Gesamtmenge. Bilanzansatz = Menge × min(Ø; Tageswert).'],
    ['lg5-uv', 'Permanente Durchschnittsbewertung', 'Nach jedem Zugang neuer Durchschnitt; Abgänge zum jeweils aktuellen Durchschnitt.'],
    ['lg5-ford', 'Drei Gruppen von Forderungen', 'Einwandfrei (Nennbetrag), zweifelhaft (wahrscheinlicher Wert, Umbuchung auf 2470), uneinbringlich (voll abschreiben).'],
    ['lg5-ford', 'Forderung uneinbringlich: Buchung?', '6951 (netto) + 4800 (USt) an 2470 (brutto).'],
    ['lg5-ford', 'Zahlung auf eine bereits abgeschriebene Forderung', '2800 an 5455 Erträge aus abgeschriebenen Forderungen + 4800 (USt lebt wieder auf).'],
    ['lg5-ford', 'Wann ist eine Forderung uneinbringlich?', 'Insolvenzverfahren mangels Masse abgewiesen, fruchtlose Pfändung oder Verjährung.'],
    ['lg5-rst', 'Rückstellung vs. sonstige Verbindlichkeit', 'Rückstellung: Fälligkeit und/oder Höhe ungewiss (geschätzt). Sonstige Verbindlichkeit: Höhe und Fälligkeit bekannt.'],
    ['lg5-rst', 'Rückstellungskonten', '3700 Pensionsrückstellungen, 3800 Steuerrückstellungen, 3900 Sonstige Rückstellungen.'],
    ['lg5-rst', 'Rückstellung zu hoch / zu niedrig geschätzt?', 'Zu hoch: Rest an 5490 Periodenfremde Erträge. Zu niedrig: Mehrbetrag 6990 Periodenfremde Aufwendungen.'],
    ['lg5-rst', 'Rückstellungen nach § 249 HGB (Beispiele)', 'Steuernachzahlungen, Prozesskosten, Garantie-/Gewährleistungsverpflichtungen, Pensionen, unterlassene Instandhaltung, drohende Verluste aus schwebenden Geschäften.'],
    ['lg5-abgr', 'Aufwand altes Jahr, Zahlung neues Jahr', '31.12.: Aufwand an 4890 Sonstige Verbindlichkeiten.'],
    ['lg5-abgr', 'Ertrag altes Jahr, Einnahme neues Jahr', '31.12.: 2690 Sonstige Forderungen an Ertrag.'],
    ['lg5-abgr', 'Vorsteuer bei der zeitlichen Abgrenzung', '„Rechnung da → Steuer ja // Rechnung nein → Steuer nein.“'],
    ['lg5-rap', 'Aktive Rechnungsabgrenzung (2900)', 'Ausgabe im alten Jahr, Aufwand (teilweise) im neuen Jahr – z. B. Versicherung im Voraus bezahlt. 31.12.: 2900 an Aufwand.'],
    ['lg5-rap', 'Passive Rechnungsabgrenzung (4900)', 'Einnahme im alten Jahr, Ertrag (teilweise) im neuen Jahr – z. B. Miete im Voraus erhalten. 31.12.: Ertrag an 4900.'],
    ['lg5-sollist', 'Kassenfehlbetrag ohne Beleg', '6940 Sonstige Aufwendungen an 2880 Kasse.'],
    ['lg5-sollist', 'Kassenüberschuss ohne Beleg', '2880 Kasse an 5430 Andere sonstige betriebliche Erträge.'],
    ['lg5-sollist', 'Korrekturbuchung bei falschem Konto', 'Richtiges Konto an falsches Konto (ersetzt Storno + Neubuchung).'],
    ['lg5-ja', 'Bestandteile des Jahresabschlusses einer KapG', 'Bilanz, GuV und Anhang. Der Lagebericht ergänzt, ist aber kein Bestandteil.'],
    ['lg5-ja', 'Organe beim Jahresabschluss einer AG', 'Vorstand stellt auf → Abschlussprüfer prüft → Aufsichtsrat prüft/stellt fest → Hauptversammlung beschließt Gewinnverwendung → Vorstand veröffentlicht.'],
    ['lg5-bilanz', 'Gesetzliche Rücklage der AG', '10 % des Grundkapitals; jährlich mindestens 5 % des Jahresüberschusses, bis die Grenze erreicht ist.'],
    ['lg5-guv', 'Rohergebnis (GKV)', 'Gesamtleistung − Materialaufwand.'],
    ['lg5-guv', 'Betriebsergebnis (GKV)', 'Rohergebnis − Personalaufwand − Abschreibungen − sonstige betriebliche Aufwendungen.']
  ];
  const cards = C.map(function (c, i) { return { id: 'b' + (i + 1), kind: 'begriff', topic: c[0], q: c[1], a: c[2] }; });
  RW.Accounts.list.filter(function (a) { return a.core; }).forEach(function (a) {
    cards.push({ id: 'k' + a.nr, kind: 'konto', topic: 'g-ikr', q: a.name, a: a.nr, nr: a.nr });
  });
  RW.Cards = { list: cards, byId: cards.reduce(function (m, c) { m[c.id] = c; return m; }, {}) };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
