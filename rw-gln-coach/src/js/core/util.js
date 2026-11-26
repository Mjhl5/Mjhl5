/* RW GLN Coach – Hilfsfunktionen (Runden, Formate, Zufall, Datum) */
(function (RW) {
  'use strict';
  const U = {};

  /** Kaufmännisch auf 2 Stellen runden (auch für negative Zahlen symmetrisch). */
  U.r2 = function (x) {
    const s = x < 0 ? -1 : 1;
    return s * Math.round(Math.abs(x) * 100 + 1e-7) / 100;
  };
  U.rn = function (x, d) {
    const f = Math.pow(10, d);
    const s = x < 0 ? -1 : 1;
    return s * Math.round(Math.abs(x) * f + 1e-7) / f;
  };

  /** Zahl im deutschen Format: 1.234,56 */
  U.num = function (x, d) {
    if (d === undefined) d = 2;
    if (x === null || x === undefined || isNaN(x)) return '–';
    const neg = x < 0;
    const fixed = Math.abs(U.rn(x, d)).toFixed(d);
    const parts = fixed.split('.');
    const int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : '') + int + (d > 0 ? ',' + parts[1] : '');
  };
  U.eur = function (x) { return U.num(x, 2) + ' €'; };

  /**
   * Robuste Zahleneingabe: "1.234,56", "1234,56", "1234.56", "4.500", "11.045,66 €", "-106,76".
   * Gibt NaN zurück, wenn nichts Sinnvolles erkannt wird.
   */
  U.parseNum = function (str) {
    if (typeof str === 'number') return str;
    if (str === null || str === undefined) return NaN;
    let s = String(str).trim().replace(/[€\s ]/g, '').replace(/[−–]/g, '-');
    if (s === '' || s === '-' || s === '+') return NaN;
    const hasComma = s.indexOf(',') >= 0;
    const hasDot = s.indexOf('.') >= 0;
    if (hasComma && hasDot) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (hasComma) {
      if ((s.match(/,/g) || []).length > 1) return NaN;
      s = s.replace(',', '.');
    } else if (hasDot) {
      if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    }
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  };

  /** Deterministischer Zufallsgenerator (mulberry32). */
  U.rng = function (seed) {
    let a = (seed >>> 0) || 0x9e3779b9;
    const f = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = function (min, max) { return min + Math.floor(f() * (max - min + 1)); };
    f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
    f.step = function (min, max, step) { return min + step * f.int(0, Math.floor((max - min) / step)); };
    f.shuffle = function (arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); const t = a2[i]; a2[i] = a2[j]; a2[j] = t; }
      return a2;
    };
    f.chance = function (p) { return f() < p; };
    return f;
  };
  U.seed = function () { return Math.floor(Math.random() * 2147483646) + 1; };

  /** Lokales Datum als YYYY-MM-DD */
  U.dayKey = function (d) {
    d = d || new Date();
    const m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };
  U.parseDay = function (k) { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  U.addDays = function (d, n) { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
  U.daysBetween = function (a, b) {
    const A = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const B = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((B - A) / 86400000);
  };
  U.weekKey = function (d) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3);
    const first = new Date(d.getFullYear(), 0, 4);
    const w = 1 + Math.round(((d - first) / 86400000 - 3 + ((first.getDay() + 6) % 7)) / 7);
    return d.getFullYear() + '-W' + (w < 10 ? '0' : '') + w;
  };
  U.fmtDate = function (d) {
    const W = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    return W[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.';
  };
  U.fmtMin = function (sec) {
    const m = Math.round(sec / 60);
    if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  };

  /** HTML escapen – für alle Werte, die nicht aus eigenem Inhalt stammen. */
  U.esc = function (v) {
    return String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  U.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  U.clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  U.sum = function (arr, f) { let s = 0; for (const x of arr) s += f ? f(x) : x; return s; };
  /** Text normalisieren für Schlüsselwortsuche */
  U.norm = function (s) {
    return String(s || '').toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9%\s]/g, ' ').replace(/\s+/g, ' ').trim();
  };
  /** Monatsnamen */
  U.MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  RW.U = U;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
