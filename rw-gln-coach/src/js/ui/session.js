/* RW GLN Coach – Übungs-Sitzungen (Aufgaben + Karteikarten), Wiederholung falscher Aufgaben,
 * Zusammenstellung für Lernplan, Schwächen-Training und Wiederholungen */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store;
  const S = { current: null };

  S.levelFor = function (topic) { const t = St.state.topics[topic]; return t ? t.level : 1; };
  function itemKey(it) { return it.t === 'gen' ? 'g:' + it.gid : it.t === 'orig' ? 't:' + it.id : it.t === 'card' ? 'c:' + it.id : it.t === 'custom' ? 'u:' + it.id : it.t === 'lask' ? 'l:' + it.topic + ':' + it.i : ''; }

  function resolve(it) {
    if (it.t === 'gen') { const def = RW.Gen.REG[it.gid]; const lv = it.level === 'auto' || !it.level ? S.levelFor(def.topic) : +it.level; return RW.Gen.make(it.gid, lv); }
    if (it.t === 'orig') { const t = JSON.parse(JSON.stringify(RW.Tasks.byId[it.id])); t.parts.forEach(function (p) { if (p.type === 'choice' && p.options.length > 2 && RW.Lesson) RW.Lesson.shuffle(p); }); return t; }
    if (it.t === 'custom') { const c = St.state.custom.tasks.filter(function (x) { return x.id === it.id; })[0]; return c ? JSON.parse(JSON.stringify(c)) : null; }
    if (it.t === 'task') return it.task;
    if (it.t === 'lask') return RW.Lesson.askTask(it.topic, it.i);
    return null;
  }

  /* ---------- Zusammenstellen ---------- */
  S.forTopic = function (topic, n) {
    const gens = RW.Gen.forTopic(topic);
    const origs = RW.Tasks.list.filter(function (t) { return t.topic === topic; });
    const unsolved = origs.filter(function (t) { return !St.state.items['t:' + t.id]; });
    const out = [];
    for (let i = 0; i < n; i++) {
      if (i % 3 === 2 && (unsolved.length || origs.length)) { const o = (unsolved.length ? unsolved : origs).shift(); out.push({ t: 'orig', id: o.id }); continue; }
      out.push({ t: 'gen', gid: gens[i % gens.length], level: 'auto' });
    }
    return out;
  };
  /** Aufgaben aus den Abschlussprüfungen 2023–2025 (Jahresabschluss-Teil), optional nach Jahr/Themen */
  S.exams = function (opt) {
    opt = opt || {};
    const order = RW.Topics.list.map(function (t) { return t.id; });
    return RW.Tasks.list.filter(function (t) { return t.pr && (!opt.year || t.pr === opt.year) && (!opt.topics || opt.topics.indexOf(t.topic) >= 0); })
      .sort(function (a, b) { return opt.year ? 0 : (order.indexOf(a.topic) - order.indexOf(b.topic)) || (b.pr - a.pr); })
      .map(function (t) { return { t: 'orig', id: t.id }; });
  };
  S.theory = function (n) {
    const r = U.rng(U.seed());
    return r.shuffle(RW.Cards.list.filter(function (c) { return c.pr; })).slice(0, n || 30).map(function (c) { return { t: 'card', id: c.id }; });
  };
  S.review = function (max) {
    const due = RW.SRS.dueList(St.state.items).slice(0, max || 15);
    return due.map(function (k) {
      const p = k.split(':'), kind = p[0], rest = p.slice(1).join(':');
      if (kind === 'g' && RW.Gen.REG[rest]) return { t: 'gen', gid: rest, level: 'auto' };
      if (kind === 't' && RW.Tasks.byId[rest]) return { t: 'orig', id: rest };
      if (kind === 'c' && RW.Cards.byId[rest]) return { t: 'card', id: rest };
      if (kind === 'u') return { t: 'custom', id: rest };
      if (kind === 'l') { const q = rest.split(':'); if (RW.Lessons[q[0]] && RW.Lesson.askTask(q[0], +q[1])) return { t: 'lask', topic: q[0], i: +q[1] }; }
      return null;
    }).filter(Boolean);
  };
  S.mixed = function (n) {
    const started = RW.Topics.list.filter(function (t) { return St.state.topics[t.id]; });
    const pool = started.length >= 2 ? started : RW.Topics.list.filter(function (t) { return t.stage === 'A' || t.stage === 'B'; });
    const r = U.rng(U.seed()), out = [];
    for (let i = 0; i < n; i++) { const t = r.pick(pool); out.push({ t: 'gen', gid: r.pick(RW.Gen.forTopic(t.id)), level: 'auto' }); }
    return out;
  };
  const ERR_GEN = { seite: ['g-kontoart', 'g-bestand', 'g-erfolg'], kontonummer: ['g-kontonr'], ust: ['g-ust', 'abgr-aufwand', 'ford'], bruttonetto: ['ford', 'g-ust'], keine_buchung: ['fw-lang'],
    prinzip: ['grunds', 'fw-regeln', 'bew-av'], vorzeichen: ['fw-kurz'], betrag: ['g-rechnen', 'bew-uv-einfach'], formel: ['g-rechnen', 'bew-uv-perm'], rundung: ['g-rechnen'],
    geschaeftsfall: ['rap-reverse', 'g-bestand'], unausgeglichen: ['g-bestand'], fehlende_zeile: ['g-bestand', 'rst'], zu_viel: ['g-bestand'], begriff: ['ja', 'grunds', 'rst-theorie'], konto: [] };
  S.weakness = function (n) {
    const since = Date.now() - 21 * 86400000, cnt = {}, topicCnt = {};
    St.state.errors.filter(function (e) { return e.ts >= since; }).forEach(function (e) { e.types.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); if (e.topic) topicCnt[e.topic] = (topicCnt[e.topic] || 0) + 1; });
    const topTypes = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3);
    const weakTopics = RW.Topics.list.filter(function (t) { return St.state.topics[t.id] || topicCnt[t.id]; })
      .sort(function (a, b) { return (RW.SRS.mastery(St.state.topics[a.id]) - (topicCnt[a.id] || 0) * 0.05) - (RW.SRS.mastery(St.state.topics[b.id]) - (topicCnt[b.id] || 0) * 0.05); }).slice(0, 3);
    const out = [];
    const r = U.rng(U.seed());
    for (let i = 0; i < n; i++) {
      const ty = topTypes[i % Math.max(1, topTypes.length)];
      if (i % 2 === 0 && ty && ERR_GEN[ty] && ERR_GEN[ty].length) out.push({ t: 'gen', gid: r.pick(ERR_GEN[ty]), level: 'auto' });
      else if (weakTopics.length) { const t = weakTopics[i % weakTopics.length]; out.push({ t: 'gen', gid: r.pick(RW.Gen.forTopic(t.id)), level: 'auto' }); }
      else out.push({ t: 'gen', gid: r.pick(['g-bestand', 'g-kontoart', 'sollist']), level: 'auto' });
    }
    if (cnt.kontonummer) { const kc = r.shuffle(RW.Cards.list.filter(function (c) { return c.kind === 'konto'; })).slice(0, 4); kc.forEach(function (c, i) { out.splice(1 + i * 2, 0, { t: 'card', id: c.id }); }); }
    return { items: out, types: topTypes, topics: weakTopics };
  };

  /* ---------- Ablauf ---------- */
  S.start = function (spec) {
    if (!spec.items || !spec.items.length) { D.toast('Gerade gibt es dafür nichts zu üben.'); return; }
    S.current = { title: spec.title, items: spec.items.slice(), i: 0, done: [], started: Date.now(), back: spec.back || '#start', requeued: {} };
    if (location.hash === '#ueben') RW.App.render(); else location.hash = '#ueben';
  };

  S.render = function (host) {
    const s = S.current;
    if (!s) { host.innerHTML = '<div class="page-head"><div><h1>Üben</h1><p>Starte eine Übung über „Heute lernen“, ein Thema oder den Aufgaben-Trainer.</p></div></div><a class="btn primary" href="#heute">Heute lernen</a>'; return; }
    if (s.i >= s.items.length) return summary(host);
    host.innerHTML = '<div class="sess-top"><a class="btn small" href="' + s.back + '">Beenden</a><b>' + U.esc(s.title) + '</b><div class="bar"><i style="width:' + (s.i / s.items.length * 100).toFixed(1) + '%"></i></div><span class="muted tnum">' + (s.i + 1) + ' / ' + s.items.length + '</span></div><div id="sess-item"></div>';
    const it = s.items[s.i], box = D.$('#sess-item', host);
    if (it.t === 'card') return card(box, it);
    const task = resolve(it);
    if (!task) { s.i++; return S.render(host); }
    RW.TaskView.mount(box, task, { nextLabel: s.i + 1 < s.items.length ? 'Weiter' : 'Abschließen',
      onDone: function (res) {
        const out = St.record({ itemId: itemKey(it), topic: task.lesson ? null : task.topic, level: task.level, score: res.score, hints: res.hints, revealed: res.revealed, title: task.title, results: res.results });
        s.done.push({ title: task.title, score: res.score, revealed: res.revealed, topic: task.topic });
        if (out.level && out.level.changed) { const T = RW.Topics.byId[task.topic]; D.toast((out.level.up ? 'Stark! Nächste Stufe' : 'Wir gehen eine Stufe zurück') + ' bei „' + (T ? T.title : '') + '“.'); }
        const key = itemKey(it);
        if ((res.revealed || res.score < 0.999) && !s.requeued[key] && it.t !== 'task') {
          s.requeued[key] = 1;
          const again = it.t === 'gen' ? { t: 'gen', gid: it.gid, level: task.level, again: true } : Object.assign({}, it, { again: true });
          s.items.splice(Math.min(s.i + 3, s.items.length), 0, again);
        }
      },
      onNext: function () { s.i++; S.render(host); window.scrollTo(0, 0); } });
    if (it.again) D.$('.task-head h3', box).insertAdjacentHTML('afterend', '<span class="chip amber">Nochmal selbstständig – neue Zahlen</span>');
  };

  function card(box, it) {
    const s = S.current, c = RW.Cards.byId[it.id];
    if (!c) { s.i++; return S.render(box.parentNode); }
    const reverse = c.kind === 'konto' && Math.random() < 0.4;
    const q = c.kind === 'konto' ? (reverse ? 'Wie heißt das Konto ' + c.nr + '?' : 'Kontonummer von: ' + c.q) : c.q;
    const T = RW.Topics.byId[c.topic];
    box.innerHTML = '<div class="flash"><div><span class="chip green">Karteikarte' + (T ? ' · ' + U.esc(T.title) : '') + '</span></div><div class="q">' + U.esc(q) + '</div>' +
      (c.kind === 'konto' && !reverse ? '<div class="numrow"><input class="num" id="card-in" inputmode="numeric" placeholder="Nummer" autocomplete="off"><button class="btn primary" data-c="check">Prüfen</button></div>'
        : '<textarea id="card-in" placeholder="Erst selbst erinnern: schreib deine Antwort (optional) …" style="min-height:70px"></textarea><div><button class="btn primary" data-c="show">Antwort zeigen</button></div>') +
      '<div class="a" hidden></div><div class="row" data-rate hidden><span class="muted">Wie gut wusstest du es?</span><button class="btn" data-c="r0">Nicht gewusst</button><button class="btn" data-c="r1">Teilweise</button><button class="btn green" data-c="r2">Gewusst</button></div></div>';
    const ans = D.$('.a', box);
    function done(score, given) {
      St.record({ itemId: 'c:' + c.id, topic: null, score: score, hints: 0, revealed: false, title: 'Karte: ' + c.q,
        results: score < 1 ? [{ part: { label: c.kind === 'konto' ? 'Kontonummer' : 'Begriff' }, res: { correct: false, types: [c.kind === 'konto' ? 'kontonummer' : 'begriff'] }, given: given || '', expected: c.a }] : [] });
      s.done.push({ title: q, score: score, revealed: false });
      s.i++; S.render(box.parentNode); window.scrollTo(0, 0);
    }
    function show() { ans.innerHTML = reverse ? '<b>' + U.esc(c.q) + '</b>' : (c.kind === 'konto' ? '<b>' + c.a + '</b> ' + U.esc(c.q) : U.esc(c.a)); ans.hidden = false; D.$('[data-rate]', box).hidden = false; const b = D.$('[data-c=show]', box); if (b) b.hidden = true; }
    box.addEventListener('click', function (e) {
      const b = e.target.closest('[data-c]'); if (!b) return;
      const a = b.getAttribute('data-c');
      if (a === 'show') show();
      else if (a === 'check') {
        const v = RW.Accounts.parseNr(D.$('#card-in', box).value); const ok = v === c.a;
        ans.innerHTML = (ok ? '<span class="chip green">✓ Richtig</span> ' : '<span class="chip red">✗ Richtig ist</span> ') + '<b>' + c.a + '</b> ' + U.esc(c.q);
        ans.hidden = false; b.hidden = true;
        box.insertAdjacentHTML('beforeend', '<div class="row" style="margin-top:12px"><button class="btn green" data-c="cont">Weiter</button></div>');
        b.setAttribute('data-ok', ok ? '1' : '0'); box.setAttribute('data-ok', ok ? '1' : '0'); box.setAttribute('data-given', v);
      } else if (a === 'cont') done(box.getAttribute('data-ok') === '1' ? 1 : 0, box.getAttribute('data-given'));
      else if (a === 'r0') done(0, D.$('#card-in', box).value); else if (a === 'r1') done(0.5, D.$('#card-in', box).value); else if (a === 'r2') done(1);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'card-in' && e.target.tagName === 'INPUT') { e.preventDefault(); const b = D.$('[data-c=check]', box); if (b && !b.hidden) b.click(); } });
    const inp = D.$('#card-in', box); if (inp && window.matchMedia('(min-width:901px)').matches) inp.focus();
  }

  function summary(host) {
    const s = S.current;
    const right = s.done.filter(function (d) { return d.score >= 0.999 && !d.revealed; }).length;
    const mins = Math.max(1, Math.round((Date.now() - s.started) / 60000));
    host.innerHTML = '<div class="page-head"><div><h1>Geschafft!</h1><p>' + U.esc(s.title) + ' · ' + mins + ' min</p></div></div>' +
      '<div class="kpis"><div class="kpi"><b>' + right + ' / ' + s.done.length + '</b><span>auf Anhieb richtig</span></div><div class="kpi"><b>' + s.done.filter(function (d) { return d.revealed; }).length + '</b><span>mit Lösung angesehen</span></div><div class="kpi"><b>' + RW.SRS.dueCount(St.state.items, Date.now() + 86400000) + '</b><span>Wiederholungen bis morgen</span></div></div>' +
      '<div class="section card"><h3>Deine Aufgaben</h3><table class="t"><tbody>' + s.done.map(function (d) { return '<tr><td>' + U.esc(d.title) + '</td><td class="n">' + (d.revealed ? '<span class="chip amber">Lösung angesehen</span>' : d.score >= 0.999 ? '<span class="chip green">✓</span>' : '<span class="chip red">' + Math.round(d.score * 100) + ' %</span>') + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="small muted">Falsch gelöste Aufgaben kommen automatisch wieder – mit neuen Zahlen, damit du sie selbstständig lösen kannst.</p></div>' +
      '<div class="row section"><a class="btn primary" href="' + s.back + '">Zurück</a><a class="btn" href="#fehler">Fehleranalyse</a><button class="btn" data-again>Gleiche Übung nochmal</button></div>';
    D.$('[data-again]', host).addEventListener('click', function () {
      const items = s.items.filter(function (x) { return !x.again; }).map(function (x) { return x.t === 'gen' ? { t: 'gen', gid: x.gid, level: 'auto' } : x; });
      S.start({ title: s.title, items: items, back: s.back });
    });
  }

  RW.Session = S;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
