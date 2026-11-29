#!/usr/bin/env node
// ElevenLabs Text-to-Speech für den Kapitel-5-Videokurs.
//
// Der API-Schlüssel kommt AUSSCHLIESSLICH aus der Umgebungsvariablen ELEVENLABS_API_KEY – nie aus dem Quellcode,
// nie aus einer Datei im Repository. Optional: ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL (Standard: Stimme und Modell aus RW.K5.VOICE).
//
//   node tools/elevenlabs.mjs voices                    deutsche männliche Stimmen (eigene + Bibliothek) auflisten
//   node tools/elevenlabs.mjs test [--voice ID] [--speed 0.9] [--text "…"]   Stimme und Tempo testen → build/k5/tests/*.mp3 + Messwerte
//   node tools/elevenlabs.mjs estimate [video …]        benötigte Credits (Zeichen) berechnen – kostenlos
//   node tools/elevenlabs.mjs quota                     Kontostand (Schlüssel braucht die Berechtigung „User: Read“)
//   node tools/elevenlabs.mjs generate all|k5-522d …    Aufnahmen erzeugen: Audio + Zeichen-Zeitmarken → audio/k5/<video>.mp3, src/js/content/k5audio.js
//   node tools/elevenlabs.mjs common                    kurze Standardsätze („Richtig!“ …) → audio/k5/common.mp3
//   node tools/elevenlabs.mjs sample                    Stimmprobe für „Stimme und Tempo testen“ in der App → audio/k5/stimmprobe.mp3
// Optionen: --force (vorhandene Aufnahme neu erzeugen), --dry (nur anzeigen, nichts ausgeben), --speed x (voice_settings.speed, 0.7–1.2)
// Hinter einem HTTP-Proxy (z. B. Cloud-Container): NODE_USE_ENV_PROXY=1 setzen (Node ≥ 22.21).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.elevenlabs.io';
const { load } = require(path.join(ROOT, 'tests/load.js'));
global.localStorage = global.localStorage || { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const RW = load(); const K = RW.K5;

const args = process.argv.slice(2);
const cmd = args[0] || 'help';
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : def; };
const VOICE = opt('voice', process.env.ELEVENLABS_VOICE_ID || K.ELEVEN.id);
const MODEL = opt('model', process.env.ELEVENLABS_MODEL || K.ELEVEN.model);
const SPEED = opt('speed', null);
const FORCE = !!opt('force', false), DRY = !!opt('dry', false);
const OUT = path.join(ROOT, 'audio/k5'), BUILD = path.join(ROOT, 'build/k5');
const AUDIO_JS = path.join(ROOT, 'src/js/content/k5audio.js');

function key() {
  const k = process.env.ELEVENLABS_API_KEY;
  if (!k) { console.error('ELEVENLABS_API_KEY ist nicht gesetzt. Beispiel (PowerShell): $env:ELEVENLABS_API_KEY="…"; (bash): export ELEVENLABS_API_KEY=…'); process.exit(2); }
  return k;
}
async function api(p, init) {
  init = init || {};
  const r = await fetch(API + p, { method: init.method || 'GET', headers: Object.assign({ 'xi-api-key': key() }, init.body ? { 'Content-Type': 'application/json' } : {}), body: init.body ? JSON.stringify(init.body) : undefined });
  const txt = await r.text();
  let data = null; try { data = JSON.parse(txt); } catch (e) { data = txt; }
  if (!r.ok) {
    const d = data && data.detail ? data.detail : data;
    const e = new Error((d && d.message) || ('HTTP ' + r.status)); e.status = r.status; e.code = d && (d.code || d.status); throw e;
  }
  return data;
}
function explain(e) {
  if (e.code === 'paid_plan_required') return 'Diese Stimme (Bibliothek) ist über die API nur mit einem bezahlten ElevenLabs-Abo nutzbar.';
  if (e.code === 'quota_exceeded') return 'Das ElevenLabs-Kontingent reicht nicht: ' + e.message;
  if (e.code === 'missing_permissions' || /missing the permission/.test(e.message)) return 'Dem API-Schlüssel fehlt eine Berechtigung: ' + e.message;
  if (e.status === 401) return 'Der API-Schlüssel wurde abgelehnt: ' + e.message;
  return e.message;
}
function sh(cmd, a) { const r = spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); if (r.status !== 0) throw new Error(cmd + ' fehlgeschlagen: ' + (r.stderr || '').slice(-400)); return r.stdout; }
function measure(file) {
  const s = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true,silencedetect=noise=-40dB:d=2.2', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
  const I = +((s.match(/I:\s+(-?[\d.]+) LUFS/g) || ['I: 0 LUFS']).pop().match(/-?[\d.]+/)[0]);
  const P = +((s.match(/Peak:\s+(-?[\d.]+) dBFS/g) || ['Peak: 0 dBFS']).pop().match(/-?[\d.]+/)[0]);
  const longSil = (s.match(/silence_duration: ([\d.]+)/g) || []).length;
  const dur = +sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).trim();
  return { dur: dur, lufs: I, peak: P, longSilences: longSil };
}
/** Lautheit −16 LUFS, Spitze −1,5 dB, Mono 64 kbit/s (Zeitachse bleibt gleich) */
function master(src, dst) { sh('ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', src, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', dst]); }
function readAudioJs() { const g = {}; new Function('window', fs.readFileSync(AUDIO_JS, 'utf8'))(g); return g.RW.K5Audio; }
function writeAudioJs(cur) {
  cur.voice = K.ELEVEN.name + ' (ElevenLabs, ' + MODEL + ')';
  const header = '/* RW GLN Coach – Tonspuren der Kapitel-5-Videos (automatisch erzeugt von tools/elevenlabs.mjs bzw. tools/k5-audio.mjs, nicht von Hand ändern).\n * Stimme: ElevenLabs. files[video] = { src, dur, take, method, u: [[start, ende] je Satz/Quizfrage/Lösung in der Reihenfolge von RW.K5.units] } */\n';
  fs.writeFileSync(AUDIO_JS, header + '(function (RW) {\n  \'use strict\';\n  RW.K5Audio = ' + JSON.stringify(cur) + ';\n})(typeof window !== \'undefined\' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));\n');
}
/** Text sprechen lassen – mit Zeichen-Zeitmarken */
async function speak(text, voice) {
  const body = { text: text, model_id: MODEL, language_code: 'de', voice_settings: { stability: 0.5, similarity_boost: 0.8 } };
  if (SPEED) body.voice_settings.speed = +SPEED;
  return api('/v1/text-to-speech/' + (voice || VOICE) + '/with-timestamps?output_format=mp3_44100_128', { method: 'POST', body: body });
}
async function record(id, units, file) {
  const parts = K.ttsParts(units);
  if (DRY) { console.log(id.padEnd(9), parts.text.length, 'Zeichen (nur angezeigt)'); return null; }
  fs.mkdirSync(path.join(BUILD, 'api'), { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  const res = await speak(parts.text);
  const raw = path.join(BUILD, 'api', id + '.mp3');
  fs.writeFileSync(raw, Buffer.from(res.audio_base64, 'base64'));
  fs.writeFileSync(path.join(BUILD, 'api', id + '.alignment.json'), JSON.stringify(res.alignment));
  const out = path.join(OUT, file);
  master(raw, out);
  const m = measure(out);
  const u = K.timesFromAlignment(parts, res.alignment, m.dur);
  const rate = parts.text.length / Math.max(1, m.dur);
  const warn = [];
  if (rate < 10 || rate > 17.5) warn.push('ungewöhnliches Tempo ' + rate.toFixed(1) + ' Z/s');
  if (m.longSilences) warn.push(m.longSilences + ' sehr lange Pause(n)');
  if (m.peak > -0.5) warn.push('Spitze ' + m.peak + ' dB');
  console.log(id.padEnd(9), (m.dur.toFixed(1) + ' s').padStart(8), '·', rate.toFixed(1), 'Z/s ·', m.lufs, 'LUFS ·', m.peak, 'dB ·', Math.round(fs.statSync(out).size / 1024), 'KB ·', ((Date.now() - t0) / 1000).toFixed(0), 's', warn.length ? '⚠ ' + warn.join(', ') : '✓');
  return { dur: +m.dur.toFixed(2), u: u, qa: { rate: +rate.toFixed(2), lufs: m.lufs, peak: m.peak, warn: warn } };
}

async function main() {
  if (cmd === 'estimate') {
    const ids = args.slice(1).filter(a => !a.startsWith('--'));
    const vids = ids.length ? ids.map(i => K.byId[i]).filter(Boolean) : K.videos;
    const cur = readAudioJs();
    let all = 0, missing = 0;
    vids.forEach(v => { const c = K.chars(v); all += c; if (!K.audioReady(v.id) && !(cur.files[v.id] && cur.files[v.id].u.length === K.units(v).length)) missing += c; });
    console.log('Videos:', vids.length, '· Zeichen gesamt:', all, '· davon noch ohne Aufnahme:', missing);
    console.log('Credits (1 Zeichen = 1 Credit bei ' + MODEL + '): alles ' + all + ' · nur fehlende ' + missing + ' · Standardsätze ' + K.commonPrompt().length + ' · Stimmprobe ' + K.SAMPLE.length);
    return;
  }
  if (cmd === 'quota') {
    try { const s = await api('/v1/user/subscription'); console.log('Abo:', s.tier, '· verbraucht', s.character_count, 'von', s.character_limit, '· frei', s.character_limit - s.character_count, '· Reset', new Date(s.next_character_count_reset_unix * 1000).toLocaleDateString('de-DE')); }
    catch (e) { console.log(explain(e)); console.log('Tipp: In ElevenLabs → API-Schlüssel die Berechtigung „User: Read“ aktivieren, dann zeigt dieser Befehl den Kontostand.'); }
    return;
  }
  if (cmd === 'voices') {
    const own = await api('/v1/voices?page_size=100');
    console.log('Eigene Stimmen (männlich):');
    own.voices.filter(v => (v.labels || {}).gender === 'male').forEach(v => { const l = v.labels || {}; console.log(' ', v.voice_id, '|', v.name, '|', v.category, '|', l.accent || '', l.language || '', v.category === 'premade' ? '' : '(Bibliothek: API braucht bezahltes Abo)'); });
    const lib = await api('/v1/shared-voices?language=de&gender=male&page_size=25&sort=trending');
    console.log('Bibliothek, Deutsch, männlich:');
    lib.voices.forEach(v => console.log(' ', v.voice_id, '|', v.name, '|', v.accent || '', v.age || '', '|', (v.descriptive || '') , '|', v.use_case || ''));
    return;
  }
  if (cmd === 'test') {
    const text = opt('text', K.SAMPLE);
    fs.mkdirSync(path.join(BUILD, 'tests'), { recursive: true });
    const file = path.join(BUILD, 'tests', VOICE + '-' + MODEL + (SPEED ? '-' + SPEED : '') + '.mp3');
    if (DRY) { console.log('Stimmtest', VOICE, MODEL, SPEED || '', text.length, 'Zeichen'); return; }
    const res = await speak(text);
    fs.writeFileSync(file, Buffer.from(res.audio_base64, 'base64'));
    const m = measure(file);
    let pitch = '';
    try { pitch = sh('python3', [path.join(ROOT, 'tools/k5-voice.py'), file]).trim(); } catch (e) { /* Tonhöhe optional */ }
    console.log('Stimmtest gespeichert:', path.relative(ROOT, file), '·', m.dur.toFixed(1), 's ·', (text.length / m.dur).toFixed(1), 'Zeichen/s ·', m.lufs, 'LUFS', pitch ? '· ' + pitch : '');
    return;
  }
  if (cmd === 'sample') {
    const r = await record('stimmprobe', [{ key: 's', text: K.SAMPLE, first: true }], 'stimmprobe.mp3');
    if (r) { const cur = readAudioJs(); cur.sample = { src: 'audio/k5/stimmprobe.mp3', dur: r.dur }; writeAudioJs(cur); }
    return;
  }
  if (cmd === 'common') {
    const r = await record('common', K.commonUnits(), 'common.mp3');
    if (r) { const cur = readAudioJs(); const m = {}; K.COMMON.forEach((c, i) => { m[c[0]] = r.u[i]; }); cur.common = { src: 'audio/k5/common.mp3', dur: r.dur, method: 'ElevenLabs-Zeitmarken', u: m }; writeAudioJs(cur); }
    return;
  }
  if (cmd === 'generate') {
    const ids = args.slice(1).filter(a => !a.startsWith('--') && a !== 'all');
    const vids = ids.length ? ids.map(i => { if (!K.byId[i]) throw new Error('Unbekanntes Video: ' + i); return K.byId[i]; }) : K.videos;
    const cur = readAudioJs();
    const todo = vids.filter(v => FORCE || !(cur.files[v.id] && cur.files[v.id].u.length === K.units(v).length));
    const need = todo.reduce((n, v) => n + K.chars(v), 0);
    console.log(todo.length + ' Video(s) aufnehmen · ' + need + ' Zeichen (Credits) · Stimme ' + VOICE + ' · Modell ' + MODEL + (DRY ? ' · nur anzeigen' : ''));
    for (const v of todo) {
      try {
        const r = await record(v.id, K.units(v), v.id + '.mp3');
        if (r) { cur.files[v.id] = { src: 'audio/k5/' + v.id + '.mp3', dur: r.dur, take: 'API', method: 'ElevenLabs-Zeitmarken', voice: VOICE, model: MODEL, u: r.u }; writeAudioJs(cur); }
      } catch (e) {
        console.error(v.id + ': ' + explain(e));
        if (e.code === 'quota_exceeded' || e.code === 'paid_plan_required' || e.status === 401) { console.error('Abgebrochen – bereits erzeugte Aufnahmen sind gespeichert. Erneut starten setzt fort.'); process.exitCode = 3; return; }
      }
    }
    console.log('Fertig. Danach: node tools/build.mjs');
    return;
  }
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n'));
}
main().catch(e => { console.error(explain(e)); process.exit(1); });
