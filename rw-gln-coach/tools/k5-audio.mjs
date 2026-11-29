// Kapitel-5-Tonspuren verarbeiten.
//   node tools/k5-audio.mjs            – alle Videos aus build/k5/takes.json
//   node tools/k5-audio.mjs k5-522d    – nur ein Video
// Ablauf je Video: beide Takes laden → je Take Satzgrenzen über Sprechpausen bestimmen (tools/k5-align.py) → Qualität prüfen
// (Abweichung der Satzgrenzen, Sprechtempo, lange Pausen, Übersteuerung) → besseren Take wählen → Lautheit auf −16 LUFS
// normalisieren, Mono-MP3 64 kbit/s → audio/k5/<video>.mp3 → Zeitmarken neu bestimmen → src/js/content/k5audio.js + build/k5/qa.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(ROOT, 'build/k5'), RAW = path.join(BUILD, 'raw'), OUT = path.join(ROOT, 'audio/k5');
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const { load } = require(path.join(ROOT, 'tests/load.js'));
const RW = load(); const K = RW.K5;
const takes = JSON.parse(fs.readFileSync(path.join(BUILD, 'takes.json'), 'utf8'));
const qaPath = path.join(BUILD, 'qa.json');
const qa = fs.existsSync(qaPath) ? JSON.parse(fs.readFileSync(qaPath, 'utf8')) : {};
const audioJs = path.join(ROOT, 'src/js/content/k5audio.js');
const cur = (() => { const g = {}; new Function('window', fs.readFileSync(audioJs, 'utf8'))(g); return g.RW.K5Audio; })();

function sh(cmd, args) { return execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }); }
function stats(file) {
  // ffmpeg schreibt die Messwerte auf stderr
  const s = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true,silencedetect=noise=-40dB:d=2.2', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
  const I = +(s.match(/I:\s+(-?[\d.]+) LUFS/g) || ['I: 0 LUFS']).pop().match(/-?[\d.]+/)[0];
  const P = +(s.match(/Peak:\s+(-?[\d.]+) dBFS/g) || ['Peak: 0 dBFS']).pop().match(/-?[\d.]+/)[0];
  const longSil = (s.match(/silence_duration: ([\d.]+)/g) || []).map(x => +x.split(': ')[1]);
  const dur = +sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).trim();
  return { lufs: I, peak: P, longSilences: longSil.length, longestSilence: longSil.length ? Math.max(...longSil) : 0, dur };
}
function align(file, units) {
  const spec = path.join(BUILD, 'spec.json');
  fs.writeFileSync(spec, JSON.stringify(units.map(u => ({ chars: u.text.length, seg: !!u.first }))));
  return JSON.parse(sh('python3', [path.join(ROOT, 'tools/k5-align.py'), file, spec]));
}
async function download(url, to) {
  if (fs.existsSync(to) && fs.statSync(to).size > 1000) return;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Download fehlgeschlagen ' + r.status + ' ' + to);
  fs.writeFileSync(to, Buffer.from(await r.arrayBuffer()));
}
function judge(units, al, st) {
  const chars = units.reduce((n, u) => n + u.text.length, 0);
  const rate = chars / Math.max(1, st.dur);
  // Einheiten-Dauer im Verhältnis zur Zeichenzahl: Ausreißer = verschluckte oder doppelte Wörter
  const per = units.map((u, i) => (al.ends[i] - al.starts[i]) / Math.max(8, u.text.length));
  const med = per.slice().sort((a, b) => a - b)[Math.floor(per.length / 2)];
  const outl = per.filter(x => x < med * 0.55 || x > med * 1.8).length;
  const score = al.dev * 2 + outl * 1.5 + Math.abs(rate - 13.5) * 0.3 + st.longSilences * 2 + (st.peak > -0.3 ? 3 : 0);
  return { rate: +rate.toFixed(2), dev: al.dev, outliers: outl, score: +score.toFixed(2) };
}

const only = process.argv[2];
for (const vid of Object.keys(takes)) {
  if (only && vid !== only) continue;
  const isCommon = vid === 'common';
  const units = isCommon ? K.COMMON.map((c, i) => ({ key: c[0], text: c[1], first: i > 0 })) : K.units(K.byId[vid]);
  if (!isCommon && !K.byId[vid]) { console.log('übersprungen (kein Drehbuch):', vid); continue; }
  const res = [];
  for (let t = 0; t < takes[vid].length; t++) {
    const raw = path.join(RAW, vid + '-' + 'AB'[t] + '.mp3');
    await download(takes[vid][t], raw);
    const st = stats(raw), al = align(raw, units), j = judge(units, al, st);
    res.push({ take: 'AB'[t], raw, st, al, j });
  }
  res.sort((a, b) => a.j.score - b.j.score);
  const best = res[0];
  const out = path.join(OUT, vid + '.mp3');
  // Lautheit normalisieren (−16 LUFS, Spitze −1,5 dB), Mono, 44,1 kHz, 64 kbit/s
  sh('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', best.raw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', out]);
  // Zeitmarken: exakt aus der Transkription (build/k5/words/<video>.json, Wort-Zeitmarken des gewählten Takes), sonst über Sprechpausen
  const wordsFile = path.join(BUILD, 'words', vid + '.json');
  let fal;
  const fst = stats(out);
  if (fs.existsSync(wordsFile) && best.take === 'A') {
    const spec = path.join(BUILD, 'units.json');
    fs.writeFileSync(spec, JSON.stringify(units.map(u => ({ text: u.text }))));
    fal = JSON.parse(sh('python3', [path.join(ROOT, 'tools/k5-words.py'), wordsFile, spec]));
    fal.method = 'Transkription (' + Math.round(fal.matched * 100) + ' % der Wörter zugeordnet)';
  } else { fal = align(out, units); fal.method = 'Sprechpausen'; }
  const u = fal.starts.map((s, i) => [+Math.min(s, fst.dur - 0.1).toFixed(2), +Math.min(fal.ends[i], fst.dur).toFixed(2)]);
  if (isCommon) { const m = {}; units.forEach((x, i) => { m[x.key] = u[i]; }); cur.common = { src: 'audio/k5/common.mp3', dur: +fst.dur.toFixed(2), u: m }; }
  else cur.files[vid] = { src: 'audio/k5/' + vid + '.mp3', dur: +fst.dur.toFixed(2), take: best.take, u: u };
  qa[vid] = { chosen: best.take, takes: res.map(r => ({ take: r.take, dur: +r.st.dur.toFixed(1), lufs: r.st.lufs, peak: r.st.peak, longSilences: r.st.longSilences, rate: r.j.rate, dev: r.j.dev, outliers: r.j.outliers, score: r.j.score })), final: { dur: +fst.dur.toFixed(1), lufs: fst.lufs, peak: fst.peak, dev: fal.dev, method: fal.method, kb: Math.round(fs.statSync(out).size / 1024) }, units: units.length };
  console.log(vid.padEnd(9), 'Take', best.take, '| Dauer', fst.dur.toFixed(1) + ' s', '| Tempo', best.j.rate, 'Z/s', '|', fal.method, '| Grenzen-Abw.', fal.dev, 's', '| Ausreißer', best.j.outliers, '| LUFS', fst.lufs, '| Spitze', fst.peak, 'dB |', Math.round(fs.statSync(out).size / 1024), 'KB', res.length > 1 ? '| anderer Take Score ' + res[1].j.score + ' vs ' + best.j.score : '');
}
fs.writeFileSync(qaPath, JSON.stringify(qa, null, 1));
const header = '/* RW GLN Coach – Tonspuren der Kapitel-5-Videos (automatisch erzeugt von tools/k5-audio.mjs, nicht von Hand ändern).\n * files[video] = { src, dur, take, u: [[start, ende] je Satz/Quizfrage/Lösung in der Reihenfolge von RW.K5.units] } */\n';
fs.writeFileSync(audioJs, header + '(function (RW) {\n  \'use strict\';\n  RW.K5Audio = ' + JSON.stringify(cur) + ';\n})(typeof window !== \'undefined\' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));\n');
console.log('→', path.relative(ROOT, audioJs), Object.keys(cur.files).length, 'Videos', cur.common ? '+ Standardsätze' : '');
