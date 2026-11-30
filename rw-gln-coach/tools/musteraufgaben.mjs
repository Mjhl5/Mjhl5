#!/usr/bin/env node
// Musteraufgaben Kapitel 5 zum Abschreiben: „Wenn das passiert → buchst du das“, je Fall eine ähnliche Aufgabe mit Lösung
// und die Prüfungsaufgaben, in denen der Fall vorkam. Zahlen und Lösungen kommen aus den Aufgaben-Generatoren der App
// (getestet) bzw. aus den gespeicherten Originalaufgaben; die Regeln aus den Tafel-Lektionen.
//   docs/Musteraufgaben-Kapitel5.html  und  docs/Musteraufgaben-Kapitel5.pdf
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
global.localStorage = { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const RW = require(path.join(ROOT, 'tests/load.js')).load();
const { U, Accounts: A, Gen: G, Tasks, K5T: T } = RW;
const { bk, num, ch, tx } = G.parts;
const n = (x, d) => U.num(x, d === undefined ? 2 : d);
const esc = s => String(s).replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/<(?![a-zA-Z\/!])/g, '&lt;');

/* ---------- Beispiele aus den Generatoren (feste Startwerte → immer dieselben Zahlen) ---------- */
function gen(gid, lv, pred, label) {
  for (let s = 1; s < 40000; s++) { const t = G.make(gid, lv, s); if (!pred || pred(t)) return t; }
  throw new Error('kein Beispiel gefunden: ' + (label || gid));
}
const bookings = t => t.parts.filter(p => p.type === 'booking');
const hasAcc = (t, nr, side) => bookings(t).some(p => p.sol[0].some(l => l[1] === nr && (!side || l[0] === side)));
const roundAll = (t, step) => bookings(t).every(p => p.sol[0].every(l => Math.abs(l[2] / step - Math.round(l[2] / step)) < 1e-9));
const textHas = (t, s) => String(t.text).indexOf(s) >= 0;
/** Sammelt alle Varianten eines Theorie-Generators: Frage → richtige Antwort */
function collect(gid, lv, max) {
  const seen = new Map();
  for (let s = 1; s < (max || 4000); s++) { const t = G.make(gid, lv, s); const p = t.parts[0]; if (!seen.has(t.text)) seen.set(t.text, p.type === 'choice' ? p.options[p.answer] : p.answer); }
  return [...seen.entries()];
}

/* ---------- Darstellung ---------- */
function bookingTable(lines) {
  if (!lines || !lines.length) return '<p class="nob">Keine Buchung.</p>';
  const S = lines.filter(l => l[0] === 'S'), H = lines.filter(l => l[0] === 'H'), rows = Math.max(S.length, H.length);
  let h = '<table class="bs"><thead><tr><th>Soll</th><th class="r">€</th><th>Haben</th><th class="r">€</th></tr></thead><tbody>';
  for (let i = 0; i < rows; i++) h += '<tr><td>' + (S[i] ? '<b>' + S[i][1] + '</b> ' + A.name(S[i][1]) : '') + '</td><td class="r">' + (S[i] ? n(S[i][2]) : '') + '</td><td>' + (H[i] ? '<b>' + H[i][1] + '</b> ' + A.name(H[i][1]) : '') + '</td><td class="r">' + (H[i] ? n(H[i][2]) : '') + '</td></tr>';
  return h + '</tbody></table>';
}
const compact = lines => !lines || !lines.length ? 'keine Buchung' : lines.filter(l => l[0] === 'S').map(l => l[1] + ' ' + n(l[2])).join(' / ') + ' an ' + lines.filter(l => l[0] === 'H').map(l => l[1] + ' ' + n(l[2])).join(' / ');
function gridTable(p, sol) {
  let h = '<table class="gt"><thead><tr><th></th>' + p.cols.map(c => '<th class="r">' + c + '</th>').join('') + '</tr></thead><tbody>';
  p.rows.forEach(r => { h += '<tr><td>' + r.label + '</td>' + r.cells.map(c => '<td class="r">' + (c.given !== undefined && c.given !== '' ? (typeof c.given === 'number' ? n(c.given, c.dec) : c.given) : c.answer !== undefined ? (sol ? '<b>' + n(c.answer, c.dec) + '</b>' : '…') : '') + '</td>').join('') + '</tr>'; });
  return h + '</tbody></table>';
}
function partQuestion(p) {
  if (p.type === 'grid') return '<li>' + p.label + gridTable(p, false) + '</li>';
  return '<li>' + p.label + (p.type === 'booking' ? ' – <i>Buchungssatz</i>' : p.type === 'number' ? ' – <i>berechnen</i>' : '') + '</li>';
}
function partAnswer(p) {
  if (p.type === 'booking') return '<div class="ans"><div class="al">' + p.label + '</div>' + bookingTable(p.sol[0]) + '</div>';
  if (p.type === 'number') return '<div class="ans"><span class="al">' + p.label + ':</span> <b>' + n(p.answer, p.dec) + (p.unit ? ' ' + p.unit : '') + '</b></div>';
  if (p.type === 'choice') return '<div class="ans"><span class="al">' + p.label + ':</span> <b>' + p.options[p.answer] + '</b>' + (p.why ? ' – ' + p.why : '') + '</div>';
  if (p.type === 'text') return '<div class="ans"><span class="al">' + p.label + ':</span> ' + p.model + '</div>';
  if (p.type === 'grid') return '<div class="ans"><div class="al">' + p.label + '</div>' + gridTable(p, true) + '</div>';
  return '';
}
function examRef(id) {
  const t = Tasks.byId[id]; if (!t) throw new Error('Originalaufgabe fehlt: ' + id);
  const sol = t.parts.map(p => {
    const lab = p.label.replace(/<[^>]+>/g, '');
    if (p.type === 'booking') return lab + ': <b>' + compact(p.sol[0]) + '</b>';
    if (p.type === 'number') return lab + ': <b>' + n(p.answer, p.dec) + (p.unit ? ' ' + p.unit : '') + '</b>';
    if (p.type === 'choice') return lab + ': <b>' + p.options[p.answer] + '</b>';
    if (p.type === 'text') return lab + ': ' + p.model;
    return lab + ': siehe Tabelle';
  });
  const warn = /keine amtliche Lösung/.test(t.source) ? ' <span class="muted">(Lösung selbst erstellt, nicht amtlich)</span>' : /rekonstruiert/.test(t.source) ? ' <span class="muted">(Text rekonstruiert)</span>' : '';
  return '<div class="ex"><div class="ext">📝 ' + t.title + warn + '</div><ul>' + sol.map(s => '<li>' + s + '</li>').join('') + '</ul></div>';
}

/* ---------- Eigene Beispiele (nach den Prüfungen 2023–2025 und dem Tafelbild „Anschaffungskosten“) ---------- */
function akMaschine() {
  const list = 40000, rab = U.r2(list * 0.05), nk = 1000, net = U.r2(list - rab + nk), ust = U.r2(net * 0.19), brutto = U.r2(net + ust);
  const skB = U.r2(brutto * 0.02), skN = U.r2(net * 0.02), skU = U.r2(skB - skN), pay = U.r2(brutto - skB);
  const gN = 500, gU = U.r2(gN * 0.19), gB = U.r2(gN + gU), ak = U.r2(net - skN - gN), afa = U.r2(ak / 8), afa1 = U.r2(afa * 9 / 12);
  return { title: 'Anschaffungskosten einer Maschine', text: 'Wir kaufen am 10.04. eine Fertigungsmaschine auf Ziel (Kreditor 44001). Rechnung: Maschine ' + n(list) + ' € netto abzüglich 5 % Rabatt, Transport und Montage ' + n(nk) + ' € netto, zuzüglich 19 % USt; zahlbar innerhalb von 10 Tagen mit 2 % Skonto, sonst 30 Tage netto. Am 18.04. überweisen wir unter Abzug von Skonto. Am 20.05. erhalten wir wegen eines Lackschadens eine Gutschrift über ' + n(gN) + ' € + 19 % USt; der Betrag wird uns überwiesen. Nutzungsdauer 8 Jahre, linear.',
    parts: [bk('a) Eingangsrechnung am 10.04.', [['S', '0700', net], ['S', '2600', ust], ['H', '44001', brutto]]),
      bk('b) Zahlung mit Skonto am 18.04.', [['S', '44001', brutto], ['H', '0700', skN], ['H', '2600', skU], ['H', '2800', pay]]),
      bk('c) Gutschrift am 20.05. (Rechnung ist schon bezahlt)', [['S', '24001', gB], ['H', '0700', gN], ['H', '2600', gU]]),
      bk('d) Eingang der Gutschrift per Bank', [['S', '2800', gB], ['H', '24001', gB]]),
      num('e) Anschaffungskosten', ak), num('f) Abschreibung im 1. Jahr (April–Dezember = 9 Monate)', afa1),
      bk('g) Buchung der Abschreibung am 31.12.', [['S', '6520', afa1], ['H', '0700', afa1]])],
    explain: 'Netto: ' + n(list) + ' − 5 % Rabatt ' + n(rab) + ' + Transport/Montage ' + n(nk) + ' = ' + n(net) + ' €; USt ' + n(ust) + ' €; brutto ' + n(brutto) + ' €. Skonto 2 %: ' + n(skB) + ' € brutto = ' + n(skN) + ' € netto (mindert die AK → 0700 im Haben) + ' + n(skU) + ' € Vorsteuerkorrektur; überwiesen ' + n(pay) + ' €. AK = ' + n(net) + ' − ' + n(skN) + ' − ' + n(gN) + ' = <b>' + n(ak) + ' €</b>. AfA pro Jahr ' + n(ak) + ' ÷ 8 = ' + n(afa) + ' €; im 1. Jahr × 9/12 = ' + n(afa1) + ' €.' };
}
function akGrundstueck() {
  const kp = 200000, no = 2000, noU = U.r2(no * 0.19), gb = 1000, gre = U.r2(kp * 0.065), gst = 300, ak = kp + no + gb + gre;
  return { title: 'Anschaffungskosten eines Grundstücks', text: 'Wir kaufen ein unbebautes Grundstück für ' + n(kp) + ' € (der Kauf ist schon gebucht). Dazu kommen: Notarrechnung ' + n(no) + ' € + 19 % USt (auf Ziel), Grundbuchkosten der Gerichtskasse ' + n(gb) + ' € (ohne USt, sofort per Bank), Grunderwerbsteuer 6,5 % vom Kaufpreis (sofort per Bank) und die Grundsteuer für das laufende Jahr ' + n(gst) + ' € (per Bank).',
    parts: [bk('a) Notarrechnung', [['S', '0500', no], ['S', '2600', noU], ['H', '4400', no + noU]]), bk('b) Grundbuchkosten', [['S', '0500', gb], ['H', '2800', gb]]),
      bk('c) Grunderwerbsteuer', [['S', '0500', gre], ['H', '2800', gre]]), bk('d) Grundsteuer', [['S', '7020', gst], ['H', '2800', gst]]), num('e) Anschaffungskosten des Grundstücks', ak)],
    explain: 'Notar, Grundbuch und Grunderwerbsteuer sind Anschaffungsnebenkosten → 0500. Nicht dazu: die Vorsteuer (holen wir vom Finanzamt zurück) und die jährliche Grundsteuer (laufender Aufwand 7020). AK = ' + n(kp) + ' + ' + n(no) + ' + ' + n(gb) + ' + ' + n(gre) + ' = <b>' + n(ak) + ' €</b>.' };
}

/* ---------- Die Fälle ---------- */
const nwp = gen('bew-av', 1, t => textHas(t, 'unbebautes') && textHas(t, 'dauerhaft</b>'), 'NWP dauerhaft');
{ const ak = U.parseNum ? null : null; const m = /Anschaffungskosten ([\d.]+,\d\d) €/.exec(nwp.text); const akv = +m[1].replace(/\./g, '').replace(',', '.'); const d = U.r2(akv - nwp.parts[0].answer); nwp.parts.push(bk('Buchung am 31.12.', [['S', '6550', d], ['H', '0500', d]])); }

const TOPICS = [
  { id: 'lg5-av', cases: [
    { t: 'Anlage gekauft: Anschaffungskosten ermitteln', sign: 'Rechnung über eine Maschine/Anlage, Transport, Montage, Rabatt, Skonto, Gutschrift wegen Mangel, „aktivierungspflichtige Anschaffungskosten“', task: akMaschine(), exams: ['o-24-2', 'o-25-23', 'o-23-2'],
      rule: 'AK = Kaufpreis (netto) + Nebenkosten − Rabatt − Skonto (netto) − Gutschrift (netto). Skonto netto = Skonto brutto ÷ 1,19. Gutschrift <b>vor</b> der Zahlung → 4400 im Soll; <b>nach</b> der Zahlung → Forderung 2400 (Debitor).' },
    { t: 'Grundstück gekauft: Nebenkosten', sign: 'Grundstück, Notar, Grundbuch, Grunderwerbsteuer, Grundsteuer', task: akGrundstueck(), exams: ['o-25-2'],
      rule: 'Notar + Grundbuch + Grunderwerbsteuer gehören zu den AK. Grundsteuer = laufender Aufwand (7020). Vorsteuer nie in die AK.' },
    { t: 'Wert gesunken: dauerhaft oder nur vorübergehend? (gemildertes NWP)', sign: '„Wertminderung voraussichtlich dauerhaft“ (Bodenverunreinigung, Wasserschaden, technischer Fortschritt) oder „vorübergehend“', task: nwp, exams: [],
      rule: 'Sachanlagen: abschreiben nur bei <b>dauerhafter</b> Wertminderung (außerplanmäßig 6550 an Anlagekonto). Nur vorübergehend → keine Abschreibung, Ansatz bleibt AK.' },
    { t: 'Planmäßige + außerplanmäßige Abschreibung', sign: 'Nutzungsdauer, linear, „am Ende des 3. Jahres nur noch … wert“, Nachfolgemodell', task: gen('bew-av', 3, t => roundAll(t, 500), 'AfA'), exams: ['o-339'],
      rule: 'Erst planmäßig (6520), dann den Rest bis zum niedrigeren Wert außerplanmäßig (6550). Zeitanteilig: AK ÷ Nutzungsdauer × Monate/12 (Kaufmonat zählt mit).' },
    { t: 'Aktien/Wertpapiere des Anlagevermögens', sign: 'Aktienpaket, Kurswert am Ende von Jahr 1, 2, 3', task: gen('bew-av', 2, null, 'Wertpapiere'), exams: ['o-337'],
      rule: 'Finanzanlagen: Abschreibung auch bei vorübergehender Wertminderung möglich. Steigt der Wert wieder → zuschreiben (Wertaufholung), aber <b>höchstens bis zu den AK</b>. Wenn gebucht werden soll: Abschreibung 7400 an 1500, Zuschreibung 1500 an 5440 (beide Konten laut IKR-Blatt).' }] },
  { id: 'lg5-abgr', cases: [
    { t: 'Aufwand gehört ins alte Jahr – wir zahlen erst im neuen Jahr', sign: 'Miete/Zinsen/Strom für Dezember „wird erst im Januar bezahlt“, „nachträglich“', task: gen('abgr-aufwand', 1, t => hasAcc(t, '6700'), 'Aufwand alt'), exams: [],
      rule: '31.12.: <b>Aufwand an 4890</b> · Zahlung: <b>4890 an 2800</b> (kein neuer Aufwand!)' },
    { t: 'Wie oben, aber mit Rechnung (Vorsteuer)', sign: 'Provision/Wartung + 19 % USt, „die Rechnung liegt bereits am 31.12. vor“', task: gen('abgr-aufwand', 3, t => textHas(t, 'liegt bereits') && hasAcc(t, '6150'), 'mit Rechnung'), exams: ['o-25-32'],
      rule: 'Regel deines Lehrers: <b>Rechnung da → Steuer ja // Rechnung nein → Steuer nein.</b> Rechnung da: 31.12. Aufwand + 2600 an 4890 (brutto).' },
    { t: 'Wie oben, aber noch keine Rechnung', sign: '„Am 31.12. liegt noch keine Rechnung vor“', task: gen('abgr-aufwand', 3, t => textHas(t, 'keine</b>'), 'ohne Rechnung'), exams: [],
      rule: 'Keine Rechnung: 31.12. nur netto (Aufwand an 4890); die Vorsteuer kommt erst bei der Zahlung dazu (4890 + 2600 an 2800).' },
    { t: 'Zeitraum über den Jahreswechsel – nur den Anteil!', sign: 'Zinsen für November bis Januar/Februar, „am Ende des Zeitraums nachträglich“', task: gen('abgr-aufwand', 2, null, 'Anteil Aufwand'), exams: ['o-24-32'],
      rule: '31.12.: nur der Anteil des alten Jahres (Aufwand an 4890). Zahlung: 4890 (alter Anteil) + Aufwand (neuer Anteil) an 2800 (ganzer Betrag).' },
    { t: 'Ertrag gehört ins alte Jahr – Geld kommt erst im neuen Jahr', sign: 'Mieter zahlt Dezembermiete erst im Januar, Zinsen für ein von uns gewährtes Darlehen kommen später', task: gen('abgr-ertrag', 1, t => hasAcc(t, '5401'), 'Ertrag alt'), exams: ['o-23-41'],
      rule: '31.12.: <b>2690 an Ertrag</b> · Zahlungseingang: <b>2800 an 2690</b>' },
    { t: 'Ertrag über den Jahreswechsel – nur den Anteil', sign: 'Geldanlage/Darlehen über den Jahreswechsel, Zinsen „am Ende“ ausgezahlt', task: gen('abgr-ertrag', 2, null, 'Anteil Ertrag'), exams: ['o-23-42', 'o-25-31'],
      rule: '31.12.: 2690 an 5710 (Anteil altes Jahr). Zahlung: 2800 (ganzer Betrag) an 2690 (alter Anteil) / 5710 (neuer Anteil). Zinsen: Kapital × Zinssatz × Monate/12.' }] },
  { id: 'lg5-rst', cases: [
    { t: 'Rückstellung bilden (31.12.)', sign: 'Höhe und/oder Zeitpunkt <b>ungewiss</b>, „geschätzt“, „Kostenvoranschlag“, „ist von … auszugehen“, Prozess, Garantie, Gewerbesteuernachzahlung, unterlassene Instandhaltung', task: gen('rst', 1, t => hasAcc(t, '7700') && roundAll(t, 1000), 'Bildung'), exams: ['o-fos14-34'],
      rule: '<b>Aufwand an 3700/3800/3900</b> (3700 Pensionen · 3800 Steuern · 3900 Sonstige). Immer <b>netto</b> (ohne USt).' },
    { t: 'Auflösung: zu hoch geschätzt (Fall 1)', sign: 'Zahlung ist <b>kleiner</b> als die Rückstellung', task: gen('rst', 2, t => /Fall 1/.test(t.title) && roundAll(t, 100), 'Fall 1'), exams: ['o-25-33'],
      rule: '3x00 an 2800 + <b>an 5490</b> Periodenfremde Erträge (Rest).' },
    { t: 'Auflösung: genau richtig (Fall 2)', sign: 'Zahlung = Rückstellung', task: gen('rst', 2, t => /Fall 2/.test(t.title), 'Fall 2'), exams: [],
      rule: '3x00 an 2800.' },
    { t: 'Auflösung: zu niedrig geschätzt (Fall 3)', sign: 'Zahlung ist <b>größer</b> als die Rückstellung', task: gen('rst', 2, t => /Fall 3/.test(t.title) && roundAll(t, 100), 'Fall 3'), exams: ['o-24-34'],
      rule: '3x00 + <b>6990</b> Periodenfremde Aufwendungen an 2800.' },
    { t: 'Auflösung mit Rechnung und Vorsteuer', sign: 'Rechnung kommt im neuen Jahr: „… netto zuzüglich 19 % USt“', task: gen('rst', 3, t => hasAcc(t, '6990') && textHas(t, 'Rechtsanwalts') && roundAll(t, 1), 'Rückstellung mit Rechnung'), exams: ['o-fos14-33', 'o-23-43'],
      rule: 'Rückstellung (netto) auflösen, Vorsteuer aus der Rechnung dazu; Gegenkonto 4400 (auf Ziel) oder 2800 (sofort bezahlt). Differenz netto → 5490 oder 6990.' }] },
  { id: 'lg5-fw', cases: [
    { t: 'Fremdwährungsschuld ≤ 1 Jahr – Euro-Wert gesunken', sign: 'Einkauf in USD/CHF/CZK auf Ziel (30/60 Tage), DKMK beim Zugang und am 31.12.', task: gen('fw-kurz', 3, t => hasAcc(t, '5430') && /USD/.test(t.text), 'FW Gewinn'), exams: ['o-24-4', 'o-fos15-422', 'o-fos14-4'],
      rule: 'Euro = Fremdwährung ÷ Kurs. ≤ 1 Jahr: <b>immer der Wert am 31.12.</b> Gesunken → nicht realisierter Gewinn: <b>4400 an 5430</b>, Imparitätsprinzip <b>durchbrochen</b>.' },
    { t: 'Fremdwährungsschuld ≤ 1 Jahr – Euro-Wert gestiegen', sign: 'wie oben, aber der Euro-Betrag am 31.12. ist höher', task: gen('fw-kurz', 2, t => hasAcc(t, '6940') && /USD/.test(t.text), 'FW Verlust'), exams: [],
      rule: 'Gestiegen → nicht realisierter Verlust: <b>6940 an 4400</b>, Imparitätsprinzip <b>gewahrt</b>.' },
    { t: 'Darlehen in Fremdwährung > 1 Jahr – Euro-Wert gestiegen', sign: 'Darlehen, Laufzeit 5 Jahre, 4250', task: gen('fw-lang', 2, t => hasAcc(t, '6940'), 'FW lang hoch'), exams: [],
      rule: '> 1 Jahr: <b>Höchstwertprinzip</b> – der höhere Wert. Gestiegen → <b>6940 an 4250</b> (Differenz).' },
    { t: 'Darlehen in Fremdwährung > 1 Jahr – Euro-Wert gesunken', sign: 'wie oben, Euro-Wert am 31.12. niedriger', task: gen('fw-lang', 2, t => !hasAcc(t, '6940'), 'FW lang runter'), exams: [],
      rule: 'Gesunken → der alte, höhere Wert bleibt → <b>keine Buchung</b> (nicht realisierte Gewinne dürfen nicht ausgewiesen werden).' },
    { t: 'Zinsen für ein Fremdwährungsdarlehen am 31.12.', sign: 'Zinssatz % p. a., Zinsen aufgelaufen, erst im neuen Jahr gezahlt', task: gen('fw-lang', 3, null, 'FW Zinsen'), exams: [],
      rule: 'Zinsen = Betrag × % × Monate/12 ÷ DKMK am 31.12. → <b>7510 an 4890</b>.' }] },
  { id: 'lg5-rap', cases: [
    { t: 'Wir haben im Voraus bezahlt (ARAP)', sign: 'Versicherung, Kfz-Steuer, Miete „für 12 Monate im Voraus“ überwiesen, ein Teil gehört ins neue Jahr', task: gen('rap-aktiv', 2, t => roundAll(t, 100), 'ARAP'), exams: ['o-24-31'],
      rule: 'Zahlung: Aufwand an 2800. 31.12.: <b>2900 an Aufwand</b> (Anteil neues Jahr). 01.01.: Aufwand an 2900.' },
    { t: 'ARAP sofort bei der Zahlung abgrenzen', sign: '„so buchen, dass die Abgrenzung sofort berücksichtigt wird“', task: gen('rap-aktiv', 3, t => roundAll(t, 100), 'ARAP sofort'), exams: [],
      rule: 'Aufwand (Anteil altes Jahr) + 2900 (Anteil neues Jahr) an 2800.' },
    { t: 'Wir haben Geld im Voraus bekommen (PRAP)', sign: 'Miete/Pacht/Zinsen „im Voraus erhalten“, Januarmiete schon im Dezember', task: gen('rap-passiv', 2, t => roundAll(t, 100), 'PRAP'), exams: ['o-24-33'],
      rule: 'Eingang: 2800 an Ertrag. 31.12.: <b>Ertrag an 4900</b> (Anteil neues Jahr). 01.01.: 4900 an Ertrag.' },
    { t: 'PRAP sofort beim Zahlungseingang', sign: '„Abgrenzung sofort berücksichtigen“', task: gen('rap-passiv', 3, t => roundAll(t, 100), 'PRAP sofort'), exams: [],
      rule: '2800 an Ertrag (Anteil altes Jahr) / 4900 (Anteil neues Jahr).' },
    { t: 'Rückwärts: Geschäftsfall zum Buchungssatz', sign: '„Geben Sie den zugrunde liegenden Geschäftsfall an“', task: gen('rap-reverse', 2, t => textHas(t, '4900') && /Miete/.test(t.parts[0].options[t.parts[0].answer]) && roundAll({ parts: [] }, 1) && !/[1-9]\d,\d\d|\b\d{3},/.test(t.text.replace(/\d{1,3}(\.\d{3})*,00/g, '')), 'rückwärts'), exams: ['o-fos15-32'],
      rule: 'Bank im Soll → wir bekommen Geld; 4900 → ein Teil ist Ertrag des neuen Jahres (im Voraus erhalten). Bank im Haben + 2900 → wir haben im Voraus bezahlt.' }] },
  { id: 'lg5-uv', cases: [
    { t: 'Einfacher gewogener Durchschnitt', sign: 'Anfangsbestand + Zugänge mit verschiedenen Preisen, Inventurbestand, Tageswert', task: gen('bew-uv-einfach', 2, null, 'einfach Ø'), exams: ['o-23-3'],
      rule: 'Ø-AK = Gesamtwert (AB + Zugänge) ÷ Gesamtmenge (AB + Zugänge). Dann <b>strenges NWP</b>: niedrigerer Wert aus Ø-AK und Tageswert × Inventurmenge.' },
    { t: 'Permanente Durchschnittsbewertung', sign: 'Zugänge und Abgänge der Reihe nach, „permanent“', task: gen('bew-uv-perm', 2, null, 'permanent'), exams: ['o-fos15-perm'],
      rule: 'Nach jedem Zugang neuer Ø = Wert ÷ Menge. Abgänge mit dem Ø, der gerade gilt.' },
    { t: 'Strenges NWP und Wertaufholung im Umlaufvermögen', sign: 'Heizöl/Rohstoffe, Marktpreis gesunken, im nächsten Jahr wieder gestiegen', task: gen('bew-uv-nwp', 2, null, 'UV NWP'), exams: [],
      rule: 'Umlaufvermögen: <b>immer</b> der niedrigere Wert (auch wenn nur vorübergehend). Steigt der Preis wieder → zuschreiben, höchstens bis zu den AK.' },
    { t: 'Abschreibung der Vorräte buchen', sign: 'Sollbestand, „Bewertung nach dem strengen Niederstwertprinzip“', task: gen('sollist', 2, t => textHas(t, 'strengen Niederstwert') && hasAcc(t, '6000'), 'NWP buchen'), exams: [],
      rule: 'Aufwandskonto an Bestandskonto (z. B. <b>6000 an 2000</b>) mit der Differenz.' }] },
  { id: 'lg5-ford', cases: [
    { t: 'Kunde in Insolvenz → Forderung zweifelhaft', sign: '„Insolvenzverfahren beantragt/eröffnet“, „rechnet nicht mehr sicher mit dem Eingang“', task: gen('ford', 1, t => roundAll(t, 1), 'zweifelhaft'), exams: [],
      rule: 'Umbuchen mit dem <b>Bruttobetrag</b>: <b>2470 an 2400</b>. Die USt wird jetzt noch nicht berichtigt. Drei Gruppen: einwandfrei, zweifelhaft, uneinbringlich.' },
    { t: 'Forderung fällt ganz aus', sign: '„uneinbringlich“, „Insolvenzverfahren mangels Masse abgewiesen“', task: gen('ford', 2, t => !hasAcc(t, '2800') && roundAll(t, 1), 'Totalausfall'), exams: [],
      rule: '<b>6951 (netto) + 4800 (USt) an 2470 (brutto)</b>. Netto = brutto ÷ 1,19.' },
    { t: 'Insolvenzquote: ein Teil kommt noch', sign: '„Quote … %“, „Nachlass von … %“, Rest geht auf dem Bankkonto ein', task: gen('ford', 2, t => hasAcc(t, '2800') && roundAll(t, 0.01), 'Quote'), exams: ['o-23-5', 'o-25-4'],
      rule: '2800 (Zahlung brutto) + 6951 (Ausfall netto) + 4800 (USt auf den Ausfall) an 2470 (ganze Forderung brutto).' },
    { t: 'Geld kommt doch noch auf eine abgeschriebene Forderung', sign: '„bereits als uneinbringlich abgeschrieben“, „unerwartet“', task: gen('ford', 3, null, 'abgeschrieben'), exams: [],
      rule: '<b>2800 an 5455 (netto) / 4800 (USt)</b> – die USt-Schuld lebt wieder auf.' }] },
  { id: 'lg5-sollist', cases: [
    { t: 'Kassendifferenzen (ohne Beleg)', sign: 'Inventur: Kasse zu viel oder zu wenig, „kein Nachweis durch Belege“', task: gen('sollist', 3, t => roundAll(t, 100), 'Kasse'), exams: [],
      rule: 'Fehlbetrag: <b>6940 an 2880</b>. Überschuss: <b>2880 an 5430</b>. Zwei Fälle nie verrechnen.' },
    { t: 'Privatentnahme nicht gebucht', sign: '„Eine Privatentnahme wurde nicht gebucht“', task: gen('sollist', 2, t => hasAcc(t, '3001'), 'privat'), exams: [],
      rule: '<b>3001 an 2880</b>.' },
    { t: 'Materialentnahmeschein nicht gebucht', sign: '„Ein Materialentnahmeschein wurde nicht gebucht“', task: gen('sollist', 2, t => textHas(t, 'Materialentnahmeschein'), 'MES'), exams: [],
      rule: 'Verbrauch nachbuchen: Aufwand an Bestand (z. B. 6020 an 2020).' },
    { t: 'Falsches Konto gebucht', sign: '„irrtümlich auf dem Konto … gebucht“', task: gen('fehlbuchung', 3, t => roundAll(t, 100), 'Fehlbuchung'), exams: [],
      rule: 'Storno (falsche Buchung umdrehen) + Neubuchung – oder in einem Satz: <b>richtiges Konto an falsches Konto</b>.' }] }
];

/* ---------- Theorie: Fragen mit Musterantwort (alle Varianten der App) ---------- */
const THEORY = [
  { id: 'lg5-rst', t: 'Rückstellung, sonstige Verbindlichkeit oder PRAP?', rows: collect('rst-theorie', 1) },
  { id: 'lg5-fw', t: 'Regeln zur Schuldenbewertung', rows: collect('fw-regeln', 1) },
  { id: 'lg5-grunds', t: 'Welcher Bewertungsgrundsatz?', rows: collect('grunds', 1, 6000) },
  { id: 'lg5-ja', t: 'Jahresabschluss (5.1)', rows: collect('ja', 1) },
  { id: 'lg5-bilanz', t: 'Rücklagen (5.5)', rows: collect('bilanz', 2) },
  { id: 'lg5-bilanz', t: 'Wo steht das Konto in der Bilanz? (kleine KapG)', rows: collect('bilanz', 1).map(([q, a]) => [q.replace(/^Unter welchem Bilanzposten steht der Saldo des Kontos /, '').replace(/\?$/, ''), a]) },
  { id: 'lg5-guv', t: 'GuV-Gliederung (5.6)', rows: collect('guv', 1) }
];
const SATZE = [
  ['Fremdwährung ≤ 1 Jahr begründen (Lehrer-Lösung FOS 2014/2015)', '„Bei Restlaufzeiten bis zu einem Jahr ist die Fremdwährungsverbindlichkeit zum Devisenkassamittelkurs am Abschlussstichtag zu bewerten. Dadurch entsteht ein nicht realisierter Gewinn – das Imparitätsprinzip wurde durchbrochen.“ (Bei einem Verlust: „… nicht realisierter Verlust – das Imparitätsprinzip wird gewahrt.“)'],
  ['Fremdwährung > 1 Jahr begründen', '„Bei Restlaufzeiten über einem Jahr gilt das Höchstwertprinzip: Von Zugangswert und Wert am Abschlussstichtag ist der höhere anzusetzen.“'],
  ['Rückstellung oder sonstige Verbindlichkeit? (Merke S. 12)', '„Bei sonstigen Verbindlichkeiten sind Fälligkeit und Höhe bekannt, bei Rückstellungen ist die Fälligkeit ungewiss und die Höhe muss geschätzt werden.“'],
  ['Zeitliche Abgrenzung erklären (Lehrer-Lösung 5.2.2)', (Tasks.byId['o-za-bc'] || { parts: [] }).parts.filter(p => p.type === 'text').map(p => '„' + p.model + '“').join(' ') || ''],
  ['Imparitätsprinzip', '„Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden.“'],
  ['Gemildertes / strenges NWP', 'Anlagevermögen: gemildertes NWP – abschreiben nur bei dauerhafter Wertminderung (Ausnahme Finanzanlagen). Umlaufvermögen: strenges NWP – immer der niedrigere Wert aus AK und Tageswert.'],
  ['Realisationsprinzip / Obergrenze AK', 'Gewinne dürfen erst ausgewiesen werden, wenn sie realisiert sind (z. B. beim Verkauf) – deshalb sind die Anschaffungskosten die Obergrenze, auch bei der Wertaufholung.']
];

/* ---------- Seite bauen ---------- */
const DAY = 'Dienstag, 1.12.2026';
let caseNo = 0;
const topicTitle = id => { const t = RW.Topics.byId[id]; return t.ch + ' ' + t.title; };
const order = T.topics().map(t => t.id);
const sorted = TOPICS.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const MASTER = [
  ['Aufwand gehört ins alte Jahr, Zahlung erst im neuen Jahr (Betrag bekannt)', 'Aufwand an <b>4890</b>', '4890 an 2800'],
  ['Ertrag gehört ins alte Jahr, Geld kommt erst im neuen Jahr', '<b>2690</b> an Ertrag', '2800 an 2690'],
  ['Wir haben im Voraus <b>bezahlt</b>, Aufwand gehört (teilweise) ins neue Jahr', '<b>2900</b> an Aufwand', '01.01.: Aufwand an 2900'],
  ['Wir haben im Voraus Geld <b>bekommen</b>, Ertrag gehört (teilweise) ins neue Jahr', 'Ertrag an <b>4900</b>', '01.01.: 4900 an Ertrag'],
  ['Aufwand des alten Jahres, Höhe/Zeitpunkt <b>ungewiss</b> (geschätzt)', 'Aufwand an <b>3700/3800/3900</b> (netto)', 'zu hoch: 3x00 an 2800 / <b>5490</b> · genau: 3x00 an 2800 · zu niedrig: 3x00 / <b>6990</b> an 2800'],
  ['Mit Rechnung und USt', 'Rechnung da → 2600 schon am 31.12. (4890 brutto)', 'keine Rechnung → 2600 erst bei Zahlung'],
  ['Anlage gekauft', '0xxx + 2600 an 4400', 'Skonto: 4400 an 0xxx (netto) / 2600 / 2800 · AK = Preis + Nebenkosten − Minderungen (netto)'],
  ['Sachanlage <b>dauerhaft</b> weniger wert', '<b>6550</b> an Anlagekonto (planmäßig: 6520)', 'nur vorübergehend → keine Abschreibung'],
  ['Aktien (Finanzanlage) gesunken / wieder gestiegen', 'niedrigerer Wert (auch vorübergehend)', 'Wertaufholung höchstens bis zu den AK'],
  ['Vorräte (Umlaufvermögen) bewerten', 'strenges NWP: min(Ø-AK; Tageswert)', 'Abschreibung z. B. 6000 an 2000'],
  ['Kunde in Insolvenz (zweifelhaft)', '<b>2470 an 2400</b> (brutto)', 'Ausfall: <b>6951</b> (netto) + <b>4800</b> an 2470 · mit Quote: + 2800'],
  ['Geld kommt doch auf abgeschriebene Forderung', '2800 an <b>5455</b> / 4800', ''],
  ['Fremdwährungsschuld <b>≤ 1 Jahr</b>', 'immer Wert am 31.12.', 'gesunken: <b>4400 an 5430</b> (Imparität durchbrochen) · gestiegen: <b>6940 an 4400</b>'],
  ['Fremdwährungsdarlehen <b>> 1 Jahr</b>', 'Höchstwertprinzip', 'gestiegen: <b>6940 an 4250</b> · gesunken: keine Buchung'],
  ['Kasse zu wenig / zu viel (ohne Beleg)', '<b>6940 an 2880</b> / <b>2880 an 5430</b>', 'Privatentnahme vergessen: 3001 an 2880'],
  ['Falsches Konto gebucht', 'richtiges Konto an falsches Konto', 'oder Storno + Neubuchung']
];

let html = '<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Musteraufgaben Kapitel 5</title><style>' + fs.readFileSync(path.join(ROOT, 'tools', 'musteraufgaben.css'), 'utf8') + '</style></head><body>';
html += '<header class="top"><h1>Kapitel 5 Jahresabschluss – Musteraufgaben mit Lösungen</h1><p class="sub">Zum Abschreiben ins Buch · Klausur ' + DAY + ' · IKR · Themen nach Häufigkeit in den Prüfungen 2014, 2015, 2023–2025 · Zahlen und Lösungen aus deiner Lern-App, Regeln aus deinen Tafelbildern</p></header>';
html += '<section class="master"><h2>Der Kreis: Wenn das passiert → buchst du das</h2><table class="mt"><thead><tr><th>Was ist passiert?</th><th>Am 31.12. / beim Vorgang</th><th>Später / Merke</th></tr></thead><tbody>' + MASTER.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</tbody></table>';
html += '<p class="hint"><b>So fragt die Prüfung fast immer:</b> „Buchungssatz zum 31.12.“ und „Buchungssatz bei Zahlung im neuen Jahr“. Erst fragen: <i>Gehört der Aufwand/Ertrag ins alte oder ins neue Jahr? Fließt das Geld vorher oder nachher? Ist der Betrag sicher oder geschätzt?</i></p></section>';
sorted.forEach((tp, ti) => {
  html += '<section class="topic"><h2><span class="tno">' + (ti + 1) + '</span> ' + topicTitle(tp.id) + ' <span class="prio ' + T.prio(tp.id) + '">Prüfung: ' + T.prio(tp.id) + '</span></h2>';
  tp.cases.forEach((c, ci) => {
    caseNo++;
    const t = c.task;
    bookings(t).forEach(p => p.sol.forEach(alt => { const s = U.r2(alt.filter(l => l[0] === 'S').reduce((a, l) => a + l[2], 0)), h = U.r2(alt.filter(l => l[0] === 'H').reduce((a, l) => a + l[2], 0)); if (alt.length && s !== h) throw new Error('Soll ≠ Haben in ' + c.t + ': ' + s + ' / ' + h); }));
    html += '<article class="case"><h3><span class="no">' + (ti + 1) + '.' + (ci + 1) + '</span> ' + c.t + '</h3>';
    html += '<p class="sign"><b>Erkennst du an:</b> ' + c.sign + '</p>';
    html += '<p class="rule"><b>Merke:</b> ' + c.rule + '</p>';
    html += '<div class="task"><div class="lbl">Aufgabe</div><p>' + t.text + '</p><ol class="parts">' + t.parts.map(partQuestion).join('') + '</ol></div>';
    html += '<div class="sol"><div class="lbl">Lösung</div>' + t.parts.map(partAnswer).join('') + (t.explain ? '<p class="exp"><b>Rechenweg:</b> ' + t.explain + '</p>' : '') + '</div>';
    if (c.exams.length) html += '<div class="exams"><div class="lbl">So kam es in der Prüfung</div>' + c.exams.map(examRef).join('') + '</div>';
    html += '</article>';
  });
  THEORY.filter(x => x.id === tp.id).forEach(x => { html += '<article class="case theory"><h3>' + x.t + '</h3><table class="qa"><tbody>' + x.rows.map(([q, a]) => '<tr><td>' + q + '</td><td><b>' + a + '</b></td></tr>').join('') + '</tbody></table></article>'; });
  html += '</section>';
});
// Themen ohne eigene Buchungsfälle: 5.1, 5.3.1/5.3.2, 5.5, 5.6
const theoryOnly = order.filter(id => !TOPICS.some(t => t.id === id));
let k = sorted.length;
theoryOnly.forEach(id => {
  k++;
  const tp = RW.Topics.byId[id];
  html += '<section class="topic"><h2><span class="tno">' + k + '</span> ' + topicTitle(id) + ' <span class="prio ' + T.prio(id) + '">Prüfung: ' + T.prio(id) + '</span></h2><p class="rule"><b>Merke:</b> ' + tp.rule + '</p>';
  if (id === 'lg5-ja') html += examRef('o-25-81');
  if (id === 'lg5-bilanz') { const t = gen('bilanz', 3, x => x.parts[0].answer > 0 && x.parts[0].answer % 100 === 0, 'Rücklage'); caseNo++; html += '<article class="case"><h3>Gesetzliche Rücklage der AG berechnen</h3><div class="task"><div class="lbl">Aufgabe</div><p>' + t.text + '</p></div><div class="sol"><div class="lbl">Lösung</div>' + t.parts.map(partAnswer).join('') + '<p class="exp"><b>Rechenweg:</b> ' + t.explain + '</p></div></article>'; }
  if (id === 'lg5-guv') { const t = gen('guv', 3, x => x.parts.every(p => p.answer % 1000 === 0), 'GuV'); caseNo++; html += '<article class="case"><h3>GuV-Staffel rechnen (Gesamtkostenverfahren)</h3><div class="task"><div class="lbl">Aufgabe</div><p>' + t.text + '</p><ol class="parts">' + t.parts.map(partQuestion).join('') + '</ol></div><div class="sol"><div class="lbl">Lösung</div>' + t.parts.map(partAnswer).join('') + '<p class="exp"><b>Rechenweg:</b> ' + t.explain + '</p></div></article>'; }
  THEORY.filter(x => x.id === id).forEach(x => { html += '<article class="case theory"><h3>' + x.t + '</h3><table class="qa"><tbody>' + x.rows.map(([q, a]) => '<tr><td>' + q + '</td><td><b>' + a + '</b></td></tr>').join('') + '</tbody></table></article>'; });
  html += '</section>';
});
html += '<section class="topic"><h2>Musterformulierungen für „Begründen Sie …“</h2><table class="qa"><tbody>' + SATZE.filter(s => s[1]).map(s => '<tr><td>' + s[0] + '</td><td>' + s[1] + '</td></tr>').join('') + '</tbody></table></section>';
html += '<footer>Quellen: Tafel-Lektionen, Skript LG 5, Lehrer-Lösungen und Prüfungen aus deiner Lern-App. Bei den Prüfungen 2023–2025 sind die Lösungen selbst erstellt und nachgerechnet (keine amtliche Lösung). Die Beispielaufgaben sind neu erzeugt (Zahlen erfunden), die Regeln stammen aus deinem Unterricht.</footer></body></html>';

const outHtml = path.join(ROOT, 'docs', 'Musteraufgaben-Kapitel5.html');
fs.writeFileSync(outHtml, html);
console.log('Fälle:', caseNo, '· HTML:', html.length, 'Zeichen');
if (process.argv.includes('--pdf')) {
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.pdf({ path: path.join(ROOT, 'docs', 'Musteraufgaben-Kapitel5.pdf'), format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '14mm', left: '11mm', right: '11mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#777">Kapitel 5 – Musteraufgaben · Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>' });
  await b.close(); console.log('PDF geschrieben: docs/Musteraufgaben-Kapitel5.pdf');
}
