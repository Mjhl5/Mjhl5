/* RW GLN Coach – Ansichten: Buchungssatz-Trainer, Aufgaben-Trainer, Karteikarten, Fehleranalyse */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, esc = U.esc;
  const V = RW.Views = RW.Views || {};
  const BOOK_GENS = ['g-bestand', 'g-erfolg', 'g-stoffe', 'sollist', 'fehlbuchung', 'abgr-aufwand', 'abgr-ertrag', 'rap-aktiv', 'rap-passiv', 'rst', 'ford', 'fw-kurz', 'fw-lang'];
  const LVOPT = '<option value="auto">Automatisch (adaptiv)</option><option value="1">leicht</option><option value="2">mittel</option><option value="3">schwer</option><option value="mix">gemischt</option>';
  function lvPick(v, r) { return v === 'mix' ? r.pick([1, 2, 3]) : v; }

  /* ================= BUCHUNGSSATZ-TRAINER ================= */
  V.buchung = function (host) {
    const topics = RW.Topics.list.filter(function (t) { return BOOK_GENS.some(function (g) { return RW.Gen.REG[g].topic === t.id; }); });
    host.innerHTML = '<div class="page-head"><div><h1>Buchungssatz-Trainer</h1><p>Geschäftsfall lesen → Konten bestimmen → Soll/Haben entscheiden → Beträge eintragen. Die Prüfung erkennt jede fachlich gleichwertige Lösung (Reihenfolge egal, Zeilen pro Konto zusammengefasst, Storno + Neubuchung = Korrekturbuchung, Personenkonten 440xx = 4400).</p></div></div>' +
      '<form class="card grid g4" id="bk-f"><div class="field"><label class="f" for="bk-t">Thema</label><select id="bk-t"><option value="all">Alle Themen gemischt</option>' + topics.map(function (t) { return '<option value="' + t.id + '">' + esc(t.ch + ' ' + t.title) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="bk-l">Schwierigkeit</label><select id="bk-l">' + LVOPT + '</select></div>' +
      '<div class="field"><label class="f" for="bk-s">Aufgaben</label><select id="bk-s"><option value="neu">Neu erzeugt</option><option value="beide">Neu + Originale</option><option value="orig">Nur Originale</option></select></div>' +
      '<div class="field"><label class="f" for="bk-n">Anzahl</label><select id="bk-n"><option>5</option><option selected>10</option><option>20</option></select></div><div><button class="btn primary">Training starten</button></div></form>' +
      '<div class="section"><h2>Schnellstart</h2><div class="row">' + [['lg5-fw', 'Fremdwährung'], ['lg5-abgr', 'Sonstige Ford./Verb.'], ['lg5-rap', 'ARAP/PRAP'], ['lg5-rst', 'Rückstellungen'], ['lg5-ford', 'Forderungen'], ['lg5-sollist', 'Soll/Ist & Storno'], ['g-buchungssatz', 'Grundlagen']].map(function (q) { return '<button class="btn" data-q="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="section card"><h3>Kontonummer nachschlagen</h3><p class="small muted">Tipp: In der Prüfung zählt jede Ziffer – 6940 ist nicht 6540.</p><input id="acc-q" placeholder="z. B. „zweifelhaft“ oder „69“" autocomplete="off"><div id="acc-r" class="scroll" style="margin-top:10px"></div></div>';
    function build(topic, lv, src, n) {
      const r = U.rng(U.seed()), out = [];
      const gens = BOOK_GENS.filter(function (g) { return topic === 'all' || RW.Gen.REG[g].topic === topic; });
      const origs = RW.Tasks.list.filter(function (t) { return (topic === 'all' || t.topic === topic) && t.parts.some(function (p) { return p.type === 'booking'; }); });
      for (let i = 0; i < n; i++) {
        const useOrig = src === 'orig' || (src === 'beide' && i % 2 === 1);
        if (useOrig && origs.length) out.push({ t: 'orig', id: r.pick(origs).id });
        else if (gens.length) out.push({ t: 'gen', gid: r.pick(gens), level: lvPick(lv, r) });
      }
      return out;
    }
    D.$('#bk-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      const t = D.$('#bk-t', host).value;
      RW.Session.start({ title: 'Buchungssatz-Training', items: build(t, D.$('#bk-l', host).value, D.$('#bk-s', host).value, +D.$('#bk-n', host).value), back: '#buchung' });
    });
    host.addEventListener('click', function (e) { const q = e.target.closest('[data-q]'); if (q) RW.Session.start({ title: 'Buchungssätze: ' + RW.Topics.byId[q.getAttribute('data-q')].title, items: build(q.getAttribute('data-q'), 'auto', 'beide', 8), back: '#buchung' }); });
    D.$('#acc-q', host).addEventListener('input', function () {
      const res = RW.Accounts.search(this.value, 12);
      D.$('#acc-r', host).innerHTML = res.length ? '<table class="t"><tbody>' + res.map(function (a) { return '<tr><td class="n"><b>' + a.nr + '</b></td><td>' + esc(a.name) + (a.core ? ' <span class="chip green">Unterricht</span>' : '') + '</td><td class="small muted">' + esc(RW.Accounts.TYPE_NAMES[a.type]) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    });
  };

  /* ================= AUFGABEN-TRAINER ================= */
  V.aufgaben = function (host) {
    const s = St.state;
    const byTopic = {}; RW.Tasks.list.forEach(function (t) { (byTopic[t.topic] = byTopic[t.topic] || []).push(t); });
    host.innerHTML = '<div class="page-head"><div><h1>Aufgaben-Trainer</h1><p>Leichte, mittlere und schwere Aufgaben, gemischte Sätze und GLN-ähnliche Aufgaben. Neue Aufgaben werden mit neuen Zahlen erzeugt – die Lösung rechnet die App aus den Regeln deines Unterrichts.</p></div></div>' +
      '<form class="card grid g4" id="tr-f"><div class="field"><label class="f" for="tr-t">Thema</label><select id="tr-t"><option value="all">Alle Themen</option><option value="grund">Nur Grundlagen</option><option value="lg5">Nur Lerngebiet 5</option>' + RW.Topics.list.map(function (t) { return '<option value="' + t.id + '">' + esc(t.ch + ' ' + t.title) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="f" for="tr-l">Schwierigkeit</label><select id="tr-l">' + LVOPT + '</select></div>' +
      '<div class="field"><label class="f" for="tr-y">Art</label><select id="tr-y"><option value="neu">Neu erzeugt</option><option value="gln">GLN-ähnlich (Prüfungsaufgaben + schwer)</option><option value="orig">Originale aus dem Unterricht</option><option value="eigene">Eigene Aufgaben</option></select></div>' +
      '<div class="field"><label class="f" for="tr-n">Anzahl</label><select id="tr-n"><option>5</option><option selected>10</option><option>20</option></select></div><div class="row"><button class="btn primary">Starten</button><button type="button" class="btn" data-rev>Gelöste Aufgaben wiederholen (' + RW.SRS.dueList(s.items).length + ' fällig)</button></div></form>' +
      '<div class="section card"><h2 style="margin-bottom:6px">Abschlussprüfungen 2023 · 2024 · 2025</h2><p class="small muted">Alle Aufgaben zum Jahresabschluss (Abgrenzung, Rückstellungen, Fremdwährung, Forderungen, Anschaffungskosten, Abschreibung, Anlagenverkauf, Bestandteile) – Originaltexte, Lösungen von mir nachgerechnet (amtliche Lösungen lagen nicht vor). Klausuren übernehmen oft Fragen daraus.</p><div class="row">' +
        [2025, 2024, 2023].map(function (y) { return '<button class="btn small" data-pr="' + y + '">Prüfung ' + y + ' (' + RW.Tasks.list.filter(function (t) { return t.pr === y; }).length + ')</button>'; }).join('') +
        '<button class="btn small primary" data-pr="all">Alle nach Thema (' + RW.Tasks.list.filter(function (t) { return t.pr; }).length + ')</button><button class="btn small" data-theo>Theoriefragen & Merkmale (' + RW.Cards.list.filter(function (c) { return c.pr; }).length + ' Karten)</button></div></div>' +
      '<div class="section"><h2>Aufgabenbibliothek – Originale</h2><p class="muted small">Aufgaben aus deinen Unterlagen mit geprüften Lösungen. „rekonstruiert“ heißt: Der Aufgabentext lag nicht vor und wurde aus den Werten deines Lösungsblatts gebildet.</p>' +
      RW.Topics.list.filter(function (t) { return byTopic[t.id]; }).map(function (t) {
        return '<details class="card flat" style="margin-bottom:8px"><summary><b>' + esc(t.ch + ' ' + t.title) + '</b> <span class="small muted">(' + byTopic[t.id].length + ')</span></summary><div class="stack" style="margin-top:10px">' + byTopic[t.id].map(function (o) {
          const it = s.items['t:' + o.id];
          return '<div class="spread"><span>' + esc(o.title) + (o.exam ? ' <span class="chip blue">Prüfung</span>' : '') + '<br><span class="small muted">' + esc(o.source) + '</span></span><span class="row">' + (it ? '<span class="chip ' + (it.q >= 3 ? 'green' : 'red') + '">' + (it.q >= 3 ? 'gelöst' : 'nochmal') + '</span>' : '<span class="chip">neu</span>') + '<button class="btn small" data-o="' + o.id + '">Lösen</button></span></div>';
        }).join('') + '</div></details>';
      }).join('') + '</div>' +
      '<div class="section card"><h3>Eigene Aufgaben (' + s.custom.tasks.length + ')</h3><p class="small muted">Eigene Buchungsaufgaben (z. B. aus dem Buch) kannst du unter <a href="#optionen">Optionen → Eigene Aufgaben</a> anlegen.</p></div>';
    function build(topic, lv, kind, n) {
      const r = U.rng(U.seed()), out = [];
      const tops = RW.Topics.list.filter(function (t) { return topic === 'all' || t.id === topic || t.area === topic; }).map(function (t) { return t.id; });
      if (kind === 'eigene') return r.shuffle(s.custom.tasks).slice(0, n).map(function (t) { return { t: 'custom', id: t.id }; });
      const origs = RW.Tasks.list.filter(function (t) { return tops.indexOf(t.topic) >= 0 && (kind !== 'gln' || t.exam); });
      for (let i = 0; i < n; i++) {
        if ((kind === 'orig' || (kind === 'gln' && i % 2 === 0)) && origs.length) { out.push({ t: 'orig', id: (kind === 'orig' ? origs[i % origs.length] : r.pick(origs)).id }); continue; }
        const tp = r.pick(tops), gens = RW.Gen.forTopic(tp);
        if (!gens.length) continue;
        out.push({ t: 'gen', gid: r.pick(gens), level: kind === 'gln' ? 3 : lvPick(D.$('#tr-l', host).value, r) });
      }
      return out;
    }
    D.$('#tr-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      const items = build(D.$('#tr-t', host).value, D.$('#tr-l', host).value, D.$('#tr-y', host).value, +D.$('#tr-n', host).value);
      RW.Session.start({ title: 'Aufgaben-Training', items: items, back: '#aufgaben' });
    });
    host.addEventListener('click', function (e) {
      const o = e.target.closest('[data-o]'); if (o) RW.Session.start({ title: RW.Tasks.byId[o.getAttribute('data-o')].title, items: [{ t: 'orig', id: o.getAttribute('data-o') }], back: '#aufgaben' });
      if (e.target.closest('[data-rev]')) RW.Session.start({ title: 'Wiederholung', items: RW.Session.review(20), back: '#aufgaben' });
      const pr = e.target.closest('[data-pr]'); if (pr) { const y = pr.getAttribute('data-pr'); RW.Session.start({ title: y === 'all' ? 'Prüfungen 2023–2025 (Jahresabschluss)' : 'Abschlussprüfung ' + y, items: RW.Session.exams(y === 'all' ? {} : { year: +y }), back: '#aufgaben' }); }
      if (e.target.closest('[data-theo]')) RW.Session.start({ title: 'Theoriefragen & Merkmale', items: RW.Session.theory(30), back: '#aufgaben' });
    });
  };

  /* ================= KARTEIKARTEN ================= */
  V.karten = function (host) {
    const s = St.state, all = RW.Cards.list;
    const dueCards = RW.SRS.dueList(s.items).filter(function (k) { return k.indexOf('c:') === 0 && RW.Cards.byId[k.slice(2)]; });
    const begriffe = all.filter(function (c) { return c.kind === 'begriff'; }), konten = all.filter(function (c) { return c.kind === 'konto'; }), eigene = all.filter(function (c) { return c.kind === 'eigene'; });
    const newOnes = function (arr) { return arr.filter(function (c) { return !s.items['c:' + c.id]; }); };
    host.innerHTML = '<div class="page-head"><div><h1>Karteikarten</h1><p>Active Recall: Erst selbst erinnern, dann umdrehen und ehrlich bewerten. Was du nicht wusstest, kommt bald wieder; was sitzt, immer seltener.</p></div></div>' +
      '<div class="grid g3"><div class="card"><h3>Fällig</h3><p class="display" style="font-size:36px;font-weight:800">' + dueCards.length + '</p><button class="btn primary" data-d="due"' + (dueCards.length ? '' : ' disabled') + '>Fällige wiederholen</button></div>' +
      '<div class="card"><h3>Begriffe & Regeln</h3><p class="muted small">' + begriffe.length + ' Karten · ' + newOnes(begriffe).length + ' neu</p><button class="btn" data-d="begriffe">10 Karten lernen</button></div>' +
      '<div class="card"><h3>Kontonummern</h3><p class="muted small">' + konten.length + ' Konten aus dem Unterricht · ' + newOnes(konten).length + ' neu</p><button class="btn" data-d="konten">15 Konten üben</button></div></div>' +
      (eigene.length ? '<div class="section card"><div class="spread"><h3>Eigene Karten (' + eigene.length + ')</h3><button class="btn" data-d="eigene">Lernen</button></div></div>' : '') +
      '<div class="section card"><h3>Eigene Karte hinzufügen</h3><form id="cc-f" class="grid g3"><div class="field"><label class="f" for="cc-q">Vorderseite (Frage)</label><input id="cc-q" required></div><div class="field"><label class="f" for="cc-a">Rückseite (Antwort)</label><input id="cc-a" required></div><div class="field"><label class="f" for="cc-t">Thema</label><select id="cc-t">' + RW.Topics.list.map(function (t) { return '<option value="' + t.id + '">' + esc(t.ch + ' ' + t.title) + '</option>'; }).join('') + '</select></div><div><button class="btn">Speichern</button></div></form></div>' +
      '<details class="section card flat"><summary><b>Alle Begriffskarten ansehen</b></summary><table class="t" style="margin-top:10px"><tbody>' + begriffe.concat(eigene).map(function (c) { return '<tr><td><b>' + esc(c.q) + '</b></td><td>' + esc(c.a) + '</td></tr>'; }).join('') + '</tbody></table></details>';
    function pick(arr, n) {
      const fresh = newOnes(arr), seen = arr.filter(function (c) { return s.items['c:' + c.id]; }).sort(function (a, b) { return s.items['c:' + a.id].due - s.items['c:' + b.id].due; });
      return fresh.concat(seen).slice(0, n).map(function (c) { return { t: 'card', id: c.id }; });
    }
    host.addEventListener('click', function (e) {
      const d = e.target.closest('[data-d]'); if (!d) return;
      const k = d.getAttribute('data-d');
      if (k === 'due') RW.Session.start({ title: 'Fällige Karten', items: dueCards.map(function (x) { return { t: 'card', id: x.slice(2) }; }), back: '#karten' });
      if (k === 'begriffe') RW.Session.start({ title: 'Begriffe & Regeln', items: pick(begriffe, 10), back: '#karten' });
      if (k === 'konten') RW.Session.start({ title: 'Kontonummern', items: pick(konten, 15), back: '#karten' });
      if (k === 'eigene') RW.Session.start({ title: 'Eigene Karten', items: pick(eigene, 20), back: '#karten' });
    });
    D.$('#cc-f', host).addEventListener('submit', function (e) {
      e.preventDefault();
      const c = { id: 'x' + U.uid(), kind: 'eigene', topic: D.$('#cc-t', host).value, q: D.$('#cc-q', host).value.trim().slice(0, 300), a: D.$('#cc-a', host).value.trim().slice(0, 600) };
      if (!c.q || !c.a) return;
      s.custom.cards.push(c); RW.App.registerCustom(); St.touch(); D.toast('Karte gespeichert.'); V.karten(host);
    });
  };

  /* ================= FEHLERANALYSE ================= */
  V.fehler = function (host) {
    const s = St.state, now = Date.now(), ET = RW.Checker.ERROR_TYPES;
    const last30 = s.errors.filter(function (e) { return e.ts >= now - 30 * 86400000; });
    const last7 = s.errors.filter(function (e) { return e.ts >= now - 7 * 86400000; });
    const cnt = {}, tcnt = {};
    last30.forEach(function (e) { e.types.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); if (e.topic) tcnt[e.topic] = (tcnt[e.topic] || 0) + 1; });
    const typeRows = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (k) { return { label: ET[k] || k, value: cnt[k], red: true }; });
    const topicRows = Object.keys(tcnt).sort(function (a, b) { return tcnt[b] - tcnt[a]; }).slice(0, 8).map(function (k) { return { label: RW.Topics.byId[k] ? RW.Topics.byId[k].title : k, value: tcnt[k], red: true }; });
    // Wochentrend: Fehlerquote = Anteil nicht auf Anhieb richtiger Aufgaben
    const weeks = []; for (let i = 7; i >= 0; i--) { const wk = U.weekKey(U.addDays(new Date(), -7 * i)); const x = s.errStats[wk]; weeks.push({ x: wk.slice(5), n: x ? x._n || 0 : 0, rate: x && x._n ? Math.round((1 - (x._ok || 0) / x._n) * 100) : null }); }
    const pts = weeks.filter(function (w) { return w.rate !== null; }).map(function (w) { return { x: w.x, y: w.rate }; });
    const cur = weeks[7], prev = weeks.slice(3, 7).filter(function (w) { return w.rate !== null; });
    const prevRate = prev.length ? Math.round(U.sum(prev, function (w) { return w.rate; }) / prev.length) : null;
    let trend = 'Noch zu wenige Daten für einen Trend.';
    if (cur.rate !== null && prevRate !== null) trend = cur.rate < prevRate ? 'Du verbesserst dich: diese Woche ' + cur.rate + ' % Fehlerquote statt ' + prevRate + ' % in den Wochen davor.' : cur.rate === prevRate ? 'Gleichbleibend: ' + cur.rate + ' % Fehlerquote.' : 'Diese Woche mehr Fehler (' + cur.rate + ' % statt ' + prevRate + ' %) – oft ein Zeichen, dass du gerade schwerere Aufgaben machst.';
    const top = typeRows[0];
    host.innerHTML = '<div class="page-head"><div><h1>Fehleranalyse</h1><p>Jeder Fehler wird dauerhaft gespeichert und einer Fehlerart zugeordnet. Daraus baut die App gezielte Übungen für deine Schwächen.</p></div><button class="btn primary" data-w>Schwächen-Training starten</button></div>' +
      '<div class="kpis"><div class="kpi"><b>' + s.errors.length + '</b><span>gespeicherte Fehler</span></div><div class="kpi"><b>' + last7.length + '</b><span>in den letzten 7 Tagen</span></div><div class="kpi"><b>' + (cur.rate === null ? '–' : cur.rate + ' %') + '</b><span>Fehlerquote diese Woche</span></div><div class="kpi"><b style="font-size:20px">' + esc(top ? top.label : '–') + '</b><span>häufigste Fehlerart (30 Tage)</span></div></div>' +
      '<div class="grid g2 section"><div class="card"><h3>Fehlerarten (30 Tage)</h3>' + D.hbars(typeRows) + '</div><div class="card"><h3>Fehler nach Thema (30 Tage)</h3>' + D.hbars(topicRows) + '</div></div>' +
      '<div class="card section"><div class="spread"><h3>Wirst du besser? Fehlerquote pro Woche</h3><span class="small muted">Anteil der Aufgaben, die nicht auf Anhieb richtig waren</span></div><p>' + esc(trend) + '</p><div class="fig" id="trend"></div></div>' +
      '<div class="card section"><h3>Letzte Fehler</h3>' + (s.errors.length ? '<div class="scroll"><table class="t"><thead><tr><th>Wann</th><th>Aufgabe</th><th>Fehlerart</th><th>Deine Antwort</th><th>Richtig</th></tr></thead><tbody>' + s.errors.slice(-25).reverse().map(function (e) {
        return '<tr><td class="nowrap small">' + U.fmtDate(new Date(e.ts)) + '</td><td>' + esc(e.task) + '<div class="small muted">' + esc(e.part) + '</div></td><td>' + e.types.map(function (t) { return '<span class="chip red" style="margin:1px">' + esc(ET[t] || t) + '</span>'; }).join(' ') + '</td><td class="small">' + esc(e.given) + '</td><td class="small">' + esc(e.exp) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">Noch keine Fehler gespeichert – fang mit einer Übung an.</div>') + '</div>';
    if (pts.length) D.lineChart(D.$('#trend', host), pts, { ymax: 100, fmt: function (v) { return Math.round(v) + ' %'; }, label: 'Fehlerquote pro Woche', goal: 20, goalLabel: 'Ziel: unter 20 %' });
    else D.$('#trend', host).innerHTML = '<div class="empty">Sobald du ein paar Aufgaben gelöst hast, erscheint hier dein Verlauf.</div>';
    D.$('[data-w]', host).addEventListener('click', function () { const w = RW.Session.weakness(10); RW.Session.start({ title: 'Schwächen-Training' + (w.types.length ? ': ' + w.types.map(function (t) { return ET[t]; }).join(', ') : ''), items: w.items, back: '#fehler' }); });
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
