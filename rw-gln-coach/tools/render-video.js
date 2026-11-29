#!/usr/bin/env node
// Nimmt ein Kapitel-5-Video aus dem echten App-Player als MP4 auf (Bild per Playwright, Ton = die erzeugte Tonspur, zeitgenau darunter).
//   node tools/render-video.js k5-522d 30 build/video/test.mp4
// Prüft dabei: Konsolenfehler, ob die Aufnahme wirklich abgespielt wird, Untertitel-Zeitpunkte gegen die Zeitmarken.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const vid = process.argv[2] || 'k5-522d', secs = +(process.argv[3] || 30), out = path.resolve(process.argv[4] || path.join(ROOT, 'build/video', vid + '-' + secs + 's.mp4'));
(async () => {
  const tmp = path.join(ROOT, 'build/video/tmp'); fs.mkdirSync(tmp, { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: tmp, size: { width: 1280, height: 720 } } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + path.join(ROOT, 'dist/RW-GLN-Coach.html') + '#k5/' + vid);
  await page.waitForSelector('#k5-big');
  await page.addStyleTag({ content: '#k5-sw{position:fixed!important;left:0;top:0;width:1280px!important;height:720px!important;z-index:99999;background:#000;margin:0!important}#k5-sw .ast{border-radius:0!important}.k5-cap{font-size:26px!important}' });
  await page.evaluate(() => {
    window.__au = []; window.__ev = []; const P = HTMLMediaElement.prototype, orig = P.play;
    P.play = function () { const el = this; if (!el.__rw) { el.__rw = 1; el.addEventListener('playing', function () { if (!el.muted) { window.__ev.push({ k: 'on', wall: Date.now(), t: el.currentTime, src: el.src }); window.__au.push({ wall: Date.now(), t: el.currentTime, src: el.src }); } }); el.addEventListener('pause', function () { window.__ev.push({ k: 'off', wall: Date.now(), t: el.currentTime, src: el.src }); }); } return orig.apply(this, arguments); };
    window.__caps = []; const cap = document.querySelector('#k5-cap');
    new MutationObserver(() => { const a = Array.from(document.querySelectorAll('audio')); window.__caps.push({ wall: Date.now(), text: cap.textContent }); }).observe(cap, { childList: true, characterData: true, subtree: true });
  });
  await page.waitForTimeout(600);
  const tClick = Date.now();
  await page.click('#k5-big');
  await page.waitForTimeout(secs * 1000 + 500);
  const info = await page.evaluate(() => { const P = RW.Views.k5Player(); return { au: window.__au, ev: window.__ev, caps: window.__caps, units: P.au && P.au.u.slice(0, 12), src: P.au && P.au.src, lipsync: !!document.querySelector('.ast.lipsync') || window.__lip }; });
  await ctx.close(); await browser.close();
  const webm = fs.readdirSync(tmp).filter(f => f.endsWith('.webm')).map(f => path.join(tmp, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  if (!info.au.length) { console.error('FEHLER: Die Tonspur wurde nicht abgespielt.'); process.exit(2); }
  const a0 = info.au[0];
  // Video beginnt bei t0 (Seite erstellt); Ton beginnt bei a0.wall an Position a0.t der Datei
  const vStart = Math.max(0, (tClick - t0) / 1000 - 0.3);
  // jede tatsächliche Wiedergabe (Datei, Position, Zeitpunkt) genau nachbilden
  const segs = [];
  info.ev.forEach((e, i) => { if (e.k !== 'on') return; const off = info.ev.slice(i + 1).find(x => x.src === e.src); const len = off ? Math.max(0.05, (off.wall - e.wall) / 1000) : 60; segs.push({ file: path.join(ROOT, decodeURIComponent(e.src.replace(/^.*?(audio\/k5\/)/, '$1'))), t: e.t, len: len, at: (e.wall - t0) / 1000 - vStart }); });
  const use = segs.filter(s => s.at < secs);
  const inputs = use.flatMap(s => ['-i', s.file]);
  const parts = use.map((s, i) => '[' + (1 + i) + ':a]atrim=start=' + s.t.toFixed(3) + ':duration=' + s.len.toFixed(3) + ',asetpts=PTS-STARTPTS,adelay=' + Math.max(0, Math.round(s.at * 1000)) + ':all=1[s' + i + ']');
  const n = parts.length;
  const fc = parts.join(';') + ';' + Array.from({ length: n }, (x, i) => '[s' + i + ']').join('') + 'amix=inputs=' + n + ':normalize=0:dropout_transition=0,apad[a]';
  if (process.env.DEBUG) console.log(JSON.stringify(segs), fc);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const wav = path.join(tmp, 'mix.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc.replace(/\[(\d+):a\]/g, (m, k) => '[' + (k - 1) + ':a]'), '-map', '[a]', '-t', String(secs), '-ar', '44100', '-ac', '1', wav]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', vStart.toFixed(3), '-i', webm, '-i', wav, '-map', '0:v', '-map', '1:a', '-t', String(secs),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', out]);
  // Untertitel-Wechsel gegen Zeitmarken (Synchronität)
  const caps = info.caps.filter((c, i, arr) => c.text && (!i || arr[i - 1].text !== c.text));
  // Untertitel-Wechsel gegen die tatsächliche Wiedergabeposition
  const posAt = w => { const on = info.ev.filter(e => e.k === 'on' && e.wall <= w).pop(); return on ? on.t + (w - on.wall) / 1000 : 0; };
  const drift = caps.slice(0, info.units.length).map((c, i) => +(posAt(c.wall) - info.units[i][0]).toFixed(2));
  console.log(JSON.stringify({ out: path.relative(ROOT, out), bytes: fs.statSync(out).size, audioStartedAfterClick: ((a0.wall - tClick) / 1000).toFixed(2) + ' s', captionDriftSeconds: drift, consoleErrors: errors, lipsync: info.lipsync, playbacks: segs.length }, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
