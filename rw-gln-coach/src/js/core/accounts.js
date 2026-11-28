/* RW GLN Coach – Industriekontenrahmen (IKR) aus „S_D_Kontenrahmen_IKR_2025“.
 * Format je Zeile: Nummer|Name|Typ|* (Stern = im Unterricht verwendet)
 * Typen: A = Aktivkonto, P = Passivkonto, PR = Privatkonto (Unterkonto EK), AW = Aufwand, E = Ertrag, AB = Abschluss */
(function (RW) {
  'use strict';
  const RAW = `
0200|Konzessionen|A
0300|Geschäfts- oder Firmenwert|A
0500|Unbebaute Grundstücke|A
0510|Bebaute Grundstücke|A
0520|Gebäude (Sammelkonto)|A
0530|Betriebsgebäude|A
0540|Verwaltungsgebäude|A
0700|Technische Anlagen und Maschinen|A|*
0720|Anlagen und Maschinen der mechanischen Bearbeitung|A
0760|Verpackungsanlagen und -maschinen|A
0800|Andere Anlagen/Betriebs- und Geschäftsausstattung|A
0810|Werkstätteneinrichtung|A
0820|Werkzeuge, Werksgeräte und Modelle|A
0830|Lager- und Transporteinrichtungen|A
0840|Fuhrpark|A|*
0850|Sonstige Betriebsausstattung|A
0860|Büromaschinen, Organisationsmittel und Kommunikationsanlagen|A|*
0870|Büromöbel und sonstige Geschäftsausstattung|A|*
0890|Geringwertige Vermögensgegenstände der BGA|A
0900|Geleistete Anzahlungen auf Sachanlagen|A
0950|Anlagen im Bau|A
1300|Beteiligungen|A
1500|Wertpapiere des Anlagevermögens|A|*
1600|Sonstige Finanzanlagen|A
2000|Rohstoffe/Fertigungsmaterial|A|*
2001|Bezugskosten Rohstoffe|A
2002|Nachlässe Rohstoffe|A
2010|Vorprodukte/Fremdbauteile|A|*
2020|Hilfsstoffe|A|*
2030|Betriebsstoffe|A|*
2070|Sonstiges Material|A
2100|Unfertige Erzeugnisse|A
2200|Fertige Erzeugnisse|A
2280|Waren (Handelswaren)|A
2300|Geleistete Anzahlungen auf Vorräte|A
2400|Forderungen aus Lieferungen und Leistungen|A|*
2450|Wechselforderungen (Besitzwechsel)|A
2470|Zweifelhafte Forderungen|A|*
2600|Vorsteuer|A|*
2604|Einfuhrumsatzsteuer|A
2630|Sonstige Forderungen an Finanzbehörden|A
2640|SV-Vorauszahlung|A
2650|Forderungen an Mitarbeiter|A
2690|Übrige sonstige Forderungen|A|*
2700|Wertpapiere des Umlaufvermögens|A|*
2800|Bank (Guthaben bei Kreditinstituten)|A|*
2850|Postbank|A
2860|Schecks|A
2880|Kasse|A|*
2900|Aktive Jahresabgrenzung (ARAP)|A|*
2930|Disagio|A
3000|Eigenkapital / Gezeichnetes Kapital|P|*
3001|Privatkonto|PR|*
3100|Kapitalrücklage|P
3210|Gesetzliche Rücklagen|P
3230|Satzungsmäßige Rücklagen|P
3240|Andere Gewinnrücklagen|P
3300|Ergebnisverwendung|P
3400|Jahresüberschuss/Jahresfehlbetrag|P
3670|Einzelwertberichtigung zu Forderungen (EWB)|P
3680|Pauschalwertberichtigung zu Forderungen (PWB)|P
3700|Pensionsrückstellungen|P|*
3800|Steuerrückstellungen|P|*
3900|Sonstige Rückstellungen|P|*
4100|Anleihen|P
4210|Kurzfristige Bankverbindlichkeiten|P
4230|Mittelfristige Bankverbindlichkeiten|P
4250|Langfristige Bankverbindlichkeiten (Darlehen)|P|*
4300|Erhaltene Anzahlungen auf Bestellungen|P
4400|Verbindlichkeiten aus Lieferungen und Leistungen|P|*
4800|Umsatzsteuer|P|*
4830|Sonstige Verbindlichkeiten gegenüber Finanzbehörden|P|*
4840|Verbindlichkeiten gegenüber Sozialversicherungsträgern|P
4850|Verbindlichkeiten gegenüber Mitarbeitern|P
4890|Übrige sonstige Verbindlichkeiten|P|*
4900|Passive Jahresabgrenzung (PRAP)|P|*
5000|Umsatzerlöse für eigene Erzeugnisse|E|*
5001|Erlösberichtigungen|E
5050|Umsatzerlöse für andere eigene Leistungen|E
5100|Umsatzerlöse für Waren|E
5200|Bestandsveränderungen|E
5300|Aktivierte Eigenleistungen|E
5400|Nebenerlöse|E
5401|Miet- und Pachterträge|E|*
5410|Sonstige Erlöse (z. B. aus Anlagenabgängen)|E
5430|Andere sonstige betriebliche Erträge (z. B. Kursgewinne, Kassenüberschüsse)|E|*
5440|Erträge aus Werterhöhungen von Gegenständen des AV (Zuschreibungen)|E|*
5441|Erträge aus Zuschreibungen zum Umlaufvermögen|E
5450|Erträge aus der Auflösung oder Herabsetzung von Wertberichtigungen|E
5455|Erträge aus abgeschriebenen Forderungen|E|*
5460|Erträge aus dem Abgang von Vermögensgegenständen|E
5480|Erträge aus der Auflösung von Rückstellungen|E
5490|Periodenfremde Erträge|E|*
5500|Erträge aus Beteiligungen|E
5710|Zinserträge|E|*
5780|Erträge aus Wertpapieren des Umlaufvermögens|E
6000|Aufwendungen für Rohstoffe/Fertigungsmaterial|AW|*
6001|Bezugskosten (Rohstoffe)|AW
6002|Nachlässe (Rohstoffe)|AW
6010|Aufwendungen für Vorprodukte/Fremdbauteile|AW|*
6020|Aufwendungen für Hilfsstoffe|AW|*
6030|Aufwendungen für Betriebsstoffe/Verbrauchswerkzeuge|AW|*
6040|Aufwendungen für Verpackungsmaterial|AW
6050|Aufwendungen für Energie und Treibstoffe|AW|*
6060|Aufwendungen für Reparaturmaterial|AW
6080|Aufwendungen für Waren|AW
6100|Fremdleistungen für Erzeugnisse|AW
6140|Frachten und Fremdlager|AW
6150|Vertriebsprovisionen|AW|*
6160|Fremdinstandhaltung|AW|*
6200|Löhne|AW|*
6300|Gehälter|AW
6400|Arbeitgeberanteil zur Sozialversicherung|AW
6420|Beiträge zur Berufsgenossenschaft|AW|*
6440|Aufwendungen für Altersversorgung|AW
6520|Abschreibungen auf Sachanlagen|AW|*
6540|Abschreibungen auf geringwertige Wirtschaftsgüter|AW
6550|Außerplanmäßige Abschreibungen auf Sachanlagen|AW|*
6570|Unüblich hohe Abschreibungen auf Umlaufvermögen|AW
6700|Mietaufwendungen, Pachten|AW|*
6710|Leasingaufwendungen|AW
6730|Gebühren|AW
6750|Kosten des Geldverkehrs|AW
6770|Rechts- und Beratungskosten|AW|*
6800|Büromaterial|AW|*
6820|Portokosten|AW
6830|Kosten der Telekommunikation|AW
6850|Reisekosten|AW
6870|Werbung|AW|*
6900|Versicherungsbeiträge|AW|*
6930|Verluste aus Schadensfällen|AW
6940|Sonstige Aufwendungen (z. B. Kursverluste, Kassenfehlbeträge)|AW|*
6951|Abschreibungen auf Forderungen wegen Uneinbringlichkeit|AW|*
6952|Einstellung in Einzelwertberichtigung (EWB)|AW
6953|Einstellung in Pauschalwertberichtigung (PWB)|AW
6960|Verluste aus dem Abgang von Vermögensgegenständen|AW
6979|Anlagenabgänge (Restbuchwert bei Verkauf)|AW
6980|Zuführungen zu Rückstellungen für Gewährleistung|AW|*
6990|Periodenfremde Aufwendungen|AW|*
7020|Grundsteuer|AW|*
7030|Kraftfahrzeugsteuer|AW|*
7400|Abschreibungen auf Finanzanlagen|AW|*
7420|Abschreibungen auf Wertpapiere des Umlaufvermögens|AW
7510|Zinsaufwendungen|AW|*
7700|Gewerbesteuer|AW|*
7710|Körperschaftsteuer|AW
8000|Eröffnungsbilanzkonto (EBK)|AB
8010|Schlussbilanzkonto (SBK)|AB|*
8020|GuV-Konto (Gesamtkostenverfahren)|AB
`;

  const TYPE_NAMES = { A: 'Aktivkonto (Bestandskonto)', P: 'Passivkonto (Bestandskonto)', PR: 'Privatkonto (Unterkonto des Eigenkapitals)', AW: 'Aufwandskonto (Erfolgskonto)', E: 'Ertragskonto (Erfolgskonto)', AB: 'Abschlusskonto' };
  const CLASS_NAMES = ['0 Immaterielle Vermögensgegenstände und Sachanlagen', '1 Finanzanlagen', '2 Umlaufvermögen und aktive Rechnungsabgrenzung', '3 Eigenkapital und Rückstellungen', '4 Verbindlichkeiten und passive Rechnungsabgrenzung', '5 Erträge', '6 Betriebliche Aufwendungen', '7 Weitere Aufwendungen', '8 Ergebnisrechnungen', '9 Kosten- und Leistungsrechnung'];

  const list = [];
  const byNr = {};
  RAW.trim().split('\n').forEach(function (line) {
    const p = line.split('|');
    const a = { nr: p[0], name: p[1], type: p[2], core: p[3] === '*', cls: +p[0][0] };
    list.push(a); byNr[a.nr] = a;
  });

  /** Kontonummer aus Freitext lesen: "6940 Sonst. Aufw." -> "6940"; "44002" -> "44002" (Personenkonto) */
  function parseNr(input) {
    const m = String(input || '').match(/\d{4,5}/);
    return m ? m[0] : '';
  }
  /** Personenkonten (Kreditoren 440xx, Debitoren 240xx) auf das Sachkonto abbilden */
  function canonical(nr) {
    if (/^440\d\d$/.test(nr)) return '4400';
    if (/^240\d\d$/.test(nr)) return '2400';
    return nr;
  }
  function get(nr) { return byNr[canonical(nr)] || null; }
  function name(nr) { const a = get(nr); return a ? a.name : 'unbekanntes Konto'; }
  function label(nr) { const a = get(nr); return a ? nr + ' ' + a.name : nr; }
  /** Wo steht ein Zugang / eine Mehrung? */
  function increaseSide(type) { return (type === 'A' || type === 'AW' || type === 'PR') ? 'S' : 'H'; }
  function search(q, limit) {
    q = String(q || '').trim().toLowerCase();
    if (!q) return [];
    const res = list.filter(function (a) { return a.nr.indexOf(q) === 0 || a.name.toLowerCase().indexOf(q) >= 0; });
    res.sort(function (x, y) { return (y.core - x.core) || (x.nr < y.nr ? -1 : 1); });
    return res.slice(0, limit || 8);
  }
  /** Erklärt in einfachen Worten, warum ein Konto auf einer Seite steht. */
  function sideReason(nr, side) {
    const a = get(nr);
    if (!a) return 'Das Konto ' + nr + ' kenne ich nicht – prüfe die Nummer im Kontenrahmen.';
    const inc = increaseSide(a.type);
    const t = a.type;
    const what = side === inc ? 'nimmt zu' : 'nimmt ab';
    let base = a.nr + ' ' + a.name + ' ist ein ' + TYPE_NAMES[t] + '. ';
    if (t === 'A') base += 'Aktivkonten stehen links in der Bilanz – deshalb steht ihr Anfangsbestand und jede Mehrung im Soll, jede Minderung im Haben.';
    else if (t === 'P') base += 'Passivkonten stehen rechts in der Bilanz – deshalb stehen Anfangsbestand und Mehrung im Haben, Minderung im Soll.';
    else if (t === 'AW') base += 'Aufwand mindert das Eigenkapital. Das Eigenkapital nimmt im Soll ab – deshalb wird Aufwand im Soll gebucht (Korrekturen/Erstattungen im Haben).';
    else if (t === 'E') base += 'Ertrag erhöht das Eigenkapital. Das Eigenkapital nimmt im Haben zu – deshalb wird Ertrag im Haben gebucht (Minderungen im Soll).';
    else if (t === 'PR') base += 'Privatentnahmen mindern das Eigenkapital – deshalb stehen sie im Soll des Privatkontos.';
    else base += 'Abschlusskonten nehmen die Salden der anderen Konten auf.';
    return base + ' Hier steht es im ' + (side === 'S' ? 'Soll' : 'Haben') + ', d. h. es ' + what + '.';
  }

  RW.Accounts = { list: list, byNr: byNr, get: get, name: name, label: label, parseNr: parseNr, canonical: canonical, increaseSide: increaseSide, search: search, sideReason: sideReason, TYPE_NAMES: TYPE_NAMES, CLASS_NAMES: CLASS_NAMES };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
