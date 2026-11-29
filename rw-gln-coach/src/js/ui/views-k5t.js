/* RW GLN Coach – Klausurtrainer Kapitel 5 (Startseite).
 * #klausur · #klausur/thema/<id> (einfach erklärt, Schritt für Schritt) · #klausur/regeln · #klausur/buchen[/<id>]
 * #klausur/aufgaben/<id>[/<nr>] (3 einfach, 3 mittel, 2 Prüfung) · #klausur/pruefung[/<aufgabe>] · #klausur/wdh · #klausur/sim · #klausur/plan */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, T = RW.K5T, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  let tick = null;
  V.k5tStop = function () { clearInterval(tick); tick = null; };
  function strip(h) { return RW.Course.strip(h); }
  function topicName(id) { const t = RW.Topics.byId[id]; return t ? t.ch + ' ' + t.title : id; }
  function prioChip(id) { const p = T.prio(id); return '<span class="chip ' + (p === 'hoch' ? 'red' : p === 'mittel' ? 'amber' : '') + '">' + (p === 'hoch' ? 'sehr prüfungsrelevant' : p === 'mittel' ? 'prüfungsrelevant' : 'Theorie / selten') + '</span>'; }
  function yearsChips(id) { const s = T.sources(id); return s.years.map(function (y) { return '<span class="chip blue">' + y + '</span>'; }).join(' ') || '<span class="small muted">keine Prüfungsaufgabe</span>'; }
  function head(title, sub, back) { return '<div class="page-head k5t-head"><div>' + (back ? '<div class="small muted"><a href="' + back + '">← Klausurtrainer</a></div>' : '') + '<h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>'; }
  function fmt(ms) { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function readBtn(key) { return '<button type="button" class="btn small read-btn" data-read="' + key + '"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg><span>Vorlesen</span></button>'; }

  /* ================= BUCHUNGSSATZ VERSTEHEN (6 Schritte) ================= */
  function bookingExplain(task, p, stepwise) {
    const sol = (p.sol && p.sol[0]) || [];
    const S = sol.filter(function (l) { return l[0] === 'S'; }), H = sol.filter(function (l) { return l[0] === 'H'; });
    const sum = U.sum(S, function (l) { return l[2]; });
    const info = function (l) { return T.accountInfo(l[1], l[0]); };
    const line = function (l) { const a = info(l); return '<li><b>' + esc(a.nr) + ' ' + esc(a.name) + '</b> <span class="tnum">' + U.eur(l[2]) + '</span></li>'; };
    const steps = [
      ['1. Was ist passiert?', '<p>' + esc(strip(task.text)) + (p.label ? ' <span class="muted">(' + esc(p.label) + ')</span>' : '') + '</p>'],
      ['2. Welche Konten sind betroffen?', sol.length ? '<ul class="bx-acc">' + sol.map(function (l) { const a = info(l); return '<li><b>' + esc(a.nr) + ' ' + esc(a.name) + '</b><span>' + esc(a.kind) + ' · <b>' + esc(a.what) + '</b></span></li>'; }).join('') + '</ul>' : '<p>Kein Konto: Hier ist <b>keine Buchung</b> nötig.</p>'],
      ['3. Was steht im Soll? (links)', S.length ? '<ul class="bx-l">' + S.map(line).join('') + '</ul>' : '<p class="muted">–</p>'],
      ['4. Was steht im Haben? (rechts)', H.length ? '<ul class="bx-l">' + H.map(line).join('') + '</ul>' : '<p class="muted">–</p>'],
      ['5. Warum?', sol.length ? '<ul class="bx-l">' + sol.map(function (l) { const a = info(l); return '<li><b>' + esc(a.name) + '</b> ins ' + (l[0] === 'S' ? 'Soll' : 'Haben') + ': ' + esc(a.why || a.what) + '.</li>'; }).join('') + '</ul>' : '<p>Es fließt kein Wert, der gebucht werden muss.</p>'],
      ['6. Der Buchungssatz', sol.length ? D.bookingTable(sol) + '<p class="small">Kontrolle: Soll = Haben = <b>' + U.eur(sum) + '</b> ✓</p>' : '<p><b>Keine Buchung.</b></p>']];
    return '<div class="bx' + (stepwise ? ' stepwise' : '') + '">' + steps.map(function (s, i) { return '<div class="bx-s"' + (stepwise && i > 0 ? ' hidden' : '') + '><div class="bx-h">' + s[0] + '</div>' + s[1] + '</div>'; }).join('') +
      (stepwise ? '<div class="row"><button type="button" class="btn primary" data-bx-next>Nächster Schritt</button><button type="button" class="btn ghost" data-bx-all>Alles zeigen</button></div>' : '') + '</div>';
  }
  function wireBx(root) {
    D.$$('.bx.stepwise', root).forEach(function (bx) {
      const nx = D.$('[data-bx-next]', bx), all = D.$('[data-bx-all]', bx);
      const show = function (n) { const hid = D.$$('.bx-s[hidden]', bx); for (let i = 0; i < n && i < hid.length; i++) hid[i].hidden = false; if (!D.$$('.bx-s[hidden]', bx).length) { nx.hidden = true; all.hidden = true; } };
      nx.addEventListener('click', function () { show(1); });
      all.addEventListener('click', function () { show(99); });
    });
  }
  /** vollständiger Lösungsweg einer Aufgabe (Gedankenschritte, Buchungssätze, Ergebnisse) */
  function solutionHTML(task, stepwise) {
    let h = '';
    if (task.hints && task.hints.length) h += '<ol class="flow small">' + task.hints.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    task.parts.forEach(function (p) {
      if (p.type === 'booking') h += bookingExplain(task, p, stepwise);
      else if (p.type === 'number') h += '<p><b>' + esc(p.label) + ':</b> <span class="tnum">' + U.num(p.answer, p.dec === undefined ? 2 : p.dec) + (p.unit === undefined ? ' €' : p.unit ? ' ' + esc(p.unit) : '') + '</span></p>';
      else if (p.type === 'choice') h += '<p><b>' + esc(p.label) + ':</b> ' + esc(Array.isArray(p.answer) ? p.answer.map(function (i) { return p.options[i]; }).join(', ') : p.options[p.answer]) + '</p>';
      else if (p.type === 'text') h += '<p><b>' + esc(p.label) + ':</b> ' + esc(p.model || '') + '</p>';
    });
    if (task.explain) h += '<div class="notice blue"><b>Warum?</b> ' + task.explain + '</div>';
    return h;
  }

  /* ================= LERNPLAN MIT TIMER ================= */
  function planHTML(compact) {
    const days = T.planDays(), run = T.state().run;
    return days.map(function (d) {
      const pr = T.dayProgress(d);
      return '<div class="card k5t-day"><div class="spread"><h3>' + d.day + ' · ' + Math.round(pr.min / 60 * 10) / 10 + ' h</h3><span class="small muted">' + Math.round(pr.done) + ' von ' + pr.min + ' min erledigt</span></div>' + D.bar(pr.pct) +
        '<ol class="k5t-blocks">' + d.blocks.map(function (b) {
          const bs = T.blockState(b.id), active = run && run.id === b.id, left = b.min * 60000 - T.spent(b.id);
          return '<li class="' + (bs.done ? 'done' : active ? 'active' : '') + '" data-block="' + b.id + '"><div class="k5t-bl"><a href="' + b.link + '">' + esc(b.title) + '</a><span class="small muted">' + b.min + ' min' + (T.spent(b.id) > 0 && !bs.done ? ' · noch <span class="tnum" data-left="' + b.id + '">' + fmt(left) + '</span>' : '') + '</span></div>' +
            '<div class="row k5t-bb">' + (bs.done ? '<span class="chip green">✓ erledigt</span><button class="btn small ghost" data-undo="' + b.id + '">zurück</button>' : (active ? '<button class="btn small" data-pause>Pause</button>' : '<button class="btn small primary" data-start="' + b.id + '">Start</button>') + '<button class="btn small" data-done="' + b.id + '">Fertig</button>') + '</div></li>';
        }).join('') + '</ol>' + (d.optional && d.optional.length && !compact ? '<p class="small muted">Falls Zeit übrig ist: ' + d.optional.map(function (id) { return '<a href="#klausur/thema/' + id + '">' + esc(topicName(id)) + '</a>'; }).join(' · ') + '</p>' : '') + '</div>';
    }).join('');
  }
  function wirePlan(host, rerender) {
    D.$$('[data-start]', host).forEach(function (b) { b.addEventListener('click', function () { T.startBlock(b.getAttribute('data-start')); rerender(); }); });
    D.$$('[data-pause]', host).forEach(function (b) { b.addEventListener('click', function () { T.pauseBlock(); rerender(); }); });
    D.$$('[data-done]', host).forEach(function (b) { b.addEventListener('click', function () { T.doneBlock(b.getAttribute('data-done')); rerender(); }); });
    D.$$('[data-undo]', host).forEach(function (b) { b.addEventListener('click', function () { T.doneBlock(b.getAttribute('data-undo'), false); rerender(); }); });
    V.k5tStop();
    tick = setInterval(function () {
      const run = T.state().run, tm = document.getElementById('k5t-timer');
      if (!document.body.contains(host)) { V.k5tStop(); return; }
      if (run) {
        const b = [].concat.apply([], T.planDays().map(function (d) { return d.blocks; })).filter(function (x) { return x.id === run.id; })[0];
        const left = b ? b.min * 60000 - T.spent(run.id) : 0;
        if (tm) { tm.textContent = fmt(Math.abs(left)); tm.classList.toggle('over', left < 0); }
        D.$$('[data-left="' + run.id + '"]', host).forEach(function (e) { e.textContent = fmt(left); });
      }
    }, 1000);
  }
  function timerCard() {
    const run = T.state().run, days = T.planDays();
    const all = [].concat.apply([], days.map(function (d) { return d.blocks; }));
    const cur = run ? all.filter(function (b) { return b.id === run.id; })[0] : all.filter(function (b) { return !T.blockState(b.id).done; })[0];
    if (!cur) return '<div class="card k5t-now"><b>Alles erledigt! 🎉</b> Mach zum Abschluss noch eine Prüfungssimulation.</div>';
    const left = cur.min * 60000 - T.spent(cur.id);
    return '<div class="card k5t-now"><div><div class="small muted">' + (run ? 'Läuft gerade' : 'Als Nächstes') + '</div><b>' + esc(cur.title) + '</b></div><span class="k5t-timer tnum' + (left < 0 ? ' over' : '') + '" id="k5t-timer">' + fmt(Math.abs(left)) + '</span>' +
      '<div class="row">' + (run ? '<button class="btn" data-pause>Pause</button>' : '<button class="btn primary" data-start="' + cur.id + '">Start</button>') + '<a class="btn" href="' + cur.link + '">Öffnen</a><button class="btn ghost" data-done="' + cur.id + '">Fertig</button></div></div>';
  }

  /* ================= STARTSEITE ================= */
  const AREAS = [['thema', '1', 'Kapitel 5 einfach erklärt', 'Jedes Thema Schritt für Schritt, mit Alltagsbeispiel und kleinen Zahlen.'], ['regeln', '2', 'Wichtigste Regeln und Merksätze', 'Alle Regeln, Formeln und typischen Fehler auf einen Blick.'],
    ['buchen', '3', 'Buchungssätze verstehen', 'Was passiert? Welche Konten? Soll, Haben, warum?'], ['aufgaben', '4', 'Einfache Übungsaufgaben', 'Je Thema 3 einfache und 3 mittlere Aufgaben.'],
    ['pruefung', '5', 'Prüfungsaufgaben', 'Original-Aufgaben aus den Abschlussprüfungen 2023–2025 und FOS 2014/2015.'], ['wdh', '6', 'Schwierige Aufgaben wiederholen', 'Alles, was du falsch hattest – bis es sitzt.'], ['sim', '7', 'Prüfungssimulation', 'Wie in der Klausur: Zeit, Punkte, keine Hilfen.']];
  function home(host) {
    const tops = T.topics(), left = T.daysLeft(), err = errorsK5();
    host.innerHTML = '<div class="k5t">' + head('Klausurtrainer Kapitel 5', 'Jahresabschluss · Klausur am Dienstag, 1. Dezember' + (left > 0 ? ' · noch <b>' + left + (left === 1 ? ' Tag' : ' Tage') + '</b>' : left === 0 ? ' · <b>heute</b>' : '') + '. Ziel: Aufgaben aus Kapitel 5 selbstständig lösen.') +
      timerCard() +
      '<div class="k5t-areas section">' + AREAS.map(function (a) { return '<a class="card k5t-area" href="#klausur/' + (a[0] === 'thema' ? 'thema/' + tops[0].id : a[0] === 'aufgaben' ? 'aufgaben/' + tops[0].id : a[0]) + '"><span class="k5t-num">' + a[1] + '</span><span><b>' + a[2] + '</b><span class="small muted">' + a[3] + '</span></span></a>'; }).join('') + '</div>' +
      '<div class="section spread"><h2>Deine 12 Themen – wichtigste zuerst</h2><a class="small" href="#klausur/plan">Lernplan</a></div>' +
      '<div class="k5t-topics">' + tops.map(function (t) {
        const pr = T.setProgress(t.id), e = err.byTopic[t.id] || 0;
        return '<div class="card k5t-topic"><div class="k5t-tt"><span class="k5t-ch">' + esc(t.ch) + '</span><b>' + esc(t.title) + '</b></div><div class="row small">' + prioChip(t.id) + yearsChips(t.id) + '</div>' +
          '<div class="small muted">Aufgaben: ' + pr.done + ' von 8 · richtig ' + pr.ok + (e ? ' · <span class="red-t">' + e + ' Fehler offen</span>' : '') + '</div>' + D.bar(pr.done / pr.total) +
          '<div class="row"><a class="btn small" href="#klausur/thema/' + t.id + '">Verstehen</a><a class="btn small primary" href="#klausur/aufgaben/' + t.id + '">Aufgaben</a></div></div>';
      }).join('') + '</div>' +
      '<div class="section"><h2>Lernplan</h2></div>' + planHTML(true) +
      '<p class="small muted section">Alle bisherigen Bereiche (Videos, Unterricht, Karteikarten, Lernplan, GLN-Simulation) findest du weiter im Menü. Deine gespeicherten Daten bleiben erhalten.</p></div>';
    wirePlan(host, function () { home(host); });
  }
  function errorsK5() {
    const errs = St.state.errors.filter(function (e) { return /^lg5-/.test(e.topic || ''); });
    const byTopic = {}, byType = {};
    errs.forEach(function (e) { byTopic[e.topic] = (byTopic[e.topic] || 0) + 1; e.types.forEach(function (t) { byType[t] = (byType[t] || 0) + 1; }); });
    return { list: errs, byTopic: byTopic, byType: byType };
  }

  /* ================= 1 · EINFACH ERKLÄRT ================= */
  function explainSteps(id) {
    const T0 = RW.Topics.byId[id], les = RW.Lessons[id] || { alt: {}, mistakes: [], terms: [] }, N = RW.Narration[id] || {}, Y = RW.Say;
    const sc = RW.Course.chapter(id, 'basic'), scene = function (k) { return (sc.filter(function (x) { return x.key === k; })[0] || {}).lines || []; };
    const out = [];
    out.push({ t: 'Worum geht es?', html: '<p class="v-lead">' + T0.simple + '</p>', lines: scene('meaning') });
    ['alltag', 'einfach'].forEach(function (k) { const h = Y.altHtml(les, k); if (h) out.push({ t: k === 'alltag' ? 'Wie im Alltag' : 'Ganz einfach gesagt', html: h, lines: Y.blocks(h) }); });
    if (les.terms && les.terms.length) out.push({ t: 'Die wichtigen Wörter', html: '<dl class="k5t-terms">' + les.terms.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>', lines: scene('terms') });
    out.push({ t: 'Die Regel', html: (N.rule ? '<p>' + esc(N.rule) + '</p>' : '') + '<div class="rule">' + T0.rule + '</div>' + (N.formulas && N.formulas.length ? '<ul class="k5t-formulas">' + N.formulas.map(function (f) { return '<li>' + esc(f[0]) + '</li>'; }).join('') + '</ul>' : ''), lines: scene('rule') });
    const sh = Y.altHtml(les, 'schritte'); if (sh) out.push({ t: 'So gehst du vor', html: sh, lines: Y.blocks(sh) });
    out.push({ t: 'Beispiel mit kleinen Zahlen', example: true });
    if (les.mistakes && les.mistakes.length) out.push({ t: 'Aufpassen: typische Fehler', html: '<ul>' + les.mistakes.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>', lines: scene('mistakes') });
    return out;
  }
  function thema(host, id, stepArg) {
    if (!RW.Topics.byId[id] || T.TOPIC_IDS.indexOf(id) < 0) id = T.topics()[0].id;
    const steps = explainSteps(id), seen = T.state().seen;
    let i = Math.max(0, Math.min(steps.length - 1, +stepArg || 0));
    const vids = RW.K5 ? RW.K5.videos.filter(function (v) { return v.topic === id; }) : [];
    const tabs = T.topics().map(function (t) { return '<a class="chip' + (t.id === id ? ' blue' : '') + '" href="#klausur/thema/' + t.id + '">' + esc(t.ch) + '</a>'; }).join(' ');
    function draw() {
      const s = steps[i];
      let body = s.html || '';
      if (s.example) {
        const set = T.set(id), it = set.filter(function (x) { return x.src === 'gen'; })[0] || set[0];
        const task = T.make(it);
        body = '<div class="task-text">' + task.text + '</div><p class="small muted">So rechnest du das – Schritt für Schritt:</p>' + solutionHTML(task, true);
      }
      host.innerHTML = '<div class="k5t">' + head(topicName(id), prioChip(id) + ' ' + yearsChips(id), '#klausur') + '<div class="row small k5t-tabs">' + tabs + '</div>' +
        '<div class="card section k5t-step"><div class="spread"><span class="small muted">Schritt ' + (i + 1) + ' von ' + steps.length + '</span><span class="sdots">' + steps.map(function (_, j) { return '<i class="' + (j < i ? 'd' : j === i ? 'c' : '') + '"></i>'; }).join('') + '</span></div>' +
        '<h2>' + esc(s.t) + '</h2>' + (s.lines && s.lines.length ? readBtn('step') : '') + '<div class="k5t-body">' + body + '</div>' +
        '<div class="row section"><button class="btn" data-prev' + (i === 0 ? ' disabled' : '') + '>Zurück</button><span class="grow"></span>' + (i < steps.length - 1 ? '<button class="btn primary" data-next>Weiter</button>' : '<a class="btn primary" href="#klausur/aufgaben/' + id + '">Jetzt du: Aufgaben lösen</a>') + '</div></div>' +
        '<div class="row section"><a class="btn small" href="#klausur/aufgaben/' + id + '">Direkt zu den Aufgaben</a><a class="btn small" href="#klausur/buchen/' + id + '">Buchungssätze verstehen</a>' + (vids.length ? '<a class="btn small ghost" href="#k5/' + vids[0].id + '">Video ' + esc(vids[0].nr) + '</a>' : '') + '<a class="btn small ghost" href="#lernen/' + id + '">Ausführlicher Unterricht</a></div></div>';
      D.$('[data-prev]', host).addEventListener('click', function () { i--; draw(); window.scrollTo(0, 0); });
      const nx = D.$('[data-next]', host); if (nx) nx.addEventListener('click', function () { i++; draw(); window.scrollTo(0, 0); });
      wireBx(host);
      if (s.lines && s.lines.length && V.readAloud) V.readAloud(D.$('[data-read="step"]', host), s.lines, D.$('.k5t-body', host));
      seen[id] = Math.max(seen[id] || 0, i + 1); St.touch();
    }
    draw();
  }

  /* ================= 2 · REGELN ================= */
  function regeln(host) {
    host.innerHTML = '<div class="k5t">' + head('Wichtigste Regeln und Merksätze', 'Die wichtigsten Themen zuerst. Tipp: Lies jede Regel laut und sag ein Beispiel dazu.', '#klausur') +
      T.topics().map(function (t) {
        const les = RW.Lessons[t.id] || {}, N = RW.Narration[t.id] || {};
        return '<div class="card section"><div class="spread"><h3>' + esc(t.ch + ' ' + t.title) + '</h3>' + prioChip(t.id) + '</div><div class="rule">' + t.rule + '</div>' +
          (N.formulas && N.formulas.length ? '<p class="small"><b>Formeln:</b> ' + N.formulas.map(function (f) { return esc(f[0]); }).join(' · ') + '</p>' : '') +
          (les.mistakes && les.mistakes.length ? '<details><summary class="small"><b>Typische Fehler</b></summary><ul class="small">' + les.mistakes.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></details>' : '') +
          '<div class="row"><a class="btn small" href="#klausur/thema/' + t.id + '">Einfach erklärt</a><a class="btn small primary" href="#klausur/aufgaben/' + t.id + '">Üben</a></div></div>';
      }).join('') + '</div>';
  }

  /* ================= 3 · BUCHUNGSSÄTZE VERSTEHEN ================= */
  function bookingGens(id) { return RW.Gen.forTopic(id).filter(function (g) { try { return RW.Gen.make(g, 1, 7).parts.some(function (p) { return p.type === 'booking' && p.sol && p.sol[0] && p.sol[0].length; }); } catch (e) { return false; } }); }
  function buchen(host, id) {
    const tops = T.topics().filter(function (t) { return bookingGens(t.id).length; });
    if (!id || !tops.some(function (t) { return t.id === id; })) id = tops[0].id;
    const gens = bookingGens(id);
    let seed = Math.floor(Math.random() * 2e9) + 1, lv = 1, mode = 'zeigen';
    function draw() {
      const g = gens[seed % gens.length], task = RW.Gen.make(g, Math.min(lv, Math.max.apply(null, RW.Gen.REG[g].levels || [3])), seed);
      host.innerHTML = '<div class="k5t">' + head('Buchungssätze verstehen', 'Erst verstehen, was passiert – dann buchen. Immer in 6 Schritten.', '#klausur') +
        '<div class="row small k5t-tabs">' + tops.map(function (t) { return '<a class="chip' + (t.id === id ? ' blue' : '') + '" href="#klausur/buchen/' + t.id + '">' + esc(t.ch + ' ' + t.short) + '</a>'; }).join(' ') + '</div>' +
        '<div class="card section"><div class="spread"><b>' + esc(RW.Gen.REG[g].title) + '</b><div class="row"><select id="bx-lv" aria-label="Schwierigkeit"><option value="1"' + (lv === 1 ? ' selected' : '') + '>einfach</option><option value="2"' + (lv === 2 ? ' selected' : '') + '>mittel</option><option value="3"' + (lv === 3 ? ' selected' : '') + '>Prüfung</option></select>' +
        '<button class="btn small" data-new>Neues Beispiel</button></div></div>' +
        '<div class="row section"><button class="btn small' + (mode === 'zeigen' ? ' primary' : '') + '" data-mode="zeigen">Schritt für Schritt zeigen</button><button class="btn small' + (mode === 'selbst' ? ' primary' : '') + '" data-mode="selbst">Selbst buchen</button></div>' +
        '<div id="bx-box" class="section"></div></div></div>';
      const box = D.$('#bx-box', host);
      if (mode === 'zeigen') { box.innerHTML = '<div class="task-text">' + task.text + '</div>' + task.parts.filter(function (p) { return p.type === 'booking'; }).map(function (p) { return bookingExplain(task, p, true); }).join(''); wireBx(box); }
      else runTask(box, task, { topic: id, itemId: 'g:' + g, after: true });
      D.$('[data-new]', host).addEventListener('click', function () { seed = Math.floor(Math.random() * 2e9) + 1; draw(); });
      D.$('#bx-lv', host).addEventListener('change', function () { lv = +this.value; draw(); });
      D.$$('[data-mode]', host).forEach(function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-mode'); draw(); }); });
    }
    draw();
  }

  /* ================= AUFGABE LÖSEN (gemeinsam für 4, 5, 3) ================= */
  /** Aufgabe zeigen → selbst antworten → prüfen → Fehler erklärt → vollständiger Lösungsweg → ähnliche Aufgabe */
  function runTask(box, task, o) {
    const wrap = document.createElement('div'); box.innerHTML = ''; box.appendChild(wrap);
    const after = document.createElement('div'); after.className = 'k5t-after'; box.appendChild(after);
    RW.TaskView.mount(wrap, task, {
      nextLabel: o.nextLabel || 'Weiter', onNext: o.onNext || null,
      onDone: function (res) {
        St.record({ itemId: o.itemId || null, topic: o.topic, level: task.level || 1, score: res.score, hints: res.hints, revealed: res.revealed, title: task.title, results: res.results });
        if (o.onResult) o.onResult(res);
        const ok = res.score >= 0.999 && !res.revealed;
        after.innerHTML = '<div class="card section ' + (ok ? 'k5t-ok' : 'k5t-bad') + '"><b>' + (ok ? '✓ Richtig gelöst!' : 'Schau dir den Lösungsweg genau an:') + '</b>' +
          '<details' + (ok ? '' : ' open') + ' class="section"><summary><b>Vollständiger Lösungsweg</b></summary>' + solutionHTML(task, false) + '</details>' +
          '<div class="row section"><button class="btn primary" data-sim>Ähnliche Aufgabe üben</button>' + (o.nextHref ? '<a class="btn" href="' + o.nextHref + '">Nächste Aufgabe →</a>' : '') + '</div></div>';
        D.$('[data-sim]', after).addEventListener('click', function () {
          const t2 = o.similar ? o.similar() : null; if (!t2) return;
          runTask(box, t2, Object.assign({}, o, { onResult: null, nextLabel: o.nextLabel }));
          box.scrollIntoView({ block: 'start' });
        });
      }
    });
  }

  /* ================= 4 · AUFGABEN JE THEMA (3 einfach, 3 mittel, 2 Prüfung) ================= */
  function aufgaben(host, id, nrArg) {
    if (!RW.Topics.byId[id] || T.TOPIC_IDS.indexOf(id) < 0) id = T.topics()[0].id;
    const set = T.set(id), sets = T.state().sets[id] || {};
    let i = nrArg !== undefined && nrArg !== '' ? Math.max(0, Math.min(set.length - 1, +nrArg)) : (function () { for (let k = 0; k < set.length; k++) if (!(sets[k] && sets[k].done)) return k; return 0; })();
    const it = set[i], task = T.make(it);
    host.innerHTML = '<div class="k5t">' + head('Aufgaben: ' + topicName(id), prioChip(id) + ' · Erst selbst lösen, dann prüfen. Die Lösung kommt erst danach.', '#klausur') +
      '<div class="row small k5t-tabs">' + T.topics().map(function (t) { const p = T.setProgress(t.id); return '<a class="chip' + (t.id === id ? ' blue' : '') + '" href="#klausur/aufgaben/' + t.id + '">' + esc(t.ch) + ' ' + p.done + '/8</a>'; }).join(' ') + '</div>' +
      '<ol class="k5t-set section">' + set.map(function (x, k) { const r = sets[k]; return '<li class="' + (k === i ? 'cur ' : '') + (r && r.done ? (r.ok ? 'ok' : 'bad') : '') + '"><a href="#klausur/aufgaben/' + id + '/' + k + '"><span>' + (r && r.done ? (r.ok ? '✓' : '✗') : k + 1) + '</span>' + esc(x.label) + '</a></li>'; }).join('') + '</ol>' +
      '<div id="k5t-task" class="section"></div><p class="small muted">Tipp: Nicht verstanden? <a href="#klausur/thema/' + id + '">Erst „einfach erklärt“ ansehen</a> oder <a href="#klausur/buchen/' + id + '">Buchungssätze Schritt für Schritt</a>.</p></div>';
    runTask(D.$('#k5t-task', host), task, {
      topic: id, itemId: T.key(it), nextHref: i < set.length - 1 ? '#klausur/aufgaben/' + id + '/' + (i + 1) : '#klausur',
      nextLabel: i < set.length - 1 ? 'Nächste Aufgabe' : 'Zum Klausurtrainer', onNext: function () { location.hash = i < set.length - 1 ? '#klausur/aufgaben/' + id + '/' + (i + 1) : '#klausur'; },
      onResult: function (res) { T.markSet(id, i, res.score >= 0.999 && !res.revealed); },
      similar: function () { return T.similar(it); }
    });
  }

  /* ================= 5 · PRÜFUNGSAUFGABEN ================= */
  function pruefung(host, taskId) {
    const list = RW.Tasks.list.filter(function (t) { return t.exam && T.TOPIC_IDS.indexOf(t.topic) >= 0; });
    if (taskId && RW.Tasks.byId[taskId]) {
      const t0 = RW.Tasks.byId[taskId], idx = list.indexOf(t0), next = list[idx + 1];
      host.innerHTML = '<div class="k5t">' + head(t0.title, esc(t0.source) + ' · ' + esc(topicName(t0.topic)), '#klausur/pruefung') + '<div id="k5t-task"></div></div>';
      runTask(D.$('#k5t-task', host), T.make({ src: 'orig', id: taskId }), { topic: t0.topic, itemId: 't:' + taskId, nextHref: next ? '#klausur/pruefung/' + next.id : '#klausur/pruefung', nextLabel: 'Nächste Prüfungsaufgabe',
        onNext: function () { location.hash = next ? '#klausur/pruefung/' + next.id : '#klausur/pruefung'; }, similar: function () { return T.similar({ src: 'orig', id: taskId }); } });
      return;
    }
    const groups = {};
    list.forEach(function (t) { const m = String(t.source).match(/(20\d\d)/), g = /Saarland/.test(t.source) ? 'Abschlussprüfung ' + (m ? m[1] : '') : m ? 'FOS-Prüfung ' + m[1] : 'Lehrer-Material'; (groups[g] = groups[g] || []).push(t); });
    const order = Object.keys(groups).sort(function (a, b) { const ya = +(a.match(/\d{4}/) || [0])[0], yb = +(b.match(/\d{4}/) || [0])[0]; return yb - ya; });
    host.innerHTML = '<div class="k5t">' + head('Prüfungsaufgaben', list.length + ' Original-Aufgaben zum Jahresabschluss. So kommen sie in der Klausur dran.', '#klausur') +
      order.map(function (g) {
        return '<div class="card section"><h3>' + esc(g) + '</h3><ul class="plain k5t-ex">' + groups[g].map(function (t) {
          const it = St.state.items['t:' + t.id];
          return '<li class="spread"><a href="#klausur/pruefung/' + t.id + '">' + esc(t.title) + '</a><span class="row small"><span class="chip">' + esc(RW.Topics.byId[t.topic].ch) + '</span>' + (it ? '<span class="chip green">bearbeitet</span>' : '') + '</span></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div>';
  }

  /* ================= 6 · WIEDERHOLEN ================= */
  function wdh(host) {
    const e = errorsK5(), items = [], seen = {};
    e.list.slice().reverse().forEach(function (x) {
      if (!x.item || seen[x.item]) return; seen[x.item] = 1;
      const p = x.item.split(':'), k = p[0], rest = p.slice(1).join(':');
      if (k === 'g' && RW.Gen.REG[rest]) items.push({ t: 'gen', gid: rest, level: 'auto' });
      else if (k === 't' && RW.Tasks.byId[rest]) items.push({ t: 'orig', id: rest });
    });
    RW.Session.review(40).forEach(function (it) { const top = it.t === 'gen' ? RW.Gen.REG[it.gid].topic : it.t === 'orig' ? RW.Tasks.byId[it.id].topic : ''; const key = (it.t === 'gen' ? 'g:' + it.gid : 't:' + it.id); if (/^lg5-/.test(top) && !seen[key]) { seen[key] = 1; items.push(it); } });
    const types = Object.keys(e.byType).sort(function (a, b) { return e.byType[b] - e.byType[a]; }).slice(0, 6);
    const topics = Object.keys(e.byTopic).sort(function (a, b) { return e.byTopic[b] - e.byTopic[a]; });
    host.innerHTML = '<div class="k5t">' + head('Schwierige Aufgaben wiederholen', items.length ? items.length + ' Aufgaben, die du falsch hattest oder die fällig sind – mit neuen Zahlen.' : 'Noch keine Fehler in Kapitel 5 gespeichert. Löse zuerst ein paar Aufgaben.', '#klausur') +
      (items.length ? '<button class="btn primary" id="k5t-go">Wiederholung starten (' + Math.min(items.length, 15) + ' Aufgaben)</button>' : '<a class="btn primary" href="#klausur/aufgaben/' + T.topics()[0].id + '">Zu den Aufgaben</a>') +
      (types.length ? '<div class="card section"><h3>Deine häufigsten Fehler</h3><ul>' + types.map(function (t) { return '<li><b>' + e.byType[t] + '×</b> ' + esc((RW.Exam.TIPS || {})[t] || t) + '</li>'; }).join('') + '</ul></div>' : '') +
      (topics.length ? '<div class="card section"><h3>Diese Themen solltest du noch üben</h3><ul class="plain">' + topics.map(function (t) { return '<li class="spread"><a href="#klausur/thema/' + t + '">' + esc(topicName(t)) + '</a><span class="row small"><span class="chip red">' + e.byTopic[t] + ' Fehler</span><a class="btn small" href="#klausur/aufgaben/' + t + '">Üben</a></span></li>'; }).join('') + '</ul></div>' : '') + '</div>';
    const go = D.$('#k5t-go', host); if (go) go.addEventListener('click', function () { RW.Session.start({ title: 'Kapitel 5 wiederholen', items: items.slice(0, 15), back: '#klausur/wdh' }); });
  }

  /* ================= 7 · PRÜFUNGSSIMULATION ================= */
  function sim(host) {
    const last = (St.state.exams || []).slice(-3).reverse();
    host.innerHTML = '<div class="k5t">' + head('Prüfungssimulation Kapitel 5', 'Wie in der Klausur: Aufgaben in gemischter Reihenfolge, Zeitmessung, keine Hinweise und keine Lösungen bis zur Abgabe. Danach: Punkte, Note, deine Fehler mit Lösung und welche Themen du noch lernen musst.', '#klausur') +
      '<div class="grid g2"><div class="card"><h3>Kurz-Prüfung</h3><p class="small">4 Aufgaben · 30 Minuten · gemischt (Original + neu)</p><button class="btn primary" data-sim="mini">Starten</button></div>' +
      '<div class="card"><h3>Volle Prüfung Kapitel 5</h3><p class="small">10 Aufgaben aus allen Themen · 90 Minuten · gemischt</p><button class="btn primary" data-sim="voll">Starten</button></div></div>' +
      (last.length ? '<div class="card section"><h3>Deine letzten Simulationen</h3><ul class="plain">' + last.map(function (x) { return '<li class="spread"><span>' + U.fmtDate(new Date(x.ts)) + '</span><b>' + Math.round(x.percent) + ' % · Note ' + esc(x.grade || '') + '</b></li>'; }).join('') + '</ul><a class="small" href="#gln">Alle Ergebnisse und Auswertungen</a></div>' : '') + '</div>';
    D.$$('[data-sim]', host).forEach(function (b) { b.addEventListener('click', function () { const mini = b.getAttribute('data-sim') === 'mini'; V.glnStart({ size: mini ? 'mini' : 'voll', level: 'mix', mode: 'gemischt', minutes: mini ? 30 : 90, shuffle: true }); }); });
  }

  /* ================= ROUTER ================= */
  V.klausur = function (host, sub, a, b) {
    host.classList.add('k5t-host');
    if (!sub) return home(host);
    if (sub === 'thema') return thema(host, a, b);
    if (sub === 'regeln') return regeln(host);
    if (sub === 'buchen') return buchen(host, a);
    if (sub === 'aufgaben') return aufgaben(host, a, b);
    if (sub === 'pruefung') return pruefung(host, a);
    if (sub === 'wdh') return wdh(host);
    if (sub === 'sim') return sim(host);
    if (sub === 'plan') { host.innerHTML = '<div class="k5t">' + head('Lernplan bis zur Klausur', 'Sonntag 2 Stunden, Montag gut 4½ Stunden – die wichtigsten Prüfungsthemen zuerst. Starte einen Block, dann läuft die Zeit mit.', '#klausur') + timerCard() + planHTML(false) + '</div>'; wirePlan(host, function () { V.klausur(host, 'plan'); }); return; }
    home(host);
  };
  V.k5tBookingExplain = bookingExplain; // für Tests
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
