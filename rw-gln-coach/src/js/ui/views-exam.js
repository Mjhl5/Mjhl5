/* RW GLN Coach – Ansichten: GLN-Simulation, KI-Tutor, Optionen (Notenschlüssel, Daten, eigene Aufgaben, Materialien) */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  const G = { exam: null, views: null, timer: null, end: 0, result: null };

  /* ================= GLN-SIMULATION ================= */
  V.gln = function (host) {
    if (G.exam) return running(host);
    if (G.result) return result(host);
    const s = St.state, key = s.settings.gradeKey.slice().sort(function (a, b) { return b.min - a.min; });
    host.innerHTML = '<div class="page-head"><div><h1>GLN-Prüfungssimulation</h1><p>Wie in der echten Prüfung: Zeitlimit, keine Hinweise, keine Rückmeldung bis zur Abgabe. Danach bekommst du Punkte, Note, deine Fehler mit Lösung und einen Plan, was du bis zur nächsten Prüfung verbessern solltest.</p></div></div>' +
      '<form class="card grid g4" id="ex-f"><div class="field"><label class="f" for="ex-size">Umfang</label><select id="ex-size"><option value="voll">Volle GLN (10 Aufgaben)</option><option value="mini">Mini-Prüfung (4 Aufgaben)</option></select></div>' +
      '<div class="field"><label class="f" for="ex-lv">Schwierigkeit</label><select id="ex-lv"><option value="mix">gemischt (prüfungsnah)</option><option value="1">leicht</option><option value="2">mittel</option><option value="3">schwer</option></select></div>' +
      '<div class="field"><label class="f" for="ex-mode">Aufgaben</label><select id="ex-mode"><option value="gemischt">Original + neu</option><option value="neu">Neue vergleichbare Aufgaben</option><option value="original">Möglichst Originalaufgaben (FOS-Prüfungen, Unterricht)</option></select></div>' +
      '<div class="field"><label class="f" for="ex-min">Zeit (Minuten)</label><input type="number" id="ex-min" min="10" max="240" value="' + esc(s.settings.examMinutes || 90) + '"></div>' +
      '<div><button class="btn primary">Prüfung starten</button></div></form>' +
      '<div class="grid g2 section"><div class="card"><div class="spread"><h3>Notenschlüssel</h3><a class="small" href="#optionen">anpassen</a></div><table class="t"><thead><tr><th>Note</th><th class="n">ab Prozent</th></tr></thead><tbody>' + key.map(function (k) { return '<tr><td>' + esc(k.g) + '</td><td class="n">' + esc(k.min) + ' %</td></tr>'; }).join('') + '</tbody></table><p class="small muted">Standard: IHK-Schlüssel. Wenn deine Schule einen anderen hat, trag ihn unter Optionen ein.</p></div>' +
      '<div class="card"><h3>Deine bisherigen Simulationen</h3>' + (s.exams.length ? '<div class="fig" id="ex-hist"></div><div class="scroll"><table class="t"><thead><tr><th>Datum</th><th class="n">Punkte</th><th class="n">%</th><th class="n">Note</th></tr></thead><tbody>' + s.exams.slice(-8).reverse().map(function (e) { return '<tr><td>' + U.fmtDate(new Date(e.ts)) + ' <span class="small muted">' + esc(e.size === 'mini' ? 'Mini' : 'Voll') + '</span></td><td class="n">' + U.num(e.points, 2).replace(/,00$/, '') + ' / ' + U.num(e.max, 2).replace(/,00$/, '') + '</td><td class="n">' + U.num(e.percent, 1) + '</td><td class="n"><b>' + esc(e.grade) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Noch keine Simulation. Empfehlung: erst wenn du die meisten Themen auf Stufe „mittel“ hast – oder jetzt als Standortbestimmung.</div>') + '</div></div>';
    if (s.exams.length) D.lineChart(D.$('#ex-hist', host), s.exams.slice(-10).map(function (e) { return { x: U.fmtDate(new Date(e.ts)).slice(3), y: e.percent }; }), { ymax: 100, fmt: function (v) { return Math.round(v) + ' %'; }, label: 'Ergebnisse in Prozent', goal: (key.filter(function (k) { return k.g === '2'; })[0] || { min: 81 }).min, goalLabel: 'Note 2' });
    D.$('#ex-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      const minutes = U.clamp(+D.$('#ex-min', host).value || 90, 10, 240);
      s.settings.examMinutes = minutes; St.touch();
      G.exam = RW.Exam.build({ size: D.$('#ex-size', host).value, level: D.$('#ex-lv', host).value === 'mix' ? 'mix' : +D.$('#ex-lv', host).value, mode: D.$('#ex-mode', host).value, minutes: minutes });
      G.end = Date.now() + minutes * 60000; G.views = null; G.result = null;
      RW.App.render(); window.scrollTo(0, 0);
    });
  };

  function running(host) {
    const ex = G.exam;
    host.innerHTML = '<div class="exam-bar"><div><b>GLN-Simulation</b> <span class="muted small">' + ex.tasks.length + ' Aufgaben · ' + U.num(ex.max, 2).replace(/,00$/, '') + ' Punkte</span></div><span class="timer" id="ex-timer">--:--</span><button class="btn" data-kr>Kontenrahmen</button><button class="btn primary" data-submit>Abgeben</button></div>' +
      '<div class="notice blue">Keine Hinweise und keine Lösungen bis zur Abgabe. Buchungssätze in die Tabelle, Zahlen mit Komma (z. B. 1.234,56). „Keine Buchung nötig“ ankreuzen, wenn nichts zu buchen ist.</div><div class="stack section" id="ex-tasks"></div>' +
      '<div class="row section"><button class="btn primary" data-submit>Prüfung abgeben</button><button class="btn" data-cancel>Abbrechen</button></div>';
    const box = D.$('#ex-tasks', host);
    G.views = ex.tasks.map(function (t) { const div = document.createElement('div'); box.appendChild(div); return RW.TaskView.mount(div, t, { mode: 'exam' }); });
    function tick() {
      const el = document.getElementById('ex-timer'); if (!el || !G.exam) { clearInterval(G.timer); return; }
      const left = Math.max(0, Math.round((G.end - Date.now()) / 1000));
      el.textContent = Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
      el.classList.toggle('warn', left < 300);
      if (left === 0) { clearInterval(G.timer); D.toast('Zeit ist um – die Prüfung wird abgegeben.'); submit(); }
    }
    clearInterval(G.timer); G.timer = setInterval(tick, 1000); tick();
    function submit() {
      clearInterval(G.timer);
      const answers = G.views.map(function (v) { return v.answers(); });
      const ev = RW.Exam.evaluate(ex, answers, St.state.settings.gradeKey);
      const used = Math.round((ex.minutes * 60000 - Math.max(0, G.end - Date.now())) / 1000);
      // Ergebnisse dauerhaft speichern: pro Aufgabe ins Fehlerprotokoll und in den Themenstand
      ex.tasks.forEach(function (t, ti) {
        const its = ev.items.filter(function (x) { return x.ti === ti; });
        const sc = U.sum(its, function (x) { return x.got; }) / Math.max(0.0001, U.sum(its, function (x) { return x.part.pts; }));
        St.record({ itemId: t.orig ? 't:' + t.id : 'g:' + t.gid, topic: t.topic, level: t.level, score: sc, hints: 0, revealed: false, title: 'GLN: ' + t.title,
          results: its.map(function (x) { return { part: x.part, res: x.res, given: x.part.type === 'choice' && x.input !== undefined ? x.part.options[x.input] : (x.part.type === 'booking' ? (x.input.none ? 'keine Buchung' : x.input.lines.map(function (l) { return l.s + ' ' + RW.Accounts.parseNr(l.k) + ' ' + l.b; }).join(' | ')) : (x.part.type === 'grid' ? 'Tabelle' : String(x.input || ''))), expected: RW.Checker.solutionText(x.part) }; }) });
      });
      St.addTime(used);
      St.recordExam({ ts: Date.now(), points: ev.points, max: ev.max, percent: ev.percent, grade: ev.grade, sec: used, size: ex.opts.size, perTopic: ev.perTopic });
      G.result = { ev: ev, ex: ex, used: used }; G.exam = null; G.views = null;
      RW.App.render(); window.scrollTo(0, 0);
    }
    host.addEventListener('click', function (e) {
      if (e.target.closest('[data-kr]')) D.kontenrahmen();
      if (e.target.closest('[data-submit]')) D.confirm('Prüfung abgeben?', 'Danach kannst du nichts mehr ändern.', 'Abgeben').then(function (ok) { if (ok) submit(); });
      if (e.target.closest('[data-cancel]')) D.confirm('Prüfung abbrechen?', 'Deine Antworten werden nicht gewertet.', 'Abbrechen').then(function (ok) { if (ok) { clearInterval(G.timer); G.exam = null; RW.App.render(); } });
    });
  }

  function result(host) {
    const r = G.result, ev = r.ev;
    const T = function (id) { return RW.Topics.byId[id] ? RW.Topics.byId[id].title : id; };
    const wrong = ev.items.filter(function (x) { return !x.res.correct; });
    host.innerHTML = '<div class="page-head"><div><h1>Auswertung</h1><p>Bearbeitungszeit ' + U.fmtMin(r.used) + ' von ' + r.ex.minutes + ' min.</p></div><div class="row"><button class="btn primary" data-new>Neue Simulation</button><button class="btn" data-train>Schwächen trainieren</button></div></div>' +
      '<div class="res-top"><div><div class="small muted">Note</div><div class="grade">' + esc(ev.grade) + '</div></div><div class="kpis"><div class="kpi"><b>' + U.num(ev.points, 2).replace(/,00$/, '') + ' / ' + U.num(ev.max, 2).replace(/,00$/, '') + '</b><span>Punkte</span></div><div class="kpi"><b>' + U.num(ev.percent, 1) + ' %</b><span>der Gesamtpunkte</span></div><div class="kpi"><b>' + (ev.items.length - wrong.length) + ' / ' + ev.items.length + '</b><span>Teilaufgaben voll richtig</span></div></div></div>' +
      '<div class="grid g2 section"><div class="card"><h3>Stärkste Themen</h3>' + (ev.strong.length ? D.hbars(ev.strong.map(function (x) { return { label: T(x.topic), value: Math.round(x.pct * 100), max: 100, text: Math.round(x.pct * 100) + ' %' }; })) : '<p class="muted">Noch kein Thema mit mindestens 80 %.</p>') + '</div>' +
      '<div class="card"><h3>Schwächste Themen</h3>' + (ev.weak.length ? D.hbars(ev.weak.map(function (x) { return { label: T(x.topic), value: Math.round(x.pct * 100), max: 100, text: Math.round(x.pct * 100) + ' %', red: true }; })) : '<p class="muted">Kein Thema unter 60 % – sehr gut!</p>') + '</div></div>' +
      '<div class="card section"><h3>Bis zur nächsten Prüfung verbessern</h3><ol>' + ev.recs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
      '<div class="card section"><h3>Alle Themen</h3><div class="scroll"><table class="t"><thead><tr><th>Thema</th><th class="n">Punkte</th><th class="n">%</th></tr></thead><tbody>' + ev.topics.map(function (x) { return '<tr><td>' + esc(T(x.topic)) + '</td><td class="n">' + U.num(x.p, 2).replace(/,00$/, '') + ' / ' + U.num(x.max, 2).replace(/,00$/, '') + '</td><td class="n">' + Math.round(x.pct * 100) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="section"><h2>Deine Fehler mit Lösung</h2>' + (wrong.length ? wrong.map(function (x) {
        return '<div class="card" style="margin-top:10px"><div class="spread"><b>Aufgabe ' + (x.ti + 1) + ': ' + esc(x.task.title) + '</b><span class="chip red">' + U.num(x.got, 2).replace(/,00$/, '') + ' / ' + String(x.part.pts).replace('.', ',') + ' P</span></div><div class="small" style="margin:6px 0">' + x.task.text + '</div><div><b>' + esc(x.part.label) + '</b></div>' +
          '<ul class="small">' + x.res.issues.map(function (i) { return '<li>' + esc(i.reveal || i.hint) + '</li>'; }).join('') + '</ul><div><b>Lösung:</b> ' + (x.part.type === 'booking' ? D.bookingTable(x.part.sol[0]) : esc(RW.Checker.solutionText(x.part))) + '</div>' + (x.task.explain ? '<div class="explain" style="margin:8px 0 0">' + x.task.explain + '</div>' : '') + '</div>';
      }).join('') : '<div class="notice green">Alles richtig – hervorragend!</div>') + '</div>';
    host.addEventListener('click', function (e) {
      if (e.target.closest('[data-new]')) { G.result = null; RW.App.render(); }
      if (e.target.closest('[data-train]')) { const w = RW.Session.weakness(10); RW.Session.start({ title: 'Schwächen nach der GLN-Simulation', items: w.items, back: '#gln' }); }
    });
  }
  V.examRunning = function () { return !!G.exam; };
  /** Simulation direkt starten (Klausurtrainer): opts wie RW.Exam.build */
  V.glnStart = function (opts) {
    St.state.settings.examMinutes = opts.minutes; St.touch();
    G.exam = RW.Exam.build(opts); G.end = Date.now() + opts.minutes * 60000; G.views = null; G.result = null;
    if (location.hash === '#gln') RW.App.render(); else location.hash = '#gln';
    window.scrollTo(0, 0);
  };

  /* ================= KI-TUTOR ================= */
  const CHAT = { history: [], ctx: null, busy: false };
  function chatHTML(prefix) {
    return '<div class="chat" id="' + prefix + '-log" aria-live="polite"></div><form class="chat-in" id="' + prefix + '-f"><textarea id="' + prefix + '-in" placeholder="Deine Frage, z. B. „Warum kommt 2880 ins Haben?“"></textarea><button class="btn primary">Senden</button></form>';
  }
  function bindChat(root, prefix) {
    const log = D.$('#' + prefix + '-log', root);
    function paint() {
      log.innerHTML = CHAT.history.map(function (m) { return '<div class="msg ' + (m.role === 'user' ? 'u' : 'a') + '"></div>'; }).join('') || '<div class="msg a"></div>';
      const els = D.$$('.msg', log);
      if (!CHAT.history.length) els[0].textContent = 'Hallo! Ich bin dein Nachhilfelehrer für Rechnungswesen. Frag mich alles zu Lerngebiet 5 – ich gebe dir erst Hinweise, damit du selbst draufkommst.' + (RW.Tutor.available() ? '' : '\n\n(Offline-Modus: Ich antworte mit den Regeln aus deinem Unterricht. Die volle KI gibt es in der gehosteten Version.)');
      CHAT.history.forEach(function (m, i) { els[i].textContent = m.content; });
      log.scrollTop = log.scrollHeight;
    }
    function send(text) {
      if (!text.trim() || CHAT.busy) return;
      CHAT.history.push({ role: 'user', content: text.trim() });
      CHAT.history.push({ role: 'assistant', content: RW.Tutor.available() ? 'Denke nach …' : '' });
      CHAT.busy = true; paint();
      const last = CHAT.history[CHAT.history.length - 1];
      RW.Tutor.ask(CHAT.history.slice(0, -1), CHAT.ctx, function (u) { last.content = u.text || 'Denke nach …'; const els = D.$$('.msg', log); if (els.length) { els[els.length - 1].textContent = last.content; log.scrollTop = log.scrollHeight; } })
        .then(function (txt) { last.content = txt || last.content; CHAT.busy = false; paint(); });
    }
    D.$('#' + prefix + '-f', root).addEventListener('submit', function (e) { e.preventDefault(); const i = D.$('#' + prefix + '-in', root); send(i.value); i.value = ''; });
    D.$('#' + prefix + '-in', root).addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); D.$('#' + prefix + '-f', root).requestSubmit(); } });
    paint();
    return { send: send, paint: paint };
  }
  V.tutor = function (host) {
    const quick = ['Warum kommt bei einer Kassendifferenz (Minus) 2880 ins Haben?', 'Erklär mir das Imparitätsprinzip an einem einfachen Beispiel.', 'Was ist der Unterschied zwischen Rückstellung und sonstiger Verbindlichkeit?', 'Wann buche ich 4400 an 5430 und wann 6940 an 4400?', 'Erklär mir ARAP und PRAP anders – ich verstehe es nicht.', 'Stell mir eine Prüfungsfrage zu meinem schwächsten Thema.'];
    host.innerHTML = '<div class="page-head"><div><h1>KI-Nachhilfelehrer</h1><p>Geduldig, in einfacher Sprache, mit den Konten und Regeln aus deinem Unterricht. Er gibt Hinweise statt sofortiger Lösungen und kennt deinen Lernstand.</p></div><span class="chip ' + (RW.Tutor.available() ? 'green">KI aktiv' : 'amber">Offline-Tutor (regelbasiert)') + '</span></div>' +
      '<div class="two-side" id="tut-grid"><div class="card">' + chatHTML('tc') + '</div><aside class="card flat"><h3>Thema (optional)</h3><select id="tut-topic"><option value="">– kein bestimmtes –</option>' + RW.Topics.list.map(function (t) { return '<option value="' + t.id + '"' + (CHAT.ctx && CHAT.ctx.topic && CHAT.ctx.topic.id === t.id ? ' selected' : '') + '>' + esc(t.ch + ' ' + t.title) + '</option>'; }).join('') + '</select><h3 style="margin-top:14px">Schnellfragen</h3><div class="stack">' + quick.map(function (q) { return '<button class="btn small" style="white-space:normal;text-align:left;height:auto;padding:8px 12px" data-qq>' + esc(q) + '</button>'; }).join('') + '</div><button class="btn ghost small" style="margin-top:12px" data-clear>Unterhaltung leeren</button></aside></div>';
    const c = bindChat(host, 'tc');
    D.$('#tut-topic', host).addEventListener('change', function () { const t = RW.Topics.byId[this.value]; CHAT.ctx = t ? { topic: t } : null; });
    host.addEventListener('click', function (e) {
      const q = e.target.closest('[data-qq]'); if (q) c.send(q.textContent);
      if (e.target.closest('[data-clear]')) { CHAT.history = []; c.paint(); }
    });
  };
  /** Tutor als Seitenleiste mit Kontext (aus einer Aufgabe oder einem Thema) */
  V.openTutor = function (ctx) {
    CHAT.ctx = ctx; CHAT.history = [];
    let dr = D.$('.drawer'); if (dr) dr.remove();
    dr = document.createElement('div'); dr.className = 'drawer'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Tutor');
    dr.innerHTML = '<div class="spread" style="margin-bottom:8px"><b>Tutor' + (ctx.task ? ': ' + esc(ctx.task.title) : ctx.topic ? ': ' + esc(ctx.topic.title) : '') + '</b><button class="btn small" data-close>Schließen</button></div>' + chatHTML('td') +
      '<div class="row" style="margin-top:8px">' + (ctx.task ? '<button class="btn small" data-qq>Gib mir einen Tipp, ohne die Lösung zu verraten.</button><button class="btn small" data-qq>Warum ist meine Antwort falsch?</button>' + (ctx.revealed ? '<button class="btn small" data-qq>Warum steht welches Konto im Soll bzw. Haben?</button>' : '') : '<button class="btn small" data-qq>Erklär mir das Thema mit einem einfachen Beispiel.</button><button class="btn small" data-qq>Erklär es mir anders.</button>') + '</div>';
    document.body.appendChild(dr);
    const c = bindChat(dr, 'td');
    dr.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) dr.remove(); const q = e.target.closest('[data-qq]'); if (q) c.send(q.textContent); });
    D.$('#td-in', dr).focus();
  };

  /* ================= OPTIONEN ================= */
  V.optionen = function (host) {
    const s = St.state, st = s.settings;
    host.innerHTML = '<div class="page-head"><div><h1>Optionen & Materialien</h1><p>Notenschlüssel, Darstellung, Datensicherung, eigene Aufgaben und die Übersicht über deine Unterlagen.</p></div></div>' +
      '<div class="grid g2"><div class="card"><h3>Notenschlüssel</h3><p class="small muted">Trag hier den Schlüssel deiner Schule ein (Note → ab wie viel Prozent).</p><form id="gk-f"><table class="t"><thead><tr><th>Note</th><th>ab %</th><th></th></tr></thead><tbody id="gk-b">' + st.gradeKey.map(gkRow).join('') + '</tbody></table><div class="row" style="margin-top:10px"><button type="button" class="btn small" data-gk-add>+ Zeile</button><button type="button" class="btn small" data-gk-ihk>IHK-Standard</button><span class="grow"></span><button class="btn primary small">Speichern</button></div></form></div>' +
      '<div class="card"><h3>Darstellung & Prüfung</h3><div class="field"><label class="f" for="op-theme">Farbschema</label><select id="op-theme"><option value="auto">Automatisch (wie System)</option><option value="light">Hell</option><option value="dark">Dunkel</option></select></div>' +
      '<div class="field"><label class="f" for="op-size">Größenklassen der KapG (Widerspruch in den Unterlagen)</label><select id="op-size"><option value="skript">Werte aus dem Skript</option><option value="ikr">Werte aus dem IKR-Blatt 2025</option><option value="hgb">aktuelles HGB (seit 2024)</option></select></div>' +
      '<div class="field"><label class="f" for="op-min">Standard-Prüfungszeit (Minuten)</label><input type="number" id="op-min" min="10" max="240" value="' + esc(st.examMinutes || 90) + '"></div><button class="btn primary small" data-op-save>Speichern</button></div></div>' +
      '<div class="grid g2 section"><div class="card"><h3>Daten & Datenschutz</h3><p class="small">Speicherort: <b>' + (St.remote ? 'privat in deinem claude.ai-Konto (geräteübergreifend) + Browser' : 'nur in diesem Browser') + '</b> · Status: ' + esc(St.remoteStatus) + '</p><p class="small muted">Keine Tracker, keine Werbung, keine fremden Server. Mit einer Sicherungsdatei kannst du deinen Fortschritt auf ein anderes Gerät übertragen.</p><div class="row"><button class="btn" data-exp>Sicherung herunterladen</button><label class="btn">Sicherung laden<input type="file" accept=".json,application/json" id="op-imp" hidden></label></div><div class="row" style="margin-top:10px"><button class="btn small" data-clr-err>Fehlerprotokoll leeren</button><button class="btn small" data-reset style="color:var(--red)">Alles zurücksetzen</button></div></div>' +
      '<div class="card"><h3>Eigene Aufgaben</h3><p class="small muted">Für Aufgaben aus dem Buch: Geschäftsfall eintragen und die Lösung so schreiben: eine Zeile pro Konto, z. B. <code>S 6940 2000</code> und <code>H 2880 2000</code>.</p><form id="ct-f"><div class="field"><label class="f" for="ct-ti">Titel</label><input id="ct-ti" required placeholder="z. B. Nr. 313/4"></div><div class="field"><label class="f" for="ct-tx">Geschäftsfall</label><textarea id="ct-tx" required style="min-height:80px"></textarea></div><div class="field"><label class="f" for="ct-so">Lösung</label><textarea id="ct-so" required style="min-height:80px" placeholder="S 6940 2000&#10;H 2880 2000"></textarea></div><div class="field"><label class="f" for="ct-tp">Thema</label><select id="ct-tp">' + RW.Topics.list.map(function (t) { return '<option value="' + t.id + '">' + esc(t.ch + ' ' + t.title) + '</option>'; }).join('') + '</select></div><button class="btn primary small">Aufgabe speichern</button></form>' +
      (s.custom.tasks.length ? '<table class="t" style="margin-top:12px"><tbody>' + s.custom.tasks.map(function (t) { return '<tr><td>' + esc(t.title) + '</td><td class="n"><button class="btn small" data-ct-del="' + esc(t.id) + '">Löschen</button></td></tr>'; }).join('') + '</tbody></table>' : '') + '</div></div>' +
      '<div class="card section"><h3>Deine Unterlagen (Quellen der App)</h3>' + MATERIAL + '</div>';
    D.$('#op-theme', host).value = st.theme || 'auto'; D.$('#op-size', host).value = st.sizeClasses || 'skript';
    function gkRow(k) { return '<tr><td><input class="gk-g" value="' + esc(k.g) + '" style="max-width:90px"></td><td><input class="gk-m" type="number" min="0" max="100" step="0.5" value="' + esc(k.min) + '" style="max-width:110px"></td><td><button type="button" class="btn small ghost" data-gk-del>×</button></td></tr>'; }
    host.addEventListener('click', function (e) {
      if (e.target.closest('[data-gk-add]')) D.$('#gk-b', host).insertAdjacentHTML('beforeend', gkRow({ g: '', min: 0 }));
      if (e.target.closest('[data-gk-del]')) e.target.closest('tr').remove();
      if (e.target.closest('[data-gk-ihk]')) D.$('#gk-b', host).innerHTML = St.DEFAULT_GRADES.map(gkRow).join('');
      if (e.target.closest('[data-op-save]')) { st.theme = D.$('#op-theme', host).value; st.sizeClasses = D.$('#op-size', host).value; st.examMinutes = U.clamp(+D.$('#op-min', host).value || 90, 10, 240); St.touch(); RW.App.applyTheme(); D.toast('Gespeichert.'); }
      if (e.target.closest('[data-exp]')) RW.App.download('rw-gln-coach-sicherung-' + U.dayKey() + '.json', St.exportJSON());
      if (e.target.closest('[data-clr-err]')) D.confirm('Fehlerprotokoll leeren?', 'Die Fehlerstatistik beginnt dann neu. Dein Lernstand bleibt erhalten.', 'Leeren').then(function (ok) { if (ok) { s.errors = []; s.errStats = {}; St.touch(); D.toast('Fehlerprotokoll geleert.'); } });
      if (e.target.closest('[data-reset]')) D.confirm('Wirklich alles zurücksetzen?', 'Lernstand, Fehler, Prüfungen und eigene Inhalte werden gelöscht. Lade vorher eine Sicherung herunter, wenn du sie behalten willst.', 'Zurücksetzen').then(function (ok) { if (ok) { St.reset(); D.toast('Zurückgesetzt.'); RW.App.render(); } });
      const del = e.target.closest('[data-ct-del]'); if (del) { s.custom.tasks = s.custom.tasks.filter(function (t) { return t.id !== del.getAttribute('data-ct-del'); }); St.touch(); V.optionen(host); }
    });
    D.$('#gk-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      const rows = D.$$('#gk-b tr', host).map(function (tr) { return { g: D.$('.gk-g', tr).value.trim(), min: +D.$('.gk-m', tr).value }; }).filter(function (k) { return k.g && !isNaN(k.min); });
      if (!rows.length || !rows.some(function (k) { return k.min === 0; })) { D.toast('Die schlechteste Note braucht „ab 0 %“.'); return; }
      st.gradeKey = rows; St.touch(); D.toast('Notenschlüssel gespeichert.');
    });
    D.$('#op-imp', host).addEventListener('change', function () {
      const f = this.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = function () { try { St.importJSON(String(rd.result)); RW.App.registerCustom(); D.toast('Sicherung geladen.'); RW.App.render(); } catch (err) { D.toast(err.message || 'Datei konnte nicht gelesen werden.'); } };
      rd.readAsText(f);
    });
    D.$('#ct-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      const lines = [], bad = [];
      D.$('#ct-so', host).value.split('\n').forEach(function (l) {
        const m = l.trim().match(/^([SsHh])\w*\s+(\d{4,5})\D+([\d.,]+)/);
        if (m) lines.push([m[1].toUpperCase(), m[2], U.parseNum(m[3])]); else if (l.trim()) bad.push(l.trim());
      });
      const sS = U.sum(lines.filter(function (l) { return l[0] === 'S'; }), function (l) { return l[2]; }), sH = U.sum(lines.filter(function (l) { return l[0] === 'H'; }), function (l) { return l[2]; });
      if (!lines.length || bad.length) { D.toast('Lösung nicht lesbar: ' + (bad[0] || 'keine Zeilen')); return; }
      if (Math.abs(sS - sH) > 0.01) { D.toast('Soll (' + U.num(sS) + ') und Haben (' + U.num(sH) + ') sind nicht gleich.'); return; }
      s.custom.tasks.push({ id: 'u' + U.uid(), orig: true, custom: true, topic: D.$('#ct-tp', host).value, level: 2, title: D.$('#ct-ti', host).value.trim().slice(0, 80), source: 'Eigene Aufgabe',
        text: esc(D.$('#ct-tx', host).value.trim().slice(0, 1500)), parts: [{ type: 'booking', label: 'Buchungssatz', sol: [lines], net: true }], hints: ['Welche Konten nehmen zu, welche ab?'], explain: 'Deine hinterlegte Lösung: ' + esc(RW.Gen.bookTxt(lines)) });
      St.touch(); D.toast('Aufgabe gespeichert – im Aufgaben-Trainer unter „Eigene Aufgaben“.'); V.optionen(host);
    });
  };

  const MATERIAL = '<div class="grid g2"><div><b>Ausgewertet</b><ul class="small">' +
    '<li>Skript „Lerngebiet 5 – Jahresabschluss“ S. 1–4, 12, 14–28 (Fotos/PDF)</li><li>Aufgabenblatt „Abgleich der Soll- und Istbestände“ (10 Aufgaben, deine Lösungen geprüft)</li>' +
    '<li>Aufgaben 308, 309 (deine Lösungen), 312 (digital – enthielt Fehler: 3900 statt 4900, 1600 statt 2600), 313 (leer)</li><li>Nr. 337, 339, 345, 349, 350, 352, 359, 360, 362, 372, 378</li>' +
    '<li>Lehrer-Lösungen vom Beamer: 5.2.2 Zeitliche Abgrenzung, 5.3.3 Zusatzmaterial, 5.3.5 Forderungen</li><li>FOS-Abschlussprüfungen RW 2014 (3.3, 3.4, 4.2–4.4) und 2015 (3.2, Durchschnittswerte, 4.2.2)</li><li>IKR-Kontenrahmen 2025 (S/D) mit Bilanz-/GuV-Gliederung</li></ul></div>' +
    '<div><b>Offene Punkte</b><ul class="small"><li>Skriptseiten 5–11 und 13 fehlen (Rechnungsabgrenzung – hier aus Fachwissen und FOS 2015 ergänzt)</li><li>Aufgabentexte aus dem Buch fehlen (Lösungen nur teilweise prüfbar)</li>' +
    '<li>Widerspruch Größenklassen (Skript / IKR-Blatt / HGB 2024) – beim Lehrer klären</li><li>Widerspruch GuV-Gliederung (Skript mit „außerordentlichem Ergebnis“, IKR-Blatt aktuell)</li><li>Nr. 362 a): Kurs 1,3485 oder 1,3425? Nr. 345: welche Rundung?</li></ul></div></div>';
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
