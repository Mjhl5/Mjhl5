/* RW GLN Coach – Unterrichts-Engine: 5 Phasen je Thema, Voraussetzungs-Check, Lernstände.
 * THEORIE VERSTEHEN → BEISPIELE SEHEN → GEMEINSAM ÜBEN → SELBSTSTÄNDIG ÜBEN → WISSENSTEST → WIEDERHOLEN → NÄCHSTES THEMA
 * Reine Logik ohne Oberfläche – die Ansicht steht in ui/views-lesson.js. */
(function (RW) {
  'use strict';
  const U = RW.U;
  const L = {};
  const ORDER = ['neu', 'unterricht', 'grundlagen', 'geuebt', 'sicher'];
  L.ORDER = ORDER;
  L.LABEL = { neu: 'Noch nicht gelernt', unterricht: 'Gerade im Unterricht', grundlagen: 'Grundlagen verstanden', geuebt: 'Übungen erfolgreich abgeschlossen', sicher: 'Sicher beherrscht' };
  L.SHORT = { neu: 'Neu', unterricht: 'Im Unterricht', grundlagen: 'Grundlagen', geuebt: 'Geübt', sicher: 'Sicher' };
  L.CHIP = { neu: '', unterricht: 'blue', grundlagen: 'amber', geuebt: 'amber', sicher: 'green' };
  L.PHASES = [
    { n: 1, k: 'theorie', t: 'Theorie verstehen' }, { n: 2, k: 'beispiele', t: 'Beispiele sehen' }, { n: 3, k: 'gemeinsam', t: 'Gemeinsam üben' },
    { n: 4, k: 'allein', t: 'Selbstständig üben' }, { n: 5, k: 'test', t: 'Wissenstest' }];
  /* Bestehensgrenzen */
  L.P3_MIN = 3; L.P3_PASS = 0.67;      // gemeinsam: mind. 3 Aufgaben, die letzten 3 im Schnitt ≥ 67 %
  L.P4_N = 3; L.P4_OK = 2; L.P4_SOLVED = 0.8; // allein: 3 Aufgaben, mind. 2 mit ≥ 80 %
  L.TEST_SICHER = 0.8; L.TEST_GEUEBT = 0.6;
  L.PRE_VALID_DAYS = 45;               // ein bestandener Voraussetzungs-Check gilt so lange

  function St() { return RW.Store; }
  function state() { const s = St().state; if (!s.lessons) s.lessons = {}; return s.lessons; }
  L.rank = function (k) { const i = ORDER.indexOf(k); return i < 0 ? 0 : i; };
  L.has = function (id) { return !!(RW.Lessons && RW.Lessons[id]); };
  L.rec = function (id) {
    const all = state();
    if (!all[id]) all[id] = { status: 'neu', phase: 0, max: 0, step: 0, ex: 0, asks: {}, p3: { n: 0, scores: [] }, p4: { n: 0, ok: 0, scores: [] }, test: null, best: 0, fails: 0, ts: 0, preOk: 0, returnTo: '', tests: 0 };
    return all[id];
  };
  L.peek = function (id) { return state()[id] || null; };
  L.status = function (id) { const r = L.peek(id); return r ? r.status : 'neu'; };
  L.label = function (id) { return L.LABEL[L.status(id)]; };
  /** Status setzen. Ohne force nur nach oben. */
  L.setStatus = function (id, k, force) {
    const r = L.rec(id);
    if (force || L.rank(k) > L.rank(r.status)) { r.status = k; r.ts = Date.now(); St().touch(); return true; }
    return false;
  };
  L.save = function (id) { L.rec(id).ts = Date.now(); St().touch(); };

  /** Antwortmöglichkeiten mischen (sonst stünde die richtige Antwort oft oben); Erklärungen falscher Antworten wandern mit */
  L.shuffle = function (p, rng) {
    if (!p || p.type !== 'choice' || Array.isArray(p.answer)) return p;
    rng = rng || U.rng(U.seed());
    const perm = rng.shuffle(p.options.map(function (_, i) { return i; }));
    const ww = {};
    Object.keys(p.wrongWhy || {}).forEach(function (k) { ww[perm.indexOf(+k)] = p.wrongWhy[k]; });
    p.options = perm.map(function (i) { return p.options[i]; });
    p.answer = perm.indexOf(p.answer);
    p.wrongWhy = ww;
    return p;
  };

  /* ---------- Voraussetzungen ---------- */
  L.prereqs = function (id) { return (RW.Lessons[id] && RW.Lessons[id].pre) || []; };
  /** Grundlagen, die vor diesem Thema geprüft werden müssen (noch nicht verstanden und nicht kürzlich geprüft) */
  L.missing = function (id) {
    const now = Date.now();
    return L.prereqs(id).filter(function (p) {
      if (L.rank(L.status(p)) >= 2) return false;
      const r = L.peek(p);
      return !(r && r.preOk && now - r.preOk < L.PRE_VALID_DAYS * 86400000);
    });
  };
  /** Prüffrage für eine Voraussetzung (aus dem Wissenstest dieser Grundlage) */
  L.prereqTask = function (pid, k) {
    const les = RW.Lessons[pid], T = RW.Topics.byId[pid];
    const q = les.quiz[(k || 0) % les.quiz.length];
    const p = L.shuffle(RW.Gen.parts.ch(q.q, q.o.slice(), q.a, { why: q.why, errType: 'begriff' }));
    return { title: 'Grundlage: ' + T.title, text: 'Kurzer Check, ob die Grundlage „' + T.title + '“ sitzt:', parts: [p], hints: [], explain: q.why, topic: pid, level: 1 };
  };
  L.preOk = function (pid) { L.rec(pid).preOk = Date.now(); St().touch(); };

  /* ---------- Phase 1: Tafel-Schritte ---------- */
  L.steps = function (id) {
    const les = RW.Lessons[id], T = RW.Topics.byId[id];
    const out = les.steps.map(function (s, i) { return { t: s.t, h: s.h, ask: s.ask || null, i: i }; });
    const n = out.length;
    if (les.terms && les.terms.length) out.push({ t: 'Die Fachbegriffe', auto: 'terms', h: '<table class="bt"><tbody>' + les.terms.map(function (x) { return '<tr><td><b>' + x[0] + '</b></td><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>', i: n });
    if (les.mistakes && les.mistakes.length) out.push({ t: 'Typische Fehler – darauf achtet dein Lehrer', auto: 'mistakes', h: '<ul class="mist">' + les.mistakes.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ul>', i: n + 1 });
    out.push({ t: 'Merkzettel', auto: 'merk', h: '<p>' + T.simple + '</p><div class="rule">' + T.rule + '</div>' + (T.conflict ? '<p class="small"><span class="cy">Achtung, Unterschied in den Unterlagen:</span> ' + T.conflict + '</p>' : ''), i: n + 2 });
    return out;
  };
  L.askTask = function (id, i) {
    const s = RW.Lessons[id] && RW.Lessons[id].steps[i];
    if (!s || !s.ask) return null;
    const a = JSON.parse(JSON.stringify(s.ask));
    a.parts.forEach(function (p) { L.shuffle(p); });
    return { title: 'Frage an dich: ' + s.t, text: a.text, parts: a.parts, hints: a.hints || [], explain: a.explain || '', topic: id, level: 1, lesson: true };
  };
  L.asksTotal = function (id) { return RW.Lessons[id].steps.filter(function (s) { return s.ask; }).length; };
  L.answerAsk = function (id, i, res) {
    const r = L.rec(id);
    r.asks[i] = { first: r.asks[i] ? r.asks[i].first : res.score, last: res.score, ts: Date.now() };
    St().record({ itemId: 'l:' + id + ':' + i, topic: null, score: res.score, hints: res.hints, revealed: res.revealed, title: 'Unterricht: ' + RW.Topics.byId[id].short, results: res.results });
  };

  /* ---------- Aufgaben aus den Generatoren ---------- */
  function gensFor(id, level) {
    const all = RW.Gen.forTopic(id);
    const fit = all.filter(function (g) { return RW.Gen.REG[g].levels.indexOf(level) >= 0; });
    return fit.length ? fit : all;
  }
  L.task = function (id, level, k, seed) {
    const g = gensFor(id, level);
    const gid = g[(k || 0) % g.length];
    return RW.Gen.make(gid, level, seed);
  };
  /** Phase 2: drei Musterbeispiele – sehr einfach, schwieriger, GLN-Niveau */
  L.example = function (id, k, seed) { return L.task(id, [1, 2, 3][k] || 1, k + (seed || 0), seed); };
  /** Phase 3: erst leicht, dann mittel */
  L.p3Task = function (id) { const r = L.rec(id); return L.task(id, r.p3.n < 2 ? 1 : 2, r.p3.n); };
  L.p3Passed = function (r) { const s = r.p3.scores.slice(-3); return r.p3.n >= L.P3_MIN && s.length >= 3 && U.sum(s, function (x) { return x; }) / s.length >= L.P3_PASS; };
  L.p3Result = function (id, res) {
    const r = L.rec(id);
    r.p3.n++; r.p3.scores.push(res.revealed ? 0 : res.score); if (r.p3.scores.length > 10) r.p3.scores.shift();
    const passed = L.p3Passed(r);
    if (passed) { L.setStatus(id, 'grundlagen'); r.max = Math.max(r.max || 0, 4); }
    L.save(id);
    return passed;
  };
  /** Phase 4: ohne Hilfe, mittel und schwer */
  L.p4Task = function (id) { const r = L.rec(id); return L.task(id, r.p4.n === 0 ? 2 : 3, r.p4.n + 1); };
  L.p4Result = function (id, res) {
    const r = L.rec(id);
    r.p4.n++; r.p4.scores.push(res.score); if (res.score >= L.P4_SOLVED) r.p4.ok++;
    let out = 'weiter';
    if (r.p4.ok >= L.P4_OK) { L.setStatus(id, 'geuebt'); r.max = Math.max(r.max || 0, 5); out = 'bestanden'; }
    else if (r.p4.n - r.p4.ok > L.P4_N - L.P4_OK) { out = 'zurueck'; }
    L.save(id);
    return out;
  };
  L.p4Reset = function (id) { const r = L.rec(id); r.p4 = { n: 0, ok: 0, scores: [] }; L.save(id); };
  L.backToP3 = function (id) { const r = L.rec(id); r.phase = 3; r.p3 = { n: 0, scores: [] }; r.p4 = { n: 0, ok: 0, scores: [] }; L.save(id); };

  /* ---------- Phase 5: Wissenstest ---------- */
  L.testTasks = function (id, seed) {
    const les = RW.Lessons[id], T = RW.Topics.byId[id];
    const rng = U.rng(seed || U.seed());
    const qs = rng.shuffle(les.quiz.slice()).slice(0, Math.min(3, les.quiz.length));
    const quiz = { title: 'Verständnisfragen', text: 'Beantworte die Fragen ohne Hilfe.', topic: id, level: 1, quiz: true, hints: [], explain: qs.map(function (q) { return q.why; }).join(' '),
      parts: qs.map(function (q) { return L.shuffle(RW.Gen.parts.ch(q.q, q.o.slice(), q.a, { why: q.why, errType: 'begriff' }), rng); }) };
    if (T.check) quiz.parts.push(L.shuffle(RW.Gen.parts.ch(T.check.q, T.check.options.slice(), T.check.answer, { why: T.check.why, errType: 'begriff' }), rng));
    const all = RW.Gen.forTopic(id);
    const t2 = L.task(id, 2, 1 + rng.int(0, 5));
    // GLN-Niveau: Original-Prüfungsaufgabe zum Thema, sonst Original, sonst schwere neue Aufgabe
    const origs = RW.Tasks.list.filter(function (x) { return x.topic === id; });
    const ex = origs.filter(function (x) { return x.exam; });
    let gln;
    const pool = ex.length ? ex : origs;
    if (pool.length && rng.chance(0.7)) { const o = rng.pick(pool); gln = JSON.parse(JSON.stringify(o)); gln.level = 3; gln.topic = id; }
    else gln = L.task(id, 3, all.length > 1 ? 1 + rng.int(0, all.length) : 0);
    return [quiz, t2, gln];
  };
  L.grade = function (score) { return score >= L.TEST_SICHER ? 'sicher' : score >= L.TEST_GEUEBT ? 'geuebt' : 'grundlagen'; };
  /** Ergebnis des Wissenstests: setzt den Lernstand (auch nach unten) */
  L.testResult = function (id, scores) {
    const r = L.rec(id);
    const score = scores.length ? U.sum(scores, function (x) { return x; }) / scores.length : 0;
    const g = L.grade(score);
    const before = r.status;
    r.tests = (r.tests || 0) + 1;
    r.test = { score: score, ts: Date.now(), scores: scores.slice() };
    r.best = Math.max(r.best || 0, score);
    if (g === 'sicher') { r.status = 'sicher'; r.max = 5; r.fails = 0; }
    else if (g === 'geuebt') {
      // gut, aber noch nicht sicher: wer die Übungen schon geschafft hat, bleibt „geübt“; sonst weiter mit selbstständigem Üben
      if (L.rank(before) >= 3) { r.status = 'geuebt'; r.max = 5; } else { r.status = 'grundlagen'; r.max = 4; r.phase = 4; r.skip = false; r.p4 = { n: 0, ok: 0, scores: [] }; }
    } else {
      // nicht ausreichend: zurück zum gemeinsamen Üben (bzw. zur Theorie, wenn noch nie unterrichtet)
      r.status = L.rank(before) >= 2 ? 'grundlagen' : 'unterricht';
      r.phase = L.rank(before) >= 2 ? 3 : 1; r.max = r.phase; r.skip = false; r.p3 = { n: 0, scores: [] }; r.p4 = { n: 0, ok: 0, scores: [] };
      if (r.phase === 1) r.step = 0;
    }
    r.ts = Date.now();
    St().touch();
    return { score: score, grade: g, status: r.status, before: before };
  };

  /* ---------- Ablauf-Steuerung ---------- */
  /** Unterricht beginnen: Phase 1 (oder Voraussetzungs-Check) */
  L.begin = function (id) { const r = L.rec(id); if (r.phase < 1) r.phase = 1; r.max = Math.max(r.max || 0, r.phase); if (L.rank(r.status) < 1) r.status = 'unterricht'; L.save(id); };
  L.setPhase = function (id, p) { const r = L.rec(id); r.phase = p; r.max = Math.max(r.max || 0, p); if (p === 1) r.step = Math.min(r.step, L.steps(id).length - 1); if (L.rank(r.status) < 1) r.status = 'unterricht'; L.save(id); };
  /** Höchste freigeschaltete Phase (1–5) */
  L.unlocked = function (id) {
    const r = L.peek(id); if (!r) return 1;
    return Math.max(1, r.max || 0, r.phase || 0, ({ neu: 1, unterricht: 1, grundlagen: 4, geuebt: 5, sicher: 5 })[r.status] || 1);
  };

  /** Rückmeldung aus jeder gewerteten Übung (Store.record) – sichere Themen werden bei Fehlern wieder geöffnet */
  L.onResult = function (topic, score) {
    const r = L.peek(topic); if (!r) return null;
    if (score < 0.5) r.fails = (r.fails || 0) + 1; else if (score >= 0.999) r.fails = 0;
    if (r.status === 'sicher' && r.fails >= 3) { r.status = 'geuebt'; r.fails = 0; return 'downgrade'; }
    return null;
  };

  /** Nächstes empfohlenes Thema: begonnenes zuerst, sonst das erste noch nicht sichere in Unterrichtsreihenfolge */
  L.next = function () {
    const cn = RW.Planner && RW.Planner.crashNext ? RW.Planner.crashNext(St().state) : undefined;
    if (cn) return cn;
    const list = RW.Topics.list.filter(function (t) { return L.has(t.id); });
    const running = list.filter(function (t) { const k = L.status(t.id); return k !== 'neu' && k !== 'sicher'; })
      .sort(function (a, b) { return (L.peek(b.id).ts || 0) - (L.peek(a.id).ts || 0); });
    if (running.length) return running[0].id;
    const nxt = list.filter(function (t) { return L.status(t.id) !== 'sicher'; })[0];
    return nxt ? nxt.id : null;
  };
  /** Nach einem sicher beherrschten Thema: das nächste in der Reihenfolge, das noch nicht sicher ist */
  L.after = function (id) {
    const cn = RW.Planner && RW.Planner.crashNext ? RW.Planner.crashNext(St().state, id) : undefined;
    if (cn) return cn;
    const list = RW.Topics.list.filter(function (t) { return L.has(t.id); });
    const i = list.findIndex(function (t) { return t.id === id; });
    const rest = list.slice(i + 1).concat(list.slice(0, i));
    const n = rest.filter(function (t) { return L.status(t.id) !== 'sicher'; })[0];
    return n ? n.id : null;
  };
  L.counts = function () {
    const c = { neu: 0, unterricht: 0, grundlagen: 0, geuebt: 0, sicher: 0 };
    RW.Topics.list.forEach(function (t) { c[L.status(t.id)]++; });
    return c;
  };
  /** Themen zum Wiederholen: sicher/geübt, aber Test lange her oder Fehler */
  L.toRepeat = function () {
    const now = Date.now();
    return RW.Topics.list.filter(function (t) {
      const r = L.peek(t.id); if (!r || L.rank(r.status) < 3) return false;
      return (r.test && now - r.test.ts > 14 * 86400000) || r.fails >= 2 || r.status === 'geuebt';
    }).map(function (t) { return t.id; });
  };

  RW.Lesson = L;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
