/* ===================== Zustand, Speicher, Wiederholung ===================== */
const STORE_KEY = 'physik-coach-v1';
const TOTAL_MS = 120 * 60e3;
const PLAN = [
  { id: 1, from: 0, to: 10, n: 'Einstufungstest', d: 'Vorwissen testen, Schwächen finden', r: 'einstufung' },
  { id: 2, from: 10, to: 35, n: 'Grundlagen verstehen', d: '7 kurze Lektionen mit Simulationen', r: 'lernen' },
  { id: 3, from: 35, to: 55, n: 'Formeln & Einheiten', d: 'Formeln aus dem Kopf, Einheiten, Karteikarten', r: 'formeln' },
  { id: 4, from: 55, to: 80, n: 'Rechnen Schritt für Schritt', d: 'Musterlösung, selbst rechnen, Level 2', r: 'rechnen' },
  { id: 5, from: 80, to: 100, n: 'Klassenarbeitsniveau', d: 'Arbeitsblatt geprüft, Messgerät, Level 3', r: 'klassenarbeit' },
  { id: 6, from: 100, to: 115, n: 'Prüfungssimulation', d: '15 Minuten, ohne Hilfe, mit Note', r: 'pruefung' },
  { id: 7, from: 115, to: 120, n: 'Schwächen wiederholen', d: 'Deine Fehler und der Spickzettel', r: 'endspurt' },
];

function freshState() {
  return {
    v: 1, created: now(), updated: now(),
    timer: { start: null, pausedAt: null, pausedMs: 0 },
    theme: 'auto',
    placement: { done: false, idx: 0, ans: {}, res: null },
    lessons: {},
    skills: {},
    hist: [],
    errs: {},
    srs: {},
    flags: {},
    skip: {},
    train: { level: 1, win: [] },
    round: null,
    cardS: null,
    cards: {},
    exam: { cur: null, hist: [] },
    stats: { n: 0, ok: 0 },
  };
}
function migrate(s) {
  const f = freshState();
  if (!s || s.v !== 1) return f;
  Object.keys(f).forEach(k => { if (s[k] === undefined || s[k] === null && f[k] !== null) s[k] = f[k]; });
  ['timer', 'placement', 'train', 'exam', 'stats'].forEach(k => { Object.keys(f[k]).forEach(kk => { if (s[k][kk] === undefined) s[k][kk] = f[k][kk]; }); });
  return s;
}

let S = freshState();
const Sync = { ref: null, ready: false, existedLocal: false, writing: false, again: false, timer: null, cloud: false, localOk: true };

function loadLocal() { try { const raw = localStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
function save() {
  S.updated = now();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); Sync.localOk = true; } catch (e) { Sync.localOk = false; }
  if (Sync.ready) { clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 2500); }
}
async function pushRemote() {
  if (!Sync.ref) return;
  if (Sync.writing) { Sync.again = true; return; }
  Sync.writing = true;
  try { await Sync.ref.set({ v: 1, updated: S.updated, json: JSON.stringify(S) }); Sync.cloud = true; } catch (e) { Sync.cloud = false; }
  Sync.writing = false;
  if (Sync.again) { Sync.again = false; pushRemote(); }
}
async function initRemote() {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const res = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const db = res[0], user = res[1];
    if (!db || !user) return;
    const uid = await user.id();
    if (!uid) return;
    const ref = db.doc('data/users/' + uid + '/progress');
    const snap = await Promise.race([ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    Sync.ref = ref; Sync.ready = true; Sync.cloud = true;
    if (snap && snap.exists) {
      let remote = null;
      try { remote = JSON.parse(snap.data().json); } catch (e) { remote = null; }
      if (remote && remote.v === 1 && (!Sync.existedLocal || (remote.updated || 0) > (S.updated || 0))) {
        S = migrate(remote);
        try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* egal */ }
        applyTheme(); route();
        toast('Dein Fortschritt wurde aus deinem Konto geladen.');
        return;
      }
    }
    if (S.stats.n > 0 || S.timer.start) pushRemote();
  } catch (e) { /* bleibt lokal */ }
}

/* ---------- Timer ---------- */
function elapsedMs() { const t = S.timer; if (!t.start) return 0; const end = t.pausedAt || now(); return clamp(end - t.start - t.pausedMs, 0, 1e10); }
function remainingMs() { return TOTAL_MS - elapsedMs(); }
function startTimer() { if (!S.timer.start) { S.timer = { start: now(), pausedAt: null, pausedMs: 0 }; save(); } }
function togglePause() {
  const t = S.timer;
  if (!t.start) { startTimer(); toast('Die 120-Minuten-Uhr läuft. Viel Erfolg!'); return; }
  if (t.pausedAt) { t.pausedMs += now() - t.pausedAt; t.pausedAt = null; toast('Weiter geht\'s!'); }
  else { t.pausedAt = now(); toast('Pause – die Uhr steht.'); }
  save();
}
function timePhase() { const m = elapsedMs() / 60e3; return PLAN.find(p => m >= p.from && m < p.to) || PLAN[PLAN.length - 1]; }
function fmtClock(ms) {
  const neg = ms < 0; ms = Math.abs(ms);
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
  return (neg ? '+' : '') + (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0');
}

/* ---------- Kompetenzen & Statistik ---------- */
function mastery(id) { return S.skills[id] ? S.skills[id].m : 0.3; }
function seenSkill(id) { return !!(S.skills[id] && S.skills[id].n); }
function record(o) {
  const ok = !!o.ok;
  const target = ok ? (o.guessed ? 0.5 : o.retry ? 0.6 : 1) : 0;
  (o.skills || []).forEach(sk => {
    const s = S.skills[sk] || (S.skills[sk] = { m: 0.3, n: 0, c: 0 });
    s.m = clamp(s.m + (o.retry ? 0.2 : 0.35) * (target - s.m), 0, 1);
    s.n++; if (ok && !o.retry && !o.guessed) s.c++;
  });
  if (!o.retry) { S.stats.n++; if (ok) S.stats.ok++; }
  if (o.err) S.errs[o.err] = (S.errs[o.err] || 0) + 1;
  S.hist.push({ k: o.key, s: o.skills || [], ok: ok && !o.retry ? 1 : 0, e: o.err || null, t: now(), c: o.ctx || '' });
  if (S.hist.length > 350) S.hist.splice(0, S.hist.length - 350);
  if (!o.noSrs && o.key) {
    const rk = o.review || o.key;
    const exists = !!S.srs[rk];
    if (!ok) srsUpdate(rk, 0, o.imp, o.skills);
    else if (o.retry || o.guessed) srsUpdate(rk, 1, o.imp, o.skills);
    else if (exists || o.imp) srsUpdate(rk, 2, o.imp, o.skills);
  }
  save();
}
function markGuessed(key, skills, review) {
  (skills || []).forEach(sk => { const s = S.skills[sk]; if (s) s.m = clamp(s.m - 0.15, 0, 1); });
  srsUpdate(review || key, 0, true, skills);
  const h = S.hist[S.hist.length - 1];
  if (h && h.k === key) h.ok = 0;
  save();
}

/* ---------- Spaced Repetition (innerhalb der 2 Stunden) ---------- */
const SRS_MIN = [1.5, 4, 10, 22, 45, 90];
function srsUpdate(key, q, imp, skills) {
  const it = S.srs[key] || (S.srs[key] = { b: 0, due: 0, lap: 0, reps: 0, sk: skills || [] });
  it.reps++;
  if (skills && skills.length) it.sk = skills;
  if (q === 0) { it.b = 0; it.lap++; it.due = now() + 75e3; }
  else if (q === 1) { it.due = now() + SRS_MIN[it.b] * 60e3 * 0.6; }
  else if (q === 2) { it.b = Math.min(5, it.b + 1); it.due = now() + SRS_MIN[it.b] * 60e3; }
  else { it.b = Math.min(5, it.b + 2); it.due = now() + SRS_MIN[it.b] * 60e3; }
  if (imp) { it.imp = true; it.due = now() + (it.due - now()) * 0.7; }
}
function dueKeys(filter) {
  const t = now();
  return Object.keys(S.srs).filter(k => S.srs[k].due <= t && (!filter || filter(k)))
    .sort((a, b) => (S.srs[b].lap - S.srs[a].lap) || ((S.srs[b].imp ? 1 : 0) - (S.srs[a].imp ? 1 : 0)) || (S.srs[a].due - S.srs[b].due));
}
function weakKeys() { return Object.keys(S.srs).filter(k => S.srs[k].lap > 0 && !k.startsWith('c:')).sort((a, b) => S.srs[b].lap - S.srs[a].lap); }
function nextDueIn() { const ds = Object.values(S.srs).map(x => x.due).filter(d => d > now()); return ds.length ? Math.min.apply(null, ds) - now() : null; }

/* ---------- Fragen-Register ---------- */
const QMAP = {};
function regQ(q) { if (q && q.id) QMAP[q.id] = q; if (q && q.fu) regQ(q.fu); }
LESSONS.forEach(l => l.steps.forEach(s => regQ(s.c)));
[PLACEMENT, BANK1, BANK3, UNITS, EXAM_THEORY, EXAM_FORM, EXAM_REASON, CLOZE3].forEach(arr => arr.forEach(regQ));
regQ(ORDER6);
const CARDMAP = {};
CARDS.forEach(c => { CARDMAP[c.id] = c; });

function genQ(id, params) {
  const g = GEN[id];
  const p = params || g.make();
  const q = g.build(p);
  q.gen = id; q.params = p; q.id = 'gen-' + id; q.key = 'g:' + id; q.lv = g.lv;
  if (!q.skills) q.skills = g.sk;
  return q;
}
function formulaQ(f) {
  const show = FTEST[f] ? FTEST[f].show : '';
  const names = { a: 'Beschleunigung', g: 'Ortsfaktor (Fallversuch)', gdev: 'Ortsfaktor aus dem Messversuch (mit $v₁$ und $v₂$)', dv: 'Geschwindigkeitsänderung', fg: 'Gewichtskraft', umst: 'Geschwindigkeitsänderung aus $a$ und $Δt$ (Formeldreieck)', umst2: 'Zeitspanne aus $Δv$ und $a$ (Formeldreieck)', v: 'Geschwindigkeit' };
  const sk = { a: ['formel'], g: ['ortsfaktor', 'formel'], gdev: ['messung', 'formel'], dv: ['delta'], fg: ['gewicht'], umst: ['umstellen'], umst2: ['umstellen'], v: ['geschw'] };
  return { id: 'F-' + f, key: 'f:' + f, type: 'formula', f, skills: sk[f] || ['formel'], q: 'Schreib die Formel aus dem Kopf: ' + (names[f] || ''), ex: 'Richtig: ' + show, imp: true };
}
/* ref: 'q:ID' | 'g:GEN' | 'f:F' | 'c:CARD' oder Objekt {gen, params} */
function getItem(ref) {
  if (!ref) return null;
  if (typeof ref === 'object') { if (ref.gen && GEN[ref.gen]) return genQ(ref.gen, ref.params); if (ref.q && QMAP[ref.q]) return withKey(QMAP[ref.q]); return null; }
  const t = ref.slice(0, 1), id = ref.slice(2);
  if (t === 'q' && QMAP[id]) return withKey(QMAP[id]);
  if (t === 'g' && GEN[id]) return genQ(id);
  if (t === 'f' && FTEST[id]) return formulaQ(id);
  if (t === 'c' && CARDMAP[id]) return { type: 'card', card: CARDMAP[id], key: ref, skills: [CARDMAP[id].sk] };
  return null;
}
function withKey(q) { if (!q.key) q.key = 'q:' + q.id; return q; }

/* ---------- Fortschritt der Phasen ---------- */
const CORE_F = ['dv', 'a', 'g', 'fg', 'umst'];
function lessonDone(l) { return !!(S.lessons[l.id] && S.lessons[l.id].done); }
function phaseProgress(id) {
  const F = S.flags;
  switch (id) {
    case 1: return S.placement.done ? 1 : Object.keys(S.placement.ans).length / PLACEMENT.length * 0.95;
    case 2: return LESSONS.reduce((s, l) => s + (lessonDone(l) ? 1 : ((S.lessons[l.id] && S.lessons[l.id].step) || 0) / l.steps.length * 0.9), 0) / LESSONS.length;
    case 3: { const fok = CORE_F.filter(f => F['fok_' + f]).length / CORE_F.length; return (F.fcards ? 0.15 : 0) + fok * 0.45 + (F.units ? 0.15 : 0) + (F.order6 ? 0.1 : 0) + Math.min(1, (F.cardsN || 0) / 10) * 0.15; }
    case 4: return ['w1', 'g1', 'w2', 'g2', 'r2'].filter(k => F[k]).length / 5;
    case 5: return ['s6a', 's6b', 's7', 'dev', 'r3'].filter(k => F[k]).length / 5;
    case 6: return S.exam.hist.length ? 1 : S.exam.cur ? 0.4 : 0;
    case 7: return ((F.rev7 ? 1 : 0) + (F.cheat ? 1 : 0)) / 2;
  }
  return 0;
}
function phaseDone(id) { return phaseProgress(id) >= 0.999 || !!S.skip[id]; }
function overallProgress() { return PLAN.reduce((s, p) => s + (phaseDone(p.id) ? 1 : phaseProgress(p.id)) * (p.to - p.from), 0) / 120; }
function nextStep() {
  if (!S.placement.done && !S.skip[1]) return { p: 1, t: 'Einstufungstest machen', r: 'einstufung' };
  if (!phaseDone(2)) { const L = LESSONS.find(l => !lessonDone(l)); if (L) return { p: 2, t: 'Lektion ' + L.n + ': ' + L.title, r: 'lektion-' + L.n }; }
  if (!phaseDone(3)) return { p: 3, t: 'Formeln & Einheiten trainieren', r: 'formeln' };
  if (!phaseDone(4)) return { p: 4, t: 'Rechnen Schritt für Schritt', r: 'rechnen' };
  if (!phaseDone(5)) return { p: 5, t: 'Aufgaben auf Klassenarbeitsniveau', r: 'klassenarbeit' };
  if (!phaseDone(6)) return { p: 6, t: 'Prüfungssimulation (15 Minuten)', r: 'pruefung' };
  if (!phaseDone(7)) return { p: 7, t: 'Schwächen wiederholen', r: 'endspurt' };
  return { p: 7, t: 'Noch eine Prüfung schreiben', r: 'pruefung' };
}
function skipTo(p) { for (let i = 1; i < p; i++) if (!phaseDone(i)) S.skip[i] = true; save(); }
function weakestSkills(n) {
  return Object.keys(SKILLS).map(k => ({ k, m: mastery(k) })).sort((a, b) => a.m - b.m).slice(0, n || 3);
}
function topErrors(n) { return Object.keys(S.errs).map(k => ({ k, c: S.errs[k] })).filter(x => ERR[x.k]).sort((a, b) => b.c - a.c).slice(0, n || 3); }
