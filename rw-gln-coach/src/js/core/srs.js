/* RW GLN Coach – Spaced Repetition (SM-2-Variante), Themenbeherrschung, adaptive Schwierigkeit */
(function (RW) {
  'use strict';
  const U = RW.U;
  const DAY = 86400000;
  const S = {};

  /** Qualität 0–5 aus Ergebnis und Hilfe */
  S.quality = function (score, hintsUsed, revealed) {
    if (revealed) return 0;
    if (score >= 0.999) return hintsUsed === 0 ? 5 : hintsUsed === 1 ? 4 : 3;
    if (score >= 0.5) return 2;
    return 1;
  };

  /** Wiederholungsdaten eines Eintrags aktualisieren */
  S.review = function (it, q, now) {
    now = now || Date.now();
    it = Object.assign({ reps: 0, ease: 2.5, interval: 0, due: now, lapses: 0, last: 0, n: 0 }, it || {});
    it.n++;
    if (q < 3) {
      it.reps = 0; it.interval = 0; it.lapses++;
      it.due = now + 10 * 60000; // noch heute wiederholen
    } else {
      it.reps++;
      if (it.reps === 1) it.interval = 1;
      else if (it.reps === 2) it.interval = 3;
      else it.interval = Math.round(it.interval * it.ease);
      it.ease = Math.max(1.3, it.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
      it.due = now + it.interval * DAY;
    }
    it.last = now; it.q = q;
    return it;
  };

  S.dueList = function (items, now) {
    now = now || Date.now();
    return Object.keys(items).filter(function (k) { return items[k].due <= now; })
      .sort(function (a, b) { return items[a].due - items[b].due; });
  };
  S.dueCount = function (items, untilTs) { return Object.keys(items).filter(function (k) { return items[k].due <= untilTs; }).length; };

  /** Themenstand aktualisieren; liefert {levelChanged, up} */
  S.updateTopic = function (tp, score, level, now) {
    tp = Object.assign({ score: 0, attempts: 0, right: 0, level: 1, lv: { 1: { s: 0, n: 0 }, 2: { s: 0, n: 0 }, 3: { s: 0, n: 0 } }, last: 0 }, tp || {});
    tp.attempts++; if (score >= 0.999) tp.right++;
    tp.score = tp.attempts === 1 ? score : tp.score * 0.75 + score * 0.25;
    const L = tp.lv[level] || (tp.lv[level] = { s: 0, n: 0 });
    L.n++; L.s = L.n === 1 ? score : L.s * 0.65 + score * 0.35;
    tp.last = now || Date.now();
    let changed = false, up = false;
    if (level === tp.level) {
      if (tp.level < 3 && L.n >= 3 && L.s >= 0.8) { tp.level++; changed = true; up = true; }
      else if (tp.level > 1 && L.n >= 3 && L.s < 0.4) { tp.level--; changed = true; }
    }
    return { tp: tp, changed: changed, up: up };
  };

  /** Beherrschung 0..1 eines Themas: kombiniert Trefferquote und erreichte Stufe */
  S.mastery = function (tp) {
    if (!tp || !tp.attempts) return 0;
    const lvl = tp.level || 1;
    const top = tp.lv && tp.lv[3] && tp.lv[3].n ? tp.lv[3].s : 0;
    const base = (lvl - 1) / 3 + tp.score / 3;
    const m = lvl === 3 ? Math.max(base, 2 / 3 + top / 3) : base;
    return U.clamp(m, 0, 1);
  };
  S.isMastered = function (tp) { return !!tp && tp.level === 3 && tp.lv[3] && tp.lv[3].n >= 2 && tp.lv[3].s >= 0.8; };
  S.status = function (tp) {
    if (!tp || !tp.attempts) return { key: 'neu', label: 'Noch nicht begonnen' };
    if (S.isMastered(tp)) return { key: 'sicher', label: 'Beherrscht' };
    const m = S.mastery(tp);
    if (m >= 0.5) return { key: 'gut', label: 'Auf gutem Weg' };
    return { key: 'lernen', label: 'In Arbeit' };
  };

  RW.SRS = S;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
