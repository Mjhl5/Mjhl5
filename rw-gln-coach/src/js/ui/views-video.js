/* RW GLN Coach – Videokurs: Übersicht (#video), Player (#video/<thema>), Abschlusstest (#video/abschluss),
 * Fehler wiederholen (#video/fehler), Abdeckung (#video/abdeckung). Der Lehrer spricht (Speech), die Tafel baut sich synchron auf,
 * nach jedem Unterthema kommt eine Quizfrage mit 3-Sekunden-Countdown, danach Erklärung und bei Fehlern eine ähnliche Frage. */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, C = RW.Course, S = RW.Speech, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  const LETTER = ['A', 'B', 'C', 'D'];
  const SVG = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M12 5V1L7 6l5 5V7a6 6 0 11-6 6H4a8 8 0 108-8z"/></svg>', mic: '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.9V22h2v-3.1A7 7 0 0019 12z"/></svg>' };
  let P = null; // aktiver Player

  function strip(h) { return C.strip(h); }
  function cfg() { return C.state().settings; }
  function pct(x) { return x === null || x === undefined ? '–' : Math.round(x * 100) + ' %'; }
  function stopAll() { if (P) { P.destroy(); P = null; } S.stop(); }
  V.videoStop = stopAll;

  /* ================= ÜBERSICHT ================= */
  function overview(host) {
    const v = C.state(), ts = C.topics();
    const done = ts.filter(function (t) { return v.ch[t.id] && v.ch[t.id].done; }).length;
    const cont = C.continueAt(), CT = RW.Topics.byId[cont];
    const weak = C.weak().slice(0, 4);
    const lastTest = v.tests[v.tests.length - 1];
    let html = '<div class="page-head"><div><h1>Videokurs Rechnungswesen</h1><p>Dein Lehrer erklärt jedes Thema an der Tafel – mit Beispielen, typischen Fehlern, Übungen und Quizfragen mit 3-Sekunden-Countdown. Alles aus deinen Unterlagen und den Abschlussprüfungen.</p></div>' +
      '<a class="btn primary" href="#video/' + cont + '">' + (v.ch[cont] && Object.keys(v.ch[cont].seen).length ? 'Weiterschauen' : 'Kurs starten') + ': ' + esc(CT.short) + '</a></div>' +
      '<div class="kpis"><div class="kpi"><b>' + v.points + '</b><span>Punkte</span></div><div class="kpi"><b>' + pct(C.accuracy()) + '</b><span>Trefferquote (' + v.ok + ' von ' + v.n + ')</span></div>' +
      '<div class="kpi"><b>' + done + ' / ' + ts.length + '</b><span>Kapitel geschafft</span></div><div class="kpi"><b>' + (lastTest ? Math.round(lastTest.pct) + ' %' : '–') + '</b><span>letzter Abschlusstest</span></div></div>' +
      '<div class="card section"><div class="spread"><h3>Schwierigkeit</h3><span class="small muted">gilt für Beispiele, Kapitel-Quiz, Übungsaufgabe und Abschlusstest</span></div><div class="vlevels">' +
      C.LEVELS.map(function (l) { return '<button class="vlv' + (v.level === l.k ? ' on' : '') + '" data-lv="' + l.k + '"><b>' + l.t + '</b><span>' + esc(l.d) + '</span><small>' + l.pts + ' Punkte je richtige Antwort</small></button>'; }).join('') + '</div></div>' +
      '<div class="grid g3 section">' +
      '<a class="card vact" href="#video/fehler"><b>Falsche Antworten wiederholen</b><span>' + v.wrong.length + ' offen</span></a>' +
      '<a class="card vact" href="#video/abschluss"><b>Abschlusstest</b><span>über alle ' + ts.length + ' Themen</span></a>' +
      '<a class="card vact" href="#video/abdeckung"><b>Abdeckung prüfen</b><span>Ist jeder Prüfungspunkt drin?</span></a></div>' +
      (weak.length ? '<div class="card section"><h3>Deine Schwächen</h3><p class="small muted">Themen mit weniger als 75 % richtigen Antworten.</p><div class="stack">' + weak.map(function (w) { const T = RW.Topics.byId[w.id]; return '<div class="spread"><span>' + esc(T.title) + ' <span class="chip red">' + pct(w.acc) + '</span></span><a class="btn small" href="#video/' + w.id + '">Kapitel wiederholen</a></div>'; }).join('') + '</div></div>' : '') +
      '<details class="card section" id="vset"><summary><b>Stimme und Einstellungen</b> <span class="small muted">· aktiv: <span id="vset-voice">' + esc(S.label()) + '</span></span></summary><div id="vset-body" style="margin-top:12px"></div></details>' +
      '<div class="section"><h2>Kapitel</h2></div><div class="topics">';
    let stage = '';
    ts.forEach(function (t) {
      if (t.stage !== stage) { stage = t.stage; html += '<div class="stage-h">' + esc(RW.Topics.STAGES[stage]) + '</div>'; }
      const c = v.ch[t.id], pr = C.progress(t.id), mins = Math.max(4, Math.round(C.duration(C.chapter(t.id, v.level)) / 60));
      html += '<a class="trow" href="#video/' + t.id + '"><span class="ch">' + esc(t.ch) + '</span><span><span class="tt">' + esc(t.title) + '</span><br><span class="w">ca. ' + mins + ' min · ' + RW.Lessons[t.id].steps.length + ' Unterthemen' + (c && c.n ? ' · Quiz ' + pct(c.ok / c.n) : '') + '</span></span><span class="tb">' + D.bar(pr) + '</span><span class="ts">' + (c && c.done ? '<span class="chip green">✓ gesehen</span>' : pr > 0 ? '<span class="chip blue">' + Math.round(pr * 100) + ' %</span>' : '<span class="chip">neu</span>') + '</span></a>';
    });
    host.innerHTML = html + '</div>';
    D.$$('[data-lv]', host).forEach(function (b) { b.addEventListener('click', function () { C.state().level = b.getAttribute('data-lv'); St.touch(); overview(host); }); });
    settingsPanel(D.$('#vset-body', host), function () { const el = D.$('#vset-voice', host); if (el) el.textContent = S.label(); });
  }

  function settingsPanel(box, onChange) {
    function paint() {
      const st = cfg(), list = S.list();
      box.innerHTML = '<div class="grid g2"><div class="field"><label class="f" for="vs-voice">Stimme</label><select id="vs-voice">' + list.map(function (o) { return '<option value="' + esc(o.id) + '"' + (st.voice === o.id ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') + '</select>' +
        '<div class="row" style="margin-top:8px"><button class="btn small" id="vs-test">Probe hören</button><span class="small muted">Aktiv: ' + esc(S.label()) + '</span></div></div>' +
        '<div class="field"><label class="f" for="vs-rate">Sprechtempo</label><select id="vs-rate">' + [[0.8, 'langsam'], [0.9, 'ruhig'], [1, 'normal'], [1.1, 'etwas schneller'], [1.25, 'schnell']].map(function (r) { return '<option value="' + r[0] + '"' + (+st.rate === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="f" for="vs-think">Bedenkzeit bei Quizfragen</label><select id="vs-think">' + [3, 5, 8, 15].map(function (n) { return '<option value="' + n + '"' + (+st.think === n ? ' selected' : '') + '>' + n + ' Sekunden' + (n === 3 ? ' (Standard)' : '') + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><span class="f">Optionen</span><label class="row small"><input type="checkbox" id="vs-subs"' + (st.subs ? ' checked' : '') + '> Untertitel anzeigen</label><label class="row small"><input type="checkbox" id="vs-sound"' + (st.sound !== false ? ' checked' : '') + '> Töne beim Countdown</label><label class="row small"><input type="checkbox" id="vs-auto"' + (st.autoplay !== false ? ' checked' : '') + '> Automatisch zur nächsten Szene</label></div></div>' +
        '<p class="small muted" style="margin-top:8px">Herr Hansen spricht mit der Stimme Thorsten (Open-Source-Sprachsynthese Piper, frei nutzbar) – derselben Stimme wie in den Kapitel-5-Videos. Alle Erklärungen, Beispiele, Theorie- und Quizfragen sind aufgenommen. Rechenaufgaben mit Zufallszahlen stehen auf dem Bildschirm; Herr Hansen kündigt sie an und gibt die Rückmeldung. Eine Computerstimme gibt es nicht.' + (S.canListen() ? ' Sprachantworten: Tippe bei einer Quizfrage auf das Mikrofon (oder Taste M) und sag z. B. „B“.' : '') + '</p>';
      const set = function (k, val) { cfg()[k] = val; St.touch(); if (onChange) onChange(); };
      D.$('#vs-voice', box).addEventListener('change', function () { set('voice', this.value); paint(); });
      D.$('#vs-rate', box).addEventListener('change', function () { set('rate', +this.value); });
      D.$('#vs-think', box).addEventListener('change', function () { set('think', +this.value); });
      D.$('#vs-subs', box).addEventListener('change', function () { set('subs', this.checked); const cap = D.$('#vcap'); if (cap) cap.hidden = !this.checked; });
      D.$('#vs-sound', box).addEventListener('change', function () { set('sound', this.checked); });
      D.$('#vs-auto', box).addEventListener('change', function () { set('autoplay', this.checked); });
      D.$('#vs-test', box).addEventListener('click', function () { S.unlock(); S.say([C.PHRASES[C.PHRASES.length - 1]]).done.catch(function () {}); });
    }
    paint();
    S.onChange(function () { if (document.body.contains(box)) paint(); });
  }

  /* ================= QUIZ (eine Frage) ================= */
  /**
   * Zeigt eine Frage, liest sie vor, startet den Countdown (Bedenkzeit, Standard 3 s), wertet aus und erklärt.
   * opt: {mode:'learn'|'test', retry, level, onDone({ok, chosen, mc}), say(lines) → Promise}
   */
  function quiz(box, mc, opt) {
    const think = Math.max(1, +cfg().think || 3);
    let chosen = null, left = think, timer = null, paused = false, finished = false, phase = 'read', stopListen = null;
    box.innerHTML = '<div class="vq"><div class="vq-head"><span class="chip ' + (opt.retry ? 'amber' : 'blue') + '">' + (opt.retry ? 'Noch einmal – ähnliche Frage' : opt.mode === 'test' ? 'Abschlusstest' : 'Quizfrage') + '</span>' + (opt.badge ? '<span class="small muted">' + esc(opt.badge) + '</span>' : '') + '</div>' +
      '<div class="vq-q">' + esc(mc.q) + '</div><div class="vq-opts">' + mc.opts.map(function (o, i) { return '<button class="vq-o" data-o="' + i + '" disabled><span class="vq-l">' + LETTER[i] + '</span><span class="vq-t">' + o + '</span></button>'; }).join('') + '</div>' +
      '<div class="vq-bottom"><div class="vq-cd" aria-live="assertive"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" id="vq-ring"/></svg><b id="vq-num"></b></div>' +
      '<div class="vq-hint small" id="vq-hint">Hör zu – gleich hast du ' + think + ' Sekunden.</div>' + (S.canListen() ? '<button class="btn small vq-mic" id="vq-mic" title="Sprachantwort (Taste M)" disabled>' + SVG.mic + '<span>Antwort sagen</span></button>' : '') + '</div>' +
      '<div class="vq-fb" id="vq-fb" hidden></div></div>';
    const btns = D.$$('.vq-o', box), ring = D.$('#vq-ring', box), num = D.$('#vq-num', box), hint = D.$('#vq-hint', box), fb = D.$('#vq-fb', box), mic = D.$('#vq-mic', box);
    const api = { pause: function () { paused = true; clearInterval(timer); }, resume: function () { if (!paused) return; paused = false; if (phase === 'count') tick(true); }, destroy: function () { finished = true; clearInterval(timer); if (stopListen) stopListen(); },
      key: function (k) { if (phase !== 'count') return false; const i = '1234'.indexOf(k) >= 0 ? +k - 1 : 'abcd'.indexOf(k.toLowerCase()); if (i >= 0 && i < mc.opts.length) { choose(i); return true; } if (k.toLowerCase() === 'm' && mic) { mic.click(); return true; } return false; } };
    btns.forEach(function (b) { b.addEventListener('click', function () { choose(+b.getAttribute('data-o')); }); });
    if (mic) mic.addEventListener('click', function () {
      if (phase !== 'count' || stopListen) return;
      mic.classList.add('on'); hint.textContent = 'Ich höre zu …';
      stopListen = S.listen(function (text) { const i = matchSpoken(text, mc); hint.textContent = '„' + text + '“'; if (i >= 0) choose(i); });
    });
    function render() { num.textContent = phase === 'count' ? Math.ceil(left) : ''; ring.style.strokeDashoffset = String(119.4 * (1 - Math.max(0, left) / think)); }
    function tick(resume) {
      phase = 'count';
      if (!resume) { btns.forEach(function (b) { b.disabled = false; }); if (mic) mic.disabled = false; hint.textContent = 'Antworte jetzt: tippen, Taste 1–' + mc.opts.length + (mic ? ' oder Mikrofon' : '') + '.'; S.beep('tick'); }
      box.querySelector('.vq').classList.add('counting');
      render();
      const step = S.fast ? 10 : 100;
      timer = setInterval(function () {
        if (paused || finished) return;
        const before = Math.ceil(left);
        left -= step / 1000 * (S.fast ? 30 : 1);
        if (Math.ceil(left) < before && left > 0) S.beep('tick');
        render();
        if (left <= 0) { clearInterval(timer); reveal(); }
      }, step);
    }
    function choose(i) { if (phase !== 'count' || chosen !== null) return; chosen = i; btns[i].classList.add('picked'); clearInterval(timer); reveal(); }
    function reveal() {
      if (finished || phase === 'reveal') return;
      phase = 'reveal'; box.querySelector('.vq').classList.remove('counting'); num.textContent = '';
      if (stopListen) { stopListen(); stopListen = null; } if (mic) { mic.disabled = true; mic.classList.remove('on'); }
      btns.forEach(function (b, i) { b.disabled = true; if (i === mc.ans) b.classList.add('right'); else if (i === chosen) b.classList.add('wrong'); });
      const res = opt.record ? opt.record(mc, chosen === null ? -1 : chosen) : C.answer(mc, chosen === null ? -1 : chosen, { retry: opt.retry, level: opt.level });
      S.beep(res.ok ? 'ok' : 'bad');
      const right = LETTER[mc.ans] + ': ' + strip(mc.opts[mc.ans]);
      const wrongWhy = chosen !== null && chosen !== mc.ans ? (mc.wrong[chosen] || '') : '';
      fb.hidden = false;
      fb.className = 'vq-fb ' + (res.ok ? 'ok' : 'bad');
      fb.innerHTML = '<b>' + (res.ok ? '✓ Richtig! +' + res.pts + ' Punkte' : chosen === null ? '⏱ Zeit abgelaufen.' : '✗ Leider falsch.') + '</b> ' + (res.ok ? '' : 'Richtig ist ' + esc(right) + '. ') +
        (wrongWhy ? '<br><span class="vq-err">Dein Fehler: ' + esc(wrongWhy) + '</span>' : '') + '<br><span class="vq-why">' + esc(mc.why) + '</span>' +
        (mc.calc && mc.calc.length ? '<div class="vq-calc"><b>Rechenweg</b>' + mc.calc.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>' : '');
      const rightL = ['Richtig ist Antwort ' + LETTER[mc.ans] + '.', strip(mc.opts[mc.ans])];
      const lines = res.ok ? ['Richtig!', mc.why] : [chosen === null ? 'Die Zeit ist abgelaufen.' : 'Leider falsch.'].concat(rightL).concat(wrongWhy ? [wrongWhy] : []).concat([mc.why]);
      const short = opt.mode === 'test' ? (res.ok ? ['Richtig.'] : ['Falsch.'].concat(rightL)) : lines;
      (opt.sayReveal ? opt.sayReveal(res, chosen, wrongWhy) : opt.say(short)).then(function () { if (!finished) { finished = true; opt.onDone({ ok: res.ok, chosen: chosen, mc: mc }); } });
    }
    // Frage vorlesen, dann Countdown
    (opt.sayQuestion ? opt.sayQuestion(mc) : opt.say(S.has(mc.q) ? [mc.q] : ['Lies die Frage in Ruhe. Gleich läuft der Countdown.', mc.q])).then(function () { if (!finished && phase === 'read') tick(false); });
    return api;
  }
  /** gesprochene Antwort einer Option zuordnen (A/B/C, eins/zwei/drei, Kontonummer, Stichwort) */
  function matchSpoken(text, mc) {
    const t = ' ' + U.norm(text) + ' ';
    const L = [[' a ', ' ah ', ' antwort a ', ' 1 ', ' eins ', ' erste '], [' b ', ' be ', ' bee ', ' antwort b ', ' 2 ', ' zwei ', ' zweite '], [' c ', ' ce ', ' zeh ', ' antwort c ', ' 3 ', ' drei ', ' dritte '], [' d ', ' de ', ' 4 ', ' vier ', ' vierte ']];
    for (let i = 0; i < mc.opts.length; i++) if (L[i].some(function (w) { return t.indexOf(w) >= 0; })) return i;
    let best = -1, bestScore = 0, second = 0;
    mc.opts.forEach(function (o, i) {
      const words = U.norm(strip(o)).split(' ').filter(function (w) { return w.length >= 3 || /^\d{4}$/.test(w); });
      const sc = words.filter(function (w) { return t.indexOf(' ' + w + ' ') >= 0 || (w.length > 4 && t.indexOf(w) >= 0); }).length / Math.max(1, words.length);
      if (sc > bestScore) { second = bestScore; bestScore = sc; best = i; } else if (sc > second) second = sc;
    });
    return bestScore >= 0.5 && bestScore > second ? best : -1;
  }

  /* ================= PLAYER ================= */
  function Player(host, topic) {
    const v = C.state();
    const self = this;
    this.topic = topic; this.level = v.level; this.host = host;
    this.scenes = C.chapter(topic, this.level);
    this.i = 0; this.state = 'idle'; this.token = 0; this.speech = null; this.quiz = null; this.timer = null;
    const c = C.chState(topic);
    this.i = c.last && !c.done && c.last < this.scenes.length ? c.last : 0;
    this.layout();
    this.onKey = function (e) {
      if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable) return;
      if (self.quiz && self.quiz.key(e.key)) { e.preventDefault(); return; }
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); self.toggle(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); self.go(self.i + 1, self.state === 'playing'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); self.go(self.i - 1, self.state === 'playing'); }
    };
    document.addEventListener('keydown', this.onKey);
    this.go(this.i, false);
  }
  Player.prototype.layout = function () {
    const T = RW.Topics.byId[this.topic], lv = C.LV[this.level], self = this;
    this.host.innerHTML = '<div class="vp"><div class="small muted"><a href="#video">Videokurs</a> · Kapitel ' + esc(T.ch) + ' · <span class="chip blue">' + lv.t + '</span> · <a href="#lernen/' + this.topic + '">Unterricht &amp; Übungen</a></div>' +
      '<h1 class="vp-h">' + esc(T.title) + '</h1>' +
      '<div class="vstage" id="vstage"><div class="vscene" id="vscene"></div><div class="vcap" id="vcap"' + (cfg().subs ? '' : ' hidden') + '></div><button class="vbig" id="vbig" aria-label="Abspielen">' + SVG.play + '<span id="vbig-t">Abspielen</span></button></div>' +
      (RW.Anim ? '<div class="vteach"><div class="vpres" id="vpres" aria-hidden="true"><div class="vpres-c">' + RW.Anim.presenter() + '</div></div><div class="vteach-t"><b>Herr Hansen</b><span id="vteach-s">dein Lehrer für Rechnungswesen</span></div></div>' : '') +
      '<div class="vctl"><button class="vbtn" data-c="prev" aria-label="Vorherige Szene">' + SVG.prev + '</button><button class="vbtn vplay" data-c="play" aria-label="Abspielen/Pause">' + SVG.play + '</button><button class="vbtn" data-c="next" aria-label="Nächste Szene">' + SVG.next + '</button><button class="vbtn" data-c="replay" aria-label="Szene wiederholen">' + SVG.replay + '</button>' +
      '<div class="vtl" id="vtl">' + this.scenes.map(function (s, i) { return '<button class="vseg k-' + s.kind + '" data-j="' + i + '" title="' + esc(s.title) + '"></button>'; }).join('') + '</div>' +
      '<span class="vnum" id="vnum"></span><select class="vspeed" id="vspeed" aria-label="Tempo">' + [0.8, 0.9, 1, 1.1, 1.25].map(function (r) { return '<option value="' + r + '"' + (+cfg().rate === r ? ' selected' : '') + '>' + String(r).replace('.', ',') + '×</option>'; }).join('') + '</select>' +
      '<button class="vbtn vcc' + (cfg().subs ? ' on' : '') + '" data-c="cc" aria-label="Untertitel">UT</button></div>' +
      '<div class="vvoice small muted" id="vvoice">Sprecher: ' + esc(S.label()) + ' · Leertaste = Pause, ← → = Szene zurück/vor</div>' +
      '<div class="grid g2 section"><div class="card"><h3>Kapitelstruktur</h3><ol class="vlist" id="vlist">' + this.scenes.map(function (s, i) { return '<li><button data-j="' + i + '"><span class="vk">' + kindLabel(s.kind) + '</span>' + esc(s.title) + '</button></li>'; }).join('') + '</ol></div>' +
      '<div class="card"><h3>Dein Stand in diesem Kapitel</h3><div id="vstat"></div><details style="margin-top:10px"><summary class="small"><b>Stimme und Einstellungen</b></summary><div id="vset2" style="margin-top:10px"></div></details></div></div></div>';
    const h = this.host;
    D.$('#vbig', h).addEventListener('click', function () { self.play(); });
    D.$$('[data-c]', h).forEach(function (b) { b.addEventListener('click', function () {
      const c = b.getAttribute('data-c');
      if (c === 'play') self.toggle(); else if (c === 'prev') self.go(self.i - 1, self.state === 'playing' || self.state === 'waiting'); else if (c === 'next') self.go(self.i + 1, self.state === 'playing' || self.state === 'waiting');
      else if (c === 'replay') self.go(self.i, true); else if (c === 'cc') { cfg().subs = !cfg().subs; St.touch(); D.$('#vcap', h).hidden = !cfg().subs; b.classList.toggle('on', cfg().subs); }
    }); });
    D.$$('[data-j]', h).forEach(function (b) { b.addEventListener('click', function () { self.go(+b.getAttribute('data-j'), true); }); });
    D.$('#vspeed', h).addEventListener('change', function () { cfg().rate = +this.value; St.touch(); });
    settingsPanel(D.$('#vset2', h), function () { const el = D.$('#vvoice', h); if (el) el.firstChild.textContent = 'Sprecher: ' + S.label() + ' · Leertaste = Pause, ← → = Szene zurück/vor'; });
    this.stat();
  };
  function kindLabel(k) { return { title: '▶', card: 'i', board: '✎', quiz: '?', rule: '∑', terms: 'Aa', example: '1·2', mistakes: '✗', recall: '💭', exercise: '✍', end: '★' }[k] || '•'; }
  Player.prototype.stat = function () {
    const c = C.chState(this.topic), el = D.$('#vstat', this.host); if (!el) return;
    el.innerHTML = '<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><b>' + c.pts + '</b><span>Punkte</span></div><div class="kpi"><b>' + (c.n ? Math.round(c.ok / c.n * 100) + ' %' : '–') + '</b><span>Treffer (' + c.ok + '/' + c.n + ')</span></div><div class="kpi"><b>' + Math.round(C.progress(this.topic) * 100) + ' %</b><span>gesehen</span></div></div>';
  };
  Player.prototype.ui = function () {
    const h = this.host, self = this;
    const playBtn = D.$('.vplay', h); if (playBtn) playBtn.innerHTML = this.state === 'playing' || this.state === 'waiting' ? SVG.pause : SVG.play;
    const big = D.$('#vbig', h); if (big) { big.hidden = this.state === 'playing' || this.state === 'waiting'; big.classList.toggle('corner', this.state === 'paused' || (this.i > 0 && this.state !== 'ended')); D.$('#vbig-t', h).textContent = this.state === 'paused' ? 'Weiter' : this.state === 'ended' ? 'Nochmal' : this.i > 0 && this.state === 'idle' ? 'Weiter ab hier' : 'Abspielen'; }
    D.$$('.vseg', h).forEach(function (b, j) { b.classList.toggle('cur', j === self.i); b.classList.toggle('seen', !!C.chState(self.topic).seen[self.scenes[j].key]); });
    D.$$('#vlist button', h).forEach(function (b, j) { b.classList.toggle('cur', j === self.i); b.classList.toggle('seen', !!C.chState(self.topic).seen[self.scenes[j].key]); });
    const num = D.$('#vnum', h); if (num) num.textContent = 'Szene ' + (this.i + 1) + ' / ' + this.scenes.length;
  };
  Player.prototype.caption = function (t) { const cap = D.$('#vcap', this.host); if (cap) { cap.textContent = t || ''; cap.classList.toggle('empty', !t); } };
  Player.prototype.clear = function () {
    this.token++;
    if (this.speech) { this.speech.stop(true); this.speech = null; }
    if (this.quiz) { this.quiz.destroy(); this.quiz = null; }
    clearTimeout(this.timer);
  };
  Player.prototype.destroy = function () { this.clear(); document.removeEventListener('keydown', this.onKey); };
  Player.prototype.say = function (lines, onLine) {
    const self = this, tok = this.token;
    if (this.speech) this.speech.stop(true);
    const pres = D.$('#vpres', this.host);
    const h = S.say(lines, {
      onLine: function (k) { if (tok !== self.token) return; self.caption(lines[k]); if (pres && RW.Anim) RW.Anim.gesturePresenter(pres, S.has(lines[k]) ? RW.Anim.gestureFor(lines[k]) : 'idle'); if (onLine) onLine(k); },
      onMouth: function (v) { if (pres && RW.Anim) RW.Anim.mouth(pres, v); const st = D.$('#vteach-s', self.host); if (st) st.textContent = v === null ? 'dein Lehrer für Rechnungswesen' : 'erklärt …'; }
    });
    this.speech = h;
    return h.done.then(function () { if (self.speech === h) self.speech = null; if (tok === self.token) self.caption(''); }, function (err) {
      if (err && err.code === 'no_gesture' && tok === self.token) { self.state = 'paused'; self.resumeFn = function () { self.go(self.i, true); }; self.ui(); }
      return new Promise(function () {}); // gestoppt: Kette endet hier
    });
  };
  Player.prototype.toggle = function () { if (this.state === 'waiting') return; if (this.state === 'playing') this.pause(); else this.play(); };
  Player.prototype.play = function () {
    S.unlock();
    if (this.state === 'waiting') return;
    if (this.state === 'paused') {
      this.state = 'playing';
      if (this.resumeFn) { const f = this.resumeFn; this.resumeFn = null; f(); }
      else { if (this.speech) this.speech.resume(); if (this.quiz) this.quiz.resume(); }
      this.ui(); return;
    }
    if (this.state === 'ended') { this.go(0, true); return; }
    this.run();
  };
  Player.prototype.pause = function () {
    if (this.state !== 'playing' && this.state !== 'waiting') return;
    this.state = 'paused';
    if (this.speech) this.speech.pause();
    if (this.quiz) this.quiz.pause();
    clearTimeout(this.timer);
    if (!this.speech && !this.quiz) { const self = this; this.resumeFn = function () { self.complete(); }; }
    this.ui();
  };
  Player.prototype.go = function (i, autoplay) {
    if (i < 0 || i >= this.scenes.length) return;
    this.clear();
    this.i = i; this.state = 'idle'; this.resumeFn = null;
    this.render();
    this.ui();
    if (autoplay) this.run();
  };
  /** Szene zeichnen (noch ohne Ton) */
  Player.prototype.render = function () {
    const sc = this.scenes[this.i], box = D.$('#vscene', this.host), T = RW.Topics.byId[this.topic];
    this.caption('');
    box.className = 'vscene k-' + sc.kind;
    let h = '';
    if (sc.kind === 'title') h = '<div class="vt"><div class="vt-ch">' + esc(sc.sub) + '</div><h2 class="vf">' + esc(sc.title) + '</h2><div class="vf vt-agenda">' + RW.Lessons[this.topic].steps.map(function (s, k) { return '<span>' + (k + 1) + '. ' + esc(s.t) + '</span>'; }).join('') + '</div></div>';
    else if (sc.kind === 'card') h = '<div class="vslide"><div class="vslide-h">' + (sc.icon ? '<span class="vicon">' + sc.icon + '</span>' : '') + esc(sc.title) + '</div><div class="vf">' + sc.html + '</div></div>';
    else if (sc.kind === 'board') h = '<section class="board vboard"><h2>' + esc(sc.title) + '</h2>' + sc.html + '</section>';
    else if (sc.kind === 'rule') h = '<div class="vslide"><div class="vslide-h">Regeln und Formeln</div><div class="vf">' + sc.html + '</div><div class="vformulas">' + sc.formulas.map(function (f) { return '<div class="vformula vf">' + esc(f[0]) + '</div>'; }).join('') + '</div></div>';
    else if (sc.kind === 'terms') h = '<div class="vslide"><div class="vslide-h">Fachbegriffe</div><table class="t vterms"><tbody>' + sc.terms.map(function (x) { return '<tr class="vf"><td><b>' + esc(x[0]) + '</b></td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    else if (sc.kind === 'mistakes') h = '<div class="vslide"><div class="vslide-h">Typische Fehler</div><ul class="vmist">' + sc.items.map(function (m) { return '<li class="vf">' + esc(strip(m)) + '</li>'; }).join('') + '</ul></div>';
    else if (sc.kind === 'example') h = this.exampleHtml(sc);
    else if (sc.kind === 'quiz' || sc.kind === 'recall') h = '<div class="vquizbox"><div class="vslide-h">' + esc(sc.title) + '</div><div id="vq"></div></div>';
    else if (sc.kind === 'exercise') h = '<div class="vslide vex"><div class="vslide-h">' + esc(sc.title) + '</div><div id="vex-task"></div><div id="vex-fb"></div>' + (sc.exams.length ? '<div class="vex-more"><b class="small">Prüfungsaufgaben zu diesem Kapitel:</b><div class="row">' + sc.exams.map(function (id) { return '<button class="btn small" data-ex="' + id + '">' + esc(RW.Tasks.byId[id].title.split(' – ')[0]) + '</button>'; }).join('') + '</div></div>' : '') + '<div class="row" style="margin-top:12px"><button class="btn primary" id="vex-next">Weiter im Video</button></div></div>';
    else if (sc.kind === 'end') {
      const c = C.chState(this.topic), next = C.topics()[C.topics().findIndex(function (t) { return t.id === T.id; }) + 1];
      h = '<div class="vslide vend"><div class="vslide-h">★ Kapitel geschafft</div><h2 class="vf">' + esc(T.title) + '</h2><div class="vf kpis"><div class="kpi"><b>' + c.pts + '</b><span>Punkte</span></div><div class="kpi"><b>' + (c.n ? Math.round(c.ok / c.n * 100) + ' %' : '–') + '</b><span>Trefferquote</span></div></div>' +
        '<div class="vf row">' + (next ? '<a class="btn primary" href="#video/' + next.id + '">Nächstes Kapitel: ' + esc(next.short) + '</a>' : '<a class="btn primary" href="#video/abschluss">Zum Abschlusstest</a>') + '<button class="btn" data-again>Kapitel wiederholen</button><a class="btn" href="#lernen/' + T.id + '">Unterricht &amp; Übungen</a></div></div>';
    }
    box.innerHTML = h;
    if (sc.kind === 'board') { const b = D.$('.vboard', box); Array.prototype.slice.call(b.children, 1).forEach(function (el) { el.classList.add('vf'); }); }
    const self = this;
    D.$$('[data-again]', box).forEach(function (b) { b.addEventListener('click', function () { self.go(0, true); }); });
    if (sc.kind === 'exercise') this.mountExercise(sc);
    if (sc.kind === 'example') { const ab = D.$('[data-other]', box); if (ab) ab.addEventListener('click', function () { const alts = sc.alts || []; if (!alts.length) { sc.seed = U.seed(); } else { let k = sc.altIdx === undefined ? alts.findIndex(function (a) { return a.seed === sc.seed; }) : sc.altIdx; for (let n = 0; n < alts.length; n++) { k = (k + 1) % alts.length; if (alts[k].gid && alts[k].seed !== sc.seed) break; } sc.altIdx = k; sc.gid = alts[k].gid; sc.level = alts[k].level; sc.seed = alts[k].seed; } self.go(self.i, true); }); }
    if (sc.kind === 'title') D.$$('.vf', box).forEach(function (el) { el.classList.add('on'); });
  };
  Player.prototype.reveal = function (k, L, map) {
    const fr = D.$$('#vscene .vf', this.host);
    const n = map ? map(k) : Math.min(fr.length, Math.ceil((k + 1) * fr.length / Math.max(1, L)));
    fr.forEach(function (el, j) { if (j < n) el.classList.add('on'); el.classList.toggle('now', j === n - 1); });
  };
  Player.prototype.revealAll = function () { D.$$('#vscene .vf', this.host).forEach(function (el) { el.classList.add('on'); el.classList.remove('now'); }); };
  /** Szene abspielen */
  Player.prototype.run = function () {
    const sc = this.scenes[this.i], self = this, tok = ++this.token;
    this.state = 'playing'; this.ui();
    const fin = function () { if (tok === self.token) self.complete(); };
    if (sc.kind === 'quiz') return this.runQuiz(sc, tok);
    if (sc.kind === 'recall') return this.runRecall(sc, tok);
    if (sc.kind === 'example') { const L = sc._lines; return this.say(L, function (k) { self.reveal(k, L, function (x) { return x + 1; }); }).then(fin); }
    if (sc.kind === 'exercise') { this.say([C.PHRASES[0]]).then(function () { if (tok === self.token) { self.state = 'waiting'; self.ui(); } }); return; }
    if (sc.kind === 'end') return this.say([C.endLine(this.topic), C.PHRASES[1]], function () { self.revealAll(); }).then(fin);
    const lines = sc.lines || [sc.title];
    const map = sc.kind === 'terms' || sc.kind === 'mistakes' ? function (k) { return k; } : sc.kind === 'rule' ? function (k) { return k === 0 ? 1 : 1 + sc.formulas.length; } : null;
    this.say(lines, function (k) { self.reveal(k, lines.length, map); }).then(function () { if (tok === self.token) { self.revealAll(); fin(); } });
  };
  Player.prototype.complete = function () {
    const sc = this.scenes[this.i], self = this;
    C.mark(this.topic, sc.key, Math.min(this.i + 1, this.scenes.length - 1), this.scenes.length);
    this.stat();
    if (this.i >= this.scenes.length - 1) { this.state = 'ended'; this.ui(); return; }
    if (cfg().autoplay === false) { this.state = 'idle'; this.go(this.i + 1, false); return; }
    this.ui();
    const tok = this.token;
    this.timer = setTimeout(function () { if (tok === self.token && self.state === 'playing') self.go(self.i + 1, true); }, S.fast ? 5 : 700);
  };
  Player.prototype.runQuiz = function (sc, tok) {
    const self = this, box = D.$('#vq', this.host), seed = C.hash(this.topic + sc.key + this.level) + (C.chState(this.topic).n || 0);
    const first = C.build(sc.desc, seed);
    if (!first) { this.complete(); return; }
    const ask = function (mc, retry) {
      self.quiz = quiz(box, mc, { retry: retry, level: self.level, badge: RW.Topics.byId[self.topic].short, say: function (l) { return self.say(l); },
        onDone: function (r) {
          self.quiz = null; self.stat();
          if (tok !== self.token) return;
          if (!r.ok && !retry) {
            const sim = C.build(C.similar(mc.desc, seed + 99991), seed + 7);
            if (sim) return self.say(['Versuch es noch einmal mit einer ähnlichen Frage.']).then(function () { if (tok === self.token) ask(sim, true); });
          }
          self.complete();
        } });
    };
    ask(first, false);
  };
  Player.prototype.runRecall = function (sc, tok) {
    const self = this, box = D.$('#vq', this.host);
    const cards = sc.cards.map(function (id) { return RW.Cards.byId[id]; }).filter(Boolean);
    let k = 0;
    const think = Math.max(1, +cfg().think || 3);
    const one = function () {
      if (tok !== self.token) return;
      if (k >= cards.length) return self.complete();
      const c = cards[k];
      box.innerHTML = '<div class="vq"><div class="vq-head"><span class="chip green">Theoriefrage ' + (k + 1) + ' von ' + cards.length + '</span><span class="small muted">erst selbst überlegen</span></div><div class="vq-q">' + esc(c.q) + '</div>' +
        '<div class="vq-bottom"><div class="vq-cd"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" id="vr-ring"/></svg><b id="vr-num"></b></div><div class="vq-hint small">Sag die Antwort laut oder im Kopf.</div></div><div class="vq-fb ok" id="vr-a" hidden></div></div>';
      self.say(['Theoriefrage: ' + c.q]).then(function () {
        if (tok !== self.token) return;
        let left = think; const num = D.$('#vr-num', box), ring = D.$('#vr-ring', box);
        const show = function () { num.textContent = Math.ceil(left); ring.style.strokeDashoffset = String(119.4 * (1 - left / think)); };
        show(); S.beep('tick');
        const iv = setInterval(function () {
          if (tok !== self.token) { clearInterval(iv); return; }
          if (self.state === 'paused') return;
          left -= S.fast ? 3 : 0.1; if (left <= 0) { clearInterval(iv); num.textContent = ''; const a = D.$('#vr-a', box); a.hidden = false; a.innerHTML = '<b>Antwort:</b> ' + esc(c.a) + '<div class="row" style="margin-top:8px"><button class="btn small" data-kn="1">Gewusst ✓</button><button class="btn small" data-kn="0">Nicht gewusst ✗</button></div>';
            D.$$('[data-kn]', a).forEach(function (b) { b.addEventListener('click', function () { St.record({ itemId: 'c:' + c.id, topic: null, score: +b.getAttribute('data-kn'), hints: 0, revealed: false, title: 'Karte: ' + c.q, results: [] }); a.querySelector('.row').innerHTML = '<span class="small muted">Gespeichert – kommt in deinen Wiederholungen.</span>'; }); });
            self.say(['Die Antwort: ' + c.a]).then(function () { k++; one(); }); } else show();
        }, 100);
      });
    };
    one();
  };
  /** Beispiel: Aufgabe aus dem Generator Schritt für Schritt (Zeilen ↔ Bausteine) */
  Player.prototype.exampleHtml = function (sc) {
    const task = RW.Gen.make(sc.gid, sc.level, sc.seed);
    const frags = [], lines = [];
    const push = function (html, line) { frags.push(html); lines.push(line); };
    push('<div class="vex-task"><div class="small muted">' + esc(task.title) + '</div>' + task.text + '</div>', 'Ich rechne dir jetzt ein Beispiel vor. ' + strip(task.text));
    (task.hints || []).forEach(function (hnt, k) { push('<div class="vthought"><b>Gedanke ' + (k + 1) + ':</b> ' + esc(hnt) + '</div>', (k === 0 ? 'Erster Gedanke: ' : k === 1 ? 'Zweiter Gedanke: ' : 'Dann: ') + hnt); });
    task.parts.forEach(function (p) {
      if (p.type === 'booking') {
        const sol = p.sol[0];
        if (!sol.length) { push('<div class="vres"><b>' + esc(p.label) + ':</b> Keine Buchung nötig.</div>', p.label + ': Hier ist keine Buchung nötig.'); return; }
        sol.forEach(function (l) {
          push('<div class="vbline"><span class="chip ' + (l[0] === 'S' ? 'blue' : 'green') + '">' + (l[0] === 'S' ? 'Soll' : 'Haben') + '</span> <b>' + l[1] + '</b> ' + esc(RW.Accounts.name(l[1])) + ' <span class="tnum">' + U.eur(l[2]) + '</span></div>',
            l[1] + ' ' + RW.Accounts.name(l[1]) + ' kommt ins ' + (l[0] === 'S' ? 'Soll' : 'Haben') + ', ' + U.eur(l[2]) + ' – ' + shortReason(l[1], l[0]) + '.');
        });
        const sum = U.sum(sol.filter(function (l) { return l[0] === 'S'; }), function (l) { return l[2]; });
        push('<div class="vres">' + D.bookingTable(sol) + '<div class="small">Kontrolle: Soll = Haben = ' + U.eur(sum) + ' ✓</div></div>', 'Zusammen ergibt das den Buchungssatz. Kontrolle: Soll gleich Haben, ' + U.eur(sum) + '.');
      } else if (p.type === 'number') push('<div class="vres"><b>' + esc(p.label) + ':</b> <span class="vbig-n">' + U.num(p.answer, p.dec === undefined ? 2 : p.dec) + (p.unit === undefined ? ' €' : p.unit ? ' ' + esc(p.unit) : '') + '</span></div>', p.label + ': ' + U.num(p.answer, p.dec === undefined ? 2 : p.dec) + (p.unit === undefined ? ' €' : p.unit ? ' ' + p.unit : '') + '.');
      else if (p.type === 'choice') push('<div class="vres"><b>' + esc(p.label) + ':</b> ' + esc(Array.isArray(p.answer) ? p.answer.map(function (i) { return p.options[i]; }).join(', ') : p.options[p.answer]) + '</div>', p.label + ': ' + (Array.isArray(p.answer) ? p.answer.map(function (i) { return p.options[i]; }).join(', ') : p.options[p.answer]) + '.');
      else if (p.type === 'grid') push('<div class="vres"><b>' + esc(p.label) + ':</b> ' + p.rows.map(function (r) { return esc(r.label) + ': ' + r.cells.filter(function (c) { return c.answer !== undefined; }).map(function (c) { return U.num(c.answer, c.dec === undefined ? 2 : c.dec); }).join(' / '); }).join(' · ') + '</div>', 'Die Werte der Tabelle trägst du Zeile für Zeile ein.');
      else if (p.type === 'text') push('<div class="vres"><b>' + esc(p.label) + ':</b> ' + esc(p.model || '') + '</div>', p.label + ': ' + (p.model || ''));
    });
    if (task.explain) push('<div class="vres vsum"><b>Zusammengefasst:</b> ' + task.explain + '</div>', 'Zusammengefasst: ' + strip(task.explain));
    sc._lines = C.exampleLines(task);
    if (sc._lines.length !== lines.length) sc._lines = lines;
    return '<div class="vslide vexample"><div class="vslide-h">' + esc(sc.title) + ' <button class="btn small" data-other style="margin-left:auto">Anderes Beispiel</button></div>' + frags.map(function (f) { return '<div class="vf">' + f + '</div>'; }).join('') + '</div>';
  };
  function shortReason(nr, side) {
    const a = RW.Accounts.get(nr); if (!a) return '';
    if (a.type === 'A') return side === 'S' ? 'denn das Aktivkonto nimmt zu' : 'denn das Aktivkonto nimmt ab';
    if (a.type === 'P') return side === 'H' ? 'denn das Passivkonto nimmt zu' : 'denn das Passivkonto nimmt ab';
    if (a.type === 'AW') return side === 'S' ? 'denn es entsteht Aufwand' : 'denn der Aufwand wird gemindert';
    if (a.type === 'E') return side === 'H' ? 'denn es entsteht Ertrag' : 'denn der Ertrag wird gemindert';
    if (a.type === 'PR') return 'denn die Privatentnahme mindert das Eigenkapital';
    return 'Abschlusskonto';
  }
  Player.prototype.mountExercise = function (sc) {
    const self = this, box = D.$('#vscene', this.host);
    const mount = function (desc) {
      let task = null;
      if (desc.src === 'gen') task = RW.Gen.make(desc.gid, desc.level);
      else { task = JSON.parse(JSON.stringify(RW.Tasks.byId[desc.id])); }
      const key = desc.src === 'gen' ? 'g:' + desc.gid : 't:' + desc.id;
      D.$('#vex-fb', box).innerHTML = '';
      RW.TaskView.mount(D.$('#vex-task', box), task, { nextLabel: 'Neue Aufgabe', onNext: function () { mount(desc.src === 'gen' ? desc : sc.task); },
        onDone: function (res) {
          St.record({ itemId: key, topic: self.topic, level: task.level, score: res.score, hints: res.hints, revealed: res.revealed, title: task.title, results: res.results });
          const v = C.state(), c = C.chState(self.topic), lv = C.LV[self.level], pts = res.revealed ? 0 : Math.round(lv.pts * res.score);
          v.points += pts; c.pts += pts; St.touch(); self.stat();
          const ok = res.score >= 0.999 && !res.revealed;
          D.$('#vex-fb', box).innerHTML = '<div class="notice ' + (ok ? 'green' : 'blue') + '" style="margin-top:10px">' + (ok ? '✓ Sehr gut – alles richtig! +' + pts + ' Punkte.' : 'Schau dir die Lösung und die Erklärung genau an. Die Aufgabe kommt in deinen Wiederholungen wieder.' + (pts ? ' +' + pts + ' Punkte.' : '')) + '</div>';
          self.say([ok ? 'Sehr gut, alles richtig!' : 'Schau dir die Lösung und die Erklärung genau an. Diese Aufgabe kommt in deinen Wiederholungen wieder.']);
        } });
    };
    if (sc.task) mount(sc.task); else D.$('#vex-task', box).innerHTML = '<p class="muted">Zu diesem Kapitel gibt es keine Übungsaufgabe.</p>';
    D.$$('[data-ex]', box).forEach(function (b) { b.addEventListener('click', function () { mount({ src: 'orig', id: b.getAttribute('data-ex') }); }); });
    D.$('#vex-next', box).addEventListener('click', function () { self.clear(); self.state = 'playing'; self.complete(); });
  };

  /* ================= ABSCHLUSSTEST / FEHLER WIEDERHOLEN ================= */
  function quizRun(host, opts) {
    // opts: {title, descs, mode:'test'|'repeat', level}
    const items = opts.descs.map(function (d, i) { return C.build(d, C.hash(JSON.stringify(d)) + i); }).filter(Boolean);
    const res = [];
    let i = 0, alive = true, cur = null, speech = null;
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#video">Videokurs</a></div><h1>' + esc(opts.title) + '</h1><p>' + items.length + ' Fragen · je ' + (+cfg().think || 3) + ' Sekunden Bedenkzeit' + (opts.mode === 'test' ? ' · keine zweite Chance während des Tests' : ' · bei Fehlern kommt eine ähnliche Frage') + '</p></div></div>' +
      '<div class="vstage vstage-q"><div class="vscene k-quiz"><div class="vquizbox"><div class="spread"><div class="vslide-h" id="qr-n"></div><div class="bar" style="flex:1;max-width:260px"><i id="qr-bar" style="width:0%"></i></div></div><div id="vq"><div class="vq"><div class="vq-q">Bereit? Tippe auf Start.</div><div class="row" style="margin-top:14px"><button class="btn primary" id="qr-start">Start</button></div></div></div></div></div><div class="vcap" id="vcap"' + (cfg().subs ? '' : ' hidden') + '></div></div>' +
      '<div class="row section"><button class="btn" id="qr-pause">Pause</button><a class="btn ghost" href="#video">Beenden</a></div><div id="qr-out"></div>';
    const box = D.$('#vq', host), cap = D.$('#vcap', host);
    const say = function (lines) { if (speech) speech.stop(true); const h = S.say(lines, { onLine: function (k) { if (alive) cap.textContent = lines[k]; } }); speech = h; return h.done.then(function () { if (alive) cap.textContent = ''; }, function () { return new Promise(function () {}); }); };
    const api = { stop: function () { alive = false; if (cur) cur.destroy(); if (speech) speech.stop(true); } };
    stopAll(); P = { destroy: api.stop };
    let paused = false;
    D.$('#qr-pause', host).addEventListener('click', function () { paused = !paused; this.textContent = paused ? 'Weiter' : 'Pause'; if (paused) { if (cur) cur.pause(); if (speech) speech.pause(); } else { if (cur) cur.resume(); if (speech) speech.resume(); } });
    const keyH = function (e) { if (!alive) { document.removeEventListener('keydown', keyH); return; } if (cur && cur.key(e.key)) e.preventDefault(); };
    document.addEventListener('keydown', keyH);
    function next() {
      if (!alive) return;
      if (i >= items.length) return finish();
      D.$('#qr-n', host).textContent = 'Frage ' + (i + 1) + ' von ' + items.length; D.$('#qr-bar', host).style.width = (i / items.length * 100) + '%';
      const mc = items[i];
      const ask = function (m, retry) {
        cur = quiz(box, m, { mode: opts.mode === 'test' ? 'test' : 'learn', retry: retry, level: opts.level, badge: RW.Topics.byId[m.topic] ? RW.Topics.byId[m.topic].short : '', say: say,
          onDone: function (r) {
            cur = null;
            if (!retry) res.push({ mc: m, ok: r.ok, chosen: r.chosen });
            if (!r.ok && !retry && opts.mode !== 'test') { const sim = C.build(C.similar(m.desc, C.hash(m.id) + i), i + 3); if (sim) return say(['Noch einmal mit einer ähnlichen Frage.']).then(function () { ask(sim, true); }); }
            setTimeout(function () { i++; next(); }, S.fast ? 5 : 600);
          } });
      };
      ask(mc, false);
    }
    function finish() {
      alive = false; document.removeEventListener('keydown', keyH);
      const ok = res.filter(function (r) { return r.ok; }).length, pctv = res.length ? ok / res.length * 100 : 0;
      const per = {}; res.forEach(function (r) { const t = r.mc.topic; per[t] = per[t] || { n: 0, ok: 0 }; per[t].n++; if (r.ok) per[t].ok++; });
      const weakT = Object.keys(per).filter(function (t) { return per[t].ok < per[t].n; });
      if (opts.mode === 'test') C.saveTest({ ts: Date.now(), level: opts.level, n: res.length, ok: ok, pct: pctv, per: per });
      D.$('#qr-bar', host).style.width = '100%';
      const grade = RW.Exam.grade(pctv, St.state.settings.gradeKey);
      box.innerHTML = '<div class="vq"><div class="vq-q">' + (opts.mode === 'test' ? 'Ergebnis: ' + ok + ' von ' + res.length + ' richtig (' + Math.round(pctv) + ' %) – das entspricht etwa Note ' + esc(grade) : 'Fertig: ' + ok + ' von ' + res.length + ' im ersten Versuch richtig.') + '</div></div>';
      D.$('#qr-out', host).innerHTML = '<div class="grid g2 section"><div class="card"><h3>Nach Themen</h3><table class="t"><tbody>' + Object.keys(per).sort(function (a, b) { return per[a].ok / per[a].n - per[b].ok / per[b].n; }).map(function (t) { const T = RW.Topics.byId[t]; return '<tr><td>' + esc(T ? T.title : t) + '</td><td class="n"><span class="chip ' + (per[t].ok === per[t].n ? 'green' : per[t].ok ? 'amber' : 'red') + '">' + per[t].ok + '/' + per[t].n + '</span></td><td class="n">' + (per[t].ok < per[t].n ? '<a class="btn small" href="#video/' + t + '">Kapitel</a>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="card"><h3>Deine Fehler mit Erklärung</h3>' + (res.filter(function (r) { return !r.ok; }).map(function (r) { return '<div class="vrev"><b>' + esc(r.mc.q.slice(0, 220)) + '</b><div class="small">Richtig: ' + esc(strip(r.mc.opts[r.mc.ans])) + (r.chosen !== null && r.chosen >= 0 && r.mc.wrong[r.chosen] ? '<br>Dein Fehler: ' + esc(r.mc.wrong[r.chosen]) : '') + '<br><span class="muted">' + esc(r.mc.why) + '</span></div></div>'; }).join('') || '<p class="muted">Keine Fehler – stark!</p>') + '</div></div>' +
        '<div class="row section"><a class="btn primary" href="#video/fehler">Falsche Antworten wiederholen</a><a class="btn" href="#video">Zur Übersicht</a>' + (weakT.length ? '<a class="btn" href="#video/' + weakT[0] + '">Schwächstes Kapitel ansehen</a>' : '') + '</div>';
      say(opts.mode === 'test' ? ['Der Test ist fertig. Deine Punkte und Fehler siehst du jetzt auf dem Bildschirm.', weakT.length ? 'Schau dir die Kapitel mit Fehlern noch einmal an.' : 'Hervorragend!'] : ['Fertig! Wiederhole das regelmäßig.']);
    }
    D.$('#qr-start', host).addEventListener('click', function () { S.unlock(); next(); });
    return api;
  }
  function finalTestStart(host) {
    const v = C.state();
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#video">Videokurs</a></div><h1>Abschlusstest</h1><p>Zwei Fragen zu jedem der ' + C.topics().length + ' Themen – gemischt, mit Countdown. Am Ende siehst du Punkte, Trefferquote, Note (nach deinem Notenschlüssel), deine Schwächen und alle Fehler mit Erklärung.</p></div></div>' +
      '<div class="card"><h3>Schwierigkeit</h3><div class="vlevels">' + C.LEVELS.map(function (l) { return '<button class="vlv' + (v.level === l.k ? ' on' : '') + '" data-lv="' + l.k + '"><b>' + l.t + '</b><span>' + esc(l.d) + '</span></button>'; }).join('') + '</div><div class="row section"><button class="btn primary" id="ft-go">Test vorbereiten</button></div></div>' +
      (v.tests.length ? '<div class="card section"><h3>Bisherige Tests</h3><table class="t"><tbody>' + v.tests.slice().reverse().map(function (t) { return '<tr><td>' + U.fmtDate(new Date(t.ts)) + '</td><td>' + C.LV[t.level].t + '</td><td class="n">' + t.ok + '/' + t.n + '</td><td class="n"><b>' + Math.round(t.pct) + ' %</b></td></tr>'; }).join('') + '</tbody></table></div>' : '');
    D.$$('[data-lv]', host).forEach(function (b) { b.addEventListener('click', function () { C.state().level = b.getAttribute('data-lv'); St.touch(); finalTestStart(host); }); });
    D.$('#ft-go', host).addEventListener('click', function () { quizRun(host, { title: 'Abschlusstest (' + C.LV[v.level].t + ')', descs: C.finalTest(v.level), mode: 'test', level: v.level }); });
  }
  function repeatWrong(host) {
    const v = C.state();
    if (!v.wrong.length) { host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#video">Videokurs</a></div><h1>Falsche Antworten wiederholen</h1><p>Gerade ist nichts offen – alle Fragen, die du falsch hattest, hast du inzwischen richtig beantwortet.</p></div></div><a class="btn primary" href="#video">Zur Übersicht</a>'; return; }
    quizRun(host, { title: 'Falsche Antworten wiederholen', descs: v.wrong.slice(-30).map(function (w) { return w.desc; }), mode: 'repeat', level: v.level });
  }
  function coverage(host) {
    const cv = C.coverage();
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#video">Videokurs</a></div><h1>Abdeckung des Videokurses</h1><p>Automatische Kontrolle: Hat jedes Thema alle Unterthemen mit Quizfrage, Regeln, Beispiel, typische Fehler und Übung? Sind alle Prüfungsaufgaben und Aufgabentypen im Kurs?</p></div></div>' +
      '<div class="notice ' + (cv.ok ? 'green' : 'red') + '"><b>' + (cv.ok ? '✓ Alles abgedeckt.' : 'Lücken gefunden.') + '</b> ' + cv.rows.length + ' Kapitel · ' + U.sum(cv.rows, function (r) { return r.steps; }) + ' Unterthemen mit je einer Quizfrage · ' + cv.examTasksInCourse + ' von ' + cv.examTasks + ' Prüfungsaufgaben · ' + cv.gensInCourse + ' von ' + cv.gens + ' Aufgabentypen.</div>' +
      '<div class="scroll section"><table class="t"><thead><tr><th>Kapitel</th><th class="n">Unterthemen</th><th class="n">Formeln</th><th class="n">Fehler</th><th class="n">Aufgabentypen</th><th class="n">Prüfungsaufgaben</th><th class="n">Fragen B / M / F</th><th class="n">Szenen</th><th></th></tr></thead><tbody>' +
      cv.rows.map(function (r) { return '<tr><td>' + esc(r.ch + ' ' + r.title) + '</td><td class="n">' + r.steps + '</td><td class="n">' + r.formulas + '</td><td class="n">' + r.mistakes + '</td><td class="n">' + r.gens + '</td><td class="n">' + r.exams + '</td><td class="n">' + r.pools.basic + ' / ' + r.pools.mittel + ' / ' + r.pools.fortg + '</td><td class="n">' + r.scenes + '</td><td>' + (r.ok ? '<span class="chip green">✓</span>' : '<span class="chip red">fehlt</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="small muted section">Nicht im Kurs (andere Lerngebiete, nicht Jahresabschluss): Gehaltsabrechnung, Kalkulation, Betriebsabrechnungsbogen, Deckungsbeitragsrechnung, Bilanzkennzahlen aus den Prüfungen 2023–2025.</p>';
  }

  /* ================= ROUTE ================= */
  V.video = function (host, sub) {
    stopAll();
    if (!sub) return overview(host);
    if (sub === 'abschluss') return finalTestStart(host);
    if (sub === 'fehler') return repeatWrong(host);
    if (sub === 'abdeckung') return coverage(host);
    if (!RW.Topics.byId[sub] || !RW.Narration[sub]) { host.innerHTML = '<div class="empty">Kapitel nicht gefunden. <a href="#video">Zur Übersicht</a></div>'; return; }
    P = new Player(host, sub);
  };
  V.videoPlayer = function () { return P; }; // für Tests
  V.videoQuiz = quiz; // wird vom Kapitel-5-Kurs mitbenutzt
  V.videoSettings = settingsPanel;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
