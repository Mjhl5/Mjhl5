/* ===================== Hilfsfunktionen ===================== */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const round = (x, d = 2) => { const f = Math.pow(10, d); return Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * f) / f; };
const fmt = (x, d = 2) => {
  if (x == null || !isFinite(x)) return '–';
  const s = round(x, d).toLocaleString('de-DE', { maximumFractionDigits: d, useGrouping: false });
  return s.replace('-', '−');
};
const fmtF = (x, d = 2) => { // feste Nachkommastellen
  if (!isFinite(x)) return '–';
  return round(x, d).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }).replace('-', '−');
};
const pct = x => Math.round(clamp(x, 0, 1) * 100);
const R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  float: (a, b, d = 1) => round(a + Math.random() * (b - a), d),
  shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
  sample: (a, n) => R.shuffle(a).slice(0, n),
};
const approx = (x, y, rel = 0.02) => isFinite(x) && Math.abs(x - y) <= Math.max(Math.abs(y) * rel, 0.006);
const sum = a => a.reduce((s, x) => s + x, 0);
const avg = a => a.length ? sum(a) / a.length : 0;

function parseNum(s) {
  const t = String(s == null ? '' : s).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  const m = t.match(/^[-+]?(\d+([.,]\d*)?|[.,]\d+)/);
  if (!m) return NaN;
  return parseFloat(m[0].replace(',', '.'));
}
function unitFromText(s) {
  const t = String(s || '').replace(/\s+/g, '').replace('^2', '²').replace(/s2$/, 's²');
  const m = t.replace(/^[-+−]?[\d.,]+/, '');
  if (!m) return null;
  const l = m.toLowerCase();
  if (l === 'm/s²') return 'm/s²';
  if (l === 'n/kg') return 'N/kg';
  if (l === 'km/h') return 'km/h';
  if (l === 'm/s') return 'm/s';
  if (l === 'kg') return 'kg';
  if (l === 'n') return 'N';
  if (l === 's') return 's';
  if (l === 'm') return 'm';
  return null;
}

/* Formeln: $...$ im Text wird zu Formelsatz.
   {Zähler|Nenner} = Bruch, [m/s] = Einheit (aufrecht), Variablen kursiv. */
function math(src) {
  let i = 0;
  const isL = ch => /[A-Za-zÄÖÜäöüß]/.test(ch || '');
  function parse(stop) {
    let out = '';
    while (i < src.length) {
      const ch = src[i];
      if (stop.includes(ch)) break;
      if (ch === '{') {
        i++; const num = parse('|'); i++; const den = parse('}'); i++;
        out += '<span class="frac"><span>' + num + '</span><span>' + den + '</span></span>';
        continue;
      }
      if (ch === '[') {
        const j = src.indexOf(']', i);
        out += '<span class="u">' + esc(src.slice(i + 1, j)) + '</span>';
        i = j + 1; continue;
      }
      const m = /^(Δ)?(F_G|[avtgsmF])([₀-₉]|_[A-Za-z0-9]+)?/.exec(src.slice(i));
      if (m && !isL(src[i - 1]) && !isL(src[i + m[0].length])) {
        let h = (m[1] ? 'Δ' : '') + (m[2] === 'F_G' ? '<i>F</i><sub>G</sub>' : '<i>' + m[2] + '</i>');
        if (m[3]) h += m[3][0] === '_' ? '<sub>' + esc(m[3].slice(1)) + '</sub>' : m[3];
        out += h; i += m[0].length; continue;
      }
      out += esc(ch); i++;
    }
    return out;
  }
  return '<span class="m">' + parse('') + '</span>';
}
function rich(s) { return s == null ? '' : String(s).replace(/\$([^$]+)\$/g, (_, m) => math(m)); }

const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  pencil: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  cards: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  exam: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  repeat: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  warn: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sheet: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
};
const ico = (n, s = 20) => '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[n] || '') + '</svg>';

let toastTimer = null;
function toast(msg, ms = 2600) {
  let el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
function modal(html, actions) {
  const wrap = document.createElement('div');
  wrap.className = 'modal';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.innerHTML = '<div class="mbox">' + html + '<div class="row end" style="margin-top:16px">' +
    actions.map((a, i) => '<button type="button" class="btn ' + (a.cls || '') + '" data-mi="' + i + '">' + a.label + '</button>').join('') + '</div></div>';
  document.body.appendChild(wrap);
  const close = () => wrap.remove();
  wrap.addEventListener('click', e => {
    const b = e.target.closest('[data-mi]');
    if (b) { const a = actions[+b.dataset.mi]; close(); if (a.fn) a.fn(wrap); return; }
    if (e.target === wrap) close();
  });
  const first = wrap.querySelector('[data-mi]');
  if (first) first.focus();
  return wrap;
}
