// Lädt die App-Module (klassische Skripte) in Node für Tests.
const fs = require('fs'), path = require('path'), vm = require('vm');
globalThis.window = globalThis;
const ROOT = path.join(__dirname, '..', 'src', 'js');
const FILES = ['core/util.js', 'core/say.js', 'core/accounts.js', 'core/checker.js', 'core/generators.js', 'core/srs.js', 'core/store.js', 'core/lesson.js', 'core/planner.js', 'core/speech.js', 'core/course.js', 'core/k5.js', 'core/k5t.js', 'core/exam.js', 'core/tutor.js', 'content/topics.js', 'content/tasks.js', 'content/cards.js', 'content/lessons.js', 'content/narration.js', 'content/k5.js', 'content/k5-52.js', 'content/k5-52b.js', 'content/k5-53.js', 'content/k5-53b.js', 'content/k5-54.js', 'content/k5audio.js', 'content/tafelaudio.js'];
function load(extra) {
  for (const f of FILES.concat(extra || [])) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
  }
  return globalThis.RW;
}
module.exports = { load, FILES };
