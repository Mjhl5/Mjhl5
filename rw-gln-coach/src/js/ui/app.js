/* RW GLN Coach – App: Layout, Navigation (Hash-Router), Start, Lernzeit, Download, Farbschema */
(function (RW) {
  'use strict';
  const U = RW.U, D = RW.DOM, St = RW.Store, V = RW.Views;
  const NAV = [
    ['klausur', 'Klausurtrainer K5', 'exam'], ['start', 'Übersicht', 'home'], ['unterricht', 'Unterricht', 'teach'], ['k5', 'Kapitel 5 – Videos', 'play'], ['video', 'Videokurs (Tafel)', 'play'], ['heute', 'Heute lernen', 'today'], ['grundlagen', 'Grundlagen', 'book'], ['lg5', 'Lerngebiet 5', 'folder'],
    ['buchung', 'Buchungssätze', 'ledger'], ['aufgaben', 'Aufgaben-Trainer', 'tasks'], ['karten', 'Karteikarten', 'cards'], ['fehler', 'Fehleranalyse', 'error'],
    ['gln', 'GLN-Simulation', 'exam'], ['tutor', 'KI-Tutor', 'tutor'], ['plan', 'Lernplan', 'plan'], ['optionen', 'Optionen', 'gear']];
  const TABS = [['klausur', 'Klausur', 'exam'], ['unterricht', 'Lernen', 'teach'], ['k5', 'Videos', 'play'], ['heute', 'Heute', 'today'], ['gln', 'Simulation', 'exam'], ['menu', 'Mehr', 'menu']];
  const App = {};
  let lastInteract = Date.now();

  function layout() {
    let root = document.getElementById('root');
    if (!root) { root = document.createElement('div'); root.id = 'root'; document.body.appendChild(root); }
    root.innerHTML = '<div class="app"><nav class="spine" id="spine" aria-label="Hauptnavigation"><div class="brand"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect x="1" y="1" width="32" height="32" rx="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 6v22M6 12h22" stroke="currentColor" stroke-width="2"/><path d="M9 17h5M9 21h4M20 17h5M20 21h3" stroke="currentColor" stroke-width="1.6" opacity=".8"/></svg><span>RW GLN Coach<small>Lerngebiet 5 · Jahresabschluss</small></span></div>' +
      '<div class="nav">' + NAV.map(function (n, i) { return (i === 1 || i === 8 || i === 13 ? '<div class="sep"></div>' : '') + '<a href="#' + n[0] + '" data-nav="' + n[0] + '">' + D.icon(n[2]) + '<span>' + n[1] + '</span></a>'; }).join('') + '</div><div class="foot" id="sync-st"></div></nav>' +
      '<div class="main"><header class="topbar"><button id="menu-btn" aria-label="Menü öffnen">' + D.icon('menu') + '</button><span class="t" id="top-t">RW GLN Coach</span></header><main class="content" id="content" tabindex="-1"></main></div>' +
      '<nav class="tabbar" aria-label="Schnellnavigation">' + TABS.map(function (n) { return '<a href="' + (n[0] === 'menu' ? '#' : '#' + n[0]) + '" data-tab="' + n[0] + '">' + D.icon(n[2]) + '<span>' + n[1] + '</span></a>'; }).join('') + '</nav></div>';
    D.$('#menu-btn').addEventListener('click', function () { D.$('#spine').classList.toggle('open'); });
    D.$('[data-tab=menu]').addEventListener('click', function (e) { e.preventDefault(); D.$('#spine').classList.toggle('open'); });
    D.$('#spine').addEventListener('click', function (e) { if (e.target.closest('a')) D.$('#spine').classList.remove('open'); });
    document.addEventListener('click', function (e) { const sp = D.$('#spine'); if (sp.classList.contains('open') && !sp.contains(e.target) && !e.target.closest('#menu-btn') && !e.target.closest('[data-tab=menu]')) sp.classList.remove('open'); });
  }

  App.render = function () {
    const full = (location.hash || '#klausur').slice(1);
    const anchor = full.split('#')[1] || '';
    const raw = full.split('#')[0];
    const parts = raw.split('/');
    let route = parts[0] || 'start';
    if (!V[route] && route !== 'thema' && route !== 'ueben') route = 'klausur';
    if (route === 'lernen' && !parts[1]) route = 'unterricht';
    if (V.examRunning && V.examRunning() && route !== 'gln') { location.hash = '#gln'; D.toast('Die Prüfung läuft noch – erst abgeben oder abbrechen.'); return; }
    if (V.videoStop) V.videoStop();
    if (V.k5Stop) V.k5Stop();
    if (V.k5tStop) V.k5tStop();
    const content = D.$('#content');
    content.innerHTML = '';
    const host = document.createElement('div');
    content.appendChild(host);
    try {
      if (route === 'thema') V.thema(host, parts[1], anchor);
      else if (route === 'lernen') V.lernen(host, parts[1]);
      else if (route === 'video') V.video(host, parts[1]);
      else if (route === 'k5') V.k5(host, parts[1]);
      else if (route === 'klausur') V.klausur(host, parts[1], parts[2], parts[3]);
      else if (route === 'ueben') RW.Session.render(host);
      else V[route](host);
    } catch (err) {
      host.innerHTML = '<div class="notice red"><b>Hier ist etwas schiefgelaufen.</b> Bitte lade die Seite neu. (' + U.esc(err && err.message) + ')</div>';
      if (typeof console !== 'undefined') console.error(err);
    }
    const navKey = route === 'thema' ? (RW.Topics.byId[parts[1]] && RW.Topics.byId[parts[1]].area === 'grund' ? 'grundlagen' : 'lg5') : route === 'lernen' ? 'unterricht' : route;
    D.$$('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    D.$$('[data-tab]').forEach(function (a) { if (a.getAttribute('data-tab') === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const n = NAV.filter(function (x) { return x[0] === navKey; })[0];
    D.$('#top-t').textContent = route === 'ueben' ? 'Üben' : (route === 'lernen' || route === 'video') && RW.Topics.byId[parts[1]] ? RW.Topics.byId[parts[1]].short : route === 'k5' && RW.K5.byId[parts[1]] ? 'Kapitel ' + RW.K5.byId[parts[1]].nr : n ? n[1] : 'RW GLN Coach';
    document.title = 'RW GLN Coach';
  };

  App.openTutor = function (ctx) { V.openTutor(ctx); };
  App.applyTheme = function () {
    const t = St.state.settings.theme;
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else if (App._hostTheme) document.documentElement.setAttribute('data-theme', App._hostTheme);
    else document.documentElement.removeAttribute('data-theme');
  };
  App.registerCustom = function () {
    RW.Cards.list = RW.Cards.list.filter(function (c) { return c.kind !== 'eigene'; }).concat(St.state.custom.cards);
    RW.Cards.byId = RW.Cards.list.reduce(function (m, c) { m[c.id] = c; return m; }, {});
  };
  /** Datei speichern: im Artifact über die downloads-Fähigkeit, sonst über einen Download-Link */
  App.download = function (filename, text) {
    const fallback = function () {
      try { const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000); D.toast('Sicherung wird gespeichert.'); }
      catch (e) { D.toast('Speichern nicht möglich.'); }
    };
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(function (dl) {
        if (!dl) return fallback();
        dl.save({ filename: filename, data: text }).then(function () { D.toast('Sicherung gespeichert.'); }).catch(function () { D.toast('Speichern abgebrochen.'); });
      }).catch(fallback);
    } else fallback();
  };

  function syncLabel() {
    const el = D.$('#sync-st');
    if (el) el.textContent = St.remote ? 'Gespeichert: privat in deinem Konto (' + St.remoteStatus + ')' : 'Gespeichert: in diesem Browser';
    const chip = D.$('#dash-sync');
    if (chip) {
      const ok = St.remote && St.remoteStatus === 'synchron';
      chip.className = 'chip ' + (ok ? 'green' : St.remote ? 'amber' : '');
      chip.textContent = ok ? '✓ Gespeichert in deinem claude.ai-Konto – auch auf Handy & iPad' : St.remote ? 'Konto-Speicher: ' + St.remoteStatus : 'Nur in diesem Browser gespeichert – für andere Geräte: Optionen → Sicherung';
    }
  }
  App.syncLabel = syncLabel;

  /** Einmalig: GLN am Dienstag, 1.12.2026 (vom Schüler genannt). Danach gilt, was im Lernplan steht. */
  const GLN_PRESET = '2026-12-01';
  App.presetGln = function () {
    const st = St.state.settings;
    if (st.glnPreset) return false;
    st.glnPreset = GLN_PRESET; st.glnDate = GLN_PRESET;
    return true;
  };

  App.init = function () {
    St.load();
    const presetPending = App.presetGln(); // erst nur im Speicher – gespeichert wird nach dem Abgleich mit dem Konto
    App.registerCustom();
    App._hostTheme = document.documentElement.getAttribute('data-theme');
    layout();
    App.applyTheme();
    syncLabel();
    window.addEventListener('hashchange', App.render);
    App.render();
    RW.Tutor.init();
    if (RW.Speech) RW.Speech.init();
    RW.Tutor.onReady(function () { if ((location.hash || '').indexOf('#tutor') === 0) App.render(); });
    St.on(function (what) { if (what === 'remote') syncLabel(); });
    St.connectRemote().then(function (ok) { if (App.presetGln() || presetPending) St.touch(); syncLabel(); if (ok) { App.registerCustom(); App.applyTheme(); if (!(V.examRunning && V.examRunning()) && (location.hash || '#klausur').match(/^#(klausur|start|plan|heute|fehler|karten|optionen|unterricht|grundlagen|lg5)?$/)) App.render(); } });
    // Lernzeit: zählt nur, wenn die Seite sichtbar ist und du in den letzten 2 Minuten aktiv warst
    ['click', 'keydown', 'input', 'touchstart', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { lastInteract = Date.now(); }, { passive: true }); });
    setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - lastInteract < 120000) St.addTime(30); }, 30000);
    window.addEventListener('pagehide', St.flush);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') St.flush(); });
  };

  RW.App = App;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', App.init); else App.init();
  }
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
