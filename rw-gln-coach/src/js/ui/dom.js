/* RW GLN Coach – kleine DOM-Hilfen, Icons, Toast, Dialog */
(function (RW) {
  'use strict';
  const U = RW.U;
  const D = {};
  D.$ = function (sel, root) { return (root || document).querySelector(sel); };
  D.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  D.esc = U.esc;

  const ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    today: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15l3 3 5-6"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M8 7h7"/>',
    ledger: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 9h18"/>',
    tasks: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
    cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 012 2v12"/>',
    error: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
    exam: '<path d="M7 3h10v4H7z"/><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 12h8M8 16h5"/>',
    tutor: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    plan: '<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    teach: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l3-4M17 20l-3-4M7 9h6M7 12h4"/>'
  };
  D.icon = function (name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; };

  let toastTimer = null;
  D.toast = function (msg) {
    let t = D.$('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2800);
  };
  /** Bestätigungsdialog (confirm() ist im Artifact gesperrt) */
  D.confirm = function (title, text, okLabel) {
    return new Promise(function (resolve) {
      const bg = document.createElement('div'); bg.className = 'modal-bg';
      bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h3></h3><p class="muted"></p><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-x="0">Abbrechen</button><button class="btn primary" data-x="1"></button></div></div>';
      D.$('h3', bg).textContent = title; D.$('p', bg).textContent = text; D.$('[data-x="1"]', bg).textContent = okLabel || 'OK';
      bg.addEventListener('click', function (e) { const x = e.target.getAttribute('data-x'); if (x !== null || e.target === bg) { bg.remove(); resolve(x === '1'); } });
      document.body.appendChild(bg); D.$('[data-x="1"]', bg).focus();
    });
  };
  /** Fortschrittsbalken */
  D.bar = function (pct, cls) { return '<div class="bar" role="img" aria-label="' + Math.round(pct * 100) + ' %"><i class="' + (cls || '') + '" style="width:' + U.clamp(pct * 100, 0, 100).toFixed(1) + '%"></i></div>'; };
  /** Ring für eine Kennzahl */
  D.ring = function (pct, label) {
    const r = 54, c = 2 * Math.PI * r, off = c * (1 - U.clamp(pct, 0, 1));
    return '<div class="ring" role="img" aria-label="' + U.esc(label || '') + '"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--rule)" stroke-width="12"/><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--green)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + Math.round(pct * 100) + '%</b></div>';
  };
  /** Horizontale Balken: rows [{label, value, max, text, red}] */
  D.hbars = function (rows) {
    if (!rows.length) return '<div class="empty">Noch keine Daten.</div>';
    const max = Math.max.apply(null, rows.map(function (r) { return r.max || r.value; }).concat([1]));
    return '<div class="hbars">' + rows.map(function (r) {
      return '<div class="hb" title="' + U.esc(r.label + ': ' + (r.text || r.value)) + '"><span>' + U.esc(r.label) + '</span><div class="track"><i class="' + (r.red ? 'red' : '') + '" style="width:' + (r.value / max * 100).toFixed(1) + '%"></i></div><span class="v">' + U.esc(r.text || String(r.value)) + '</span></div>';
    }).join('') + '</div>';
  };
  /** Liniendiagramm (eine Reihe), points [{x:label, y:number}] – gezeichnet in echter Größe */
  D.lineChart = function (el, points, opt) {
    opt = opt || {};
    const draw = function () {
      const W = el.clientWidth || 300, H = el.clientHeight || 200;
      const L = 36, R = 14, T = 14, B = 26;
      const ymax = opt.ymax || Math.max(1, Math.max.apply(null, points.map(function (p) { return p.y; })));
      const xs = function (i) { return L + (points.length < 2 ? (W - L - R) / 2 : i * (W - L - R) / (points.length - 1)); };
      const ys = function (y) { return T + (H - T - B) * (1 - y / ymax); };
      let s = '';
      [0, 0.5, 1].forEach(function (f) { const y = ys(ymax * f); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--rule)"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + U.esc(opt.fmt ? opt.fmt(ymax * f) : Math.round(ymax * f)) + '</text>'; });
      const step = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor((W - L - R) / 70))));
      points.forEach(function (p, i) { if (i % step === 0 || i === points.length - 1) s += '<text x="' + xs(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + U.esc(p.x) + '</text>'; });
      if (points.length > 1) s += '<polyline fill="none" stroke="var(--green)" stroke-width="2" stroke-linejoin="round" points="' + points.map(function (p, i) { return xs(i).toFixed(1) + ',' + ys(p.y).toFixed(1); }).join(' ') + '"/>';
      points.forEach(function (p, i) { s += '<circle cx="' + xs(i) + '" cy="' + ys(p.y) + '" r="5" fill="var(--green)" stroke="var(--bg)" stroke-width="2"><title>' + U.esc(p.x + ': ' + (opt.fmt ? opt.fmt(p.y) : p.y)) + '</title></circle>'; });
      if (opt.goal !== undefined) { const gy = ys(opt.goal); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '" stroke="var(--blue)" stroke-dasharray="4 4"/><text x="' + (W - R) + '" y="' + (gy - 6) + '" text-anchor="end">' + U.esc(opt.goalLabel || '') + '</text>'; }
      el.innerHTML = '<svg role="img" aria-label="' + U.esc(opt.label || 'Diagramm') + '">' + s + '</svg>';
    };
    draw();
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(draw); ro.observe(el); }
  };

  /** Statische Kontierungstabelle (Beispiele, Lösungen) */
  D.bookingTable = function (lines) {
    if (!lines || !lines.length) return '<p><b>Keine Buchung nötig.</b></p>';
    const S = lines.filter(function (l) { return l[0] === 'S'; }), H = lines.filter(function (l) { return l[0] === 'H'; });
    const n = Math.max(S.length, H.length);
    let rows = '';
    for (let i = 0; i < n; i++) {
      const s = S[i], h = H[i];
      rows += '<tr><td>' + (s ? '<b>' + s[1] + '</b> <span class="nm">' + U.esc(RW.Accounts.name(s[1])) + '</span>' : '') + '</td><td class="n">' + (s ? U.num(s[2]) : '') + '</td><td class="c3">' + (i === 0 ? '<span class="nm">an</span> ' : '') + (h ? '<b>' + h[1] + '</b> <span class="nm">' + U.esc(RW.Accounts.name(h[1])) + '</span>' : '') + '</td><td class="n">' + (h ? U.num(h[2]) : '') + '</td></tr>';
    }
    return '<div class="scroll"><table class="bk-static"><thead><tr><th>Soll-Konto</th><th class="n">Soll €</th><th class="c3">Haben-Konto</th><th class="n">Haben €</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  };

  D.datalist = function () {
    if (D.$('#rw-acc')) return;
    const dl = document.createElement('datalist'); dl.id = 'rw-acc';
    dl.innerHTML = RW.Accounts.list.map(function (a) { return '<option value="' + a.nr + '">' + U.esc(a.name) + '</option>'; }).join('');
    document.body.appendChild(dl);
  };

  /** Kontenrahmen zum Nachschlagen – in der GLN bekommst du ihn auch. Suche nach Nummer oder Name. */
  D.kontenrahmen = function () {
    let dr = D.$('.drawer'); if (dr) dr.remove();
    const A = RW.Accounts;
    dr = document.createElement('div'); dr.className = 'drawer kr'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Kontenrahmen');
    dr.innerHTML = '<div class="spread" style="margin-bottom:8px"><b>Kontenrahmen (IKR)</b><button class="btn small" data-close>Schließen</button></div>' +
      '<input type="search" class="kr-q" placeholder="Nummer oder Name, z. B. 4890 oder Rückstellung" aria-label="Konto suchen" autocomplete="off">' +
      '<p class="small muted" style="margin:6px 0">Wie in der GLN: Nachschlagen ist erlaubt. ★ = in deinem Unterricht verwendet.</p><div class="kr-list"></div>';
    document.body.appendChild(dr);
    const box = D.$('.kr-list', dr), q = D.$('.kr-q', dr);
    function paint() {
      const t = U.norm(q.value || '');
      let cls = -1, h = '';
      A.list.forEach(function (a) {
        if (t && a.nr.indexOf(t) !== 0 && U.norm(a.name).indexOf(t) < 0) return;
        if (a.cls !== cls) { cls = a.cls; h += '<div class="kr-h">' + U.esc(A.CLASS_NAMES[cls] || ('Klasse ' + cls)) + '</div>'; }
        h += '<div class="kr-r"><b>' + a.nr + '</b><span>' + U.esc(a.name) + (a.core ? ' <span class="kr-s" title="im Unterricht verwendet">★</span>' : '') + '</span></div>';
      });
      box.innerHTML = h || '<p class="muted">Kein Konto gefunden.</p>';
    }
    q.addEventListener('input', paint);
    dr.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) dr.remove(); });
    dr.addEventListener('keydown', function (e) { if (e.key === 'Escape') dr.remove(); });
    paint();
    if (window.matchMedia('(min-width:901px)').matches) q.focus();
  };

  RW.DOM = D;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
