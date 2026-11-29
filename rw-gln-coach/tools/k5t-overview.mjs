#!/usr/bin/env node
// Erzeugt docs/06_klausurtrainer_kapitel5.md aus den gespeicherten Materialien (Themen, Regeln, Formeln, Originalaufgaben, Generatoren).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
global.localStorage = { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const RW = require(path.join(ROOT, 'tests/load.js')).load(); const T = RW.K5T, strip = RW.Course.strip;
const L = [];
L.push('# Klausurtrainer Kapitel 5 – Übersicht der Themen aus deinen Materialien', '');
L.push('Erzeugt aus den gespeicherten Inhalten der App (Skript LG 5, Aufgabenblätter, Lehrer-Lösungen, FOS-Prüfungen 2014/2015, Abschlussprüfungen FOS Saarland 2023–2025, Schulbuch-Nummern aus „Industrielles Rechnungswesen – IKR“, siehe `01_materialanalyse.md`). Nichts davon ist erfunden; Reihenfolge = Häufigkeit in den Prüfungen.', '');
L.push('| Rang | Kapitel | Thema | Relevanz | Prüfungen | Originalaufgaben (davon Prüfung) |', '|---|---|---|---|---|---|');
T.topics().forEach((t, i) => { const s = T.sources(t.id); L.push('| ' + (i + 1) + ' | ' + t.ch + ' | ' + t.title + ' | ' + T.prio(t.id) + ' | ' + (s.years.join(', ') || '–') + ' | ' + s.tasks + ' (' + s.exam + ') |'); });
L.push('');
T.topics().forEach(t => {
  const N = RW.Narration[t.id] || {}, les = RW.Lessons[t.id] || {};
  L.push('## ' + t.ch + ' ' + t.title, '');
  L.push('**Regel:** ' + strip(t.rule), '');
  if (N.formulas && N.formulas.length) L.push('**Formeln:** ' + N.formulas.map(f => f[0]).join(' · '), '');
  const books = [];
  RW.Gen.forTopic(t.id).forEach(g => { try { RW.Gen.make(g, 1, 11).parts.filter(p => p.type === 'booking' && p.sol[0] && p.sol[0].length).forEach(p => { const sol = p.sol[0]; const fmt = s => sol.filter(l => l[0] === s).map(l => l[1] + ' ' + RW.Accounts.name(l[1])).join(' + '); books.push('*' + RW.Gen.REG[g].title + ':* ' + fmt('S') + ' **an** ' + fmt('H')); }); } catch (e) { /* */ } });
  if (books.length) L.push('**Typische Buchungssätze (Beispiel):**', ...[...new Set(books)].map(b => '- ' + b), '');
  L.push('**Aufgabentypen im Trainer:** ' + RW.Gen.forTopic(t.id).map(g => RW.Gen.REG[g].title).join(' · '), '');
  const ex = RW.Tasks.list.filter(x => x.topic === t.id);
  if (ex.length) L.push('**Originalaufgaben:** ' + ex.map(x => x.title + ' (' + String(x.source).replace(/\s+/g, ' ').slice(0, 60) + ')').join('; '), '');
  if (les.mistakes && les.mistakes.length) L.push('**Typische Fehler:** ' + les.mistakes.join(' · '), '');
});
L.push('## Lernplan im Trainer', '');
T.planDays().forEach(d => { L.push('**' + d.day + '** (' + d.blocks.reduce((n, b) => n + b.min, 0) + ' min): ' + d.blocks.map(b => b.title + ' (' + b.min + ' min)').join(' → '), ''); if (d.optional && d.optional.length) L.push('Falls Zeit bleibt: ' + d.optional.map(id => RW.Topics.byId[id].ch + ' ' + RW.Topics.byId[id].title).join(' · '), ''); });
L.push('## Was in den Materialien fehlt', '', 'Zu den Schulbuch-Nummern (308, 309, 312, 313, 318, 320, 337–339, 344, 345, 349–352, 359, 360, 362, 372, 378, 398–400) lagen nur Lösungstabellen vor, keine Aufgabentexte. Diese Aufgaben sind deshalb nur dort im Trainer, wo der Text aus Lehrer-Material vorlag; alle anderen Übungen sind vergleichbare Aufgaben nach denselben Regeln.', '');
fs.writeFileSync(path.join(ROOT, 'docs/06_klausurtrainer_kapitel5.md'), L.join('\n'));
console.log('docs/06_klausurtrainer_kapitel5.md:', L.length, 'Zeilen');
