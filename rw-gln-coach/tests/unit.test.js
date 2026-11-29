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

/* ---------------- Unterrichtsmodus ---------------- */
const right = (p) => {
  if (p.type === 'booking') return p.sol[0].length ? { lines: p.sol[0].map(l => ({ s: l[0], k: l[1], b: U.num(l[2]) })) } : { none: true };
  if (p.type === 'number') return U.num(p.answer);
  if (p.type === 'choice') return p.answer;
  if (p.type === 'text') return p.model;
  if (p.type === 'grid') { const o = {}; p.rows.forEach((r, ri) => r.cells.forEach((c, ci) => { if (c.answer !== undefined) o[ri + ':' + ci] = U.num(c.answer, c.dec === undefined ? 2 : c.dec); })); return o; }
};

test('Unterricht: jedes Thema hat eine vollständige Lektion, alle Zwischenfragen sind lösbar', () => {
  const L = RW.Lesson;
  for (const t of RW.Topics.list) {
    const les = RW.Lessons[t.id];
    assert.ok(les, 'Lektion fehlt: ' + t.id);
    assert.ok(les.intro && les.steps.length >= 2, t.id + ' zu kurz');
    assert.ok(les.terms.length >= 2 && les.mistakes.length >= 2, t.id + ' Begriffe/Fehler');
    for (const k of ['einfach', 'alltag', 'tabelle', 'visuell', 'schritte']) assert.ok(les.alt[k] && les.alt[k].length, t.id + ' alt.' + k);
    assert.ok(les.quiz.length >= 1, t.id + ' Quiz');
    les.quiz.forEach(q => assert.ok(q.a >= 0 && q.a < q.o.length, t.id + ' Quiz-Antwort'));
    assert.ok(RW.Gen.forTopic(t.id).length >= 1, t.id + ' braucht Übungsaufgaben');
    assert.ok(L.asksTotal(t.id) >= 1, t.id + ' braucht mindestens eine Frage an den Schüler');
    les.steps.forEach((s, i) => {
      if (!s.ask) return;
      const task = L.askTask(t.id, i);
      task.parts.forEach(p => {
        assert.ok(C.check(p, right(p)).correct, t.id + ' Frage ' + i + ' ' + p.label);
        if (p.type === 'booking') p.sol[0].forEach(l => assert.ok(RW.Accounts.get(l[1]), t.id + ' Konto ' + l[1]));
        if (p.type === 'choice') { Object.keys(p.wrongWhy || {}).forEach(k => { assert.notEqual(+k, p.answer, t.id + ' wrongWhy an richtiger Antwort'); assert.ok(+k < p.options.length); }); }
      });
    });
    assert.ok(L.steps(t.id).length === les.steps.length + 3, t.id + ' Auto-Schritte');
  }
});

test('Unterricht: Voraussetzungen gültig und ohne Kreis, Reihenfolge passt', () => {
  const ids = RW.Topics.list.map(t => t.id);
  const pos = Object.fromEntries(ids.map((id, i) => [id, i]));
  for (const id of ids) for (const p of RW.Lesson.prereqs(id)) {
    assert.ok(RW.Topics.byId[p], id + ' → unbekannte Voraussetzung ' + p);
    assert.ok(pos[p] < pos[id], id + ': Voraussetzung ' + p + ' kommt in der Reihenfolge später');
    const task = RW.Lesson.prereqTask(p, 0);
    assert.ok(C.check(task.parts[0], task.parts[0].answer).correct);
  }
});

test('Unterricht: falsche Auswahl wird erklärt, ohne die Lösung zu verraten', () => {
  const task = RW.Lesson.askTask('lg5-rap', 3);
  const p = task.parts[0];
  const res = C.check(p, p.options.findIndex(o => o.startsWith('3900'))); // 3900 statt 4900
  assert.equal(res.correct, false);
  assert.match(res.issues[0].hint, /Rückstellung/);
  assert.doesNotMatch(res.issues[0].hint, /^Richtig/);
});

test('Unterricht: Antworten werden gemischt, Erklärungen bleiben bei der richtigen Option', () => {
  const firsts = new Set();
  for (let i = 0; i < 40; i++) {
    const p = RW.Lesson.askTask('lg5-fw', 1).parts[0];
    firsts.add(p.answer);
    assert.match(p.options[p.answer], /Verlust/);
    Object.keys(p.wrongWhy).forEach(k => assert.match(p.options[k], /Gewinn/));
  }
  assert.ok(firsts.size > 1, 'richtige Antwort steht nicht immer an derselben Stelle');
});

test('Unterricht: Lernstände – erst Grundlagen, dann geübt, Test entscheidet über „sicher“', () => {
  const S = RW.Store, L = RW.Lesson; S.state = S.fresh();
  const id = 'lg5-abgr';
  assert.equal(L.status(id), 'neu');
  // Voraussetzungen g-begriffe, g-ust sind offen
  assert.deepEqual(L.missing(id).sort(), ['g-begriffe', 'g-ust']);
  L.preOk('g-ust');
  assert.deepEqual(L.missing(id), ['g-begriffe']);
  L.begin(id);
  assert.equal(L.status(id), 'unterricht');
  // Gemeinsam üben: schlechte Ergebnisse reichen nicht
  for (let i = 0; i < 4; i++) assert.equal(L.p3Result(id, { score: 0.3, revealed: false }), false);
  assert.equal(L.status(id), 'unterricht');
  for (let i = 0; i < 3; i++) L.p3Result(id, { score: 1, revealed: false });
  assert.equal(L.status(id), 'grundlagen');
  assert.ok(L.unlocked(id) >= 4);
  // Selbstständig: zwei Fehlschläge → zurück
  assert.equal(L.p4Result(id, { score: 0.2 }), 'weiter');
  assert.equal(L.p4Result(id, { score: 0.4 }), 'zurueck');
  assert.equal(L.status(id), 'grundlagen');
  L.backToP3(id);
  assert.equal(L.rec(id).phase, 3);
  L.p4Reset(id);
  assert.equal(L.p4Result(id, { score: 1 }), 'weiter');
  assert.equal(L.p4Result(id, { score: 0.9 }), 'bestanden');
  assert.equal(L.status(id), 'geuebt');
  // Test: 70 % → bleibt geübt, kein neues Thema
  let r = L.testResult(id, [1, 0.6, 0.5]);
  assert.equal(r.grade, 'geuebt'); assert.equal(L.status(id), 'geuebt');
  assert.equal(L.next(), id, 'nicht sicheres Thema bleibt die Empfehlung');
  r = L.testResult(id, [1, 1, 0.7]);
  assert.equal(L.status(id), 'sicher');
  assert.notEqual(L.next(), id);
  // Fehler später: sicheres Thema wird wieder geöffnet
  for (let i = 0; i < 3; i++) S.record({ itemId: 'g:abgr-aufwand', topic: id, level: 2, score: 0, hints: 0, revealed: false, title: 'x', results: [] });
  assert.equal(L.status(id), 'geuebt');
  assert.ok(L.toRepeat().includes(id));
  // Test nicht bestanden → zurück zum gemeinsamen Üben
  r = L.testResult(id, [0.2, 0.3, 0.4]);
  assert.equal(L.status(id), 'grundlagen'); assert.equal(L.rec(id).phase, 3);
  // Übersprungen und nicht bestanden → Theorie
  L.setPhase('g-afa', 5);
  r = L.testResult('g-afa', [0.1, 0, 0.3]);
  assert.equal(L.status('g-afa'), 'unterricht'); assert.equal(L.rec('g-afa').phase, 1);
  // Lernstände werden mit gespeichert und synchronisiert
  const json = S.exportJSON(); S.state = S.fresh(); S.importJSON(json);
  assert.equal(L.status(id), 'grundlagen');
});

test('Unterricht: Beispiele, Übungs- und Testaufgaben für jedes Thema', () => {
  const S = RW.Store, L = RW.Lesson; S.state = S.fresh();
  for (const t of RW.Topics.list) {
    for (let k = 0; k < 3; k++) { const e = L.example(t.id, k, 1000 + k); assert.ok(e && e.parts.length, t.id + ' Beispiel ' + k); }
    for (let s = 1; s <= 5; s++) {
      const tasks = L.testTasks(t.id, s * 7919);
      assert.equal(tasks.length, 3);
      tasks.forEach(task => task.parts.forEach(p => assert.ok(C.check(p, right(p)).correct, t.id + ' Test ' + task.title + ' ' + p.label)));
    }
    assert.ok(L.p3Task(t.id).parts.length); assert.ok(L.p4Task(t.id).parts.length);
  }
  // Wiederholung von Unterrichtsfragen über Spaced Repetition
  L.answerAsk('g-bilanz', 0, { score: 0, hints: 0, revealed: true, results: [] });
  const due = Object.keys(S.state.items).filter(k => k.startsWith('l:'));
  assert.ok(due.includes('l:g-bilanz:0'));
});

test('Lernplan: Themen im Unterricht werden als Unterricht eingeplant, sichere nur noch wiederholt', () => {
  const S = RW.Store; S.state = S.fresh();
  S.state.settings.glnDate = U.dayKey(U.addDays(new Date(), 30));
  let plan = RW.Planner.build(S.state);
  const first = plan.days[0].blocks.find(b => b.topic);
  assert.equal(first.kind, 'learn'); assert.match(first.label, /^Unterricht:/);
  RW.Topics.list.slice(0, 3).forEach(t => { RW.Lesson.rec(t.id).status = 'sicher'; });
  plan = RW.Planner.build(S.state);
  const firstTopic = plan.days[0].blocks.find(b => b.topic);
  assert.notEqual(firstTopic.topic, RW.Topics.list[0].id);
});

test('Neues Grundlagenthema „Geld oder Erfolg?“: Abgrenzungs-Logik', () => {
  for (let s = 1; s <= 300; s++) {
    const t = Gen.make('g-begriffe', 3, s);
    const choice = t.parts[0], b = t.parts[1];
    const acc = choice.options[choice.answer];
    if (/Keine/.test(acc)) assert.equal(b.sol[0].length, 0);
    else {
      const nr = acc.slice(0, 4);
      assert.ok(b.sol[0].some(l => l[1] === nr), t.text + ' → ' + nr);
      if (/Januar im Voraus/.test(t.text)) assert.ok(nr === '2900' || nr === '4900');
      if (/erst am/.test(t.text)) assert.ok(nr === '4890' || nr === '2690');
    }
  }
});

test('Crashkurs: 3 Tage bis zur GLN – feste Reihenfolge, Erledigtes abgehakt, Liegengebliebenes zuerst', () => {
  const S = RW.Store, P = RW.Planner, L = RW.Lesson; S.state = S.fresh();
  const sat = new Date(2026, 10, 28, 9, 0), sun = new Date(2026, 10, 29, 9, 0), mon = new Date(2026, 10, 30, 9, 0), tue = new Date(2026, 11, 1, 7, 0);
  S.state.settings.glnDate = '2026-12-01';
  assert.equal(P.crash(S.state, new Date(2026, 10, 27)), null, '4 Tage vorher noch normaler Plan');
  let plan = P.build(S.state, sat);
  assert.ok(plan.crash); assert.equal(plan.days.length, 4);
  assert.match(plan.days[0].title, /Tag 1 von 3/); assert.match(plan.days[3].title, /Prüfungstag/);
  const mins = plan.days.slice(0, 3).map(d => d.minutes);
  mins.forEach(m => assert.ok(m >= 300 && m <= 360, 'ca. 5–6 Stunden pro Tag: ' + m));
  assert.equal(plan.days[0].blocks[0].kind, 'check');
  assert.deepEqual(plan.days[0].blocks.filter(b => b.kind === 'learn').map(b => b.topic), ['g-begriffe', 'lg5-sollist', 'lg5-abgr', 'lg5-rap']);
  assert.equal(P.crashNext(S.state, null, sat), 'g-bilanz');
  assert.equal(P.crashRole(S.state, 'g-ust', sat), 'check');
  assert.equal(P.crashRole(S.state, 'lg5-guv', sat), 'skim');
  // Grundlagen-Check bestanden, Abgrenzung sicher
  ['g-bilanz', 'g-buchungssatz', 'g-erfolg', 'g-ust', 'g-ikr', 'lg5-abgr'].forEach(t => { L.rec(t).status = 'sicher'; });
  plan = P.build(S.state, sat);
  assert.equal(plan.days[0].blocks[0].done, true);
  assert.equal(plan.days[0].blocks.find(b => b.topic === 'lg5-abgr').done, true);
  assert.equal(P.crashNext(S.state, null, sat), 'g-begriffe');
  // Sonntag: ARAP/PRAP und Soll-Ist sind liegen geblieben → kommen nach den Wiederholungen zuerst
  L.rec('g-begriffe').status = 'sicher';
  plan = P.build(S.state, sun);
  assert.equal(plan.days.length, 3); assert.match(plan.days[0].title, /Tag 2 von 3/);
  assert.equal(plan.days[0].blocks[0].kind, 'review');
  assert.deepEqual(plan.days[0].blocks.filter(b => b.carried).map(b => b.topic), ['lg5-sollist', 'lg5-rap']);
  assert.equal(plan.days[0].blocks.find(b => !b.carried && b.kind === 'learn').topic, 'lg5-rst');
  // Montag: Simulation im Plan; Prüfungstag: keine neuen Themen
  plan = P.build(S.state, mon);
  assert.ok(plan.days[0].blocks.some(b => b.kind === 'exam'));
  plan = P.build(S.state, tue);
  assert.equal(plan.days.length, 1);
  assert.ok(plan.days[0].blocks.every(b => b.kind === 'cards' || b.kind === 'skim'));
  // nach der GLN wieder normaler Plan
  assert.equal(P.crash(S.state, new Date(2026, 11, 2)), null);
});

test('Abschlussprüfungen 2023–2025: alle Jahresabschluss-Aufgaben stimmen, typische Fehler werden erkannt', () => {
  const ex = Tasks.list.filter(t => t.pr);
  assert.ok(ex.length >= 20, 'Prüfungsaufgaben: ' + ex.length);
  for (const y of [2023, 2024, 2025]) assert.ok(ex.some(t => t.pr === y), 'Jahr ' + y);
  for (const t of ex) {
    assert.ok(t.exam && t.source && RW.Topics.byId[t.topic], t.id);
    for (const p of t.parts) {
      if (p.type === 'booking') for (const alt of p.sol) {
        const S = U.sum(alt.filter(l => l[0] === 'S'), l => l[2]), H = U.sum(alt.filter(l => l[0] === 'H'), l => l[2]);
        assert.ok(Math.abs(S - H) < 0.005, t.id + ' ' + p.label + ' unausgeglichen');
        alt.forEach(l => assert.ok(RW.Accounts.get(l[1]), t.id + ' Konto ' + l[1]));
      }
      assert.ok(C.check(p, right(p)).correct, t.id + ' ' + p.label);
    }
  }
  // Handschriftliche Einträge auf den Blättern werden als falsch erkannt
  const p24 = Tasks.byId['o-24-2'].parts[0];
  const hand = C.check(p24, ans(['S', '0700', '95.399'], ['S', '2600', '18.410,81'], ['H', '4400', '115.309,81']));
  assert.equal(hand.correct, false); assert.ok(hand.types.includes('betrag') || hand.types.includes('unausgeglichen'));
  const p25 = Tasks.byId['o-25-2'].parts[1];
  assert.equal(C.check(p25, ans(['S', '0500', '2.700.000'], ['H', '2800', '2.700.000'])).correct, false);
  // Kreditorenkonten 44001 und Skonto-Varianten (2023) werden akzeptiert
  const p23 = Tasks.byId['o-23-2'].parts[2];
  assert.ok(C.check(p23, ans(['S', '44001', '10.487,23'], ['H', '0860', '176,26'], ['H', '2600', '33,49'], ['H', '2800', '10.277,48'])).correct);
  assert.ok(C.check(Tasks.byId['o-25-23'].parts[0], ans(['S', '44002', '106.505'], ['H', '0700', '1.790'], ['H', '2600', '340,10'], ['H', '2800', '104.374,90'])).correct);
  // Theorie-Karten aus den Prüfungen
  assert.ok(RW.Cards.list.filter(c => c.pr).length >= 15);
});

/* ---------------- Videokurs ---------------- */
test('Videokurs: jedes Kapitel vollständig (Sprechertexte, Unterthemen mit Quiz, Regeln, Beispiel, Fehler, Übung)', () => {
  const C = RW.Course;
  for (const t of RW.Topics.list) {
    const N = RW.Narration[t.id], les = RW.Lessons[t.id];
    assert.ok(N, 'Sprechertext fehlt: ' + t.id);
    assert.equal(N.steps.length, les.steps.length, t.id + ': für jedes Unterthema ein Sprechertext');
    N.steps.forEach((s, i) => assert.ok(s.length >= 2 && s.every(x => x.length > 20), t.id + ' Schritt ' + i));
    assert.ok(N.why.length > 40 && N.rule.length > 40 && N.formulas.length >= 1, t.id + ' why/rule/formulas');
    for (const lv of ['basic', 'mittel', 'fortg']) {
      const sc = C.chapter(t.id, lv), keys = sc.map(s => s.key);
      ['title', 'meaning', 'why', 'rule', 'example', 'mistakes', 'exercise', 'end'].forEach(k => assert.ok(keys.includes(k), t.id + ' ' + lv + ' ' + k));
      les.steps.forEach((_, i) => { assert.ok(keys.includes('step' + i) && keys.includes('q' + i), t.id + ' Unterthema ' + i + ' mit Quiz'); assert.ok(keys.indexOf('q' + i) === keys.indexOf('step' + i) + 1, 'Quiz direkt nach dem Unterthema'); });
      assert.ok(sc.filter(s => s.kind === 'quiz').length >= les.steps.length + 1);
      sc.filter(s => s.kind === 'quiz').forEach(s => assert.ok(C.build(s.desc, 7), t.id + ' Quiz baubar ' + JSON.stringify(s.desc)));
      const ex = sc.find(s => s.kind === 'exercise'); assert.ok(ex.task, t.id + ' Übungsaufgabe');
      if (lv === 'fortg' && Tasks.list.some(x => x.exam && x.topic === t.id)) assert.equal(ex.task.src, 'orig', t.id + ': FORTGESCHRITTEN übt mit Prüfungsaufgaben');
    }
  }
  const cov = C.coverage();
  assert.ok(cov.ok, 'Abdeckung: ' + JSON.stringify(cov.rows.filter(r => !r.ok)));
  assert.equal(cov.examTasksInCourse, cov.examTasks); assert.equal(cov.gensInCourse, cov.gens);
});

test('Videokurs: Quizfragen aus allen Pools sind eindeutig und richtig ausgewertet', () => {
  const C = RW.Course; let n = 0;
  for (const t of RW.Topics.list) for (const lv of ['basic', 'mittel', 'fortg']) {
    const pool = C.pool(t.id, lv);
    assert.ok(pool.length >= 1, t.id + ' ' + lv + ' leer');
    for (const d of pool) for (let s = 1; s <= 4; s++) {
      const m = C.build(Object.assign({}, d, d.src === 'gen' ? { seed: s * 31 } : {}), s);
      assert.ok(m, 'nicht baubar: ' + JSON.stringify(d));
      assert.ok(m.opts.length >= 2 && m.opts.length <= 4 && m.ans >= 0 && m.ans < m.opts.length, JSON.stringify(d));
      assert.equal(new Set(m.opts).size, m.opts.length, 'doppelte Antwort: ' + JSON.stringify(d));
      Object.keys(m.wrong).forEach(k => assert.notEqual(+k, m.ans, 'Fehlererklärung an der richtigen Antwort'));
      assert.ok(m.q.length > 10 && m.why.length > 3);
      if (d.src === 'quiz') { const q = RW.Lessons[t.id].quiz[d.i]; assert.equal(C.strip(m.opts[m.ans]), q.o[q.a]); }
      n++;
    }
  }
  assert.ok(n > 1000, 'Fragen: ' + n);
  // Buchungsfragen: richtige Option = Musterlösung, Ablenker sind keine gleichwertigen Lösungen
  const task = Gen.make('abgr-aufwand', 2, 5), m = C.mcFromTask(task, U.rng(3));
  assert.match(C.strip(m.opts[m.ans]), /7510|6700|6150|6160|6050|6900/);
  assert.match(C.strip(m.opts[m.ans]), /an 4890/);
});

test('Videokurs: ähnliche Frage, Punkte, Trefferquote, Schwächen, Wiederholung falscher Antworten, Abschlusstest', () => {
  const S = RW.Store, C = RW.Course; S.state = S.fresh();
  const v = C.state(); assert.equal(v.level, 'mittel'); assert.equal(v.settings.think, 3);
  const m = C.build({ src: 'ask', topic: 'lg5-rap', i: 3 }, 5);
  let r = C.answer(m, (m.ans + 1) % m.opts.length);
  assert.equal(r.ok, false); assert.equal(v.wrong.length, 1); assert.equal(v.points, 0);
  const sim = C.build(C.similar(m.desc, 9), 9);
  assert.ok(sim && sim.id !== m.id && sim.topic === 'lg5-rap', 'ähnliche Frage zum selben Thema');
  r = C.answer(sim, sim.ans, { retry: true }); assert.ok(r.ok); assert.equal(r.pts, 8);
  r = C.answer(m, m.ans); assert.equal(v.wrong.length, 0, 'richtig beantwortete Frage verlässt die Wiederholungsliste');
  assert.equal(v.points, 8 + 15); assert.equal(Math.round(C.accuracy() * 100), 67);
  for (let k = 0; k < 3; k++) C.answer(C.build({ src: 'quiz', topic: 'lg5-fw', i: 0 }, k), -1);
  assert.equal(C.weak()[0].id, 'lg5-fw');
  const g = C.build({ src: 'gen', gid: 'fw-kurz', level: 3, seed: 4 }, 4), g2 = C.build(C.similar(g.desc, 11), 11);
  assert.equal(g2.desc.gid, 'fw-kurz'); assert.notEqual(g2.desc.seed, g.desc.seed);
  const ft = C.finalTest('fortg', 77);
  assert.ok(ft.length >= 40 && ft.length <= 42, 'Abschlusstest: ' + ft.length);
  RW.Topics.list.forEach(t => assert.ok(ft.some(d => (d.topic || (d.gid && RW.Gen.REG[d.gid].topic) || (d.id && Tasks.byId[d.id].topic)) === t.id), 'Test deckt ' + t.id + ' ab'));
  ft.forEach(d => assert.ok(C.build(d, 3)));
  // Fortschritt wird gespeichert
  C.mark('g-bilanz', 'title', 1, 19); assert.ok(C.progress('g-bilanz') > 0);
  const json = S.exportJSON(); S.state = S.fresh(); S.importJSON(json);
  assert.equal(C.state().points, 23); assert.ok(C.state().ch['g-bilanz'].seen.title);
});

test('Videokurs: Sprecher liest Kontonummern, Beträge, Daten und Abkürzungen richtig', () => {
  const sp = RW.Speech.speakable;
  assert.equal(sp('6700 an 4890'), '67 null null an 48 90');
  assert.match(sp('Am 31.12. sind es 1.200,50 €.'), /31\. Dezember sind es 1200 Euro 50/);
  assert.match(sp('USt = Netto × 0,19'), /Umsatzsteuer gleich Netto mal 0,19/);
  assert.match(sp('Prüfung 2024 und Konto 2020'), /Prüfung 2024 und Konto 20 20/);
  assert.match(sp('0700 und 44001'), /null 7 null null und 4 4 0 0 1/);
  assert.match(sp('ARAP, PRAP, AfA, z. B. § 252'), /aktive Rechnungsabgrenzung, passive Rechnungsabgrenzung, Abschreibung, zum Beispiel Paragraf 252/);
});

test('Regression: zusammengesetzter Buchungssatz hat nie negative Beträge (5.000 Zufallsaufgaben)', () => {
  for (let s = 1; s <= 5000; s++) {
    const t = Gen.make('g-bestand', 3, s * 7 + 13);
    t.parts[0].sol[0].forEach(l => assert.ok(l[2] > 0, t.id + ' ' + JSON.stringify(l)));
  }
});

/* ---------------- Kapitel 5 als Erklärvideos ---------------- */
test('Kapitel 5: jeder Unterpunkt hat ein vollständiges Video (10 Teile, Quiz, Check, Praxis) – Abdeckung aller Prüfungspunkte', () => {
  const K = RW.K5;
  assert.equal(K.videos.length, 36);
  ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6'].forEach(g => assert.ok(K.videos.some(v => v.g === g), 'Gruppe ' + g));
  const cv = K.coverage();
  assert.ok(cv.ok, 'Abdeckung: ' + JSON.stringify({ rows: cv.rows.filter(r => !r.ok).map(r => r.id), vids: cv.vids.filter(r => !r.ok).map(r => r.id), steps: cv.steps.filter(r => !r.ok).length, tasks: cv.tasks.filter(r => !r.ok).map(r => r.id) }));
  assert.ok(cv.rows.length >= 40 && cv.steps.length >= 40 && cv.tasks.length >= 40);
  K.videos.forEach(v => {
    K.PARTS.forEach(p => assert.ok(p[0] === 'exam' ? v.segs.some(s => s.exam) : v.segs.some(s => s.k === p[0]), v.id + ' Teil ' + p[0]));
    // Quiz direkt nach den Erklärteilen (nach „Einfach erklärt“ und nach „Buchungssätze“)
    const kinds = v.segs.map(s => s.k);
    assert.equal(kinds[kinds.indexOf('explain') + 1], 'quiz', v.id + ' Quiz nach Erklärung');
    assert.equal(kinds[kinds.indexOf('booking') + 1], 'quiz', v.id + ' Quiz nach Buchungssätzen');
    assert.ok(v.cq.length >= 3 && v.cq.length <= 5, v.id + ' Verständnisfragen');
    assert.ok(v.sum.length >= 3, v.id + ' Zusammenfassung');
    assert.ok(v.practice || (v.tasks || []).length, v.id + ' Praxisaufgabe');
  });
});

test('Kapitel 5: Quizfragen eindeutig, Antwort gültig, ähnliche Aufgabe und Rechenweg', () => {
  const K = RW.K5; let calc = 0, n = 0;
  K.videos.forEach(v => {
    const all = Object.keys(v.quiz).map(q => v.quiz[q]).concat(v.cq);
    all.forEach(m => {
      n++;
      assert.ok(m.q.length > 10 && m.why.length > 5, m.id + ' Text');
      assert.equal(new Set(m.opts).size, m.opts.length, m.id + ' doppelte Optionen');
      assert.ok(m.ans >= 0 && m.ans < m.opts.length, m.id + ' Antwortindex');
      if (m.calc.length) calc++;
      assert.ok(!/#\d|\{|\}/.test(m.q + m.why + m.opts.join('')), m.id + ' Markierung sichtbar');
    });
    Object.keys(v.quiz).forEach(q => { const m = v.quiz[q]; assert.ok(m.twin && m.twin.opts.length >= 2 && m.twin.ans >= 0, m.id + ' ähnliche Aufgabe'); });
  });
  assert.ok(n >= 36 * 6, 'Fragen: ' + n);
  assert.ok(calc >= 40, 'Fragen mit Rechenweg: ' + calc);
});

test('Kapitel 5: Sprechtext – Kontonummern, Datum, Beträge, keine Markierungen', () => {
  const K = RW.K5;
  assert.equal(K.konto('4890'), 'achtundvierzig neunzig');
  assert.equal(K.konto('2900'), 'neunundzwanzig null null');
  assert.equal(K.konto('0860'), 'null acht sechzig');
  assert.equal(K.konto('3001'), 'dreißig null eins');
  assert.equal(K.konto('44003'), 'vierundvierzig null null drei');
  assert.equal(K.spoken('Am 3.4. zahlst du 1.200 € (Konto #7030).'), 'Am 3. April zahlst du 1.200 Euro, Konto siebzig dreißig.');
  assert.ok(/19 Prozent/.test(K.spoken('19 % USt')) && /Paragraf 255/.test(K.spoken('§ 255')) && /geteilt durch/.test(K.spoken('a ÷ b')));
  assert.equal(K.display('{ARAP|A-Rap} auf #2900'), 'ARAP auf 2900');
  K.videos.forEach(v => K.units(v).forEach(u => {
    assert.ok(!/[#{}|€§÷×]/.test(u.text), v.id + ' ' + u.key + ': ' + u.text.slice(0, 60));
    assert.ok(u.text.length < 400, v.id + ' ' + u.key + ' zu lang');
  }));
});

test('Kapitel 5: schwierige Videos kommen nach 1, 3 und 7 Tagen wieder', () => {
  const K = RW.K5, s = RW.Store.state; s.k5 = {};
  let r = K.finish('k5-522d', { n: 5, ok: 2, practiceOk: false }, '2026-11-28');
  assert.ok(r.hard); assert.equal(r.rep.due, '2026-11-29');
  assert.deepEqual(K.due('2026-11-28'), []);
  assert.equal(K.due('2026-11-29')[0].vid, 'k5-522d');
  r = K.finish('k5-522d', { n: 5, ok: 5, rep: true }, '2026-11-29'); assert.equal(r.rep.due, '2026-12-02');
  r = K.finish('k5-522d', { n: 5, ok: 2, rep: true }, '2026-12-02'); assert.equal(r.rep.due, '2026-12-03', 'schlecht → wieder ab 1 Tag');
  r = K.finish('k5-522d', { n: 5, ok: 5, rep: true }, '2026-12-03'); assert.equal(r.rep.due, '2026-12-06');
  r = K.finish('k5-522d', { n: 5, ok: 5, rep: true }, '2026-12-06'); assert.equal(r.rep.due, '2026-12-13');
  r = K.finish('k5-522d', { n: 5, ok: 5, rep: true }, '2026-12-13'); assert.equal(r.rep.due, null, 'nach 1/3/7 Tagen fertig');
  r = K.finish('k5-511', { n: 4, ok: 4, practiceOk: true }, '2026-11-28'); assert.ok(!r.hard); assert.equal(K.vs('k5-511').rep, null);
  assert.equal(K.vs('k5-522d').hist.length, 6);
});

test('Kapitel 5: Antworten, Punkte, Fehlerliste und Abschlusstest über alle Unterpunkte', () => {
  const K = RW.K5; RW.Store.state.k5 = {};
  const mc = K.byId['k5-522d'].quiz.q1;
  assert.ok(K.answer(mc, mc.ans, 'video').ok);
  assert.ok(!K.answer(mc, (mc.ans + 1) % mc.opts.length, 'video').ok);
  assert.equal(K.state().wrong.length, 1);
  K.answer(mc, mc.ans, 'video'); assert.equal(K.state().wrong.length, 0, 'richtig beantwortet → aus der Fehlerliste');
  assert.equal(K.vs('k5-522d').qn, 3); assert.equal(K.state().points, 20);
  const t = K.finalTest(42);
  assert.ok(t.length >= 36);
  assert.equal(new Set(t.map(m => m.vid)).size, 36, 'jedes Video im Test');
  assert.equal(new Set(t.map(m => K.byId[m.vid].g)).size, 6);
  assert.equal(K.find(t[0].id), t[0]);
});

test('Kapitel 5: alle Animationsbefehle existieren, Praxisaufgaben sind lösbar', () => {
  const vm = require('vm'), fs = require('fs'), path = require('path');
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../src/js/ui/anim.js'), 'utf8'));
  const S = RW.Anim.Stage.prototype, K = RW.K5;
  K.videos.forEach(v => v.segs.forEach(sg => sg.cues.concat(...sg.lines.map(l => l.cues), sg.mc ? sg.mc.show : []).forEach(c => assert.ok(S['c_' + c.a], v.id + ': ' + c.a))));
  K.videos.filter(v => v.practice).forEach(v => v.practice.parts.forEach(p => {
    const input = p.type === 'booking' ? { lines: p.sol[0].map(l => ({ s: l[0], k: l[1], b: String(l[2]) })) } : p.type === 'number' ? String(p.answer) : p.type === 'choice' ? p.answer : '';
    assert.ok(C.check(p, input).correct, v.id + ' ' + p.label);
  }));
});

test('Kapitel 5: Tonspur passt zum Drehbuch (Zeitmarken je Satz, Standardsätze)', () => {
  const K = RW.K5, A = RW.K5Audio;
  Object.keys(A.files).forEach(vid => {
    const f = A.files[vid], u = K.units(K.byId[vid]);
    assert.equal(f.u.length, u.length, vid);
    f.u.forEach((r, i) => { assert.ok(r[1] > r[0], vid + ' ' + i); if (i) assert.ok(r[0] >= f.u[i - 1][1] - 0.01, vid + ' Überlappung ' + i); assert.ok(r[1] <= f.dur + 0.2, vid + ' Ende'); });
    assert.ok(K.audioReady(vid));
  });
  if (A.common) K.COMMON.forEach(c => assert.ok(A.common.u[c[0]], 'Standardsatz ' + c[0]));
});

test('Kapitel 5: ElevenLabs – Sprechtext-Positionen und Zeitmarken aus der Zeichen-Ausrichtung', () => {
  const K = RW.K5, v = K.byId['k5-522d'], units = K.units(v);
  const parts = K.ttsParts(units);
  assert.equal(parts.text, K.ttsPrompt(v));
  assert.equal(parts.pos.length, units.length);
  parts.pos.forEach((p, i) => assert.equal(parts.text.slice(p.a, p.b), units[i].text, 'Ausschnitt ' + i));
  // künstliche Ausrichtung: jedes Zeichen 0,05 s, "[pause]" und Absätze dazwischen wie bei der API
  const chars = parts.text.split('');
  const al = { characters: chars, character_start_times_seconds: chars.map((c, i) => i * 0.05), character_end_times_seconds: chars.map((c, i) => i * 0.05 + 0.05) };
  const dur = chars.length * 0.05 + 0.4;
  const t = K.timesFromAlignment(parts, al, dur);
  assert.equal(t.length, units.length);
  t.forEach((r, i) => {
    assert.ok(r[1] > r[0], 'Länge ' + i);
    assert.ok(Math.abs(r[0] - Math.max(0, parts.pos[i].a * 0.05 - 0.08)) < 0.09, 'Start ' + i);
    if (i) assert.ok(r[0] >= t[i - 1][1], 'keine Überlappung ' + i);
    assert.ok(r[1] <= dur);
  });
  // Ende wird auf die Dateidauer begrenzt
  const short = K.timesFromAlignment(parts, al, 1);
  assert.ok(short.every(r => r[1] <= 1));
  // Standardsätze und Stimmprobe
  assert.equal(K.ttsParts(K.commonUnits()).pos.length, K.COMMON.length);
  assert.ok(K.SAMPLE.length > 100 && !/[{}#~|]/.test(K.SAMPLE));
  assert.equal(K.ELEVEN.by, 'ElevenLabs');
});

test('ElevenLabs: kein API-Schlüssel im Quellcode, nur Umgebungsvariable', () => {
  const fs = require('fs'), path = require('path');
  const root = path.join(__dirname, '..');
  const files = [];
  (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { if (['node_modules', '.git', 'build', 'dist', 'audio'].includes(e.name)) return; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|mjs|py|json|html|md)$/.test(e.name)) files.push(p); }); })(root);
  files.forEach(f => {
    const s = fs.readFileSync(f, 'utf8');
    assert.ok(!/sk_[0-9a-f]{32,}/.test(s), 'ElevenLabs-Schlüssel in ' + path.relative(root, f));
    assert.ok(!/xi-api-key['"]?\s*[:=]\s*['"][A-Za-z0-9_]{20,}/.test(s), 'fester Schlüssel in ' + path.relative(root, f));
  });
  const tool = fs.readFileSync(path.join(root, 'tools/elevenlabs.mjs'), 'utf8');
  assert.ok(tool.includes('process.env.ELEVENLABS_API_KEY'));
  const ui = fs.readFileSync(path.join(root, 'src/js/ui/views-k5.js'), 'utf8');
  assert.ok(!/speechSynthesis|silent: voiceMode|S\.label\(\)/.test(ui), 'keine Gerätestimme im Kapitel-5-Kurs');
  const sp = fs.readFileSync(path.join(root, 'src/js/core/speech.js'), 'utf8');
  assert.ok(!/speechSynthesis|SpeechSynthesisUtterance|claude\.use\('tts'\)/.test(sp), 'keine Computer- oder Claude-Stimme im Tafel-Kurs');
});

test('Sprechtext für die Sprachsynthese: Zahlen, Beträge, Daten, Abkürzungen', () => {
  const Y = RW.Say, K = RW.K5;
  assert.equal(Y.cardinal(1200), 'tausendzweihundert');
  assert.equal(Y.cardinal(101000), 'hunderteintausend');
  assert.equal(Y.cardinal(2500000), 'zwei Millionen fünfhunderttausend');
  assert.equal(Y.ordinal(31, 'n'), 'einunddreißigsten');
  const t = s => Y.tts(K.spoken(s));
  assert.equal(t('Am 31.12. buchen wir 900 €.'), 'Am einunddreißigsten Dezember buchen wir neunhundert Euro.');
  assert.ok(/Anschaffungskosten zweiundsiebzigtausend Euro, Nutzungsdauer neun Jahre/.test(t('AK 72.000 €, ND 9 Jahre')));
  assert.equal(t('Wie in 5.2.1.'), 'Wie in fünf Punkt zwei Punkt eins.');
  assert.ok(/fünfundfünfzig Cent pro Liter/.test(t('AK 0,55 €/l')));
  assert.ok(/neuntausendeinhunderteins Euro fünfundfünfzig/.test(t('Die AG zahlt 9.101,55 €.')) && /A-G/.test(t('Die AG zahlt.')));
  assert.ok(/eins Komma drei fünf acht null U-S-Dollar pro Euro/.test(t('Kurs 1,3580 USD/ Euro')));
  assert.ok(/Vorsichts-Prinzip/.test(t('Das Vorsichtsprinzip')) && /Umsatz-Steuer/.test(t('Umsatzsteuer')));
  assert.ok(!/\d/.test(t('Prüfung 2024, Aufgabe 3.2: Miete 2.200 €/Monat, 19 % USt, Konto (#2900).')), 'keine Ziffern mehr im Sprechtext');
  // Gliederungsnummer wird nicht als Datum gelesen
  assert.ok(!/Januar/.test(K.spoken('Wie beim Inventurabgleich in 5.2.1.')));
});

test('Stimme: Kapitel 5 und Tafel-Kurs mit derselben aufgenommenen Stimme, Lip-Sync-Daten, Sprachbank', () => {
  const K = RW.K5, A = RW.K5Audio, B = RW.TafelAudio, S = RW.Speech, C = RW.Course;
  assert.ok(/Thorsten/.test(K.VOICE.name) && /Piper/.test(K.VOICE.by));
  Object.keys(A.files).forEach(vid => { const f = A.files[vid]; if (f.env) assert.ok(Math.abs(f.env.length / 20 - f.dur) < 1.5, vid + ' Hüllkurve passt zur Dauer'); });
  assert.equal(S.bankKey('Am 31.12. buchst du 6700 an 4890.'), S.bankKey('am 31.12. buchst du 6700 an 4890'));
  assert.notEqual(S.bankKey('Soll'), S.bankKey('Haben'));
  if (B && B.files.length) {
    // jeder feste Satz der Kapitel (alle Niveaustufen) ist aufgenommen
    let n = 0, miss = [];
    C.topics().forEach(T => C.LEVELS.forEach(L => C.chapter(T.id, L.k).forEach(sc => (sc.lines || []).forEach(l => { n++; if (!S.has(l)) miss.push(T.id + ': ' + l.slice(0, 60)); }))));
    assert.deepEqual(miss.slice(0, 5), [], 'Erklärsätze ohne Aufnahme');
    C.PHRASES.forEach(p => assert.ok(S.has(p), 'fester Satz: ' + p));
    B.files.forEach(f => assert.ok(Math.abs(f.env.length / 20 - f.dur) < 1.5));
    Object.values(B.clips).forEach(c => assert.ok(c[2] > c[1] && c[2] <= B.files[c[0]].dur + 0.05));
  }
});

test('Vorlesen im Unterricht: Tafeltexte in Absätze zerlegt, Tabellen ausgelassen, gleiche Texte wie in der Aufnahme', () => {
  const Y = RW.Say, S = RW.Speech, B = RW.TafelAudio;
  const bl = Y.blocks('<p>Links steht, <b>was</b> das Unternehmen hat.</p><table><tr><td>Bank</td><td>20.000</td></tr></table><ul><li>Soll &rarr; links</li><li>Haben</li></ul>');
  assert.deepEqual(bl, ['Links steht, was das Unternehmen hat.', 'Soll → links', 'Haben']);
  assert.deepEqual(Y.blocks('<p><span>gibt Geld ab</span><b>HABEN</b></p>'), ['gibt Geld ab HABEN'], 'keine verklebten Wörter');
  RW.Topics.list.filter(T => RW.Lessons[T.id]).forEach(T => {
    const L = Y.lessonLines(T.id);
    assert.equal(L.steps.length, RW.Lessons[T.id].steps.length, T.id);
    L.steps.forEach(st => assert.ok(st.length >= 1 && st[0], T.id + ': Tafel ohne Überschrift'));
  });
  // vollständige Sprachbank: jeder vorlesbare Satz ist aufgenommen
  const complete = B && B.files.some(f => /lesson-/.test(f.src)) && B.files.filter(f => /lesson-/.test(f.src)).length >= 21;
  if (complete) RW.Topics.list.filter(T => RW.Lessons[T.id]).forEach(T => { const L = Y.lessonLines(T.id); [L.intro].concat(L.steps, Object.values(L.alt)).forEach(a => a.forEach(t => assert.ok(S.has(t), T.id + ': ' + t.slice(0, 50)))); });
});

test('Sprechtext: Nachkommastellen und Buchungs-Abkürzungen', () => {
  const t = s => RW.Say.tts(RW.K5.spoken(s));
  assert.equal(t('#0700 32.700,00 an #4400'), 'null sieben null null zweiunddreißigtausendsiebenhundert an vierundvierzig null null');
  assert.ok(/hundertfünfzehntausenddreihundertneun Komma einundachtzig/.test(t('115.309,81')));
  assert.ok(/eins Komma drei fünf acht null/.test(t('1,3580')));
  assert.ok(/Sonstige Verbindlichkeiten plus/.test(t('Sonst. Verbindl. plus')) && /Abschreibungen auf Sachanlagen/.test(t('Abschr. auf Sachanl.')));
  assert.ok(/November bis Februar/.test(t('Leistung Nov–Feb')) && /versus/.test(t('Fifo vs. Lifo')));
});

test('Klausurtrainer Kapitel 5: Themen nach Prüfungsquellen, je Thema 3 einfach / 3 mittel / 2 Prüfung, lösbar; Lernplan', () => {
  const T = RW.K5T, C = RW.Checker;
  const tops = T.topics();
  assert.equal(tops.length, 12, 'alle 12 Themen von Kapitel 5');
  assert.ok(T.prio(tops[0].id) === 'hoch' && T.sources(tops[0].id).years.length >= 2, 'wichtigstes Thema kommt in mehreren Prüfungen vor');
  tops.forEach(t => {
    const set = T.set(t.id);
    assert.deepEqual(set.map(x => x.kind).join(''), 'eeemmmpp', t.id);
    set.forEach(it => {
      const task = T.make(it);
      assert.ok(task && task.parts.length, t.id + ' ' + it.i);
      // jede Aufgabe ist mit ihrer eigenen Lösung lösbar (Prüfung funktioniert)
      task.parts.forEach(p => {
        const input = p.type === 'booking' ? { lines: (p.sol[0] || []).map(l => ({ s: l[0], k: l[1], b: String(l[2]).replace('.', ',') })), none: !(p.sol[0] || []).length }
          : p.type === 'number' ? String(p.answer).replace('.', ',') : p.type === 'choice' ? p.answer : p.type === 'text' ? (p.model || '') : null;
        if (input !== null && p.type !== 'text' && p.type !== 'grid') assert.ok(C.check(p, input).correct, t.id + ' ' + it.label + ': ' + p.label);
      });
      const sim = T.similar(it); assert.ok(sim && sim.parts.length, 'ähnliche Aufgabe ' + t.id);
    });
  });
  const days = T.planDays();
  const min = d => d.blocks.reduce((n, b) => n + b.min, 0);
  assert.equal(min(days[0]), 120, 'Sonntag 2 Stunden');
  assert.ok(min(days[1]) >= 240 && min(days[1]) <= 300, 'Montag 4–5 Stunden');
  assert.ok(days[0].blocks.some(b => b.topic === tops[0].id), 'wichtigstes Thema am Sonntag');
  // Zeitmessung und Speichern
  T.startBlock('so-0'); T.pauseBlock(); T.doneBlock('so-0');
  assert.ok(T.blockState('so-0').done && T.dayProgress(days[0]).done === 10);
  T.markSet('lg5-av', 0, true); assert.equal(T.setProgress('lg5-av').ok, 1);
  // Buchungssatz erklären: Kontenart und Begründung
  const a = T.accountInfo('3900', 'H'); assert.ok(/Passiv/.test(a.kind) && a.what === 'nimmt zu');
});
