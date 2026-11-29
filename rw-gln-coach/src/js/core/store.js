/* RW GLN Coach – Datenspeicherung
 * 1) immer lokal (localStorage, falls erlaubt)
 * 2) gehostet als claude.ai-Artifact zusätzlich privat und geräteübergreifend über die db-Fähigkeit
 *    unter data/users/<id>/… (nur für dich lesbar). Export/Import als JSON-Datei für Backups. */
(function (RW) {
  'use strict';
  const U = RW.U, SRS = RW.SRS;
  const KEY = 'rw-gln-coach.v1';
  const MAX_ERRORS = 500, MAX_EXAMS = 60;

  const DEFAULT_GRADES = [{ g: '1', min: 92 }, { g: '2', min: 81 }, { g: '3', min: 67 }, { g: '4', min: 50 }, { g: '5', min: 30 }, { g: '6', min: 0 }];
  function fresh() {
    return { v: 1, created: Date.now(), updatedAt: 0,
      settings: { theme: 'auto', glnDate: '', minutesPerDay: 30, daysPerWeek: 5, gradeKey: DEFAULT_GRADES.slice(), sizeClasses: 'skript', examMinutes: 90, name: '' },
      days: {}, items: {}, topics: {}, errStats: {}, errors: [], exams: [], feynman: {}, custom: { cards: [], tasks: [] }, seen: {}, lessons: {}, video: {}, k5: {}, k5t: { plan: {}, sets: {}, run: null, seen: {} }, onboarded: false };
  }
  function migrate(s) {
    const f = fresh();
    if (!s || typeof s !== 'object') return f;
    Object.keys(f).forEach(function (k) { if (s[k] === undefined) s[k] = f[k]; });
    s.settings = Object.assign({}, f.settings, s.settings || {});
    if (!Array.isArray(s.settings.gradeKey) || !s.settings.gradeKey.length) s.settings.gradeKey = DEFAULT_GRADES.slice();
    s.custom = Object.assign({ cards: [], tasks: [] }, s.custom || {});
    return s;
  }

  const St = { state: fresh(), remote: null, remoteStatus: 'lokal', listeners: [] };
  let saveTimer = null, remoteTimer = null, remoteBusy = false, remoteDirty = false;

  St.on = function (fn) { St.listeners.push(fn); };
  function emit(what) { St.listeners.forEach(function (fn) { try { fn(what); } catch (e) { /* Anzeige darf Speichern nie blockieren */ } }); }

  St.load = function () {
    try { const raw = localStorage.getItem(KEY); if (raw) St.state = migrate(JSON.parse(raw)); } catch (e) { St.state = migrate(St.state); }
    return St.state;
  };
  St.touch = function () {
    St.state.updatedAt = Date.now();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(St.state)); } catch (e) { /* privat/gesperrt */ } }, 300);
    scheduleRemote();
    emit('state');
  };
  St.flush = function () { try { localStorage.setItem(KEY, JSON.stringify(St.state)); } catch (e) { /* ignorieren */ } };

  /* ---------- Lernereignisse ---------- */
  function day() { const k = U.dayKey(); return St.state.days[k] || (St.state.days[k] = { sec: 0, right: 0, wrong: 0, tasks: 0 }); }
  St.addTime = function (sec) { if (sec > 0 && sec < 3600) { day().sec += Math.round(sec); St.touch(); } };

  /**
   * Ergebnis einer Aufgabe festhalten.
   * meta: { itemId, topic, level, hints, revealed, title, results:[{part,res,given}] }
   */
  St.record = function (meta) {
    const s = St.state, now = Date.now();
    const score = meta.score;
    const d = day(); d.tasks++; if (score >= 0.999) d.right++; else d.wrong++;
    const q = SRS.quality(score, meta.hints || 0, !!meta.revealed);
    if (meta.itemId) s.items[meta.itemId] = SRS.review(s.items[meta.itemId], q, now);
    let lvInfo = null;
    if (meta.topic) {
      lvInfo = SRS.updateTopic(s.topics[meta.topic], meta.revealed ? Math.min(score, 0.3) : score, meta.level || 1, now);
      s.topics[meta.topic] = lvInfo.tp;
      if (RW.Lesson) lvInfo.lesson = RW.Lesson.onResult(meta.topic, meta.revealed ? 0 : score);
    }
    // Fehler dauerhaft speichern
    (meta.results || []).forEach(function (r) {
      if (!r.res || r.res.correct || !r.res.types || !r.res.types.length) return;
      const types = r.res.types.filter(function (t) { return t !== 'leer'; });
      if (!types.length) return;
      s.errors.push({ ts: now, task: (meta.title || '').slice(0, 80), item: meta.itemId || '', topic: meta.topic || '', part: (r.part.label || '').slice(0, 60), types: types,
        given: String(r.given || '').slice(0, 90), exp: String(r.expected || '').slice(0, 120) });
      const wk = U.weekKey(new Date(now));
      const ws = s.errStats[wk] || (s.errStats[wk] = { _n: 0 });
      types.forEach(function (t) { ws[t] = (ws[t] || 0) + 1; });
    });
    const wk2 = U.weekKey(new Date(now));
    const ws2 = s.errStats[wk2] || (s.errStats[wk2] = { _n: 0 });
    ws2._n = (ws2._n || 0) + 1; ws2._ok = (ws2._ok || 0) + (score >= 0.999 ? 1 : 0);
    if (s.errors.length > MAX_ERRORS) s.errors.splice(0, s.errors.length - MAX_ERRORS);
    St.touch();
    return { quality: q, level: lvInfo };
  };
  St.recordExam = function (ex) { St.state.exams.push(ex); if (St.state.exams.length > MAX_EXAMS) St.state.exams.shift(); St.touch(); };
  /** Element zur Wiederholung einplanen, ohne es als Versuch zu werten */
  St.schedule = function (itemId, inMinutes) {
    const it = St.state.items[itemId] || { reps: 0, ease: 2.5, interval: 0, lapses: 0, last: 0, n: 0 };
    it.due = Date.now() + (inMinutes || 0) * 60000; St.state.items[itemId] = it; St.touch();
  };

  /* ---------- Kennzahlen ---------- */
  St.streak = function () {
    let n = 0; let d = new Date();
    const has = function (dd) { const x = St.state.days[U.dayKey(dd)]; return x && (x.tasks > 0 || x.sec >= 120); };
    if (!has(d)) d = U.addDays(d, -1);
    while (has(d)) { n++; d = U.addDays(d, -1); }
    return n;
  };
  St.totals = function () {
    let right = 0, wrong = 0, sec = 0;
    Object.keys(St.state.days).forEach(function (k) { const x = St.state.days[k]; right += x.right; wrong += x.wrong; sec += x.sec; });
    return { right: right, wrong: wrong, sec: sec };
  };

  /* ---------- Export / Import ---------- */
  St.exportJSON = function () { return JSON.stringify({ app: 'RW GLN Coach', exported: new Date().toISOString(), state: St.state }); };
  St.importJSON = function (text) {
    const data = JSON.parse(text);
    const s = data && data.state ? data.state : data;
    if (!s || typeof s !== 'object' || !s.settings) throw new Error('Das ist keine gültige Sicherungsdatei.');
    St.state = migrate(s); St.state.updatedAt = Date.now(); St.flush(); remoteDirty = true; St.touch();
  };
  St.reset = function () { const keepSettings = St.state.settings; St.state = fresh(); St.state.settings = keepSettings; St.state.onboarded = true; St.flush(); St.touch(); };

  /* ---------- Geräteübergreifend (claude.ai-Artifact, db-Fähigkeit) ---------- */
  function split(s) {
    return {
      core: { v: s.v, created: s.created, updatedAt: s.updatedAt, settings: s.settings, days: s.days, items: s.items, topics: s.topics, errStats: s.errStats, feynman: s.feynman, custom: s.custom, seen: s.seen, lessons: s.lessons, video: s.video, k5: s.k5, onboarded: s.onboarded },
      log: { updatedAt: s.updatedAt, errors: s.errors, exams: s.exams }
    };
  }
  function scheduleRemote() {
    if (!St.remote) return;
    remoteDirty = true;
    clearTimeout(remoteTimer);
    remoteTimer = setTimeout(pushRemote, 2500);
  }
  function pushRemote() {
    if (!St.remote || remoteBusy || !remoteDirty) return;
    remoteBusy = true; remoteDirty = false;
    const parts = split(St.state);
    St.remote.core.set(parts.core)
      .then(function () { return St.remote.log.set(parts.log); })
      .then(function () { St.remoteStatus = 'synchron'; emit('remote'); })
      .catch(function (err) {
        St.remoteStatus = err && err.code === 'quota_exceeded' ? 'Speicher voll – bitte alte Fehler löschen' : 'Sync später erneut';
        remoteDirty = true; emit('remote');
      })
      .then(function () { remoteBusy = false; if (remoteDirty) { clearTimeout(remoteTimer); remoteTimer = setTimeout(pushRemote, 5000); } });
  }
  St.connectRemote = function () {
    if (typeof window === 'undefined' || !window.claude || typeof window.claude.use !== 'function') return Promise.resolve(false);
    return Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (res) {
      const db = res[0], user = res[1];
      if (!db || !user) return false;
      return user.id().then(function (id) {
        if (!id) return false;
        const base = 'data/users/' + id;
        const remote = { core: db.collection(base).doc('core'), log: db.collection(base).doc('log') };
        const timer = new Promise(function (resolve) { setTimeout(function () { resolve('timeout'); }, 10000); });
        return Promise.race([Promise.all([remote.core.get(), remote.log.get()]), timer]).then(function (snaps) {
          if (snaps === 'timeout') return false;
          St.remote = remote;
          const c = snaps[0].exists ? snaps[0].data() : null, l = snaps[1].exists ? snaps[1].data() : null;
          if (c && (c.updatedAt || 0) > (St.state.updatedAt || 0)) {
            const merged = Object.assign({}, c, { errors: (l && l.errors) || [], exams: (l && l.exams) || [] });
            St.state = migrate(JSON.parse(JSON.stringify(merged)));
            St.flush(); St.remoteStatus = 'synchron'; emit('state');
          } else if (St.state.updatedAt) { remoteDirty = true; pushRemote(); }
          else St.remoteStatus = 'synchron';
          emit('remote');
          return true;
        });
      });
    }).catch(function () { return false; });
  };

  St.DEFAULT_GRADES = DEFAULT_GRADES;
  St.fresh = fresh;
  RW.Store = St;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
