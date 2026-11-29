#!/usr/bin/env node
// Trägt das Ergebnis der Qualitätsprüfung (build/voice/qa-k5.json) in die Themenliste von docs/05_kapitel5_videos.md ein (Spalte „Ton“).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
global.localStorage = global.localStorage || { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const RW = require(path.join(ROOT, 'tests/load.js')).load(); const K = RW.K5;
const qa = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/voice/qa-k5.json'), 'utf8'));
const byId = Object.fromEntries(qa.map(r => [r.id, r]));
const doc = path.join(ROOT, 'docs/05_kapitel5_videos.md');
let s = fs.readFileSync(doc, 'utf8'), n = 0;
K.videos.forEach(v => {
  const r = byId[v.id]; if (!r) return;
  const mm = Math.floor(r.dur / 60), ss = Math.round(r.dur % 60);
  const pct = r.asr_words || r.asr_mean;
  const cell = '🎙 Herr Hansen · ' + mm + ':' + String(ss).padStart(2, '0') + (pct ? ' · Verständlichkeit ' + Math.round(pct * 100) + ' %' : '') + (r.status === 'ok' ? ' ✓' : '');
  const re = new RegExp('(\\| ✅ ' + v.nr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\|.*\\| )[^|]*( \\|)$', 'm');
  if (re.test(s)) { s = s.replace(re, '$1' + cell + '$2'); n++; }
});
fs.writeFileSync(doc, s);
console.log('Themenliste aktualisiert:', n, 'Zeilen');
