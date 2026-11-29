/* RW GLN Coach – GLN-Prüfungssimulation: Zusammenstellung, Punkte, Notenschlüssel, Auswertung */
(function (RW) {
  'use strict';
  const U = RW.U, C = RW.Checker;
  const X = {};

  const BLUEPRINT = [
    { topic: 'lg5-fw', gids: ['fw-kurz', 'fw-lang'] },
    { topic: 'lg5-abgr', gids: ['abgr-aufwand', 'abgr-ertrag'] },
    { topic: 'lg5-rap', gids: ['rap-aktiv', 'rap-passiv', 'rap-reverse'] },
    { topic: 'lg5-rst', gids: ['rst'] },
    { topic: 'lg5-ford', gids: ['ford'] },
    { topic: 'lg5-uv', gids: ['bew-uv-einfach', 'bew-uv-perm'] },
    { topic: 'lg5-av', gids: ['bew-av'] },
    { topic: 'lg5-sollist', gids: ['sollist', 'fehlbuchung'] },
    { topic: 'lg5-grunds', gids: ['grunds', 'fw-regeln'] },
    { topic: 'lg5-ja', gids: ['ja', 'bilanz', 'guv'] }];

  /** opts: { size: 'mini'|'voll', level: 1|2|3|'mix', mode: 'neu'|'original'|'gemischt', minutes, seed } */
  X.build = function (opts) {
    opts = opts || {};
    const r = U.rng(opts.seed || U.seed());
    let bp = BLUEPRINT.slice();
    if (opts.size === 'mini') bp = [bp[0], r.pick([bp[1], bp[2]]), r.pick([bp[3], bp[4]]), r.pick([bp[5], bp[6], bp[7]])];
    const originals = (RW.Tasks && RW.Tasks.list || []).filter(function (t) { return t.exam; });
    const tasks = [];
    bp.forEach(function (b, i) {
      let t = null;
      if (opts.mode === 'original' || (opts.mode === 'gemischt' && r.chance(0.5))) {
        const pool = originals.filter(function (o) { return o.topic === b.topic && tasks.indexOf(o) < 0; });
        if (pool.length) { t = JSON.parse(JSON.stringify(r.pick(pool))); if (RW.Lesson) t.parts.forEach(function (p) { if (p.type === 'choice' && p.options.length > 2) RW.Lesson.shuffle(p, r); }); }
      }
      if (!t) {
        const lv = opts.level === 'mix' || !opts.level ? r.pick([2, 2, 3, 3, 1]) : +opts.level;
        t = RW.Gen.make(r.pick(b.gids), lv, Math.floor(r() * 2e9) + 1);
      }
      t.examNo = i + 1;
      tasks.push(t);
    });
    if (opts.shuffle) { r.shuffle(tasks); tasks.forEach(function (t, i) { t.examNo = i + 1; }); }
    let max = 0;
    tasks.forEach(function (t) { t.parts.forEach(function (p) { p.pts = C.points(p); max += p.pts; }); });
    return { id: U.uid(), created: Date.now(), tasks: tasks, minutes: opts.minutes || (opts.size === 'mini' ? 30 : 90), max: max, opts: opts };
  };

  X.grade = function (percent, key) {
    const k = (key || RW.Store.DEFAULT_GRADES).slice().sort(function (a, b) { return b.min - a.min; });
    for (let i = 0; i < k.length; i++) if (percent >= k[i].min) return k[i].g;
    return k[k.length - 1].g;
  };
  function q25(x) { return Math.round(x * 4) / 4; }

  X.TIPS = {
      seite: 'Soll/Haben: Vor jeder Zeile fragen „Nimmt das Konto zu oder ab?“ und die Kontenart (Aktiv/Passiv/Aufwand/Ertrag) bestimmen.',
      kontonummer: 'Kontonummern: täglich 5 Minuten Karteikarten „Kontonummern“ und Ziffern deutlich schreiben (9 ≠ 5).',
      konto: 'Kontenwahl: zu jedem Thema die Musterbuchungssätze aus dem Skript auswendig lernen (z. B. 4400 an 5430 / 6940 an 4400).',
      betrag: 'Rechenwege: Zwischenschritte notieren und am Ende Soll-Summe = Haben-Summe prüfen.',
      ust: 'Umsatzsteuer: Bei jeder Rechnung prüfen, ob Vorsteuer/USt dazugehört – und bei Abgrenzung „Rechnung da → Steuer ja“.',
      bruttonetto: 'Brutto/Netto: Abschreibungen auf Forderungen immer netto, Zahlungen immer brutto.',
      fehlende_zeile: 'Vollständigkeit: Bei zusammengesetzten Buchungssätzen alle Teilbeträge aufschreiben.',
      keine_buchung: '„Buchen Sie gegebenenfalls“: Prüfe immer, ob überhaupt gebucht werden muss (z. B. Fremdwährung > 1 Jahr bei gesunkenem Wert).',
      prinzip: 'Bewertungsprinzipien: NWP, HWP, Imparitäts- und Realisationsprinzip mit je einem Beispiel lernen.',
      vorzeichen: 'Gewinn oder Verlust? Bei Schulden: Wert gestiegen = Verlust, Wert gesunken = Gewinn.',
      begriff: 'Begriffe: Karteikarten „Begriffe & Regeln“ täglich wiederholen.',
      geschaeftsfall: 'Geschäftsfall: Erst in eigenen Worten sagen, was passiert (Geld fließt? Wohin?), dann buchen.',
      rundung: 'Runden: Kaufmännisch auf 2 Nachkommastellen, erst am Ende runden.',
      formel: 'Formeln: Formel aufschreiben, dann Zahlen einsetzen.',
      unausgeglichen: 'Kontrolle: Soll-Summe muss immer gleich Haben-Summe sein.', zu_viel: 'Keine Zeilen „auf Verdacht“ ergänzen – jede Zeile muss begründbar sein.' };

  /** answers[taskIndex][partIndex] = Eingabe */
  X.evaluate = function (exam, answers, gradeKey) {
    let pts = 0;
    const perTopic = {}, items = [], errTypes = {};
    exam.tasks.forEach(function (t, ti) {
      t.parts.forEach(function (p, pi) {
        const input = answers[ti] && answers[ti][pi];
        const res = C.check(p, input);
        const got = q25(res.score * p.pts);
        pts += got;
        const tp = perTopic[t.topic] || (perTopic[t.topic] = { p: 0, max: 0 });
        tp.p += got; tp.max += p.pts;
        res.types.forEach(function (ty) { if (ty !== 'leer') errTypes[ty] = (errTypes[ty] || 0) + 1; });
        items.push({ ti: ti, pi: pi, task: t, part: p, res: res, got: got, input: input });
      });
    });
    const percent = exam.max ? Math.round(pts / exam.max * 1000) / 10 : 0;
    const grade = X.grade(percent, gradeKey);
    const topics = Object.keys(perTopic).map(function (k) { const v = perTopic[k]; return { topic: k, p: v.p, max: v.max, pct: v.max ? v.p / v.max : 0 }; })
      .sort(function (a, b) { return b.pct - a.pct; });
    const strong = topics.filter(function (x) { return x.pct >= 0.8; });
    const weak = topics.filter(function (x) { return x.pct < 0.6; }).reverse();
    const recs = [];
    weak.slice(0, 3).forEach(function (w) { const T = RW.Topics && RW.Topics.byId[w.topic]; recs.push('Thema „' + (T ? T.title : w.topic) + '“ wiederholen (' + Math.round(w.pct * 100) + ' %): erst die Regel lesen, dann 5 Aufgaben auf Stufe ' + (w.pct < 0.3 ? 'leicht' : 'mittel') + '.'); });
    const topErr = Object.keys(errTypes).sort(function (a, b) { return errTypes[b] - errTypes[a]; }).slice(0, 3);
    const TIP = X.TIPS;
    topErr.forEach(function (t) { if (TIP[t]) recs.push(TIP[t]); });
    if (!recs.length) recs.push('Sehr gut! Halte das Niveau mit einer Simulation pro Woche und den täglichen Wiederholungen.');
    return { points: q25(pts), max: exam.max, percent: percent, grade: grade, perTopic: perTopic, topics: topics, strong: strong, weak: weak, items: items, errTypes: errTypes, recs: recs };
  };

  X.BLUEPRINT = BLUEPRINT;
  RW.Exam = X;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
