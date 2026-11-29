/* RW GLN Coach – Kapitel 5 als Erklärvideos.
 * #k5 Übersicht (Themenliste mit Häkchen) · #k5/<video> Player · #k5/wdh Wiederholung (1/3/7 Tage) · #k5/test Abschlusstest Kapitel 5 · #k5/abdeckung Abdeckung.
 * Ton: eine einzige aufgenommene Stimme – Herr Hansen (Thorsten, Piper/Open Source; RW.K5Audio, eine Datei je Video, Zeitmarken je Satz,
 *   Mundbewegung je 50 ms – erzeugt mit tools/voice.mjs + tools/piper-synth.py; optional ElevenLabs über tools/elevenlabs.mjs).
 * Es gibt KEINE Computer-/Gerätestimme: Fehlt eine Aufnahme, laufen Animation und Untertitel ohne Ton weiter. */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, K = RW.K5, S = RW.Speech, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M12 5V1L7 6l5 5V7a6 6 0 11-6 6H4a8 8 0 108-8z"/></svg>', full: '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/></svg>' };
  const KIND = { hook: '★', intro: 'i', explain: '✎', story: '☺', example: '€', steps: '1·2', booking: 'S|H', mistakes: '✗', summary: '∑', quiz: '?' };
  const GROUPS = { '5.1': 'Aufstellung des Jahresabschlusses', '5.2': 'Vorbereitende Abschlussarbeiten', '5.3': 'Bewertung des Vermögens', '5.4': 'Bewertung der Schulden', '5.5': 'Gliederung der Bilanz und Rücklagen', '5.6': 'Gliederung der GuV' };
  K.GROUPS = GROUPS;
  let P = null;
  function cfg() { return St.state.settings; }
  function stopAll() { if (P) { P.destroy(); P = null; } S.stop(); if (testH) { testH.stop(); testH = null; } }
  V.k5Stop = stopAll;
  function pct(x) { return x === null || x === undefined ? '–' : Math.round(x * 100) + ' %'; }
  function mins(sec) { return Math.max(1, Math.round(sec / 60)); }
  function voiceMode() { return cfg().k5voice === 'mute' ? 'mute' : 'rec'; } // rec = Aufnahme, mute = ohne Ton
  K.duration = function (vid) {
    const a = K.audio(vid); if (a && a.dur) return a.dur + K.byId[vid].segs.filter(function (s) { return s.k === 'quiz'; }).length * 8;
    return K.chars(K.byId[vid]) / 13.5 + 30;
  };

  /* ================= TONSPUR ================= */
  function Track(src) {
    const self = this;
    this.failed = !src || S.fast;
    this.el = null;
    if (!this.failed) {
      const a = new Audio(); a.preload = 'auto'; a.src = src;
      a.addEventListener('error', function () { self.failed = true; });
      this.el = a;
    }
  }
  Track.prototype.usable = function () { return !!this.el && !this.failed && voiceMode() === 'rec'; };
  /** iOS/Safari: Ton beim ersten Tippen freischalten (stumm kurz anspielen) – aber nie eine echte Wiedergabe unterbrechen */
  Track.prototype.unlock = function () {
    const a = this.el, self = this; if (!a || this.unlocked || this.playing) return; this.unlocked = true;
    try { a.muted = true; const p = a.play(); const done = function () { if (!self.playing) a.pause(); a.muted = false; }; if (p && p.then) p.then(done, function () { a.muted = false; }); else done(); } catch (e) { a.muted = false; }
  };
  /** Bereich [start, end] abspielen; onTime(t) läuft mit */
  Track.prototype.play = function (start, end, onTime) {
    const a = this.el, self = this;
    let raf = 0, iv = 0, stopped = false, paused = false, res, rej, started = false;
    const done = new Promise(function (r, j) { res = r; rej = j; });
    // Untertitel/Animation erst auslösen, wenn der Ton wirklich läuft (nicht schon beim Springen an die Stelle)
    const onPlaying = function () { started = true; };
    a.addEventListener('playing', onPlaying);
    const check = function () {
      if (stopped || paused) return;
      const t = a.currentTime;
      if (!started && t > start + 0.03) started = true;
      if (onTime && started) onTime(t);
      if (t >= end - 0.03 || a.ended) { finish(); return; }
    };
    const loop = function () { check(); if (!stopped && !paused) raf = requestAnimationFrame(loop); };
    function finish() { if (stopped) return; stopped = true; self.playing = false; cancelAnimationFrame(raf); clearInterval(iv); a.removeEventListener('playing', onPlaying); a.pause(); res(); }
    let tries = 0;
    function go() {
      a.muted = false; a.playbackRate = +cfg().rate || 1; self.playing = true;
      const p = a.play();
      if (p && p.catch) p.catch(function (err) {
        if (stopped || paused) return;
        // AbortError: eine andere play()/pause()-Anfrage kam dazwischen → noch einmal versuchen
        if (err && err.name === 'AbortError' && tries++ < 3) { setTimeout(function () { if (!stopped && !paused) go(); }, 60); return; }
        stopped = true; self.playing = false; cancelAnimationFrame(raf); clearInterval(iv); rej(err || { name: 'play' });
      });
      raf = requestAnimationFrame(loop); clearInterval(iv); iv = setInterval(check, 120);
    }
    const seekAndGo = function () { try { a.currentTime = start; } catch (e) { /* */ } go(); };
    if (a.readyState >= 1) seekAndGo();
    else { const on = function () { a.removeEventListener('loadedmetadata', on); if (!stopped) seekAndGo(); }; a.addEventListener('loadedmetadata', on); a.load(); }
    return {
      done: done,
      pause: function () { if (stopped || paused) return; paused = true; started = false; self.playing = false; a.pause(); cancelAnimationFrame(raf); clearInterval(iv); },
      resume: function () { if (stopped || !paused) return; paused = false; go(); },
      stop: function () { if (stopped) return; stopped = true; self.playing = false; cancelAnimationFrame(raf); clearInterval(iv); a.pause(); res(); }
    };
  };
  function commonTrack() {
    const C = RW.K5Audio && RW.K5Audio.common;
    if (!C) return null;
    if (!K._common || K._common.src !== C.src) { K._common = new Track(C.src); K._common.src = C.src; }
    return K._common;
  }
  /** kurzer Standardsatz („Richtig!“ …) aus der Aufnahme, sonst nur als Untertitel */
  function sayCommon(key, holder) {
    const C = RW.K5Audio && RW.K5Audio.common, tr = commonTrack();
    const text = (K.COMMON.filter(function (c) { return c[0] === key; })[0] || [0, ''])[1];
    if (tr && tr.usable() && C.u && C.u[key]) {
      const st = holder && holder.stage;
      if (st) st.setTalking(true);
      const h = tr.play(C.u[key][0], C.u[key][1], st ? function (t) { lip(st, C.env, t); } : null); if (holder) holder.h = h;
      return h.done.then(function () { if (st) st.setTalking(false); }, function () { if (st) st.setTalking(false); return quietSay([text], holder); });
    }
    return quietSay([text], holder);
  }
  /** ohne Aufnahme: Untertitel mit Lesezeit, KEINE Sprachausgabe des Geräts */
  function quietSay(lines, holder, onLine) {
    if (!lines.length) return Promise.resolve();
    const h = S.say(lines, { onLine: onLine, silent: true });
    if (holder) holder.h = h;
    return h.done.catch(function () { return new Promise(function () {}); });
  }
  /** Mundöffnung zur Abspielzeit t aus der Hüllkurve (je 50 ms ein Wert 0–9) */
  function lip(stage, env, t) { if (!stage || !env) return; const v = env.charCodeAt(Math.max(0, Math.floor(t * 20))) - 48; stage.setMouth(v >= 0 && v <= 9 ? v / 9 : 0); }
  /** Geste passend zum Satz: Regel → Zeigefinger, Buchung/Konto → zeigen, Frage → offene Hände, Rechnung → präsentieren */
  function gestureFor(text) { return RW.Anim.gestureFor(text); }
  function scriptedTeacher(cues) { return (cues || []).some(function (c) { return (c.args || []).indexOf('teacher') >= 0 && /^(pose|give|walk|move|mood|wave|exit)$/.test(c.a); }); }
  function readTime(mc) { return S.fast ? 20 : Math.min(9000, Math.max(2500, (mc.q.length + mc.opts.join(' ').length) * 38)); }
  /** Antwortoptionen mischen (die richtige steht nicht immer vorn) */
  function shuffled(mc, seed) {
    const r = K.rng(seed || Date.now()), idx = mc.opts.map(function (o, i) { return i; });
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return Object.assign({}, mc, { opts: idx.map(function (i) { return mc.opts[i]; }), wrong: idx.map(function (i) { return mc.wrong[i] || ''; }), ans: idx.indexOf(mc.ans) });
  }

  /* ================= ÜBERSICHT ================= */
  function overview(host) {
    const k = K.state(), vids = K.videos, due = K.due();
    const done = vids.filter(function (v) { return k.v[v.id] && k.v[v.id].done; }).length;
    const produced = vids.filter(function (v) { return K.audioReady(v.id); }).length;
    let n = 0, ok = 0; vids.forEach(function (v) { const s = k.v[v.id]; if (s) { n += s.qn + s.cqn; ok += s.qok + s.cqok; } });
    const last = k.tests[k.tests.length - 1], cont = K.byId[K.continueAt()];
    let html = '<div class="page-head"><div><h1>Kapitel 5 – Jahresabschluss als Erklärvideos</h1><p>Herr Hansen erklärt jeden Unterpunkt von Kapitel 5 mit einer Geschichte, echten Waren und Beträgen, animierten T-Konten und Geldflüssen. Nach jedem Erklärteil kommt eine Quizfrage mit Countdown, nach jedem Video ein Verständnis-Check und eine Aufgabe wie in der Prüfung.</p></div>' +
      '<a class="btn primary" href="#k5/' + cont.id + '">' + (k.v[cont.id] ? 'Weiterschauen' : 'Kurs starten') + ': ' + esc(cont.nr) + '</a></div>' +
      '<div class="kpis"><div class="kpi"><b>' + done + ' / ' + vids.length + '</b><span>Videos geschafft</span></div><div class="kpi"><b>' + pct(n ? ok / n : null) + '</b><span>Trefferquote (' + ok + ' von ' + n + ')</span></div>' +
      '<div class="kpi"><b>' + due.length + '</b><span>Wiederholungen fällig</span></div><div class="kpi"><b>' + (last ? Math.round(last.pct) + ' %' : '–') + '</b><span>letzter Abschlusstest</span></div></div>' +
      '<div class="grid g3 section">' +
      '<a class="card vact" href="#k5/wdh"><b>Wiederholen</b><span>' + (due.length ? due.length + ' Video' + (due.length > 1 ? 's' : '') + ' heute fällig' : 'nichts fällig – schwierige Themen kommen nach 1, 3 und 7 Tagen wieder') + '</span></a>' +
      '<a class="card vact" href="#k5/test"><b>Abschlusstest Kapitel 5</b><span>' + vids.length + '+ Fragen aus allen Videos</span></a>' +
      '<a class="card vact" href="#k5/abdeckung"><b>Abdeckung prüfen</b><span>Jeder Prüfungspunkt von Kapitel 5 im Kurs?</span></a></div>' +
      '<details class="card section"><summary><b>So lernst du mit diesen Videos</b> <span class="small muted">· Lernpsychologie</span></summary><div class="k5-method">' + METHOD.map(function (m) { return '<div><b>' + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span></div>'; }).join('') + '</div></details>' +
      '<details class="card section" id="k5set"><summary><b>Sprecher und Einstellungen</b> <span class="small muted">· ' + esc(voiceLabel()) + '</span></summary><div id="k5set-b" style="margin-top:12px"></div></details>' +
      '<div class="section spread"><h2>Themenliste</h2><span class="small muted">' + produced + ' von ' + vids.length + ' Videos mit Sprecher-Aufnahme · ✓ = von dir angesehen</span></div><div class="topics k5-list">';
    let grp = '';
    vids.forEach(function (v) {
      if (v.g !== grp) { grp = v.g; html += '<div class="stage-h">' + esc(grp + ' ' + GROUPS[grp]) + '</div>'; }
      const s = k.v[v.id], pr = K.progress(v.id), acc = K.accuracy(v.id), rep = s && s.rep;
      html += '<a class="trow" href="#k5/' + v.id + '"><span class="ch">' + esc(v.nr) + '</span><span><span class="tt">' + esc(v.title) + '</span><br><span class="w">ca. ' + mins(K.duration(v.id)) + ' min · ' + esc(RW.Anim.placeLabel(v.place)) + (acc !== null ? ' · Quiz ' + pct(acc) : '') + (rep && rep.due ? ' · Wiederholung ' + esc(U.fmtDate(U.parseDay(rep.due))) : '') + '</span></span>' +
        '<span class="tb">' + D.bar(pr) + '</span><span class="ts">' + (s && s.done ? '<span class="chip green">✓ gesehen</span>' : pr > 0 ? '<span class="chip blue">' + Math.round(pr * 100) + ' %</span>' : '<span class="chip">neu</span>') + '</span></a>';
    });
    host.innerHTML = html + '</div>' + '<p class="small muted section">Grundlagen (Bilanz, Umsatzsteuer, Abschreibung …) erklärt der <a href="#video">Tafel-Videokurs</a>.</p>';
    settings(D.$('#k5set-b', host));
  }
  const METHOD = [
    ['Dual Coding', 'Jeder gesprochene Gedanke hat ein passendes Bild: Geldfluss, Zeitstrahl, T-Konto. Wort und Bild zusammen bleiben besser hängen.'],
    ['Multimedia-Lernen', 'Gesprochen statt lange Texte zu lesen, Animation genau im Moment des Satzes, Hervorhebungen und Pfeile zeigen, wohin du schauen sollst. Keine Musik, keine Deko.'],
    ['Segmentierung', 'Jedes Video hat 10 kurze Teile. Du kannst jederzeit anhalten, zurückspringen oder einen Teil wiederholen.'],
    ['Storytelling', 'Jedes Thema ist eine Geschichte mit wiederkehrenden Figuren (Lena, Max, Frau Schulz, Tom …) an echten Orten.'],
    ['Konkrete Beispiele', 'Echte Waren und Beträge: Holz, Heizöl, Lieferwagen, Druckmaschine, Mieten, Versicherungen.'],
    ['Lösungsbeispiele', 'Erst rechnet Herr Hansen Schritt für Schritt vor, dann löst du selbst eine Aufgabe wie in der Prüfung.'],
    ['Abrufübung', 'Nach jedem Erklärteil eine Quizfrage mit Countdown: Erst selbst erinnern, dann die Lösung hören.'],
    ['Verteiltes Wiederholen', 'Hast du unter 80 % oder die Praxisaufgabe nicht geschafft, kommt das Video nach 1, 3 und 7 Tagen als Kurz-Wiederholung zurück.']];
  function voiceLabel() { return voiceMode() === 'mute' ? 'ohne Ton (Untertitel)' : 'Sprecher: ' + K.VOICE.name.split(' –')[0] + ' (' + K.VOICE.by + ')'; }
  function recordedCount() { return K.videos.filter(function (v) { return K.audioReady(v.id); }).length; }
  const RATES = [[0.85, 'langsam'], [0.95, 'etwas ruhiger'], [1, 'normal'], [1.1, 'etwas schneller'], [1.25, 'schnell']];
  /** Stimmtest: Stimmprobe (oder erste Sätze eines aufgenommenen Videos) im gewählten Tempo abspielen */
  function voiceSample() {
    const A = RW.K5Audio || {};
    if (A.sample && A.sample.src) return { src: A.sample.src, a: 0, b: A.sample.dur, label: 'Stimmprobe' };
    const v = K.videos.filter(function (x) { return K.audioReady(x.id); })[0];
    if (v) { const u = K.audio(v.id).u; let n = 0; while (n + 1 < u.length && u[n + 1][1] - u[0][0] < 22) n++; return { src: K.audio(v.id).src, a: u[0][0], b: u[n][1], label: 'Anfang von Video ' + v.nr }; }
    return null;
  }
  let testH = null, testTr = null;
  function testVoice(btn, note) {
    if (testH) { testH.stop(); testH = null; btn.textContent = 'Stimme und Tempo testen'; return; }
    const smp = voiceSample();
    if (!smp) { note.textContent = 'Noch keine Aufnahme vorhanden – der Stimmtest ist möglich, sobald die Aufnahmen erzeugt sind (tools/voice.mjs).'; return; }
    const tr = testTr = new Track(smp.src);
    if (!tr.el) { note.textContent = smp.label + ' · ' + K.VOICE.name + ' (' + K.VOICE.by + ')'; return; }
    testH = tr.play(smp.a, smp.b); btn.textContent = 'Stopp';
    const r = +cfg().rate || 1;
    note.textContent = smp.label + ' · ' + K.VOICE.name + ' (' + K.VOICE.by + ') · Tempo ' + String(r).replace('.', ',') + '×';
    testH.done.then(function () { testH = null; btn.textContent = 'Stimme und Tempo testen'; }, function (e) { testH = null; btn.textContent = 'Stimme und Tempo testen'; note.textContent = 'Abspielen nicht möglich' + (e && e.name ? ' (' + e.name + ')' : '') + '.'; });
  }
  function settings(box) {
    const st = cfg();
    box.innerHTML = '<div class="grid g2"><div class="field"><label class="f" for="k5-vsel">Stimme</label><select id="k5-vsel">' +
      [['rec', K.VOICE.name], ['mute', 'ohne Ton – nur Untertitel']].map(function (o) { return '<option value="' + o[0] + '"' + (voiceMode() === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' +
      '<p class="small muted" style="margin-top:6px">Einzige Stimme des Kurses: Herr Hansen – eine ruhige, tiefe männliche Stimme in Hochdeutsch (Thorsten, Open-Source-Sprachsynthese Piper, frei nutzbar), in allen Videos und im Tafel-Kurs dieselbe. Eine Computerstimme gibt es nicht. ' + recordedCount() + ' von ' + K.videos.length + ' Videos sind bereits aufgenommen; bei den übrigen laufen Animation und Untertitel ohne Ton.</p>' +
      '<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="k5-test">Stimme und Tempo testen</button></div><p class="small muted" id="k5-test-n" style="margin-top:6px" aria-live="polite"></p></div>' +
      '<div class="field"><label class="f" for="k5-rate">Tempo</label><select id="k5-rate">' + RATES.map(function (r) { return '<option value="' + r[0] + '"' + (+st.rate === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select>' +
      '<label class="f" for="k5-think" style="margin-top:10px">Bedenkzeit bei Quizfragen</label><select id="k5-think">' + [3, 5, 8, 15].map(function (n) { return '<option value="' + n + '"' + ((+st.think || 3) === n ? ' selected' : '') + '>' + n + ' Sekunden' + (n === 3 ? ' (Standard)' : '') + '</option>'; }).join('') + '</select>' +
      '<label class="row small" style="margin-top:10px"><input type="checkbox" id="k5-subs"' + (st.subs !== false ? ' checked' : '') + '> Untertitel anzeigen</label></div></div>';
    D.$('#k5-vsel', box).addEventListener('change', function () { st.k5voice = this.value; St.touch(); });
    D.$('#k5-rate', box).addEventListener('change', function () { st.rate = +this.value; St.touch(); const sp = D.$('#k5-speed'); if (sp) sp.value = String(st.rate); if (testTr && testTr.el) testTr.el.playbackRate = st.rate; });
    D.$('#k5-test', box).addEventListener('click', function () { testVoice(this, D.$('#k5-test-n', box)); });
    D.$('#k5-think', box).addEventListener('change', function () { st.think = +this.value; St.touch(); });
    D.$('#k5-subs', box).addEventListener('change', function () { st.subs = this.checked; St.touch(); const c = D.$('#k5-cap'); if (c) c.hidden = !this.checked; });
  }

  /* ================= PLAYER ================= */
  function Player(host, vid, opt) {
    const self = this;
    opt = opt || {};
    this.v = K.byId[vid]; this.vid = vid; this.host = host; this.opt = opt;
    this.i = 0; this.state = 'idle'; this.token = 0; this.h = null; this.quiz = null; this.timers = []; this.prevPlayed = -2;
    const au = K.audio(vid);
    this.au = K.audioReady(vid) ? au : null;
    this.track = this.au ? new Track(this.au.src) : null;
    this.units = K.units(this.v); this.uIdx = {};
    this.units.forEach(function (u, i) { self.uIdx[u.key] = i; });
    this.layout();
    this.stage = new RW.Anim.Stage(D.$('#k5-stage', host));
    this.onKey = function (e) {
      if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable) return;
      if (self.quiz && self.quiz.key(e.key)) { e.preventDefault(); return; }
      if (self.state === 'after') return;
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); self.toggle(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); self.go(self.i + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); self.go(self.i - 1, true); }
    };
    document.addEventListener('keydown', this.onKey);
    const s = K.vs(vid);
    this.go(opt.start !== undefined ? opt.start : s.last && !s.done && s.last < this.v.segs.length ? s.last : 0, false);
  }
  Player.prototype.layout = function () {
    const v = this.v, self = this;
    this.host.innerHTML = '<div class="k5p"><div class="small muted"><a href="#k5">Kapitel 5</a> · ' + esc(v.g + ' ' + GROUPS[v.g]) + ' · <a href="#lernen/' + v.topic + '">Unterricht &amp; Übungen</a></div>' +
      '<h1 class="vp-h"><span class="k5-nr">' + esc(v.nr) + '</span> ' + esc(v.title) + '</h1>' +
      '<div class="k5-sw" id="k5-sw"><div id="k5-stage"></div><div class="k5-cap" id="k5-cap"' + (cfg().subs !== false ? '' : ' hidden') + '></div><div class="k5-q" id="k5-q" hidden></div>' +
      '<button class="vbig" id="k5-big" aria-label="Abspielen">' + ICON.play + '<span id="k5-big-t">Abspielen</span></button></div>' +
      '<div class="vctl k5-ctl"><button class="vbtn" data-c="prev" aria-label="Vorheriger Teil">' + ICON.prev + '</button><button class="vbtn vplay" data-c="play" aria-label="Abspielen/Pause">' + ICON.play + '</button><button class="vbtn" data-c="next" aria-label="Nächster Teil">' + ICON.next + '</button><button class="vbtn" data-c="replay" aria-label="Teil wiederholen">' + ICON.replay + '</button>' +
      '<div class="vtl" id="k5-tl">' + v.segs.map(function (s, i) { return '<button class="vseg k-' + (s.k === 'quiz' ? 'quiz' : 'board') + '" data-j="' + i + '" title="' + esc(s.t) + '" style="flex:' + self.segWeight(i).toFixed(2) + '"></button>'; }).join('') + '</div>' +
      '<span class="vnum" id="k5-num"></span><select class="vspeed" id="k5-speed" aria-label="Tempo">' + [0.85, 0.95, 1, 1.1, 1.25].map(function (r) { return '<option value="' + r + '"' + ((+cfg().rate || 1) === r ? ' selected' : '') + '>' + String(r).replace('.', ',') + '×</option>'; }).join('') + '</select>' +
      '<button class="vbtn vcc' + (cfg().subs !== false ? ' on' : '') + '" data-c="cc" aria-label="Untertitel">UT</button><button class="vbtn" data-c="full" aria-label="Vollbild">' + ICON.full + '</button></div>' +
      '<div class="small muted k5-voice" id="k5-voice">' + (this.track ? esc(voiceLabel()) : '<b>Aufnahme fehlt noch</b> – Animation und Untertitel laufen ohne Ton') + ' · Leertaste = Pause · ← → = Teil zurück/vor</div>' +
      '<div class="grid g2 section"><div class="card"><h3>Die 10 Teile dieses Videos</h3><ol class="vlist" id="k5-list">' + v.segs.map(function (s, i) { return '<li><button data-j="' + i + '"><span class="vk">' + (KIND[s.k] || '•') + '</span>' + esc(s.t) + '</button></li>'; }).join('') + '<li><button data-after="1"><span class="vk">✓</span>Verständnis-Check, Praxisaufgabe, Zusammenfassung</button></li></ol></div>' +
      '<div class="card"><h3>Dein Stand</h3><div id="k5-stat"></div><details style="margin-top:10px"><summary class="small"><b>Sprecher und Einstellungen</b></summary><div id="k5-set2" style="margin-top:10px"></div></details></div></div>' +
      '<div id="k5-after" class="section"></div></div>';
    const h = this.host;
    D.$('#k5-big', h).addEventListener('click', function () { self.play(); });
    D.$$('[data-c]', h).forEach(function (b) { b.addEventListener('click', function () {
      const c = b.getAttribute('data-c');
      if (c === 'play') self.toggle(); else if (c === 'prev') self.go(self.i - 1, true); else if (c === 'next') self.go(self.i + 1, true);
      else if (c === 'replay') self.go(self.i, true);
      else if (c === 'cc') { cfg().subs = cfg().subs === false; St.touch(); D.$('#k5-cap', h).hidden = cfg().subs === false; b.classList.toggle('on', cfg().subs !== false); }
      else if (c === 'full') { const el = D.$('#k5-sw', h); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); }
    }); });
    D.$$('[data-j]', h).forEach(function (b) { b.addEventListener('click', function () { self.go(+b.getAttribute('data-j'), true); }); });
    D.$('[data-after]', h).addEventListener('click', function () { self.halt(); self.after(); });
    D.$('#k5-speed', h).addEventListener('change', function () { cfg().rate = +this.value; St.touch(); if (self.track && self.track.el) self.track.el.playbackRate = +this.value; });
    settings(D.$('#k5-set2', h));
    this.stat();
  };
  Player.prototype.segWeight = function (i) {
    const sg = this.v.segs[i];
    if (this.au) { const ks = sg.k === 'quiz' ? [i + '.q', i + '.s'] : sg.lines.map(function (l, k) { return i + '.' + k; }); const self = this; let d = 0; ks.forEach(function (k) { const u = self.au.u[self.uIdx[k]]; if (u) d += u[1] - u[0]; }); return Math.max(2, d + (sg.k === 'quiz' ? 6 : 0)); }
    return sg.k === 'quiz' ? 14 : Math.max(4, sg.lines.reduce(function (n, l) { return n + l.s.length; }, 0) / 13.5);
  };
  Player.prototype.stat = function () {
    const el = D.$('#k5-stat', this.host); if (!el) return;
    const s = K.vs(this.vid), acc = K.accuracy(this.vid);
    el.innerHTML = '<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><b>' + Math.round(K.progress(this.vid) * 100) + ' %</b><span>gesehen</span></div><div class="kpi"><b>' + pct(acc) + '</b><span>richtig (' + (s.qok + s.cqok) + '/' + (s.qn + s.cqn) + ')</span></div><div class="kpi"><b>' + (s.prac === true ? '✓' : s.prac === false ? '✗' : '–') + '</b><span>Praxisaufgabe</span></div></div>' +
      (s.rep && s.rep.due ? '<p class="small" style="margin-top:8px">Nächste Wiederholung: <b>' + esc(U.fmtDate(U.parseDay(s.rep.due))) + '</b> (Stufe ' + (s.rep.step + 1) + ' von 3: nach 1, 3, 7 Tagen)</p>' : '');
  };
  Player.prototype.ui = function () {
    const h = this.host, st = this.state;
    const pb = D.$('.vplay', h); if (pb) pb.innerHTML = st === 'playing' || st === 'quiz' ? ICON.pause : ICON.play;
    const big = D.$('#k5-big', h);
    if (big) { big.hidden = st === 'playing' || st === 'quiz' || st === 'after'; big.classList.toggle('corner', st === 'paused' || (this.i > 0 && st !== 'ended')); D.$('#k5-big-t', h).textContent = st === 'paused' ? 'Weiter' : st === 'ended' ? 'Nochmal' : this.i > 0 ? 'Weiter ab hier' : 'Abspielen'; }
    const seen = K.vs(this.vid).seen, self = this;
    D.$$('.vseg', h).forEach(function (b, j) { b.classList.toggle('cur', j === self.i); b.classList.toggle('seen', !!seen[j]); });
    D.$$('#k5-list [data-j]', h).forEach(function (b, j) { b.classList.toggle('cur', j === self.i); b.classList.toggle('seen', !!seen[j]); });
    const num = D.$('#k5-num', h); if (num) num.textContent = (this.i + 1) + ' / ' + this.v.segs.length;
  };
  Player.prototype.caption = function (t) { const c = D.$('#k5-cap', this.host); if (c) { c.textContent = t || ''; c.classList.toggle('empty', !t); } };
  Player.prototype.halt = function () {
    this.token++;
    if (this.h) { try { this.h.stop(true); } catch (e) { /* */ } this.h = null; }
    if (this.quiz) { this.quiz.destroy(); this.quiz = null; }
    this.timers.forEach(clearTimeout); this.timers = [];
    S.stop();
    this.stage.setTalking(false); this.stage.setPaused(false);
    const q = D.$('#k5-q', this.host); if (q) { q.hidden = true; q.innerHTML = ''; }
    D.$('#k5-sw', this.host).classList.remove('dim');
  };
  Player.prototype.destroy = function () { this.halt(); this.stage.destroy(); document.removeEventListener('keydown', this.onKey); if (this.track && this.track.el) { this.track.el.pause(); this.track.el.src = ''; } };
  /** Szene so aufbauen, wie sie am Anfang von Teil i aussieht (ohne Animation) */
  Player.prototype.rebuild = function (i) {
    const segs = this.v.segs, st = this.stage;
    const hasPlace = function (sg) { return sg.cues.some(function (c) { return c.a === 'place'; }) || (sg.lines[0] && sg.lines[0].cues.some(function (c) { return c.a === 'place'; })); };
    let j = i; while (j > 0 && !hasPlace(segs[j])) j--;
    st.instant(true); st.reset();
    for (let s = j; s < i; s++) {
      const sg = segs[s];
      sg.cues.forEach(function (c) { st.run(c); });
      sg.lines.forEach(function (l) { l.cues.forEach(function (c) { st.run(c); }); });
      if (sg.k === 'quiz') sg.mc.show.forEach(function (c) { st.run(c); });
    }
    st.clearBubbles();
    st.instant(false);
  };
  Player.prototype.go = function (i, autoplay) {
    if (i < 0) i = 0;
    if (i >= this.v.segs.length) { this.halt(); this.after(); return; }
    this.halt();
    D.$('#k5-after', this.host).innerHTML = '';
    this.i = i;
    this.rebuild(i);
    this.prevPlayed = i - 1;
    this.caption('');
    if (autoplay) this.playSeg(i);
    else { this.state = 'idle'; this.stage.boardText(this.v.segs[i].t); this.ui(); }
  };
  Player.prototype.play = function () {
    S.unlock(); if (this.track) this.track.unlock(); const ct = commonTrack(); if (ct) ct.unlock();
    if (this.state === 'paused') return this.resume();
    if (this.state === 'ended') return this.go(0, true);
    this.playSeg(this.i);
  };
  Player.prototype.toggle = function () { if (this.state === 'playing' || this.state === 'quiz') this.pause(); else this.play(); };
  Player.prototype.pause = function () {
    if (this.state !== 'playing' && this.state !== 'quiz') return;
    this.pausedFrom = this.state; this.state = 'paused';
    if (this.h && this.h.pause) this.h.pause();
    if (this.quiz) this.quiz.pause();
    this.stage.setPaused(true); this.stage.setTalking(false);
    this.ui();
  };
  Player.prototype.resume = function () {
    if (this.state !== 'paused') return;
    this.state = this.pausedFrom || 'playing';
    if (this.h && this.h.resume) this.h.resume();
    if (this.quiz) this.quiz.resume();
    this.stage.setPaused(false); if (this.state === 'playing') this.stage.setTalking(true);
    this.ui();
  };
  Player.prototype.playSeg = function (i) {
    const self = this, sg = this.v.segs[i], tok = ++this.token;
    if (this.prevPlayed !== i - 1 && this.prevPlayed !== i) this.rebuild(i);
    this.i = i; this.prevPlayed = i; this.state = sg.k === 'quiz' ? 'quiz' : 'playing';
    K.mark(this.vid, i); this.ui(); this.stat();
    this.stage.clearBubbles();
    sg.cues.forEach(function (c) { self.stage.run(c); });
    this.stage.boardText(sg.t);
    if (sg.k === 'quiz') return this.runQuiz(sg, tok);
    this.narrate(sg, tok).then(function () {
      if (tok !== self.token) return;
      self.stage.setTalking(false);
      self.timers.push(setTimeout(function () { if (tok === self.token) self.next(); }, S.fast ? 5 : 450));
    });
  };
  Player.prototype.fire = function (sg, k, range) {
    const self = this, line = sg.lines[k];
    if (k > 0) this.stage.clearBubbles();
    this.caption(line.d);
    if (this.track && this.track.usable() && !scriptedTeacher(line.cues)) this.stage.gesture(gestureFor(line.d));
    line.cues.forEach(function (c) {
      if (!c.delay) self.stage.run(c);
      else if (!range) { const tok = self.token; self.timers.push(setTimeout(function () { if (tok === self.token) self.stage.run(c); }, S.fast ? 1 : Math.max(600, line.s.split(' ').length * 380 * c.delay))); }
    });
  };
  Player.prototype.narrate = function (sg, tok) {
    const self = this, lines = sg.lines;
    if (!lines.length) return Promise.resolve();
    if (this.track && this.track.usable()) {
      this.stage.setTalking(true);
      const u = this.au.u, i0 = this.uIdx[sg.i + '.0'], env = this.au.env;
      let k = -1; const pend = [];
      const h = this.track.play(u[i0][0], u[i0 + lines.length - 1][1], function (t) {
        if (tok !== self.token) return;
        lip(self.stage, env, t);
        while (k + 1 < lines.length && t >= u[i0 + k + 1][0] - 0.06) {
          k++; const r = u[i0 + k];
          self.fire(sg, k, r);
          lines[k].cues.forEach(function (c) { if (c.delay) pend.push({ at: r[0] + (r[1] - r[0]) * c.delay, c: c }); });
        }
        for (let p = pend.length - 1; p >= 0; p--) if (t >= pend[p].at) { self.stage.run(pend[p].c); pend.splice(p, 1); }
      });
      this.h = h;
      return h.done.then(function () { pend.forEach(function (p) { self.stage.run(p.c); }); self.stage.setMouth(null); self.stage.gesture('idle'); }, function (err) {
        if (tok !== self.token) return new Promise(function () {});
        if (err && err.name === 'NotAllowedError') { self.state = 'idle'; self.stage.setTalking(false); self.ui(); return new Promise(function () {}); }
        self.track.failed = true; self.voiceNote(err);
        return self.narrateQuiet(sg, tok, Math.max(0, k));
      });
    }
    return this.narrateQuiet(sg, tok, 0);
  };
  Player.prototype.voiceNote = function (err) { const el = D.$('#k5-voice', this.host); if (el) el.textContent = 'Die Aufnahme konnte nicht abgespielt werden' + (err && err.name ? ' (' + err.name + ')' : '') + ' – weiter mit Untertiteln ohne Ton.'; };
  Player.prototype.narrateQuiet = function (sg, tok, from) {
    const self = this, lines = sg.lines.slice(from);
    return quietSay(lines.map(function (l) { return l.d; }), this, function (k) { if (tok === self.token) self.fire(sg, from + k); });
  };
  /** Satz/Abschnitt aus der Aufnahme (Quizfrage, Lösung) */
  Player.prototype.sayUnit = function (key, text) {
    const self = this, idx = this.uIdx[key];
    this.caption(text);
    if (this.track && this.track.usable() && idx !== undefined) {
      const r = this.au.u[idx], env = this.au.env; this.stage.setTalking(true);
      this.stage.gesture(gestureFor(text));
      const h = this.track.play(r[0], r[1], function (t) { lip(self.stage, env, t); }); this.h = h;
      return h.done.then(function () { self.stage.setTalking(false); }, function () { self.stage.setTalking(false); return quietSay([text], self); });
    }
    return quietSay([text], this);
  };
  Player.prototype.runQuiz = function (sg, tok) {
    const self = this, box = D.$('#k5-q', this.host);
    box.hidden = false; D.$('#k5-sw', this.host).classList.add('dim');
    const ask = function (mc, twin) {
      const m = shuffled(mc, Date.now() + Math.floor(Math.random() * 1e6));
      self.quiz = V.videoQuiz(box, m, {
        mode: 'learn', retry: twin, badge: (twin ? 'Ähnliche Aufgabe' : sg.exam ? 'Prüfungsfrage' : 'Quizfrage') + ' · ' + self.v.nr,
        record: function (q, ch) { return K.answer(q, ch, twin ? 'twin' : 'video'); },
        say: function (lines) { return quietSay(lines, self); },
        sayQuestion: function () {
          if (twin) { self.caption(m.q); return new Promise(function (r) { self.timers.push(setTimeout(r, readTime(m))); }); }
          return self.sayUnit(sg.i + '.q', m.q);
        },
        sayReveal: function (res, chosen) {
          const key = res.ok ? 'ok' : chosen === null ? 'time' : 'bad';
          return sayCommon(key, self).then(function () {
            if (tok !== self.token) return new Promise(function () {});
            if (twin) { self.caption(m.why); return new Promise(function (r) { self.timers.push(setTimeout(r, S.fast ? 10 : 2500)); }); }
            sg.mc.show.forEach(function (c) { self.stage.run(c); });
            return self.sayUnit(sg.i + '.s', m.why);
          });
        },
        onDone: function (r) {
          self.quiz = null;
          if (tok !== self.token) return;
          if (!r.ok && !twin && sg.mc.twin) {
            sayCommon('twin', self).then(function () { if (tok === self.token) ask(sg.mc.twin, true); });
            return;
          }
          self.stat();
          const fb = box.querySelector('.vq-fb');
          if (fb && !S.fast) {
            const b = document.createElement('button'); b.className = 'btn primary small'; b.textContent = 'Weiter im Video'; b.style.marginTop = '10px';
            b.addEventListener('click', function () { done(); }); fb.appendChild(b);
            self.timers.push(setTimeout(done, r.ok ? 1800 : 6500));
          } else done();
          function done() { if (tok !== self.token || self.doneTok === tok) return; self.doneTok = tok; box.hidden = true; box.innerHTML = ''; D.$('#k5-sw', self.host).classList.remove('dim'); self.caption(''); self.next(); }
        }
      });
    };
    ask(sg.mc, false);
  };
  Player.prototype.next = function () {
    if (this.i + 1 < this.v.segs.length) this.playSeg(this.i + 1);
    else { this.state = 'ended'; this.ui(); this.after(); }
  };

  /* ---------- nach dem Video: Verständnis-Check, Praxisaufgabe, Zusammenfassung ---------- */
  Player.prototype.after = function () {
    const self = this, v = this.v, box = D.$('#k5-after', this.host), tok = ++this.token;
    this.state = 'after'; this.ui();
    const res = { n: 0, ok: 0, practiceOk: undefined };
    box.innerHTML = '<div class="card k5-after"><div class="spread"><h2>Verständnis-Check</h2><span class="chip blue" id="k5-cqn"></span></div><p class="small muted">' + v.cq.length + ' Fragen zu „' + esc(v.title) + '“. Lies in Ruhe – dann läuft der Countdown.</p><div class="k5-dark" id="k5-cq"></div><div id="k5-prac"></div><div id="k5-sum"></div></div>';
    box.scrollIntoView({ behavior: S.fast ? 'auto' : 'smooth', block: 'start' });
    const cqBox = D.$('#k5-cq', box);
    let j = 0;
    sayCommon('after', this).then(function () { if (tok === self.token) ask(); });
    function ask() {
      if (tok !== self.token) return;
      if (j >= v.cq.length) return practice();
      D.$('#k5-cqn', box).textContent = 'Frage ' + (j + 1) + ' von ' + v.cq.length;
      const m = shuffled(v.cq[j], Date.now() + j);
      self.quiz = V.videoQuiz(cqBox, m, {
        mode: 'learn', badge: 'Verständnis-Check · ' + v.nr,
        record: function (q, ch) { const r = K.answer(q, ch, 'cq'); res.n++; if (r.ok) res.ok++; return r; },
        say: function (lines) { return quietSay(lines, self); },
        sayQuestion: function () { return new Promise(function (r) { self.timers.push(setTimeout(r, readTime(m))); }); },
        sayReveal: function (r, chosen) { return sayCommon(r.ok ? 'ok' : chosen === null ? 'time' : 'bad', self).then(function () { return new Promise(function (rs) { self.timers.push(setTimeout(rs, S.fast ? 10 : r.ok ? 1500 : 4500)); }); }); },
        onDone: function () { self.quiz = null; j++; ask(); }
      });
    }
    function practice() {
      self.stat();
      const host = D.$('#k5-prac', box);
      const task = v.practice ? JSON.parse(JSON.stringify(v.practice)) : v.tasks && v.tasks.length && RW.Tasks.byId[v.tasks[0]] ? JSON.parse(JSON.stringify(RW.Tasks.byId[v.tasks[0]])) : null;
      if (!task) return summary();
      host.innerHTML = '<div class="section"><h2>Praxisaufgabe</h2><p class="small muted">' + esc(task.source || 'Aufgabe wie in der Prüfung') + '</p><div id="k5-task"></div><div id="k5-task-fb"></div></div>';
      sayCommon('practice', self);
      RW.TaskView.mount(D.$('#k5-task', host), task, {
        onDone: function (r) {
          const ok = r.score >= 0.999 && !r.revealed;
          res.practiceOk = ok;
          St.record({ itemId: 'k5:' + v.id, topic: v.topic, level: task.level || 2, score: r.score, hints: r.hints, revealed: r.revealed, title: task.title, results: r.results });
          K.state().points += ok ? 20 : Math.round(10 * r.score); St.touch();
          D.$('#k5-task-fb', host).innerHTML = '<div class="notice ' + (ok ? 'green' : 'blue') + '" style="margin-top:10px">' + (ok ? '✓ Alles richtig – genau so in der Prüfung!' : 'Schau dir die Lösung mit Erklärung an. Das Thema kommt in deinen Wiederholungen wieder.') + '</div><div class="row" style="margin-top:10px"><button class="btn primary" id="k5-tosum">Zur Zusammenfassung</button></div>';
          D.$('#k5-tosum', host).addEventListener('click', summary);
          if (S.fast) summary();
        }
      });
      if (v.tasks && v.tasks.length > 1) {
        const more = document.createElement('p'); more.className = 'small'; more.innerHTML = 'Weitere Prüfungsaufgaben zum Thema: ' + v.tasks.slice(1).filter(function (t) { return RW.Tasks.byId[t]; }).map(function (t) { return '<a href="#aufgaben">' + esc(RW.Tasks.byId[t].title) + '</a>'; }).join(' · ');
        host.querySelector('.section').appendChild(more);
      }
    }
    function summary() {
      if (self.sumDone === tok) return; self.sumDone = tok;
      const r = K.finish(v.id, res);
      self.stat();
      const nx = K.videos[K.videos.indexOf(v) + 1];
      D.$('#k5-sum', box).innerHTML = '<div class="section card k5-sumc"><h2>Zusammenfassung: Das musst du können</h2><ul class="k5-rules">' + v.sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '<div class="notice ' + (r.hard ? 'amber' : 'green') + '" style="margin-top:12px">' + (res.n ? 'Verständnis-Check: <b>' + res.ok + ' von ' + res.n + '</b> richtig' : '') + (res.practiceOk !== undefined ? ' · Praxisaufgabe: <b>' + (res.practiceOk ? 'gelöst' : 'noch nicht sicher') + '</b>' : '') + '. ' +
        (r.hard ? 'Dieses Thema ist noch schwierig für dich – es kommt am <b>' + esc(U.fmtDate(U.parseDay(r.rep.due))) + '</b> als Kurz-Wiederholung wieder (danach nach 3 und 7 Tagen).' : 'Stark – dieses Thema sitzt.') + '</div>' +
        '<div class="row section"><button class="btn" id="k5-again">Video nochmal</button>' + (nx ? '<a class="btn primary" href="#k5/' + nx.id + '">Nächstes Video: ' + esc(nx.nr + ' ' + nx.title) + '</a>' : '<a class="btn primary" href="#k5/test">Zum Abschlusstest Kapitel 5</a>') + '<a class="btn ghost" href="#k5">Themenliste</a></div></div>';
      D.$('#k5-again', box).addEventListener('click', function () { self.go(0, true); window.scrollTo(0, 0); });
      if (!r.hard) sayCommon('done', self);
    }
  };

  /* ================= WIEDERHOLUNG ================= */
  function repeat(host) {
    const due = K.due(), up = K.upcoming().filter(function (x) { return due.every(function (d) { return d.vid !== x.vid; }); });
    if (!due.length) {
      host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#k5">Kapitel 5</a></div><h1>Wiederholung</h1><p>Heute ist nichts fällig. Videos, bei denen du unter 80 % hattest oder die Praxisaufgabe nicht geschafft hast, kommen nach 1, 3 und 7 Tagen automatisch wieder.</p></div></div>' +
        (up.length ? '<div class="card"><h3>Geplant</h3><div class="scroll"><table class="t"><tbody>' + up.map(function (x) { const v = K.byId[x.vid]; return '<tr><td>' + esc(v.nr + ' ' + v.title) + '</td><td class="n">' + esc(U.fmtDate(U.parseDay(x.due))) + '</td><td class="n">Stufe ' + (x.step + 1) + '/3</td></tr>'; }).join('') + '</tbody></table></div></div>' : '') +
        '<div class="row section"><a class="btn primary" href="#k5">Zur Themenliste</a></div>';
      return;
    }
    const v = K.byId[due[0].vid];
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#k5">Kapitel 5</a> · Wiederholung ' + (due[0].step + 1) + ' von 3</div><h1>' + esc(v.nr + ' ' + v.title) + '</h1><p>Erst hörst du die Regeln noch einmal, dann beantwortest du die Fragen aus dem Video. ' + due.length + ' Wiederholung' + (due.length > 1 ? 'en' : '') + ' heute.</p></div></div><div id="k5-rep"></div>';
    const sumIdx = v.segs.map(function (s) { return s.k; }).indexOf('summary');
    const box = D.$('#k5-rep', host);
    stopAll();
    P = new Player(box, v.id, { start: sumIdx });
    const p = P;
    // nur den Regel-Teil abspielen, danach die Fragen
    p.next = function () {
      p.halt(); p.state = 'after'; p.ui();
      const qs = K.repItems(v.id); const res = { n: 0, ok: 0, rep: true };
      const after = D.$('#k5-after', box);
      after.innerHTML = '<div class="card"><h2>Fragen aus dem Video</h2><div class="k5-dark" id="k5-rq"></div></div>';
      sayCommon('rep', p);
      let j = 0;
      const ask = function () {
        if (j >= qs.length) {
          const r = K.finish(v.id, res);
          after.innerHTML += '<div class="notice ' + (r.hard ? 'amber' : 'green') + ' section">' + res.ok + ' von ' + res.n + ' richtig. ' + (r.rep && r.rep.due ? 'Nächste Wiederholung: <b>' + esc(U.fmtDate(U.parseDay(r.rep.due))) + '</b>.' : 'Alle drei Wiederholungen geschafft – das sitzt!') + '</div><div class="row section"><a class="btn primary" href="#k5/wdh" id="k5-repnext">' + (K.due().length ? 'Nächste Wiederholung' : 'Fertig') + '</a><a class="btn" href="#k5/' + v.id + '">Ganzes Video ansehen</a></div>';
          return;
        }
        const m = shuffled(qs[j], Date.now() + j);
        p.quiz = V.videoQuiz(D.$('#k5-rq', after), m, {
          mode: 'learn', badge: 'Wiederholung · ' + v.nr,
          record: function (q, ch) { const r = K.answer(q, ch, 'rep'); res.n++; if (r.ok) res.ok++; return r; },
          say: function (lines) { return quietSay(lines, p); },
          sayQuestion: function () { return new Promise(function (r) { p.timers.push(setTimeout(r, readTime(m))); }); },
          sayReveal: function (r, chosen) { return sayCommon(r.ok ? 'ok' : chosen === null ? 'time' : 'bad', p).then(function () { return new Promise(function (rs) { p.timers.push(setTimeout(rs, S.fast ? 10 : r.ok ? 1200 : 4000)); }); }); },
          onDone: function () { p.quiz = null; j++; ask(); }
        });
      };
      ask();
    };
  }

  /* ================= ABSCHLUSSTEST ================= */
  function finalTest(host) {
    const k = K.state();
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#k5">Kapitel 5</a></div><h1>Abschlusstest Kapitel 5</h1><p>Je eine Frage zu jedem Unterpunkt von 5.1 bis 5.6, dazu Prüfungsfragen – gemischt, mit Countdown, ohne zweite Chance. Am Ende: Punkte, Note nach deinem Notenschlüssel, Ergebnis je Unterkapitel und alle Fehler mit Erklärung und Rechenweg.</p></div></div>' +
      '<div class="k5-dark"><div id="k5-tq"><div class="vq"><div class="vq-q">Bereit? Lies jede Frage in Ruhe – der Countdown startet danach.</div><div class="row" style="margin-top:14px"><button class="btn primary" id="k5-tgo">Test starten</button></div></div></div></div>' +
      '<div class="spread section"><div class="bar" style="flex:1;max-width:420px"><i id="k5-tbar" style="width:0%"></i></div><span class="small muted" id="k5-tn"></span></div><div id="k5-tout"></div>' +
      (k.tests.length ? '<div class="card section"><h3>Bisherige Tests</h3><table class="t"><tbody>' + k.tests.slice().reverse().map(function (t) { return '<tr><td>' + esc(U.fmtDate(new Date(t.ts))) + '</td><td class="n">' + t.ok + '/' + t.n + '</td><td class="n"><b>' + Math.round(t.pct) + ' %</b></td><td class="n">Note ' + esc(t.grade || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '');
    const holder = { h: null, timers: [] };
    stopAll(); P = { destroy: function () { holder.dead = true; if (holder.q) holder.q.destroy(); holder.timers.forEach(clearTimeout); S.stop(); } };
    D.$('#k5-tgo', host).addEventListener('click', function () {
      S.unlock(); const ct = commonTrack(); if (ct) ct.unlock();
      const items = K.finalTest(Date.now()), res = [];
      const box = D.$('#k5-tq', host);
      let i = 0;
      const keyH = function (e) { if (holder.dead) { document.removeEventListener('keydown', keyH); return; } if (holder.q && holder.q.key(e.key)) e.preventDefault(); };
      document.addEventListener('keydown', keyH);
      sayCommon('test', holder).then(next);
      function next() {
        if (holder.dead) return;
        if (i >= items.length) return finish();
        D.$('#k5-tn', host).textContent = 'Frage ' + (i + 1) + ' von ' + items.length; D.$('#k5-tbar', host).style.width = (i / items.length * 100) + '%';
        const mc = items[i], m = shuffled(mc, Date.now() + i), v = K.byId[mc.vid];
        holder.q = V.videoQuiz(box, m, {
          mode: 'test', badge: v.nr + ' ' + v.title,
          record: function (q, ch) { const r = K.answer(q, ch, 'test'); res.push({ mc: m, ok: r.ok, chosen: ch }); return r; },
          say: function (lines) { return quietSay(lines, holder); },
          sayQuestion: function () { return new Promise(function (r) { holder.timers.push(setTimeout(r, readTime(m))); }); },
          sayReveal: function (r, chosen) { return sayCommon(r.ok ? 'ok' : chosen === null ? 'time' : 'bad', holder).then(function () { return new Promise(function (rs) { holder.timers.push(setTimeout(rs, S.fast ? 5 : 700)); }); }); },
          onDone: function () { holder.q = null; i++; next(); }
        });
      }
      function finish() {
        document.removeEventListener('keydown', keyH);
        const ok = res.filter(function (r) { return r.ok; }).length, pc = res.length ? ok / res.length * 100 : 0;
        const grade = RW.Exam.grade(pc, St.state.settings.gradeKey);
        const per = {}; res.forEach(function (r) { const g = K.byId[r.mc.vid].g; per[g] = per[g] || { n: 0, ok: 0 }; per[g].n++; if (r.ok) per[g].ok++; });
        K.saveTest({ ts: Date.now(), n: res.length, ok: ok, pct: pc, grade: grade, per: per, wrong: res.filter(function (r) { return !r.ok; }).map(function (r) { return r.mc.id; }) });
        // falsche Antworten: Videos zur Wiederholung einplanen
        const wrongV = {}; res.forEach(function (r) { if (!r.ok) wrongV[r.mc.vid] = 1; });
        Object.keys(wrongV).forEach(function (vid) { const s = K.vs(vid); if (!s.rep || !s.rep.due) { s.rep = { step: 0, due: K.addDays(K.today(), 1) }; } }); St.touch();
        D.$('#k5-tbar', host).style.width = '100%';
        box.innerHTML = '<div class="vq"><div class="vq-q">Ergebnis: ' + ok + ' von ' + res.length + ' richtig (' + Math.round(pc) + ' %) – das entspricht etwa Note ' + esc(grade) + '.</div></div>';
        D.$('#k5-tout', host).innerHTML = '<div class="grid g2 section"><div class="card"><h3>Nach Unterkapiteln</h3><table class="t"><tbody>' + Object.keys(per).sort().map(function (g) { return '<tr><td>' + esc(g + ' ' + GROUPS[g]) + '</td><td class="n"><span class="chip ' + (per[g].ok === per[g].n ? 'green' : per[g].ok ? 'amber' : 'red') + '">' + per[g].ok + '/' + per[g].n + '</span></td></tr>'; }).join('') + '</tbody></table></div>' +
          '<div class="card"><h3>Deine Fehler mit Erklärung</h3>' + (res.filter(function (r) { return !r.ok; }).map(function (r) { const v = K.byId[r.mc.vid]; return '<div class="vrev"><b>' + esc(r.mc.q) + '</b><div class="small">Richtig: ' + esc(r.mc.opts[r.mc.ans]) + (r.chosen >= 0 && r.mc.wrong[r.chosen] ? '<br>Dein Fehler: ' + esc(r.mc.wrong[r.chosen]) : '') + '<br><span class="muted">' + esc(r.mc.why) + '</span>' + (r.mc.calc && r.mc.calc.length ? '<br><span class="muted">Rechenweg: ' + esc(r.mc.calc.join(' · ')) + '</span>' : '') + '<br><a href="#k5/' + v.id + '">Video ' + esc(v.nr) + ' ansehen</a></div></div>'; }).join('') || '<p class="muted">Keine Fehler – hervorragend!</p>') + '</div></div>' +
          '<div class="row section"><a class="btn primary" href="#k5/wdh">Wiederholungen</a><a class="btn" href="#k5">Themenliste</a><button class="btn ghost" id="k5-tagain">Neuer Test</button></div>';
        D.$('#k5-tagain', host).addEventListener('click', function () { finalTest(host); });
        sayCommon('testend', holder);
      }
    });
  }

  /* ================= ABDECKUNG ================= */
  function coverage(host) {
    const cv = K.coverage();
    const chip = function (ok) { return ok ? '<span class="chip green">✓</span>' : '<span class="chip red">fehlt</span>'; };
    const vl = function (ids) { return ids.map(function (id) { return '<a href="#k5/' + id + '">' + esc(K.byId[id].nr) + '</a>'; }).join(', '); };
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#k5">Kapitel 5</a></div><h1>Abdeckung Kapitel 5</h1><p>Automatische Kontrolle gegen deine Unterlagen: jeder Prüfungspunkt aus der Materialanalyse, jeder Unterrichtsschritt und jede Aufgabe aus Lerngebiet 5 – in welchem Video kommt es vor? Hat jedes Video alle 10 Teile, Quizfragen, Verständnis-Check und Praxisaufgabe?</p></div></div>' +
      '<div class="notice ' + (cv.ok ? 'green' : 'red') + '"><b>' + (cv.ok ? '✓ Alles abgedeckt.' : 'Lücken gefunden.') + '</b> ' + cv.rows.filter(function (r) { return r.ok; }).length + ' von ' + cv.rows.length + ' Prüfungspunkten · ' + cv.steps.filter(function (r) { return r.ok; }).length + ' von ' + cv.steps.length + ' Unterrichtsschritten · ' + cv.tasks.filter(function (r) { return r.ok; }).length + ' von ' + cv.tasks.length + ' Aufgaben · ' + cv.vids.filter(function (r) { return r.ok; }).length + ' von ' + cv.vids.length + ' Videos vollständig · ' + cv.vids.filter(function (r) { return r.audio; }).length + ' mit Sprecheraufnahme.</div>' +
      '<div class="card section"><h3>Videos: 10 Teile, Quiz, Check, Praxis</h3><div class="scroll"><table class="t"><thead><tr><th>Video</th>' + K.PARTS.map(function (p, i) { return '<th class="n" title="' + esc(p[1]) + '">' + (i + 1) + '</th>'; }).join('') + '<th class="n">Quiz</th><th class="n">Check</th><th class="n">Praxis</th><th class="n">Ton</th><th></th></tr></thead><tbody>' +
      cv.vids.map(function (r) { return '<tr><td><a href="#k5/' + r.id + '">' + esc(r.nr + ' ' + r.title) + '</a></td>' + r.parts.map(function (p) { return '<td class="n">' + (p ? '✓' : '–') + '</td>'; }).join('') + '<td class="n">' + r.quizzes + '</td><td class="n">' + r.cq + '</td><td class="n">' + (r.practice ? '✓' : '–') + '</td><td class="n">' + (r.audio ? '✓' : '–') + '</td><td>' + chip(r.ok) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="small muted">Teile: ' + K.PARTS.map(function (p, i) { return (i + 1) + ' ' + p[1]; }).join(' · ') + '</p></div>' +
      '<div class="card section"><h3>Prüfungspunkte aus deinen Unterlagen</h3><div class="scroll"><table class="t"><tbody>' + cv.rows.map(function (r) { return '<tr><td>' + esc(r.sub) + '</td><td>' + esc(r.text) + '</td><td class="n">' + vl(r.vids) + '</td><td>' + chip(r.ok) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="grid g2 section"><div class="card"><h3>Unterrichtsschritte Lerngebiet 5</h3><div class="scroll"><table class="t"><tbody>' + cv.steps.map(function (r) { return '<tr><td>' + esc(RW.Topics.byId[r.topic].ch + ' · ' + r.title) + '</td><td class="n">' + vl(r.vids) + '</td><td>' + chip(r.ok) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card"><h3>Aufgaben aus Unterricht und Prüfungen</h3><div class="scroll"><table class="t"><tbody>' + cv.tasks.map(function (r) { return '<tr><td>' + esc(r.title) + '</td><td class="n">' + vl(r.vids) + '</td><td>' + chip(r.ok) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>';
  }

  /* ================= ROUTE ================= */
  V.k5 = function (host, sub) {
    stopAll();
    if (!sub) return overview(host);
    if (sub === 'wdh') return repeat(host);
    if (sub === 'test') return finalTest(host);
    if (sub === 'abdeckung') return coverage(host);
    if (!K.byId[sub]) { host.innerHTML = '<div class="empty">Video nicht gefunden. <a href="#k5">Zur Themenliste</a></div>'; return; }
    P = new Player(host, sub);
  };
  V.k5Player = function () { return P; }; // für Tests
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
