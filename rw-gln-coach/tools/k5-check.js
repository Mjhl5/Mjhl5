// Prüft die Kapitel-5-Drehbücher: Cues bekannt, Quizfragen vollständig, Zeichenzahl (Kosten der Aufnahme).
const { load } = require('../tests/load.js');
const path = require('path'), vm = require('vm'), fs = require('fs');
const RW = load();
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../src/js/ui/anim.js'), 'utf8'));
const K = RW.K5, S = RW.Anim.Stage.prototype;
let total = 0, bad = 0;
for (const v of K.videos) {
  const chars = K.chars(v); total += chars;
  const probs = [];
  const chk = (c, where) => { if (!S['c_' + c.a]) probs.push(where + ': unbekannter Cue ' + c.a); };
  v.segs.forEach((sg, i) => { sg.cues.forEach(c => chk(c, i + ' start')); sg.lines.forEach((l, k) => { l.cues.forEach(c => chk(c, i + '.' + k)); if (l.s.length > 230) probs.push(i + '.' + k + ' Satz zu lang (' + l.s.length + ')'); if (/[#{}|]/.test(l.s)) probs.push(i + '.' + k + ' Markierung im Sprechtext: ' + l.s); });
    if (sg.k === 'quiz') { sg.mc.show.forEach(c => chk(c, i + ' show')); if (sg.mc.ans < 0 || sg.mc.ans >= sg.mc.opts.length) probs.push(i + ' Quiz-Antwort ungültig'); if (!sg.mc.twin) probs.push(i + ' Quiz ohne ähnliche Aufgabe'); } });
  const parts = K.PARTS.map(p => p[0]).filter(k => k !== 'exam' && !v.segs.some(s => s.k === k));
  if (parts.length) probs.push('fehlende Teile: ' + parts.join(', '));
  if (!v.segs.some(s => s.exam)) probs.push('keine Prüfungsfrage');
  if (v.cq.length < 3 || v.cq.length > 5) probs.push('Verständnisfragen: ' + v.cq.length);
  if (!v.practice && !(v.tasks || []).length) probs.push('keine Praxisaufgabe');
  (v.tasks || []).forEach(t => { if (!RW.Tasks.byId[t]) probs.push('Aufgabe fehlt: ' + t); });
  console.log(v.id.padEnd(9), v.nr.padEnd(9), String(chars).padStart(5), 'Zeichen', K.units(v).length, 'Einheiten', probs.length ? '✗ ' + probs.join(' | ') : '✓');
  if (probs.length) bad++;
}
console.log('Videos:', K.videos.length, '· Zeichen gesamt:', total, '· mit Problemen:', bad);
if (process.argv[2] === 'prompt') console.log('\n' + K.ttsPrompt(K.byId[process.argv[3]]));
process.exit(bad ? 1 : 0);
