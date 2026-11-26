/* ===================== Navigation, Kopfzeile, Start ===================== */
const ROUTES = { start: viewStart, einstufung: viewPlacement, lernen: viewLearn, formeln: viewFormulas, rechnen: viewCalc, klassenarbeit: viewExamLevel, arbeitsblatt: viewSheet, ueben: viewPractice, training: viewTraining, karten: viewCards, wiederholen: viewReview, pruefung: viewExam, endspurt: viewFinal, spickzettel: viewCheat, simulationen: viewSims };
const TAB_OF = { start: 'start', einstufung: 'start', lernen: 'lernen', formeln: 'lernen', spickzettel: 'lernen', simulationen: 'lernen', rechnen: 'ueben', klassenarbeit: 'ueben', arbeitsblatt: 'ueben', ueben: 'ueben', training: 'ueben', karten: 'karten', wiederholen: 'karten', pruefung: 'pruefung', endspurt: 'pruefung' };
let HOST_THEME = null;
const curRoute = () => (location.hash || '').replace(/^#/, '');
function route(force) {
  let h = typeof force === 'string' ? force : curRoute();
  const m = h.match(/^lektion-([1-7])$/);
  if (!m && !ROUTES[h]) h = 'start';
  try {
    if (m) viewLesson(+m[1]); else ROUTES[h]();
  } catch (e) {
    console.error(e);
    page('<h1>Hoppla</h1><p>Diese Ansicht konnte nicht geladen werden. Dein Fortschritt ist gespeichert.</p><a class="btn" href="#start">Zum Plan</a>');
  }
  if (S.last !== h) { S.last = h; save(); }
  $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === (m ? 'lernen' : TAB_OF[h])));
  updateHeader();
}
function go(r) { if (curRoute() === r) route(); else location.hash = r; window.scrollTo(0, 0); }

function effectiveDark() {
  const a = document.documentElement.getAttribute('data-theme');
  if (a) return a === 'dark';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}
function applyTheme() {
  const r = document.documentElement;
  if (S.theme === 'light' || S.theme === 'dark') r.setAttribute('data-theme', S.theme);
  else if (HOST_THEME) r.setAttribute('data-theme', HOST_THEME);
  else r.removeAttribute('data-theme');
  const b = $('#themeBtn'); if (b) b.innerHTML = ico(effectiveDark() ? 'sun' : 'moon', 20);
}

function renderShell() {
  const logo = '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="9" fill="var(--blue)"/><path d="M10 5.5v6M15 4v8M20 5.5v6" stroke="var(--blue-ink)" stroke-width="2.2" stroke-linecap="round" opacity=".6"/><circle cx="15" cy="20" r="5.5" fill="var(--blue-ink)"/></svg>';
  ICON.sun = ICON.sun || '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  ICON.moon = ICON.moon || '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
  $('#top').innerHTML = '<div class="top-in"><a class="brand" href="#start" aria-label="Physik-Coach – zum Lernplan">' + logo + '<span>Physik-Coach</span></a>' +
    '<button type="button" class="timer idle" id="timerBtn" aria-label="Lernzeit – tippen zum Starten oder Pausieren">' + ico('clock', 18) + '<span id="tTxt">2:00:00</span><span class="tph" id="tPh"></span></button>' +
    '<button type="button" class="iconbtn" id="themeBtn" aria-label="Hell oder dunkel"></button><button type="button" class="iconbtn" id="setBtn" aria-label="Einstellungen">' + ico('more', 20) + '</button></div>' +
    '<div class="prog" aria-hidden="true"><i id="progBar"></i></div>' +
    '<nav class="tabs" id="tabs" aria-label="Hauptnavigation">' +
    '<a href="#start" data-tab="start">' + ico('home', 22) + '<span>Plan</span></a>' +
    '<a href="#lernen" data-tab="lernen">' + ico('book', 22) + '<span>Lernen</span></a>' +
    '<a href="#ueben" data-tab="ueben">' + ico('pencil', 22) + '<span>Üben</span></a>' +
    '<a href="#karten" data-tab="karten">' + ico('cards', 22) + '<span>Karten</span><span class="badge" id="dueBadge" hidden></span></a>' +
    '<a href="#pruefung" data-tab="pruefung">' + ico('exam', 22) + '<span>Prüfung</span></a></nav>';
  $('#timerBtn').addEventListener('click', () => { togglePause(); updateHeader(); if (curRoute() === 'start' || !curRoute()) route(); });
  $('#setBtn').addEventListener('click', openSettings);
  $('#themeBtn').addEventListener('click', () => { S.theme = effectiveDark() ? 'light' : 'dark'; save(); applyTheme(); });
  applyTheme();
}
let lastSlow = 0;
function updateHeader() {
  const b = $('#timerBtn'); if (!b) return;
  const started = !!S.timer.start, rem = remainingMs();
  b.classList.toggle('idle', !started);
  b.classList.toggle('paused', started && !!S.timer.pausedAt);
  b.classList.toggle('low', started && !S.timer.pausedAt && rem < 10 * 60e3);
  $('#tTxt').textContent = started ? (rem >= 0 ? fmtClock(rem) : 'Zeit um') : '2:00:00';
  $('#tPh').textContent = !started ? 'Start' : S.timer.pausedAt ? 'Pause' : 'Phase ' + timePhase().id + ' · ' + timePhase().n;
  const big = $('#bigClock'); if (big) big.textContent = fmtClock(Math.max(0, rem));
  const nd = $('#needle'); if (nd) { const el = elapsedMs() / 60e3; nd.style.left = (clamp(el / 120, 0, 1) * 100) + '%'; nd.setAttribute('data-t', Math.floor(el) + ' min'); }
  if (now() - lastSlow > 15e3 || arguments.length === 0) {
    lastSlow = now();
    $('#progBar').style.width = pct(overallProgress()) + '%';
    const due = dueKeys(k => isPickable(k)).length, db = $('#dueBadge');
    if (db) { db.hidden = !due; db.textContent = due > 9 ? '9+' : String(due); }
  }
}
function tick() { updateHeader(true); }
const tph = document.createElement('style');
tph.textContent = '@media (max-width:560px){.timer .tph{display:none}.brand span{font-size:16px}}@media (max-width:360px){.brand span{display:none}}[hidden]{display:none!important}.units.nag .chip{border-color:var(--amber);background:var(--amber-soft)}';
document.head.appendChild(tph);

function boot(hot) {
  HOST_THEME = document.documentElement.getAttribute('data-theme');
  const local = loadLocal();
  Sync.existedLocal = !!local;
  let st = local;
  if (hot && hot.v === 1 && (!st || (hot.updated || 0) >= (st.updated || 0))) st = hot;
  S = migrate(st || freshState());
  renderShell();
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateHeader(); });
  if (window.matchMedia) { try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) { /* alt */ } }
  if (!curRoute() && S.last && S.last !== 'start') route(S.last); else route();
  setInterval(tick, 1000);
  try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S); } catch (e) { /* optional */ }
  initRemote();
}
(function start() {
  let h = null;
  try { h = window.claude && window.claude.hot; } catch (e) { h = null; }
  if (h && typeof h.ready === 'function') h.ready(boot);
  else boot(h && h.data ? h.data : null);
})();
