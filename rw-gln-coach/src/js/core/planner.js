/* RW GLN Coach – dynamischer Lernplan bis zur GLN.
 * Grundlagen vor schwierigen Themen, Gewichtung nach Prüfungsrelevanz, Wiederholungen zuerst,
 * kurze Einheiten (max. 25 min), letzte Phase = Prüfungstraining. */
(function (RW) {
  'use strict';
  const U = RW.U, SRS = RW.SRS;
  const P = {};

  function studyDays(from, to, perWeek) {
    // Wochentage nach Priorität: Mo, Di, Mi, Do, So, Fr, Sa
    const pref = [1, 2, 3, 4, 0, 5, 6].slice(0, U.clamp(perWeek, 1, 7));
    const out = [];
    for (let d = new Date(from.getTime()); U.daysBetween(d, to) >= 0; d = U.addDays(d, 1)) {
      if (pref.indexOf(d.getDay()) >= 0 || U.daysBetween(from, d) === 0) out.push(new Date(d.getTime()));
    }
    return out;
  }

  /** Bedarf an Lernminuten je Thema */
  P.needs = function (state) {
    return RW.Topics.list.map(function (t) {
      let m = SRS.mastery(state.topics[t.id]);
      // Lernstand aus dem Unterricht: „sicher beherrscht“ braucht nur noch Wiederholung
      const ls = state.lessons && state.lessons[t.id] ? state.lessons[t.id].status : 'neu';
      if (ls === 'sicher') m = 1; else if (ls === 'geuebt') m = Math.max(m, 0.6);
      const base = { 5: 100, 4: 80, 3: 55, 2: 35, 1: 25 }[t.weight] || 50;
      return { topic: t, mastery: m, need: Math.round(base * (1 - m)) };
    });
  };

  P.build = function (state, today) {
    today = today || new Date();
    const cr = P.crash(state, today);
    if (cr) return buildCrash(state, today, cr);
    const st = state.settings;
    let gln = st.glnDate ? U.parseDay(st.glnDate) : U.addDays(today, 28);
    if (U.daysBetween(today, gln) < 0) gln = today;
    const mpd = U.clamp(+st.minutesPerDay || 30, 10, 240);
    const days = studyDays(today, U.addDays(gln, -1) < today ? today : U.addDays(gln, -1), +st.daysPerWeek || 5);
    const nDays = days.length;
    const examDays = nDays >= 6 ? Math.max(2, Math.round(nDays * 0.25)) : (nDays >= 3 ? 1 : 0);
    const learnDays = nDays - examDays;
    const needs = P.needs(state).filter(function (x) { return x.need > 0; });
    const totalNeed = U.sum(needs, function (x) { return x.need; });
    const capacity = learnDays * mpd * 0.75;
    let squeeze = 1, tight = false;
    if (totalNeed > capacity && capacity > 0) { squeeze = capacity / totalNeed; tight = true; }
    // Bei Zeitnot: wichtige Themen bevorzugen
    const queue = needs.map(function (x) {
      const f = tight ? Math.min(1, squeeze * (0.6 + x.topic.weight * 0.15)) : 1;
      return { topic: x.topic, left: Math.max(10, Math.round(x.need * f)), mastery: x.mastery };
    });
    const weak = needs.slice().sort(function (a, b) { return (a.mastery - b.mastery) || (b.topic.weight - a.topic.weight); }).map(function (x) { return x.topic; });
    const plan = [];
    let qi = 0;
    days.forEach(function (d, i) {
      const blocks = [];
      let left = mpd;
      const isExam = i >= learnDays;
      const rev = Math.min(Math.round(mpd * 0.25), 12);
      blocks.push({ kind: 'review', minutes: rev, label: 'Wiederholungen (fällige Karten & Aufgaben)' }); left -= rev;
      if (isExam) {
        if (left >= 40) { const m = Math.min(left, st.examMinutes || 90); blocks.push({ kind: 'exam', minutes: m, label: 'GLN-Simulation (' + m + ' min)' }); left -= m; }
        else { blocks.push({ kind: 'exam', minutes: left, label: 'Mini-Prüfung (' + left + ' min)' }); left = 0; }
        let wi = (i - learnDays) * 2;
        while (left >= 10 && weak.length) { const t = weak[wi % weak.length]; const m = Math.min(left, 20); blocks.push({ kind: 'practice', topic: t.id, minutes: m, label: 'Schwächen trainieren: ' + t.title }); left -= m; wi++; }
      } else {
        while (left >= 8 && qi < queue.length) {
          const q = queue[qi];
          const m = Math.min(left, 25, q.left);
          // Unterricht, solange die Übungen des Themas noch nicht geschafft sind; danach Übung
          const lr = RW.Lesson && RW.Lesson.has(q.topic.id) ? RW.Lesson.rank(RW.Lesson.status(q.topic.id)) : (q.mastery > 0.05 ? 3 : 0);
          const learn = lr < 3;
          blocks.push({ kind: learn ? 'learn' : 'practice', topic: q.topic.id, minutes: m, label: (learn ? 'Unterricht: ' : 'Üben: ') + q.topic.title });
          q.left -= m; left -= m;
          if (q.left <= 5) qi++;
        }
        if (left >= 8) blocks.push({ kind: 'mixed', minutes: left, label: 'Gemischte Aufgaben (alles bisher Gelernte)' });
      }
      plan.push({ date: d, key: U.dayKey(d), exam: isExam, blocks: blocks, minutes: U.sum(blocks, function (b) { return b.minutes; }) });
    });
    return { days: plan, gln: gln, daysLeft: U.daysBetween(today, gln), tight: tight, totalNeed: totalNeed, capacity: Math.round(capacity), uncovered: qi < queue.length ? queue.slice(qi).map(function (q) { return q.topic.title; }) : [] };
  };

  /* ================= CRASHKURS (höchstens 3 Tage bis zur GLN) =================
   * Feste Reihenfolge nach Punkten in deinen FOS-Prüfungen 2014/2015 und Aufgabenblättern:
   * Tag 1 Grundlagen-Check + Abgrenzung, Tag 2 Rückstellungen/Fremdwährung/Forderungen,
   * Tag 3 Bewertung + GLN-Simulation + Schwächen, Prüfungstag nur Kurzwiederholung.
   * Kontonummern werden nicht auswendig gelernt: In der GLN gibt es den Kontenrahmen. */
  const CRASH = [
    { title: 'Grundlagen-Check + Abgrenzung', blocks: [
      { kind: 'check', topics: ['g-bilanz', 'g-buchungssatz', 'g-erfolg', 'g-ust', 'g-ikr'], minutes: 60, label: 'Grundlagen-Check: je Thema direkt zum Wissenstest' },
      { kind: 'learn', topic: 'g-begriffe', minutes: 40 }, { kind: 'learn', topic: 'lg5-sollist', minutes: 60 },
      { kind: 'learn', topic: 'lg5-abgr', minutes: 75 }, { kind: 'learn', topic: 'lg5-rap', minutes: 75 },
      { kind: 'exams', topics: ['lg5-sollist', 'lg5-abgr', 'lg5-rap'], minutes: 30, label: 'Prüfungsaufgaben 2023–2025: zeitliche Abgrenzung' },
      { kind: 'review', minutes: 20, label: 'Abends: deine Fehler von heute wiederholen', evening: true }] },
    { title: 'Rückstellungen, Fremdwährung, Forderungen', blocks: [
      { kind: 'review', minutes: 20, label: 'Zuerst: fällige Wiederholungen' },
      { kind: 'learn', topic: 'lg5-rst', minutes: 75 }, { kind: 'learn', topic: 'lg5-grunds', minutes: 45, note: 'vor allem das Imparitätsprinzip' },
      { kind: 'learn', topic: 'lg5-fw', minutes: 75 }, { kind: 'learn', topic: 'lg5-ford', minutes: 60 },
      { kind: 'exams', topics: ['lg5-rst', 'lg5-fw', 'lg5-ford'], minutes: 30, label: 'Prüfungsaufgaben 2023–2025: Rückstellungen, Fremdwährung, Forderungen' },
      { kind: 'theory', minutes: 15, label: 'Theoriefragen & Merkmale aus den Prüfungen (Karteikarten)' },
      { kind: 'review', minutes: 15, label: 'Abends: deine Fehler von heute wiederholen', evening: true }] },
    { title: 'Bewertung + Generalprobe', blocks: [
      { kind: 'review', minutes: 20, label: 'Zuerst: fällige Wiederholungen' },
      { kind: 'learn', topic: 'lg5-uv', minutes: 60 }, { kind: 'learn', topic: 'lg5-av', minutes: 45 },
      { kind: 'exam', minutes: 90, label: 'GLN-Simulation unter echten Bedingungen (90 min)' },
      { kind: 'exams', topics: ['lg5-av', 'g-afa', 'lg5-uv', 'lg5-ja'], minutes: 45, label: 'Prüfungsaufgaben 2023–2025: Anschaffungskosten, Abschreibung, Vorräte' },
      { kind: 'weak', minutes: 45, label: 'Fehleranalyse → Schwächen trainieren' },
      { kind: 'skim', topics: ['lg5-ja', 'lg5-bilanz', 'lg5-guv'], minutes: 20, label: 'Nur Spickzettel: 5.1 Jahresabschluss, 5.5 Bilanz, 5.6 GuV' },
      { kind: 'review', minutes: 20, label: 'Abends: letzte Wiederholung – dann früh schlafen', evening: true }] },
    { title: 'Prüfungstag', blocks: [
      { kind: 'skim', topics: ['g-ikr'], minutes: 10, label: 'Kontenrahmen: Aufbau und „Nicht verwechseln“ (Spickzettel) – nichts Neues mehr' },
      { kind: 'skim', topics: ['g-begriffe', 'lg5-fw'], minutes: 10, label: 'Merkzettel: Abgrenzungs-Tabelle und Fremdwährung' }] }];
  P.CRASH = CRASH;
  const ORDER = ['neu', 'unterricht', 'grundlagen', 'geuebt', 'sicher'];
  function rank(state, id) { const r = state.lessons && state.lessons[id]; return r ? Math.max(0, ORDER.indexOf(r.status)) : 0; }
  /** Crashkurs aktiv? → { idx: Tag 0–2 bzw. 3 = Prüfungstag, daysLeft, gln } */
  P.crash = function (state, today) {
    const st = state.settings;
    if (!st || !st.glnDate) return null;
    today = today || new Date();
    const gln = U.parseDay(st.glnDate), left = U.daysBetween(today, gln);
    if (left < 0 || left > 3) return null;
    return { idx: 3 - left, daysLeft: left, gln: gln };
  };
  /** Ist ein Block erledigt? (nur für Unterricht, Check, Wiederholung, Simulation feststellbar) */
  function done(state, b, today) {
    if (b.kind === 'learn') return rank(state, b.topic) >= 4;
    if (b.kind === 'check') return b.topics.every(function (t) { return rank(state, t) >= 2; });
    if (b.kind === 'exams') { const ts = (RW.Tasks ? RW.Tasks.list : []).filter(function (t) { return t.pr && b.topics.indexOf(t.topic) >= 0; }); return ts.length > 0 && ts.every(function (t) { return !!(state.items || {})['t:' + t.id]; }); }
    if (b.kind === 'review' && b.evening) return undefined; // abends immer üben, auch wenn gerade nichts fällig ist
    if (b.kind === 'review') return SRS.dueList(state.items || {}, today.getTime()).length === 0;
    if (b.kind === 'exam') { const k = U.dayKey(today); return (state.exams || []).some(function (e) { return U.dayKey(new Date(e.ts)) === k; }); }
    return undefined;
  }
  function open(state, b) { return b.kind === 'learn' ? rank(state, b.topic) < 3 : b.kind === 'check' ? !b.topics.every(function (t) { return rank(state, t) >= 2; }) : false; }
  function label(b) { return b.label || ('Unterricht: ' + (RW.Topics && RW.Topics.byId[b.topic] ? RW.Topics.byId[b.topic].title : b.topic)); }
  function buildCrash(state, today, cr) {
    const days = [];
    for (let k = cr.idx; k <= 3; k++) {
      const date = U.addDays(today, k - cr.idx);
      let blocks = CRASH[k].blocks.map(function (b) { return Object.assign({}, b, { label: label(b) }); });
      if (k === cr.idx && k > 0 && k < 3) {
        // Was an früheren Crashkurs-Tagen liegen geblieben ist, kommt heute zuerst
        let left = [];
        for (let j = 0; j < Math.min(k, 3); j++) CRASH[j].blocks.forEach(function (b) { if (open(state, b)) left.push(Object.assign({}, b, { label: 'Offen von vorher – ' + label(b), carried: true })); });
        blocks = blocks.slice(0, blocks[0].kind === 'review' ? 1 : 0).concat(left, blocks.slice(blocks[0].kind === 'review' ? 1 : 0));
      }
      if (k === cr.idx) blocks.forEach(function (b) { b.done = done(state, b, today); });
      days.push({ date: date, key: U.dayKey(date), exam: k === 3, crash: true, idx: k, title: k === 3 ? 'Prüfungstag' : 'Tag ' + (k + 1) + ' von 3 – ' + CRASH[k].title, blocks: blocks, minutes: U.sum(blocks, function (b) { return b.minutes; }) });
    }
    return { days: days, gln: cr.gln, daysLeft: cr.daysLeft, crash: cr, tight: false, totalNeed: 0, capacity: 0, uncovered: [] };
  }
  /** Nächstes offenes Thema im Crashkurs (undefined = kein Crashkurs, null = alles erledigt) */
  P.crashNext = function (state, exclude, today) {
    const cr = P.crash(state, today);
    if (!cr) return undefined;
    const order = [];
    for (let k = 0; k < 3; k++) CRASH[k].blocks.forEach(function (b) { if (b.kind === 'check') b.topics.forEach(function (t) { order.push({ t: t, need: 2 }); }); else if (b.kind === 'learn') order.push({ t: b.topic, need: 4 }); });
    const hit = order.filter(function (o) { return o.t !== exclude && rank(state, o.t) < o.need; })[0];
    return hit ? hit.t : null;
  };
  /** Rolle eines Themas im Crashkurs: 'check' (nur Wissenstest), 'learn', 'skim' oder null */
  P.crashRole = function (state, id, today) {
    if (!P.crash(state, today)) return null;
    let role = null;
    CRASH.forEach(function (d) { d.blocks.forEach(function (b) { if (b.topic === id) role = role || 'learn'; if (b.topics && b.topics.indexOf(id) >= 0) role = role || (b.kind === 'check' ? 'check' : 'skim'); }); });
    return role;
  };

  RW.Planner = P;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
