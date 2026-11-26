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

  RW.Planner = P;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
