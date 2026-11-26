// Unit-Tests der Fachlogik: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
global.localStorage = { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const RW = require('./load.js').load();
const { Checker: C, U, Gen, Tasks } = RW;

const bk = (lines, opt) => Object.assign({ type: 'booking', label: 'x', sol: [lines], net: false }, opt || {});
const ans = (...rows) => ({ lines: rows.map(r => ({ s: r[0], k: r[1], b: r[2] })) });

test('Zahleneingaben in deutschen und englischen Formaten', () => {
  assert.equal(U.parseNum('1.234,56'), 1234.56);
  assert.equal(U.parseNum('1234,56'), 1234.56);
  assert.equal(U.parseNum('1234.56'), 1234.56);
  assert.equal(U.parseNum('4.500'), 4500);
  assert.equal(U.parseNum('11.045,66 €'), 11045.66);
  assert.equal(U.parseNum('−106,76'), -106.76);
  assert.equal(U.parseNum('1,234.50'), 1234.5);
  assert.ok(isNaN(U.parseNum('abc')));
  assert.ok(isNaN(U.parseNum('')));
  assert.ok(isNaN(U.parseNum('1,2,3')));
  assert.equal(U.r2(2.675), 2.68);
  assert.equal(U.r2(-106.765), -106.77);
});

test('Buchungssatz: Reihenfolge egal, Konto-Text, Komma-Beträge', () => {
  const p = bk([['S', '6940', 2000], ['H', '2880', 2000]]);
  assert.ok(C.check(p, ans(['H', '2880 Kasse', '2.000,00'], ['S', '6940', '2000'])).correct);
});

test('Buchungssatz: aufgeteilte Zeilen pro Konto werden zusammengefasst', () => {
  const p = bk([['S', '2800', 4760], ['S', '6951', 6000], ['S', '4800', 1140], ['H', '2470', 11900]]);
  // zwei Sätze (Zahlung + Abschreibung) in einer Tabelle
  assert.ok(C.check(p, ans(['S', '2800', '4760'], ['H', '2470', '4760'], ['S', '6951', '6000'], ['S', '4800', '1140'], ['H', '2470', '7140'])).correct);
});

test('Buchungssatz: Storno + Neubuchung gilt als gleichwertig zur Korrekturbuchung', () => {
  const p = bk([['S', '6020', 4500], ['H', '6030', 4500]], { net: true });
  const r = C.check(p, ans(['S', '4400', '4500'], ['H', '6030', '4500'], ['S', '6020', '4500'], ['H', '4400', '4500']));
  assert.ok(r.correct); assert.ok(r.equivalent);
});

test('Buchungssatz: Personenkonto 44003 entspricht 4400', () => {
  const p = bk([['S', '3900', 15000], ['S', '6990', 5000], ['S', '2600', 3800], ['H', '44003', 23800]]);
  assert.ok(C.check(p, ans(['S', '3900', '15000'], ['S', '6990', '5000'], ['S', '2600', '3800'], ['H', '4400', '23800'])).correct);
});

test('Fehlerklasse: Soll/Haben vertauscht', () => {
  const p = bk([['S', '6940', 2000], ['H', '2880', 2000]]);
  const r = C.check(p, ans(['S', '2880', '2000'], ['H', '6940', '2000']));
  assert.ok(!r.correct); assert.ok(r.types.includes('seite'));
});

test('Fehlerklasse: Kontonummer vertippt (6540 statt 6940)', () => {
  const p = bk([['S', '6940', 1000], ['H', '2880', 1000]]);
  const r = C.check(p, ans(['S', '6540', '1000'], ['H', '2880', '1000']));
  assert.ok(r.types.includes('kontonummer')); assert.equal(r.score, 0.75);
});

test('Fehlerklasse: falsches Konto und Betragsfehler (1.200 statt 2.000)', () => {
  const p = bk([['S', '6940', 2000], ['H', '2880', 2000]]);
  const r = C.check(p, ans(['S', '6940', '1200'], ['H', '2880', '1200']));
  assert.ok(r.types.includes('betrag')); assert.ok(!r.correct);
  const r2 = C.check(p, ans(['S', '7510', '2000'], ['H', '2880', '2000']));
  assert.ok(r2.types.includes('konto'));
});

test('Fehlerklasse: Umsatzsteuer vergessen und brutto/netto verwechselt', () => {
  const p = bk([['S', '6951', 5000], ['S', '4800', 950], ['H', '2470', 5950]]);
  const r = C.check(p, ans(['S', '6951', '5950'], ['H', '2470', '5950']));
  assert.ok(r.types.includes('ust')); assert.ok(r.types.includes('bruttonetto'));
});

test('Fehlerklasse: unausgeglichen, überflüssige Zeile, leer', () => {
  const p = bk([['S', '2880', 800], ['H', '5430', 800]]);
  assert.ok(C.check(p, ans(['S', '2880', '800'], ['H', '5430', '700'])).types.includes('unausgeglichen'));
  assert.ok(C.check(p, ans(['S', '2880', '800'], ['H', '5430', '800'], ['S', '6940', '100'])).types.includes('zu_viel'));
  assert.ok(C.check(p, { lines: [] }).types.includes('leer'));
  assert.ok(C.check(p, ans(['S', '', ''])).types.includes('leer'));
});

test('„Keine Buchung“ wird erkannt (Fremdwährung > 1 Jahr, Wert gesunken)', () => {
  const p = { type: 'booking', label: 'x', sol: [[]] };
  assert.ok(C.check(p, { lines: [], none: true }).correct);
  assert.ok(C.check(p, ans(['S', '4250', '100'], ['H', '5430', '100'])).types.includes('keine_buchung'));
  const p2 = bk([['S', '6940', 100], ['H', '4250', 100]]);
  assert.ok(C.check(p2, { lines: [], none: true }).types.includes('keine_buchung'));
});

test('Zahlen: Toleranz, Vorzeichen, Rundung, brutto/netto', () => {
  const p = { type: 'number', answer: 106.76 };
  assert.ok(C.check(p, '106,76').correct);
  assert.ok(C.check(p, '106.76').correct);
  assert.ok(C.check(p, '-106,76').types.includes('vorzeichen'));
  assert.ok(C.check(p, '106,8').types.includes('rundung'));
  assert.ok(C.check({ type: 'number', answer: 5000 }, '5950').types.includes('bruttonetto'));
  assert.ok(C.check(p, 'hallo').types.includes('leer'));
  assert.ok(C.check({ type: 'number', answer: 106.76, abs: true }, '-106,76').correct);
});

test('Freitext: Schlüsselbegriffe mit Synonymen und Umlauten', () => {
  const p = { type: 'text', keywords: [['imparit'], ['nicht realisiert', 'unrealisiert'], ['gewinn']], need: 3 };
  assert.ok(C.check(p, 'Das Imparitätsprinzip: nicht realisierte Gewinne dürfen nicht ausgewiesen werden.').correct);
  assert.ok(!C.check(p, 'Weiß ich nicht').correct);
});

test('Lehrer-Lösungen werden korrekt reproduziert (Fremdwährung, Forderungen)', () => {
  const t = Tasks.byId['o-359'];
  const vals = t.parts.filter(p => p.type === 'number').map(p => p.answer);
  assert.deepEqual(vals, [11045.66, 11045.66, 11152.42, 106.76, 10901.16, 144.5]);
  const f = Tasks.byId['o-fos15-422'];
  assert.equal(f.parts[0].answer, 24575.58); assert.equal(f.parts[1].answer, 148.17);
  assert.equal(U.r2(683550 / 27.8142), 24575.58);
  const s21 = Tasks.byId['o-s21'];
  assert.deepEqual(s21.parts[4].sol[0], [['S', '2800', 4760], ['S', '6951', 6000], ['S', '4800', 1140], ['H', '2470', 11900]]);
});

test('Alle Generatoren: 300 Aufgaben je Stufe ausgeglichen, gültige Konten, Musterlösung besteht', () => {
  let n = 0;
  for (const gid of Object.keys(Gen.REG)) for (const lv of [1, 2, 3]) for (let s = 1; s <= 100; s++) {
    const t = Gen.make(gid, lv, s * 104729 + lv);
    for (const p of t.parts) {
      if (p.type === 'booking') for (const alt of p.sol) {
        const S = U.sum(alt.filter(l => l[0] === 'S'), l => l[2]), H = U.sum(alt.filter(l => l[0] === 'H'), l => l[2]);
        assert.ok(Math.abs(S - H) < 0.005, t.id + ' unausgeglichen');
        alt.forEach(l => { assert.ok(RW.Accounts.get(l[1]), t.id + ' Konto ' + l[1]); assert.ok(l[2] > 0, t.id + ' Betrag'); });
      }
      let inp;
      if (p.type === 'booking') inp = p.sol[0].length ? { lines: p.sol[0].map(l => ({ s: l[0], k: l[1], b: U.num(l[2]) })) } : { none: true };
      if (p.type === 'number') inp = U.num(p.answer);
      if (p.type === 'choice') inp = p.answer;
      if (p.type === 'text') inp = p.model;
      if (p.type === 'grid') { inp = {}; p.rows.forEach((r, ri) => r.cells.forEach((c, ci) => { if (c.answer !== undefined) inp[ri + ':' + ci] = U.num(c.answer, c.dec === undefined ? 2 : c.dec); })); }
      assert.ok(C.check(p, inp).correct, t.id + ' ' + p.label);
      n++;
    }
  }
  assert.ok(n > 10000);
});

test('Fachregeln der Generatoren (Stichproben)', () => {
  for (let s = 1; s <= 200; s++) {
    // Fremdwährung ≤ 1 Jahr: gesunkener Euro-Wert → 4400 an 5430, gestiegener → 6940 an 4400
    const t = Gen.make('fw-kurz', 2, s);
    const v0 = t.parts[0].answer, v1 = t.parts[2].answer, last = t.parts[t.parts.length - 1].sol[0];
    if (v1 < v0) assert.deepEqual([last[0][1], last[1][1]], ['4400', '5430']); else assert.deepEqual([last[0][1], last[1][1]], ['6940', '4400']);
    // Fremdwährung > 1 Jahr: Höchstwertprinzip
    const l = Gen.make('fw-lang', 2, s);
    const a0 = l.parts[0].answer, bil = l.parts[2].answer;
    assert.equal(bil, Math.max(a0, bil));
    // Rückstellung: Fall 1 → 5490, Fall 3 → 6990
    const r = Gen.make('rst', 2, s), lines = r.parts[0].sol[0], acc = lines.map(x => x[1]);
    const R = lines.find(x => ['3800', '3900'].includes(x[1]))[2], pay = lines.find(x => x[1] === '2800')[2];
    if (pay < R) assert.ok(acc.includes('5490')); if (pay > R) assert.ok(acc.includes('6990'));
    // Forderungsausfall: Abschreibung immer netto
    const f = Gen.make('ford', 2, s), fl = f.parts[0].sol[0];
    const ab = fl.find(x => x[1] === '6951'), st = fl.find(x => x[1] === '4800');
    if (ab && st) assert.ok(Math.abs(ab[2] * 0.19 - st[2]) < 0.02);
  }
});

test('Spaced Repetition: falsch → heute nochmal, richtig → wachsende Abstände', () => {
  const now = Date.now();
  let it = RW.SRS.review(null, 1, now);
  assert.ok(it.due - now <= 15 * 60000);
  it = RW.SRS.review(it, 5, now); assert.equal(it.interval, 1);
  it = RW.SRS.review(it, 5, now); assert.equal(it.interval, 3);
  it = RW.SRS.review(it, 5, now); assert.ok(it.interval >= 7);
  assert.equal(RW.SRS.quality(1, 0, false), 5); assert.equal(RW.SRS.quality(1, 2, false), 3); assert.equal(RW.SRS.quality(0.6, 0, false), 2); assert.equal(RW.SRS.quality(1, 0, true), 0);
});

test('Adaptive Stufen: 3× gut → Stufe hoch, 3× schlecht → Stufe runter', () => {
  let tp;
  for (let i = 0; i < 3; i++) tp = RW.SRS.updateTopic(tp, 1, 1).tp;
  assert.equal(tp.level, 2);
  for (let i = 0; i < 3; i++) tp = RW.SRS.updateTopic(tp, 0, 2).tp;
  assert.equal(tp.level, 1);
});

test('Notenschlüssel: Standard und eigener Schlüssel', () => {
  assert.equal(RW.Exam.grade(92), '1'); assert.equal(RW.Exam.grade(85), '2'); assert.equal(RW.Exam.grade(80.9), '3'); assert.equal(RW.Exam.grade(0), '6');
  const own = [{ g: '1', min: 85 }, { g: '2', min: 70 }, { g: '3', min: 55 }, { g: '4', min: 40 }, { g: '5', min: 20 }, { g: '6', min: 0 }];
  assert.equal(RW.Exam.grade(72, own), '2');
});

test('GLN-Simulation: Musterlösungen ergeben 100 % und Note 1, leere Abgabe Note 6', () => {
  for (const mode of ['neu', 'original', 'gemischt']) {
    const ex = RW.Exam.build({ size: 'voll', level: 'mix', mode, seed: 7 });
    const answers = ex.tasks.map(t => t.parts.map(p => {
      if (p.type === 'booking') return p.sol[0].length ? { lines: p.sol[0].map(l => ({ s: l[0], k: l[1], b: String(l[2]) })) } : { none: true };
      if (p.type === 'number') return String(p.answer).replace('.', ',');
      if (p.type === 'choice') return p.answer;
      if (p.type === 'text') return p.model;
      if (p.type === 'grid') { const o = {}; p.rows.forEach((r, ri) => r.cells.forEach((c, ci) => { if (c.answer !== undefined) o[ri + ':' + ci] = String(c.answer); })); return o; }
    }));
    const ev = RW.Exam.evaluate(ex, answers);
    assert.equal(ev.percent, 100, mode); assert.equal(ev.grade, '1');
    assert.equal(RW.Exam.evaluate(ex, {}).grade, '6');
  }
});

test('Lernplan: Zeitraum, Prüfungsphase, Zeitnot-Warnung', () => {
  const st = RW.Store.fresh();
  const today = new Date(2026, 10, 26);
  st.settings.glnDate = '2026-12-17'; st.settings.minutesPerDay = 30; st.settings.daysPerWeek = 5;
  const plan = RW.Planner.build(st, today);
  assert.ok(plan.days.length >= 14 && plan.days.length <= 17);
  assert.ok(plan.days[plan.days.length - 1].exam);
  assert.ok(plan.days[0].blocks[0].kind === 'review');
  assert.ok(plan.days.every(d => d.minutes <= 30));
  st.settings.glnDate = '2026-11-30';
  assert.ok(RW.Planner.build(st, today).tight);
});

test('Speicherung: Ergebnis aufzeichnen, Fehler dauerhaft, Export/Import', () => {
  const S = RW.Store; S.state = S.fresh();
  const p = bk([['S', '6940', 2000], ['H', '2880', 2000]]);
  const res = C.check(p, ans(['S', '6940', '1200'], ['H', '2880', '1200']));
  S.record({ itemId: 'g:sollist', topic: 'lg5-sollist', level: 1, score: res.score, hints: 0, revealed: false, title: 'Test', results: [{ part: p, res, given: 'S 6940 1200', expected: '6940 an 2880 2000' }] });
  assert.equal(S.state.errors.length, 1);
  assert.ok(S.state.errors[0].types.includes('betrag'));
  assert.ok(S.state.items['g:sollist']);
  const json = S.exportJSON();
  S.state = S.fresh();
  S.importJSON(json);
  assert.equal(S.state.errors.length, 1);
  assert.throws(() => S.importJSON('{"foo":1}'));
});

test('Tutor offline: erklärt Kontoseiten und findet Themen', () => {
  const a = RW.Tutor.offline('Warum steht 2880 im Haben?', null);
  assert.match(a, /2880 Kasse/);
  const b = RW.Tutor.offline('Was ist das Imparitätsprinzip bei Fremdwährung?', null);
  assert.match(b, /Fremdwährung|Schulden/);
});
