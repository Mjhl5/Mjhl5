/* RW GLN Coach – Kapitel 5 als Erklärvideos (Kern).
 * Drehbuch-Parser, Sprechtext (für die aufgenommene Stimme), Tonspur-Zuordnung, Fortschritt und Ergebnisse,
 * Wiederholung schwieriger Videos nach 1, 3 und 7 Tagen, Abschlusstest Kapitel 5, Abdeckungsprüfung.
 *
 * Drehbuch-Format (je Video ein Text):
 *   ## <teil> | <Titel>          neuer Abschnitt (teil: hook, intro, explain, story, example, steps, booking, mistakes, summary)
 *   | cue; cue                    Animationen zu Beginn des Abschnitts
 *   Satz. | cue; cue              ein gesprochener Satz und die Animationen, die dabei starten
 *   ?? q1                         Quizfrage (Definition im Objekt quiz.q1)
 * Im Text:  #4890 = Kontonummer (wird als „achtundvierzig neunzig“ gesprochen) · {Anzeige|gesprochen} = eigene Aussprache. */
(function (RW) {
  'use strict';
  const K = RW.K5 = RW.K5 || {};
  K.videos = []; K.byId = {};
  // Einzige Stimme des Kurses: Thorsten (Thorsten-Voice, CC0) mit der Open-Source-Sprachsynthese Piper – lokal erzeugt, kostenlos, frei nutzbar.
  K.VOICE = { name: 'Herr Hansen (Stimme: Thorsten)', id: 'de_DE-thorsten-high', model: 'piper', by: 'Piper · Thorsten-Voice, CC0', lang: 'de' };
  // optionaler Wechsel zu ElevenLabs (bezahltes Abo nötig): tools/elevenlabs.mjs. Der API-Schlüssel steht nie im Code – nur in ELEVENLABS_API_KEY.
  K.ELEVEN = { name: 'Hans – Calm German Explainer', id: 'yamcvgNdKmgh0Ron7Bsz', model: 'eleven_v4', by: 'ElevenLabs' };
  K.PARTS = [
    ['hook', 'Einstieg'], ['intro', 'Worum geht es?'], ['explain', 'Einfach erklärt'], ['story', 'Die Geschichte'], ['example', 'Beispiel mit echten Zahlen'],
    ['steps', 'Schritt für Schritt'], ['booking', 'Buchungssätze und Konten'], ['mistakes', 'Typische Fehler'], ['summary', 'Die Regeln'], ['exam', 'Prüfungsfrage']];
  const PART_T = {}; K.PARTS.forEach(function (p) { PART_T[p[0]] = p[1]; });
  K.REP_DAYS = [1, 3, 7];
  K.HARD = 0.8; // unter 80 % richtig = schwieriges Thema → Wiederholung

  /* ---------- Sprechtext ---------- */
  const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const ONE = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
  const TEEN = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  const TEN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  function word2(n) {
    if (n < 10) return ONE[n];
    if (n < 20) return TEEN[n - 10];
    const t = Math.floor(n / 10), o = n % 10;
    return o ? (o === 1 ? 'ein' : ONE[o]) + 'und' + TEN[t] : TEN[t];
  }
  /** Kontonummer → so, wie man sie im Unterricht sagt: 4890 → „achtundvierzig neunzig“, 0860 → „null acht sechzig“ */
  K.konto = function (nr) {
    const s = String(nr);
    const pair = function (p) { return p[0] === '0' ? 'null ' + ONE[+p[1]] : word2(+p); };
    if (s.length === 4) return pair(s.slice(0, 2)) + ' ' + pair(s.slice(2));
    if (s.length === 5) return pair(s.slice(0, 2)) + ' ' + s.slice(2).split('').map(function (d) { return ONE[+d]; }).join(' ');
    return s;
  };
  /** Anzeige-Text: Markierungen entfernen */
  K.display = function (t) {
    return String(t).replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/#(\d{4,5})/g, '$1');
  };
  /** Sprechtext für die Aufnahme */
  K.spoken = function (t) {
    let s = String(t).replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
    s = s.replace(/#(\d{4,5})/g, function (m, nr) { return K.konto(nr); });
    // Datum 31.12. / 3.4.2024 → „31. Dezember“ / „3. April 2024“
    // (nicht in Gliederungsnummern wie 5.2.1.; vor einem neuen Satzteil mit Großbuchstaben eine kurze Pause)
    s = s.replace(/(\d{1,2})\.(\d{1,2})\.(\d{4})?(?![\d,])/g, function (m, d, mo, y, off, str) {
      const k = +mo; if (k < 1 || k > 12 || (off > 0 && /[\d.]/.test(str[off - 1]))) return m;
      return (+d) + '. ' + MON[k - 1] + (y ? ' ' + y : '') + (/^\s+[A-ZÄÖÜ]/.test(str.slice(off + m.length)) ? '.' : '');
    });
    s = s.replace(/\((Konto [^)]*)\)/g, ', $1,').replace(/\bGuV\b/g, 'G-u-V');
    s = s.replace(/(\d)\s?%/g, '$1 Prozent').replace(/§§\s?/g, 'Paragrafen ').replace(/§\s?/g, 'Paragraf ').replace(/\s?€/g, ' Euro')
      .replace(/÷/g, ' geteilt durch ').replace(/×/g, ' mal ').replace(/\s=\s/g, ' gleich ').replace(/\s−\s/g, ' minus ').replace(/\s\+\s/g, ' plus ')
      .replace(/→/g, ', also ').replace(/≤/g, 'höchstens ').replace(/≥/g, 'mindestens ').replace(/„|“|"/g, '').replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/,\s*([.?!:])/g, '$1').trim();
    return s;
  };

  /* ---------- Cues ---------- */
  function tokens(s) {
    const out = []; const re = /([a-z]+)="([^"]*)"|"([^"]*)"|(\S+)/gi; let m;
    while ((m = re.exec(s))) out.push(m[1] !== undefined ? m[1] + '=' + m[2] : m[3] !== undefined ? { q: m[3] } : m[4]);
    return out;
  }
  const NUMOPT = /^(x|y|s|w|n|bend|pay)$/;
  K.parseCue = function (str) {
    const tk = tokens(str.trim()); if (!tk.length) return null;
    let name = tk[0], delay = 0;
    if (typeof name === 'string' && name[0] === '~') { delay = 0.5; name = name.slice(1); }
    const cue = { a: name, args: [], o: {}, delay: delay };
    tk.slice(1).forEach(function (t) {
      if (typeof t === 'object') { cue.args.push(t.q); return; }
      const eq = t.indexOf('=');
      if (eq > 0 && /^[a-z]+$/i.test(t.slice(0, eq))) { const k = t.slice(0, eq), v = t.slice(eq + 1).replace(/^"|"$/g, ''); cue.o[k] = NUMOPT.test(k) && /^-?\d+(\.\d+)?$/.test(v) ? +v : v; }
      else cue.args.push(t);
    });
    return cue;
  };
  function cues(s) {
    // Trennzeichen ; außerhalb von Anführungszeichen
    const out = []; let cur = '', q = false;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '"') q = !q; if (c === ';' && !q) { out.push(cur); cur = ''; } else cur += c; }
    out.push(cur);
    return out.map(function (x) { return K.parseCue(x); }).filter(Boolean);
  }

  /* ---------- Drehbuch ---------- */
  function parse(src) {
    const segs = []; let cur = null;
    String(src).split('\n').forEach(function (raw) {
      const line = raw.trim(); if (!line || line.indexOf('//') === 0) return;
      if (line.indexOf('## ') === 0) { const p = line.slice(3).split('|'); const k = p[0].trim(); cur = { k: k, t: (p[1] || PART_T[k] || k).trim(), cues: [], lines: [] }; segs.push(cur); return; }
      if (line.indexOf('?? ') === 0) { const p = line.slice(3).split('|'); cur = { k: 'quiz', qid: p[0].trim(), t: 'Quizfrage', cues: p[1] ? cues(p[1]) : [], lines: [] }; segs.push(cur); cur = null; return; }
      if (!cur) throw new Error('K5: Text vor dem ersten Abschnitt: ' + line);
      if (line.indexOf('| ') === 0) { cur.cues = cur.cues.concat(cues(line.slice(2))); return; }
      const i = line.indexOf(' | ');
      const text = i >= 0 ? line.slice(0, i) : line;
      cur.lines.push({ raw: text, d: K.display(text), s: K.spoken(text), cues: i >= 0 ? cues(line.slice(i + 3)) : [] });
    });
    return segs;
  }
  function prepQuiz(q, v, qid) {
    if (!q) throw new Error('K5 ' + v.id + ': Quiz ' + qid + ' fehlt');
    const mc = {
      id: v.id + ':' + qid, topic: v.topic, vid: v.id, qid: qid,
      q: K.display(q.q), qs: K.spoken(q.say || q.q), opts: q.o.map(K.display), ans: q.a,
      why: K.display(q.why), whys: K.spoken(q.whySay || q.why), calc: (q.calc || []).map(K.display),
      wrong: (q.wrong || []).map(function (w) { return w ? K.display(w) : ''; }), show: q.show ? cues(q.show) : [],
      kind: q.kind || 'q'
    };
    if (q.twin) mc.twin = { id: mc.id + ':t', topic: v.topic, vid: v.id, q: K.display(q.twin.q), opts: q.twin.o.map(K.display), ans: q.twin.a, why: K.display(q.twin.why), calc: (q.twin.calc || []).map(K.display), wrong: (q.twin.wrong || []).map(function (w) { return w ? K.display(w) : ''; }), twin: true };
    return mc;
  }
  /** Video registrieren (aus der Inhaltsdatei) */
  K.add = function (id, nr, title, meta) {
    const v = Object.assign({ id: id, nr: nr, title: title }, meta);
    v.segs = parse(meta.s);
    delete v.s;
    v.quiz = {};
    v.segs.forEach(function (sg, i) {
      sg.i = i;
      if (sg.k === 'quiz') { sg.mc = prepQuiz(meta.q && meta.q[sg.qid], v, sg.qid); v.quiz[sg.qid] = sg.mc; sg.exam = sg.mc.kind === 'exam'; if (sg.exam) sg.t = 'Prüfungsfrage'; }
    });
    v.cq = (meta.cq || []).map(function (q, i) { const mc = prepQuiz(q, v, 'c' + (i + 1)); mc.cq = true; return mc; });
    v.sum = (meta.sum || []).map(K.display);
    if (v.practice) { v.practice.topic = v.practice.topic || v.topic; v.practice.orig = true; }
    K.videos.push(v); K.byId[id] = v;
    return v;
  };

  /** Reihenfolge der Tonspur: Einheiten (Sätze, Quizfrage, Quizlösung), jede mit Schlüssel */
  K.units = function (v) {
    const out = [];
    v.segs.forEach(function (sg, si) {
      if (sg.k === 'quiz') {
        out.push({ key: si + '.q', seg: si, text: sg.mc.qs, d: sg.mc.q, first: true });
        out.push({ key: si + '.s', seg: si, text: sg.mc.whys, d: sg.mc.why, first: true });
      } else sg.lines.forEach(function (ln, li) { out.push({ key: si + '.' + li, seg: si, text: ln.s, d: ln.d, first: li === 0 }); });
    });
    return out;
  };
  /** Text für die Sprachaufnahme (Absätze zwischen Abschnitten werden zu Pausen) */
  /** Sprechtext + Zeichenposition jeder Einheit (für die Zeitmarken der ElevenLabs-API) */
  K.ttsParts = function (units) {
    let out = '';
    const pos = units.map(function (u) {
      if (out) out += u.first ? '\n\n[pause] ' : ' ';
      const a = out.length; out += u.text;
      return { key: u.key, a: a, b: out.length };
    });
    return { text: out, pos: pos };
  };
  K.ttsPrompt = function (v) { return K.ttsParts(K.units(v)).text; };
  /**
   * Zeitmarken je Einheit aus der Zeichen-Ausrichtung der ElevenLabs-API (with-timestamps):
   * alignment = { characters, character_start_times_seconds, character_end_times_seconds } (bezogen auf den gesendeten Text).
   * Ergebnis: [[start, ende], …] mit kleinem Rand (vorne 0,08 s, hinten 0,12 s), ohne Überlappung, höchstens bis dur.
   */
  K.timesFromAlignment = function (parts, al, dur) {
    const st = al.character_start_times_seconds, en = al.character_end_times_seconds, n = st.length;
    const raw = parts.pos.map(function (p) {
      let a = p.a, b = Math.min(p.b, n) - 1;
      while (a < b && /\s/.test(al.characters[a])) a++;
      while (b > a && /\s/.test(al.characters[b])) b--;
      return [st[Math.min(a, n - 1)], en[Math.max(0, b)]];
    });
    const D = dur || (n ? en[n - 1] + 0.3 : 0);
    return raw.map(function (r, i) {
      let s = Math.max(0, r[0] - 0.08), e = r[1] + 0.12;
      if (i + 1 < raw.length) e = Math.min(e, raw[i + 1][0] - 0.06);
      if (i > 0) s = Math.max(s, raw[i - 1][1] + 0.02);
      e = Math.min(Math.max(e, s + 0.1), D);
      return [Math.round(s * 100) / 100, Math.round(e * 100) / 100];
    });
  };
  K.chars = function (v) { return K.ttsPrompt(v).length; };
  /** Kurze, wiederkehrende Sätze (eigene Tonspur „common“) */
  K.COMMON = [
    ['ok', 'Richtig!'], ['ok2', 'Sehr gut, genau so.'], ['bad', 'Leider falsch.'], ['time', 'Die Zeit ist um.'],
    ['twin', 'Hier kommt eine ähnliche Aufgabe. Probier es gleich noch einmal.'], ['quiz', 'Jetzt bist du dran.'],
    ['after', 'Das Video ist geschafft. Jetzt prüfen wir, ob du alles verstanden hast.'], ['practice', 'Und jetzt eine Aufgabe wie in der Prüfung. Nimm dir Zeit.'],
    ['test', 'Willkommen zum Abschlusstest von Kapitel fünf. Jede Frage hat einen Countdown. Viel Erfolg!'], ['testend', 'Der Test ist fertig. Schau dir deine Auswertung in Ruhe an.'],
    ['rep', 'Zeit für eine kurze Wiederholung. So bleibt es im Langzeitgedächtnis.'], ['done', 'Stark! Weiter so.']];
  K.commonUnits = function () { return K.COMMON.map(function (c, i) { return { key: c[0], text: c[1], first: i > 0 }; }); };
  K.commonPrompt = function () { return K.ttsParts(K.commonUnits()).text; };
  /** Stimmprobe für „Stimme und Tempo testen“ */
  K.SAMPLE = 'Hallo, ich bin Herr Hansen, dein Lehrer für Rechnungswesen. Am 31. Dezember grenzen wir die Versicherung ab: neunundzwanzig null null an neunundsechzig null null, 900 Euro. Und merke dir: Nicht realisierte Verluste müssen ausgewiesen werden – das ist das Imparitätsprinzip.';

  /* ---------- Tonspur (Zeitmarken aus tools/k5-audio.mjs) ---------- */
  K.audio = function (vid) { const A = RW.K5Audio; return A && A.files && A.files[vid] ? A.files[vid] : null; };
  K.audioReady = function (vid) { const a = K.audio(vid); return !!(a && a.u && a.u.length === K.units(K.byId[vid]).length); };

  /* ---------- Zustand ---------- */
  K.state = function () {
    const s = RW.Store.state;
    if (!s.k5) s.k5 = {};
    const k = s.k5;
    if (!k.v) k.v = {};
    if (!k.tests) k.tests = [];
    if (!k.wrong) k.wrong = [];
    if (k.points === undefined) k.points = 0;
    return k;
  };
  K.vs = function (vid) {
    const k = K.state();
    if (!k.v[vid]) k.v[vid] = { seen: {}, last: 0, done: false, qn: 0, qok: 0, cqn: 0, cqok: 0, prac: null, rep: null, hist: [] };
    return k.v[vid];
  };
  K.mark = function (vid, segIdx) {
    const s = K.vs(vid), v = K.byId[vid];
    s.seen[segIdx] = 1; s.last = segIdx;
    if (Object.keys(s.seen).length >= v.segs.length) s.done = true;
    RW.Store.touch();
  };
  K.progress = function (vid) { const s = K.state().v[vid]; if (!s) return 0; return Math.min(1, Object.keys(s.seen).length / K.byId[vid].segs.length); };
  K.today = function (d) { return RW.U.dayKey(d ? new Date(d) : new Date()); };
  function addDays(day, n) { return RW.U.dayKey(RW.U.addDays(RW.U.parseDay(day), n)); }
  K.addDays = addDays;

  /** Antwort auswerten. ctx: 'video' (Quiz im Video), 'cq' (Verständnisfrage), 'rep' (Wiederholung), 'test' (Abschlusstest), 'twin' (ähnliche Aufgabe) */
  K.answer = function (mc, chosen, ctx) {
    const k = K.state(), ok = chosen === mc.ans, s = K.vs(mc.vid);
    const pts = ok ? (ctx === 'twin' ? 5 : 10) : 0;
    k.points += pts;
    if (ctx === 'video' || ctx === 'twin' || ctx === 'rep') { s.qn++; if (ok) s.qok++; }
    if (ctx === 'cq') { s.cqn++; if (ok) s.cqok++; }
    if (ctx !== 'twin') {
      if (!ok) { if (!k.wrong.some(function (w) { return w.id === mc.id; })) k.wrong.push({ id: mc.id, vid: mc.vid, ts: Date.now() }); if (k.wrong.length > 300) k.wrong.shift(); }
      else k.wrong = k.wrong.filter(function (w) { return w.id !== mc.id; });
    }
    RW.Store.touch();
    return { ok: ok, pts: pts };
  };
  K.accuracy = function (vid) { const s = K.state().v[vid]; if (!s) return null; const n = s.qn + s.cqn; return n ? (s.qok + s.cqok) / n : null; };

  /** Nach dem Video (Verständnisfragen + Praxisaufgabe) oder nach einer Wiederholung: Ergebnis speichern und Wiederholung planen */
  K.finish = function (vid, res, today) {
    today = today || K.today();
    const s = K.vs(vid);
    const pct = res.n ? res.ok / res.n : 1;
    const hard = pct < K.HARD || res.practiceOk === false;
    s.hist.push({ day: today, n: res.n, ok: res.ok, prac: res.practiceOk === undefined ? null : res.practiceOk, rep: !!res.rep });
    if (s.hist.length > 30) s.hist.shift();
    if (res.practiceOk !== undefined) s.prac = res.practiceOk;
    if (res.rep) {
      // Wiederholung erledigt: gut → nächste Stufe (1 → 3 → 7 Tage), schlecht → wieder ab 1 Tag
      const st = s.rep ? s.rep.step : 0;
      if (!hard && st + 1 >= K.REP_DAYS.length) s.rep = { step: K.REP_DAYS.length, due: null, doneDay: today };
      else if (!hard) s.rep = { step: st + 1, due: addDays(today, K.REP_DAYS[st + 1]) };
      else s.rep = { step: 0, due: addDays(today, K.REP_DAYS[0]) };
    } else if (hard) s.rep = { step: 0, due: addDays(today, K.REP_DAYS[0]) };
    else if (!s.rep) s.rep = null;
    RW.Store.touch();
    return { pct: pct, hard: hard, rep: s.rep };
  };
  /** fällige Wiederholungen (heute oder überfällig) */
  K.due = function (today) {
    today = today || K.today();
    const k = K.state();
    return K.videos.filter(function (v) { const s = k.v[v.id]; return s && s.rep && s.rep.due && s.rep.due <= today; })
      .map(function (v) { return { vid: v.id, due: k.v[v.id].rep.due, step: k.v[v.id].rep.step }; });
  };
  K.upcoming = function () {
    const k = K.state();
    return K.videos.filter(function (v) { const s = k.v[v.id]; return s && s.rep && s.rep.due; }).map(function (v) { return { vid: v.id, due: k.v[v.id].rep.due, step: k.v[v.id].rep.step }; })
      .sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  };
  K.repItems = function (vid) {
    const v = K.byId[vid];
    return Object.keys(v.quiz).map(function (q) { return v.quiz[q]; }).concat(v.cq.slice(0, 2));
  };
  K.continueAt = function () {
    const k = K.state();
    const v = K.videos.find(function (x) { return !(k.v[x.id] && k.v[x.id].done); });
    return (v || K.videos[0]).id;
  };

  /* ---------- Abschlusstest Kapitel 5 ---------- */
  function rnd(seed) { let x = seed >>> 0 || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  K.rng = rnd;
  /** je Video eine Frage (abwechselnd Quiz- und Verständnisfragen), dazu Prüfungsfragen – gemischt */
  K.finalTest = function (seed) {
    const r = rnd(seed || Date.now());
    const items = [];
    K.videos.forEach(function (v) {
      const pool = Object.keys(v.quiz).map(function (q) { return v.quiz[q]; }).concat(v.cq);
      if (!pool.length) return;
      const exam = pool.filter(function (m) { return m.kind === 'exam'; });
      items.push(pool[Math.floor(r() * pool.length)]);
      if (exam.length && r() < 0.35) { const e = exam[0]; if (items.indexOf(e) < 0) items.push(e); }
    });
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = items[i]; items[i] = items[j]; items[j] = t; }
    return items;
  };
  K.saveTest = function (t) { const k = K.state(); k.tests.push(t); if (k.tests.length > 30) k.tests.shift(); RW.Store.touch(); };
  K.find = function (id) {
    const p = String(id).split(':'); const v = K.byId[p[0]]; if (!v) return null;
    if (p[1] && p[1][0] === 'c') return v.cq[+p[1].slice(1) - 1] || null;
    return v.quiz[p[1]] || null;
  };

  /* ---------- Abdeckung ---------- */
  /** Prüfungspunkte von Kapitel 5 (aus der Materialanalyse) → welches Video deckt sie ab? */
  K.coverage = function () {
    const rows = (K.CHECK || []).map(function (c) {
      const vids = K.videos.filter(function (v) { return (v.covers || []).indexOf(c[0]) >= 0; }).map(function (v) { return v.id; });
      return { id: c[0], sub: c[1], text: c[2], vids: vids, ok: vids.length > 0 };
    });
    const vids = K.videos.map(function (v) {
      const kinds = {}; v.segs.forEach(function (s) { kinds[s.k] = (kinds[s.k] || 0) + 1; });
      const parts = K.PARTS.map(function (p) { return p[0] === 'exam' ? v.segs.some(function (s) { return s.exam; }) : !!kinds[p[0]]; });
      const quizAfter = v.segs.filter(function (s) { return s.k === 'quiz' && !s.exam; }).length;
      return { id: v.id, nr: v.nr, title: v.title, parts: parts, allParts: parts.every(Boolean), quizzes: quizAfter, cq: v.cq.length, practice: !!(v.practice || (v.tasks && v.tasks.length)), audio: K.audioReady(v.id), ok: parts.every(Boolean) && quizAfter >= 2 && v.cq.length >= 3 && v.cq.length <= 5 && !!(v.practice || (v.tasks && v.tasks.length)) };
    });
    // Lektionsschritte und Prüfungsaufgaben aus LG 5
    const steps = [];
    RW.Topics.list.filter(function (t) { return t.area === 'lg5'; }).forEach(function (t) {
      RW.Lessons[t.id].steps.forEach(function (st, i) {
        const vv = K.videos.filter(function (v) { return v.topic === t.id && (v.steps || []).indexOf(i) >= 0; }).map(function (v) { return v.id; });
        steps.push({ topic: t.id, i: i, title: String(st.t).replace(/<[^>]+>/g, ''), vids: vv, ok: vv.length > 0 });
      });
    });
    const tasks = RW.Tasks.list.filter(function (t) { return /^lg5/.test(t.topic); }).map(function (t) {
      const vv = K.videos.filter(function (v) { return (v.tasks || []).indexOf(t.id) >= 0; }).map(function (v) { return v.id; });
      return { id: t.id, title: t.title, vids: vv, ok: vv.length > 0 };
    });
    const ok = rows.every(function (r) { return r.ok; }) && vids.every(function (r) { return r.ok; }) && steps.every(function (r) { return r.ok; }) && tasks.every(function (r) { return r.ok; });
    return { ok: ok, rows: rows, vids: vids, steps: steps, tasks: tasks };
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
