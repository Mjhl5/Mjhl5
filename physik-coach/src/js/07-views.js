/* ===================== Ansichten ===================== */
function page(html, wide) { const m = $('#main'); m.innerHTML = '<div class="wrap' + (wide ? ' wide' : '') + '">' + rich(html) + '</div>'; return m.firstElementChild; }
const crumb = (href, label) => '<a class="crumb" href="#' + href + '">' + ico('back', 16) + ' ' + label + '</a>';
const skName = k => rich(SKILLS[k] ? SKILLS[k].n : k);
const lessonOf = k => SKILLS[k] ? SKILLS[k].l : 1;
function statusPill(done, prog) { return done ? '<span class="pill green">' + ico('check', 14) + ' erledigt</span>' : prog ? '<span class="pill blue">' + pct(prog) + ' %</span>' : '<span class="pill">offen</span>'; }

/* ---------- Plan-Band ---------- */
function bandHTML() {
  const el = elapsedMs() / 60e3, tp = S.timer.start ? timePhase().id : 0;
  return '<div class="band" role="img" aria-label="Lernplan über 120 Minuten"><div class="bar">' + PLAN.map(p => {
    const d = phaseDone(p.id), pr = d ? 1 : phaseProgress(p.id);
    return '<div class="seg' + (p.id === tp ? ' cur' : '') + (d ? ' done' : '') + '" style="flex:' + (p.to - p.from) + ' 1 0" title="' + esc(p.n) + '"><i class="fill" style="width:' + pct(pr) + '%"></i><span>' + p.id + '</span></div>';
  }).join('') + '</div>' + (S.timer.start ? '<div class="needle" id="needle" style="left:' + (clamp(el / 120, 0, 1) * 100) + '%" data-t="' + Math.floor(el) + ' min"></div>' : '') +
    '<div class="ticks">' + [0, 10, 35, 55, 80, 100, 120].map(m => '<span style="left:' + (m / 120 * 100) + '%">' + m + '</span>').join('') + '</div></div>';
}
function planListHTML() {
  const np = nextStep().p;
  return '<ul class="plan">' + PLAN.map(p => {
    const d = phaseDone(p.id), pr = d ? 1 : phaseProgress(p.id);
    return '<li class="' + (p.id === np ? 'cur ' : '') + (d ? 'done' : '') + '"><span class="tm">' + p.from + '–' + p.to + '</span><div><div class="nm">' + p.id + ' · ' + p.n + '</div><div class="ds">' + p.d + '</div></div>' +
      '<a class="btn sm ' + (p.id === np ? '' : 'ghost') + '" href="#' + p.r + '">' + (p.id === np ? 'Weiter' : d ? 'Ansehen' : 'Öffnen') + '</a><div class="pb"><i style="width:' + pct(pr) + '%"></i></div></li>';
  }).join('') + '</ul>';
}
function skillsHTML() {
  let h = '';
  Object.keys(TOPICS).forEach(t => {
    h += '<div class="tgroup">' + TOPICS[t] + '</div><div class="skills">';
    Object.keys(SKILLS).filter(k => SKILLS[k].t === t).forEach(k => {
      const m = mastery(k), seen = seenSkill(k), cls = !seen ? '' : m >= 0.75 ? 'hi' : m >= 0.5 ? 'mid' : 'lo';
      h += '<div class="sk ' + cls + '"><span>' + skName(k) + '</span><span class="v">' + (seen ? pct(m) + ' %' : 'neu') + '</span><div class="bar"><i style="width:' + (seen ? pct(m) : 0) + '%"></i></div></div>';
    });
    h += '</div>';
  });
  return h;
}

/* ---------- Willkommen & Dashboard ---------- */
function viewWelcome() {
  page('<h1>In 2 Stunden fit für die Physik-Arbeit</h1><p class="lead">Beschleunigung, Ortsfaktor, Messversuch und Messreihen – Schritt für Schritt erklärt, mit Simulationen, Rechentraining und einer echten Prüfungssimulation mit Note.</p>' +
    '<div class="cols"><div>' + bandHTML() + planListHTML() + '</div><div class="stack">' +
    '<div class="card tint"><h3>So arbeiten wir</h3><ul><li><b>Du denkst selbst.</b> Fast jeder Schritt endet mit einer Frage. Erst wenn du sie kannst, geht es weiter.</li><li><b>Fehler sind gut.</b> Ich erkläre jeden Fehler, zeige dir den richtigen Denkweg und ein leichteres Beispiel – und frage später nochmal nach.</li><li><b>Die Uhr läuft 120 Minuten.</b> Tippe oben auf die Uhr für eine Pause. Dein Fortschritt wird automatisch gespeichert.</li></ul></div>' +
    '<div class="box falle"><b>Ich habe dein Arbeitsblatt nachgerechnet.</b> Aufgabe 6 stimmt ($g = 0,8 [m/s²]$). Bei Aufgabe 7 passt Messreihe 2 (≈ 11,3 m/s²) zu <b>keinem</b> der drei Himmelskörper – das schauen wir uns in Phase 5 genau an.</div>' +
    '<button type="button" class="btn big block" data-act="begin">Los geht\'s: Einstufungstest starten ' + ico('arrow', 20) + '</button><p class="small">Startet die 120-Minuten-Uhr. 12 Fragen, etwa 8 Minuten.</p></div></div>', true);
  $('[data-act="begin"]').addEventListener('click', () => { startTimer(); go('einstufung'); });
}
function viewStart() {
  if (!S.timer.start && !S.placement.done) return viewWelcome();
  const ns = nextStep(), tp = timePhase(), rem = remainingMs();
  const behind = S.timer.start && tp.id > ns.p && !S.timer.pausedAt;
  const due = dueKeys(isPickable).length, dueC = dueKeys(k => k.startsWith('c:')).length;
  const nd = nextDueIn();
  const best = S.exam.hist.length ? S.exam.hist.reduce((b, e) => e.p15 > b.p15 ? e : b) : null;
  const el = page('<h1 class="sr">Dein Lernplan</h1><div class="cols"><div>' +
    '<div class="now"><div class="k1">Jetzt dran · Phase ' + ns.p + ' von 7</div><div class="ph">' + rich(ns.t) + '</div>' +
    '<div><div class="clock" id="bigClock">' + fmtClock(Math.max(0, rem)) + '</div><div class="k1">' + (rem > 0 ? 'Lernzeit übrig · laut Plan jetzt: ' + tp.n : 'Die 120 Minuten sind um – mach noch den Spickzettel und schlaf gut!') + (S.timer.pausedAt ? ' · <b>pausiert</b>' : '') + '</div></div>' +
    (behind ? '<div class="behind">Du bist etwa ' + Math.max(1, Math.round(elapsedMs() / 60e3 - PLAN[ns.p - 1].to)) + ' Min hinter dem Plan. Kein Stress – aber wenn du dich sicher fühlst, spring weiter, damit Zeit fürs Rechnen und die Prüfung bleibt. <button type="button" class="linkbtn" style="color:inherit" data-act="skip" data-p="' + tp.id + '">Zu Phase ' + tp.id + ' springen</button></div>' : '') +
    '<div class="row"><a class="btn" href="#' + ns.r + '">Weiter ' + ico('arrow', 18) + '</a><button type="button" class="btn ghostw" data-act="pause">' + (S.timer.pausedAt ? 'Fortsetzen' : 'Pause') + '</button></div></div>' +
    bandHTML() + planListHTML() + '</div><div class="stack">' +
    '<div class="card"><h3>Wiederholen</h3>' + (due ? '<p><b>' + due + ' Aufgabe' + (due > 1 ? 'n' : '') + '</b> warten auf Wiederholung – vor allem deine Fehler.</p><a class="btn block" href="#wiederholen">' + ico('repeat', 18) + ' Jetzt wiederholen</a>' : '<p class="small">Gerade ist nichts fällig.' + (nd ? ' Nächste Wiederholung in ' + Math.max(1, Math.round(nd / 60e3)) + ' Min.' : '') + '</p>') +
    (dueC ? '<p class="small" style="margin-top:10px">' + dueC + ' Karteikarte' + (dueC > 1 ? 'n' : '') + ' fällig · <a href="#karten">Karteikarten</a></p>' : '') + '</div>' +
    '<div class="card"><h3>Dein Wissen</h3>' + skillsHTML() + '</div>' +
    '<div class="card"><h3>Statistik</h3><div class="stats"><div class="stat"><b>' + S.stats.n + '</b><span>Antworten</span></div><div class="stat"><b>' + (S.stats.n ? pct(S.stats.ok / S.stats.n) + ' %' : '–') + '</b><span>richtig</span></div><div class="stat"><b>' + (best ? best.label : '–') + '</b><span>beste Probe-Note</span></div></div></div>' +
    '<div class="card"><h3>Werkzeuge</h3><div class="tools">' +
    '<a class="tool" href="#spickzettel">' + ico('sheet') + ' Spickzettel</a><a class="tool" href="#simulationen">' + ico('flask') + ' Simulationen</a><a class="tool" href="#arbeitsblatt">' + ico('target') + ' Arbeitsblatt</a><a class="tool" href="#karten">' + ico('cards') + ' Karteikarten</a><a class="tool" href="#formeln">' + ico('sigma') + ' Formeln</a><button type="button" class="tool" data-act="settings">' + ico('more') + ' Einstellungen</button></div></div>' +
    '</div></div>', true);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'pause') { togglePause(); viewStart(); }
    if (b.dataset.act === 'skip') { skipTo(+b.dataset.p); go(PLAN[+b.dataset.p - 1].r); }
    if (b.dataset.act === 'settings') openSettings();
  });
}

/* ---------- Phase 1: Einstufung ---------- */
function viewPlacement() {
  startTimer();
  const P = S.placement;
  if (P.done) return viewPlacementResult();
  const i = Math.min(P.idx, PLACEMENT.length - 1), q = withKey(PLACEMENT[i]);
  const el = page(crumb('start', 'Plan') + '<div class="steph"><span class="small">Phase 1 · Einstufungstest</span><span class="small">Frage ' + (i + 1) + ' von ' + PLACEMENT.length + '</span></div><h1>Was weißt du schon?</h1>' +
    '<div class="dots">' + PLACEMENT.map((_, k) => '<i class="' + (k < i ? 'done' : k === i ? 'on' : '') + '"></i>').join('') + '</div>' +
    '<p class="small">Ehrlich antworten! Wenn du etwas nicht weißt, tippe auf „Weiß ich (noch) nicht" – Raten verfälscht deinen Plan. Die Lösungen siehst du am Ende.</p><div class="card" id="pq"></div>');
  mountQ($('#pq', el), q, { mode: 'quiet', onQuietAnswer: (a, idk, g) => {
    P.ans[q.id] = { ok: !!(g && g.ok), idk: !!idk };
    record({ key: q.key, skills: q.skills, ok: !!(g && g.ok), err: g && g.err, ctx: 'einstufung', review: q.review });
    P.idx = i + 1;
    if (P.idx >= PLACEMENT.length) { P.done = true; const sc = PLACEMENT.filter(x => P.ans[x.id] && P.ans[x.id].ok).length; P.res = { score: sc }; S.train.level = sc >= 10 ? 2 : 1; }
    save();
    setTimeout(viewPlacement, 220);
  } });
}
function viewPlacementResult() {
  const P = S.placement, sc = PLACEMENT.filter(x => P.ans[x.id] && P.ans[x.id].ok).length, n = PLACEMENT.length;
  const msg = sc <= 4 ? 'Du startest fast bei null – perfekt, genau dafür ist dieser Plan gemacht. Wir gehen alles Schritt für Schritt durch. In 2 Stunden schaffst du das.'
    : sc <= 8 ? 'Gute Basis! Einiges sitzt schon. Bei den roten Themen unten räumen wir jetzt auf.'
      : sc <= 11 ? 'Stark! Die Grundlagen sitzen fast. Geh die Lektionen zügig durch – die Checks zeigen dir, ob wirklich alles sitzt.' : 'Perfekt! Mach die Lektionen im Schnelldurchlauf und investiere die Zeit ins Rechnen und die Klassenarbeitsaufgaben.';
  const byT = {};
  PLACEMENT.forEach(q => { const t = SKILLS[q.skills[0]].t; byT[t] = byT[t] || [0, 0]; byT[t][1]++; if (P.ans[q.id] && P.ans[q.id].ok) byT[t][0]++; });
  const weak = []; PLACEMENT.forEach(q => { if (!(P.ans[q.id] && P.ans[q.id].ok)) q.skills.forEach(s => { if (!weak.includes(s)) weak.push(s); }); });
  page(crumb('start', 'Plan') + '<h1>Deine Einstufung</h1><div class="grade"><div class="gn" style="color:var(--blue)">' + sc + '/' + n + '</div><div><div class="gp">' + pct(sc / n) + ' % richtig</div><p>' + msg + '</p></div></div>' +
    '<h2>Nach Themen</h2><div class="skills">' + Object.keys(byT).sort().map(t => { const r = byT[t][0] / byT[t][1]; return '<div class="sk ' + (r >= 0.75 ? 'hi' : r >= 0.5 ? 'mid' : 'lo') + '"><span>' + TOPICS[t] + '</span><span class="v">' + byT[t][0] + '/' + byT[t][1] + '</span><div class="bar"><i style="width:' + pct(r) + '%"></i></div></div>'; }).join('') + '</div>' +
    (weak.length ? '<h2>Deine Schwerpunkte</h2><p>Darauf achten wir besonders – diese Fragen kommen später nochmal:</p><ul>' + weak.map(s => '<li>' + skName(s) + ' → <a href="#lektion-' + lessonOf(s) + '">Lektion ' + lessonOf(s) + '</a></li>').join('') + '</ul>' : '') +
    '<details><summary>Alle 12 Fragen mit Lösung</summary>' + PLACEMENT.map((q, i) => { const a = P.ans[q.id] || {}; return '<div class="rev"><div>' + (a.ok ? '<span class="pill green">richtig</span>' : a.idk ? '<span class="pill amber">nicht gewusst</span>' : '<span class="pill red">falsch</span>') + ' <b>' + (i + 1) + '.</b> ' + rich(q.q) + '</div><div class="small">' + correctText(q) + (q.ex ? ' – ' + rich(q.ex) : '') + '</div></div>'; }).join('') + '</details>' +
    '<div class="row" style="margin-top:18px"><a class="btn big" href="#lektion-1">Weiter zu Phase 2: Grundlagen ' + ico('arrow', 20) + '</a>' + (sc >= 11 ? '<button type="button" class="btn ghost" data-act="skip2">Lektionen überspringen → Phase 3</button>' : '') + '</div>');
  const sk = $('[data-act="skip2"]');
  if (sk) sk.addEventListener('click', () => { skipTo(3); go('formeln'); });
}

/* ---------- Phase 2: Lektionen ---------- */
function viewLearn() {
  page(crumb('start', 'Plan') + '<h1>Grundlagen verstehen</h1><p class="lead">Phase 2: sieben kurze Lektionen. Jeder Schritt endet mit einer Frage – erst wenn du sie kannst, geht es weiter.</p>' +
    '<ul class="lessons">' + LESSONS.map(l => {
      const st = S.lessons[l.id] || {}, d = lessonDone(l), focus = l.sk.some(s => seenSkill(s) && mastery(s) < 0.45);
      return '<li class="' + (d ? 'done' : '') + '"><a href="#lektion-' + l.n + '"><span class="no">' + (d ? '✓' : l.n) + '</span><span><span class="t">' + l.title + '</span><br><span class="s">ca. ' + l.min + ' Min · ' + l.steps.length + ' Schritte' + (st.step && !d ? ' · bei Schritt ' + (st.step + 1) : '') + (focus ? ' · <b style="color:var(--red)">Schwerpunkt</b>' : '') + '</span></span>' + ico('arrow', 18) + '</a></li>';
    }).join('') + '</ul><h2>Außerdem</h2><div class="tools"><a class="tool" href="#formeln">' + ico('sigma') + ' Formeln & Einheiten</a><a class="tool" href="#simulationen">' + ico('flask') + ' Alle Simulationen</a><a class="tool" href="#spickzettel">' + ico('sheet') + ' Spickzettel</a><a class="tool" href="#karten">' + ico('cards') + ' Karteikarten</a></div>');
}
function viewLesson(n, forceStep) {
  const L = LESSONS[n - 1];
  if (!L) return go('lernen');
  const st = S.lessons[L.id] || (S.lessons[L.id] = { step: 0, done: false });
  let idx = forceStep != null ? forceStep : (st.done ? 0 : Math.min(st.step, L.steps.length - 1));
  if (idx >= L.steps.length) return lessonSummary(L);
  const s = L.steps[idx];
  const el = page(crumb('lernen', 'Alle Lektionen') + '<div class="steph"><span class="small">Lektion ' + L.n + ' von 7 · ca. ' + L.min + ' Min</span><span class="small">Schritt ' + (idx + 1) + ' von ' + L.steps.length + '</span></div>' +
    '<h1>' + L.title + '</h1><div class="dots">' + L.steps.map((_, k) => '<i class="' + (k < idx ? 'done' : k === idx ? 'on' : '') + '"></i>').join('') + '</div>' +
    '<h2 style="margin-top:.6em">' + s.t + '</h2><div class="lh">' + rich(s.h) + '</div><div class="widget"></div><div class="after" hidden>' + rich(s.after || '') + '</div>' +
    '<div class="check"><div class="ck">' + ico('pencil', 16) + ' Verständnis-Check</div><div class="cq"></div></div>' +
    '<div class="navrow">' + (idx > 0 ? '<button type="button" class="btn ghost sm" data-act="prev">' + ico('back', 16) + ' Zurück</button>' : '<span></span>') + (idx < st.step || st.done ? '<button type="button" class="btn ghost sm" data-act="skip">Schon erledigt – weiter ' + ico('arrow', 16) + '</button>' : '') + '</div>');
  if (s.w) mountWidget($('.widget', el), s.w);
  const advance = () => {
    if (idx + 1 > st.step) st.step = idx + 1;
    if (idx + 1 >= L.steps.length) { st.done = true; save(); lessonSummary(L); }
    else { save(); viewLesson(n, idx + 1); }
    window.scrollTo(0, 0);
  };
  mountQ($('.cq', el), withKey(s.c), { ctx: 'lektion', nextLabel: idx + 1 >= L.steps.length ? 'Lektion abschließen' : 'Nächster Schritt', onResolved: () => { const a = $('.after', el); if (a && s.after) a.hidden = false; }, onNext: advance });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.closest('.q')) return;
    if (b.dataset.act === 'prev') { viewLesson(n, idx - 1); window.scrollTo(0, 0); }
    if (b.dataset.act === 'skip') advance();
  });
}
function lessonSummary(L) {
  const next = LESSONS[L.n];
  page(crumb('lernen', 'Alle Lektionen') + '<h1>Lektion ' + L.n + ' geschafft ' + '<span class="hand green">✓</span></h1><div class="box ok"><b>Das hast du gelernt:</b><ul>' + L.sum.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul></div>' +
    '<p class="small">Sag die drei Punkte einmal laut, ohne hinzuschauen. Das ist aktives Erinnern – damit bleibt es hängen.</p>' +
    '<div class="row">' + (next ? '<a class="btn big" href="#lektion-' + next.n + '">Lektion ' + next.n + ': ' + next.title + ' ' + ico('arrow', 18) + '</a>' : '<a class="btn big" href="#formeln">Weiter zu Phase 3: Formeln ' + ico('arrow', 18) + '</a>') + '<button type="button" class="btn ghost" data-act="again">Lektion nochmal</button></div>');
  $('[data-act="again"]').addEventListener('click', () => { viewLesson(L.n, 0); window.scrollTo(0, 0); });
}

/* ---------- Abschnitte (aufklappbare Aktivitäten) ---------- */
function sections(el, list) {
  el.innerHTML += list.map((s, i) => '<div class="card" style="margin-top:14px" data-sec="' + i + '"><div class="row between"><h3 style="margin:0">' + s.title + '</h3>' + statusPill(s.done(), 0) + '</div>' + (s.sub ? '<p class="small">' + rich(s.sub) + '</p>' : '') + '<div class="secbody"><button type="button" class="btn ' + (s.done() ? 'ghost' : '') + '" data-open="' + i + '">' + (s.done() ? 'Nochmal' : s.btn || 'Starten') + '</button></div></div>').join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    const i = +b.dataset.open, s = list[i], card = $('[data-sec="' + i + '"]', el), body = $('.secbody', card);
    body.innerHTML = '';
    s.open(body, () => { const p = $('.pill', card); if (p) p.outerHTML = statusPill(true, 0); updateHeader(); });
  });
}
function runSeq(el, items, o) {
  let i = 0, ok = 0;
  function show() {
    if (i >= items.length) { if (o.onDone) o.onDone(ok, items.length); return; }
    el.innerHTML = '<p class="small">' + (o.label || 'Frage') + ' ' + (i + 1) + ' von ' + items.length + '</p><div class="sq"></div>';
    mountQ($('.sq', el), withKey(items[i]), { ctx: o.ctx, nextLabel: i === items.length - 1 ? 'Fertig' : 'Nächste Frage', onNext: r => { if (r.firstOk) ok++; i++; show(); } });
  }
  show();
}

/* ---------- Phase 3: Formeln ---------- */
function formulaCardHTML(F) {
  return '<div class="card" style="margin:12px 0"><h3 style="margin-top:0">' + F.name + '</h3><div class="fbig">' + rich(F.f) + (F.f2 ? ' &nbsp; und &nbsp; ' + rich(F.f2) : '') + '</div>' +
    '<div class="scroll"><table class="tab"><thead><tr><th>Zeichen</th><th>Bedeutung</th><th>Einheit</th></tr></thead><tbody>' + F.parts.map(p => '<tr><td>' + rich(p[0]) + '</td><td>' + p[1] + '</td><td>' + esc(p[2]) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p><b>Wann?</b> ' + rich(F.when) + '</p><p class="calc"><b>Beispiel:</b> ' + rich(F.ex) + '</p><div class="box esel"><b>Eselsbrücke:</b> ' + rich(F.esel) + '</div></div>';
}
function formulaTestQ(F) {
  const meanings = F.parts.map(p => p[1]), units = Array.from(new Set(F.parts.map(p => p[2])));
  const mDis = ['Weg', 'Volumen', 'Temperatur', 'Gewichtskraft', 'Masse'].filter(x => !meanings.some(m => m.includes(x)));
  const uDis = ['kg', 'N', 'm/s', 'm/s²', 's', 'N/kg', 'm'].filter(u => !units.some(x => x === u || x.indexOf(u) >= 0));
  const sk = formulaQ(F.id).skills;
  return { type: 'parts', key: 'f:' + F.id, skills: sk, imp: true, intro: '<p class="small">Die Formelkarte ist jetzt abgedeckt. Schaffst du alles aus dem Kopf?</p>', parts: [
    Object.assign(formulaQ(F.id), { plabel: '1. Formel aufschreiben', q: 'Schreib die Formel auf: ' + F.name + '.' }),
    { plabel: '2. Bedeutung', type: 'match', skills: sk, q: 'Was bedeuten die Zeichen?', rows: F.parts.map(p => [p[0], p[1]]), choices: meanings.concat(R.sample(mDis, 2)), ex: F.parts.map(p => rich(p[0]) + ' = ' + p[1]).join(' · ') },
    { plabel: '3. Einheiten', type: 'match', skills: ['einheit'], q: 'Welche Einheiten gehören dazu?', rows: F.parts.map(p => [p[0], p[2]]), choices: units.concat(R.sample(uDis, Math.min(2, uDis.length))), ex: F.parts.map(p => rich(p[0]) + ': ' + p[2]).join(' · ') },
    { plabel: '4. Wann brauchst du sie?', type: 'mc', skills: sk, q: F.whenQ.q, opts: F.whenQ.opts, a: 0, ex: F.when },
    Object.assign({ plabel: '5. Werte einsetzen', type: 'num', skills: sk, units: ['m/s', 'm/s²', 's', 'N', 'kg'] }, F.insQ)] };
}
function viewFormulas() {
  const el = page(crumb('start', 'Plan') + '<h1>Formeln & Einheiten</h1><p class="lead">Phase 3: Erst anschauen, dann abdecken und aus dem Kopf aufschreiben. Was du falsch machst, teste ich später nochmal.</p>');
  const list = [
    { title: '1 · Formelkarten anschauen', sub: 'Alle Formeln mit Bedeutung, Einheit, Einsatz und Eselsbrücke.', done: () => !!S.flags.fcards, btn: 'Karten zeigen',
      open: (b, done) => { b.innerHTML = FORMULAS.map(formulaCardHTML).join('') + '<button type="button" class="btn block" data-x="ok">Angeschaut – jetzt abdecken und testen!</button>'; $('[data-x="ok"]', b).addEventListener('click', () => { S.flags.fcards = true; save(); done(); b.innerHTML = '<p>' + ico('check', 18) + ' Weiter mit Abschnitt 2.</p>'; }); } },
    { title: '2 · Abdecken & aus dem Kopf', sub: 'Für jede Formel: aufschreiben, Zeichen, Einheiten, Einsatz, Einsetzen. ' + CORE_F.filter(f => S.flags['fok_' + f]).length + ' von ' + CORE_F.length + ' bestanden.', done: () => CORE_F.every(f => S.flags['fok_' + f]), btn: 'Formel-Tests',
      open: (b, done) => {
        const draw = () => {
          b.innerHTML = '<div class="tools">' + FORMULAS.map((F, i) => '<button type="button" class="tool" data-f="' + i + '">' + (S.flags['fok_' + F.id] ? '<span style="color:var(--green)">' + ico('check') + '</span>' : ico('pencil')) + ' ' + F.name + '</button>').join('') + '</div>';
        };
        draw();
        b.onclick = e => {
          const t = e.target.closest('[data-f]'); if (!t) return;
          const F = FORMULAS[+t.dataset.f];
          b.innerHTML = '<div class="tq"></div>';
          mountQ($('.tq', b), formulaTestQ(F), { ctx: 'formel', nextLabel: 'Test beenden', onNext: r => {
            const pass = r.score >= 0.8;
            if (pass) S.flags['fok_' + F.id] = true;
            S.fstat = S.fstat || {}; S.fstat[F.id] = (S.fstat[F.id] || 0) + 1; save();
            b.innerHTML = '<div class="box ' + (pass ? 'ok' : 'falle') + '">' + (pass ? '<b>Bestanden!</b> ' + F.name + ' sitzt.' : '<b>Noch nicht sicher</b> (' + pct(r.score) + ' %). Schau dir die Karte nochmal an – der Test kommt in der Wiederholung wieder.') + '</div><div class="row"><button type="button" class="btn" data-back>Zur Formel-Übersicht</button></div>';
            $('[data-back]', b).addEventListener('click', () => { draw(); });
            if (CORE_F.every(f => S.flags['fok_' + f])) done();
            updateHeader();
          } });
        };
      } },
    { title: '3 · Formeldreieck', sub: 'So stellst du $a = {Δv|Δt}$ und $F_G = m · g$ um.', done: () => !!S.flags.tri, btn: 'Ausprobieren',
      open: (b, done) => { mountWidget(b, 'triangle'); S.flags.tri = true; save(); done(); } },
    { title: '4 · Einheiten-Blitz', sub: '8 schnelle Fragen zu m/s, m/s², N/kg, N und kg.', done: () => !!S.flags.units,
      open: (b, done) => runSeq(b, R.shuffle(UNITS), { ctx: 'einheiten', label: 'Einheit', onDone: (ok, n) => { S.flags.units = true; save(); done(); b.innerHTML = '<div class="box ' + (ok >= n - 1 ? 'ok' : 'esel') + '"><b>' + ok + ' von ' + n + '</b> im ersten Versuch richtig. ' + (ok >= n - 1 ? 'Einheiten sitzen!' : 'Die falschen kommen in der Wiederholung nochmal.') + '</div>'; } }) },
    { title: '5 · Lückentexte & die 6 Schritte', sub: 'Merksätze ergänzen und das Rechen-Schema ordnen.', done: () => !!S.flags.order6,
      open: (b, done) => runSeq(b, CLOZE3.concat([ORDER6]), { ctx: 'formel', onDone: () => { S.flags.order6 = true; save(); done(); b.innerHTML = '<div class="box ok"><b>Geschafft.</b> Gegeben – Gesucht – Formel – Einsetzen – Rechnen – Ergebnis: Dieses Schema nutzt du ab jetzt bei jeder Rechnung.</div>'; } }) },
    { title: '6 · Karteikarten-Runde', sub: 'Aktives Erinnern mit Wiederholung: ' + Math.min(10, S.flags.cardsN || 0) + ' von 10 Karten gelernt.', done: () => (S.flags.cardsN || 0) >= 10, btn: 'Zu den Karteikarten',
      open: () => go('karten') },
  ];
  sections(el, list);
}

/* ---------- Phase 4: Rechnen ---------- */
function mountWorked(el, W, onDone) {
  let k = 0;
  function draw() {
    el.innerHTML = '<div class="task"><p><b>Aufgabe:</b> ' + rich(W.task) + '</p></div><ol class="six">' + W.steps.slice(0, k).map(s => '<li><div><b>' + s[0] + ':</b> ' + rich(s[1]) + (s[2] ? '<br><span class="small">' + rich(s[2]) + '</span>' : '') + '</div></li>').join('') + '</ol>' +
      (k < W.steps.length ? '<div class="box esel"><b>Erst selbst überlegen:</b> Was schreibst du bei „' + W.steps[k][0] + '"? Sag es laut oder schreib es auf – dann aufdecken.</div><button type="button" class="btn" data-rev>' + W.steps[k][0] + ' aufdecken</button>'
        : '<div class="box ok"><b>Fertig!</b> Genau dieses Schema schreibst du in der Arbeit hin – dann gibt es auch für Zwischenschritte Punkte. Ergebnis doppelt unterstreichen!</div>');
  }
  el.onclick = e => { if (e.target.closest('[data-rev]')) { k++; draw(); if (k >= W.steps.length && onDone) onDone(); } };
  draw();
}
function viewCalc() {
  const el = page(crumb('start', 'Plan') + '<h1>Rechnen Schritt für Schritt</h1><p class="lead">Phase 4: Erst eine Musterlösung, dann löst du selbst – ohne dass ich die Lösung vorher verrate.</p>' +
    '<div class="box merke"><b>Das Schema für jede Rechnung:</b> 1. Gegeben · 2. Gesucht · 3. Formel · 4. Einsetzen · 5. Rechnen · 6. Ergebnis mit Einheit</div>');
  const guided = (b, G, flag, done) => { mountQ(b, G, { ctx: 'gefuehrt', nextLabel: 'Aufgabe abschließen', onNext: r => { S.flags[flag] = true; save(); done(); b.innerHTML = '<div class="box ' + (r.score >= 0.8 ? 'ok' : 'esel') + '"><b>' + pct(r.score) + ' %</b> der Schritte im ersten Versuch richtig. ' + (r.score >= 0.8 ? 'Sehr gut – du kannst das Schema!' : 'Die Fehler kommen im Training gleich nochmal dran.') + '</div>'; } }); };
  sections(el, [
    { title: 'Musterlösung 1: Das Auto (0 → 100 km/h)', sub: 'Mit Umrechnung km/h → m/s.', done: () => !!S.flags.w1, btn: 'Ansehen', open: (b, done) => mountWorked(b, WORKED[0], () => { S.flags.w1 = true; save(); done(); }) },
    { title: 'Jetzt du: Das Motorrad', sub: 'Gleiche Art Aufgabe – du füllst jeden Schritt selbst aus.', done: () => !!S.flags.g1, open: (b, done) => guided(b, GUIDED[0], 'g1', done) },
    { title: 'Musterlösung 2: Fallversuch mit Ablenkungen', sub: 'Wie die Roboter-Aufgabe: Was brauche ich, was nicht?', done: () => !!S.flags.w2, btn: 'Ansehen', open: (b, done) => mountWorked(b, WORKED[1], () => { S.flags.w2 = true; save(); done(); }) },
    { title: 'Jetzt du: Die Raumsonde', sub: 'Erst sortieren, dann rechnen, dann zuordnen.', done: () => !!S.flags.g2, open: (b, done) => guided(b, GUIDED[1], 'g2', done) },
    { title: 'Rechentraining Level 2', sub: '8 Aufgaben mit neuen Zahlen. Die Schwierigkeit passt sich dir an.', done: () => !!S.flags.r2, btn: 'Training starten', open: () => startRound({ kind: 'train', level: 2, n: 8, title: 'Rechentraining Level 2', flag: 'r2', back: 'rechnen' }) },
  ]);
}

/* ---------- Phase 5: Klassenarbeitsniveau ---------- */
function viewExamLevel() {
  const el = page(crumb('start', 'Plan') + '<h1>Klassenarbeitsniveau</h1><p class="lead">Phase 5: Jetzt kommt alles zusammen – so, wie es in der Arbeit drankommt.</p>');
  sections(el, [
    { title: 'Dein Arbeitsblatt: Aufgabe 6 & 7 – geprüft', sub: 'Erst selbst lösen, dann die nachgerechnete Lösung (mit der Unstimmigkeit bei Messreihe 2).', done: () => S.flags.s6a && S.flags.s6b && S.flags.s7, btn: 'Zum Arbeitsblatt', open: () => go('arbeitsblatt') },
    { title: 'Messgerät-Simulator', sub: 'Der Roboter lässt Steine fallen – du bestimmst $g$ und findest heraus, wo er steht.', done: () => !!S.flags.dev, btn: 'Simulator öffnen', open: (b, done) => { mountWidget(b, 'device', { onDone: () => { if (S.flags.dev) done(); } }); } },
    { title: 'Level-3-Runde', sub: 'Messgerät mit Ablenkungen, Messreihen, Fehler finden, Gewichtskraft. 6 Aufgaben.', done: () => !!S.flags.r3, btn: 'Runde starten', open: () => startRound({ kind: 'train', level: 3, n: 6, title: 'Klassenarbeitsniveau (Level 3)', flag: 'r3', back: 'klassenarbeit' }) },
  ]);
  el.insertAdjacentHTML('beforeend', '<h2>Die 6 typischen Fallen</h2><div class="cheat">' + [
    ['$v₁$ vergessen', 'Startet der Körper nicht bei 0, immer erst $Δv = v₂ − v₁$.'],
    ['km/h nicht umgerechnet', 'Vor dem Rechnen: km/h : 3,6 = m/s.'],
    ['Bruch umgedreht', '$Δv$ oben, $Δt$ unten. Änderung <b>pro</b> Zeit.'],
    ['Falsche Einheit', '$a$ und $g$ in m/s² (oder N/kg), nicht m/s.'],
    ['Ablenkungen benutzt', 'Masse, Volumen, Temperatur, Länge: für $g$ egal.'],
    ['Erzwungene Zuordnung', 'Passt eine Messreihe zu keinem Planeten: genau das hinschreiben.']].map(x => '<div class="card"><h3>' + rich(x[0]) + '</h3><p class="small">' + rich(x[1]) + '</p></div>').join('') + '</div>');
}

/* ---------- Arbeitsblatt ---------- */
const S6A = { id: 'S6A', type: 'parts', skills: ['messung'], parts: [
  { plabel: 'Welche Größe?', type: 'mc', skills: ['messung'], q: 'Welche zusätzliche Größe muss das Gerät messen?', opts: ['Die Zeit $Δt$, die der Stein vom Eintritt bis zum Austritt braucht.', 'Die Masse des Steins.', 'Die Länge des Messgeräts.', 'Die Temperatur auf dem Planeten.'], a: 0, fb: { 1: 'Die Masse spielt beim freien Fall keine Rolle.', 2: 'Die Länge kommt in $a = {Δv|Δt}$ nicht vor.', 3: 'Die Temperatur hat mit der Beschleunigung nichts zu tun.' }, ex: 'Beschleunigung = Geschwindigkeitsänderung pro Zeit.' },
  { plabel: 'Formel', type: 'formula', skills: ['messung', 'formel'], q: 'Wie bestimmt das Gerät damit die Beschleunigung? Baue die Formel.', f: 'gdev' }] };
const S6B = { id: 'S6B', type: 'parts', skills: ['messung', 'formel'], parts: [
  { plabel: 'Sortieren', type: 'multi', skills: ['messung'], q: 'Welche Angaben brauchst du für den Ortsfaktor?', opts: ['Masse 2 kg', 'Volumen 10 cm³', 'Länge 90 cm', 'Zeit 1,5 s', '$v₁ = 0,2 [m/s]$', '$v₂ = 1,4 [m/s]$', 'Temperatur 200 °C', 'keine Atmosphäre (als Begründung)'], a: [3, 4, 5, 7], ex: 'Rechnen mit $v₁$, $v₂$, $Δt$. Begründung: keine Atmosphäre → freier Fall → $a = g$.' },
  { plabel: 'Δv berechnen', type: 'num', skills: ['delta'], q: 'Berechne $Δv$.', label: '$Δv$ =', a: 1.2, unit: 'm/s', units: ['m/s', 'm/s²', 's'], diag: [{ v: 1.6, t: 'summe', m: 'Plus statt Minus: $1,4 − 0,2$.' }, { v: -1.2, t: 'vorz', m: 'Danach minus Davor: $1,4 − 0,2$.' }], sol: '$Δv = 1,4 [m/s] − 0,2 [m/s] = 1,2 [m/s]$' },
  { plabel: 'Ortsfaktor', type: 'num', skills: ['messung', 'formel'], q: 'Berechne den Ortsfaktor $g$.', label: '$g$ =', a: 0.8, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G,
    diag: [{ v: 0.9333, t: 'v1', m: 'Du hast $1,4 : 1,5$ gerechnet – da fehlt $v₁$! Erst $Δv = 1,4 − 0,2 = 1,2$.' }, { v: 1.25, t: 'kehr', m: 'Umgedreht: $1,5 : 1,2$. Richtig ist $1,2 : 1,5$.' }, { v: 1.8, t: 'mal', m: 'Malgenommen: $1,2 · 1,5$. Es wird geteilt.' }, { v: 0.6, t: 'ablenk', m: 'Du hast die 90 cm benutzt ($0,9 : 1,5$). Die Länge brauchst du nicht!' }, { v: 1.0667, t: 'summe', m: 'Plus statt Minus: $(1,4 + 0,2) : 1,5$.' }, { v: 1.2, t: 'ungeteilt', m: 'Das ist erst $Δv$. Noch durch 1,5 s teilen.' }],
    sol: '$g = {1,2 [m/s]|1,5 [s]} = 0,8 [m/s²]$' },
  { plabel: 'Bonus: Gewichtskraft', type: 'num', skills: ['gewicht'], q: 'Bonus: Welche Gewichtskraft hat der 2-kg-Stein auf diesem Planeten? (Jetzt brauchst du die Masse!)', label: '$F_G$ =', a: 1.6, unit: 'N', units: U_F, diag: [{ v: 2.5, t: 'formel', m: 'Geteilt statt mal: $F_G = m · g$.' }, { v: 19.62, t: 'formel', m: 'Das wäre auf der Erde. Hier ist $g = 0,8 [N/kg]$.' }], sol: '$F_G = m · g = 2 [kg] · 0,8 [N/kg] = 1,6 [N]$' }] };
const S7Q = { id: 'S7', type: 'parts', skills: ['messreihe'], parts: (() => {
  const P = [];
  const mc = (i, a, fb) => ({ plabel: 'Messreihe ' + i, type: 'mc', skills: ['messreihe'], q: 'Messreihe ' + i + ' passt zu …', opts: ['Mond (1,62 m/s²)', 'Mars (3,71 m/s²)', 'Jupiter (24,79 m/s²)', 'Zu keinem davon'], a, noShuffle: true, errAll: 'zuord', fb });
  const mean = (i, a, alt, first) => ({ plabel: 'Messreihe ' + i, type: 'num', skills: ['messreihe', 'formel'], q: 'Berechne für Messreihe ' + i + ' alle drei Werte $g = {Δv|Δt}$ und dann den Mittelwert.', label: '$g$ ≈', a, alt: [alt], tol: 0.03, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: [{ v: first, t: 'mittel', m: 'Das ist nur die erste Spalte. Rechne alle drei und bilde den Mittelwert.' }], sol: seriesSolution({ dv: SHEET.series[i - 1].dv, dt: SHEET.series[i - 1].dt }, ['mond', 'mars', 'jupiter'], '') });
  P.push({ plabel: 'Messreihe 1', type: 'num', skills: ['formel'], q: 'Zum Warmwerden: Messreihe 1, erste Spalte. Berechne $g = {Δv|Δt}$.', label: '$g$ =', a: 2.5 / 1.6, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: [{ v: 4, t: 'mal', m: 'Malgenommen: $2,5 · 1,6$. Teilen!' }, { v: 0.64, t: 'kehr', m: 'Umgedreht: $1,6 : 2,5$.' }], sol: '$g = {2,5 [m/s]|1,6 [s]} ≈ 1,56 [m/s²]$' });
  P.push(mean(1, 1.6068, 1.6265, 12));
  P.push(mc(1, 0, { 1: 'Mars hat 3,71 – dein Wert ist etwa 1,6.', 2: 'Viel zu groß.', 3: '1,6 liegt ganz nah an 1,62.' }));
  P.push(mean(2, 11.3929, 11.25, 12));
  P.push(mc(2, 3, { 0: '1,62 ist viel kleiner als 11,4.', 1: 'Mars hat 3,71 m/s² – dein Wert ist dreimal so groß! Nicht nehmen, nur weil Mars noch „übrig" ist.', 2: '24,79 ist mehr als doppelt so groß.' }));
  P.push(mean(3, 24.5686, 24.8, 24));
  P.push(mc(3, 2, { 0: 'Viel zu klein.', 1: 'Viel zu klein.', 3: '24,6 liegt ganz nah an 24,79 – das passt!' }));
  return P;
})() };
[S6A, S6B, S7Q].forEach(regQ);

function viewSheet() {
  const wsTable = '<div class="sheet-t"><table><tr><th></th><th>g₁</th><th>g₂</th><th>g₃</th><th>Mittel</th><th>passt zu</th></tr>' +
    SHEET.series.map((s, i) => { const st = seriesStats(s); const k = closestBody(st.mean, ['mond', 'mars', 'jupiter']); return '<tr' + (k ? '' : ' class="hl"') + '><td>Messreihe ' + (i + 1) + '</td>' + st.r.map(x => '<td>' + fmtF(x, 2) + '</td>').join('') + '<td>≈ ' + fmtF(st.mean, 2) + '</td><td>' + (k ? pName(k) + ' ✓' : '<b>keinem</b> ⚠') + '</td></tr>'; }).join('') + '</table></div>';
  const sol6a = '<div class="box ok"><b>Musterantwort 6a:</b> Das Messgerät misst zusätzlich die <b>Zeit $Δt$</b>, die der Stein für den Weg durch das Gerät braucht (Fallzeit). Damit gilt: $g = a = {Δv|Δt} = {v₂ − v₁|Δt}$.</div><p class="small"><b>Musterlösung geprüft ✓</b> „Die Fallzeit Δt ⇒ ā = Δv/Δt" ist richtig. ā („a mit Strich") heißt durchschnittliche Beschleunigung – bei dir einfach $a$ bzw. $g$.</p>';
  const sol6b = six({ geg: '$v₁ = 0,2 [m/s]$ · $v₂ = 1,4 [m/s]$ · $Δt = 1,5 [s]$<br><span class="small">Unwichtig: <s>2 kg</s>, <s>10 cm³</s>, <s>90 cm</s>, <s>200 °C</s>. „Keine Atmosphäre" heißt: kein Luftwiderstand → $a = g$.</span>', ges: 'Ortsfaktor $g$', formel: '$g = {Δv|Δt}$', ein: '$g = {1,4 [m/s] − 0,2 [m/s]|1,5 [s]}$', re: '$Δv = 1,2 [m/s]$ → $1,2 : 1,5 = 0,8$', erg: '$g = 0,8 [m/s²]$ (= 0,8 N/kg)', satz: 'Antwortsatz: Der Ortsfaktor auf dem Planeten beträgt 0,8 m/s².' }) +
    '<p class="small"><b>Musterlösung geprüft ✓</b> $Δv = 1,2 [m/s]$ und $g = 0,8 [m/s²]$ stimmen.</p><details><summary>Profi-Hinweis zur Länge 90 cm</summary><p>Die 90 cm passen rechnerisch nicht exakt zu den anderen Werten: Wird der Stein gleichmäßig von 0,2 auf 1,4 m/s schneller, ist er im Mittel 0,8 m/s schnell und legt in 1,5 s etwa $0,8 [m/s] · 1,5 [s] = 1,2 [m]$ zurück – nicht 0,9 m. Ein Grund mehr, die Länge nicht zu benutzen. Für die Arbeit zählt: $g = {Δv|Δt} = 0,8 [m/s²]$.</p></details>';
  const sol7 = wsTable + '<div class="box falle"><b>' + ico('warn', 18) + ' Unstimmigkeit im Arbeitsblatt</b><ul>' +
    '<li>Messreihe 2 ergibt $g ≈ 11,4 [m/s²]$ (Mittelwert der drei Einzelwerte) bzw. $11,25 [m/s²]$ (alle Δv addiert durch alle Δt addiert: $13,5 : 1,2$). Beides ist ≈ 11,3 m/s².</li>' +
    '<li>Das passt zu <b>keinem</b> der drei angegebenen Himmelskörper – vor allem <b>nicht zum Mars</b> (3,71 m/s²), auch wenn bei 3 Messreihen und 3 Planeten jeder einen Partner zu haben scheint.</li>' +
    '<li>Für den Mars gibt es also keine passende Messreihe.</li>' +
    '<li>Die handschriftliche Lösung schreibt „passt zu keinem" – <b>das stimmt</b>. Der Zusatz „erdähnlich" ist nur grob: Die Erde hat 9,81 m/s², der Messwert ist etwa 15 % größer, und die Erde steht gar nicht zur Auswahl. (Zum Vergleich: Neptun hat etwa 11 m/s².)</li>' +
    '<li>Vermutlich eine absichtliche Fangfrage oder ein Fehler in der Aufgabe. So oder so: rechnen, Ergebnis nennen, klar hinschreiben.</li></ul></div>' +
    '<div class="box ok"><b>So schreibst du es in der Arbeit:</b> Messreihe 1: $g ≈ 1,6 [m/s²]$ → Mond. Messreihe 2: $g ≈ 11,3 [m/s²]$ → passt zu keinem der angegebenen Himmelskörper. Messreihe 3: $g ≈ 24,6 [m/s²]$ → Jupiter. Zum Mars (3,71 m/s²) passt keine Messreihe.</div>' +
    '<p class="small"><b>Musterlösung geprüft:</b> Mond ✓ · „passt zu keinem" ✓ (11,25 ist richtig gerechnet, nur auf anderem Weg) · Jupiter ✓ (24,6).</p>';
  const roboter = '<svg viewBox="0 0 220 120" style="width:160px;float:right;margin:0 0 6px 10px" aria-hidden="true"><rect x="10" y="96" width="44" height="20" rx="4" fill="var(--surface2)" stroke="var(--line2)"/><path d="M32 98 L32 50 L96 18 L140 18" fill="none" stroke="var(--ink2)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="150" cy="36" r="7" fill="var(--stone)"/><rect x="130" y="62" width="40" height="52" rx="6" fill="var(--paper)" stroke="var(--ink2)" stroke-width="2"/><line x1="124" x2="176" y1="66" y2="66" stroke="var(--red)" stroke-dasharray="4 3"/><line x1="124" x2="176" y1="110" y2="110" stroke="var(--red)" stroke-dasharray="4 3"/></svg>';
  const el = page(crumb('klassenarbeit', 'Phase 5') + '<h1>Dein Arbeitsblatt – nachgerechnet</h1><p class="lead">Erst löst du selbst, dann siehst du die geprüfte Lösung. Ich habe die Musterlösung nachgerechnet und sage dir, wo sie stimmt – und wo die Aufgabe selbst hakt.</p>' +
    '<h2>Aufgabe 6</h2><div class="task">' + roboter + '<p>' + SHEET.t6 + '</p><p>' + SHEET.t6a + '</p></div><div id="s6a"></div>' +
    '<div class="task"><p>' + rich(SHEET.t6b) + '</p></div><div id="s6b"></div>' +
    '<h2>Aufgabe 7</h2><div class="task"><p>' + SHEET.t7 + '</p>' + SHEET.series.map((s, i) => seriesTable(s, 'Messreihe ' + (i + 1))).join('<div style="height:8px"></div>') + '<p class="small">Vergleichswerte: Mond 1,62 · Jupiter 24,79 · Mars 3,71 m/s²</p></div><div id="s7"></div>');
  const part = (id, Q, flag, sol) => {
    const box = $('#' + id, el);
    const showSol = () => { box.innerHTML = rich(sol) + '<button type="button" class="btn ghost sm" data-redo>Nochmal selbst lösen</button>'; $('[data-redo]', box).addEventListener('click', run); };
    const run = () => { mountQ(box, withKey(Q), { ctx: 'arbeitsblatt', nextLabel: 'Lösung ansehen', onNext: () => { S.flags[flag] = true; save(); updateHeader(); showSol(); } }); };
    if (S.flags[flag]) showSol(); else run();
  };
  part('s6a', S6A, 's6a', sol6a); part('s6b', S6B, 's6b', sol6b); part('s7', S7Q, 's7', sol7);
}

/* ---------- Üben & Runden ---------- */
function isPickable(k) { const t = k[0], id = k.slice(2); return (t === 'q' && !!QMAP[id]) || (t === 'g' && !!GEN[id]) || (t === 'f' && !!FTEST[id]) || (t === 'c' && !!CARDMAP[id]); }
function skillsOfKey(k) { const t = k[0], id = k.slice(2); if (t === 'q') return (QMAP[id] || {}).skills || []; if (t === 'g') return GEN[id] ? GEN[id].sk : []; if (t === 'f') return formulaQ(id).skills; if (t === 'c') return CARDMAP[id] ? [CARDMAP[id].sk] : []; return []; }
function poolFor(lv, skills) {
  let it = [];
  if (lv === 1) it = BANK1.map(q => 'q:' + q.id).concat(UNITS.slice(0, 5).map(q => 'q:' + q.id), CLOZE3.map(q => 'q:' + q.id), ['f:a', 'f:dv', 'f:fg', 'f:g']);
  if (lv === 2) it = GEN_L2.concat(GEN_L2).map(g => 'g:' + g).concat(['q:B1-09', 'q:B1-16', 'q:B1-25', 'q:B1-22', 'q:B3-07', 'f:umst', 'f:umst2', 'f:gdev']);
  if (lv === 3) it = GEN_L3.concat(GEN_L3).map(g => 'g:' + g).concat(BANK3.map(q => 'q:' + q.id), ['g:akmh', 'g:brake']);
  if (skills) it = it.filter(k => skillsOfKey(k).some(s => skills.includes(s)));
  return it;
}
function startRound(cfg) {
  S.round = { kind: cfg.kind || 'train', level: cfg.level || S.train.level || 1, n: cfg.n || 8, skills: cfg.skills || null, title: cfg.title || 'Training', flag: cfg.flag || null, back: cfg.back || 'ueben', i: 0, res: [], cur: null, recent: [] };
  S.round.startLevel = S.round.level;
  save();
  if (location.hash.slice(1) === 'training') route(); else go('training');
}
function pickItem(R0) {
  const recent = R0.recent.slice(-6);
  const skOk = k => !R0.skills || skillsOfKey(k).some(s => R0.skills.includes(s));
  const due = dueKeys(k => !recent.includes(k) && !k.startsWith('c:') && isPickable(k) && skOk(k));
  if (R0.kind === 'review' && due.length) return { key: due[0], rev: true };
  if (R0.kind !== 'review' && due.length && (R0.i % 3 === 2 || (due.length >= 6 && R0.i % 2 === 1))) return { key: due[0], rev: true };
  let pool = [];
  if (R0.kind === 'train') pool = poolFor(R0.level, R0.skills);
  else { for (let l = 1; l <= Math.max(2, S.train.level); l++) pool = pool.concat(poolFor(l, R0.skills || weakestSkills(3).map(x => x.k))); }
  let cand = pool.filter(k => !recent.includes(k));
  if (!cand.length) cand = pool.length ? pool : poolFor(R0.level || 1, null);
  const w = cand.map(k => { const sk = skillsOfKey(k); const m = sk.length ? avg(sk.map(mastery)) : 0.5; return 0.4 + (1 - m) * 2; });
  let r = Math.random() * sum(w);
  for (let i = 0; i < cand.length; i++) { r -= w[i]; if (r <= 0) return { key: cand[i], rev: false }; }
  return { key: cand[cand.length - 1], rev: false };
}
function adaptLevel(R0, ok) {
  const w = S.train.win; w.push(ok ? 1 : 0); if (w.length > 6) w.shift();
  const last = n => sum(w.slice(-n));
  let ch = 0;
  if (R0.level < 3 && ((w.length >= 4 && last(4) === 4) || (w.length >= 5 && last(5) >= 4))) ch = 1;
  else if (R0.level > 1 && ((w.length >= 3 && last(3) === 0) || (w.length >= 4 && last(4) <= 1))) ch = -1;
  if (ch) {
    R0.level += ch; S.train.level = R0.level; S.train.win = [];
    toast(ch > 0 ? 'Level ' + R0.level + ' freigeschaltet – du bist bereit für schwerere Aufgaben!' : 'Wir gehen kurz auf Level ' + R0.level + ' zurück und festigen die Basis.', 3500);
  }
}
function viewPractice() {
  if (S.round && S.round.i >= S.round.n) S.round = null;
  const lv = S.train.level;
  const weak = weakestSkills(4);
  const el = page(crumb('start', 'Plan') + '<h1>Üben</h1><p class="lead">Training mit immer neuen Zahlen. Die Schwierigkeit passt sich automatisch an: 4 richtige in Folge → nächstes Level, mehrere Fehler → einen Schritt zurück.</p>' +
    (S.round ? '<div class="box merke"><b>Laufende Runde:</b> ' + esc(S.round.title) + ' (Aufgabe ' + (S.round.i + 1) + ' von ' + S.round.n + ') <a class="btn sm" href="#training" style="margin-left:8px">Fortsetzen</a></div>' : '') +
    '<div class="card"><div class="row between"><h3 style="margin:0">Adaptives Training</h3><span class="pill blue">Dein Level: ' + lv + '</span></div><p class="small">Level 1 = Begriffe & Einheiten · Level 2 = Rechnen · Level 3 = Klassenarbeitsniveau</p>' +
    '<div class="row"><button type="button" class="btn" data-lv="0">' + ico('bolt', 18) + ' Runde starten (8 Aufgaben)</button><button type="button" class="btn ghost sm" data-lv="1">Level 1</button><button type="button" class="btn ghost sm" data-lv="2">Level 2</button><button type="button" class="btn ghost sm" data-lv="3">Level 3</button></div></div>' +
    '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Gezielt üben</h3><p class="small">Tippe ein Thema an. Rot = deine schwächsten Themen.</p><div class="chips">' +
    Object.keys(SKILLS).map(k => '<button type="button" class="chip' + (weak.some(w => w.k === k) && seenSkill(k) ? ' wrong' : '') + '" data-sk="' + k + '">' + skName(k) + '</button>').join('') + '</div></div>' +
    '<div class="tools" style="margin-top:14px"><a class="tool" href="#rechnen">' + ico('list') + ' Rechnen Schritt für Schritt</a><a class="tool" href="#arbeitsblatt">' + ico('target') + ' Arbeitsblatt 6 & 7</a><a class="tool" href="#klassenarbeit">' + ico('flask') + ' Messgerät-Simulator</a><a class="tool" href="#wiederholen">' + ico('repeat') + ' Fehler wiederholen</a></div>');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-lv],[data-sk]'); if (!b) return;
    if (b.dataset.lv != null) { const l = +b.dataset.lv; startRound({ kind: 'train', level: l || S.train.level, n: 8, title: l ? 'Training Level ' + l : 'Adaptives Training' }); }
    if (b.dataset.sk) { const k = b.dataset.sk; startRound({ kind: 'focus', skills: [k], n: 6, title: 'Gezielt: ' + SKILLS[k].n }); }
  });
}
function viewTraining() {
  const R0 = S.round;
  if (!R0) return go('ueben');
  if (R0.i >= R0.n) return roundSummary();
  if (!R0.cur) {
    const p = pickItem(R0);
    R0.cur = p.key.startsWith('g:') ? { key: p.key, gen: p.key.slice(2), params: GEN[p.key.slice(2)].make(), rev: p.rev } : { key: p.key, rev: p.rev };
    save();
  }
  const q = R0.cur.gen ? genQ(R0.cur.gen, R0.cur.params) : getItem(R0.cur.key);
  if (!q) { R0.cur = null; R0.i++; save(); return viewTraining(); }
  const sk = (q.skills || [])[0];
  const el = page(crumb(R0.back, 'Zurück') + '<div class="steph"><span class="small">' + esc(R0.title) + '</span><span class="small">Aufgabe ' + (R0.i + 1) + ' von ' + R0.n + '</span></div>' +
    '<div class="dots">' + Array.from({ length: R0.n }, (_, k) => '<i class="' + (k < R0.i ? (R0.res[k] && R0.res[k].ok ? 'done' : 'on') : '') + '" style="' + (k < R0.i && !(R0.res[k] && R0.res[k].ok) ? 'background:var(--red)' : '') + '"></i>').join('') + '</div>' +
    '<div class="row" style="margin-bottom:10px">' + (R0.kind === 'train' ? '<span class="pill blue">Level ' + R0.level + '</span>' : '') + (R0.cur.rev ? '<span class="pill amber">' + ico('repeat', 14) + ' Wiederholung</span>' : '') + (sk ? '<span class="pill">' + skName(sk) + '</span>' : '') + '</div><div class="card" id="tq"></div>');
  mountQ($('#tq', el), q, { ctx: R0.kind, nextLabel: R0.i === R0.n - 1 ? 'Zur Auswertung' : 'Nächste Aufgabe', onNext: r => {
    R0.res.push({ key: R0.cur.key, ok: !!r.firstOk, rev: !!R0.cur.rev, lv: R0.level, err: r.err || null, sk: q.skills || [] });
    R0.recent.push(R0.cur.key);
    if (R0.kind === 'train' && !R0.cur.rev) adaptLevel(R0, !!r.firstOk);
    R0.cur = null; R0.i++; save(); updateHeader();
    viewTraining(); window.scrollTo(0, 0);
  } });
}
function roundSummary() {
  const R0 = S.round, ok = R0.res.filter(r => r.ok).length, n = R0.res.length;
  if (R0.flag) { S.flags[R0.flag] = true; }
  save(); updateHeader();
  const wrong = R0.res.filter(r => !r.ok);
  const errs = {}; wrong.forEach(r => { if (r.err && ERR[r.err]) errs[r.err] = (errs[r.err] || 0) + 1; });
  const ns = nextStep();
  const el = page(crumb(R0.back, 'Zurück') + '<h1>Runde geschafft!</h1><div class="grade"><div class="gn" style="color:' + (ok / Math.max(1, n) >= 0.75 ? 'var(--green)' : 'var(--red)') + '">' + ok + '/' + n + '</div><div><div class="gp">im ersten Versuch richtig</div>' +
    (R0.kind === 'train' ? '<p>Level: ' + R0.startLevel + (R0.level !== R0.startLevel ? ' → <b>' + R0.level + '</b> ' + (R0.level > R0.startLevel ? '⬆' : '⬇') : ' (gleich geblieben)') + '</p>' : '') + '</div></div>' +
    (wrong.length ? '<h2>Daran arbeiten wir noch</h2><ul>' + wrong.map(r => '<li>' + (r.sk || []).map(skName).join(', ') + (r.err && ERR[r.err] ? ' – <b>' + ERR[r.err].n + '</b>' : '') + '</li>').join('') + '</ul>' +
      (Object.keys(errs).length ? '<div class="box esel"><b>Merke dir:</b><ul>' + Object.keys(errs).map(k => '<li>' + rich(ERR[k].tip) + '</li>').join('') + '</ul></div>' : '') + '<p class="small">' + ico('repeat', 16) + ' Diese Aufgaben kommen in der Wiederholung mit neuen Zahlen wieder.</p>' : '<div class="box ok">Alles im ersten Versuch richtig – stark!</div>') +
    '<div class="row" style="margin-top:16px"><button type="button" class="btn" data-x="again">Noch eine Runde</button><a class="btn ghost" href="#' + ns.r + '" data-x="next">Weiter im Plan: ' + rich(ns.t) + '</a></div>');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    const cfg = { kind: R0.kind, level: R0.level, n: R0.n, skills: R0.skills, title: R0.title, back: R0.back, flag: R0.flag };
    S.round = null; save();
    if (b.dataset.x === 'again') { e.preventDefault(); startRound(cfg); }
  });
}
function viewReview() {
  if (S.round && S.round.i >= S.round.n) S.round = null;
  const due = dueKeys(k => isPickable(k) && !k.startsWith('c:'));
  const weak = weakKeys().filter(isPickable).slice(0, 8);
  const nd = nextDueIn();
  const el = page(crumb('start', 'Plan') + '<h1>Wiederholen</h1><p class="lead">Spaced Repetition: Was du falsch hattest, kommt nach kurzer Zeit wieder – mit neuen Zahlen. Was sitzt, kommt seltener.</p>' +
    (due.length ? '<div class="card"><h3 style="margin-top:0">' + due.length + ' Aufgabe' + (due.length > 1 ? 'n' : '') + ' fällig</h3><p class="small">Themen: ' + Array.from(new Set([].concat.apply([], due.map(skillsOfKey)))).slice(0, 6).map(skName).join(', ') + '</p><button type="button" class="btn" data-x="rev">' + ico('repeat', 18) + ' Jetzt wiederholen</button></div>'
      : '<div class="card"><h3 style="margin-top:0">Gerade ist nichts fällig</h3><p class="small">' + (nd ? 'Nächste Wiederholung in etwa ' + Math.max(1, Math.round(nd / 60e3)) + ' Min.' : 'Noch keine Fehler gesammelt – gut so!') + '</p><button type="button" class="btn sec" data-x="weak">Stattdessen: schwächste Themen üben</button></div>') +
    (weak.length ? '<h2>Deine Fehler-Liste</h2><ul>' + weak.map(k => '<li>' + skillsOfKey(k).map(skName).join(', ') + ' <span class="pill red">' + S.srs[k].lap + '× falsch</span></li>').join('') + '</ul>' : '') +
    '<p><a href="#karten">' + ico('cards', 18) + ' Zu den Karteikarten</a></p>');
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    if (b.dataset.x === 'rev') startRound({ kind: 'review', n: Math.min(10, Math.max(4, due.length)), title: 'Wiederholung', back: 'wiederholen' });
    if (b.dataset.x === 'weak') startRound({ kind: 'focus', skills: weakestSkills(3).map(x => x.k), n: 6, title: 'Deine schwächsten Themen', back: 'wiederholen' });
  });
}

/* ---------- Karteikarten ---------- */
function viewCards() {
  const CS = S.cardS;
  if (CS && CS.i < CS.q.length) {
    const id = CS.q[CS.i];
    const el = page(crumb('start', 'Plan') + '<div class="steph"><span class="small">Karteikarten</span><span class="small">Karte ' + (CS.i + 1) + ' von ' + CS.q.length + '</span></div><h1>Erinnerst du dich?</h1><p class="small">Erst selbst antworten (laut oder getippt), dann aufdecken und ehrlich bewerten.</p><div id="fc"></div>');
    mountCard($('#fc', el), getItem('c:' + id), { onNext: r => {
      if (r.rating === 0 && !CS.again.includes(id)) { CS.q.splice(Math.min(CS.q.length, CS.i + 4), 0, id); CS.again.push(id); }
      if (r.rating >= 2) CS.ok++;
      CS.i++; save(); updateHeader(); setTimeout(viewCards, 120);
    } });
    return;
  }
  const dueC = dueKeys(k => k.startsWith('c:')).map(k => k.slice(2));
  const fresh = CARDS.filter(c => !S.cards[c.id]).sort((a, b) => (b.imp ? 1 : 0) - (a.imp ? 1 : 0)).map(c => c.id);
  const el = page(crumb('start', 'Plan') + '<h1>Karteikarten</h1><p class="lead">Aktives Erinnern: Frage lesen, Antwort selbst überlegen, aufdecken, ehrlich bewerten. „Nochmal" kommt in derselben Runde wieder.</p>' +
    (CS ? '<div class="box ok"><b>Runde fertig:</b> ' + CS.ok + ' von ' + CS.q.length + ' gewusst.</div>' : '') +
    '<div class="stats"><div class="stat"><b>' + dueC.length + '</b><span>fällig</span></div><div class="stat"><b>' + fresh.length + '</b><span>neu</span></div><div class="stat"><b>' + (CARDS.length - fresh.length) + '</b><span>schon gelernt</span></div></div>' +
    '<div class="row" style="margin-top:14px"><button type="button" class="btn" data-x="go">' + ico('cards', 18) + ' Runde starten (10 Karten)</button></div>' +
    '<details><summary>Alle ' + CARDS.length + ' Karten zum Durchlesen</summary>' + CARDS.map(c => '<div class="rev"><b>' + rich(c.f) + '</b><div class="small">' + rich(c.b) + '</div></div>').join('') + '</details>');
  el.addEventListener('click', e => {
    if (!e.target.closest('[data-x="go"]')) return;
    const q = dueC.concat(fresh.filter(id => !dueC.includes(id))).slice(0, 10);
    while (q.length < 10) { const c = R.pick(CARDS).id; if (!q.includes(c)) q.push(c); }
    S.cardS = { q, i: 0, ok: 0, again: [] }; save(); viewCards(); window.scrollTo(0, 0);
  });
}

/* ---------- Phase 6: Prüfung ---------- */
const EXAM_MIN = 15;
const EXAM_REVIEW = { xcar: 'g:akmh', xdevice: 'g:device', xseries: 'g:series' };
function buildExam() {
  const T = [];
  T.push({ t: 'Begriffe und Zusammenhänge', items: R.sample(EXAM_THEORY.map(q => q.id), 6).map(id => ({ q: id, pts: 1 })) });
  T.push({ t: 'Formeln und Einheiten', items: [{ q: 'EX-F1', pts: 1 }, { q: R.pick(['EX-F2', 'EX-F3']), pts: 1 }, { q: R.pick(['EX-F4', 'EX-F5']), pts: 1 }] });
  T.push({ t: 'Ein Fahrzeug beschleunigt', gen: 'xcar', params: GEN.xcar.make(), pts: [1, 2, 1] });
  T.push({ t: 'Messgerät auf einem fremden Planeten', gen: 'xdevice', params: GEN.xdevice.make(), pts: [2, 2, 1, 2, 2] });
  T.push({ t: 'Messreihen zuordnen', gen: 'xseries', params: GEN.xseries.make(), pts: [1, 1, 1, 1, 1, 1] });
  const ff = R.pick(['fall', 'falltime']);
  T.push({ t: 'Wie schnell? Wie lange?', gen: ff, params: GEN[ff].make(), pts: [2] });
  T.push({ t: 'Begründen', items: [{ q: R.pick(EXAM_REASON.map(q => q.id)), pts: 2 }] });
  return T;
}
function examItems(task) {
  if (task.items) return { intro: '', items: task.items.map(it => ({ q: withKey(QMAP[it.q]), pts: it.pts, rk: 'q:' + it.q })) };
  const b = genQ(task.gen, task.params);
  const parts = b.type === 'parts' ? b.parts : [b];
  return { intro: b.intro || '', items: parts.map((p, j) => ({ q: p, pts: task.pts[j] || 1, rk: EXAM_REVIEW[task.gen] || 'g:' + task.gen })) };
}
function scoreItem(q, raw, pts) {
  const a = ansFromRaw(q, raw);
  if (a == null || (Array.isArray(a) && !a.length)) return { got: 0, g: { ok: false, empty: true } };
  const g = gradeQ(q, a);
  let got = 0;
  if (q.type === 'num') { if (g.valOk) got = g.unitOk ? pts : (pts >= 2 ? pts - 1 : 0.5); }
  else if (q.type === 'multi') got = g.ok ? pts : (pts >= 2 && g.partial >= 0.6 ? pts / 2 : 0);
  else if (q.type === 'given' || q.type === 'cloze' || q.type === 'match') got = Math.round(pts * (g.partial || 0) * 2) / 2;
  else got = g.ok ? pts : 0;
  return { got, g };
}
function gradeOf(p) {
  const th = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 33, 27, 20];
  let p15 = 0;
  for (let i = 0; i < th.length; i++) if (p * 100 >= th[i] - 1e-9) { p15 = 15 - i; break; }
  return { p15, label: ['6', '5−', '5', '5+', '4−', '4', '4+', '3−', '3', '3+', '2−', '2', '2+', '1−', '1', '1+'][p15] };
}
function startExam() { S.exam.cur = { start: now(), tasks: buildExam(), ans: {} }; S.exam.show = null; save(); route(); window.scrollTo(0, 0); }
let examTick = null;
function viewExam() {
  clearInterval(examTick);
  const C = S.exam.cur;
  if (C) {
    if (now() - C.start > EXAM_MIN * 60e3) return submitExam(true);
    const el = page('<div class="examtop" id="etop"><span>Prüfung läuft · keine Hilfen</span><b id="eclock">' + fmtClock(EXAM_MIN * 60e3 - (now() - C.start)) + '</b></div><h1>Probe-Klassenarbeit</h1><p class="small">Bearbeite alle Aufgaben. Es gibt kein Feedback bis zur Abgabe. Rechne auf einem Zettel mit – wie in der echten Arbeit.</p><div id="etasks"></div>' +
      '<div class="row" style="margin-top:8px"><button type="button" class="btn big" data-x="submit">Abgeben</button><span class="small" id="eprog"></span></div>');
    let max = 0;
    C.tasks.forEach((t, ti) => {
      const X = examItems(t);
      const tp = X.items.reduce((s, it) => s + it.pts, 0); max += tp;
      const box = document.createElement('div');
      box.className = 'etask';
      box.innerHTML = '<h3><span>Aufgabe ' + (ti + 1) + ': ' + t.t + '</span><span class="pts">' + tp + ' P</span></h3>' + rich(X.intro) + X.items.map((it, pi) => '<div class="eitem"><div class="el">' + (X.items.length > 1 ? String.fromCharCode(97 + pi) + ') ' : '') + it.pts + ' P</div><div data-k="' + ti + '.' + pi + '"></div></div>').join('');
      $('#etasks', el).appendChild(box);
      X.items.forEach((it, pi) => { const k = ti + '.' + pi; mountQ($('[data-k="' + k + '"]', box), it.q, { mode: 'exam', init: C.ans[k], onChange: v => { C.ans[k] = v; save(); prog(); } }); });
    });
    const total = $$('[data-k]', el).length;
    const prog = () => { const n = Object.keys(C.ans).filter(k => C.ans[k] != null).length; $('#eprog').textContent = n + ' von ' + total + ' Teilaufgaben bearbeitet · ' + max + ' Punkte'; };
    prog();
    examTick = setInterval(() => {
      if (!S.exam.cur || location.hash.slice(1) !== 'pruefung') { clearInterval(examTick); return; }
      const left = EXAM_MIN * 60e3 - (now() - C.start);
      const c = $('#eclock'); if (c) c.textContent = fmtClock(Math.max(0, left));
      const tp = $('#etop'); if (tp) tp.classList.toggle('low', left < 120e3);
      if (left <= 0) { clearInterval(examTick); submitExam(true); }
    }, 1000);
    el.addEventListener('click', e => {
      if (!e.target.closest('[data-x="submit"]')) return;
      const n = Object.keys(C.ans).filter(k => C.ans[k] != null).length;
      if (n < total) modal('<h3>Wirklich abgeben?</h3><p>Du hast ' + (total - n) + ' Teilaufgabe' + (total - n > 1 ? 'n' : '') + ' noch nicht bearbeitet.</p>', [{ label: 'Weiter bearbeiten', cls: 'ghost' }, { label: 'Abgeben', fn: () => submitExam(false) }]);
      else submitExam(false);
    });
    return;
  }
  if (S.exam.show != null && S.exam.hist[S.exam.show]) return examResult(S.exam.hist[S.exam.show]);
  const el = page(crumb('start', 'Plan') + '<h1>Prüfungssimulation</h1><p class="lead">Phase 6: eine neue Probe-Klassenarbeit – ähnlich wie dein Arbeitsblatt, aber mit neuen Aufgaben und Zahlen.</p>' +
    '<div class="card"><ul><li><b>' + EXAM_MIN + ' Minuten</b>, 7 Aufgaben, 32 Punkte</li><li>Theorie, Formeln, Rechnen, Messgerät, Messreihen, Begründen</li><li><b>Keine Hilfen</b> und kein Feedback bis zur Abgabe</li><li>Danach: Note von 1 bis 6 und ausführliche Fehleranalyse</li></ul>' +
    '<p class="small">Notenschlüssel (typisch): 1 ab 85 % · 2 ab 70 % · 3 ab 55 % · 4 ab 40 % · 5 ab 20 %. Deine Lehrkraft kann leicht abweichen.</p>' +
    '<button type="button" class="btn big" data-x="start">' + ico('clock', 20) + ' Prüfung starten</button></div>' +
    (S.exam.hist.length ? '<h2>Bisherige Versuche</h2><ul class="lessons">' + S.exam.hist.map((h, i) => '<li><a href="#pruefung" data-show="' + i + '"><span class="no">' + h.label + '</span><span><span class="t">' + fmt(h.got, 1) + ' von ' + h.max + ' Punkten (' + pct(h.pct) + ' %)</span><br><span class="s">' + new Date(h.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr</span></span>' + ico('arrow', 18) + '</a></li>').join('') + '</ul>' : ''));
  el.addEventListener('click', e => {
    if (e.target.closest('[data-x="start"]')) startExam();
    const s = e.target.closest('[data-show]'); if (s) { e.preventDefault(); S.exam.show = +s.dataset.show; save(); route(); }
  });
}
function submitExam(auto) {
  clearInterval(examTick);
  const C = S.exam.cur; if (!C) return;
  let got = 0, max = 0;
  const sk = {}, errs = {}, items = [], fmiss = [];
  C.tasks.forEach((t, ti) => {
    const X = examItems(t);
    X.items.forEach((it, pi) => {
      const k = ti + '.' + pi, sc = scoreItem(it.q, C.ans[k], it.pts);
      got += sc.got; max += it.pts;
      (it.q.skills || []).forEach(s => { sk[s] = sk[s] || { got: 0, max: 0 }; sk[s].got += sc.got; sk[s].max += it.pts; });
      const full = sc.got >= it.pts - 1e-9;
      if (!full && sc.g.err) errs[sc.g.err] = (errs[sc.g.err] || 0) + 1;
      if (!full && it.q.type === 'formula') fmiss.push(it.q.f);
      items.push({ k, ti, pi, got: sc.got, pts: it.pts, err: sc.g.err || null, empty: !!sc.g.empty });
      record({ key: it.rk, skills: it.q.skills || [], ok: full, err: full ? null : sc.g.err, ctx: 'pruefung' });
    });
  });
  const p = got / max, gr = gradeOf(p);
  S.exam.hist.push({ t: now(), got, max, pct: p, p15: gr.p15, label: gr.label, tasks: C.tasks, ans: C.ans, items, sk, errs, fmiss, auto: !!auto });
  S.exam.cur = null; S.exam.show = S.exam.hist.length - 1;
  save(); updateHeader();
  if (location.hash.slice(1) === 'pruefung') route(); else go('pruefung');
  window.scrollTo(0, 0);
  if (auto) toast('Die Zeit ist um – deine Prüfung wurde automatisch abgegeben.', 4000);
}
const ERR_FORMULA = { kehr: 'a', mal: 'a', ungeteilt: 'a', v1: 'dv', summe: 'dv', vorz: 'dv', umst: 'umst', mittel: null, kmh: null, kmhfalsch: null };
function examResult(h) {
  const gnum = +h.label[0];
  const note = gnum === 1 ? 'Klassenarbeits-reif! Jetzt nur noch die kleinen Fehler unten polieren.' : gnum === 2 ? 'Sehr nah an der 1. Schau dir die Fehleranalyse an – meist sind es nur ein bis zwei Kleinigkeiten.' : gnum === 3 ? 'Solide Basis. Wiederhole gezielt die roten Punkte unten und schreib die Prüfung dann nochmal.' : 'Noch nicht sicher – kein Problem. Geh die Schwächen unten der Reihe nach durch und schreib die Prüfung danach nochmal.';
  const skList = Object.keys(h.sk).map(k => ({ k, r: h.sk[k].got / h.sk[k].max })).sort((a, b) => a.r - b.r);
  const good = skList.filter(x => x.r >= 0.8), bad = skList.filter(x => x.r < 0.6), mid = skList.filter(x => x.r >= 0.6 && x.r < 0.8);
  const fset = new Set(h.fmiss || []);
  Object.keys(h.errs).forEach(e => { if (ERR_FORMULA[e]) fset.add(ERR_FORMULA[e]); });
  if (h.sk.gewicht && h.sk.gewicht.got < h.sk.gewicht.max) fset.add('fg');
  const errList = Object.keys(h.errs).filter(e => ERR[e]).sort((a, b) => h.errs[b] - h.errs[a]);
  const todo = [];
  bad.slice(0, 2).forEach(x => todo.push({ t: skName(x.k) + ' – Lektion ' + lessonOf(x.k) + ' nochmal + gezielt üben', sk: x.k }));
  errList.slice(0, 2).forEach(e => todo.push({ t: '<b>' + ERR[e].n + ':</b> ' + rich(ERR[e].tip) }));
  if (!todo.length) todo.push({ t: 'Spickzettel einmal laut durchgehen – dann bist du bereit.' });
  const fShow = { a: '$a = {Δv|Δt}$', dv: '$Δv = v₂ − v₁$', fg: '$F_G = m · g$', umst: '$Δv = a · Δt$ und $Δt = {Δv|a}$', g: '$g = {Δv|Δt}$', gdev: '$g = {v₂ − v₁|Δt}$' };
  let detail = '';
  h.tasks.forEach((t, ti) => {
    const X = examItems(t);
    const tg = h.items.filter(x => x.ti === ti).reduce((s, x) => s + x.got, 0), tp = X.items.reduce((s, it) => s + it.pts, 0);
    detail += '<details><summary>Aufgabe ' + (ti + 1) + ': ' + t.t + ' – ' + fmt(tg, 1) + '/' + tp + ' P</summary>' + rich(X.intro) + X.items.map((it, pi) => {
      const r = h.items.find(x => x.ti === ti && x.pi === pi) || { got: 0 };
      const full = r.got >= it.pts - 1e-9;
      return '<div class="rev"><div>' + (full ? '<span class="pill green">' + fmt(r.got, 1) + '/' + it.pts + ' P</span>' : '<span class="pill red">' + fmt(r.got, 1) + '/' + it.pts + ' P</span>') + ' ' + rich(it.q.q || '') + '</div>' +
        '<div class="yo small"><b>Deine Antwort:</b> ' + answerText(it.q, h.ans[ti + '.' + pi]) + '</div>' + (full ? '' : '<div class="small"><b>Richtig:</b> ' + rich(it.q.sol || correctText(it.q)) + (r.err && ERR[r.err] ? '<br><b>Fehler:</b> ' + ERR[r.err].n : '') + '</div>') + '</div>';
    }).join('') + '</details>';
  });
  const el = page(crumb('pruefung', 'Prüfung') + '<h1>Dein Ergebnis</h1><div class="grade"><div class="gn">' + h.label + '</div><div><div class="gp">' + fmt(h.got, 1) + ' von ' + h.max + ' Punkten</div><div>' + pct(h.pct) + ' % · Note ' + h.label + '</div><p class="small" style="margin-bottom:0">' + note + '</p></div></div>' +
    '<div class="scale">' + [['1', 85], ['2', 70], ['3', 55], ['4', 40], ['5', 20], ['6', 0]].map(x => '<span class="' + (String(gnum) === x[0] ? 'on' : '') + '">' + x[0] + ' ab ' + x[1] + ' %</span>').join('') + '</div>' +
    '<div class="cols ana"><div>' +
    '<h3 style="color:var(--green)">' + ico('check') + ' Das kannst du schon</h3>' + (good.length ? '<ul>' + good.map(x => '<li>' + skName(x.k) + ' (' + pct(x.r) + ' %)</li>').join('') + '</ul>' : '<p class="small">Noch kein Thema ganz sicher – das kommt!</p>') +
    (mid.length ? '<h3 style="color:var(--amber)">' + ico('bulb') + ' Fast sicher</h3><ul>' + mid.map(x => '<li>' + skName(x.k) + ' (' + pct(x.r) + ' %)</li>').join('') + '</ul>' : '') +
    '<h3 style="color:var(--red)">' + ico('x') + ' Noch nicht verstanden</h3>' + (bad.length ? '<ul>' + bad.map(x => '<li>' + skName(x.k) + ' (' + pct(x.r) + ' %) → <a href="#lektion-' + lessonOf(x.k) + '">Lektion ' + lessonOf(x.k) + '</a></li>').join('') + '</ul>' : '<p class="small">Nichts – sehr gut!</p>') +
    '</div><div>' +
    '<h3>' + ico('sigma') + ' Formeln, die du vergisst</h3>' + (fset.size ? '<ul>' + Array.from(fset).filter(f => fShow[f]).map(f => '<li>' + rich(fShow[f]) + '</li>').join('') + '</ul>' : '<p class="small">Keine – die Formeln sitzen.</p>') +
    '<h3>' + ico('warn') + ' Deine Rechenfehler</h3>' + (errList.length ? '<ul>' + errList.map(e => '<li><b>' + ERR[e].n + '</b> (' + h.errs[e] + '×)<br><span class="small">' + rich(ERR[e].tip) + '</span></li>').join('') + '</ul>' : '<p class="small">Keine typischen Rechenfehler gefunden.</p>') +
    '</div></div>' +
    '<div class="box falle"><b>Vor der Klassenarbeit unbedingt wiederholen:</b><ol>' + todo.map(x => '<li>' + x.t + '</li>').join('') + '</ol></div>' +
    '<div class="row"><button type="button" class="btn" data-x="weak">' + ico('target', 18) + ' Schwächen jetzt üben</button><button type="button" class="btn ghost" data-x="new">Neue Prüfung</button><a class="btn ghost" href="#endspurt">Zum Endspurt</a></div>' +
    '<h2>Alle Aufgaben im Detail</h2>' + detail);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    if (b.dataset.x === 'new') startExam();
    if (b.dataset.x === 'weak') { const ks = bad.length ? bad.map(x => x.k) : weakestSkills(3).map(x => x.k); S.exam.show = null; startRound({ kind: 'focus', skills: ks.slice(0, 3), n: 8, title: 'Schwächen aus der Prüfung', back: 'pruefung' }); }
  });
}

/* ---------- Phase 7: Endspurt ---------- */
function viewFinal() {
  const ws = weakestSkills(3), te = topErrors(3);
  const el = page(crumb('start', 'Plan') + '<h1>Endspurt: deine Schwächen</h1><p class="lead">Phase 7: Die letzten Minuten gehören deinen größten Baustellen – und dem Spickzettel.</p>' +
    '<div class="cols"><div class="card"><h3 style="margin-top:0">Deine 3 schwächsten Themen</h3><div class="skills">' + ws.map(x => '<div class="sk ' + (x.m >= 0.75 ? 'hi' : x.m >= 0.5 ? 'mid' : 'lo') + '"><span>' + skName(x.k) + ' · <a href="#lektion-' + lessonOf(x.k) + '">Lektion ' + lessonOf(x.k) + '</a></span><span class="v">' + pct(x.m) + ' %</span><div class="bar"><i style="width:' + pct(x.m) + '%"></i></div></div>').join('') + '</div></div>' +
    '<div class="card"><h3 style="margin-top:0">Deine häufigsten Fehler</h3>' + (te.length ? '<ul>' + te.map(x => '<li><b>' + ERR[x.k].n + '</b> (' + x.c + '×)<br><span class="small">' + rich(ERR[x.k].tip) + '</span></li>').join('') + '</ul>' : '<p class="small">Keine typischen Fehler gespeichert.</p>') + '</div></div>' +
    '<div class="row" style="margin-top:14px"><button type="button" class="btn big" data-x="go">' + ico('target', 20) + ' Schwächen-Runde (8 Aufgaben)</button><a class="btn big ghost" href="#spickzettel">' + ico('sheet', 20) + ' Spickzettel</a></div>' +
    '<div class="box merke" style="margin-top:18px"><b>Für die Arbeit:</b><ul><li>Immer: Gegeben – Gesucht – Formel – Einsetzen – Rechnen – Ergebnis mit Einheit.</li><li>Erst $Δv = v₂ − v₁$, dann teilen. km/h vorher durch 3,6.</li><li>Ablenkungen durchstreichen (Masse, Volumen, Temperatur, Länge).</li><li>Passt eine Messreihe zu nichts: genau das hinschreiben.</li><li>Und: ausschlafen. Schlaf speichert, was du heute gelernt hast.</li></ul></div>');
  el.addEventListener('click', e => { if (e.target.closest('[data-x="go"]')) startRound({ kind: 'focus', skills: ws.map(x => x.k), n: 8, title: 'Endspurt: deine Schwächen', flag: 'rev7', back: 'endspurt' }); });
}
function viewCheat() {
  S.flags.cheat = true; save(); updateHeader();
  page(crumb('start', 'Plan') + '<h1>Spickzettel</h1><p class="lead">Alles Wichtige auf einen Blick – für den letzten Blick vor der Arbeit.</p><div class="cheat">' +
    '<div class="card"><h3>Die Formeln</h3><ul class="flist">' + [['$Δv = v₂ − v₁$', 'Änderung: Danach minus Davor'], ['$a = {Δv|Δt}$', 'Beschleunigung'], ['$g = {Δv|Δt}$', 'Ortsfaktor (freier Fall)'], ['$F_G = m · g$', 'Gewichtskraft'], ['$Δv = a · Δt$', 'umgestellt'], ['$Δt = {Δv|a}$', 'umgestellt'], ['$v = {s|t}$', 'Geschwindigkeit']].map(x => '<li><span class="fx">' + rich(x[0]) + '</span><span class="small">' + x[1] + '</span></li>').join('') + '</ul></div>' +
    '<div class="card"><h3>Einheiten</h3><ul class="flist">' + [['$v$, $Δv$', 'm/s'], ['$a$', 'm/s²'], ['$g$', 'm/s² = N/kg'], ['$t$, $Δt$', 's'], ['$m$', 'kg'], ['$F_G$', 'N'], ['km/h → m/s', ': 3,6']].map(x => '<li><span>' + rich(x[0]) + '</span><b>' + x[1] + '</b></li>').join('') + '</ul></div>' +
    '<div class="card"><h3>Ortsfaktoren</h3><div class="planets">' + PK.map(k => '<div style="border-color:' + PLANETS[k].c + '"><b>' + PLANETS[k].n + '</b><span>' + fmt(PLANETS[k].g) + '</span></div>').join('') + '</div><p class="small">in m/s². Mehr Masse → größeres $g$. Ohne Luft fallen alle Körper gleich schnell.</p></div>' +
    '<div class="card"><h3>Die 6 Schritte</h3><ol class="six"><li><div>Gegeben (in m/s, s; Ablenkungen streichen)</div></li><li><div>Gesucht</div></li><li><div>Formel</div></li><li><div>Einsetzen (mit Einheiten)</div></li><li><div>Rechnen</div></li><li><div><span class="res">Ergebnis mit Einheit</span></div></li></ol></div>' +
    '<div class="card"><h3>Roboter-Aufgabe</h3><p>Gerät misst zusätzlich die <b>Zeit Δt</b>. Dann $g = {v₂ − v₁|Δt}$. „Keine Atmosphäre" = kein Luftwiderstand → $a = g$. Masse, Volumen, Temperatur, Länge: egal.</p></div>' +
    '<div class="card"><h3>Messreihen</h3><p>Jede Spalte $g = {Δv|Δt}$ → Mittelwert → mit allen Tabellenwerten vergleichen. Mehr als etwa 10 % daneben: „passt zu keinem".</p><p class="small">Arbeitsblatt: Reihe 1 → Mond, Reihe 2 → keinem (≈ 11,3), Reihe 3 → Jupiter.</p></div>' +
    '<div class="card"><h3>Die Fallen</h3><ul><li>$v₁$ vergessen</li><li>km/h nicht umgerechnet</li><li>Bruch umgedreht</li><li>m/s statt m/s²</li><li>Masse oder Länge benutzt</li><li>Bremsen: $a$ ist negativ</li></ul></div>' +
    '<div class="card"><h3>Merksätze</h3><ul><li>Geschwindigkeit = wie schnell. Beschleunigung = wie schnell sich die Geschwindigkeit ändert.</li><li>$a = 2 [m/s²]$: jede Sekunde 2 m/s schneller.</li><li>Masse bleibt, Gewichtskraft ändert sich mit $g$.</li></ul></div>' +
    '</div>');
}
function viewSims() {
  const el = page(crumb('lernen', 'Lernen') + '<h1>Simulationen</h1><p class="lead">Probier alles aus – Physik versteht man am besten, wenn man sie sieht.</p>' +
    '<h2>Zwei Autos: Beschleunigung</h2><div id="w1"></div><h2>Fallen auf vier Himmelskörpern</h2><div id="w2"></div><h2>Hammer und Feder</h2><div id="w3"></div><h2>Der Roboter mit Messgerät</h2><div id="w4"></div><h2>Formeldreieck</h2><div id="w5"></div><h2>Δ auf dem Zahlenstrahl</h2><div id="w6"></div>');
  mountWidget($('#w1', el), 'car'); mountWidget($('#w2', el), 'planets'); mountWidget($('#w3', el), 'feather'); mountWidget($('#w4', el), 'device'); mountWidget($('#w5', el), 'triangle'); mountWidget($('#w6', el), 'dline');
}

/* ---------- Einstellungen ---------- */
function openSettings() {
  const th = S.theme || 'auto';
  const m = modal('<h3>Einstellungen</h3><p class="small">Design</p><div class="seg2" role="group">' + [['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(x => '<button type="button" class="' + (th === x[0] ? 'on' : '') + '" data-th="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
    '<p class="small" style="margin-top:16px">Lernuhr</p><div class="row"><button type="button" class="btn ghost sm" data-s="pause">' + (S.timer.pausedAt ? 'Fortsetzen' : 'Pausieren') + '</button><button type="button" class="btn ghost sm" data-s="tr">Uhr neu starten (120:00)</button></div>' +
    '<p class="small" style="margin-top:16px">Speicher: ' + (Sync.cloud ? 'auf diesem Gerät und in deinem Claude-Konto (geräteübergreifend)' : Sync.localOk ? 'auf diesem Gerät (auch nach Neuladen)' : 'nicht möglich – privater Modus?') + '</p>' +
    '<button type="button" class="btn warn sm" data-s="reset">Gesamten Fortschritt löschen</button>', [{ label: 'Schließen', cls: 'ghost' }]);
  m.addEventListener('click', e => {
    const t = e.target.closest('[data-th]');
    if (t) { S.theme = t.dataset.th; save(); applyTheme(); $$('[data-th]', m).forEach(b => b.classList.toggle('on', b === t)); }
    const s = e.target.closest('[data-s]'); if (!s) return;
    if (s.dataset.s === 'pause') { togglePause(); m.remove(); route(); }
    if (s.dataset.s === 'tr') { m.remove(); modal('<h3>Uhr neu starten?</h3><p>Die 120 Minuten beginnen von vorn. Dein Lernfortschritt bleibt erhalten.</p>', [{ label: 'Abbrechen', cls: 'ghost' }, { label: 'Neu starten', fn: () => { S.timer = { start: now(), pausedAt: null, pausedMs: 0 }; save(); route(); } }]); }
    if (s.dataset.s === 'reset') { m.remove(); modal('<h3>Alles löschen?</h3><p>Fortschritt, Fehlerliste, Prüfungen und Uhr werden zurückgesetzt. Das kann man nicht rückgängig machen.</p>', [{ label: 'Abbrechen', cls: 'ghost' }, { label: 'Ja, alles löschen', cls: 'warn', fn: () => { const t = S.theme; S = freshState(); S.theme = t; save(); applyTheme(); go('start'); } }]); }
  });
}
