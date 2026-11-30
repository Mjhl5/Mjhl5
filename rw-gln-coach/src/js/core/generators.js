/* RW GLN Coach – Aufgabengeneratoren.
 * Jede Aufgabe wird aus Zufallszahlen (mit Seed, also reproduzierbar) erzeugt; die Lösung wird aus den
 * Buchungsregeln des Unterrichts BERECHNET (Skript LG 5, Aufgabenblätter, FOS-Prüfungen 2014/2015). */
(function (RW) {
  'use strict';
  const U = RW.U, A = RW.Accounts;
  const e = U.eur, n = U.num;
  const REG = {};
  function reg(def) { REG[def.id] = def; }

  /* ---------- Bausteine ---------- */
  function bk(label, lines, opt) {
    opt = opt || {};
    const sol = [lines].concat(opt.alts || []);
    return { type: 'booking', label: label, sol: sol, net: !!opt.net, points: opt.points, explain: opt.explain || '' };
  }
  function num(label, answer, opt) {
    opt = opt || {};
    return { type: 'number', label: label, answer: U.r2(answer), tol: opt.tol, unit: opt.unit === undefined ? '€' : opt.unit, abs: opt.abs, dec: opt.dec, formula: opt.formula, explain: opt.explain || '', points: opt.points };
  }
  function ch(label, options, answer, opt) {
    opt = opt || {};
    return { type: 'choice', label: label, options: options, answer: answer, why: opt.why || '', errType: opt.errType, explain: opt.explain || '', points: opt.points };
  }
  function tx(label, keywords, need, model, opt) {
    opt = opt || {};
    return { type: 'text', label: label, keywords: keywords, need: need, model: model, errType: opt.errType || 'begriff', points: opt.points };
  }
  /** Auswahlfrage mit gemischten Optionen (richtige Antwort = erste in "opts") */
  function chShuffled(r, label, opts, opt) {
    const idx = r.shuffle(opts.map(function (_, i) { return i; }));
    return ch(label, idx.map(function (i) { return opts[i]; }), idx.indexOf(0), opt);
  }
  const L = function (nr) { return nr + ' ' + A.name(nr); };
  const MAT = [
    { k: '6000', b: '2000', w: 'Rohstoffe', ek: 'Rohstoffeinkauf' }, { k: '6010', b: '2010', w: 'Fremdbauteile', ek: 'Einkauf von Fremdbauteilen' },
    { k: '6020', b: '2020', w: 'Hilfsstoffe', ek: 'Hilfsstoffeinkauf' }, { k: '6030', b: '2030', w: 'Betriebsstoffe', ek: 'Betriebsstoffeinkauf' }];
  const MONTH = U.MONTHS;
  function bookTxt(lines) {
    const S = lines.filter(function (l) { return l[0] === 'S'; }).map(function (l) { return l[1] + ' ' + n(l[2]); });
    const H = lines.filter(function (l) { return l[0] === 'H'; }).map(function (l) { return l[1] + ' ' + n(l[2]); });
    return S.join(' / ') + ' an ' + H.join(' / ');
  }

  /* ======================= GRUNDLAGEN ======================= */

  reg({ id: 'g-bestand', topic: 'g-buchungssatz', title: 'Buchungssätze mit Bestandskonten', levels: [1, 2, 3], gen: function (r, lv) {
    const b = r.step(500, 9000, 50);
    if (lv === 1) {
      const c = r.pick([
        { t: 'Wir heben ' + e(b) + ' vom Bankkonto ab und legen das Geld in die Kasse.', l: [['S', '2880', b], ['H', '2800', b]], h: 'Kasse nimmt zu, Bank nimmt ab.' },
        { t: 'Wir zahlen ' + e(b) + ' aus der Kasse auf unser Bankkonto ein.', l: [['S', '2800', b], ['H', '2880', b]], h: 'Bank nimmt zu, Kasse nimmt ab.' },
        { t: 'Ein Kunde begleicht eine Rechnung über ' + e(b) + ' per Banküberweisung.', l: [['S', '2800', b], ['H', '2400', b]], h: 'Bank nimmt zu, Forderungen nehmen ab.' },
        { t: 'Wir begleichen eine Liefererrechnung über ' + e(b) + ' per Banküberweisung.', l: [['S', '4400', b], ['H', '2800', b]], h: 'Verbindlichkeiten (Passiv) nehmen ab → Soll; Bank nimmt ab → Haben.' },
        { t: 'Wir nehmen ein langfristiges Darlehen über ' + e(b * 10) + ' auf; der Betrag wird dem Bankkonto gutgeschrieben.', l: [['S', '2800', b * 10], ['H', '4250', b * 10]], h: 'Bank nimmt zu, Darlehensschuld (Passiv) nimmt zu → Haben.' },
        { t: 'Wir tilgen ' + e(b) + ' unseres langfristigen Darlehens per Bank.', l: [['S', '4250', b], ['H', '2800', b]], h: 'Darlehensschuld nimmt ab → Soll.' }]);
      return { title: 'Bestandskonten', text: c.t, parts: [bk('Buchungssatz', c.l)],
        hints: ['Welche zwei Konten sind betroffen? Nimmt jedes zu oder ab?', 'Aktivkonto: Zugang im Soll. Passivkonto: Zugang im Haben.', c.h],
        explain: c.h + ' Buchungssatz: ' + bookTxt(c.l) };
    }
    const net = r.step(2000, 40000, 100), ust = U.r2(net * 0.19), gross = U.r2(net + ust);
    const asset = r.pick([{ k: '0700', w: 'eine Maschine' }, { k: '0840', w: 'einen Lieferwagen' }, { k: '0860', w: 'eine EDV-Anlage' }, { k: '0870', w: 'Büromöbel' }]);
    if (lv === 2) {
      const viaBank = r.chance(0.5);
      const l = [['S', asset.k, net], ['S', '2600', ust], ['H', viaBank ? '2800' : '4400', gross]];
      return { title: 'Anlagenkauf mit Umsatzsteuer', text: 'Wir kaufen ' + asset.w + ' für ' + e(net) + ' netto zuzüglich 19 % USt ' + (viaBank ? 'und bezahlen sofort per Banküberweisung.' : 'auf Ziel.'),
        parts: [bk('Buchungssatz', l)], hints: ['Beim Einkauf zahlen wir Umsatzsteuer – für uns ist das Vorsteuer (eine Forderung ans Finanzamt).', 'Konten: ' + L(asset.k) + ', 2600 Vorsteuer, ' + (viaBank ? '2800 Bank' : '4400 Verbindlichkeiten a. LL') + '.', 'Vorsteuer = ' + e(net) + ' × 19 % = ' + e(ust) + '.'],
        explain: 'Das Anlagegut wird netto aktiviert, die Vorsteuer (' + e(ust) + ') ist eine Forderung gegenüber dem Finanzamt. ' + bookTxt(l) };
    }
    const cash = U.r2(r.step(500, Math.max(500, Math.min(3000, Math.floor(gross / 2 / 100) * 100)), 100)); // Barzahlung immer kleiner als der Rechnungsbetrag
    const bank = U.r2(gross - cash);
    const l = [['S', asset.k, net], ['S', '2600', ust], ['H', '2880', cash], ['H', '2800', bank]];
    return { title: 'Zusammengesetzter Buchungssatz', text: 'Wir kaufen ' + asset.w + ' für ' + e(net) + ' netto + 19 % USt. Wir zahlen ' + e(cash) + ' bar, den Rest per Banküberweisung.',
      parts: [bk('Buchungssatz', l)], hints: ['Zwei Konten im Soll, zwei im Haben.', 'Soll: ' + asset.k + ' und 2600. Haben: 2880 und 2800.', 'Brutto = ' + e(gross) + '; Bank = Brutto − Bar = ' + e(bank) + '.'],
      explain: bookTxt(l) + '. Soll-Summe = Haben-Summe = ' + e(gross) + '.' };
  } });

  reg({ id: 'g-kontoart', topic: 'g-bilanz', title: 'Kontenarten und Seiten', levels: [1, 2, 3], gen: function (r, lv) {
    const pool = A.list.filter(function (a) { return a.core && ['A', 'P', 'AW', 'E'].indexOf(a.type) >= 0; });
    const a = r.pick(pool);
    if (lv === 1) {
      const opts = ['Aktivkonto', 'Passivkonto', 'Aufwandskonto', 'Ertragskonto'];
      const ans = { A: 0, P: 1, AW: 2, E: 3 }[a.type];
      return { title: 'Kontenart erkennen', text: 'Welche Art von Konto ist <b>' + a.nr + ' ' + a.name + '</b>?', parts: [ch('Kontenart', opts, ans, { why: A.TYPE_NAMES[a.type], errType: 'begriff' })],
        hints: ['Schau auf die erste Ziffer (Kontenklasse).', 'Klassen 0–2: Aktiva · 3–4: Passiva · 5: Erträge · 6–7: Aufwendungen.'], explain: a.nr + ' gehört zur Klasse ' + A.CLASS_NAMES[a.cls] + ' → ' + A.TYPE_NAMES[a.type] + '.' };
    }
    const inc = r.chance(0.5);
    const side = inc ? A.increaseSide(a.type) : (A.increaseSide(a.type) === 'S' ? 'H' : 'S');
    const what = a.type === 'AW' ? (inc ? 'ein Aufwand entsteht' : 'ein Aufwand korrigiert (gemindert) wird') : a.type === 'E' ? (inc ? 'ein Ertrag entsteht' : 'ein Ertrag gemindert wird') : (inc ? 'der Bestand zunimmt' : 'der Bestand abnimmt');
    const parts = [ch('Seite', ['Soll', 'Haben'], side === 'S' ? 0 : 1, { why: A.sideReason(a.nr, side), errType: 'seite' })];
    if (lv === 3 && (a.type === 'A' || a.type === 'P')) {
      parts.push(ch('Bilanzseite', ['Aktivseite', 'Passivseite'], a.type === 'A' ? 0 : 1, { errType: 'begriff' }));
    }
    return { title: 'Soll oder Haben?', text: 'Auf welcher Seite wird im Konto <b>' + a.nr + ' ' + a.name + '</b> gebucht, wenn ' + what + '?', parts: parts,
      hints: ['Ist es ein Aktiv-, Passiv-, Aufwands- oder Ertragskonto?', 'Aktiv & Aufwand: Mehrung im Soll. Passiv & Ertrag: Mehrung im Haben.'], explain: A.sideReason(a.nr, side) };
  } });

  reg({ id: 'g-erfolg', topic: 'g-erfolg', title: 'Buchungen mit Erfolgskonten', levels: [1, 2, 3], gen: function (r, lv) {
    const b = r.step(300, 6000, 50), u = U.r2(b * 0.19), g = U.r2(b + u);
    const noTax = [
      { t: 'Wir überweisen die Miete für die Lagerhalle: ' + e(b) + '.', l: [['S', '6700', b], ['H', '2800', b]] },
      { t: 'Die Bank schreibt uns ' + e(b) + ' Zinsen gut.', l: [['S', '2800', b], ['H', '5710', b]] },
      { t: 'Ein Mieter überweist uns die Miete für eine vermietete Garage: ' + e(b) + '.', l: [['S', '2800', b], ['H', '5401', b]] },
      { t: 'Wir überweisen die Kfz-Steuer für unseren Lieferwagen: ' + e(b) + '.', l: [['S', '7030', b], ['H', '2800', b]] },
      { t: 'Wir überweisen den Beitrag zur Betriebshaftpflichtversicherung: ' + e(b) + '.', l: [['S', '6900', b], ['H', '2800', b]] },
      { t: 'Die Bank belastet uns mit Darlehenszinsen: ' + e(b) + '.', l: [['S', '7510', b], ['H', '2800', b]] }];
    const tax = [
      { t: 'Wir verkaufen eigene Erzeugnisse für ' + e(b) + ' netto + 19 % USt auf Ziel.', l: [['S', '2400', g], ['H', '5000', b], ['H', '4800', u]] },
      { t: 'Wir kaufen Büromaterial für ' + e(b) + ' netto + 19 % USt und zahlen bar.', l: [['S', '6800', b], ['S', '2600', u], ['H', '2880', g]] },
      { t: 'Ein Handelsvertreter stellt uns seine Provision in Rechnung: ' + e(b) + ' netto + 19 % USt (auf Ziel).', l: [['S', '6150', b], ['S', '2600', u], ['H', '4400', g]] },
      { t: 'Die Reparatur einer Maschine wird per Bank bezahlt: ' + e(b) + ' netto + 19 % USt.', l: [['S', '6160', b], ['S', '2600', u], ['H', '2800', g]] },
      { t: 'Wir bezahlen eine Werbeanzeige per Bank: ' + e(b) + ' netto + 19 % USt.', l: [['S', '6870', b], ['S', '2600', u], ['H', '2800', g]] }];
    const c = lv === 1 ? r.pick(noTax) : r.pick(tax);
    return { title: lv === 1 ? 'Aufwand oder Ertrag?' : 'Erfolgskonten mit Umsatzsteuer', text: c.t, parts: [bk('Buchungssatz', c.l)],
      hints: ['Entsteht ein Aufwand (Soll) oder ein Ertrag (Haben)?', lv === 1 ? 'Gegenkonto ist Bank/Kasse.' : 'Beim Einkauf: Vorsteuer 2600 im Soll. Beim Verkauf: Umsatzsteuer 4800 im Haben.', 'USt = 19 % vom Nettobetrag.'],
      explain: bookTxt(c.l) };
  } });

  reg({ id: 'g-ust', topic: 'g-ust', title: 'Umsatzsteuer berechnen', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv === 1) {
      const net = r.step(100, 20000, 50);
      return { title: 'Netto → Brutto', text: 'Nettobetrag: ' + e(net) + '. Wie hoch sind Umsatzsteuer (19 %) und Bruttobetrag?',
        parts: [num('Umsatzsteuer', net * 0.19), num('Bruttobetrag', net * 1.19)], hints: ['USt = Netto × 19 %', 'Brutto = Netto × 1,19'], explain: 'USt = ' + e(net) + ' × 0,19 = ' + e(U.r2(net * 0.19)) + '; Brutto = ' + e(U.r2(net * 1.19)) + '.' };
    }
    const net = r.step(100, 20000, 50), gross = U.r2(net * 1.19);
    return { title: 'Brutto → Netto', text: 'Bruttobetrag (inkl. 19 % USt): ' + e(gross) + '. Berechne Netto und Umsatzsteuer.',
      parts: [num('Nettobetrag', net, { formula: true }), num('Umsatzsteuer', gross - net)], hints: ['Brutto entspricht 119 %.', 'Netto = Brutto ÷ 1,19'], explain: 'Netto = ' + e(gross) + ' ÷ 1,19 = ' + e(net) + '; USt = ' + e(U.r2(gross - net)) + '.' };
  } });

  reg({ id: 'g-kontonr', topic: 'g-ikr', title: 'Kontonummern (IKR)', levels: [1, 2, 3], gen: function (r, lv) {
    const core = A.list.filter(function (a) { return a.core; });
    const a = r.pick(core);
    // Ablenker: ähnliche Nummern, die es gibt
    const similar = core.filter(function (b) { return b.nr !== a.nr && (b.nr.slice(0, 2) === a.nr.slice(0, 2) || b.nr.slice(1) === a.nr.slice(1)); });
    const others = r.shuffle(similar.length >= 3 ? similar : core.filter(function (b) { return b.nr !== a.nr; })).slice(0, 3);
    if (lv === 1 || lv === 3) {
      const opts = r.shuffle([a].concat(others));
      return { title: 'Welche Nummer?', text: 'Welche Kontonummer hat das Konto <b>' + a.name + '</b>?', parts: [ch('Kontonummer', opts.map(function (o) { return o.nr; }), opts.indexOf(a), { errType: 'kontonummer' })],
        hints: ['Kontenklasse: ' + A.CLASS_NAMES[a.cls] + '.'], explain: a.nr + ' = ' + a.name + '.' };
    }
    const opts = r.shuffle([a].concat(others));
    return { title: 'Welches Konto?', text: 'Wie heißt das Konto <b>' + a.nr + '</b>?', parts: [ch('Kontoname', opts.map(function (o) { return o.name; }), opts.indexOf(a), { errType: 'kontonummer' })],
      hints: ['Erste Ziffer = Kontenklasse: ' + A.CLASS_NAMES[a.cls] + '.'], explain: a.nr + ' = ' + a.name + '.' };
  } });

  reg({ id: 'g-stoffe', topic: 'g-stoffe', title: 'Stoffeinkauf und Privatentnahmen', levels: [1, 2, 3], gen: function (r, lv) {
    const m = r.pick(MAT), b = r.step(500, 15000, 100), u = U.r2(b * 0.19), g = U.r2(b + u);
    if (lv === 1) {
      const l = [['S', m.k, b], ['S', '2600', u], ['H', '4400', g]];
      return { title: 'Einkauf (aufwandsorientiert)', text: 'Wir kaufen ' + m.w + ' für ' + e(b) + ' netto + 19 % USt auf Ziel. Die Stoffe werden direkt als Aufwand erfasst.',
        parts: [bk('Buchungssatz', l)], hints: ['Aufwandsorientiert = direkt auf das Aufwandskonto der Kontengruppe 60.', 'Konten: ' + m.k + ', 2600, 4400.'], explain: bookTxt(l) };
    }
    if (lv === 2) {
      const viaBank = r.chance(0.5), p = r.step(100, 3000, 50);
      const l = [['S', '3001', p], ['H', viaBank ? '2800' : '2880', p]];
      return { title: 'Privatentnahme', text: 'Der Inhaber entnimmt ' + e(p) + (viaBank ? ' vom Geschäftskonto (Bank)' : ' aus der Geschäftskasse') + ' für private Zwecke.',
        parts: [bk('Buchungssatz', l)], hints: ['Privatentnahmen mindern das Eigenkapital – über welches Konto?', '3001 Privatkonto im Soll.'], explain: bookTxt(l) };
    }
    const qty = r.int(20, 200) * 10;
    const l = [['S', m.k, b], ['S', '2600', u], ['H', '4400', g]];
    return { title: 'Eingangsrechnung lesen', text: 'Eingangsrechnung: ' + n(qty, 0) + ' Einheiten ' + m.w + ' zu je ' + e(U.r2(b / qty)) + ' (gerundet), Warenwert netto ' + e(b) + ', + 19 % USt, Rechnungsbetrag ' + e(g) + ', zahlbar in 30 Tagen.',
      parts: [bk('Buchungssatz', l)], hints: ['Zahlbar in 30 Tagen = auf Ziel.', 'Konten: ' + m.k + ', 2600, 4400.'], explain: bookTxt(l) };
  } });

  reg({ id: 'g-afa', topic: 'g-afa', title: 'Lineare Abschreibung', levels: [1, 2, 3], gen: function (r, lv) {
    const nd = r.pick([4, 5, 8, 10]);
    const yearly = r.step(1000, 30000, 500);
    const ak = yearly * nd;
    const asset = r.pick([{ k: '0700', w: 'eine Maschine' }, { k: '0840', w: 'einen Lkw' }, { k: '0860', w: 'eine EDV-Anlage' }, { k: '0870', w: 'eine Büroeinrichtung' }]);
    const yrs = r.int(1, nd - 1);
    const parts = [num('Jährliche Abschreibung', yearly, { formula: true })];
    if (lv >= 2) parts.push(bk('Buchungssatz für die Abschreibung am 31.12.', [['S', '6520', yearly], ['H', asset.k, yearly]]));
    if (lv >= 3) parts.push(num('Buchwert nach ' + yrs + ' Jahr(en)', ak - yrs * yearly));
    return { title: 'Lineare Abschreibung', text: 'Wir haben ' + asset.w + ' für ' + e(ak) + ' (Anschaffungskosten) zu Beginn des Jahres gekauft. Nutzungsdauer: ' + nd + ' Jahre, lineare Abschreibung.',
      parts: parts, hints: ['Linear = jedes Jahr gleich viel.', 'AfA = Anschaffungskosten ÷ Nutzungsdauer', 'Buchung: 6520 Abschreibungen auf Sachanlagen an Anlagekonto.'],
      explain: e(ak) + ' ÷ ' + nd + ' = ' + e(yearly) + ' pro Jahr. Buchung: 6520 an ' + asset.k + '. Buchwert nach ' + yrs + ' Jahren: ' + e(ak - yrs * yearly) + '.' };
  } });

  reg({ id: 'g-rechnen', topic: 'g-rechnen', title: 'Prozent, Dreisatz, Währung', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv === 1) {
      const year = r.step(1200, 12000, 120), m = r.int(1, 11);
      return { title: 'Zeitanteil', text: 'Ein Jahresbetrag von ' + e(year) + ' wird gleichmäßig auf 12 Monate verteilt. Wie viel entfällt auf ' + m + ' Monat(e)?',
        parts: [num('Anteil', year / 12 * m)], hints: ['Erst den Monatsbetrag berechnen.', 'Monatsbetrag × Anzahl Monate'], explain: e(year) + ' ÷ 12 × ' + m + ' = ' + e(U.r2(year / 12 * m)) + '.' };
    }
    const cur = r.pick([{ c: 'USD', lo: 1.30, hi: 1.40 }, { c: 'CHF', lo: 1.55, hi: 1.80 }, { c: 'CZK', lo: 26.5, hi: 28.5 }]);
    const rate = U.rn(cur.lo + r() * (cur.hi - cur.lo), 4);
    const amt = r.step(5000, 200000, 500);
    return { title: 'Währung umrechnen', text: 'Rechne ' + n(amt, 0) + ' ' + cur.c + ' in Euro um. Devisenkassamittelkurs: ' + n(rate, 4) + ' ' + cur.c + ' je 1 €.',
      parts: [num('Betrag in €', amt / rate, { formula: true })], hints: ['Der Kurs sagt, wie viel Fremdwährung 1 € kostet.', 'Euro = Fremdwährung ÷ Kurs'], explain: n(amt, 0) + ' ' + cur.c + ' ÷ ' + n(rate, 4) + ' = ' + e(U.r2(amt / rate)) + '.' };
  } });

  reg({ id: 'g-begriffe', topic: 'g-begriffe', title: 'Geld oder Erfolg? Periodengerecht zuordnen', levels: [1, 2, 3], gen: function (r, lv) {
    const b = r.step(300, 8000, 50);
    if (lv === 1) {
      const O = ['Aufwand und Auszahlung', 'Auszahlung, aber kein Aufwand', 'Aufwand, aber noch keine Auszahlung', 'Ertrag und Einzahlung', 'Einzahlung, aber kein Ertrag', 'Ertrag, aber noch keine Einzahlung'];
      const c = r.pick([
        { t: 'Ein Kunde überweist eine offene Rechnung über ' + e(b) + '.', a: 4, w: 'Der Ertrag entstand schon beim Verkauf. Jetzt wird nur die Forderung zu Bankguthaben (2800 an 2400).' },
        { t: 'Wir verkaufen eigene Erzeugnisse für ' + e(b) + ' netto auf Ziel.', a: 5, w: 'Verdient ist das Geld mit dem Verkauf (Ertrag 5000), der Kunde zahlt aber erst später (2400 an 5000 / 4800).' },
        { t: 'Wir tilgen ' + e(b) + ' unseres Darlehens per Banküberweisung.', a: 1, w: 'Geld fließt ab, aber das Unternehmen wird nicht ärmer – die Schuld wird um denselben Betrag kleiner (4250 an 2800).' },
        { t: 'Wir begleichen eine Liefererrechnung über ' + e(b) + ' per Bank.', a: 1, w: 'Nur eine Schuld wird bezahlt (4400 an 2800). Der Aufwand wurde schon beim Einkauf gebucht.' },
        { t: 'Wir überweisen die Löhne für den laufenden Monat: ' + e(b) + '.', a: 0, w: 'Lohn ist Werteverzehr (6200), gleichzeitig fließt Geld ab.' },
        { t: 'Die Bank schreibt uns Zinsen für den laufenden Monat gut: ' + e(b) + '.', a: 3, w: 'Zinsen sind Ertrag (5710) und gehen gleichzeitig auf dem Konto ein.' },
        { t: 'Wir nehmen ein Darlehen über ' + e(b * 10) + ' auf; die Bank schreibt den Betrag gut.', a: 4, w: 'Geld kommt herein, verdient haben wir aber nichts – wir müssen es zurückzahlen (2800 an 4250).' },
        { t: 'Ein Handwerker repariert eine Maschine und schickt die Rechnung über ' + e(b) + ' netto; wir zahlen erst in 30 Tagen.', a: 2, w: 'Die Reparatur ist Werteverzehr (6160), bezahlt wird aber erst später (an 4400).' }]);
      return { title: 'Geld fließt – oder Erfolg entsteht?', text: c.t + ' Was liegt vor?', parts: [ch('Einordnung', O, c.a, { why: c.w, errType: 'begriff' })],
        hints: ['Frage 1: Ändert sich Kasse oder Bank? (Ein-/Auszahlung)', 'Frage 2: Wird das Unternehmen reicher oder ärmer – oder wird nur getauscht? (Ertrag/Aufwand)'], explain: c.w };
    }
    const x = r.pick([{ k: 'aw', w: 'Miete für unsere Lagerhalle', acc: '6700' }, { k: 'aw', w: 'Zinsen für unser Bankdarlehen', acc: '7510' }, { k: 'aw', w: 'Beitrag zur Kfz-Versicherung', acc: '6900' },
      { k: 'er', w: 'Miete für eine von uns vermietete Garage', acc: '5401' }, { k: 'er', w: 'Zinsen für ein von uns gewährtes Darlehen', acc: '5710' }]);
    const aw = x.k === 'aw';
    const mode = r.pick(['spaet', 'spaet', 'voraus', 'voraus', 'gleich']);
    let t, yearOld, idx, lines;
    if (mode === 'spaet') {
      t = aw ? 'Für Dezember fallen ' + e(b) + ' ' + x.w + ' an. Die Überweisung erfolgt erst am 10. Januar.' : 'Für Dezember stehen uns ' + e(b) + ' ' + x.w + ' zu. Das Geld geht erst am 8. Januar auf unserem Konto ein.';
      yearOld = true; idx = aw ? 1 : 0; lines = aw ? [['S', x.acc, b], ['H', '4890', b]] : [['S', '2690', b], ['H', x.acc, b]];
    } else if (mode === 'voraus') {
      t = 'Am 20. Dezember ' + (aw ? 'überweisen wir ' : 'erhalten wir ') + e(b) + ' ' + x.w + ' für den Januar im Voraus. Der Betrag wurde voll als ' + (aw ? 'Aufwand' : 'Ertrag') + ' gebucht.';
      yearOld = false; idx = aw ? 2 : 3; lines = aw ? [['S', '2900', b], ['H', x.acc, b]] : [['S', x.acc, b], ['H', '4900', b]];
    } else {
      t = 'Am 15. Dezember ' + (aw ? 'überweisen wir ' : 'erhalten wir ') + e(b) + ' ' + x.w + ' für den Dezember.';
      yearOld = true; idx = 4; lines = [];
    }
    t = 'Das Geschäftsjahr ist das Kalenderjahr. ' + t;
    const why = mode === 'gleich' ? 'Geld und ' + (aw ? 'Aufwand' : 'Ertrag') + ' liegen beide im alten Jahr – nichts abzugrenzen.'
      : mode === 'spaet' ? (aw ? 'Aufwand im alten Jahr, Zahlung erst im neuen → wir schulden noch etwas: 4890 Sonstige Verbindlichkeiten.' : 'Ertrag im alten Jahr, Geld erst im neuen → uns schuldet noch jemand etwas: 2690 Sonstige Forderungen.')
        : (aw ? 'Geld schon im alten Jahr bezahlt, Aufwand gehört ins neue Jahr → 2900 Aktive Rechnungsabgrenzung.' : 'Geld schon im alten Jahr erhalten, Ertrag gehört ins neue Jahr → 4900 Passive Rechnungsabgrenzung.');
    const EW = aw ? 'Aufwand' : 'Ertrag';
    if (lv === 2) {
      return { title: 'Welches Jahr?', text: t, parts: [ch('Zu welchem Geschäftsjahr gehört der ' + EW + '?', ['altes Jahr', 'neues Jahr'], yearOld ? 0 : 1, { why: 'Entscheidend ist der Zeitraum der Leistung (' + (yearOld ? 'Dezember' : 'Januar') + '), nicht der Zahltag.', errType: 'prinzip' }),
        ch('Ist am 31.12. eine Abgrenzungsbuchung nötig?', ['Ja', 'Nein'], mode === 'gleich' ? 1 : 0, { why: why, errType: 'prinzip' })],
        hints: ['Für welchen Monat ist die Leistung? Das bestimmt das Jahr des ' + EW + 's.', 'In welchem Jahr fließt das Geld? Liegen beide Jahre auseinander, musst du abgrenzen.'], explain: why };
    }
    return { title: 'Welche Abgrenzung?', text: t, parts: [ch('Was brauchst du am 31.12.?', ['2690 Sonstige Forderungen', '4890 Sonstige Verbindlichkeiten', '2900 Aktive Rechnungsabgrenzung', '4900 Passive Rechnungsabgrenzung', 'Keine Abgrenzung nötig'], idx, { why: why, errType: 'prinzip' }),
      bk('Buchung am 31.12.', lines)],
      hints: ['Ist es Aufwand oder Ertrag? Und fließt das Geld später oder schon vorher?', 'Geld später → 2690/4890. Geld vorher → 2900/4900. Gleiches Jahr → nichts.'], explain: why + (lines.length ? ' Buchung: ' + bookTxt(lines) + '.' : '') };
  } });

  /* ======================= LG 5.2.1 SOLL-/IST-ABGLEICH ======================= */

  reg({ id: 'sollist', topic: 'lg5-sollist', title: 'Inventurdifferenzen buchen', levels: [1, 2, 3], gen: function (r, lv) {
    const kind = r.pick(['kasseMinus', 'kassePlus', 'privat', 'mes', 'nwp']);
    const m = r.pick(MAT);
    const soll = r.step(1500, 25000, 100);
    const d = r.step(100, Math.min(4000, soll - 200), 100);
    if (lv === 3) {
      const plus = r.step(100, 1500, 100), minus = r.step(200, 3000, 100);
      return { title: 'Zwei Kassendifferenzen', text: 'Inventurdifferenzen bei der Kasse (kein Nachweis durch Belege möglich): a) + ' + e(plus) + ' &nbsp; b) − ' + e(minus) + '. Buche beide Fälle getrennt.',
        parts: [bk('a) Kassenüberschuss', [['S', '2880', plus], ['H', '5430', plus]]), bk('b) Kassenfehlbetrag', [['S', '6940', minus], ['H', '2880', minus]])],
        hints: ['Zwei getrennte Fälle – nicht verrechnen!', 'Überschuss: Kasse nimmt zu, Ertrag. Fehlbetrag: Kasse nimmt ab, Aufwand.', 'Konten: 5430 bzw. 6940.'],
        explain: 'a) 2880 an 5430 ' + n(plus) + ' (sonstiger Ertrag). b) 6940 an 2880 ' + n(minus) + ' (sonstiger Aufwand, Kassenfehlbetrag). Achtung: Nicht ' + n(plus) + ' − ' + n(minus) + ' verrechnen – jeder Fall wird mit seinem vollen Betrag gebucht.' };
    }
    const ist = soll - d;
    const givenTxt = lv === 1 ? 'Inventurdifferenz: ' + e(d) : 'Sollbestand lt. Buchführung: ' + e(soll) + ', Istbestand lt. Inventur: ' + e(ist);
    const givenPlus = lv === 1 ? 'Inventurdifferenz: + ' + e(d) : 'Sollbestand lt. Buchführung: ' + e(ist) + ', Istbestand lt. Inventur: ' + e(soll);
    const C = {
      kasseMinus: { t: 'Kasse – ' + givenTxt + '. Ein Nachweis durch Belege ist nicht möglich.', l: [['S', '6940', d], ['H', '2880', d]], h: 'Kasse ist zu niedrig → Kasse im Haben, Fehlbetrag ist sonstiger Aufwand (6940).' },
      kassePlus: { t: 'Kasse – ' + givenPlus + '. Ein Nachweis durch Belege ist nicht möglich.', l: [['S', '2880', d], ['H', '5430', d]], h: 'Kasse ist zu hoch → Kasse im Soll, Überschuss ist sonstiger Ertrag (5430).' },
      privat: { t: 'Kasse – ' + givenTxt + '. Hinweis: Eine Privatentnahme wurde nicht gebucht.', l: [['S', '3001', d], ['H', '2880', d]], h: 'Nicht gebuchte Privatentnahme → 3001 Privatkonto an 2880 Kasse.' },
      mes: { t: m.w + ' – ' + givenTxt + '. Hinweis: Ein Materialentnahmeschein wurde nicht gebucht.', l: [['S', m.k, d], ['H', m.b, d]], h: 'Verbrauch wurde nicht erfasst → Aufwand ' + m.k + ' an Bestand ' + m.b + '.' },
      nwp: { t: m.w + ' – Sollbestand ' + e(soll) + '. Bewertung nach dem strengen Niederstwertprinzip: ' + e(ist) + '.', l: [['S', m.k, d], ['H', m.b, d]], h: 'Bestand auf den niedrigeren Wert herabsetzen → ' + m.k + ' an ' + m.b + ' (Differenz).' }
    }[kind];
    return { title: 'Soll-/Ist-Abgleich', text: C.t, parts: [bk('Nachbuchung', C.l)],
      hints: ['Ist der Istbestand höher oder niedriger als der Sollbestand? Welches Konto muss angepasst werden?', C.h.split('→')[0], 'Betrag = Differenz zwischen Soll und Ist = ' + e(d) + '.'], explain: C.h + ' Buchungssatz: ' + bookTxt(C.l) };
  } });

  reg({ id: 'fehlbuchung', topic: 'lg5-sollist', title: 'Fehlbuchungen berichtigen', levels: [1, 2, 3], gen: function (r, lv) {
    const pair = r.shuffle(MAT).slice(0, 2), right = pair[0], wrong = pair[1];
    const b = r.step(800, 12000, 100);
    const text = right.ek + ' auf Ziel (' + e(b) + ' netto) wurde irrtümlich auf dem Konto ' + L(wrong.k) + ' gebucht. (Die Vorsteuer wurde richtig gebucht.)';
    const parts = [];
    if (lv === 1) parts.push(bk('Korrekturbuchung', [['S', right.k, b], ['H', wrong.k, b]], { net: true }));
    if (lv >= 2) { parts.push(bk('Rückbuchung (Stornobuchung)', [['S', '4400', b], ['H', wrong.k, b]])); parts.push(bk('Neubuchung', [['S', right.k, b], ['H', '4400', b]])); }
    if (lv === 3) parts.push(bk('Alternative: Korrekturbuchung in einem Satz', [['S', right.k, b], ['H', wrong.k, b]], { net: true }));
    return { title: 'Falsches Konto berichtigt', text: text, parts: parts,
      hints: ['Wie lautete die falsche Buchung? (' + wrong.k + ' an 4400)', 'Storno = falsche Buchung umgedreht. Neubuchung = richtige Buchung.', 'Korrekturbuchung: richtiges Konto an falsches Konto.'],
      explain: 'Falsch gebucht: ' + wrong.k + ' an 4400. Storno: 4400 an ' + wrong.k + '; Neubuchung: ' + right.k + ' an 4400. Kürzer in einem Satz (Korrekturbuchung): ' + right.k + ' an ' + wrong.k + ' ' + n(b) + '.' };
  } });

  /* ======================= LG 5.2.2 ZEITLICHE ABGRENZUNG ======================= */

  reg({ id: 'abgr-aufwand', topic: 'lg5-abgr', title: 'Sonstige Verbindlichkeiten (Aufwand altes Jahr, Zahlung neues Jahr)', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv === 2) {
      // zeitraumübergreifende Zinsen
      const start = r.pick([10, 11, 12]), len = (13 - start) + r.int(1, 3);
      const oldM = 13 - start, newM = len - oldM;
      const per = r.step(100, 800, 50), tot = per * len, oldA = per * oldM, newA = per * newM;
      const endM = (start + len - 2) % 12;
      return { title: 'Zinsen über den Jahreswechsel', text: 'Die Darlehenszinsen für die Zeit vom 1. ' + MONTH[start - 1] + ' bis ' + MONTH[endM] + ' (' + len + ' Monate) über insgesamt ' + e(tot) + ' werden nachträglich am Ende des Zeitraums im neuen Jahr per Bank bezahlt.',
        parts: [bk('a) Abschlussbuchung am 31.12.', [['S', '7510', oldA], ['H', '4890', oldA]]), bk('b) Buchung bei Zahlung im neuen Jahr', [['S', '4890', oldA], ['S', '7510', newA], ['H', '2800', tot]])],
        hints: ['Welcher Anteil gehört wirtschaftlich ins alte Jahr? (' + oldM + ' Monate)', 'Aufwand des alten Jahres, Zahlung erst im neuen Jahr → 4890 Sonstige Verbindlichkeiten.', 'Altes Jahr: ' + oldM + ' × ' + e(per) + ' = ' + e(oldA) + '; neues Jahr: ' + e(newA) + '.'],
        explain: 'Am 31.12. wird nur der Anteil des alten Jahres (' + e(oldA) + ') als Aufwand erfasst: 7510 an 4890. Bei Zahlung wird die Verbindlichkeit aufgelöst und der Rest ist Aufwand des neuen Jahres: 4890 ' + n(oldA) + ' / 7510 ' + n(newA) + ' an 2800 ' + n(tot) + '.' };
    }
    const taxCases = [{ k: '6150', w: 'Die Provision unseres Handelsvertreters für Dezember' }, { k: '6160', w: 'Die Wartung unserer Maschinen im Dezember' }, { k: '6050', w: 'Die Stromkosten für Dezember' }];
    const noTax = [{ k: '6700', w: 'Die Miete für unsere Lagerhalle für Dezember' }, { k: '7510', w: 'Die Darlehenszinsen für das 4. Quartal' }, { k: '6420', w: 'Der Beitrag zur Berufsgenossenschaft für das abgelaufene Jahr' }];
    const b = r.step(300, 9000, 50);
    if (lv === 1) {
      const c = r.pick(noTax);
      return { title: 'Aufwand des alten Jahres – Zahlung im neuen Jahr', text: c.w + ' über ' + e(b) + ' wird erst am 10. Januar des neuen Jahres per Bank bezahlt.',
        parts: [bk('a) Buchung am 31.12.', [['S', c.k, b], ['H', '4890', b]]), bk('b) Buchung bei Zahlung am 10.01.', [['S', '4890', b], ['H', '2800', b]])],
        hints: ['Zu welchem Jahr gehört der Aufwand wirtschaftlich?', 'Aufwand altes Jahr, Ausgabe neues Jahr → 4890 Sonstige Verbindlichkeiten.', 'a) ' + c.k + ' an 4890 · b) 4890 an 2800'],
        explain: 'Der Aufwand gehört ins alte Jahr, das Geld fließt erst im neuen. Deshalb am 31.12.: ' + c.k + ' an 4890; bei Zahlung: 4890 an 2800.' };
    }
    const c = r.pick(taxCases), u = U.r2(b * 0.19), g = U.r2(b + u);
    const inv = r.chance(0.5);
    const p = inv
      ? [bk('a) Buchung am 31.12.', [['S', c.k, b], ['S', '2600', u], ['H', '4890', g]]), bk('b) Buchung bei Zahlung', [['S', '4890', g], ['H', '2800', g]])]
      : [bk('a) Buchung am 31.12.', [['S', c.k, b], ['H', '4890', b]]), bk('b) Buchung bei Zahlung (Rechnung kommt mit der Zahlung)', [['S', '4890', b], ['S', '2600', u], ['H', '2800', g]])];
    return { title: 'Abgrenzung mit Vorsteuer', text: c.w + ' über ' + e(b) + ' netto + 19 % USt wird im Januar per Bank bezahlt. ' + (inv ? 'Die Rechnung liegt bereits am 31.12. vor.' : 'Am 31.12. liegt noch <b>keine</b> Rechnung vor.'),
      parts: p, hints: ['Regel aus dem Unterricht: „Rechnung da → Steuer ja // Rechnung nein → Steuer nein“.', inv ? 'Rechnung liegt vor → Vorsteuer schon am 31.12. buchen, 4890 mit Bruttobetrag.' : 'Keine Rechnung → am 31.12. nur netto; Vorsteuer erst bei Zahlung.', 'USt = ' + e(u) + ', brutto = ' + e(g) + '.'],
      explain: inv ? 'Rechnung liegt vor: Vorsteuer darf schon im alten Jahr gezogen werden → ' + c.k + ' ' + n(b) + ' / 2600 ' + n(u) + ' an 4890 ' + n(g) + '; Zahlung: 4890 an 2800 ' + n(g) + '.' : 'Keine Rechnung: Vorsteuer noch nicht verrechenbar → ' + c.k + ' an 4890 ' + n(b) + '; Zahlung: 4890 ' + n(b) + ' / 2600 ' + n(u) + ' an 2800 ' + n(g) + '.' };
  } });

  reg({ id: 'abgr-ertrag', topic: 'lg5-abgr', title: 'Sonstige Forderungen (Ertrag altes Jahr, Einnahme neues Jahr)', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv >= 2) {
      const start = r.pick([8, 9, 10, 11]), len = 6;
      const oldM = 13 - start, newM = len - oldM;
      const per = r.step(50, 500, 25), tot = per * len, oldA = per * oldM, newA = per * newM;
      const endM = (start + len - 2) % 12;
      return { title: 'Zinserträge über den Jahreswechsel', text: 'Für ein von uns gewährtes Darlehen erhalten wir die Zinsen für ' + MONTH[start - 1] + ' bis ' + MONTH[endM] + ' (' + len + ' Monate, insgesamt ' + e(tot) + ') nachträglich am Ende des Zeitraums per Bank.',
        parts: [bk('a) Buchung am 31.12.', [['S', '2690', oldA], ['H', '5710', oldA]]), bk('b) Buchung bei Zahlungseingang', [['S', '2800', tot], ['H', '2690', oldA], ['H', '5710', newA]])],
        hints: ['Ertrag des alten Jahres, Geld kommt erst im neuen Jahr → 2690 Sonstige Forderungen.', 'Altes Jahr: ' + oldM + ' Monate.', 'Altes Jahr ' + e(oldA) + ', neues Jahr ' + e(newA) + '.'],
        explain: '31.12.: 2690 an 5710 ' + n(oldA) + '. Zahlungseingang: 2800 ' + n(tot) + ' an 2690 ' + n(oldA) + ' / 5710 ' + n(newA) + '.' };
    }
    const b = r.step(200, 6000, 50);
    const c = r.pick([{ k: '5710', w: 'Die Zinsen für ein von uns gewährtes Darlehen für das 4. Quartal' }, { k: '5401', w: 'Die Dezembermiete für eine von uns vermietete Lagerhalle' }]);
    return { title: 'Ertrag des alten Jahres – Einnahme im neuen Jahr', text: c.w + ' über ' + e(b) + ' gehen erst am 8. Januar auf unserem Bankkonto ein.',
      parts: [bk('a) Buchung am 31.12.', [['S', '2690', b], ['H', c.k, b]]), bk('b) Buchung bei Zahlungseingang', [['S', '2800', b], ['H', '2690', b]])],
      hints: ['Wann ist der Ertrag entstanden, wann kommt das Geld?', 'Ertrag altes Jahr, Einnahme neues Jahr → 2690 Sonstige Forderungen.', 'a) 2690 an ' + c.k + ' · b) 2800 an 2690'],
      explain: 'Der Ertrag gehört ins alte Jahr → 2690 an ' + c.k + '. Bei Zahlung wird die Forderung ausgeglichen: 2800 an 2690.' };
  } });

  /* ======================= LG 5.2.3 RECHNUNGSABGRENZUNG ======================= */

  function rapCase(r, aktiv) {
    const C = aktiv
      ? r.pick([{ k: '6900', w: 'die Kfz-Versicherung', len: 12 }, { k: '7030', w: 'die Kfz-Steuer', len: 12 }, { k: '6700', w: 'die Miete für eine Lagerhalle', len: 3 }, { k: '6900', w: 'die Gebäudeversicherung', len: 6 }])
      : r.pick([{ k: '5401', w: 'die Miete für von uns vermietete Geschäftsräume', len: 3 }, { k: '5710', w: 'die Zinsen für ein von uns gewährtes Darlehen', len: 6 }, { k: '5401', w: 'die Pacht für ein verpachtetes Grundstück', len: 12 }]);
    const startMin = 14 - C.len; // mind. 1 Monat im neuen Jahr
    const start = r.int(Math.max(2, startMin), 12);
    const oldM = 13 - start, newM = C.len - oldM;
    const per = r.step(50, 900, 25), tot = per * C.len;
    return { k: C.k, w: C.w, len: C.len, start: start, oldM: oldM, newM: newM, tot: tot, oldA: per * oldM, newA: per * newM };
  }

  reg({ id: 'rap-aktiv', topic: 'lg5-rap', title: 'Aktive Rechnungsabgrenzung (ARAP)', levels: [1, 2, 3], gen: function (r, lv) {
    const c = rapCase(r, true);
    const text = 'Am 1. ' + MONTH[c.start - 1] + ' überweisen wir ' + c.w + ' für ' + c.len + ' Monate im Voraus: ' + e(c.tot) + '.';
    if (lv === 3) {
      return { title: 'ARAP – sofortige Abgrenzung', text: text + ' Buche die Zahlung so, dass die Abgrenzung sofort berücksichtigt wird (Aufwand nur für das alte Jahr).',
        parts: [bk('Buchung am 1. ' + MONTH[c.start - 1], [['S', c.k, c.oldA], ['S', '2900', c.newA], ['H', '2800', c.tot]])],
        hints: ['Welcher Teil ist Aufwand des alten Jahres (' + c.oldM + ' Monate)?', 'Der Teil für das neue Jahr ist eine Ausgabe jetzt, Aufwand später → 2900 ARAP.', 'Alt: ' + e(c.oldA) + ' · Neu: ' + e(c.newA) + '.'],
        explain: c.k + ' ' + n(c.oldA) + ' / 2900 ' + n(c.newA) + ' an 2800 ' + n(c.tot) + '. So steht im alten Jahr nur der Aufwand, der wirtschaftlich dazugehört.' };
    }
    const parts = [];
    if (lv === 2) parts.push(bk('a) Zahlung am 1. ' + MONTH[c.start - 1] + ' (zunächst voll als Aufwand)', [['S', c.k, c.tot], ['H', '2800', c.tot]]));
    parts.push(bk((lv === 2 ? 'b' : 'a') + ') Abgrenzung am 31.12.', [['S', '2900', c.newA], ['H', c.k, c.newA]]));
    parts.push(bk((lv === 2 ? 'c' : 'b') + ') Auflösung am 01.01.', [['S', c.k, c.newA], ['H', '2900', c.newA]]));
    return { title: 'ARAP – Abgrenzung zum Jahresende', text: text + (lv === 1 ? ' Die Zahlung wurde voll als Aufwand gebucht.' : ''),
      parts: parts, hints: ['Ausgabe im alten Jahr, Aufwand (teilweise) im neuen Jahr.', 'Der Anteil des neuen Jahres (' + c.newM + ' Monate) kommt am 31.12. auf 2900 Aktive Jahresabgrenzung.', 'Neues Jahr: ' + c.newM + ' × ' + e(c.tot / c.len) + ' = ' + e(c.newA) + '.'],
      explain: 'Vorauszahlung für ' + c.newM + ' Monate des neuen Jahres = ' + e(c.newA) + '. 31.12.: 2900 an ' + c.k + ' (Aufwand wird gekürzt). 01.01.: ' + c.k + ' an 2900 (Aufwand im neuen Jahr).' };
  } });

  reg({ id: 'rap-passiv', topic: 'lg5-rap', title: 'Passive Rechnungsabgrenzung (PRAP)', levels: [1, 2, 3], gen: function (r, lv) {
    const c = rapCase(r, false);
    const text = 'Am 1. ' + MONTH[c.start - 1] + ' erhalten wir ' + c.w + ' für ' + c.len + ' Monate im Voraus per Bank: ' + e(c.tot) + '.';
    if (lv === 3) {
      return { title: 'PRAP – sofortige Abgrenzung (wie FOS 2015, 3.2)', text: text + ' Buche den Zahlungseingang so, dass die Abgrenzung sofort berücksichtigt wird.',
        parts: [bk('Buchung am 1. ' + MONTH[c.start - 1], [['S', '2800', c.tot], ['H', c.k, c.oldA], ['H', '4900', c.newA]])],
        hints: ['Welcher Teil ist Ertrag des alten Jahres?', 'Einnahme jetzt, Ertrag teilweise erst im neuen Jahr → 4900 PRAP.', 'Alt: ' + e(c.oldA) + ' · Neu: ' + e(c.newA) + '.'],
        explain: '2800 ' + n(c.tot) + ' an ' + c.k + ' ' + n(c.oldA) + ' / 4900 ' + n(c.newA) + '. (Genau dieser Typ kam in der FOS-Prüfung 2015, Aufgabe 3.2.)' };
    }
    const parts = [];
    if (lv === 2) parts.push(bk('a) Zahlungseingang am 1. ' + MONTH[c.start - 1] + ' (zunächst voll als Ertrag)', [['S', '2800', c.tot], ['H', c.k, c.tot]]));
    parts.push(bk((lv === 2 ? 'b' : 'a') + ') Abgrenzung am 31.12.', [['S', c.k, c.newA], ['H', '4900', c.newA]]));
    parts.push(bk((lv === 2 ? 'c' : 'b') + ') Auflösung am 01.01.', [['S', '4900', c.newA], ['H', c.k, c.newA]]));
    return { title: 'PRAP – Abgrenzung zum Jahresende', text: text + (lv === 1 ? ' Der Betrag wurde voll als Ertrag gebucht.' : ''),
      parts: parts, hints: ['Einnahme im alten Jahr, Ertrag (teilweise) im neuen Jahr.', 'Der Anteil des neuen Jahres kommt am 31.12. auf 4900 Passive Jahresabgrenzung (nicht auf ein Rückstellungskonto!).', 'Neues Jahr: ' + c.newM + ' Monate = ' + e(c.newA) + '.'],
      explain: '31.12.: ' + c.k + ' an 4900 ' + n(c.newA) + ' (Ertrag wird gekürzt). 01.01.: 4900 an ' + c.k + ' (Ertrag im neuen Jahr).' };
  } });

  reg({ id: 'rap-reverse', topic: 'lg5-rap', title: 'Geschäftsfall zum Buchungssatz (rückwärts)', levels: [2, 3], gen: function (r, lv) {
    const c = rapCase(r, r.chance(0.5));
    const aktiv = c.k[0] !== '5';
    const lines = aktiv ? [['S', c.k, c.oldA], ['S', '2900', c.newA], ['H', '2800', c.tot]] : [['S', '2800', c.tot], ['H', c.k, c.oldA], ['H', '4900', c.newA]];
    const endM = (c.start + c.len - 2) % 12;
    const right = (aktiv ? 'Wir überweisen ' : 'Wir erhalten per Bank ') + c.w.replace(/^die /, 'die ') + ' für ' + MONTH[c.start - 1] + ' bis ' + MONTH[endM] + ' (' + e(c.tot) + ') bereits am 1. ' + MONTH[c.start - 1] + ' im Voraus.';
    const opts = [right,
      (aktiv ? 'Wir überweisen ' : 'Wir erhalten ') + c.w + ' für ' + MONTH[c.start - 1] + ' bis ' + MONTH[endM] + ' (' + e(c.tot) + ') erst nachträglich im neuen Jahr.',
      (aktiv ? 'Wir erhalten ' : 'Wir überweisen ') + c.w + ' für ' + MONTH[c.start - 1] + ' bis ' + MONTH[endM] + ' (' + e(c.tot) + ') im Voraus.',
      'Am 31.12. wird eine Rückstellung über ' + e(c.newA) + ' gebildet, weil die Höhe der Zahlung noch ungewiss ist.'];
    return { title: 'Rückwärts denken', text: 'Gegeben ist der Buchungssatz: <b>' + bookTxt(lines) + '</b>. Welcher Geschäftsfall liegt zugrunde?',
      parts: [chShuffled(r, 'Geschäftsfall', opts, { errType: 'geschaeftsfall', why: 'Die Bank nimmt ' + (aktiv ? 'ab' : 'zu') + ', ein Teil gehört ins neue Jahr (' + (aktiv ? '2900 ARAP' : '4900 PRAP') + ').' })],
      hints: ['Nimmt die Bank zu oder ab? Wird also gezahlt oder eingenommen?', aktiv ? '2900 = Ausgabe jetzt, Aufwand später.' : '4900 = Einnahme jetzt, Ertrag später.'],
      explain: right + ' Der Anteil des neuen Jahres (' + e(c.newA) + ') wird sofort abgegrenzt.' };
  } });

  /* ======================= LG 5.2.4 RÜCKSTELLUNGEN ======================= */

  reg({ id: 'rst', topic: 'lg5-rst', title: 'Rückstellungen bilden und auflösen', levels: [1, 2, 3], gen: function (r, lv) {
    const cases = [
      { aw: '7700', rk: '3800', w: 'eine zu erwartende Gewerbesteuernachzahlung für das abgelaufene Jahr', tax: false },
      { aw: '6770', rk: '3900', w: 'die voraussichtlichen Gerichtskosten eines laufenden Prozesses', tax: false },
      { aw: '6980', rk: '3900', w: 'voraussichtliche Garantieverpflichtungen aus Verkäufen des alten Jahres', tax: false },
      { aw: '6160', rk: '3900', w: 'eine im Dezember unterlassene Instandhaltung, die im Februar nachgeholt wird', tax: true }];
    const c = r.pick(lv === 3 ? cases.filter(function (x) { return x.tax || x.aw === '6770'; }) : cases.filter(function (x) { return !x.tax; }));
    const R = r.step(2000, 30000, 500);
    if (lv === 1) {
      return { title: 'Rückstellung bilden', text: 'Am 31.12. bilden wir eine Rückstellung für ' + c.w + '. Geschätzter Betrag: ' + e(R) + '.',
        parts: [bk('Buchung am 31.12.', [['S', c.aw, R], ['H', c.rk, R]])],
        hints: ['Der Aufwand gehört ins alte Jahr, Höhe/Fälligkeit sind ungewiss.', 'Aufwandskonto an Rückstellungskonto (3700/3800/3900).', 'Konten: ' + c.aw + ' an ' + c.rk + '.'],
        explain: 'Bildung: ' + c.aw + ' an ' + c.rk + ' ' + n(R) + '. Rückstellungen haben Verbindlichkeitscharakter (Passivseite), aber Höhe und/oder Fälligkeit sind ungewiss.' };
    }
    const fall = r.pick([1, 2, 3]);
    const pay = fall === 2 ? R : fall === 1 ? R - r.step(200, Math.floor(R * 0.4 / 100) * 100, 100) : R + r.step(200, Math.floor(R * 0.4 / 100) * 100, 100);
    const d = Math.abs(R - pay);
    if (lv === 2) {
      const l = fall === 1 ? [['S', c.rk, R], ['H', '2800', pay], ['H', '5490', d]] : fall === 2 ? [['S', c.rk, R], ['H', '2800', pay]] : [['S', c.rk, R], ['S', '6990', d], ['H', '2800', pay]];
      return { title: 'Rückstellung auflösen (Fall ' + fall + ')', text: 'Im alten Jahr wurde für ' + c.w + ' eine Rückstellung über ' + e(R) + ' gebildet. Im neuen Jahr zahlen wir per Bank ' + e(pay) + '.',
        parts: [bk('Buchung bei Zahlung', l)],
        hints: ['Vergleiche Rückstellung und Zahlung: zu hoch, richtig oder zu niedrig geschätzt?', 'Zu hoch → Rest ist Ertrag (5490 Periodenfremde Erträge). Zu niedrig → Rest ist Aufwand (6990 Periodenfremde Aufwendungen).', 'Differenz: ' + e(d) + '.'],
        explain: (fall === 1 ? 'Fall 1 (zu hoch geschätzt): Der nicht benötigte Teil ' + e(d) + ' ist periodenfremder Ertrag.' : fall === 2 ? 'Fall 2: Rückstellung = Zahlung, sie wird einfach aufgelöst.' : 'Fall 3 (zu niedrig geschätzt): Der Mehrbetrag ' + e(d) + ' ist periodenfremder Aufwand.') + ' ' + bookTxt(l) };
    }
    const u = U.r2(pay * 0.19), g = U.r2(pay + u);
    const who = c.aw === '6770' ? 'Die Rechnung unseres Rechtsanwalts' : 'Die Rechnung der Instandhaltungsfirma';
    const l = fall === 1 ? [['S', c.rk, R], ['S', '2600', u], ['H', '4400', g], ['H', '5490', d]] : fall === 2 ? [['S', c.rk, R], ['S', '2600', u], ['H', '4400', g]] : [['S', c.rk, R], ['S', '6990', d], ['S', '2600', u], ['H', '4400', g]];
    return { title: 'Rückstellung mit Eingangsrechnung (wie FOS 2014, 3.3)', text: 'Rückstellung aus dem Vorjahr: ' + e(R) + '. ' + who + ' trifft ein: ' + e(pay) + ' netto + 19 % USt, zahlbar in 30 Tagen.',
      parts: [bk('Buchung bei Rechnungseingang', l)],
      hints: ['Die Rückstellung wird aufgelöst, die Rechnung wird zur Verbindlichkeit (4400).', 'Vorsteuer aus der Rechnung nicht vergessen. Differenz zur Rückstellung → 5490 oder 6990.', 'Vorsteuer ' + e(u) + ', Rechnungsbetrag ' + e(g) + ', Differenz ' + e(d) + '.'],
      explain: bookTxt(l) + '. (Vergleiche FOS 2014: 3900 15.000 / 6990 5.000 / 2600 3.800 an 44003 23.800.)' };
  } });

  reg({ id: 'rst-theorie', topic: 'lg5-rst', title: 'Rückstellung oder Verbindlichkeit?', levels: [1, 2, 3], gen: function (r, lv) {
    const cases = [
      ['Die Höhe einer Gewerbesteuernachzahlung für das alte Jahr steht noch nicht fest.', 0],
      ['Die Dezembermiete (genau bekannt) wird erst am 5. Januar bezahlt.', 1],
      ['Für einen Prozess rechnen wir mit Gerichtskosten, das Urteil steht noch aus.', 0],
      ['Für verkaufte Maschinen erwarten wir Garantieleistungen, Höhe geschätzt.', 0],
      ['Die Stromrechnung für Dezember (Betrag bekannt) wird im Januar bezahlt.', 1],
      ['Wir haben im Voraus Miete für Januar erhalten.', 2],
      ['Eine im Dezember unterlassene Instandhaltung wird im Februar nachgeholt (Kosten geschätzt).', 0]];
    const c = r.pick(cases);
    const opts = ['Rückstellung (3700/3800/3900)', 'Sonstige Verbindlichkeit (4890)', 'Passive Rechnungsabgrenzung (4900)'];
    return { title: 'Einordnen', text: c[0] + ' Wie wird der Sachverhalt am 31.12. erfasst?', parts: [ch('Einordnung', opts, c[1], { errType: 'begriff', why: 'Rückstellung: Höhe und/oder Fälligkeit ungewiss. Sonstige Verbindlichkeit: Höhe und Fälligkeit bekannt. PRAP: Einnahme jetzt, Ertrag später.' })],
      hints: ['Sind Höhe und Fälligkeit bekannt oder ungewiss?'], explain: 'Merke (S. 12): Bei sonstigen Verbindlichkeiten sind Fälligkeit und Höhe bekannt, bei Rückstellungen ist die Fälligkeit ungewiss und die Höhe muss geschätzt werden.' };
  } });

  /* ======================= LG 5.3 BEWERTUNG ======================= */

  reg({ id: 'bew-av', topic: 'lg5-av', title: 'Bewertung des Anlagevermögens', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv === 1) {
      const ak = r.step(50000, 400000, 10000), drop = r.step(10000, Math.floor(ak * 0.5 / 10000) * 10000, 10000);
      const dauer = r.chance(0.5);
      const obj = r.pick(['ein unbebautes Grundstück', 'ein Lagergrundstück']);
      return { title: 'Gemildertes Niederstwertprinzip', text: 'Wir besitzen ' + obj + ' (Anschaffungskosten ' + e(ak) + '). Am Bilanzstichtag beträgt der Wert nur noch ' + e(ak - drop) + '. Die Wertminderung ist voraussichtlich ' + (dauer ? '<b>dauerhaft</b> (z. B. Bodenverunreinigung).' : '<b>nur vorübergehend</b> (kurzfristige Marktschwankung).'),
        parts: [num('Bilanzansatz', dauer ? ak - drop : ak), ch('Begründung', ['Gemildertes NWP: Abschreibung nur bei dauerhafter Wertminderung', 'Strenges NWP: immer der niedrigere Wert', 'Höchstwertprinzip'], 0, { errType: 'prinzip' })],
        hints: ['Grundstücke sind Anlagevermögen – welche Form des NWP gilt dort?', 'Beim AV wird nur bei DAUERHAFTER Wertminderung abgeschrieben.'],
        explain: 'Anlagevermögen → gemildertes NWP (§ 253 Abs. 3). ' + (dauer ? 'Dauerhaft → Abschreibung auf ' + e(ak - drop) + '.' : 'Nur vorübergehend → keine Abschreibung, Ansatz bleibt ' + e(ak) + '.') };
    }
    if (lv === 2) {
      const ak = r.step(50000, 300000, 10000);
      const k1 = ak - r.step(10000, Math.floor(ak * 0.4 / 10000) * 10000, 5000);
      const k2 = r.step(k1 + 5000, ak - 5000 > k1 + 5000 ? ak - 5000 : k1 + 5000, 5000);
      const k3 = ak + r.step(10000, 60000, 5000);
      return { title: 'Wertpapiere des Anlagevermögens (wie Nr. 337)', text: 'Kaufpreis eines Aktienpakets (Finanzanlage): ' + e(ak) + '. Kurswert am Ende des 1. Jahres: ' + e(k1) + ', am Ende des 2. Jahres: ' + e(k2) + ', am Ende des 3. Jahres: ' + e(k3) + '.',
        parts: [num('Wertansatz Ende Jahr 1', Math.min(ak, k1)), num('Wertansatz Ende Jahr 2', Math.min(ak, k2)), num('Wertansatz Ende Jahr 3', Math.min(ak, k3)),
          ch('Warum nicht ' + e(k3) + ' im 3. Jahr?', ['Anschaffungskosten sind die Obergrenze (Realisationsprinzip)', 'Weil Finanzanlagen nie zugeschrieben werden dürfen', 'Wegen des Höchstwertprinzips'], 0, { errType: 'prinzip' })],
        hints: ['NWP: von zwei möglichen Werten der niedrigere (AK oder Kurs).', 'Steigt der Wert wieder, muss zugeschrieben werden (Wertaufholung) – aber höchstens bis zu den AK.'],
        explain: 'Jahr 1: ' + e(Math.min(ak, k1)) + ' · Jahr 2: ' + e(Math.min(ak, k2)) + ' (Wertaufholung) · Jahr 3: ' + e(ak) + ' – nicht realisierte Gewinne über den AK dürfen nicht ausgewiesen werden.' };
    }
    const nd = r.pick([4, 5, 8]), afa = r.step(5000, 40000, 2500), ak = afa * nd;
    const yr = r.int(2, nd - 1);
    const bwVor = ak - yr * afa;
    const target = r.step(Math.max(2500, Math.floor(bwVor * 0.1 / 2500) * 2500), Math.floor(bwVor * 0.7 / 2500) * 2500, 2500);
    const apl = bwVor - target;
    const asset = r.pick([{ k: '0860', w: 'Kaufpreis einer EDV-Anlage' }, { k: '0700', w: 'Anschaffungskosten einer Fertigungsmaschine' }, { k: '0840', w: 'Anschaffungskosten eines Lkw' }]);
    return { title: 'Planmäßige + außerplanmäßige Abschreibung (wie Nr. 339)', text: asset.w + ': ' + e(ak) + ', Nutzungsdauer ' + nd + ' Jahre, linear. Am Ende des ' + yr + '. Jahres beträgt der Wert wegen eines verbesserten Nachfolgemodells (technischer Fortschritt, dauerhafte Wertminderung) nur noch ' + e(target) + '.',
      parts: [num('Planmäßige Abschreibung pro Jahr', afa), num('Buchwert Ende Jahr ' + yr + ' nach planmäßiger AfA', bwVor), num('Außerplanmäßige Abschreibung', apl),
        bk('Buchungssatz am Ende des ' + yr + '. Jahres', [['S', '6520', afa], ['S', '6550', apl], ['H', asset.k, afa + apl]])],
      hints: ['Erst planmäßig abschreiben, dann den Rest bis zum niedrigeren Wert außerplanmäßig.', '6520 = planmäßig, 6550 = außerplanmäßig.', 'Außerplanmäßig = Buchwert nach planmäßiger AfA − ' + e(target) + '.'],
      explain: 'AfA = ' + e(ak) + ' ÷ ' + nd + ' = ' + e(afa) + '. Buchwert nach Jahr ' + yr + ': ' + e(bwVor) + '. Außerplanmäßig: ' + e(bwVor) + ' − ' + e(target) + ' = ' + e(apl) + '. Buchung: 6520 ' + n(afa) + ' / 6550 ' + n(apl) + ' an ' + asset.k + ' ' + n(afa + apl) + ' (oder zwei getrennte Sätze).' };
  } });

  function exactAvg(r, tries, make) {
    for (let i = 0; i < tries; i++) { const x = make(); if (x) return x; }
    return null;
  }

  reg({ id: 'bew-uv-einfach', topic: 'lg5-uv', title: 'Einfacher gewogener Durchschnitt', levels: [1, 2, 3], gen: function (r, lv) {
    const base = r.pick([{ lo: 180, hi: 260, step: 5, q: 500 }, { lo: 4000, hi: 6000, step: 50, q: 100 }]);
    const x = exactAvg(r, 800, function () {
      const rows = [];
      for (let i = 0; i < 5; i++) rows.push({ q: r.int(2, 9) * base.q, p: r.step(base.lo, base.hi, base.step) / 100 });
      const Q = U.sum(rows, function (t) { return t.q; }), V = U.r2(U.sum(rows, function (t) { return t.q * t.p; }));
      if (Math.round(V * 100) % Q !== 0) return null;
      return { rows: rows, Q: Q, V: V, avg: U.r2(V / Q) };
    }) || { rows: [{ q: 1500, p: 2.00 }, { q: 4500, p: 1.80 }, { q: 2000, p: 2.10 }, { q: 3000, p: 2.35 }, { q: 2000, p: 2.15 }], Q: 13000, V: 26650, avg: 2.05 };
    const labels = ['01.01. Anfangsbestand', '05.02. Zugang', '27.04. Zugang', '08.06. Zugang', '15.10. Zugang'];
    const inv = Math.round(x.Q * r.pick([0.3, 0.4, 0.5]) / base.q) * base.q;
    const day = U.r2(x.avg + (r.chance(0.5) ? 1 : -1) * r.step(base.step, base.step * 8, base.step) / 100);
    const bil = U.r2(inv * Math.min(x.avg, day));
    const grid = { type: 'grid', label: 'Werte berechnen', cols: ['Menge', 'AK je Einheit', 'Wert'], rows: x.rows.map(function (t, i) { return { label: labels[i], cells: [{ given: t.q, dec: 0 }, { given: t.p }, lv >= 2 ? { answer: U.r2(t.q * t.p) } : { given: U.r2(t.q * t.p) }] }; }).concat([{ label: 'Summe', cells: [{ answer: x.Q, dec: 0 }, { given: '' }, { answer: x.V }] }]) };
    const parts = [grid, num('Durchschnittliche Anschaffungskosten je Einheit', x.avg), num('Bilanzansatz (Inventurbestand ' + n(inv, 0) + ' Stück, Tageswert ' + e(day) + ')', bil),
      ch('Begründung', ['Strenges NWP: der niedrigere Wert aus Ø-AK und Tageswert', 'Gemildertes NWP: nur bei dauerhafter Wertminderung', 'Es gilt immer der Tageswert'], 0, { errType: 'prinzip' })];
    return { title: 'Einfache Durchschnittsbewertung (§ 240 Abs. 4 HGB)', text: 'Bewerte den Endbestand eines Rohstoffs mit dem einfachen gewogenen Durchschnitt. Inventurbestand am 31.12.: ' + n(inv, 0) + ' Stück, Tageswert am 31.12.: ' + e(day) + ' pro Stück.',
      parts: lv === 1 ? parts.slice(1) : parts, hints: ['Ø-AK = Gesamtwert aller Bestände (inkl. Anfangsbestand) ÷ Gesamtmenge.', 'Umlaufvermögen → strenges NWP: niedrigeren Wert aus Ø-AK und Tageswert nehmen.', 'Gesamtwert ' + e(x.V) + ' ÷ ' + n(x.Q, 0) + ' Stück.'],
      explain: 'Ø = ' + e(x.V) + ' ÷ ' + n(x.Q, 0) + ' = ' + e(x.avg) + '. Tageswert ' + e(day) + ' → niedrigerer Wert ' + e(Math.min(x.avg, day)) + '. Bilanzansatz: ' + n(inv, 0) + ' × ' + e(Math.min(x.avg, day)) + ' = ' + e(bil) + ' (strenges NWP).' };
  } });

  reg({ id: 'bew-uv-perm', topic: 'lg5-uv', title: 'Permanente Durchschnittsbewertung', levels: [1, 2, 3], gen: function (r, lv) {
    const x = exactAvg(r, 3000, function () {
      const ab = r.int(4, 16) * 100, p0 = r.step(300, 600, 5) / 100;
      const seq = [{ t: 'AB', q: ab, p: p0 }];
      let Q = ab, V = U.r2(ab * p0);
      const steps = [['-', 0.25], ['+'], ['-', 0.4], ['+'], ['-', 0.2]];
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        const avg = V / Q;
        if (Math.abs(avg * 100 - Math.round(avg * 100)) > 1e-6) return null;
        if (s[0] === '-') {
          const q = Math.max(100, Math.round(Q * s[1] / 100) * 100);
          if (q >= Q) return null;
          seq.push({ t: 'Abgang', q: q, p: U.r2(avg), v: U.r2(q * avg) }); Q -= q; V = U.r2(V - q * avg);
          seq.push({ t: 'Bestand', q: Q, p: U.r2(avg), v: V });
        } else {
          const q = r.int(2, 10) * 100, p = r.step(300, 600, 5) / 100;
          seq.push({ t: 'Zugang', q: q, p: p, v: U.r2(q * p) }); Q += q; V = U.r2(V + q * p);
          const a2 = V / Q; if (Math.abs(a2 * 100 - Math.round(a2 * 100)) > 1e-6) return null;
          seq.push({ t: 'Bestand', q: Q, p: U.r2(a2), v: V });
        }
      }
      return { seq: seq, Q: Q, V: V, avg: U.r2(V / Q) };
    }) || { Q: 1000, V: 4100, avg: 4.10, seq: [{ t: 'AB', q: 800, p: 4.20 }, { t: 'Abgang', q: 200, p: 4.20, v: 840 }, { t: 'Bestand', q: 600, p: 4.20, v: 2520 }, { t: 'Zugang', q: 400, p: 4.00, v: 1600 }, { t: 'Bestand', q: 1000, p: 4.12, v: 4120 }, { t: 'Abgang', q: 400, p: 4.12, v: 1648 }, { t: 'Bestand', q: 600, p: 4.12, v: 2472 }, { t: 'Zugang', q: 600, p: 4.08, v: 2448 }, { t: 'Bestand', q: 1200, p: 4.10, v: 4920 }, { t: 'Abgang', q: 200, p: 4.10, v: 820 }, { t: 'Bestand', q: 1000, p: 4.10, v: 4100 }] };
    const rows = x.seq.map(function (s, i) {
      if (i === 0) return { label: 'AB', cells: [{ given: s.q, dec: 0 }, { given: s.p }, lv >= 2 ? { answer: U.r2(s.q * s.p) } : { given: U.r2(s.q * s.p) }] };
      if (s.t === 'Zugang') return { label: '+ Zugang', cells: [{ given: s.q, dec: 0 }, { given: s.p }, lv >= 2 ? { answer: s.v } : { given: s.v }] };
      if (s.t === 'Abgang') return { label: '− Abgang', cells: [{ given: s.q, dec: 0 }, lv >= 2 ? { answer: s.p } : { given: s.p }, lv >= 2 ? { answer: s.v } : { given: s.v }] };
      return { label: '= Bestand', cells: [lv >= 3 ? { answer: s.q, dec: 0 } : { given: s.q, dec: 0 }, { answer: s.p }, { answer: s.v }] };
    });
    const parts = [{ type: 'grid', label: 'Durchschnittswertermittlung', cols: ['Menge', 'AK je Einheit in €', 'Wert in €'], rows: rows }];
    if (lv === 3) {
      const day = U.r2(x.avg - r.step(5, 40, 5) / 100);
      parts.push(num('Bilanzansatz bei Tageswert ' + e(day) + ' je Stück', U.r2(x.Q * day)));
    }
    return { title: 'Permanente Durchschnittsbewertung (wie FOS 2015)', text: 'Ermittle die Werte nach der permanenten Durchschnittsbewertung: Nach jedem Zugang wird ein neuer Durchschnittspreis berechnet, Abgänge werden zum aktuellen Durchschnitt bewertet.',
      parts: parts, hints: ['Nach jedem Zugang: neuer Ø = Gesamtwert ÷ Gesamtmenge.', 'Abgang = Menge × aktueller Ø. Bestand = Wert vorher − Abgangswert.', 'Endbestand: ' + n(x.Q, 0) + ' Stück.'],
      explain: 'Endbestand ' + n(x.Q, 0) + ' Stück × ' + e(x.avg) + ' = ' + e(x.V) + '. Abgänge immer mit dem Durchschnitt, der unmittelbar vor dem Abgang gilt.' };
  } });

  reg({ id: 'bew-uv-nwp', topic: 'lg5-uv', title: 'Strenges NWP und Wertaufholung im UV', levels: [1, 2, 3], gen: function (r, lv) {
    const liters = r.int(10, 60) * 1000, ak = r.step(45, 95, 1) / 100;
    const t1 = U.r2(ak - r.step(2, 10, 1) / 100), t2 = U.r2(ak + r.step(2, 10, 1) / 100);
    const parts = [num('Bilanzansatz Jahr 1 (gesamt)', liters * Math.min(ak, t1)),
      ch('Prinzip im Jahr 1', ['Strenges NWP – im UV immer der niedrigere Wert', 'Gemildertes NWP – nur bei dauerhafter Wertminderung', 'Höchstwertprinzip'], 0, { errType: 'prinzip' })];
    if (lv >= 2) parts.push(num('Bilanzansatz Jahr 2 (Restbestand unverändert, Tageswert ' + n(t2) + ' €/l)', liters * Math.min(ak, t2)));
    return { title: 'Heizöl im Umlaufvermögen (wie S. 18)', text: 'Wir lagern ' + n(liters, 0) + ' Liter Heizöl, gekauft für ' + n(ak) + ' €/l. Am Ende von Jahr 1 beträgt der Marktpreis ' + n(t1) + ' €/l.' + (lv >= 2 ? ' Am Ende von Jahr 2 ist der Bestand unverändert, der Preis liegt bei ' + n(t2) + ' €/l.' : ''),
      parts: parts, hints: ['Umlaufvermögen → strenges NWP.', 'Steigt der Wert wieder, wird zugeschrieben – höchstens bis zu den Anschaffungskosten.'],
      explain: 'Jahr 1: min(' + n(ak) + '; ' + n(t1) + ') = ' + n(Math.min(ak, t1)) + ' €/l → ' + e(U.r2(liters * Math.min(ak, t1))) + '. Jahr 2: Zuschreibung bis zu den AK (' + n(ak) + ' €/l) → ' + e(U.r2(liters * ak)) + ', nicht ' + n(t2) + ' €/l.' };
  } });

  reg({ id: 'ford', topic: 'lg5-ford', title: 'Zweifelhafte und uneinbringliche Forderungen', levels: [1, 2, 3], gen: function (r, lv) {
    const net = r.step(1000, 20000, 500), u = U.r2(net * 0.19), g = U.r2(net + u);
    if (lv === 1) {
      return { title: 'Forderung wird zweifelhaft', text: 'Wir haben einem Kunden Erzeugnisse für ' + e(net) + ' netto + 19 % USt auf Ziel verkauft. Jetzt erfahren wir, dass über sein Vermögen ein Insolvenzverfahren beantragt wurde.',
        parts: [bk('a) Buchung beim Verkauf', [['S', '2400', g], ['H', '5000', net], ['H', '4800', u]]), bk('b) Umbuchung der Forderung', [['S', '2470', g], ['H', '2400', g]]),
          ch('Wie ist die Forderung jetzt einzustufen?', ['zweifelhaft', 'einwandfrei', 'uneinbringlich'], 0, { errType: 'begriff' })],
        hints: ['Zahlungseingang unsicher → zweifelhafte Forderung.', 'Umbuchung auf 2470 mit dem Bruttobetrag; die USt wird noch NICHT berichtigt.'],
        explain: 'Verkauf: 2400 an 5000/4800. Insolvenzantrag → zweifelhaft → 2470 an 2400 ' + n(g) + ' (brutto). Umsatzsteuer erst bei endgültigem Ausfall berichtigen.' };
    }
    if (lv === 2) {
      const total = r.chance(0.5);
      if (total) {
        return { title: 'Endgültiger Ausfall (wie Nr. 349)', text: 'Eine zweifelhafte Forderung über ' + e(g) + ' (brutto, 19 % USt) wird endgültig uneinbringlich – das Insolvenzverfahren wurde mangels Masse abgewiesen.',
          parts: [bk('Abschreibung', [['S', '6951', net], ['S', '4800', u], ['H', '2470', g]])],
          hints: ['Abgeschrieben wird immer der NETTObetrag.', 'Die enthaltene USt wird zurückgeholt: 4800 im Soll.', 'Netto = ' + e(g) + ' ÷ 1,19 = ' + e(net) + '.'],
          explain: '6951 ' + n(net) + ' / 4800 ' + n(u) + ' an 2470 ' + n(g) + '.' };
      }
      const q = r.pick([10, 20, 25, 30, 40, 50, 60]);
      const pay = U.r2(g * q / 100), lossN = U.r2(net * (100 - q) / 100), lossU = U.r2(g - pay - lossN);
      return { title: 'Insolvenzquote (wie Nr. 350)', text: 'Das Insolvenzverfahren über eine zweifelhafte Forderung von ' + e(g) + ' (brutto) wird abgeschlossen. Die Quote beträgt ' + q + ' %; die Gutschrift erfolgt per Bank. Der Rest ist uneinbringlich.',
        parts: [bk('Buchung', [['S', '2800', pay], ['S', '6951', lossN], ['S', '4800', lossU], ['H', '2470', g]])],
        hints: ['Die Quote wird als Bruttobetrag überwiesen.', 'Ausfall brutto = Forderung − Zahlung; davon netto abschreiben, USt berichtigen.', 'Zahlung ' + e(pay) + '; Ausfall brutto ' + e(U.r2(g - pay)) + '.'],
        explain: '2800 ' + n(pay) + ' / 6951 ' + n(lossN) + ' / 4800 ' + n(lossU) + ' an 2470 ' + n(g) + '.' };
    }
    const g2 = U.r2(r.step(500, 9000, 100) * 1.19), net2 = U.r2(g2 / 1.19), u2 = U.r2(g2 - net2);
    return { title: 'Zahlung auf eine abgeschriebene Forderung (wie Nr. 352)', text: 'Im Folgejahr erhalten wir auf eine bereits als uneinbringlich abgeschriebene Forderung unerwartet ' + e(g2) + ' (brutto) per Banküberweisung.',
      parts: [bk('Buchung', [['S', '2800', g2], ['H', '5455', net2], ['H', '4800', u2]]), ch('Warum wird 4800 im Haben gebucht?', ['Die Umsatzsteuerschuld lebt wieder auf, da ein vereinnahmtes Entgelt vorliegt', 'Weil wir Vorsteuer zurückbekommen', 'Weil die Forderung wieder zweifelhaft ist'], 0, { errType: 'ust' })],
      hints: ['Die Forderung existiert nicht mehr – der Zahlungseingang ist ein Ertrag.', 'Konto 5455 Erträge aus abgeschriebenen Forderungen; die USt lebt wieder auf.'],
      explain: '2800 ' + n(g2) + ' an 5455 ' + n(net2) + ' / 4800 ' + n(u2) + '.' };
  } });

  /* ======================= LG 5.4 FREMDWÄHRUNG ======================= */

  const CUR = [{ c: 'USD', lo: 1.30, hi: 1.40 }, { c: 'CHF', lo: 1.55, hi: 1.80 }, { c: 'CZK', lo: 26.5, hi: 28.5 }, { c: 'GBP', lo: 0.82, hi: 0.90 }];
  function rate(r, cur) { return U.rn(cur.lo + r() * (cur.hi - cur.lo), 4); }

  reg({ id: 'fw-kurz', topic: 'lg5-fw', title: 'Fremdwährungsverbindlichkeit, Restlaufzeit ≤ 1 Jahr', levels: [1, 2, 3], gen: function (r, lv) {
    const cur = r.pick(CUR), m = r.pick(MAT);
    const amt = cur.c === 'CZK' ? r.step(200000, 900000, 50) : r.step(5000, 200000, 500);
    let k0 = rate(r, cur), k1 = rate(r, cur);
    while (Math.abs(k1 - k0) < 0.0005 * k0 * 10) k1 = rate(r, cur);
    const v0 = U.r2(amt / k0), v1 = U.r2(amt / k1), diff = U.r2(v0 - v1);
    const gain = diff > 0;
    const l = gain ? [['S', '4400', diff], ['H', '5430', diff]] : [['S', '6940', -diff], ['H', '4400', -diff]];
    const parts = [num('Wert beim Zugang in €', v0, { formula: true }), bk('Buchung beim Zugang', [['S', m.k, v0], ['H', '4400', v0]]), num('Bilanzansatz am 31.12. in €', v1)];
    if (lv >= 2) { parts.push(num('Differenz (Betrag in €)', Math.abs(diff), { abs: true })); parts.push(ch('Nicht realisierter …', ['Gewinn', 'Verlust'], gain ? 0 : 1, { errType: 'vorzeichen' })); parts.push(ch('Das Imparitätsprinzip wird …', ['gewahrt', 'durchbrochen'], gain ? 1 : 0, { errType: 'prinzip' })); }
    parts.push(bk('Buchung am 31.12.', l));
    if (lv === 3) parts.push(tx('Begründe den Bilanzansatz (wie FOS 2014, 4.3/4.4).', [['abschlussstichtag', 'stichtag', '31 12'], ['1 jahr', 'ein jahr', 'restlaufzeit', 'laufzeit'], ['imparit'], [gain ? 'gewinn' : 'verlust']], 3,
      'Bei Restlaufzeiten bis zu einem Jahr ist die Fremdwährungsverbindlichkeit zum Devisenkassamittelkurs am Abschlussstichtag zu bewerten. Dadurch entsteht ein nicht realisierter ' + (gain ? 'Gewinn – das Imparitätsprinzip wird durchbrochen.' : 'Verlust – das Imparitätsprinzip wird gewahrt.')));
    return { title: 'Fremdwährung ≤ 1 Jahr (wie Nr. 359–378)', text: 'Wir kaufen ' + m.w + ' für ' + n(amt, 0) + ' ' + cur.c + ' auf Ziel (Zahlungsziel 60 Tage, Restlaufzeit ≤ 1 Jahr). DKMK beim Zugang: ' + n(k0, 4) + ' ' + cur.c + '/€. DKMK am Abschlussstichtag 31.12.: ' + n(k1, 4) + ' ' + cur.c + '/€.',
      parts: parts, hints: ['Euro = Fremdwährung ÷ Kurs.', 'Restlaufzeit ≤ 1 Jahr → IMMER der Wert am Abschlussstichtag (egal ob höher oder niedriger).', gain ? 'Wert gesunken → nicht realisierter Gewinn: 4400 an 5430.' : 'Wert gestiegen → nicht realisierter Verlust: 6940 an 4400.'],
      explain: 'Zugang: ' + n(amt, 0) + ' ÷ ' + n(k0, 4) + ' = ' + e(v0) + ' (' + m.k + ' an 4400). 31.12.: ' + n(amt, 0) + ' ÷ ' + n(k1, 4) + ' = ' + e(v1) + '. ' + e(v0) + ' − ' + e(v1) + ' = ' + n(diff) + ' € → nicht realisierter ' + (gain ? 'Gewinn; das Imparitätsprinzip wird durchbrochen (4400 an 5430).' : 'Verlust; das Imparitätsprinzip wird gewahrt (6940 an 4400).') };
  } });

  reg({ id: 'fw-lang', topic: 'lg5-fw', title: 'Fremdwährungsdarlehen, Restlaufzeit > 1 Jahr', levels: [1, 2, 3], gen: function (r, lv) {
    const cur = r.pick(CUR.filter(function (c) { return c.c !== 'CZK'; }));
    const amt = r.step(50000, 500000, 5000);
    const k0 = rate(r, cur); let k1 = rate(r, cur);
    while (Math.abs(k1 - k0) < 0.005 * k0) k1 = rate(r, cur);
    const v0 = U.r2(amt / k0), v1 = U.r2(amt / k1);
    const up = v1 > v0;
    const parts = [num('Wert bei Aufnahme in €', v0), bk('Buchung bei Aufnahme', [['S', '2800', v0], ['H', '4250', v0]]), num('Bilanzansatz am 31.12. in €', Math.max(v0, v1)),
      bk('Buchung am 31.12. (ggf. „keine Buchung“ ankreuzen)', up ? [['S', '6940', U.r2(v1 - v0)], ['H', '4250', U.r2(v1 - v0)]] : [])];
    let zinsTxt = '';
    if (lv === 3) {
      const p = r.pick([3, 4, 5, 6]), mo = r.int(2, 6);
      const z = U.r2(amt * p / 100 * mo / 12 / k1);
      zinsTxt = ' Der Zinssatz beträgt ' + p + ' % p. a.; für ' + mo + ' Monate sind am 31.12. Zinsen aufgelaufen, die erst im neuen Jahr gezahlt werden (Umrechnung zum DKMK am 31.12.).';
      parts.push(num('Zinsen in €', z, { formula: true }));
      parts.push(bk('Buchung der Zinsen am 31.12.', [['S', '7510', z], ['H', '4890', z]]));
    }
    return { title: 'Fremdwährung > 1 Jahr (Darlehen)', text: 'Wir nehmen ein Darlehen über ' + n(amt, 0) + ' ' + cur.c + ' auf (Laufzeit 5 Jahre); der Betrag wird dem Bankkonto gutgeschrieben. DKMK bei Aufnahme: ' + n(k0, 4) + ' ' + cur.c + '/€; DKMK am 31.12.: ' + n(k1, 4) + ' ' + cur.c + '/€.' + zinsTxt,
      parts: parts, hints: ['Restlaufzeit > 1 Jahr → Höchstwertprinzip: der HÖHERE der beiden Euro-Werte.', up ? 'Der Wert ist gestiegen → Differenz als Aufwand buchen (6940 an 4250).' : 'Der Wert ist gesunken → der höhere Wert ist schon gebucht → keine Buchung.', 'Zinsen: % × Monate/12 × Fremdwährungsbetrag ÷ DKMK → 7510 an 4890.'],
      explain: 'Aufnahme: ' + e(v0) + ' (2800 an 4250). 31.12.: ' + e(v1) + '. Höchstwertprinzip → Bilanzansatz ' + e(Math.max(v0, v1)) + '. ' + (up ? 'Nicht realisierter Verlust ' + e(U.r2(v1 - v0)) + ' → 6940 an 4250.' : 'Der niedrigere Wert darf nicht angesetzt werden (kein Ausweis nicht realisierter Gewinne) → keine Buchung.') };
  } });

  reg({ id: 'fw-regeln', topic: 'lg5-fw', title: 'Regeln zu Fremdwährungsverbindlichkeiten', levels: [1, 2, 3], gen: function (r) {
    const Q = [
      ['Welcher Wert wird bei einer Fremdwährungsverbindlichkeit mit Restlaufzeit ≤ 1 Jahr angesetzt?', ['Immer der Wert am Abschlussstichtag', 'Immer der höhere Wert', 'Immer der Wert beim Zugang'], 0],
      ['Welcher Wert wird bei einer Fremdwährungsverbindlichkeit mit Restlaufzeit > 1 Jahr angesetzt?', ['Der höhere Wert aus Zugang und Abschlussstichtag', 'Immer der Wert am Abschlussstichtag', 'Der niedrigere Wert'], 0],
      ['Was besagt das Imparitätsprinzip?', ['Nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden', 'Gewinne und Verluste werden gleich behandelt', 'Nur realisierte Verluste werden ausgewiesen'], 0],
      ['Wofür steht DKMK?', ['Devisenkassamittelkurs (Mittelwert aus Geld- und Briefkurs)', 'Durchschnittlicher Kurs der Monatskurse', 'Devisenkurs bei Kauf'], 0],
      ['Restlaufzeit ≤ 1 Jahr, der Euro-Wert der Verbindlichkeit ist am 31.12. gesunken. Was gilt?', ['Nicht realisierter Gewinn wird gebucht – Imparitätsprinzip durchbrochen (4400 an 5430)', 'Keine Buchung – Höchstwertprinzip', 'Verlust buchen (6940 an 4400)'], 0],
      ['Restlaufzeit > 1 Jahr, der Euro-Wert des Darlehens ist am 31.12. gesunken. Was gilt?', ['Keine weitere Buchung – der höhere Wert ist bereits gebucht', 'Gewinn buchen (4250 an 5430)', 'Wert am Abschlussstichtag ansetzen'], 0],
      ['Wie rechnet man 10.000 USD bei einem Kurs von 1,25 USD/€ in Euro um?', ['10.000 ÷ 1,25 = 8.000 €', '10.000 × 1,25 = 12.500 €', '10.000 − 1,25'], 0]];
    const q = r.pick(Q);
    return { title: 'Regeln zur Schuldenbewertung', text: q[0], parts: [chShuffled(r, 'Antwort', q[1], { errType: 'prinzip' })], hints: ['Denk an die Tabelle auf S. 24/25: > 1 Jahr vs. ≤ 1 Jahr.'], explain: q[1][0] + '.' };
  } });

  /* ======================= LG 5.3.1/2 GRUNDSÄTZE, 5.1, 5.5, 5.6 ======================= */

  reg({ id: 'grunds', topic: 'lg5-grunds', title: 'Bewertungsgrundsätze erkennen', levels: [1, 2, 3], gen: function (r) {
    const P = ['Bilanzidentität', 'Unternehmensfortführung (Going Concern)', 'Einzelbewertung', 'Stichtagsprinzip (wertaufhellende Tatsachen)', 'Vorsichtsprinzip', 'Periodenabgrenzung', 'Bewertungsstetigkeit', 'Realisationsprinzip', 'Imparitätsprinzip', 'Niederstwertprinzip', 'Höchstwertprinzip', 'Maßgeblichkeitsgrundsatz'];
    const S = [
      ['Die Werte der Eröffnungsbilanz 2027 müssen mit denen der Schlussbilanz 2026 übereinstimmen.', 0],
      ['Es wird davon ausgegangen, dass das Unternehmen weiter besteht – Maschinen werden nicht mit Schrottwerten bewertet.', 1],
      ['Jede Maschine wird für sich bewertet; Wertsteigerungen der einen dürfen nicht mit Wertverlusten der anderen verrechnet werden.', 2],
      ['Am 15. Januar erfahren wir, dass ein Kunde bereits im Dezember zahlungsunfähig war. Das wird im Jahresabschluss noch berücksichtigt.', 3],
      ['Miete für Dezember wird erst im Januar bezahlt, aber dem alten Jahr als Aufwand zugeordnet.', 5],
      ['Ein Unternehmen hat bisher nach der Durchschnittsmethode bewertet und darf nicht einfach jedes Jahr wechseln.', 6],
      ['Ein Grundstück ist im Wert gestiegen; der Gewinn darf erst beim Verkauf ausgewiesen werden.', 7],
      ['Ein Kursverlust bei einer Fremdwährungsschuld (> 1 Jahr) wird gebucht, ein Kursgewinn nicht.', 8],
      ['Rohstoffe werden mit dem niedrigeren Wert aus Anschaffungskosten und Tageswert angesetzt.', 9],
      ['Eine Darlehensschuld in Fremdwährung (> 1 Jahr) wird mit dem höheren Wert angesetzt.', 10],
      ['Die Wertansätze der Handelsbilanz gelten auch für die Steuerbilanz, wenn das Steuerrecht nichts anderes vorschreibt.', 11],
      ['Alle vorhersehbaren Risiken und Verluste sind zu berücksichtigen – im Zweifel Vermögen niedriger und Schulden höher ansetzen.', 4]];
    const s = r.pick(S);
    const wrong = r.shuffle(P.filter(function (_, i) { return i !== s[1]; })).slice(0, 3);
    const opts = r.shuffle([P[s[1]]].concat(wrong));
    return { title: 'Welcher Grundsatz?', text: s[0], parts: [ch('Grundsatz', opts, opts.indexOf(P[s[1]]), { errType: 'prinzip' })], hints: ['Vergleiche mit der Liste auf S. 17 (§ 252 HGB und besondere Prinzipien).'], explain: 'Gesucht: ' + P[s[1]] + '.' };
  } });

  reg({ id: 'ja', topic: 'lg5-ja', title: 'Aufstellung des Jahresabschlusses', levels: [1, 2, 3], gen: function (r) {
    const Q = [
      ['Wer stellt bei einer AG den Jahresabschluss auf?', ['Der Vorstand', 'Der Aufsichtsrat', 'Die Hauptversammlung', 'Der Abschlussprüfer'], 0],
      ['Wer beschließt bei der AG über die Verwendung des Bilanzgewinns?', ['Die Hauptversammlung', 'Der Vorstand', 'Der Abschlussprüfer', 'Das Finanzamt'], 0],
      ['Innerhalb welcher Frist muss eine (nicht kleine) Kapitalgesellschaft den Jahresabschluss aufstellen?', ['In den ersten 3 Monaten des neuen Geschäftsjahres', 'In den ersten 6 Monaten', 'Bis 31.12. des Folgejahres', 'Innerhalb eines Monats'], 0],
      ['Woraus besteht der Jahresabschluss einer Kapitalgesellschaft?', ['Bilanz, GuV und Anhang', 'Bilanz und GuV', 'Bilanz, GuV, Anhang und Lagebericht', 'Nur Bilanz'], 0],
      ['Woraus besteht der Jahresabschluss eines Einzelunternehmens?', ['Bilanz und GuV', 'Bilanz, GuV und Anhang', 'Nur Inventar', 'Bilanz, GuV und Lagebericht'], 0],
      ['Ist der Lagebericht Bestandteil des Jahresabschlusses?', ['Nein – er ergänzt den Jahresabschluss', 'Ja, immer', 'Nur bei Einzelunternehmen', 'Ja, er heißt auch Anhang'], 0],
      ['Wie viele Größenmerkmale müssen für die Einordnung als kleine/mittelgroße/große KapG über- oder unterschritten werden?', ['Mindestens 2 von 3 an zwei aufeinanderfolgenden Stichtagen', 'Alle 3 in einem Jahr', '1 von 3', 'Nur die Bilanzsumme zählt'], 0],
      ['Welche drei Merkmale bestimmen die Größenklasse?', ['Bilanzsumme, Umsatz, Arbeitnehmerzahl', 'Gewinn, Umsatz, Eigenkapital', 'Bilanzsumme, Gewinn, Rechtsform', 'Umsatz, Standort, Alter'], 0],
      ['Welche Aufgaben hat der Jahresabschluss?', ['Information, Grundlage der Gewinnverteilung und der Besteuerung', 'Nur Besteuerung', 'Werbung für das Unternehmen', 'Kontrolle der Mitarbeiter'], 0],
      ['Bis wann sind offenlegungspflichtige Unterlagen spätestens einzureichen?', ['Bis 31.12. des Folgejahres', 'Bis 31.03. des Folgejahres', 'Innerhalb von 3 Monaten', 'Nie'], 0]];
    const q = r.pick(Q);
    return { title: 'Jahresabschluss', text: q[0], parts: [chShuffled(r, 'Antwort', q[1], { errType: 'begriff' })], hints: ['Siehe Skript S. 1–2.'], explain: q[1][0] + '.' };
  } });

  reg({ id: 'bilanz', topic: 'lg5-bilanz', title: 'Bilanzgliederung und Rücklagen', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv === 3) {
      const gk = r.step(500000, 5000000, 100000), rl = U.r2(gk * r.pick([0, 0.02, 0.05, 0.08, 0.095])), ju = r.step(50000, 800000, 10000);
      const need = U.r2(gk * 0.1 - rl), five = U.r2(ju * 0.05), ins = Math.max(0, Math.min(five, need));
      return { title: 'Gesetzliche Rücklage der AG', text: 'Eine AG hat ein Grundkapital von ' + e(gk) + '. Die gesetzliche Rücklage beträgt bisher ' + e(rl) + '. Jahresüberschuss: ' + e(ju) + '. Wie viel muss mindestens in die gesetzliche Rücklage eingestellt werden? (Regel S. 26: 5 % des JÜ, bis 10 % des Grundkapitals erreicht sind.)',
        parts: [num('Einstellung', ins)], hints: ['5 % des Jahresüberschusses berechnen.', 'Aber nur bis die Grenze (10 % des Grundkapitals) erreicht ist.'],
        explain: '5 % von ' + e(ju) + ' = ' + e(five) + '. Bis zur Grenze fehlen ' + e(need) + '. Einstellung: ' + e(ins) + '. (Nach § 150 AktG zählen Kapitalrücklagen bei der 10-%-Grenze mit.)' };
    }
    const pos = [
      ['0700', 'A. II. Sachanlagen'], ['0860', 'A. II. Sachanlagen'], ['1500', 'A. III. Finanzanlagen'], ['2000', 'B. I. Vorräte'], ['2200', 'B. I. Vorräte'], ['2400', 'B. II. Forderungen und sonstige Vermögensgegenstände'],
      ['2690', 'B. II. Forderungen und sonstige Vermögensgegenstände'], ['2700', 'B. III. Wertpapiere'], ['2800', 'B. IV. Flüssige Mittel'], ['2900', 'C. Rechnungsabgrenzungsposten (Aktiva)'],
      ['3900', 'B. Rückstellungen'], ['3800', 'B. Rückstellungen'], ['4250', 'C. Verbindlichkeiten'], ['4400', 'C. Verbindlichkeiten'], ['4890', 'C. Verbindlichkeiten'], ['4900', 'D. Rechnungsabgrenzungsposten (Passiva)'], ['3210', 'A. III. Gewinnrücklagen']];
    if (lv === 2) {
      const q = r.pick([['Stille Rücklagen entstehen durch …', ['Unterbewertung von Vermögen bzw. Überbewertung von Schulden', 'Einstellung in die Gewinnrücklagen', 'Kapitalerhöhung'], 0], ['Offene Rücklagen werden ausgewiesen unter …', ['Kapitalrücklagen oder Gewinnrücklagen', 'Rückstellungen', 'Verbindlichkeiten'], 0], ['Zweck der Rücklagen?', ['„Polster“: Verlustdeckung, Investitionen finanzieren', 'Schulden tilgen', 'Steuern sparen'], 0]]);
      return { title: 'Rücklagen', text: q[0], parts: [chShuffled(r, 'Antwort', q[1], { errType: 'begriff' })], hints: ['Siehe S. 26.'], explain: q[1][0] + '.' };
    }
    const p = r.pick(pos);
    const all = []; pos.forEach(function (x) { if (all.indexOf(x[1]) < 0) all.push(x[1]); });
    const opts = r.shuffle([p[1]].concat(r.shuffle(all.filter(function (x) { return x !== p[1]; })).slice(0, 3)));
    return { title: 'Bilanzposten (kleine KapG)', text: 'Unter welchem Bilanzposten steht der Saldo des Kontos <b>' + L(p[0]) + '</b>?', parts: [ch('Bilanzposten', opts, opts.indexOf(p[1]), { errType: 'begriff' })], hints: ['Aktiva: A Anlagevermögen, B Umlaufvermögen, C RAP. Passiva: A EK, B Rückstellungen, C Verbindlichkeiten, D RAP.'], explain: L(p[0]) + ' → ' + p[1] + '.' };
  } });

  reg({ id: 'guv', topic: 'lg5-guv', title: 'GuV nach dem Gesamtkostenverfahren', levels: [1, 2, 3], gen: function (r, lv) {
    if (lv === 1) {
      const Q = [['Gesamtleistung − Materialaufwand = ?', ['Rohergebnis', 'Betriebsergebnis', 'Jahresüberschuss'], 0], ['Rohergebnis − Personalaufwand − Abschreibungen − sonstige betriebliche Aufwendungen = ?', ['Betriebsergebnis', 'Gesamtleistung', 'Ergebnis nach Steuern'], 0],
        ['Unter welchem Posten steht die Kfz-Steuer (7030)?', ['Sonstige Steuern', 'Steuern vom Einkommen und vom Ertrag', 'Materialaufwand'], 0], ['Unter welchem Posten steht die Gewerbesteuer (7700)?', ['Steuern vom Einkommen und vom Ertrag', 'Sonstige Steuern', 'Sonstige betriebliche Aufwendungen'], 0],
        ['Was gehört NICHT zur Gesamtleistung?', ['Zinserträge', 'Umsatzerlöse', 'Bestandsveränderungen', 'Andere aktivierte Eigenleistungen'], 0], ['In welcher Form wird die GuV nach § 275 HGB aufgestellt?', ['Staffelform (GKV oder UKV)', 'Kontoform', 'Freie Form'], 0]];
      const q = r.pick(Q);
      return { title: 'GuV-Gliederung', text: q[0], parts: [chShuffled(r, 'Antwort', q[1], { errType: 'begriff' })], hints: ['Siehe S. 27 (Gesamtkostenverfahren).'], explain: q[1][0] + '.' };
    }
    const ue = r.step(800000, 3000000, 10000), bv = r.step(-50000, 80000, 5000), soE = r.step(5000, 60000, 1000);
    const mat = U.r2(ue * r.pick([0.35, 0.4, 0.45])), pers = U.r2(ue * r.pick([0.25, 0.3])), afa = r.step(20000, 120000, 5000), soA = r.step(20000, 150000, 5000);
    const zE = r.step(0, 20000, 1000), zA = r.step(5000, 60000, 1000), stEE = r.step(10000, 80000, 1000), soSt = r.step(1000, 15000, 500);
    const gl = ue + bv + soE, roh = U.r2(gl - mat), be = U.r2(roh - pers - afa - soA), egt = U.r2(be + zE - zA), ens = U.r2(egt - stEE), ju = U.r2(ens - soSt);
    const parts = [num('Gesamtleistung', gl), num('Rohergebnis', roh), num('Betriebsergebnis', be), num('Ergebnis der gewöhnlichen Geschäftstätigkeit', egt)];
    if (lv === 3) { parts.push(num('Ergebnis nach Steuern', ens)); parts.push(num('Jahresüberschuss/-fehlbetrag', ju)); }
    return { title: 'GuV-Staffel rechnen (Gesamtkostenverfahren)', text: 'Umsatzerlöse ' + e(ue) + ' · Bestandsveränderungen ' + e(bv) + ' · sonstige betriebliche Erträge ' + e(soE) + ' · Materialaufwand ' + e(mat) + ' · Personalaufwand ' + e(pers) + ' · Abschreibungen ' + e(afa) + ' · sonstige betriebliche Aufwendungen ' + e(soA) + ' · Zinserträge ' + e(zE) + ' · Zinsaufwendungen ' + e(zA) + ' · Steuern vom Einkommen und Ertrag ' + e(stEE) + ' · sonstige Steuern ' + e(soSt) + '.',
      parts: parts, hints: ['Gesamtleistung = Umsatzerlöse ± Bestandsveränderungen + aktivierte Eigenleistungen + sonstige betriebliche Erträge.', 'Rohergebnis = Gesamtleistung − Materialaufwand; Betriebsergebnis = Rohergebnis − Personal − Abschreibungen − sonstige betriebliche Aufwendungen.', 'Dann Finanzbereich, Steuern (Teil 1), sonstige Steuern (Teil 2).'],
      explain: 'GL ' + e(gl) + ' → Rohergebnis ' + e(roh) + ' → Betriebsergebnis ' + e(be) + ' → EGT ' + e(egt) + ' → nach Steuern ' + e(ens) + ' → JÜ ' + e(ju) + '.' };
  } });

  /* ---------- Erzeugen ---------- */
  function make(gid, level, seed) {
    const def = REG[gid];
    if (!def) return null;
    const lv = def.levels.indexOf(level) >= 0 ? level : def.levels[0];
    const s = seed || U.seed();
    const r = U.rng(s);
    const t = def.gen(r, lv);
    t.id = gid + ':' + lv + ':' + s; t.gid = gid; t.topic = def.topic; t.level = lv; t.seed = s;
    t.source = t.source || 'Neu erzeugt';
    return t;
  }
  function forTopic(topic) { return Object.keys(REG).filter(function (k) { return REG[k].topic === topic; }); }

  RW.Gen = { REG: REG, make: make, forTopic: forTopic, bookTxt: bookTxt, parts: { bk: bk, num: num, ch: ch, tx: tx } };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
