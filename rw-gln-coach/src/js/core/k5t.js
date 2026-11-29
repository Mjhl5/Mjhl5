/* RW GLN Coach – Klausurtrainer Kapitel 5 (Jahresabschluss): Themen nach Prüfungsrelevanz, Aufgabensätze je Thema,
 * Lernplan Sonntag/Montag mit Zeitmessung. Alle Inhalte kommen aus den vorhandenen Unterlagen (Lessons, Topics, Tasks,
 * Generatoren) – hier wird nichts Neues erfunden, nur ausgewählt, sortiert und geplant. */
(function (RW) {
  'use strict';
  const U = RW.U;
  const T = RW.K5T = {};
  T.EXAM_DAY = '2026-12-01';
  T.TOPIC_IDS = ['lg5-ja', 'lg5-sollist', 'lg5-abgr', 'lg5-rap', 'lg5-rst', 'lg5-grunds', 'lg5-av', 'lg5-uv', 'lg5-ford', 'lg5-fw', 'lg5-bilanz', 'lg5-guv'];

  function st() { const s = RW.Store.state; if (!s.k5t) s.k5t = { plan: {}, sets: {}, run: null, seen: {} }; ['plan', 'sets', 'seen'].forEach(function (k) { if (!s.k5t[k]) s.k5t[k] = {}; }); return s.k5t; }
  T.state = st;

  /** Prüfungsquellen eines Themas (aus den Originalaufgaben): Jahre und Anzahl */
  T.sources = function (topic) {
    const tasks = RW.Tasks.list.filter(function (t) { return t.topic === topic; });
    const ex = tasks.filter(function (t) { return t.exam; });
    const years = {};
    ex.forEach(function (t) { const m = String(t.source || '').match(/(20\d\d)/); if (m) years[m[1]] = (years[m[1]] || 0) + 1; });
    const teacher = tasks.filter(function (t) { return /Lehrer-L/i.test(t.source || ''); }).length;
    return { tasks: tasks.length, exam: ex.length, years: Object.keys(years).sort(), teacher: teacher };
  };
  /** Priorität: Häufigkeit in den Prüfungen 2014/2015/2023–2025 und Lehrer-Lösungen, dann Gewicht aus der Materialanalyse */
  T.score = function (topic) { const s = T.sources(topic), w = (RW.Topics.byId[topic] || {}).weight || 1; return s.exam * 2 + s.teacher + w; };
  T.prio = function (topic) { const sc = T.score(topic); return sc >= 11 ? 'hoch' : sc >= 6 ? 'mittel' : 'niedrig'; };
  T.topics = function () {
    return T.TOPIC_IDS.filter(function (id) { return RW.Topics.byId[id]; }).map(function (id) { return RW.Topics.byId[id]; })
      .sort(function (a, b) { return T.score(b.id) - T.score(a.id) || T.TOPIC_IDS.indexOf(a.id) - T.TOPIC_IDS.indexOf(b.id); });
  };

  /* ---------- Aufgabensatz je Thema: 3 einfach, 3 mittel, 2 Prüfung ---------- */
  T.LEVELS = [['e', 'einfach', 1], ['e', 'einfach', 1], ['e', 'einfach', 1], ['m', 'mittel', 2], ['m', 'mittel', 2], ['m', 'mittel', 2], ['p', 'Prüfung', 3], ['p', 'Prüfung', 3]];
  T.set = function (topic) {
    const gens = RW.Gen.forTopic(topic);
    const origs = RW.Tasks.list.filter(function (t) { return t.topic === topic; });
    const exams = origs.filter(function (t) { return t.exam; }), others = origs.filter(function (t) { return !t.exam; });
    const pool = exams.concat(others);
    let gi = 0, oi = 0;
    return T.LEVELS.map(function (L, i) {
      const it = { i: i, kind: L[0], label: L[1], level: L[2] };
      if (L[0] === 'p' && oi < pool.length) { it.src = 'orig'; it.id = pool[oi++].id; }
      else if (gens.length) {
        // Generatoren der Reihe nach, nur solche, die diese Stufe kennen
        let g = null;
        for (let k = 0; k < gens.length && !g; k++) { const c = gens[(gi + k) % gens.length]; if ((RW.Gen.REG[c].levels || [1, 2, 3]).indexOf(L[2]) >= 0) { g = c; gi = gi + k + 1; } }
        it.src = 'gen'; it.gid = g || gens[0]; it.seed = RW.Course.hash(topic + '|' + i);
      } else if (pool.length) { it.src = 'orig'; it.id = pool[i % pool.length].id; }
      return it;
    });
  };
  /** Aufgabe zu einem Eintrag erzeugen (seed: andere Zahlen für „ähnliche Aufgabe“) */
  T.make = function (it, seed) {
    if (it.src === 'orig') { const t = JSON.parse(JSON.stringify(RW.Tasks.byId[it.id])); t.parts.forEach(function (p) { if (p.type === 'choice' && p.options.length > 2 && RW.Lesson) RW.Lesson.shuffle(p); }); return t; }
    return RW.Gen.make(it.gid, Math.min(it.level, Math.max.apply(null, RW.Gen.REG[it.gid].levels || [3])), seed || it.seed);
  };
  /** ähnliche Aufgabe: gleicher Aufgabentyp, neue Zahlen (bei Originalaufgaben: Generator des Themas auf Prüfungsniveau) */
  T.similar = function (it) {
    const seed = Math.floor(Math.random() * 2e9) + 1;
    if (it.src === 'gen') return RW.Gen.make(it.gid, it.level, seed);
    const gens = RW.Gen.forTopic(RW.Tasks.byId[it.id].topic);
    if (!gens.length) return T.make(it);
    const g = gens[seed % gens.length];
    return RW.Gen.make(g, Math.min(3, Math.max.apply(null, RW.Gen.REG[g].levels || [3])), seed);
  };
  T.key = function (it) { return it.src === 'orig' ? 't:' + it.id : 'g:' + it.gid; };
  T.setProgress = function (topic) {
    const s = st().sets[topic] || {};
    let done = 0, ok = 0;
    for (let i = 0; i < T.LEVELS.length; i++) { const r = s[i]; if (r && r.done) { done++; if (r.ok) ok++; } }
    return { done: done, ok: ok, total: T.LEVELS.length };
  };
  T.markSet = function (topic, i, ok) {
    const s = st(); if (!s.sets[topic]) s.sets[topic] = {};
    const r = s.sets[topic][i] || { tries: 0 };
    r.done = true; r.ok = !!ok || !!r.ok; r.tries = (r.tries || 0) + 1; r.last = Date.now();
    s.sets[topic][i] = r; RW.Store.touch();
  };

  /* ---------- Lernplan: Sonntag 2 h, Montag 4–5 h (wichtigste Prüfungsthemen zuerst) ---------- */
  T.planDays = function () {
    const tp = T.topics().map(function (t) { return t.id; });
    const top = tp.slice(0, 3), mid = tp.slice(3, 7);
    const B = function (id, title, min, link, topic) { return { id: id, title: title, min: min, link: link, topic: topic || null }; };
    const nm = function (id) { return RW.Topics.byId[id].ch + ' ' + RW.Topics.byId[id].title; };
    const so = [B('so-0', 'Überblick: die wichtigsten Regeln von Kapitel 5', 10, '#klausur/regeln')];
    top.forEach(function (id, k) { so.push(B('so-' + (k + 1), nm(id) + ': verstehen und üben', [35, 35, 30][k], '#klausur/thema/' + id, id)); });
    so.push(B('so-9', 'Schwierige Aufgaben von heute wiederholen', 10, '#klausur/wdh'));
    const mo = [B('mo-0', 'Start: Fehler von Sonntag wiederholen', 15, '#klausur/wdh')];
    mid.forEach(function (id, k) { mo.push(B('mo-' + (k + 1), nm(id) + ': verstehen und üben', 30, '#klausur/thema/' + id, id)); });
    // Bewertungsgrundsätze: selten eigene Aufgabe, aber nötig für jede „Begründen Sie …“-Frage (NWP, HWP, Imparität)
    mo.push(B('mo-5', nm('lg5-grunds') + ': für Begründungen', 20, '#klausur/thema/lg5-grunds', 'lg5-grunds'));
    mo.push(B('mo-6', 'Buchungssätze sicher aufstellen (gemischt)', 20, '#klausur/buchen'));
    mo.push(B('mo-7', 'Originale Prüfungsaufgaben 2023–2025', 45, '#klausur/pruefung'));
    mo.push(B('mo-8', 'Prüfungssimulation Kapitel 5 mit Zeit', 45, '#klausur/sim'));
    mo.push(B('mo-9', 'Zum Schluss: Fehler aus der Simulation wiederholen', 15, '#klausur/wdh'));
    const opt = tp.filter(function (id) { return T.prio(id) === 'niedrig' && id !== 'lg5-grunds'; });
    return [{ id: 'so', day: 'Sonntag', date: '2026-11-29', blocks: so }, { id: 'mo', day: 'Montag', date: '2026-11-30', blocks: mo, optional: opt }];
  };
  T.blockState = function (id) { return st().plan[id] || { done: false, spent: 0 }; };
  T.spent = function (id) { const b = T.blockState(id), r = st().run; return b.spent + (r && r.id === id ? Date.now() - r.since : 0); };
  T.startBlock = function (id) { const s = st(); if (s.run && s.run.id !== id) T.pauseBlock(); if (!s.run) s.run = { id: id, since: Date.now() }; RW.Store.touch(); };
  T.pauseBlock = function () { const s = st(); if (!s.run) return; const b = T.blockState(s.run.id); b.spent += Date.now() - s.run.since; s.plan[s.run.id] = b; s.run = null; RW.Store.touch(); };
  T.doneBlock = function (id, done) { const s = st(); if (s.run && s.run.id === id) T.pauseBlock(); const b = T.blockState(id); b.done = done !== false; s.plan[id] = b; RW.Store.touch(); };
  T.dayProgress = function (day) { let all = 0, done = 0; day.blocks.forEach(function (b) { all += b.min; if (T.blockState(b.id).done) done += b.min; }); return { min: all, done: done, pct: all ? done / all : 0 }; };
  T.daysLeft = function (today) { const a = U.parseDay(today || U.dayKey(new Date())), b = U.parseDay(T.EXAM_DAY); return Math.round((b - a) / 86400000); };

  /* ---------- Buchungssatz verstehen (aus der Lösung einer Aufgabe) ---------- */
  const KIND = { A: 'Aktivkonto (Vermögen)', P: 'Passivkonto (Schulden/Kapital)', AW: 'Aufwandskonto', E: 'Ertragskonto', PR: 'Privatkonto' };
  T.accountInfo = function (nr, side) {
    const a = RW.Accounts.get(nr) || {};
    const what = a.type === 'A' ? (side === 'S' ? 'nimmt zu' : 'nimmt ab') : a.type === 'P' ? (side === 'H' ? 'nimmt zu' : 'nimmt ab') : a.type === 'AW' ? (side === 'S' ? 'Aufwand entsteht' : 'Aufwand wird kleiner') : a.type === 'E' ? (side === 'H' ? 'Ertrag entsteht' : 'Ertrag wird kleiner') : a.type === 'PR' ? 'Privatentnahme' : 'Abschlusskonto';
    return { nr: nr, name: RW.Accounts.name(nr), kind: KIND[a.type] || 'Abschlusskonto', what: what, why: RW.Course.shortReason(nr, side) };
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
