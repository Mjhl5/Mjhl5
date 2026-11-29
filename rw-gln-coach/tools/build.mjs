// Baut die App zu EINER Datei zusammen.
//  dist/RW-GLN-Coach.html  – vollständige Datei zum Doppelklicken (offline, Windows/Handy)
//  dist/artifact.html      – Inhalt für die Veröffentlichung als claude.ai-Artifact
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SCRIPTS = ['core/util.js', 'core/say.js', 'core/accounts.js', 'core/checker.js', 'core/generators.js', 'core/srs.js', 'core/store.js', 'core/lesson.js', 'core/planner.js', 'core/speech.js', 'core/course.js', 'core/k5.js', 'core/k5t.js', 'core/exam.js', 'core/tutor.js',
  'content/topics.js', 'content/tasks.js', 'content/cards.js', 'content/lessons.js', 'content/narration.js', 'content/k5.js', 'content/k5-52.js', 'content/k5-52b.js', 'content/k5-53.js', 'content/k5-53b.js', 'content/k5-54.js', 'content/k5audio.js', 'content/tafelaudio.js', 'ui/dom.js', 'ui/taskview.js', 'ui/session.js', 'ui/views-learn.js', 'ui/views-lesson.js', 'ui/views-video.js', 'ui/anim.js', 'ui/views-k5.js', 'ui/views-k5t.js', 'ui/views-train.js', 'ui/views-exam.js', 'ui/app.js'];
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Source+Sans+3:wght@400;600;700&display=swap">';
const css = fs.readFileSync(path.join(ROOT, 'src/css/app.css'), 'utf8');
const js = SCRIPTS.map(f => '/* ' + f + ' */\n' + fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8')).join('\n');
const safeJs = js.replace(/<\/script/gi, '<\\/script');
const body = '<div id="root"><p style="padding:24px;font-family:system-ui,sans-serif">RW GLN Coach wird geladen …</p></div>\n<script>\n' + safeJs + '\n</script>';
const full = '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>RW GLN Coach</title>\n' + FONTS + '\n<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body + '\n</body>\n</html>\n';
const art = '<title>RW GLN Coach</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + FONTS + '\n<style>\n' + css + '\n</style>\n' + body + '\n';
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dist/RW-GLN-Coach.html'), full);
fs.writeFileSync(path.join(ROOT, 'dist/artifact.html'), art);
// Tonspuren der Kapitel-5-Videos neben die Dateien legen (werden beim Artifact als Zusatzdateien veröffentlicht)
for (const sub of ['k5', 'tafel']) {
  const AUD = path.join(ROOT, 'audio', sub);
  if (fs.existsSync(AUD)) { fs.mkdirSync(path.join(ROOT, 'dist/audio', sub), { recursive: true }); for (const f of fs.readdirSync(AUD)) if (f.endsWith('.mp3')) fs.copyFileSync(path.join(AUD, f), path.join(ROOT, 'dist/audio', sub, f)); }
}
// Entwicklungsversion mit Einzeldateien
const idx = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8').replace('<!--FONTS-->', FONTS).replace('<!--SCRIPTS-->', SCRIPTS.map(f => '<script src="js/' + f + '"></script>').join('\n'));
fs.writeFileSync(path.join(ROOT, 'src/dev.html'), idx);
console.log('Gebaut:', (full.length / 1024).toFixed(0) + ' KB', '→ dist/RW-GLN-Coach.html, dist/artifact.html');
