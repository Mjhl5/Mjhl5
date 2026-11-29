/* RW GLN Coach – Unterricht: Lernpfad (#unterricht) und Unterrichtsstunde je Thema (#lernen/<id>)
 * Phase 1 Theorie an der Tafel (mit Zwischenfragen) → 2 Beispiele gemeinsam → 3 gemeinsam üben →
 * 4 selbstständig üben → 5 Wissenstest. Vorher: Check der Grundlagen. */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, A = RW.Accounts, C = RW.Checker, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  const LS = RW.Lesson;
  const LVNAME = ['sehr einfach', 'schwieriger', 'GLN-Niveau'];
  const ALT = [['einfach', 'Einfacher erklären'], ['alltag', 'Alltagsbeispiel'], ['tabelle', 'Als Tabelle'], ['visuell', 'Visuell'], ['schritte', 'Schritt für Schritt'], ['beispiel', 'Anderes Beispiel']];

  function strip(h) { return String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  /* ---------- Vorlesen (Herr Hansen, aufgenommene Stimme) ---------- */
  const SPK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  function readBtn(key) { return '<button type="button" class="btn small read-btn" data-read="' + key + '">' + SPK + '<span>Vorlesen</span></button>'; }
  let reading = null;
  function normT(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9äöüß]+/g, ''); }
  function marks(target, line) {
    if (!target) return;
    Array.prototype.forEach.call(target.querySelectorAll('.reading'), function (e) { e.classList.remove('reading'); });
    if (line === null) return;
    const want = normT(line);
    const els = Array.prototype.filter.call(target.querySelectorAll('h2,h3,h4,p,li,blockquote,dd,dt,figcaption,div'), function (e) { return !e.closest('table,svg') && normT(e.textContent) === want; });
    if (els.length) els[els.length - 1].classList.add('reading');
  }
  function stopReading() {
    if (!reading) return;
    const r = reading; reading = null;
    try { r.h.stop(true); } catch (e) { /* */ }
    r.btn.classList.remove('on'); r.btn.querySelector('span').textContent = 'Vorlesen'; marks(r.target, null);
  }
  /** Knopf verdrahten: liest die Zeilen mit Herrn Hansens Stimme vor und markiert den gelesenen Absatz */
  function wireRead(btn, lines, target) {
    if (!btn) return;
    const S = RW.Speech;
    lines = (lines || []).filter(Boolean);
    if (!lines.length || !lines.every(function (l) { return S.has(l); })) {
      btn.disabled = true; btn.title = 'Die Aufnahme dieses Textes folgt noch'; btn.querySelector('span').textContent = 'Vorlesen (folgt)'; return;
    }
    btn.addEventListener('click', function () {
      if (reading && reading.btn === btn) { stopReading(); return; }
      stopReading(); S.unlock();
      btn.classList.add('on'); btn.querySelector('span').textContent = 'Stopp';
      const h = S.say(lines, { onLine: function (k) { if (!document.body.contains(btn)) { stopReading(); return; } marks(target, lines[k]); } });
      reading = { h: h, btn: btn, target: target };
      h.done.then(function () { if (reading && reading.h === h) stopReading(); }, function () { if (reading && reading.h === h) stopReading(); });
    });
  }
  V.readAloud = wireRead; V.stopReading = stopReading;
  function teach(html, cls) { return '<div class="teach' + (cls ? ' ' + cls : '') + '"><span class="av" aria-hidden="true">L</span><div class="bub">' + html + '</div></div>'; }
  function chip(id) { const k = LS.status(id); return '<span class="chip ' + LS.CHIP[k] + '">' + esc(LS.LABEL[k]) + '</span>'; }
  V.lessonChip = chip;
  /** Phase gilt als geschafft, wenn der Lernstand es belegt (nicht nur, weil sie freigeschaltet ist) */
  function phaseDone(id, n) { const rk = LS.rank(LS.status(id)); return n <= 3 ? rk >= 2 : n === 4 ? rk >= 3 : rk >= 4; }
  function dots(id) {
    const r = LS.peek(id);
    return '<span class="pdots" aria-label="Phase">' + LS.PHASES.map(function (p) {
      const done = phaseDone(id, p.n);
      const cur = r && r.phase === p.n && !done;
      return '<i class="' + (done ? 'd' : cur ? 'c' : '') + '" title="' + esc(p.t) + '"></i>';
    }).join('') + '</span>';
  }
  V.lessonDots = dots;
  function phaseName(id) { const r = LS.peek(id); const p = LS.PHASES[(r && r.phase ? r.phase : 1) - 1]; return 'Phase ' + p.n + ' von 5: ' + p.t; }
  V.lessonPhaseName = phaseName;
  function top() { try { window.scrollTo(0, 0); } catch (e) { /* ignorieren */ } }

  /* ================= CRASHKURS: „Heute lernen“ ================= */
  function kontoCards(n) {
    const items = St.state.items;
    const cs = RW.Cards.list.filter(function (c) { return c.kind === 'konto'; });
    const rng = U.rng(U.seed());
    const weak = cs.filter(function (c) { const it = items['c:' + c.id]; return it && it.q < 3; });
    const fresh = rng.shuffle(cs.filter(function (c) { return !items['c:' + c.id]; }));
    const rest = rng.shuffle(cs.filter(function (c) { const it = items['c:' + c.id]; return it && it.q >= 3; }));
    return weak.concat(fresh, rest).slice(0, n).map(function (c) { return { t: 'card', id: c.id }; });
  }
  V.crashHeute = function (host, plan) {
    const day = plan.days[0], cr = plan.crash;
    const track = day.blocks.filter(function (b) { return b.done !== undefined; });
    const nDone = track.filter(function (b) { return b.done; }).length;
    const today = U.dayKey(new Date());
    const exToday = St.state.exams.filter(function (e) { return U.dayKey(new Date(e.ts)) === today; }).pop();
    const glnTxt = U.fmtDate(plan.gln);
    let html = '<div class="page-head"><div><div class="small muted">Crashkurs bis zur GLN am ' + glnTxt + '</div><h1>' + esc(day.title) + '</h1><p>' +
      (cr.idx === 3 ? 'Heute ist GLN. Nur noch kurz auffrischen – nichts Neues mehr. Viel Erfolg!' : 'ca. ' + U.fmtMin(day.minutes * 60) + ' · ' + nDone + ' von ' + track.length + ' Blöcken erledigt. Lern in 50-Minuten-Blöcken mit 10 Minuten Pause – und schlaf genug, im Schlaf festigt sich das Gelernte.') + '</p></div></div>' +
      (cr.idx < 3 ? '<div class="bar" style="margin-bottom:18px"><i style="width:' + (track.length ? nDone / track.length * 100 : 0).toFixed(1) + '%"></i></div>' : '');
    if (exToday && cr.idx === 2) html += '<div class="notice ' + (exToday.percent >= 81 ? 'green' : 'red') + '" style="margin-bottom:16px"><b>GLN-Simulation heute: ' + Math.round(exToday.percent) + ' %.</b> ' + (exToday.percent >= 81 ? 'Du bist auf Kurs für die 2. Jetzt Schwächen glätten und früh schlafen.' : 'Lern jetzt <b>kein neues Thema</b> mehr – trainiere nur deine Fehler aus der Auswertung. Das bringt die meisten Punkte.') + '</div>';
    html += '<div class="stack">' + day.blocks.map(function (b, i) {
      const T = b.topic ? RW.Topics.byId[b.topic] : null;
      const st = b.done === true ? '<span class="chip green">✓ erledigt</span>' : '';
      let body = '', act = '';
      if (b.kind === 'learn') {
        body = '<div class="row small" style="margin-top:4px">' + chip(b.topic) + (LS.status(b.topic) !== 'neu' && !b.done ? '<span class="muted">' + esc(phaseName(b.topic)) + '</span>' : '') + (b.note ? '<span class="muted">' + esc(b.note) + '</span>' : '') + '</div>';
        act = '<a class="btn' + (b.done ? '' : ' primary') + '" href="#lernen/' + b.topic + '">' + (b.done ? 'Ansehen' : LS.status(b.topic) === 'neu' ? 'Unterricht starten' : 'Weiter') + '</a>';
      } else if (b.kind === 'check') {
        body = '<p class="small muted" style="margin:4px 0 8px">Öffne jedes Thema und klick auf „Ich kann das schon – direkt zum Wissenstest“. Nur wenn du unter 80 % bleibst: Tafel + gemeinsam üben.</p><ul class="plain">' + b.topics.map(function (t) { return '<li class="spread"><a href="#lernen/' + t + '">' + esc(RW.Topics.byId[t].title) + '</a>' + chip(t) + '</li>'; }).join('') + '</ul>';
      } else if (b.kind === 'skim') {
        body = '<div class="row small" style="margin-top:6px">' + b.topics.map(function (t) { return '<a class="btn small" href="#thema/' + t + '">' + esc(RW.Topics.byId[t].short) + '</a>'; }).join('') + '</div>';
      } else if (b.kind === 'exam') act = b.done ? '<a class="btn" href="#gln">Ergebnis</a>' : '<a class="btn primary" href="#gln">Simulation starten</a>';
      else act = '<button class="btn' + (b.done ? '' : ' primary') + '" data-cb="' + i + '">' + (b.done ? 'Trotzdem üben' : 'Starten') + '</button>';
      if (b.kind === 'review' && b.done) body = '<p class="small muted" style="margin:4px 0 0">Gerade ist nichts fällig.</p>';
      if (b.kind === 'exams') { const ts = RW.Tasks.list.filter(function (t) { return t.pr && b.topics.indexOf(t.topic) >= 0; }); const dn = ts.filter(function (t) { return St.state.items['t:' + t.id]; }).length; body = '<p class="small muted" style="margin:4px 0 0">Originalaufgaben aus den Abschlussprüfungen (Klausuren nehmen oft Fragen daraus) · ' + dn + ' von ' + ts.length + ' bearbeitet</p>'; }
      if (b.kind === 'theory') body = '<p class="small muted" style="margin:4px 0 0">„Nennen Sie …“, „Merkmale …“, „wahr oder falsch?“ – kurze Theoriefragen, wie sie in Klausuren gestellt werden.</p>';
      return '<div class="card crash-b' + (b.done ? ' done' : '') + (b.carried ? ' carried' : '') + '"><div class="spread"><div style="min-width:0"><div class="small muted">Block ' + (i + 1) + ' · ' + b.minutes + ' min</div><h3>' + esc(b.label) + '</h3>' + (T && b.kind !== 'learn' ? '' : '') + body + '</div><div class="row">' + st + act + '</div></div></div>';
    }).join('') + '</div>';
    if (plan.days.length > 1) html += '<div class="section"><h2>Die nächsten Tage</h2></div><div class="stack">' + plan.days.slice(1).map(function (d) { return '<div class="card flat"><div class="spread"><b>' + U.fmtDate(d.date) + ' · ' + esc(d.title) + '</b><span class="chip">' + U.fmtMin(d.minutes * 60) + '</span></div><ul class="small" style="padding-left:18px;margin:6px 0 0">' + d.blocks.map(function (b) { return '<li>' + esc(b.label) + ' · ' + b.minutes + ' min</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>';
    html += '<p class="small muted section">Die Reihenfolge richtet sich nach den Themen, die in deinen FOS-Prüfungen 2014/2015 und auf deinen Aufgabenblättern die meisten Punkte bringen. Was liegen bleibt, rutscht automatisch an den Anfang des nächsten Tages. GLN-Datum ändern: <a href="#plan">Lernplan</a>.</p>';
    host.innerHTML = html;
    D.$$('[data-cb]', host).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const b = day.blocks[+btn.getAttribute('data-cb')];
        if (b.kind === 'cards') RW.Session.start({ title: 'Kontonummern', items: kontoCards(b.minutes >= 20 ? 25 : 15), back: '#heute' });
        else if (b.kind === 'review') { const r = RW.Session.review(20); RW.Session.start({ title: 'Wiederholungen', items: r.length ? r : RW.Session.mixed(6), back: '#heute' }); }
        else if (b.kind === 'weak') RW.Session.start({ title: 'Schwächen trainieren', items: RW.Session.weakness(10).items, back: '#heute' });
        else if (b.kind === 'exams') { const its = RW.Session.exams({ topics: b.topics }); const open = its.filter(function (x) { return !St.state.items['t:' + x.id]; }); RW.Session.start({ title: b.label, items: open.length ? open : its, back: '#heute' }); }
        else if (b.kind === 'theory') RW.Session.start({ title: 'Theoriefragen & Merkmale', items: RW.Session.theory(20), back: '#heute' });
      });
    });
  };

  /* ================= LERNPFAD ================= */
  V.unterricht = function (host) {
    const nx = LS.next(), c = LS.counts(), rep = LS.toRepeat();
    const NT = nx ? RW.Topics.byId[nx] : null;
    let html = '<div class="page-head"><div><h1>Unterricht</h1><p>Ich bringe dir jedes Thema bei wie ein Lehrer an der Tafel – Schritt für Schritt, mit Fragen an dich. Erst wenn der Wissenstest sitzt, empfehle ich dir das nächste Thema.</p></div>' + (nx ? '<a class="btn primary" href="#lernen/' + nx + '">Weiter lernen</a>' : '') + '</div>' +
      '<div class="order">' + ['Theorie verstehen', 'Beispiele sehen', 'Gemeinsam üben', 'Selbstständig üben', 'Wissenstest', 'Wiederholen', 'Nächstes Thema'].map(function (t, i) { return '<span>' + (i + 1 <= 5 ? '<b>' + (i + 1) + '</b>' : '') + esc(t) + '</span>'; }).join('<i aria-hidden="true">→</i>') + '</div>';
    if (NT) {
      const k = LS.status(nx);
      html += '<div class="card nextcard section"><div><div class="small muted">' + (k === 'neu' ? 'Als Nächstes im Unterricht' : 'Hier machst du weiter') + ' · Kapitel ' + esc(NT.ch) + '</div><h2>' + esc(NT.title) + '</h2><div class="row" style="margin-top:6px">' + chip(nx) + (k !== 'neu' ? '<span class="small muted">' + esc(phaseName(nx)) + '</span>' : '') + '</div></div><a class="btn primary" href="#lernen/' + nx + '">' + (k === 'neu' ? 'Unterricht starten' : 'Weiter lernen') + '</a></div>';
    } else html += '<div class="notice green section"><b>Alle Themen sicher beherrscht.</b> Halte dein Wissen mit den Wiederholungen und GLN-Simulationen frisch.</div>';
    if (rep.length) html += '<div class="card section"><h3>Wiederholen</h3><p class="small muted">Diese Themen konntest du schon – ein kurzer Wissenstest frischt sie auf (Spaced Repetition).</p><div class="row">' + rep.slice(0, 6).map(function (id) { return '<a class="btn small" href="#lernen/' + id + '">' + esc(RW.Topics.byId[id].short) + '</a>'; }).join('') + '</div></div>';
    html += '<div class="legend section">' + LS.ORDER.map(function (k) { return '<span class="chip ' + LS.CHIP[k] + '">' + esc(LS.LABEL[k]) + ' · ' + c[k] + '</span>'; }).join('') + '</div><div class="topics">';
    let stage = '';
    RW.Topics.list.forEach(function (t) {
      if (!LS.has(t.id)) return;
      if (t.stage !== stage) { stage = t.stage; html += '<div class="stage-h">' + esc(RW.Topics.STAGES[stage]) + '</div>'; }
      const pre = LS.prereqs(t.id).map(function (p) { return RW.Topics.byId[p].short; });
      html += '<a class="trow" href="#lernen/' + t.id + '"><span class="ch">' + esc(t.ch) + '</span><span><span class="tt">' + esc(t.title) + '</span><br><span class="w">' + (pre.length ? 'baut auf: ' + esc(pre.join(', ')) : 'keine Voraussetzungen') + '</span></span><span class="tb">' + dots(t.id) + '</span><span class="ts">' + chip(t.id) + '</span></a>';
    });
    host.innerHTML = html + '</div>';
  };

  /* ================= UNTERRICHTSSTUNDE ================= */
  V.lernen = function (host, id) {
    if (!id) return V.unterricht(host);
    const T = RW.Topics.byId[id], les = RW.Lessons && RW.Lessons[id];
    if (!T || !les) { host.innerHTML = '<div class="empty">Dieses Thema gibt es nicht. <a href="#unterricht">Zum Lernpfad</a></div>'; return; }
    const view = { pre: null, test: null, cur: null };
    V.lessonDebug = function () { return view; }; // für die Browser-Tests

    function draw() {
      stopReading();
      const r = LS.peek(id);
      const phase = r ? r.phase : 0;
      const un = LS.unlocked(id);
      const back = r && r.returnTo && RW.Topics.byId[r.returnTo] ? r.returnTo : '';
      host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#unterricht">Unterricht</a> · Kapitel ' + esc(T.ch) + '</div><h1>' + esc(T.title) + '</h1><div class="row" style="margin-top:8px">' + chip(id) + '<a class="small" href="#video/' + id + '">Als Video ansehen</a><a class="small" href="#thema/' + id + '">Spickzettel</a><button class="btn ghost small" data-tut>Tutor fragen</button></div></div></div>' +
        (back ? '<div class="notice blue">Du lernst gerade eine Grundlage für „' + esc(RW.Topics.byId[back].title) + '“. Sobald du die Grundlagen verstanden hast, geht es dort weiter. <a href="#lernen/' + back + '">Jetzt zurück</a></div>' : '') +
        (phase >= 1 ? '<nav class="phases" aria-label="Phasen">' + LS.PHASES.map(function (p) {
          const st = p.n === phase ? 'cur' : p.n > un ? 'lock' : phaseDone(id, p.n) ? 'done' : 'open';
          return '<button type="button" class="ph ' + st + '" data-ph="' + p.n + '"' + (st === 'lock' ? ' disabled' : '') + (st === 'cur' ? ' aria-current="step"' : '') + '><b>' + (st === 'done' ? '✓' : p.n) + '</b><span>' + esc(p.t) + '</span></button>';
        }).join('') + '</nav>' : '') +
        '<div id="ls-body"></div>' +
        (phase >= 1 && phase <= 3 ? '<div class="altbar card flat section"><div class="small"><b>Nicht verstanden?</b> Ich erkläre es dir anders:</div><div class="row">' + ALT.map(function (a) { return '<button type="button" class="btn small" data-alt="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div><div id="alt-out"></div></div>' : '');
      const body = D.$('#ls-body', host);
      D.$$('[data-ph]', host).forEach(function (b) { b.addEventListener('click', function () { LS.setPhase(id, +b.getAttribute('data-ph')); view.test = null; draw(); top(); }); });
      D.$$('[data-alt]', host).forEach(function (b) { b.addEventListener('click', function () { alt(b.getAttribute('data-alt')); }); });
      D.$('[data-tut]', host).addEventListener('click', function () { RW.App.openTutor({ topic: T }); });
      if (phase === 0) return view.pre ? preCheck(body) : intro(body);
      [null, theory, examples, together, alone, test][phase](body);
    }

    /* ---------- Einstieg ---------- */
    function intro(body) {
      const pre = LS.prereqs(id);
      const steps = LS.steps(id);
      const role = RW.Planner.crashRole(St.state, id);
      const crashTip = role === 'check' ? '<div class="notice blue section"><b>Crashkurs:</b> Mach hier zuerst direkt den Wissenstest. Nur wenn du unter 80 % bleibst, lernen wir das Thema richtig – mit Tafel und gemeinsamem Üben.</div>' : role === 'skim' ? '<div class="notice blue section"><b>Crashkurs:</b> Für dieses Thema reicht dir bis Dienstag der <a href="#thema/' + id + '">Spickzettel</a>. Den Unterricht kannst du nach der GLN nachholen.</div>' : '';
      body.innerHTML = crashTip + teach('<p>' + esc(les.intro) + '</p>' + readBtn('intro') + '<p class="small">So läuft die Stunde: <b>1</b> Theorie verstehen → <b>2</b> Beispiele sehen → <b>3</b> gemeinsam üben → <b>4</b> selbstständig üben → <b>5</b> Wissenstest.</p>') +
        '<div class="grid g2 section"><div class="card"><h3>Das lernst du</h3><ol class="flow small">' + steps.map(function (s) { return '<li>' + esc(s.t) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="card"><h3>Das brauchst du dafür</h3>' + (pre.length ? '<ul class="plain">' + pre.map(function (p) { return '<li class="spread"><a href="#lernen/' + p + '">' + esc(RW.Topics.byId[p].title) + '</a>' + chip(p) + '</li>'; }).join('') + '</ul><p class="small muted">Fehlt dir etwas davon, prüfe ich es kurz zu Beginn und bringe es dir notfalls zuerst bei.</p>' : '<p class="small muted">Keine Voraussetzungen – du kannst sofort anfangen.</p>') + '</div></div>' +
        (role === 'check' ? '<div class="row section"><button class="btn primary" data-skip>Direkt zum Wissenstest</button><button class="btn" data-go>Unterricht starten</button></div>'
          : '<div class="row section"><button class="btn primary" data-go>Unterricht starten</button><button class="btn ghost" data-skip>Ich kann das schon – direkt zum Wissenstest</button></div>');
      wireRead(D.$('[data-read="intro"]', body), [les.intro], body);
      D.$('[data-go]', body).addEventListener('click', function () {
        const miss = LS.missing(id);
        if (miss.length) { view.pre = { list: miss, i: 0, failed: [] }; draw(); }
        else { LS.begin(id); draw(); }
        top();
      });
      D.$('[data-skip]', body).addEventListener('click', function () { LS.setPhase(id, 5); LS.rec(id).skip = true; LS.save(id); draw(); top(); });
    }

    /* ---------- Voraussetzungs-Check ---------- */
    function preCheck(body) {
      const pc = view.pre;
      if (pc.i >= pc.list.length) { view.pre = null; LS.begin(id); draw(); return; }
      const pid = pc.list[pc.i], PT = RW.Topics.byId[pid];
      body.innerHTML = teach('<p>Bevor wir mit „' + esc(T.title) + '“ anfangen, schaue ich kurz, ob die Grundlagen sitzen. Grundlage ' + (pc.i + 1) + ' von ' + pc.list.length + ': <b>' + esc(PT.title) + '</b>.</p>') + '<div id="pre-q" class="section"></div><div id="pre-fb"></div>';
      view.cur = LS.prereqTask(pid, LS.peek(pid) ? (LS.peek(pid).tests || 0) : 0);
      RW.TaskView.mount(D.$('#pre-q', body), view.cur, { chips: false, hideHelp: true, oneShot: true, nextLabel: 'Weiter',
        onDone: function (res) {
          St.record({ itemId: null, topic: null, score: res.score, hints: 0, revealed: false, title: 'Grundlagen-Check: ' + PT.title, results: res.results });
          const fb = D.$('#pre-fb', body);
          if (res.score >= 0.999) { LS.preOk(pid); fb.innerHTML = teach('<p><b>Sitzt.</b> Die Grundlage „' + esc(PT.short) + '“ hast du drauf.</p>', 'ok'); return; }
          fb.innerHTML = teach('<p>Hier hakt es noch bei der Grundlage <b>„' + esc(PT.title) + '“</b>. Ohne sie wird „' + esc(T.short) + '“ unnötig schwer. Mein Vorschlag: Wir lernen zuerst diese Grundlage (ca. 15–20 Minuten). Danach machen wir genau hier weiter.</p><div class="row"><button class="btn primary" data-learnpre>Erst „' + esc(PT.short) + '“ lernen</button><button class="btn ghost" data-ignore>Trotzdem weitermachen</button></div>', 'warn');
          D.$('[data-learnpre]', fb).addEventListener('click', function () { const pr = LS.rec(pid); pr.returnTo = id; LS.begin(pid); location.hash = '#lernen/' + pid; });
          D.$('[data-ignore]', fb).addEventListener('click', function () { pc.i++; draw(); top(); });
        },
        onNext: function () { pc.i++; draw(); top(); } });
    }

    /* ---------- Phase 1: Theorie an der Tafel ---------- */
    function theory(body) {
      const r = LS.rec(id), steps = LS.steps(id);
      r.step = U.clamp(r.step || 0, 0, steps.length - 1);
      const s = steps[r.step];
      const answered = s.ask && r.asks[s.i];
      body.innerHTML = (r.step === 0 ? teach('<p>' + esc(les.intro) + '</p>' + readBtn('intro')) : '') +
        '<div class="spread section"><span class="small muted">Tafel ' + (r.step + 1) + ' von ' + steps.length + '</span><span class="sdots">' + steps.map(function (_, i) { return '<i class="' + (i < r.step ? 'd' : i === r.step ? 'c' : '') + '"></i>'; }).join('') + '</span></div>' +
        '<section class="board" aria-label="Tafel">' + readBtn('board') + '<h2>' + esc(s.t) + '</h2>' + s.h + '</section>' +
        (s.ask ? '<div class="section">' + teach('<p><b>Jetzt du.</b> Beantworte die Frage – ich warte auf deine Antwort, bevor wir weitermachen.</p>') + '<div id="ask"></div><div id="ask-fb"></div></div>' : '') +
        '<div class="row section"><button class="btn" data-prev' + (r.step === 0 ? ' disabled' : '') + '>Zurück</button><span class="grow"></span><button class="btn primary" data-next' + (s.ask && !answered ? ' disabled title="Erst die Frage beantworten"' : '') + '>' + (r.step === steps.length - 1 ? 'Weiter zu den Beispielen' : 'Weiter') + '</button></div>';
      const nextBtn = D.$('[data-next]', body);
      wireRead(D.$('[data-read="board"]', body), [s.t].concat(RW.Say.blocks(s.h)), D.$('.board', body));
      if (r.step === 0) wireRead(D.$('[data-read="intro"]', body), [les.intro], body);
      if (s.ask) {
        const task = LS.askTask(id, s.i); view.cur = task;
        RW.TaskView.mount(D.$('#ask', body), task, { chips: false, nextLabel: r.step === steps.length - 1 ? 'Weiter zu den Beispielen' : 'Weiter an der Tafel',
          onCheck: function (results, ok, st) {
            const fb = D.$('#ask-fb', body);
            if (ok) fb.innerHTML = teach('<p><b>' + (st.attempts === 1 ? 'Richtig!' : 'Jetzt stimmt’s.') + '</b> ' + task.explain + '</p>', 'ok');
            else if (st.attempts === 1) fb.innerHTML = teach('<p>Nicht schlimm – genau hier hängen viele. Lies meinen Hinweis direkt unter deiner Antwort und versuch es noch einmal. Wenn du willst, erkläre ich es dir unten auch anders (z. B. mit einem Alltagsbeispiel).</p>', 'warn');
            else fb.innerHTML = teach('<p>Noch nicht. Nimm dir einen <b>Hinweis</b> – oder lass dir die Lösung zeigen, dann erkläre ich sie dir.</p>', 'warn');
          },
          onDone: function (res) {
            LS.answerAsk(id, s.i, res);
            nextBtn.disabled = false; nextBtn.removeAttribute('title');
            if (res.revealed || res.score < 0.999) D.$('#ask-fb', body).innerHTML = teach('<p>Schau dir die Erklärung oben genau an. Diese Frage stelle ich dir später noch einmal – in deinen Wiederholungen.</p>', 'warn');
          },
          onNext: function () { nextBtn.click(); } });
      }
      D.$('[data-prev]', body).addEventListener('click', function () { r.step--; LS.save(id); draw(); top(); });
      nextBtn.addEventListener('click', function () {
        if (r.step < steps.length - 1) { r.step++; LS.save(id); draw(); top(); return; }
        LS.setPhase(id, 2); r.ex = 0; LS.save(id); draw(); top();
      });
    }

    /* ---------- Phase 2: Beispiele gemeinsam ---------- */
    function examples(body) {
      const r = LS.rec(id);
      r.ex = U.clamp(r.ex || 0, 0, 2);
      if (!r.exSeeds) r.exSeeds = [U.seed(), U.seed(), U.seed()];
      const task = LS.example(id, r.ex, r.exSeeds[r.ex]);
      const beats = buildBeats(task);
      let pos = 0;
      body.innerHTML = teach(r.ex === 0 ? '<p>Jetzt löse ich Aufgaben vor – erst eine ganz einfache, dann eine schwierigere, dann eine auf GLN-Niveau. Bei jedem Schritt sage ich dir, <b>warum</b>. Wo ich dich frage, überlegst du mit.</p>' : '<p>Beispiel ' + (r.ex + 1) + ' – ' + LVNAME[r.ex] + '. Achte darauf, was sich gegenüber dem letzten Beispiel ändert.</p>') +
        '<div class="card section"><div class="spread"><b>Beispiel ' + (r.ex + 1) + ' von 3</b><span class="chip">' + LVNAME[r.ex] + '</span></div><div class="task-text" style="padding:8px 0 0">' + task.text + '</div></div>' +
        '<div class="beats" id="beats"></div><div class="row section" id="ex-nav"></div>';
      const box = D.$('#beats', body), nav = D.$('#ex-nav', body);
      function show() {
        box.innerHTML = '';
        for (let i = 0; i <= pos; i++) { const el = document.createElement('div'); el.className = 'beat' + (i === pos && pos > 0 ? ' new' : ''); box.appendChild(el); beats[i].render(el, i === pos ? onAnswered : null); }
        navDraw();
      }
      let waiting = false;
      function onAnswered() { waiting = false; navDraw(); }
      function navDraw() {
        waiting = beats[pos].interactive && !beats[pos].done;
        const last = pos >= beats.length - 1;
        nav.innerHTML = (last ? (r.ex < 2 ? '<button class="btn" data-other>Anderes Beispiel dieser Art</button><span class="grow"></span><button class="btn primary" data-nextex>Nächstes Beispiel (' + LVNAME[r.ex + 1] + ')</button>' : '<button class="btn" data-other>Anderes Beispiel dieser Art</button><span class="grow"></span><button class="btn primary" data-p3>Weiter: Gemeinsam üben</button>')
          : '<span class="grow"></span><button class="btn primary" data-step' + (waiting ? ' disabled title="Erst deine Antwort"' : '') + '>Nächster Schritt</button>');
        const st = D.$('[data-step]', nav); if (st) st.addEventListener('click', function () { pos++; show(); const b = box.lastChild; if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); });
        const ot = D.$('[data-other]', nav); if (ot) ot.addEventListener('click', function () { r.exSeeds[r.ex] = U.seed(); LS.save(id); draw(); });
        const ne = D.$('[data-nextex]', nav); if (ne) ne.addEventListener('click', function () { r.ex++; LS.save(id); draw(); top(); });
        const p3 = D.$('[data-p3]', nav); if (p3) p3.addEventListener('click', function () { LS.setPhase(id, 3); draw(); top(); });
      }
      show();
    }
    /** Lösungsweg in kleine Schritte zerlegen; bei Buchungen fragt der Lehrer für jede Zeile „Soll oder Haben?“ */
    function buildBeats(task) {
      const beats = [];
      const say = function (html) { return { render: function (el) { el.innerHTML = teach(html); } }; };
      beats.push(say('<p><b>Schritt 1 – Verstehen, was passiert.</b> Lies die Aufgabe in Ruhe. Frag dich: Welche Werte verändern sich? Fließt Geld? Entsteht Aufwand oder Ertrag?</p>'));
      (task.hints || []).forEach(function (h, i) { beats.push(say('<p><b>Gedanke ' + (i + 1) + ':</b> ' + esc(h) + '</p>')); });
      task.parts.forEach(function (p) {
        if (p.type === 'booking') {
          const sol = p.sol[0];
          if (!sol.length) { beats.push(say('<p><b>' + esc(p.label) + ':</b> Hier ist <b>keine Buchung</b> nötig. Genau das ist der Trick dieser Aufgabe.</p>')); return; }
          sol.forEach(function (l) { beats.push(sideBeat(l)); });
          beats.push(say('<p><b>Zusammen ergibt das den Buchungssatz:</b></p>' + D.bookingTable(sol) + '<p class="small">Kontrolle: Soll-Summe = Haben-Summe = ' + U.eur(U.sum(sol.filter(function (l) { return l[0] === 'S'; }), function (l) { return l[2]; })) + ' ✓</p>'));
        } else if (p.type === 'choice') beats.push(choiceBeat(p));
        else if (p.type === 'number') beats.push(revealBeat('<b>' + esc(p.label) + '</b> – überleg kurz selbst, dann deck auf.', '<b>' + U.num(p.answer, p.dec === undefined ? 2 : p.dec) + (p.unit ? ' ' + esc(p.unit) : '') + '</b>' + (p.explain ? ' – ' + p.explain : '')));
        else if (p.type === 'grid') beats.push(revealBeat('<b>' + esc(p.label) + '</b> – rechne die Zeilen im Kopf mit.', p.rows.map(function (row) { return esc(row.label) + ': ' + row.cells.filter(function (c) { return c.answer !== undefined; }).map(function (c) { return U.num(c.answer, c.dec === undefined ? 2 : c.dec); }).join(' / '); }).join('<br>')));
        else if (p.type === 'text') beats.push(revealBeat('<b>' + esc(p.label) + '</b> – wie würdest du es formulieren?', esc(C.solutionText(p))));
      });
      if (task.explain) beats.push(say('<p><b>Zusammengefasst:</b> ' + task.explain + '</p>'));
      return beats;
    }
    function sideBeat(l) {
      const b = { interactive: true, done: false };
      b.render = function (el, cb) {
        const q = '<p>Nächste Zeile: <b>' + l[1] + ' ' + esc(A.name(l[1])) + '</b> mit ' + U.eur(l[2]) + '. Kommt das Konto ins <b>Soll</b> oder ins <b>Haben</b>?</p>';
        const ans = function (ok) { return '<p class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ Genau.' : '✗ Andersherum: ' + (l[0] === 'S' ? 'Soll' : 'Haben') + '.') + '</p><p class="small">' + esc(A.sideReason(l[1], l[0])) + '</p>'; };
        if (b.done) { el.innerHTML = teach(q + ans(b.ok)); return; }
        el.innerHTML = teach(q + '<div class="row"><button class="btn small" data-s="S">Soll</button><button class="btn small" data-s="H">Haben</button></div>');
        if (!cb) return;
        D.$$('[data-s]', el).forEach(function (x) { x.addEventListener('click', function () { b.ok = x.getAttribute('data-s') === l[0]; b.done = true; el.innerHTML = teach(q + ans(b.ok)); cb(); }); });
      };
      return b;
    }
    function choiceBeat(p) {
      const b = { interactive: true, done: false };
      b.render = function (el, cb) {
        const q = '<p><b>' + esc(p.label) + '</b> – was meinst du?</p>';
        const res = function () { const ok = b.pick === p.answer; const ww = !ok && p.wrongWhy ? p.wrongWhy[b.pick] : ''; return '<p class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ Richtig: ' : '✗ Richtig ist: ') + esc(p.options[p.answer]) + '</p>' + (ww ? '<p class="small">' + esc(ww) + '</p>' : '') + (p.why ? '<p class="small">' + esc(strip(p.why)) + '</p>' : ''); };
        if (b.done) { el.innerHTML = teach(q + res()); return; }
        el.innerHTML = teach(q + '<div class="opts">' + p.options.map(function (o, i) { return '<button type="button" class="opt btnopt" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>');
        if (!cb) return;
        D.$$('[data-o]', el).forEach(function (x) { x.addEventListener('click', function () { b.pick = +x.getAttribute('data-o'); b.done = true; el.innerHTML = teach(q + res()); cb(); }); });
      };
      return b;
    }
    function revealBeat(q, a) {
      const b = { interactive: true, done: false };
      b.render = function (el, cb) {
        if (b.done) { el.innerHTML = teach('<p>' + q + '</p><p>' + a + '</p>'); return; }
        el.innerHTML = teach('<p>' + q + '</p><button class="btn small" data-rv>Aufdecken</button>');
        if (!cb) return;
        D.$('[data-rv]', el).addEventListener('click', function () { b.done = true; el.innerHTML = teach('<p>' + q + '</p><p>' + a + '</p>'); cb(); });
      };
      return b;
    }

    /* ---------- Phase 3: gemeinsam üben ---------- */
    function together(body) {
      const r = LS.rec(id);
      const passed = LS.p3Passed(r) || LS.rank(r.status) >= 2;
      const last = r.p3.scores.slice(-3);
      const avg = last.length ? U.sum(last, function (x) { return x; }) / last.length : 0;
      body.innerHTML = teach('<p>Jetzt übst du – und ich helfe dir. Wenn du hängst, klick auf <b>Hinweis</b>: Ich gebe dir erst einen kleinen Schubs, dann den nächsten Schritt, und erst ganz am Ende die Lösung. Die Aufgaben werden langsam schwerer.</p>') +
        '<div class="spread section"><span class="small muted">Aufgabe ' + (r.p3.n + 1) + ' · Ziel: mindestens 3 Aufgaben, die letzten 3 im Schnitt ≥ 67 %</span><span class="row small">' + last.map(function (x) { return '<span class="chip ' + (x >= 0.999 ? 'green' : x >= 0.5 ? 'amber' : 'red') + '">' + Math.round(x * 100) + ' %</span>'; }).join('') + '</span></div>' +
        (passed ? passBox() : '') + '<div id="p3-task"></div><div id="p3-fb"></div>';
      bindPass(body);
      const task = LS.p3Task(id); view.cur = task;
      RW.TaskView.mount(D.$('#p3-task', body), task, { nextLabel: 'Nächste Aufgabe',
        onCheck: function (results, ok, st) { if (!ok && st.attempts === 1 && st.hints === 0) D.$('#p3-fb', body).innerHTML = teach('<p>Fast – lies meinen Hinweis unter deiner Antwort. Kommst du nicht weiter, hol dir mit <b>Hinweis</b> den nächsten Denkschritt.</p>', 'warn'); },
        onDone: function (res) {
          St.record({ itemId: 'g:' + task.gid, topic: id, level: task.level, score: res.score, hints: res.hints, revealed: res.revealed, title: task.title, results: res.results });
          const was = LS.rank(LS.status(id)) >= 2;
          const ok = LS.p3Result(id, res);
          const fb = D.$('#p3-fb', body);
          if (ok && !was) { fb.innerHTML = passBox(true); bindPass(fb); }
          else if (!ok && r.p3.n >= 6 && avg < 0.5) fb.innerHTML = teach('<p>Das ist gerade zäh. Lass uns die Theorie noch einmal anders anschauen – nutze unten „Ich erkläre es dir anders“ oder geh zurück zur Tafel (Phase 1).</p>', 'warn');
          else fb.innerHTML = res.score >= 0.999 && !res.revealed ? teach('<p>Sehr gut! Weiter so.</p>', 'ok') : '';
        },
        onNext: function () { draw(); top(); } });
    }
    function passBox(fresh) {
      const r = LS.rec(id); const back = r.returnTo && RW.Topics.byId[r.returnTo] ? r.returnTo : '';
      return teach('<p><b>' + (fresh ? 'Geschafft – du hast die Grundlagen verstanden!' : 'Die Grundlagen hast du verstanden.') + '</b> Jetzt kommt der wichtigste Teil: Du löst Aufgaben <b>ohne Hilfe</b>. Erst dann weißt du, ob du es wirklich kannst.</p><div class="row">' +
        (back ? '<button class="btn primary" data-back>Zurück zu „' + esc(RW.Topics.byId[back].short) + '“</button>' : '') + '<button class="btn ' + (back ? '' : 'primary') + '" data-p4>Weiter: Selbstständig üben</button><span class="small muted">oder hier weiter üben</span></div>', 'ok');
    }
    function bindPass(el) {
      const b4 = D.$('[data-p4]', el); if (b4) b4.addEventListener('click', function () { LS.p4Reset(id); LS.setPhase(id, 4); draw(); top(); });
      const bb = D.$('[data-back]', el); if (bb) bb.addEventListener('click', function () { const r = LS.rec(id); const to = r.returnTo; r.returnTo = ''; LS.save(id); location.hash = '#lernen/' + to; });
    }

    /* ---------- Phase 4: selbstständig ---------- */
    function alone(body) {
      const r = LS.rec(id);
      if (LS.rank(r.status) >= 3 && r.p4.n >= L4()) { body.innerHTML = teach('<p>Die selbstständigen Übungen hast du schon geschafft.</p><div class="row"><button class="btn primary" data-p5>Weiter: Wissenstest</button><button class="btn" data-again>Noch einmal selbstständig üben</button></div>', 'ok'); D.$('[data-p5]', body).addEventListener('click', function () { LS.setPhase(id, 5); draw(); top(); }); D.$('[data-again]', body).addEventListener('click', function () { LS.p4Reset(id); draw(); }); return; }
      body.innerHTML = teach('<p>Jetzt bist du allein – <b>keine Hinweise, kein Tutor</b>, ein Versuch pro Aufgabe. So prüfen wir, ob du es wirklich kannst. ' + LS.P4_N + ' Aufgaben (mittel und schwer), mindestens ' + LS.P4_OK + ' musst du lösen. Nach jeder Aufgabe zeige ich dir die Lösung.</p>') +
        '<div class="spread section"><span class="small muted">Aufgabe ' + (r.p4.n + 1) + ' von ' + LS.P4_N + '</span><span class="row small">' + r.p4.scores.map(function (x) { return '<span class="chip ' + (x >= LS.P4_SOLVED ? 'green' : 'red') + '">' + (x >= LS.P4_SOLVED ? '✓' : '✗') + ' ' + Math.round(x * 100) + ' %</span>'; }).join('') + '</span></div><div id="p4-task"></div><div id="p4-fb"></div>';
      const task = LS.p4Task(id); view.cur = task;
      let outcome = 'weiter';
      RW.TaskView.mount(D.$('#p4-task', body), task, { hideHelp: true, oneShot: true, nextLabel: 'Weiter',
        onDone: function (res) {
          St.record({ itemId: 'g:' + task.gid, topic: id, level: task.level, score: res.score, hints: 0, revealed: false, title: task.title, results: res.results });
          outcome = LS.p4Result(id, res);
          const fb = D.$('#p4-fb', body);
          if (outcome === 'bestanden') fb.innerHTML = teach('<p><b>Stark – das kannst du selbstständig!</b> Lernstand: „' + esc(LS.LABEL.geuebt) + '“. Zum Abschluss kommt der Wissenstest.</p><div class="row"><button class="btn primary" data-p5>Weiter: Wissenstest</button></div>', 'ok');
          else if (outcome === 'zurueck') fb.innerHTML = teach('<p>Das sitzt noch nicht ganz. Kein Problem – genau dafür üben wir. Wir gehen noch einmal zum <b>gemeinsamen Üben</b>, mit Hinweisen. Wenn dir etwas ganz unklar ist, schau dir vorher die Tafel noch einmal an.</p><div class="row"><button class="btn primary" data-p3>Gemeinsam üben</button><button class="btn" data-p1>Zur Tafel (Theorie)</button></div>', 'warn');
          else fb.innerHTML = res.score >= LS.P4_SOLVED ? teach('<p>Gelöst ✓</p>', 'ok') : teach('<p>Diese war noch nicht richtig – schau dir die Lösung oben genau an. Die nächste schaffst du.</p>', 'warn');
          const b5 = D.$('[data-p5]', fb); if (b5) b5.addEventListener('click', function () { LS.setPhase(id, 5); draw(); top(); });
          const b3 = D.$('[data-p3]', fb); if (b3) b3.addEventListener('click', function () { LS.backToP3(id); draw(); top(); });
          const b1 = D.$('[data-p1]', fb); if (b1) b1.addEventListener('click', function () { LS.backToP3(id); LS.setPhase(id, 1); draw(); top(); });
        },
        onNext: function () { if (outcome === 'bestanden') { LS.setPhase(id, 5); draw(); } else if (outcome === 'zurueck') { LS.backToP3(id); draw(); } else draw(); top(); } });
    }
    function L4() { return Math.min(LS.P4_N, LS.P4_OK); }

    /* ---------- Phase 5: Wissenstest ---------- */
    function test(body) {
      const r = LS.rec(id);
      if (!view.test) {
        const prev = r.test;
        body.innerHTML = teach('<p><b>Wissenstest.</b> Drei Teile, ohne Hilfe: Verständnisfragen, eine Rechen- oder Buchungsaufgabe und eine typische GLN-Aufgabe. Ab <b>80 %</b> gilt „' + esc(T.short) + '“ als <b>sicher beherrscht</b> – dann empfehle ich dir das nächste Thema.</p>' +
          (r.skip && LS.rank(r.status) < 2 ? '<p class="small">Du hast den Unterricht übersprungen. Schaffst du den Test nicht, starten wir ganz normal mit der Theorie.</p>' : '')) +
          (prev ? '<div class="notice ' + (prev.score >= LS.TEST_SICHER ? 'green' : 'amber') + ' section">Letzter Test: <b>' + Math.round(prev.score * 100) + ' %</b> am ' + U.fmtDate(new Date(prev.ts)) + '</div>' : '') +
          '<div class="row section"><button class="btn primary" data-start>Test starten</button></div>';
        D.$('[data-start]', body).addEventListener('click', function () { view.test = { tasks: LS.testTasks(id), i: 0, scores: [], results: [] }; draw(); top(); });
        return;
      }
      const vt = view.test;
      if (vt.i >= vt.tasks.length) return testResult(body);
      body.innerHTML = '<div class="spread"><span class="small muted">Wissenstest · Teil ' + (vt.i + 1) + ' von ' + vt.tasks.length + '</span><span class="chip blue">ohne Hilfe</span></div><div id="t-task" class="section"></div>';
      const task = vt.tasks[vt.i]; view.cur = task;
      RW.TaskView.mount(D.$('#t-task', body), task, { hideHelp: true, oneShot: true, chips: !task.quiz, nextLabel: vt.i + 1 < vt.tasks.length ? 'Nächster Teil' : 'Auswertung',
        onDone: function (res) {
          const key = task.quiz ? null : task.orig ? 't:' + task.id : task.gid ? 'g:' + task.gid : null;
          St.record({ itemId: key, topic: id, level: task.level || 2, score: res.score, hints: 0, revealed: false, title: task.title, results: res.results });
          vt.scores.push(res.score); vt.results = vt.results.concat(res.results.map(function (x) { return { task: task.title, r: x }; }));
        },
        onNext: function () { vt.i++; if (vt.i >= vt.tasks.length && !vt.out) vt.out = LS.testResult(id, vt.scores); draw(); top(); } });
    }
    function testResult(body) {
      const vt = view.test;
      if (!vt.out) vt.out = LS.testResult(id, vt.scores);
      const o = vt.out, r = LS.rec(id);
      const errs = {};
      vt.results.forEach(function (x) { if (x.r.res && !x.r.res.correct) (x.r.res.types || []).forEach(function (t) { if (t !== 'leer') errs[t] = (errs[t] || 0) + 1; }); });
      const tips = Object.keys(errs).sort(function (a, b) { return errs[b] - errs[a]; }).slice(0, 3).map(function (t) { return '<li><b>' + esc(C.ERROR_TYPES[t] || t) + ':</b> ' + esc(RW.Exam.TIPS[t] || '') + '</li>'; });
      const nxt = LS.after(id), NT = nxt ? RW.Topics.byId[nxt] : null;
      const back = r.returnTo && RW.Topics.byId[r.returnTo] ? r.returnTo : '';
      const pct = Math.round(o.score * 100);
      let msg, btns;
      if (o.grade === 'sicher') {
        msg = '<p><b>Stark! Du beherrschst „' + esc(T.title) + '“ sicher.</b> Damit es so bleibt, kommt das Thema in deinen Wiederholungen wieder – in immer größeren Abständen.</p>';
        btns = (back ? '<button class="btn primary" data-back>Zurück zu „' + esc(RW.Topics.byId[back].short) + '“</button>' : '') + (NT ? '<a class="btn ' + (back ? '' : 'primary') + '" href="#lernen/' + nxt + '">Nächstes Thema: ' + esc(NT.short) + '</a>' : '<a class="btn primary" href="#gln">GLN-Simulation</a>');
      } else if (o.grade === 'geuebt') {
        msg = '<p><b>Gut – aber noch nicht sicher.</b> Für „sicher beherrscht“ brauchst du 80 %. ' + (o.status === 'geuebt' ? 'Wiederhole die Punkte unten und mach den Test dann noch einmal.' : 'Übe jetzt selbstständig weiter, danach machst du den Test noch einmal.') + ' Ein neues Thema empfehle ich dir erst danach.</p>';
        btns = o.status === 'geuebt' ? '<button class="btn primary" data-retest>Test wiederholen</button><button class="btn" data-p3go>Gemeinsam üben</button>' : '<button class="btn primary" data-p4go>Selbstständig üben</button>';
      } else {
        msg = '<p><b>Das reicht noch nicht – und das ist okay.</b> Wir ' + (o.status === 'unterricht' ? 'fangen mit der Theorie an der Tafel an.' : 'gehen zurück zum gemeinsamen Üben – mit Hinweisen.') + ' Das Thema ist noch nicht abgeschlossen.</p>';
        btns = o.status === 'unterricht' ? '<button class="btn primary" data-p1go>Zur Tafel</button>' : '<button class="btn primary" data-p3go>Gemeinsam üben</button><button class="btn" data-p1go>Theorie noch einmal</button>';
      }
      body.innerHTML = '<div class="res-top section"><div class="card" style="text-align:center"><div class="small muted">Bewertung deines Wissens</div><div class="display" style="font-size:52px;font-weight:800;color:' + (o.grade === 'sicher' ? 'var(--green-ink)' : o.grade === 'geuebt' ? 'var(--amber)' : 'var(--red)') + '">' + pct + ' %</div><div>' + chip(id) + '</div></div>' +
        '<div class="card"><h3>Deine Teile</h3><table class="t"><tbody>' + vt.tasks.map(function (t, i) { const s = vt.scores[i] || 0; return '<tr><td>' + esc(t.title) + '</td><td class="n"><span class="chip ' + (s >= 0.999 ? 'green' : s >= 0.5 ? 'amber' : 'red') + '">' + Math.round(s * 100) + ' %</span></td></tr>'; }).join('') + '</tbody></table>' +
        (tips.length ? '<h3 style="margin-top:12px">Das solltest du wiederholen</h3><ul class="small">' + tips.join('') + '</ul>' : '') + '</div></div>' +
        teach(msg + '<div class="row">' + btns + '</div>', o.grade === 'sicher' ? 'ok' : 'warn');
      const on = function (sel, fn) { const b = D.$(sel, body); if (b) b.addEventListener('click', fn); };
      on('[data-back]', function () { const to = r.returnTo; r.returnTo = ''; LS.save(id); location.hash = '#lernen/' + to; });
      on('[data-retest]', function () { view.test = null; draw(); top(); });
      on('[data-p3go]', function () { LS.backToP3(id); view.test = null; draw(); top(); });
      on('[data-p4go]', function () { LS.p4Reset(id); LS.setPhase(id, 4); view.test = null; draw(); top(); });
      on('[data-p1go]', function () { LS.setPhase(id, 1); LS.rec(id).step = 0; LS.save(id); view.test = null; draw(); top(); });
    }

    /* ---------- Andere Erklärung ---------- */
    function alt(kind) {
      const out = D.$('#alt-out', host); if (!out) return;
      const r = LS.rec(id);
      const step = r.phase === 1 ? LS.steps(id)[U.clamp(r.step || 0, 0, LS.steps(id).length - 1)] : null;
      let h = '';
      if (kind === 'beispiel') {
        const t = LS.task(id, 1, Math.floor(Math.random() * 5));
        h = '<p><b>Noch ein Beispiel:</b> ' + t.text + '</p>' + t.parts.map(function (p) { return p.type === 'booking' ? D.bookingTable(p.sol[0]) : '<p><b>' + esc(p.label) + ':</b> ' + esc(C.solutionText(p)) + '</p>'; }).join('') + (t.explain ? '<p class="small">' + t.explain + '</p>' : '');
      } else h = RW.Say.altHtml(les, kind);
      stopReading();
      out.innerHTML = '<div class="board small-board section">' + (kind !== 'beispiel' ? readBtn('alt') : '') + h + '</div>' + (RW.Tutor.available() ? '<div class="row" style="margin-top:8px"><button class="btn small" data-ai>' + (step ? 'KI: genau diese Tafel anders erklären' : 'KI: noch anders erklären') + '</button></div><div class="ai-out"></div>' : '');
      if (kind !== 'beispiel') wireRead(D.$('[data-read="alt"]', out), RW.Say.blocks(h), D.$('.board', out));
      const ai = D.$('[data-ai]', out);
      if (ai) ai.addEventListener('click', function () {
        ai.disabled = true;
        const box = D.$('.ai-out', out);
        const style = { einfach: 'ganz einfach, wie für jemanden ohne Vorwissen', alltag: 'mit einem Beispiel aus dem Alltag eines Schülers', tabelle: 'mit einer kleinen Tabelle (Text)', visuell: 'mit einem einfachen Bild in Worten (z. B. T-Konto oder Zeitstrahl)', schritte: 'in nummerierten kleinen Schritten', beispiel: 'mit einem anderen Zahlenbeispiel und Buchungssatz' }[kind];
        const what = step ? step.t + ': ' + strip(step.h) : T.title + ': ' + strip(T.simple) + ' ' + strip(T.rule);
        box.innerHTML = '<div class="msg ai">Denke nach …</div>';
        RW.Tutor.ask([{ role: 'user', content: 'Ich habe diesen Teil aus dem Unterricht noch nicht verstanden. Erkläre ihn mir bitte noch einmal ' + style + '. Bleib genau bei den Regeln aus meinem Unterricht, erfinde keine neuen Regeln. Teil: "' + what.slice(0, 1800) + '"' }], { topic: T },
          function (u) { D.$('.msg', box).textContent = u.text || 'Denke nach …'; })
          .then(function (txt) { D.$('.msg', box).textContent = txt || 'Keine Antwort.'; ai.disabled = false; });
      });
    }

    draw();
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
