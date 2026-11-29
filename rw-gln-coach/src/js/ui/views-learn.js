/* RW GLN Coach – Ansichten: Dashboard, Heute, Themenlisten, Thema, Lernplan */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, SRS = RW.SRS, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  const STATUS_CHIP = { neu: '', lernen: 'amber', gut: 'blue', sicher: 'green' };

  function overall() {
    let s = 0, w = 0, mastered = 0;
    RW.Topics.list.forEach(function (t) { const tp = St.state.topics[t.id]; s += SRS.mastery(tp) * t.weight; w += t.weight; if (SRS.isMastered(tp)) mastered++; });
    return { pct: w ? s / w : 0, mastered: mastered };
  }
  V.overall = overall;
  V.gradeEstimate = function () {
    const ex = St.state.exams.slice(-3);
    if (ex.length) { const p = U.sum(ex, function (e) { return e.percent; }) / ex.length; return { grade: RW.Exam.grade(p, St.state.settings.gradeKey), basis: 'Ø der letzten ' + ex.length + ' GLN-Simulation(en): ' + Math.round(p) + ' %' }; }
    const o = overall();
    if (o.pct < 0.05) return { grade: '–', basis: 'noch keine Daten' };
    return { grade: RW.Exam.grade(o.pct * 100, St.state.settings.gradeKey), basis: 'Schätzung aus deinem Themenstand (' + Math.round(o.pct * 100) + ' %)' };
  };
  V.recommendations = function () {
    const s = St.state, out = [];
    const due = SRS.dueList(s.items).length;
    if (due) out.push({ text: due + ' Wiederholung' + (due === 1 ? '' : 'en') + ' fällig – erst wiederholen, dann Neues.', href: '#heute', act: 'review' });
    const since = Date.now() - 14 * 86400000, cnt = {};
    s.errors.filter(function (e) { return e.ts >= since; }).forEach(function (e) { e.types.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
    const top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
    if (top && RW.Exam.TIPS[top]) out.push({ text: 'Häufigster Fehler: ' + RW.Checker.ERROR_TYPES[top] + ' (' + cnt[top] + '×). ' + RW.Exam.TIPS[top], href: '#fehler' });
    const started = RW.Topics.list.filter(function (t) { return s.topics[t.id]; });
    const weak = started.filter(function (t) { return SRS.mastery(s.topics[t.id]) < 0.5; }).sort(function (a, b) { return b.weight - a.weight; })[0];
    if (weak) out.push({ text: 'Schwach: „' + weak.title + '“ – 5 Aufgaben üben.', href: '#thema/' + weak.id });
    const LS = RW.Lesson, nx = LS.next();
    if (nx) {
      const NT = RW.Topics.byId[nx], k = LS.status(nx);
      out.splice(due ? 1 : 0, 0, { text: k === 'neu' ? 'Als Nächstes im Unterricht: „' + NT.title + '“ (Kapitel ' + NT.ch + ').' : 'Unterricht fortsetzen: „' + NT.title + '“ – ' + V.lessonPhaseName(nx) + '.', href: '#lernen/' + nx });
    }
    const rep = LS.toRepeat()[0];
    if (rep) out.push({ text: 'Wiederholen: „' + RW.Topics.byId[rep].title + '“ – Wissenstest erneut machen.', href: '#lernen/' + rep });
    if (RW.K5 && RW.K5.videos.length) {
      const k5due = RW.K5.due();
      if (k5due.length) out.splice(due ? 1 : 0, 0, { text: 'Kapitel 5: ' + k5due.length + ' Video-Wiederholung' + (k5due.length > 1 ? 'en' : '') + ' heute fällig (Abstände 1 · 3 · 7 Tage).', href: '#k5/wdh' });
      else { const nv = RW.K5.byId[RW.K5.continueAt()]; if (nv && !(s.k5 && s.k5.v && s.k5.v[nv.id] && s.k5.v[nv.id].done)) out.push({ text: 'Erklärvideo ' + nv.nr + ': „' + nv.title + '“ ansehen.', href: '#k5/' + nv.id }); }
    }
    if (RW.Course && s.video && s.video.wrong && s.video.wrong.length >= 3) out.push({ text: 'Videokurs: ' + s.video.wrong.length + ' falsch beantwortete Quizfragen wiederholen.', href: '#video/fehler' });
    const lastEx = s.exams[s.exams.length - 1];
    if (started.length >= 8 && (!lastEx || Date.now() - lastEx.ts > 7 * 86400000)) out.push({ text: 'Zeit für eine GLN-Simulation unter echten Bedingungen.', href: '#gln' });
    const fey = started.filter(function (t) { return SRS.mastery(s.topics[t.id]) >= 0.6 && !s.feynman[t.id]; })[0];
    if (fey) out.push({ text: 'Erkläre „' + fey.title + '“ in eigenen Worten (Feynman) – so findest du Lücken.', href: '#thema/' + fey.id + '#feynman' });
    if (!s.settings.glnDate) out.unshift({ text: 'Trag dein GLN-Datum ein – dann plane ich deine Lerneinheiten bis dahin.', href: '#plan' });
    return out.slice(0, 5);
  };

  /* ================= DASHBOARD ================= */
  V.start = function (host) {
    const s = St.state, o = overall(), tot = St.totals(), today = s.days[U.dayKey()] || { sec: 0, right: 0, wrong: 0 };
    const ge = V.gradeEstimate(), streak = St.streak();
    const rows = RW.Topics.list.map(function (t) { return { t: t, m: SRS.mastery(s.topics[t.id]), st: SRS.status(s.topics[t.id]) }; });
    const can = rows.filter(function (r) { return r.m >= 0.5; }).sort(function (a, b) { return b.m - a.m; });
    const open = rows.filter(function (r) { return r.m < 0.5; }).sort(function (a, b) { return (b.t.weight - a.t.weight) || (b.m - a.m); });
    const lrow = function (r) { return '<a class="lrow" href="#lernen/' + r.t.id + '" title="' + esc(RW.Lesson.label(r.t.id)) + '"><span class="ln" title="' + esc(r.t.title) + '">' + esc(r.t.short) + '</span>' + D.bar(r.m) + '<span class="lv">' + Math.round(r.m * 100) + '%</span></a>'; };
    const daysLeft = s.settings.glnDate ? U.daysBetween(new Date(), U.parseDay(s.settings.glnDate)) : null;
    const due = SRS.dueList(s.items).length;
    const dueTomorrow = SRS.dueCount(s.items, U.addDays(new Date(new Date().setHours(23, 59, 59)), 1).getTime()) - due;
    const plan = RW.Planner.build(s);
    const todayPlan = plan.days[0];
    const recs = V.recommendations();
    const LS = RW.Lesson, lnx = LS.next(), lc = LS.counts();
    const lessonCard = lnx ? '<div class="card nextcard" style="margin-bottom:18px"><div><div class="small muted">' + (LS.status(lnx) === 'neu' ? 'Als Nächstes im Unterricht' : 'Dein Unterricht') + ' · Kapitel ' + esc(RW.Topics.byId[lnx].ch) + '</div><h3 style="margin-top:2px">' + esc(RW.Topics.byId[lnx].title) + '</h3><div class="row small" style="margin-top:6px">' + V.lessonChip(lnx) + (LS.status(lnx) !== 'neu' ? '<span class="muted">' + esc(V.lessonPhaseName(lnx)) + '</span>' : '') + '<span class="muted">Sicher beherrscht: ' + lc.sicher + ' von ' + RW.Topics.list.length + ' Themen</span></div></div><a class="btn primary" href="#lernen/' + lnx + '">' + (LS.status(lnx) === 'neu' ? 'Unterricht starten' : 'Weiter lernen') + '</a></div>' : '';
    // Lernserie: letzte 16 Wochen
    let heat = ''; const start = U.addDays(new Date(), -7 * 16 + 1 - ((new Date().getDay() + 6) % 7));
    for (let i = 0; i < 16 * 7; i++) { const d = U.addDays(start, i); if (d > new Date()) { heat += '<i style="visibility:hidden"></i>'; continue; } const x = s.days[U.dayKey(d)]; const m = x ? x.sec / 60 + x.tasks * 2 : 0; heat += '<i class="' + (m >= 30 ? 'l3' : m >= 12 ? 'l2' : m > 0 ? 'l1' : '') + '" title="' + U.fmtDate(d) + (x ? ': ' + x.tasks + ' Aufgaben, ' + U.fmtMin(x.sec) : '') + '"></i>'; }
    host.innerHTML =
      '<div class="page-head"><div><h1>Deine Wissensbilanz</h1><p>' + (daysLeft !== null ? (daysLeft > 0 ? 'Noch <b>' + daysLeft + ' Tage</b> bis zur GLN.' : daysLeft === 0 ? '<b>Heute ist GLN</b> – viel Erfolg!' : 'GLN-Datum liegt in der Vergangenheit – neues Datum im Lernplan eintragen.') : 'Ziel: Note 2 oder besser.') + ' Links steht, was du schon kannst – rechts, was noch offen ist.</p><p class="small"><span class="chip" id="dash-sync" style="white-space:normal;line-height:1.35;padding:4px 10px"></span></p></div><a class="btn' + (lnx ? '' : ' primary') + '" href="#heute">Heute lernen</a></div>' + lessonCard +
      '<div class="two-side" id="dash-top">' +
      '<div class="ledger" role="table" aria-label="Wissensbilanz"><div class="ledger-head"><div><span>Aktiva · Das kannst du</span><span class="tnum">' + can.length + '</span></div><div><span>Passiva · Das fehlt noch</span><span class="tnum">' + open.length + '</span></div></div>' +
      '<div class="ledger-body"><div class="ledger-col"><div class="lcol-h"><span>Aktiva · Das kannst du</span><span>' + can.length + '</span></div>' + (can.length ? can.map(lrow).join('') : '<p class="muted small" style="margin-top:8px">Noch leer. Jedes Thema, das du zu mindestens 50 % beherrschst, wandert hierher.</p>') + '</div><div class="ledger-col"><div class="lcol-h"><span>Passiva · Das fehlt noch</span><span>' + open.length + '</span></div>' + open.map(lrow).join('') + '</div></div>' +
      '<div class="ledger-foot"><div><span>Beherrscht (Stufe schwer ≥ 80 %)</span><span class="tnum">' + o.mastered + ' / ' + RW.Topics.list.length + '</span></div><div><span>Bilanzsumme = Gesamtfortschritt</span><span class="tnum">' + Math.round(o.pct * 100) + ' %</span></div></div></div>' +
      '<div class="stack"><div class="card" style="display:flex;gap:14px;align-items:center">' + D.ring(o.pct, 'Gesamtfortschritt') + '<div style="min-width:0"><b>Gesamt&shy;fortschritt</b><div class="small muted">gewichtet nach Prüfungs&shy;relevanz</div></div></div>' +
      '<div class="card"><div class="small muted">Geschätzter Wissensstand</div><div class="display" style="font-size:44px;font-weight:800;color:var(--green-ink)">Note ' + esc(ge.grade) + '</div><div class="small muted">' + esc(ge.basis) + '</div></div></div></div>' +
      '<div class="kpis section"><div class="kpi"><b>' + Math.round(o.pct * 100) + ' %</b><span>Gesamtfortschritt</span></div><div class="kpi"><b>' + o.mastered + '</b><span>beherrschte Themen</span></div>' +
      '<div class="kpi"><b>' + tot.right + ' / ' + tot.wrong + '</b><span>richtig / falsch (' + (tot.right + tot.wrong ? Math.round(tot.right / (tot.right + tot.wrong) * 100) : 0) + ' %)</span></div>' +
      '<div class="kpi"><b>' + U.fmtMin(today.sec) + '</b><span>Lernzeit heute (gesamt ' + U.fmtMin(tot.sec) + ')</span></div><div class="kpi"><b>' + streak + ' ' + (streak === 1 ? 'Tag' : 'Tage') + '</b><span>Lernserie</span></div></div>' +
      '<div class="grid g2 section"><div class="card"><div class="spread"><h3>' + (plan.crash ? 'Crashkurs: ' + esc(todayPlan.title) : 'Heute dran') + '</h3><span class="chip">' + (plan.crash ? U.fmtMin(todayPlan.minutes * 60) : todayPlan.minutes + ' min') + '</span></div><ul class="small" style="padding-left:18px;margin:6px 0 12px">' + todayPlan.blocks.map(function (b) { return '<li>' + (b.done ? '✓ ' : '') + esc(b.label) + ' · ' + b.minutes + ' min</li>'; }).join('') + '</ul><a class="btn primary" href="#heute">Starten</a></div>' +
      '<div class="card"><div class="spread"><h3>Nächste Wiederholungen</h3><span class="chip ' + (due ? 'amber' : 'green') + '">' + due + ' fällig</span></div><p class="small muted">Spaced Repetition: Was du falsch hattest, kommt bald wieder; was sitzt, in immer größeren Abständen. Bis morgen kommen ' + Math.max(0, dueTomorrow) + ' weitere dazu.</p><button class="btn" data-go="review"' + (due ? '' : ' disabled') + '>Jetzt wiederholen</button></div></div>' +
      '<div class="grid g2 section"><div class="card"><h3>Empfehlungen für dich</h3>' + (recs.length ? '<ul style="padding-left:18px;margin:6px 0 0">' + recs.map(function (r) { return '<li style="margin:6px 0"><a href="' + r.href + '">' + esc(r.text) + '</a></li>'; }).join('') + '</ul>' : '<p class="muted">Alles im grünen Bereich.</p>') + '</div>' +
      '<div class="card"><div class="spread"><h3>Lernserie</h3><span class="small muted">letzte 16 Wochen</span></div><div class="scroll" style="padding:6px 0"><div class="heat">' + heat + '</div></div><p class="small muted">Kurze tägliche Einheiten wirken besser als stundenlanges Lernen am Stück.</p></div></div>';
    RW.App.syncLabel();
    const b = D.$('[data-go=review]', host); if (b) b.addEventListener('click', function () { RW.Session.start({ title: 'Wiederholungen', items: RW.Session.review(15), back: '#start' }); });
  };

  /* ================= HEUTE ================= */
  V.heute = function (host) {
    const plan = RW.Planner.build(St.state), day = plan.days[0];
    if (plan.crash) return V.crashHeute(host, plan);
    host.innerHTML = '<div class="page-head"><div><h1>Heute lernen</h1><p>' + U.fmtDate(new Date()) + ' · ca. ' + day.minutes + ' Minuten in kurzen Einheiten. Erst wiederholen, dann Neues – so bleibt es hängen.</p></div><button class="btn primary" data-all>Alles am Stück starten</button></div>' +
      '<div class="stack">' + day.blocks.map(function (b, i) {
        const T = b.topic ? RW.Topics.byId[b.topic] : null;
        return '<div class="card spread"><div><div class="small muted">Einheit ' + (i + 1) + ' · ' + b.minutes + ' min</div><h3>' + esc(b.label) + '</h3>' + (T ? '<div class="small muted">Kapitel ' + esc(T.ch) + ' · Prüfungsrelevanz ' + '●'.repeat(T.weight) + '○'.repeat(5 - T.weight) + '</div>' : '') + '</div>' +
          '<div class="row">' + (b.kind === 'learn' ? '<span class="small muted">' + esc(V.lessonPhaseName(b.topic)) + '</span><a class="btn ' + (i === 0 ? 'primary' : '') + '" href="#lernen/' + b.topic + '">Unterricht</a>' : '<button class="btn ' + (i === 0 ? 'primary' : '') + '" data-b="' + i + '">Starten</button>') + '</div></div>';
      }).join('') + '</div>' +
      '<p class="small muted section">Der Plan passt sich an: Je besser du ein Thema kannst, desto weniger Zeit bekommt es. „Unterricht“-Einheiten öffnen die Unterrichtsstunde (Theorie, Beispiele, Üben, Test); „Alles am Stück“ enthält nur Wiederholungen und Übungen. Einstellungen im <a href="#plan">Lernplan</a>.</p>';
    function itemsFor(b) {
      const n = Math.max(3, Math.round(b.minutes / 4));
      if (b.kind === 'review') { const r = RW.Session.review(Math.max(5, n)); return r.length ? r : RW.Session.mixed(Math.min(5, n)); }
      if (b.kind === 'learn' || b.kind === 'practice') return RW.Session.forTopic(b.topic, n);
      if (b.kind === 'mixed') return RW.Session.mixed(n);
      return [];
    }
    host.addEventListener('click', function (e) {
      const bb = e.target.closest('[data-b]');
      if (bb) { const b = day.blocks[+bb.getAttribute('data-b')]; if (b.kind === 'exam') { location.hash = '#gln'; return; } RW.Session.start({ title: b.label, items: itemsFor(b), back: '#heute' }); }
      if (e.target.closest('[data-all]')) {
        let items = []; day.blocks.forEach(function (b) { if (b.kind !== 'exam' && b.kind !== 'learn') items = items.concat(itemsFor(b)); });
        RW.Session.start({ title: 'Heute – alle Einheiten', items: items.slice(0, 40), back: '#heute' });
      }
    });
  };

  /* ================= THEMENLISTEN ================= */
  function topicList(host, area, title, intro) {
    const ts = RW.Topics.list.filter(function (t) { return t.area === area; });
    let html = '<div class="page-head"><div><h1>' + title + '</h1><p>' + intro + '</p></div></div><div class="topics">';
    let stage = '';
    ts.forEach(function (t) {
      if (t.stage !== stage) { stage = t.stage; html += '<div class="stage-h">' + esc(RW.Topics.STAGES[stage]) + '</div>'; }
      const tp = St.state.topics[t.id], m = SRS.mastery(tp);
      html += '<a class="trow" href="#lernen/' + t.id + '"><span class="ch">' + esc(t.ch) + '</span><span><span class="tt">' + esc(t.title) + '</span><br><span class="w">Prüfungsrelevanz ' + '●'.repeat(t.weight) + '○'.repeat(5 - t.weight) + (tp ? ' · Übungsstufe ' + ['', 'leicht', 'mittel', 'schwer'][tp.level] + ' · ' + Math.round(m * 100) + ' %' : '') + '</span></span><span class="tb">' + V.lessonDots(t.id) + '</span><span class="ts">' + V.lessonChip(t.id) + '</span></a>';
    });
    host.innerHTML = html + '</div>';
  }
  V.grundlagen = function (host) { topicList(host, 'grund', 'Grundlagen-Trainer', 'Alles, was du als Voraussetzung für den Jahresabschluss sicher können musst. Jedes Thema lernst du im Unterricht in 5 Phasen: Theorie verstehen → Beispiele sehen → gemeinsam üben → selbstständig üben → Wissenstest. Die Punkte zeigen, wie weit du bist.'); };
  V.lg5 = function (host) { topicList(host, 'lg5', 'Lerngebiet 5 – Jahresabschluss', 'Das komplette Kapitel aus deinem Skript (5.1 bis 5.6), in Unterthemen zerlegt. Jedes Thema wird dir Schritt für Schritt beigebracht – mit deinen Originalaufgaben und neuen Aufgaben in drei Schwierigkeitsstufen.'); };

  /* ================= THEMA ================= */
  V.thema = function (host, id, anchor) {
    const t = RW.Topics.byId[id];
    if (!t) { host.innerHTML = '<div class="empty">Thema nicht gefunden.</div>'; return; }
    const tp = St.state.topics[id], m = SRS.mastery(tp), stt = SRS.status(tp);
    const origs = RW.Tasks.list.filter(function (x) { return x.topic === id; });
    const cards = RW.Cards.list.filter(function (c) { return c.topic === id; });
    const fey = St.state.feynman[id];
    let exHtml = '';
    if (t.ex) exHtml = '<p>' + t.ex.text + '</p>' + (t.ex.lines ? D.bookingTable(t.ex.lines) : '');
    if (t.exampleHtml) exHtml += t.exampleHtml;
    let conflict = t.conflict || '';
    if (id === 'lg5-ja') { const v = St.state.settings.sizeClasses; conflict += ' <br><b>Deine Einstellung:</b> ' + ({ skript: 'Werte aus dem Skript', ikr: 'Werte aus dem IKR-Blatt 2025', hgb: 'aktuelles HGB (seit 2024)' }[v] || v) + ' (ändern unter Optionen).'; }
    host.innerHTML = '<div class="page-head"><div><div class="small muted"><a href="#' + (t.area === 'grund' ? 'grundlagen' : 'lg5') + '">' + (t.area === 'grund' ? 'Grundlagen' : 'Lerngebiet 5') + '</a> · Kapitel ' + esc(t.ch) + '</div><h1>' + esc(t.title) + '</h1></div></div>' +
      '<div class="notice blue" style="margin-bottom:18px"><div class="spread"><span><b>Spickzettel & schnelle Übung.</b> Richtig gelernt wird im Unterricht – Lernstand: ' + V.lessonChip(id) + '</span><a class="btn primary small" href="#lernen/' + id + '">' + (RW.Lesson.status(id) === 'neu' ? 'Unterricht starten' : 'Zum Unterricht') + '</a></div></div>' +
      '<div class="lesson"><div>' +
      '<div class="step"><h3><span class="num">1</span>Einfach erklärt</h3><p>' + t.simple + '</p></div>' +
      '<div class="step"><h3><span class="num">2</span>Die Regel</h3><div class="rule">' + t.rule + '</div></div>' +
      (exHtml ? '<div class="step"><h3><span class="num">3</span>Beispiel</h3>' + exHtml + '</div>' : '') +
      '<div class="step"><h3><span class="num">4</span>Übungsaufgabe <span class="chip">' + ['', 'leicht', 'mittel', 'schwer'][SRS_level(id)] + '</span></h3><div id="th-task"></div></div>' +
      '<div class="step"><h3><span class="num">5</span>Verständnisfrage</h3><div class="card flat" id="th-q"></div></div>' +
      '<div class="step" id="feynman"><h3><span class="num">6</span>Erklär es in eigenen Worten (Feynman-Methode)</h3><p class="small muted">Stell dir vor, du erklärst das Thema einem Mitschüler, der krank war. Schreib einfach los – ich prüfe, ob die wichtigen Punkte drin sind und wo Lücken sind.</p><textarea id="fey-in" placeholder="So würde ich es erklären …">' + esc(fey ? fey.text : '') + '</textarea><div class="row" style="margin-top:8px"><button class="btn primary" data-fey>Erklärung prüfen</button><span class="small muted" id="fey-st"></span></div><div id="fey-out"></div></div>' +
      (conflict ? '<div class="step"><div class="notice">' + '<b>Achtung, Widerspruch/Ergänzung in den Unterlagen:</b> ' + conflict + '</div></div>' : '') +
      (origs.length ? '<div class="step"><h3>Deine Originalaufgaben zu diesem Thema</h3><div class="stack">' + origs.map(function (o) { const it = St.state.items['t:' + o.id]; return '<div class="spread"><span>' + esc(o.title) + ' <span class="small muted">· ' + esc(o.source) + '</span></span><span class="row">' + (it ? '<span class="chip ' + (it.q >= 3 ? 'green' : 'red') + '">' + (it.q >= 3 ? 'gelöst' : 'nochmal') + '</span>' : '') + '<button class="btn small" data-orig="' + o.id + '">Lösen</button></span></div>'; }).join('') + '</div></div>' : '') +
      '</div><aside class="side card"><div class="small muted">Dein Stand</div><div class="spread" style="margin:6px 0 8px"><b class="display" style="font-size:30px">' + Math.round(m * 100) + ' %</b><span class="chip ' + STATUS_CHIP[stt.key] + '">' + esc(stt.label) + '</span></div>' + D.bar(m) +
      '<p class="small muted" style="margin-top:10px">Stufe: <b>' + ['', 'leicht', 'mittel', 'schwer'][SRS_level(id)] + '</b> · ' + (tp ? tp.attempts + ' Versuche, ' + tp.right + ' richtig' : 'noch keine Versuche') + '. Ab 80 % auf einer Stufe geht es eine Stufe höher.</p>' +
      '<p class="small">Prüfungsrelevanz ' + '●'.repeat(t.weight) + '○'.repeat(5 - t.weight) + '</p>' +
      '<div class="stack"><button class="btn primary" style="width:100%" data-prac>5 Aufgaben üben</button>' + (cards.length ? '<button class="btn" style="width:100%" data-cards>Karteikarten (' + cards.length + ')</button>' : '') + '<button class="btn ghost" style="width:100%" data-tut>Tutor zu diesem Thema fragen</button></div></aside></div>';

    // Übungsaufgabe
    function newTask() {
      const gid = t.practice[Math.floor(Math.random() * t.practice.length)];
      const task = RW.Gen.make(gid, SRS_level(id));
      RW.TaskView.mount(D.$('#th-task', host), task, { nextLabel: 'Neue Aufgabe', onNext: newTask,
        onDone: function (res) { const out = St.record({ itemId: 'g:' + gid, topic: id, level: task.level, score: res.score, hints: res.hints, revealed: res.revealed, title: task.title, results: res.results }); if (out.level && out.level.changed) D.toast(out.level.up ? 'Stark! Nächste Stufe freigeschaltet.' : 'Wir üben auf der leichteren Stufe weiter.'); } });
    }
    newTask();
    // Verständnisfrage (aktives Erinnern: erst antworten, dann Erklärung)
    const qp = RW.Lesson.shuffle({ type: 'choice', options: t.check.options.slice(), answer: t.check.answer });
    const q = { q: t.check.q, options: qp.options, answer: qp.answer, why: t.check.why }, qb = D.$('#th-q', host);
    qb.innerHTML = '<p><b>' + esc(q.q) + '</b></p><div class="opts">' + q.options.map(function (o, i) { return '<label class="opt"><input type="radio" name="thq" value="' + i + '"><span>' + esc(o) + '</span></label>'; }).join('') + '</div><div class="row" style="margin-top:10px"><button class="btn" data-q>Antwort prüfen</button></div><div class="fb"></div>';
    D.$('[data-q]', qb).addEventListener('click', function () {
      const c = D.$('input:checked', qb); if (!c) { D.toast('Wähle zuerst eine Antwort.'); return; }
      const ok = +c.value === q.answer;
      D.$('.fb', qb).innerHTML = (ok ? '<span class="ok">✓ Richtig.</span> ' : '<span class="bad">✗ Nicht ganz.</span> Richtig: ' + esc(q.options[q.answer]) + '. ') + esc(q.why);
      St.record({ itemId: 'q:' + id, topic: null, score: ok ? 1 : 0, hints: 0, revealed: false, title: 'Verständnisfrage: ' + t.title, results: ok ? [] : [{ part: { label: 'Verständnisfrage' }, res: { correct: false, types: ['begriff'] }, given: q.options[+c.value], expected: q.options[q.answer] }] });
      this.disabled = true;
    });
    // Feynman
    D.$('[data-fey]', host).addEventListener('click', function () {
      const text = D.$('#fey-in', host).value.trim();
      if (text.length < 40) { D.toast('Schreib mindestens zwei, drei Sätze.'); return; }
      const btn = this; btn.disabled = true; D.$('#fey-st', host).textContent = RW.Tutor.available() ? 'Die KI liest deine Erklärung …' : 'Prüfe Schlüsselbegriffe …';
      RW.Tutor.feynman(t, text).then(function (r) {
        St.state.feynman[id] = { ts: Date.now(), text: text.slice(0, 2000), score: r.score }; St.touch();
        const li = function (arr) { return arr.length ? '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="small muted">–</p>'; };
        D.$('#fey-out', host).innerHTML = '<div class="card" style="margin-top:12px"><div class="spread"><b>Bewertung ' + (r.ai ? '(KI)' : '(Schlüsselbegriffe, offline)') + '</b><span class="chip ' + (r.score >= 70 ? 'green' : r.score >= 40 ? 'amber' : 'red') + '">' + r.score + ' / 100</span></div>' +
          '<div class="grid g3" style="margin-top:8px"><div><b class="small">Gut erklärt</b>' + li(r.good) + '</div><div><b class="small">Fehlt noch</b>' + li(r.missing) + '</div><div><b class="small">Fachliche Fehler</b>' + li(r.wrong || []) + '</div></div><div class="notice blue" style="margin-top:8px">' + esc(r.tip) + '</div></div>';
        D.$('#fey-st', host).textContent = ''; btn.disabled = false;
      });
    });
    host.addEventListener('click', function (e) {
      if (e.target.closest('[data-prac]')) RW.Session.start({ title: t.title, items: RW.Session.forTopic(id, 5), back: '#thema/' + id });
      if (e.target.closest('[data-cards]')) RW.Session.start({ title: 'Karteikarten: ' + t.title, items: cards.map(function (c) { return { t: 'card', id: c.id }; }), back: '#thema/' + id });
      if (e.target.closest('[data-tut]')) RW.App.openTutor({ topic: t });
      const o = e.target.closest('[data-orig]'); if (o) RW.Session.start({ title: t.title + ' – Original', items: [{ t: 'orig', id: o.getAttribute('data-orig') }], back: '#thema/' + id });
    });
    if (anchor === 'feynman') setTimeout(function () { const f = D.$('#feynman', host); if (f) f.scrollIntoView(); }, 50);
  };
  function SRS_level(id) { const tp = St.state.topics[id]; return tp ? tp.level : 1; }

  /* ================= LERNPLAN ================= */
  V.plan = function (host) {
    const s = St.state.settings, plan = RW.Planner.build(St.state);
    host.innerHTML = '<div class="page-head"><div><h1>Dein Lernplan</h1><p>Grundlagen zuerst, wichtige Themen bevorzugt, Wiederholungen täglich, in der letzten Phase Prüfungstraining. Der Plan rechnet sich nach jeder Übung neu.</p></div></div>' +
      '<form class="card grid g3" id="plan-f"><div class="field"><label class="f" for="pl-date">Datum der GLN</label><input type="date" id="pl-date" value="' + esc(s.glnDate) + '"></div>' +
      '<div class="field"><label class="f" for="pl-min">Minuten pro Lerntag</label><input type="number" id="pl-min" min="10" max="240" step="5" value="' + esc(s.minutesPerDay) + '"></div>' +
      '<div class="field"><label class="f" for="pl-days">Lerntage pro Woche</label><select id="pl-days">' + [3, 4, 5, 6, 7].map(function (n) { return '<option' + (+s.daysPerWeek === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<div><button class="btn primary">Plan aktualisieren</button></div></form>' +
      (plan.crash ? '<div class="notice blue section"><b>Crashkurs-Modus:</b> Bis zur GLN sind es höchstens 3 Tage. Der Plan konzentriert sich auf die Themen mit den meisten Punkten – ca. 5–6 Stunden pro Tag, in 50-Minuten-Blöcken. Was liegen bleibt, kommt am nächsten Tag zuerst.</div>' : '') +
      (plan.tight ? '<div class="notice red section">Die Zeit ist knapp: Du bräuchtest etwa ' + plan.totalNeed + ' Minuten, hast aber nur ca. ' + plan.capacity + '. Der Plan konzentriert sich deshalb auf die prüfungsrelevantesten Themen. Mehr Minuten pro Tag helfen.' + (plan.uncovered.length ? ' Nicht mehr eingeplant: ' + esc(plan.uncovered.join(', ')) + '.' : '') + '</div>' : '') +
      '<div class="section"><h2>' + (plan.crash ? 'Crashkurs bis zur GLN am ' + U.fmtDate(plan.gln) : plan.days.length + ' Lerntage bis zur GLN' + (s.glnDate ? ' am ' + U.fmtDate(plan.gln) : ' (Annahme: in 4 Wochen)')) + '</h2></div>' +
      '<div class="stack">' + plan.days.map(function (d, i) {
        return '<div class="card' + (i === 0 ? '' : ' flat') + '"><div class="spread"><b>' + (i === 0 ? 'Heute · ' : '') + U.fmtDate(d.date) + (d.crash ? ' · ' + esc(d.title) : d.exam ? ' <span class="chip blue">Prüfungstraining</span>' : '') + '</b><span class="chip">' + (d.crash ? U.fmtMin(d.minutes * 60) : d.minutes + ' min') + '</span></div><ul class="small" style="padding-left:18px;margin:6px 0 0">' + d.blocks.map(function (b) { return '<li>' + esc(b.label) + ' · ' + b.minutes + ' min</li>'; }).join('') + '</ul>' + (i === 0 ? '<a class="btn primary small" style="margin-top:10px" href="#heute">Heute starten</a>' : '') + '</div>';
      }).join('') + '</div>';
    D.$('#plan-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      s.glnDate = D.$('#pl-date', host).value; s.minutesPerDay = U.clamp(+D.$('#pl-min', host).value || 30, 10, 240); s.daysPerWeek = +D.$('#pl-days', host).value;
      St.touch(); D.toast('Plan aktualisiert.'); V.plan(host);
    });
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
