#!/usr/bin/env node
// Tonspuren des Kurses mit der Open-Source-Stimme (Piper, Thorsten) erzeugen und einbinden.
//
//   node tools/voice.mjs spec [k5|tafel|all]   Sprechtexte → build/voice/spec-<kurs>.json (Zahlen, Daten, Abkürzungen ausgeschrieben)
//   python3 tools/piper-synth.py build/voice/spec-k5.json [--only k5-511,k5-512] [--force]
//   node tools/voice.mjs apply [k5|tafel|all]  Ergebnisse → src/js/content/k5audio.js bzw. tafelaudio.js
//   node tools/voice.mjs text k5-522d          Sprechtext eines Videos anzeigen
// Modell: build/voice/models/de_DE-thorsten-high.onnx (siehe docs/05_kapitel5_videos.md, Abschnitt 4)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
global.localStorage = global.localStorage || { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const { load } = require(path.join(ROOT, 'tests/load.js'));
const RW = load(); const K = RW.K5, Y = RW.Say;
const BUILD = path.join(ROOT, 'build/voice');
const MODEL = process.env.PIPER_MODEL || path.join(BUILD, 'models/de_DE-thorsten-high.onnx');
const SETTINGS = { model: MODEL, length_scale: 1.12, noise_scale: 0.5, noise_w: 0.7, pitch: -0.7, kbps: 48 };
const args = process.argv.slice(2), cmd = args[0] || 'help', which = args[1] || 'all';

function k5Jobs() {
  const jobs = K.videos.map(v => ({ id: v.id, out: 'audio/k5/' + v.id + '.mp3', units: K.units(v).map(u => ({ key: u.key, text: Y.tts(u.text), gap: u.first ? 0.9 : 0.35 })) }));
  jobs.push({ id: 'k5-common', out: 'audio/k5/common.mp3', units: K.commonUnits().map(u => ({ key: u.key, text: Y.tts(u.text), gap: 0.6 })) });
  jobs.push({ id: 'k5-sample', out: 'audio/k5/stimmprobe.mp3', units: [{ key: 's', text: Y.tts(K.SAMPLE), gap: 0 }] });
  return jobs;
}
/** Tafel-Kurs: alle festen Sätze je Kapitel (alle drei Niveaustufen) + gemeinsame Sätze → Sprachbank */
function tafelTexts() {
  const C = RW.Course, Sp = RW.Speech, seen = new Map(), groups = [];
  const add = (g, t) => { if (!t || typeof t !== 'string') return; const k = Sp.bankKey(t); if (!k || seen.has(k) || !Sp.speakable(t).replace(/[^A-Za-zÄÖÜäöü0-9]/g, '')) return; seen.set(k, g.id); g.texts.push(t); };
  const mcTexts = (g, mc) => { if (!mc) return; add(g, mc.q); add(g, mc.why); add(g, C.strip(mc.opts[mc.ans])); Object.values(mc.wrong || {}).forEach(w => add(g, w)); };
  const stable = d => { const a = C.build(d, 101), b = C.build(d, 90001); return a && b && a.q === b.q ? a : null; };
  const common = { id: 'common', texts: [] };
  C.PHRASES.forEach(t => add(common, t));
  groups.push(common);
  C.topics().forEach(T => {
    const g = { id: T.id, texts: [] };
    C.LEVELS.forEach(L => {
      C.chapter(T.id, L.k).forEach(sc => {
        (sc.lines || []).forEach(t => add(g, t));
        if (sc.kind === 'example') (sc.alts || [sc]).concat([sc]).forEach(a => { if (!a.gid) return; try { C.exampleLines(RW.Gen.make(a.gid, a.level, a.seed)).forEach(t => add(g, t)); } catch (e) { /* kein Beispiel */ } });
        if (sc.kind === 'recall') sc.cards.forEach(id => { const c = RW.Cards.byId[id]; if (c) { add(g, 'Theoriefrage: ' + c.q); add(g, 'Die Antwort: ' + c.a); } });
        if (sc.kind === 'quiz') mcTexts(g, stable(sc.desc));
      });
      C.pool(T.id, L.k).forEach(d => mcTexts(g, stable(d)));
    });
    add(g, C.endLine(T.id));
    groups.push(g);
  });
  return groups;
}
function tafelJobs() {
  return tafelTexts().map(g => ({ id: 'tafel-' + g.id, out: 'audio/tafel/' + g.id + '.mp3', units: g.texts.map(t => ({ key: RW.Speech.bankKey(t), text: Y.tts(RW.Speech.speakable(t)), gap: 0.5 })) }));
}
function lessonJobs() {
  const Sp = RW.Speech, have = new Set();
  tafelTexts().forEach(g => g.texts.forEach(t => have.add(Sp.bankKey(t))));
  return RW.Topics.list.filter(T => RW.Lessons[T.id]).map(T => {
    const L = Y.lessonLines(T.id), texts = [];
    [L.intro].concat(L.steps, Object.values(L.alt)).forEach(arr => arr.forEach(t => { const k = Sp.bankKey(t); if (!have.has(k) && Sp.speakable(t).replace(/[^A-Za-zÄÖÜäöü0-9]/g, '')) { have.add(k); texts.push(t); } }));
    return { id: 'lesson-' + T.id, out: 'audio/tafel/lesson-' + T.id + '.mp3', units: texts.map(t => ({ key: Sp.bankKey(t), text: Y.tts(Sp.speakable(t)), gap: 0.5 })) };
  }).filter(j => j.units.length);
}
function writeTafel() {
  const jobs = tafelJobs().concat(lessonJobs()), files = [], clips = {};
  let have = 0, miss = 0;
  jobs.forEach(j => {
    const f = path.join(BUILD, 'out', j.id + '.json');
    if (!fs.existsSync(f) || !fs.existsSync(path.join(ROOT, j.out))) { miss += j.units.length; return; }
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    // Zuordnung immer aus der Aufnahme selbst (Schlüssel in Aufnahme-Reihenfolge), nie neu berechnet
    if (!r.keys || r.keys.length !== r.u.length) { miss += j.units.length; console.warn('ohne Schlüssel, ausgelassen:', j.id); return; }
    const idx = files.length;
    files.push({ src: j.out, dur: r.dur, env: r.env });
    r.keys.forEach((k, i) => { clips[k] = [idx, r.u[i][0], r.u[i][1]]; });
  });
  jobs.forEach(j => j.units.forEach(u => { if (clips[u.key]) have++; else miss++; }));
  const A = { voice: K.VOICE.name + ' (' + K.VOICE.by + ')', files: files, clips: clips };
  const header = '/* RW GLN Coach – Sprachbank des Tafel-Videokurses (automatisch erzeugt von tools/voice.mjs, nicht von Hand ändern).\n * clips[RW.Speech.bankKey(Satz)] = [Datei, Start, Ende]; files[i].env = Mundöffnung 0–9 je 50 ms. */\n';
  fs.writeFileSync(path.join(ROOT, 'src/js/content/tafelaudio.js'), header + '(function (RW) {\n  \'use strict\';\n  RW.TafelAudio = ' + JSON.stringify(A) + ';\n})(typeof window !== \'undefined\' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));\n');
  console.log('tafelaudio.js:', files.length, 'Dateien,', have, 'Sätze aufgenommen,', miss, 'fehlen');
}

function writeK5() {
  const out = id => { const f = path.join(BUILD, 'out', id + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  const files = {};
  let n = 0;
  K.videos.forEach(v => {
    const r = out(v.id); if (!r || r.u.length !== K.units(v).length || !fs.existsSync(path.join(ROOT, 'audio/k5', v.id + '.mp3'))) return;
    files[v.id] = { src: 'audio/k5/' + v.id + '.mp3', dur: r.dur, take: 'Piper', method: 'satzweise erzeugt', u: r.u, env: r.env }; n++;
  });
  const A = { voice: K.VOICE.name + ' (' + K.VOICE.by + ')', files: files };
  const c = out('k5-common');
  if (c) { const m = {}; K.COMMON.forEach((x, i) => { m[x[0]] = c.u[i]; }); A.common = { src: 'audio/k5/common.mp3', dur: c.dur, u: m, env: c.env }; }
  const s = out('k5-sample');
  if (s) A.sample = { src: 'audio/k5/stimmprobe.mp3', dur: s.dur, env: s.env };
  const header = '/* RW GLN Coach – Tonspuren der Kapitel-5-Videos (automatisch erzeugt von tools/voice.mjs, nicht von Hand ändern).\n * Stimme: ' + A.voice + '. files[video] = { src, dur, u: [[start, ende] je Satz/Quizfrage/Lösung in der Reihenfolge von RW.K5.units], env: Mundöffnung 0–9 je 50 ms } */\n';
  fs.writeFileSync(path.join(ROOT, 'src/js/content/k5audio.js'), header + '(function (RW) {\n  \'use strict\';\n  RW.K5Audio = ' + JSON.stringify(A) + ';\n})(typeof window !== \'undefined\' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));\n');
  console.log('k5audio.js:', n, 'von', K.videos.length, 'Videos', A.common ? '+ Standardsätze' : '', A.sample ? '+ Stimmprobe' : '');
}

if (cmd === 'spec') {
  fs.mkdirSync(BUILD, { recursive: true });
  const sets = which === 'all' ? ['k5', 'tafel', 'lesson'] : [which];
  sets.forEach(w => {
    const jobs = w === 'k5' ? k5Jobs() : w === 'lesson' ? lessonJobs() : tafelJobs();
    fs.writeFileSync(path.join(BUILD, 'spec-' + w + '.json'), JSON.stringify(Object.assign({}, SETTINGS, w !== 'k5' ? { kbps: 32 } : {}, { jobs: jobs }), null, 1));
    console.log('spec-' + w + '.json:', jobs.length, 'Aufnahmen,', jobs.reduce((n, j) => n + j.units.reduce((m, u) => m + u.text.length, 0), 0), 'Zeichen');
  });
} else if (cmd === 'apply') {
  if (which === 'k5' || which === 'all') writeK5();
  if (which === 'tafel' || which === 'lesson' || which === 'all') writeTafel();
} else if (cmd === 'text') {
  const v = K.byId[args[1]]; if (!v) { console.error('Unbekanntes Video'); process.exit(1); }
  K.units(v).forEach(u => console.log(u.key.padEnd(6), Y.tts(u.text)));
} else {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n'));
}
