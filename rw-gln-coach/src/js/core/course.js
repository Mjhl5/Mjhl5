/* RW GLN Coach – Videokurs: Kapitel und Szenen, Quizfragen (Multiple Choice aus allen Aufgaben), Fortschritt, Abschlusstest, Abdeckung.
 * Jedes Kapitel = ein Thema. Szenen: Titel → Was bedeutet das? → Warum wichtig? → je Unterthema Tafel + Quiz →
 * Regeln & Formeln → Fachbegriffe → Beispiel Schritt für Schritt → typische Fehler → Theoriefragen → Kapitel-Quiz → Übungsaufgabe → Abschluss. */
(function (RW) {
  'use strict';
  const U = RW.U;
  const C = {};
  C.LEVELS = [
    { k: 'basic', t: 'BASIC', d: 'Einfache Grundlagen und Definitionen', gen: 1, pts: 10 },
    { k: 'mittel', t: 'MITTEL', d: 'Rechenaufgaben und Verständnisfragen', gen: 2, pts: 15 },
    { k: 'fortg', t: 'FORTGESCHRITTEN', d: 'Schwierige Prüfungsaufgaben auf deinem Schulniveau', gen: 3, pts: 20 }];
  C.LV = C.LEVELS.reduce(function (m, l) { m[l.k] = l; return m; }, {});
  function strip(h) { return String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }
  C.strip = strip;
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) || 1; }
  C.hash = hash;
  function sentences(t) { return (String(t).match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean); }
  function groupSentences(t, n) { const s = sentences(t), out = []; for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n).join(' ')); return out; }

  /* ---------- Zustand ---------- */
  C.state = function () {
    const s = RW.Store.state;
    if (!s.video || typeof s.video !== 'object') s.video = {};
    const v = s.video;
    v.level = v.level || 'mittel';
    v.settings = Object.assign({ voice: 'auto', rate: 1, subs: true, think: 3, sound: true, autoplay: true }, v.settings || {});
    v.points = v.points || 0; v.n = v.n || 0; v.ok = v.ok || 0;
    v.ch = v.ch || {}; v.wrong = v.wrong || []; v.tests = v.tests || [];
    return v;
  };
  function chState(topic) { const v = C.state(); return v.ch[topic] || (v.ch[topic] = { seen: {}, last: 0, n: 0, ok: 0, pts: 0, done: false }); }
  C.chState = chState;

  /* ---------- Multiple Choice aus Aufgaben ---------- */
  const SHORT = { '4890': 'Sonst. Verbindl.', '2690': 'Sonst. Forderungen', '2900': 'ARAP', '4900': 'PRAP', '3900': 'Sonst. Rückstellungen', '3800': 'Steuerrückstellungen', '3700': 'Pensionsrückst.', '2800': 'Bank', '2880': 'Kasse',
    '2600': 'Vorsteuer', '4800': 'Umsatzsteuer', '4400': 'Verbindl. a. LL', '2400': 'Forderungen a. LL', '2470': 'Zweifelh. Ford.', '6951': 'Abschr. auf Ford.', '5490': 'Periodenfr. Erträge', '6990': 'Periodenfr. Aufw.',
    '5430': 'Sonst. betr. Erträge', '6940': 'Sonst. Aufwend.', '6540': 'Abschr. GWG', '6520': 'Abschr. Sachanl.', '6550': 'Außerplanm. Abschr.', '5710': 'Zinserträge', '7510': 'Zinsaufwend.', '5401': 'Mieterträge', '6700': 'Mieten',
    '7700': 'Gewerbesteuer', '7030': 'Kfz-Steuer', '0700': 'Maschinen', '0760': 'Verpackungsmasch.', '0840': 'Fuhrpark', '0860': 'Büromaschinen', '0500': 'Grundstücke', '6979': 'Anlagenabgänge', '5410': 'Sonst. Erlöse',
    '5460': 'Ertr. Anlagenabgang', '5455': 'Ertr. abgeschr. Ford.', '4250': 'Darlehen', '3001': 'Privat', '5000': 'Umsatzerlöse', '6000': 'Aufw. Rohstoffe', '6010': 'Aufw. Fremdbauteile', '6020': 'Aufw. Hilfsstoffe',
    '6030': 'Aufw. Betriebsstoffe', '2000': 'Rohstoffe', '2010': 'Fremdbauteile', '2020': 'Hilfsstoffe', '2030': 'Betriebsstoffe', '6150': 'Provisionen', '6160': 'Fremdinstandhaltung', '6770': 'Beratungskosten', '6900': 'Versicherungen', '6200': 'Löhne', '6800': 'Büromaterial', '6870': 'Werbung' };
  function short(nr) { const a = RW.Accounts.get(nr); return SHORT[nr] || (a ? (a.name.length > 20 ? a.name.slice(0, 18) + '…' : a.name) : '?'); }
  const CONF = { '4890': ['4850', '2690', '4900'], '2690': ['2650', '4890', '2900'], '2900': ['4900', '2690'], '4900': ['3900', '2900', '4890'], '3900': ['4900', '3800'], '3800': ['3900'], '6940': ['6540', '6990'], '6990': ['5490', '6940'],
    '5490': ['6990', '5430'], '5430': ['6940', '5490'], '2470': ['2400', '6951'], '6951': ['6940', '2470'], '6520': ['6550', '6540'], '6550': ['6520'], '2600': ['4800'], '4800': ['2600'], '2400': ['4400', '2470'], '4400': ['2400', '4250'],
    '4250': ['4400'], '5710': ['7510'], '7510': ['5710'], '5401': ['6700'], '6700': ['5401', '2900'], '0700': ['0860', '6520'], '0760': ['0700', '0860'], '0860': ['0700'], '0840': ['0860'], '6000': ['6020', '2000'], '6010': ['6000', '2010'],
    '6020': ['6030', '2020'], '6030': ['6020', '2030'], '2000': ['6000'], '2010': ['6010'], '2020': ['6020'], '2030': ['6030'], '3001': ['6940'], '2880': ['2800'], '2800': ['2880'], '6979': ['6520', '5410'], '5410': ['5460', '6979'],
    '0500': ['7020'], '6150': ['6160'], '6160': ['6150', '3900'], '7700': ['7030'], '5455': ['2470', '5430'], '6900': ['7030'], '7030': ['6900'], '6770': ['6150'], '5000': ['5401'], '5460': ['5410'] };
  const MAIN = ['2800', '2880', '2600', '4800', '4400', '2400'];
  function lineHtml(sol) {
    const acc = function (side) { const seen = {}; return sol.filter(function (l) { return l[0] === side && !seen[l[1]] && (seen[l[1]] = 1); }).map(function (l) { return '<b>' + l[1] + '</b> <span class="mcs">' + U.esc(short(l[1])) + '</span>'; }).join(' + '); };
    return sol.length ? acc('S') + ' <i>an</i> ' + acc('H') : 'Keine Buchung nötig';
  }
  function solKey(sol) { const k = function (side) { return sol.filter(function (l) { return l[0] === side; }).map(function (l) { return RW.Accounts.canonical(l[1]); }).sort().join(','); }; return sol.length ? k('S') + '|' + k('H') : 'none'; }
  function bookingMC(p, rng) {
    const sol = p.sol[0];
    const alts = {}; p.sol.forEach(function (a) { alts[solKey(a)] = 1; });
    const out = [{ s: sol, why: null }];
    const add = function (s, why) { const k = solKey(s); if (alts[k] || out.some(function (o) { return solKey(o.s) === k; })) return; out.push({ s: s, why: why }); };
    if (!sol.length) {
      add([['S', '6940', 1], ['H', '4250', 1]], 'Hier wird nichts gebucht – ein Verlust ist nicht entstanden bzw. der höhere Wert ist schon gebucht.');
      add([['S', '4250', 1], ['H', '5430', 1]], 'Ein nicht realisierter Gewinn darf hier nicht gebucht werden.');
      add([['S', '6700', 1], ['H', '4890', 1]], 'Es gibt nichts abzugrenzen.');
    } else {
      const key = (sol.filter(function (l) { return MAIN.indexOf(l[1]) < 0; })[0] || sol[0])[1];
      const keyLine = sol.filter(function (l) { return l[1] === key; })[0];
      const swapped = sol.map(function (l) { return [l[0] === 'S' ? 'H' : 'S', l[1], l[2]]; });
      add(swapped, 'Soll und Haben sind vertauscht. ' + RW.Accounts.sideReason(key, keyLine[0]));
      const conf = (CONF[key] || []).filter(function (c) { return RW.Accounts.get(c); });
      rng.shuffle(conf.slice()).forEach(function (c) { add(sol.map(function (l) { return l[1] === key ? [l[0], c, l[2]] : l; }), 'Nicht ' + c + ' ' + RW.Accounts.name(c) + ', sondern ' + key + ' ' + RW.Accounts.name(key) + '.'); });
      const second = sol.filter(function (l) { return l[1] !== key && CONF[l[1]]; })[0];
      if (second) CONF[second[1]].forEach(function (c) { if (RW.Accounts.get(c)) add(sol.map(function (l) { return l[1] === second[1] ? [l[0], c, l[2]] : l; }), 'Nicht ' + c + ' ' + RW.Accounts.name(c) + ', sondern ' + second[1] + ' ' + RW.Accounts.name(second[1]) + '.'); });
      if (out.length < 3) add(sol.map(function (l) { return l[1] === key ? [l[0], l[0] === 'S' ? '6940' : '5430', l[2]] : l; }), 'Falsches Gegenkonto.');
    }
    const opts = out.slice(0, 3);
    return { opts: opts.map(function (o) { return lineHtml(o.s); }), ans: 0, wrong: opts.reduce(function (m, o, i) { if (i && o.why) m[i] = o.why; return m; }, {}) };
  }
  function numberMC(p, rng) {
    const v = p.answer, dec = p.dec === undefined ? 2 : p.dec, unit = p.unit === undefined ? '€' : p.unit;
    const fmt = function (x) { return U.num(U.r2(x), dec) + (unit ? ' ' + unit : ''); };
    const cands = [[v * 1.19, 'Hier wurde zusätzlich mit 1,19 malgenommen (Umsatzsteuer aufgeschlagen).'], [v / 1.19, 'Hier wurde zusätzlich durch 1,19 geteilt (Umsatzsteuer herausgerechnet).'], [v * 2, 'Das ist das Doppelte – prüfe Monate bzw. Anteil.'], [v / 2, 'Das ist die Hälfte – prüfe Monate bzw. Anteil.'],
      [v * 1.5, 'Prüfe die Zahl der Monate.'], [v * 0.75, 'Prüfe die Zahl der Monate.'], [-v, 'Das Vorzeichen stimmt nicht.']];
    const out = [{ t: fmt(v) }];
    rng.shuffle(cands.slice(0, 4)).concat(cands.slice(4)).forEach(function (c) {
      if (out.length >= 3) return;
      const x = c[0]; if (!isFinite(x) || Math.abs(x - v) < 0.009 || (v > 0 && x <= 0)) return;
      const t = fmt(x); if (out.some(function (o) { return o.t === t; })) return;
      out.push({ t: t, why: c[1] });
    });
    return { opts: out.map(function (o) { return U.esc(o.t); }), ans: 0, wrong: out.reduce(function (m, o, i) { if (i) m[i] = o.why; return m; }, {}) };
  }
  function choiceMC(p, rng) {
    let idx = p.options.map(function (_, i) { return i; });
    if (idx.length > 4) { const wrong = idx.filter(function (i) { return i !== p.answer; }); const pref = wrong.filter(function (i) { return p.wrongWhy && p.wrongWhy[i]; }); idx = [p.answer].concat(rng.shuffle(pref).concat(rng.shuffle(wrong.filter(function (i) { return pref.indexOf(i) < 0; }))).slice(0, 3)); }
    else idx = [p.answer].concat(idx.filter(function (i) { return i !== p.answer; }));
    return { opts: idx.map(function (i) { return U.esc(p.options[i]); }), ans: 0, wrong: idx.reduce(function (m, oi, i) { if (i && p.wrongWhy && p.wrongWhy[oi]) m[i] = p.wrongWhy[oi]; return m; }, {}) };
  }
  function shuffleMC(m, rng, keepOrder) {
    if (keepOrder) return m;
    const perm = rng.shuffle(m.opts.map(function (_, i) { return i; }));
    const wrong = {}; Object.keys(m.wrong).forEach(function (k) { wrong[perm.indexOf(+k)] = m.wrong[k]; });
    m.opts = perm.map(function (i) { return m.opts[i]; }); m.ans = perm.indexOf(m.ans); m.wrong = wrong;
    return m;
  }
  /** Teilaufgabe, die sich als Schnellfrage eignet */
  function convertible(p) { return p.type === 'booking' || p.type === 'number' || (p.type === 'choice' && !Array.isArray(p.answer)); }
  C.convertibleParts = function (task) { return task.parts.map(function (p, i) { return convertible(p) ? i : -1; }).filter(function (i) { return i >= 0; }); };
  const GENERIC = /^(Buchungssatz|Deine Antwort|Antwort|Einordnung|Seite|Kontenart|Wert|Ergebnis)$/i;
  C.mcFromTask = function (task, rng, partIndex) {
    const conv = C.convertibleParts(task);
    if (!conv.length) return null;
    let pi = partIndex !== undefined && conv.indexOf(partIndex) >= 0 ? partIndex : null;
    if (pi === null) { const pref = ['booking', 'choice', 'number']; for (let k = 0; k < pref.length && pi === null; k++) { const f = conv.filter(function (i) { return task.parts[i].type === pref[k]; }); if (f.length) pi = f[0]; } }
    const p = task.parts[pi];
    const label = p.label && !GENERIC.test(p.label) ? strip(p.label) : '';
    let q = strip(task.text);
    let m;
    if (p.type === 'booking') { m = bookingMC(p, rng); q += (label ? ' ' + label + ':' : '') + ' Welcher Buchungssatz ist richtig?'; }
    else if (p.type === 'number') { m = numberMC(p, rng); if (!/\?\s*$/.test(q)) q += ' ' + (label || 'Ergebnis') + '?'; }
    else { m = choiceMC(p, rng); if (label) q += (/[?:]$/.test(label) ? ' ' : ' – ') + label; }
    if (m.opts.length < 2) return null;
    const why = strip(p.why || task.explain || '').slice(0, 420);
    return shuffleMC({ q: q, opts: m.opts, ans: m.ans, wrong: m.wrong, why: why || ('Richtig ist: ' + strip(m.opts[m.ans]) + '.'), topic: task.topic, partIndex: pi, wf: p.type === 'choice' && p.options.length === 2 }, rng, p.type === 'choice' && /^(wahr|richtig|soll)$/i.test(p.options[0]));
  };
  function plainMC(q, o, a, why, wrong, topic, rng) {
    return shuffleMC({ q: q, opts: o.map(U.esc), ans: a, wrong: wrong || {}, why: why, topic: topic }, rng, o.length === 2 && /^(wahr|richtig|soll)$/i.test(o[0]));
  }

  /** Frage aus einer Beschreibung bauen: {src:'quiz'|'check'|'ask'|'gen'|'orig', …} */
  C.build = function (desc, seed) {
    const rng = U.rng(seed || hash(JSON.stringify(desc)));
    let m = null;
    if (desc.src === 'quiz') { const q = RW.Lessons[desc.topic].quiz[desc.i]; if (q) m = plainMC(q.q, q.o, q.a, q.why, {}, desc.topic, rng); }
    else if (desc.src === 'check') { const c = RW.Topics.byId[desc.topic].check; m = plainMC(c.q, c.options, c.answer, c.why, {}, desc.topic, rng); }
    else if (desc.src === 'ask') { const t = RW.Lesson.askTask(desc.topic, desc.i); if (t) m = C.mcFromTask(t, rng); }
    else if (desc.src === 'gen') { const t = RW.Gen.make(desc.gid, desc.level, desc.seed || seed || 1); m = C.mcFromTask(t, rng); if (m) m.topic = t.topic; }
    else if (desc.src === 'orig') { const t = RW.Tasks.byId[desc.id]; if (t) m = C.mcFromTask(JSON.parse(JSON.stringify(t)), rng, desc.part); }
    if (!m) return null;
    m.desc = desc; m.id = JSON.stringify(desc); m.topic = m.topic || desc.topic;
    return m;
  };

  /* ---------- Fragen-Pools je Thema und Stufe ---------- */
  const MCOK = {};
  /** Generatoren, deren Aufgaben sich als Schnellfrage eignen (z. B. nicht nur Tabellen) */
  function mcAble(gid, lv) { const k = gid + ':' + lv; if (MCOK[k] === undefined) { let ok = true; for (let s = 1; s <= 3 && ok; s++) ok = C.convertibleParts(RW.Gen.make(gid, lv, s * 101)).length > 0; MCOK[k] = ok; } return MCOK[k]; }
  function gensOf(topic) { return RW.Gen.forTopic(topic); }
  function lvFor(gid, want) { const L = RW.Gen.REG[gid].levels; return L.indexOf(want) >= 0 ? want : L.reduce(function (b, x) { return Math.abs(x - want) < Math.abs(b - want) ? x : b; }, L[0]); }
  C.pool = function (topic, level) {
    const les = RW.Lessons[topic], out = [];
    if (level === 'basic') {
      les.quiz.forEach(function (_, i) { out.push({ src: 'quiz', topic: topic, i: i }); });
      if (RW.Topics.byId[topic].check) out.push({ src: 'check', topic: topic });
      les.steps.forEach(function (s, i) { if (s.ask && s.ask.parts[0].type === 'choice') out.push({ src: 'ask', topic: topic, i: i }); });
      if (out.length < 3) gensOf(topic).forEach(function (g) { if (mcAble(g, lvFor(g, 1))) out.push({ src: 'gen', gid: g, level: lvFor(g, 1) }); });
    } else if (level === 'mittel') {
      gensOf(topic).forEach(function (g) { [lvFor(g, 2), lvFor(g, 1)].forEach(function (l, k, arr) { if ((k === 0 || l !== arr[0]) && mcAble(g, l)) out.push({ src: 'gen', gid: g, level: l }); }); });
      les.steps.forEach(function (s, i) { if (s.ask && s.ask.parts[0].type !== 'choice') out.push({ src: 'ask', topic: topic, i: i }); });
    } else {
      gensOf(topic).forEach(function (g) { if (mcAble(g, lvFor(g, 3))) out.push({ src: 'gen', gid: g, level: lvFor(g, 3) }); });
      RW.Tasks.list.filter(function (t) { return t.exam && t.topic === topic; }).forEach(function (t) { C.convertibleParts(t).forEach(function (k) { out.push({ src: 'orig', id: t.id, part: k }); }); });
    }
    return out;
  };
  /** Frage nach einem Unterthema (Tafel i) */
  C.stepQuiz = function (topic, i) {
    const les = RW.Lessons[topic];
    if (les.steps[i] && les.steps[i].ask) return { src: 'ask', topic: topic, i: i };
    return les.quiz.length ? { src: 'quiz', topic: topic, i: i % les.quiz.length } : { src: 'check', topic: topic };
  };
  /** Ähnliche Frage zum erneuten Versuch */
  C.similar = function (desc, seed) {
    const rng = U.rng(seed || U.seed());
    if (desc.src === 'gen') return { src: 'gen', gid: desc.gid, level: desc.level, seed: (seed || U.seed()) };
    const topic = desc.topic || (desc.src === 'orig' && RW.Tasks.byId[desc.id].topic);
    if (desc.src === 'orig') {
      const others = C.pool(topic, 'fortg').filter(function (d) { return d.src === 'orig' && JSON.stringify(d) !== JSON.stringify(desc); });
      if (others.length) return rng.pick(others);
      const g = gensOf(topic); if (g.length) return { src: 'gen', gid: rng.pick(g), level: 3, seed: rng.int(1, 2e9) };
    }
    const asked = (desc.src === 'ask' && RW.Lessons[topic].steps[desc.i].ask) ? RW.Lessons[topic].steps[desc.i].ask.parts[0].type : 'choice';
    if (asked !== 'choice') { const g = gensOf(topic); if (g.length) return { src: 'gen', gid: rng.pick(g), level: 1, seed: rng.int(1, 2e9) }; }
    const basics = C.pool(topic, 'basic').filter(function (d) { return JSON.stringify(d) !== JSON.stringify(desc) && d.src !== 'gen'; });
    if (basics.length) return rng.pick(basics);
    const g = gensOf(topic); return g.length ? { src: 'gen', gid: rng.pick(g), level: 1, seed: rng.int(1, 2e9) } : desc;
  };

  /* ---------- Kapitel und Szenen ---------- */
  C.topics = function () { return RW.Topics.list.filter(function (t) { return RW.Lessons[t.id] && RW.Narration[t.id]; }); };
  C.chapter = function (topic, level) {
    const T = RW.Topics.byId[topic], les = RW.Lessons[topic], N = RW.Narration[topic], lv = C.LV[level] || C.LV.mittel;
    const seed = hash(topic + '|' + level);
    const sc = [];
    const steps = les.steps;
    sc.push({ key: 'title', kind: 'title', title: T.title, sub: 'Kapitel ' + T.ch,
      lines: [les.intro, 'In diesem Kapitel lernst du: ' + steps.map(function (s) { return s.t.replace(/[?!:]+$/, ''); }).join('; ') + '. Nach jedem Unterthema kommt eine Quizfrage. Du hast dann drei Sekunden Zeit.'] });
    sc.push({ key: 'meaning', kind: 'card', title: 'Was bedeutet das?', html: '<p class="v-lead">' + T.simple + '</p>', lines: groupSentences(strip(T.simple), 2) });
    sc.push({ key: 'why', kind: 'card', title: 'Warum ist das wichtig?', html: '<p class="v-lead">' + U.esc(N.why) + '</p>', lines: groupSentences(N.why, 2), icon: '!' });
    steps.forEach(function (s, i) {
      sc.push({ key: 'step' + i, kind: 'board', title: s.t, html: s.h, lines: N.steps[i], step: i });
      sc.push({ key: 'q' + i, kind: 'quiz', title: 'Quizfrage: ' + s.t, desc: C.stepQuiz(topic, i) });
    });
    sc.push({ key: 'rule', kind: 'rule', title: 'Regeln und Formeln', html: '<div class="rule">' + T.rule + '</div>', formulas: N.formulas,
      lines: [N.rule, 'Die wichtigsten Formeln: ' + N.formulas.map(function (f) { return f[1] || f[0]; }).join(' – ')] });
    if (les.terms && les.terms.length) sc.push({ key: 'terms', kind: 'terms', title: 'Fachbegriffe', terms: les.terms,
      lines: ['Diese Fachbegriffe solltest du kennen.'].concat(les.terms.map(function (x) { return x[0] + ': ' + x[1] + '.'; })) });
    const alts = C.LEVELS.map(function (l) { const sd = hash(topic + '|' + l.k); return { level: l.gen, gid: gensOf(topic)[sd % Math.max(1, gensOf(topic).length)], seed: sd }; });
    sc.push({ key: 'example', kind: 'example', title: 'Beispiel Schritt für Schritt (' + lv.t + ')', level: lv.gen, gid: gensOf(topic)[seed % Math.max(1, gensOf(topic).length)], seed: seed, alts: alts });
    sc.push({ key: 'mistakes', kind: 'mistakes', title: 'Typische Fehler', items: les.mistakes, lines: ['Achte auf diese typischen Fehler.'].concat(les.mistakes.map(function (m, i) { return 'Fehler ' + (i + 1) + ': ' + m; })) });
    const cards = RW.Cards.list.filter(function (c) { return c.topic === topic && c.kind === 'begriff'; }).sort(function (a, b) { return (b.pr ? 1 : 0) - (a.pr ? 1 : 0); }).slice(0, 3);
    if (cards.length) sc.push({ key: 'recall', kind: 'recall', title: 'Theoriefragen und Merkmale', cards: cards.map(function (c) { return c.id; }) });
    const pool = C.pool(topic, level);
    const r = U.rng(seed);
    const picks = r.shuffle(pool.slice()).slice(0, 2);
    picks.forEach(function (d, k) { sc.push({ key: 'cq' + k, kind: 'quiz', title: 'Kapitel-Quiz ' + (k + 1) + ' von ' + picks.length + ' (' + lv.t + ')', desc: Object.assign({}, d, d.src === 'gen' ? { seed: seed + k * 7919 } : {}) }); });
    const exams = RW.Tasks.list.filter(function (t) { return t.topic === topic && t.exam; });
    let ex;
    if (level === 'fortg' && exams.length) ex = { src: 'orig', id: exams[seed % exams.length].id };
    else if (gensOf(topic).length) ex = { src: 'gen', gid: gensOf(topic)[(seed >> 3) % gensOf(topic).length], level: lv.gen };
    else if (exams.length) ex = { src: 'orig', id: exams[0].id };
    sc.push({ key: 'exercise', kind: 'exercise', title: 'Deine Übungsaufgabe (' + lv.t + ')', task: ex, exams: exams.map(function (t) { return t.id; }) });
    sc.push({ key: 'end', kind: 'end', title: 'Kapitel geschafft' });
    return sc;
  };
  /** Begründung für die Seite eines Kontos im Buchungssatz */
  C.shortReason = function (nr, side) {
    const a = RW.Accounts.get(nr); if (!a) return '';
    if (a.type === 'A') return side === 'S' ? 'denn das Aktivkonto nimmt zu' : 'denn das Aktivkonto nimmt ab';
    if (a.type === 'P') return side === 'H' ? 'denn das Passivkonto nimmt zu' : 'denn das Passivkonto nimmt ab';
    if (a.type === 'AW') return side === 'S' ? 'denn es entsteht Aufwand' : 'denn der Aufwand wird gemindert';
    if (a.type === 'E') return side === 'H' ? 'denn es entsteht Ertrag' : 'denn der Ertrag wird gemindert';
    if (a.type === 'PR') return 'denn die Privatentnahme mindert das Eigenkapital';
    return 'Abschlusskonto';
  };
  /** Sprechtexte des Beispiels „Schritt für Schritt“ (je Baustein ein Satz, gleiche Reihenfolge wie die Anzeige) */
  C.exampleLines = function (task) {
    const L = [];
    L.push('Ich rechne dir jetzt ein Beispiel vor. ' + strip(task.text));
    (task.hints || []).forEach(function (hnt, k) { L.push((k === 0 ? 'Erster Gedanke: ' : k === 1 ? 'Zweiter Gedanke: ' : 'Dann: ') + hnt); });
    task.parts.forEach(function (p) {
      if (p.type === 'booking') {
        const sol = p.sol[0];
        if (!sol.length) { L.push(p.label + ': Hier ist keine Buchung nötig.'); return; }
        sol.forEach(function (l) { L.push(l[1] + ' ' + RW.Accounts.name(l[1]) + ' kommt ins ' + (l[0] === 'S' ? 'Soll' : 'Haben') + ', ' + U.eur(l[2]) + ' – ' + C.shortReason(l[1], l[0]) + '.'); });
        const sum = U.sum(sol.filter(function (l) { return l[0] === 'S'; }), function (l) { return l[2]; });
        L.push('Zusammen ergibt das den Buchungssatz. Kontrolle: Soll gleich Haben, ' + U.eur(sum) + '.');
      } else if (p.type === 'number') L.push(p.label + ': ' + U.num(p.answer, p.dec === undefined ? 2 : p.dec) + (p.unit === undefined ? ' €' : p.unit ? ' ' + p.unit : '') + '.');
      else if (p.type === 'choice') L.push(p.label + ': ' + (Array.isArray(p.answer) ? p.answer.map(function (i) { return p.options[i]; }).join(', ') : p.options[p.answer]) + '.');
      else if (p.type === 'grid') L.push('Die Werte der Tabelle trägst du Zeile für Zeile ein.');
      else if (p.type === 'text') L.push(p.label + ': ' + (p.model || ''));
    });
    if (task.explain) L.push('Zusammengefasst: ' + strip(task.explain));
    return L;
  };
  /** feste Sätze des Tafel-Kurses (für die Sprachbank) */
  C.PHRASES = ['Jetzt bist du dran. Löse diese Aufgabe in Ruhe – das Video wartet auf dich. Wenn du Hilfe brauchst, nimm einen Hinweis. Danach klickst du auf „Weiter im Video“.',
    'Wiederhole falsche Antworten regelmäßig – dann sitzt es in der Klausur.', 'Versuch es noch einmal mit einer ähnlichen Frage.', 'Noch einmal mit einer ähnlichen Frage.',
    'Sehr gut, alles richtig!', 'Schau dir die Lösung und die Erklärung genau an. Diese Aufgabe kommt in deinen Wiederholungen wieder.', 'Richtig!', 'Richtig.', 'Leider falsch.', 'Falsch.',
    'Die Zeit ist abgelaufen.', 'Richtig ist Antwort A.', 'Richtig ist Antwort B.', 'Richtig ist Antwort C.', 'Richtig ist Antwort D.', 'Lies die Frage in Ruhe. Gleich läuft der Countdown.',
    'Der Test ist fertig. Deine Punkte und Fehler siehst du jetzt auf dem Bildschirm.', 'Schau dir die Kapitel mit Fehlern noch einmal an.', 'Hervorragend!', 'Fertig! Wiederhole das regelmäßig.',
    'Hallo, ich bin Herr Hansen, dein Lehrer für Rechnungswesen. Wir gehen alles Schritt für Schritt durch – ganz in Ruhe. Am 31.12. buchst du zum Beispiel 6700 an 4890.'];
  C.endLine = function (topic) { return 'Geschafft! Du hast das Kapitel ' + RW.Topics.byId[topic].title + ' abgeschlossen.'; };
  /** grobe Dauer in Sekunden (gesprochene Wörter + Quiz + Übung) */
  C.duration = function (scenes) {
    let s = 0;
    scenes.forEach(function (x) {
      if (x.lines) s += x.lines.join(' ').split(/\s+/).length / 2.3;
      if (x.kind === 'quiz') s += 14; if (x.kind === 'example') s += 70; if (x.kind === 'recall') s += 30; if (x.kind === 'exercise') s += 150;
    });
    return Math.round(s);
  };

  /* ---------- Antworten, Punkte, Fortschritt ---------- */
  C.answer = function (mc, chosen, opt) {
    opt = opt || {};
    const v = C.state(), ok = chosen === mc.ans;
    const lv = C.LV[opt.level || v.level] || C.LV.mittel;
    const pts = ok ? (opt.retry ? Math.round(lv.pts / 2) : lv.pts) : 0;
    v.n++; if (ok) v.ok++; v.points += pts;
    const topic = mc.topic;
    if (topic) { const c = chState(topic); c.n++; if (ok) c.ok++; c.pts += pts; }
    const id = mc.id;
    if (!ok) { if (!v.wrong.some(function (w) { return w.id === id; })) v.wrong.push({ id: id, desc: mc.desc, topic: topic, ts: Date.now() }); if (v.wrong.length > 200) v.wrong.shift(); }
    else v.wrong = v.wrong.filter(function (w) { return w.id !== id; });
    RW.Store.touch();
    return { ok: ok, pts: pts };
  };
  C.mark = function (topic, key, index, total) {
    const c = chState(topic);
    c.seen[key] = 1; c.last = index;
    if (key === 'end') c.done = true;
    c.total = total;
    RW.Store.touch();
  };
  C.progress = function (topic) {
    const c = C.state().ch[topic]; if (!c) return 0;
    const total = c.total || C.chapter(topic, C.state().level).length;
    return Math.min(1, Object.keys(c.seen).length / total);
  };
  C.accuracy = function (topic) { const c = topic ? C.state().ch[topic] : C.state(); return c && c.n ? c.ok / c.n : null; };
  C.weak = function () {
    const v = C.state();
    return C.topics().map(function (t) { const c = v.ch[t.id]; return { id: t.id, n: c ? c.n : 0, acc: c && c.n ? c.ok / c.n : null }; })
      .filter(function (x) { return x.n >= 2 && x.acc < 0.75; }).sort(function (a, b) { return a.acc - b.acc; });
  };
  C.continueAt = function () {
    const v = C.state();
    const open = C.topics().filter(function (t) { const c = v.ch[t.id]; return c && !c.done && Object.keys(c.seen).length; });
    if (open.length) return open[0].id;
    const fresh = C.topics().filter(function (t) { return !v.ch[t.id] || !v.ch[t.id].done; })[0];
    return fresh ? fresh.id : C.topics()[0].id;
  };

  /* ---------- Abschlusstest ---------- */
  C.finalTest = function (level, seed) {
    const r = U.rng(seed || U.seed()), out = [];
    C.topics().forEach(function (t) {
      const lvPool = C.pool(t.id, level), base = C.pool(t.id, 'basic');
      const a = r.pick(lvPool); if (a) out.push(Object.assign({}, a, a.src === 'gen' ? { seed: r.int(1, 2e9) } : {}));
      const b = r.pick(base.length ? base : lvPool); if (b && JSON.stringify(b) !== JSON.stringify(a)) out.push(Object.assign({}, b, b.src === 'gen' ? { seed: r.int(1, 2e9) } : {}));
    });
    return r.shuffle(out);
  };
  C.saveTest = function (res) { const v = C.state(); v.tests.push(res); if (v.tests.length > 20) v.tests.shift(); RW.Store.touch(); };

  /* ---------- Abdeckung: Ist wirklich jeder Prüfungspunkt im Kurs? ---------- */
  C.coverage = function () {
    const rows = RW.Topics.list.map(function (t) {
      const les = RW.Lessons[t.id], N = RW.Narration[t.id];
      const scenes = N ? C.chapter(t.id, 'fortg') : [];
      const stepsOk = !!N && N.steps.length === les.steps.length && les.steps.every(function (_, i) { return scenes.some(function (s) { return s.key === 'step' + i; }) && scenes.some(function (s) { return s.key === 'q' + i; }); });
      const gens = RW.Gen.forTopic(t.id);
      const exams = RW.Tasks.list.filter(function (x) { return x.exam && x.topic === t.id; });
      const origs = RW.Tasks.list.filter(function (x) { return x.topic === t.id; });
      const examMC = exams.filter(function (x) { return C.convertibleParts(x).length; }).length;
      const pools = { basic: C.pool(t.id, 'basic').length, mittel: C.pool(t.id, 'mittel').length, fortg: C.pool(t.id, 'fortg').length };
      const has = function (k) { return scenes.some(function (s) { return s.kind === k; }); };
      const ok = stepsOk && has('rule') && has('example') && has('mistakes') && has('exercise') && pools.basic > 0 && pools.mittel > 0 && pools.fortg > 0;
      return { id: t.id, ch: t.ch, title: t.title, steps: les.steps.length, stepsOk: stepsOk, formulas: N ? N.formulas.length : 0, mistakes: les.mistakes.length, terms: (les.terms || []).length,
        gens: gens.length, exams: exams.length, examMC: examMC, origs: origs.length, pools: pools, scenes: scenes.length, ok: ok };
    });
    const examsAll = RW.Tasks.list.filter(function (x) { return x.exam; });
    return { rows: rows, ok: rows.every(function (r) { return r.ok; }), examTasks: examsAll.length, examTasksInCourse: examsAll.filter(function (x) { return rows.some(function (r) { return r.id === x.topic; }); }).length,
      gens: Object.keys(RW.Gen.REG).length, gensInCourse: Object.keys(RW.Gen.REG).filter(function (g) { return rows.some(function (r) { return r.id === RW.Gen.REG[g].topic; }); }).length };
  };

  RW.Course = C;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
