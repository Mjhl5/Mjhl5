#!/usr/bin/env node
// Erzeugt Unterlagen für ein Gespräch mit ChatGPT über Kapitel 5 (Jahresabschluss) – alles wörtlich aus den gespeicherten
// Inhalten der App (Themen, Tafel-Lektionen, Kontenliste LG 5, Original- und Prüfungsaufgaben mit Lösungen). Nichts wird
// umformuliert oder ergänzt; HTML wird nur in lesbaren Text/Markdown umgesetzt.
//   docs/chatgpt/Kapitel5_ChatGPT_komplett.md     – zum Hochladen bei ChatGPT (alles, inkl. ganzer Aufgabentexte)
//   docs/chatgpt/Kapitel5_ChatGPT_Kurzfassung.md  – zum Einfügen in eine Nachricht (Regeln, Formeln, Konten, Fehler)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
global.localStorage = { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const RW = require(path.join(ROOT, 'tests/load.js')).load();
const T = RW.K5T, A = RW.Accounts, U = RW.U;
const OUT = path.join(ROOT, 'docs', 'chatgpt');

/* ---------- HTML → Markdown (nur die Elemente, die in den Inhalten vorkommen) ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', euro: '€', shy: '' };
const decode = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));
const VOID = new Set(['br', 'img', 'hr', 'input', 'wbr']);
function parse(html) {
  const root = { tag: '#root', cls: [], kids: [] }, stack = [root];
  // „<“ ohne Tag dahinter (z. B. „Rückstellung < Zahlung“) bleibt als Text erhalten
  const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+|<)/g; let m;
  while ((m = re.exec(String(html || '')))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[3] !== undefined) { const kids = stack[stack.length - 1].kids, last = kids[kids.length - 1], t = decode(m[3]); if (last && last.text !== undefined) last.text += t; else kids.push({ text: t }); continue; }
    const tag = m[1].toLowerCase();
    if (m[0][1] === '/') { for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } continue; }
    const c = /class\s*=\s*"([^"]*)"/.exec(m[2]);
    const node = { tag, cls: c ? c[1].split(/\s+/) : [], kids: [] };
    stack[stack.length - 1].kids.push(node);
    if (!VOID.has(tag) && !/\/\s*$/.test(m[2])) stack.push(node);
  }
  return root;
}
const INLINE = new Set(['b', 'strong', 'i', 'em', 'span', 'small', 'br', 'a', 'sub', 'sup', 'u', 'code', 'mark']);
const has = (n, c) => n.cls && n.cls.includes(c);
function inl(n, br = ' / ') {
  if (n.text !== undefined) return n.text;
  if (n.tag === 'svg' || n.tag === 'script' || n.tag === 'style') return '';
  if (n.tag === 'br') return br;
  const s = n.kids.map(k => inl(k, br)).join('');
  if (n.tag === 'b' || n.tag === 'strong') return s.trim() ? '**' + s.trim() + '**' : '';
  if (n.tag === 'small') return s.trim() ? ' (' + s.trim() + ')' : '';
  if (n.tag === 'sub' || n.tag === 'sup') return s;
  if (n.tag === 'div' || n.tag === 'p' || n.tag === 'li') return ' ' + s + ' ';
  return s;
}
const clean = s => s.replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\*\*\s*\*\*/g, '').trim();
const cell = n => clean(inl(n)).replace(/\|/g, '\\|') || ' ';
function table(n) {
  const rows = [];
  (function walk(x) { x.kids && x.kids.forEach(k => { if (k.tag === 'tr') rows.push(k); else if (k.tag && k.tag !== 'table') walk(k); }); })(n);
  if (!rows.length) return [];
  const cells = rows.map(r => r.kids.filter(k => k.tag === 'td' || k.tag === 'th'));
  const w = Math.max(...cells.map(c => c.length));
  const line = c => '| ' + Array.from({ length: w }, (_, i) => c[i] ? cell(c[i]) : ' ').join(' | ') + ' |';
  const head = cells[0].some(c => c.tag === 'th') ? 1 : 0;
  const out = [];
  if (head) { out.push(line(cells[0])); } else { out.push('| ' + Array(w).fill(' ').join(' | ') + ' |'); }
  out.push('|' + Array(w).fill('---').join('|') + '|');
  cells.slice(head).forEach(c => out.push(line(c)));
  return [out.join('\n')];
}
function blocks(n) {
  const out = []; let buf = '';
  const flush = () => { const t = clean(buf); if (t) out.push(t); buf = ''; };
  for (const k of n.kids || []) {
    if (k.text !== undefined) { buf += k.text; continue; }
    if (k.tag === 'svg' || k.tag === 'script' || k.tag === 'style') continue;
    if (k.tag === 'br') { buf += '\n'; continue; }
    if (INLINE.has(k.tag)) { buf += inl(k, '\n'); continue; }
    flush();
    if (k.tag === 'table') out.push(...table(k));
    else if (k.tag === 'ol' || k.tag === 'ul') { const li = k.kids.filter(x => x.tag === 'li'); out.push(li.map((x, i) => (k.tag === 'ol' ? (i + 1) + '. ' : '- ') + clean(inl(x))).join('\n')); }
    else if (has(k, 'flowx')) out.push(k.kids.filter(x => x.tag).map(x => has(x, 'arr') ? clean(inl(x)) : '[' + clean(inl(x, ' – ')) + ']').join(' '));
    else if (has(k, 'mbar')) out.push('Zeitstrahl: ' + k.kids.filter(x => x.tag).map(x => clean(inl(x)) + (has(x, 'old') ? ' (altes Jahr)' : has(x, 'new') ? ' (neues Jahr)' : '')).join(' · '));
    else if (has(k, 'mleg')) { const extra = clean(k.kids.filter(x => !(has(x, 'old') || has(x, 'new'))).map(x => inl(x)).join('')).replace(/^[·\s]+/, ''); if (extra) out.push(extra); }
    else if (has(k, 'tk-row')) k.kids.filter(x => has(x, 'tk')).forEach(tk => out.push(...tkonto(tk)));
    else if (has(k, 'tk')) out.push(...tkonto(k));
    else out.push(...blocks(k));
  }
  flush();
  return out;
}
function tkonto(tk) {
  const title = tk.kids.find(x => has(x, 'tk-t')), g = tk.kids.find(x => has(x, 'tk-g'));
  const items = g ? g.kids.filter(x => x.tag && !has(x, 'tk-h')) : [];
  const rows = ['T-Konto **' + (title ? clean(inl(title)) : '') + '**', '| Soll | Haben |', '|---|---|'];
  for (let i = 0; i < items.length; i += 2) rows.push('| ' + cell(items[i]) + ' | ' + (items[i + 1] ? cell(items[i + 1]) : ' ') + ' |');
  return [rows.join('\n')];
}
const md = html => blocks(parse(html)).join('\n\n');
const mdInline = html => clean(inl(parse(html)));

/* ---------- Kontenliste LG 5 (aus tools/kontenliste_pdf.py – dieselbe Liste wie docs/Kontenliste-LG5.pdf) ---------- */
function kontenliste() {
  const py = fs.readFileSync(path.join(ROOT, 'tools', 'kontenliste_pdf.py'), 'utf8');
  const start = py.indexOf('CLASSES = ['); const body = py.slice(start);
  const out = []; const re = /\('(Klasse [^']+)', \[|\((U|E), '(\d+)', '((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\)/g; let m, cur = null;
  while ((m = re.exec(body))) {
    if (m[1]) { cur = { title: m[1], rows: [] }; out.push(cur); }
    else if (cur) cur.rows.push({ mark: m[2], nr: m[3], name: m[4].replace(/\\'/g, "'"), use: m[5].replace(/\\'/g, "'") });
  }
  return out;
}
const KL = kontenliste();
/** Konten, die in Lösungen vorkommen, aber nicht in der Kontenliste LG 5 stehen (Personenkonten 44001 → 4400 zählen zur Liste) */
function extraAccounts() {
  const inList = new Set(KL.flatMap(c => c.rows.map(r => r.nr))), found = {};
  const add = (nr, where) => { const k = String(nr).length === 5 ? String(nr).slice(0, 4) : String(nr); if (!inList.has(k)) (found[k] = found[k] || new Set()).add(where); };
  const scan = (parts, where) => parts.forEach(p => { if (p.type === 'booking') p.sol.forEach(a => a.forEach(l => add(l[1], where))); });
  RW.Tasks.list.filter(t => T.TOPIC_IDS.includes(t.topic)).forEach(t => scan(t.parts, t.title));
  T.TOPIC_IDS.forEach(id => (RW.Lessons[id].steps || []).forEach(s => { if (s.ask) scan(s.ask.parts, 'Tafelbild ' + RW.Topics.byId[id].ch); }));
  return Object.keys(found).sort().map(nr => ({ nr, name: A.name(nr), where: [...found[nr]].join('; ') }));
}
const EXTRA = extraAccounts();
const KTYPE = { A: 'Aktivkonto', P: 'Passivkonto', PR: 'Privatkonto', AW: 'Aufwandskonto', E: 'Ertragskonto', AB: 'Abschlusskonto' };
function kontenMd() {
  const L = ['★ = kommt in meinen Unterlagen vor · ○ = laut IKR-Blatt passend zum Thema ergänzt', ''];
  KL.forEach(c => {
    L.push('**' + c.title + '**', '', '| | Nr. | Konto | Art | Wo vorgekommen / typische Buchung |', '|---|---|---|---|---|');
    c.rows.forEach(r => { const a = A.get(r.nr) || {}; L.push('| ' + (r.mark === 'U' ? '★' : '○') + ' | ' + r.nr + ' | ' + r.name + ' | ' + (KTYPE[a.type] || '') + ' | ' + (r.use || '') + ' |'); });
    L.push('');
  });
  if (EXTRA.length) {
    L.push('**Weitere Konten, die in den Prüfungsaufgaben vorkommen (nicht in der Kontenliste LG 5):**', '', '| Nr. | Konto | Art | kommt vor in |', '|---|---|---|---|');
    EXTRA.forEach(x => L.push('| ' + x.nr + ' | ' + x.name + ' | ' + (KTYPE[(A.get(x.nr) || {}).type] || '') + ' | ' + x.where + ' |'));
    L.push('');
  }
  L.push('Personenkonten: Kreditor-Nummern wie 44001, 44003 gehören zu 4400 Verbindlichkeiten a. LL, Debitor-Nummern wie 24001 zu 2400 Forderungen a. LL.');
  return L.join('\n');
}

/* ---------- Aufgaben ---------- */
const eur = (x, d) => U.num(x, d === undefined ? 2 : d);
const accName = nr => { const n = A.name(nr); return n && n !== nr ? nr + ' ' + n : nr; };
function bookingLine(alt) {
  if (!alt || !alt.length) return 'keine Buchung nötig';
  const side = s => alt.filter(l => l[0] === s).map(l => accName(l[1]) + ' ' + eur(l[2]) + ' €').join(' / ');
  return side('S') + ' **an** ' + side('H');
}
const LETTER = 'ABCDEFGH';
function partTask(p, i) {
  const pts = p.points ? ' (' + String(p.points).replace('.', ',') + ' P.)' : '';
  const lab = mdInline(p.label || '');
  if (p.type === 'booking') return '- ' + lab + ' → Buchungssatz bilden' + pts;
  if (p.type === 'number') return '- ' + lab + ' → berechnen' + (p.unit ? ' (in ' + p.unit + ')' : '') + pts;
  if (p.type === 'text') return '- ' + lab + ' → in eigenen Worten beantworten' + pts;
  if (p.type === 'choice') return '- ' + lab + pts + '\n' + p.options.map((o, k) => '  ' + LETTER[k] + ') ' + mdInline(o)).join('\n') + '\n  *(Antwortmöglichkeiten so in meiner Lern-App)*';
  if (p.type === 'grid') return '- ' + lab + ' → Tabelle ausfüllen' + pts + '\n\n' + gridMd(p, false);
  return '- ' + lab;
}
function gridMd(p, sol) {
  const L = ['| | ' + p.cols.join(' | ') + ' |', '|---|' + p.cols.map(() => '---').join('|') + '|'];
  p.rows.forEach(r => L.push('| ' + mdInline(r.label || '') + ' | ' + r.cells.map(c => {
    if (c.given !== undefined && c.given !== '') return typeof c.given === 'number' ? eur(c.given, c.dec) : mdInline(String(c.given));
    if (c.answer !== undefined) return sol ? '**' + (typeof c.answer === 'number' ? eur(c.answer, c.dec) : c.answer) + '**' : '…';
    return ' ';
  }).join(' | ') + ' |'));
  return L.join('\n');
}
function partSolution(p) {
  const lab = mdInline(p.label || '');
  let s;
  if (p.type === 'booking') s = p.sol.map(bookingLine).join('\n  *oder (wird auch akzeptiert):* ') + (p.net ? '\n  *(auch die verrechnete Form wird akzeptiert)*' : '');
  else if (p.type === 'number') s = eur(p.answer, p.dec) + (p.unit ? ' ' + p.unit : '') + (p.abs ? ' (Betrag)' : '');
  else if (p.type === 'text') s = mdInline(p.model || '');
  else if (p.type === 'choice') {
    s = LETTER[p.answer] + ') ' + mdInline(p.options[p.answer]) + (p.why ? ' – ' + mdInline(p.why) : '');
    if (p.wrongWhy) Object.keys(p.wrongWhy).forEach(k => { s += '\n  Warum nicht ' + LETTER[+k] + ': ' + mdInline(p.wrongWhy[k]); });
  } else if (p.type === 'grid') s = '\n\n' + gridMd(p, true);
  else s = '';
  return '- ' + lab + ': ' + s + (p.explain ? '\n  ' + mdInline(p.explain) : '');
}
const topicName = id => { const t = RW.Topics.byId[id]; return t ? t.ch + ' ' + t.title : id; };
function sourceNote(src) {
  const n = [];
  if (/rekonstruiert/i.test(src)) n.push('⚠️ Aufgabentext rekonstruiert – nicht der wörtliche Originaltext (siehe Quelle).');
  if (/keine amtliche Lösung/i.test(src)) n.push('⚠️ Lösung selbst erstellt und nachgerechnet – keine amtliche Lösung. Bitte nachrechnen und Abweichungen zeigen.');
  if (/Werte aus deinem Lösungsblatt/i.test(src)) n.push('Hinweis: Aufgabentext aus dem Schulbuch lag nicht vor; Werte stammen aus meinem Lösungsblatt.');
  return n;
}
function taskMd(t, lvl) {
  const h = '#'.repeat(lvl);
  const L = [h + ' ' + t.title, '', '*Quelle:* ' + t.source + '  ', '*Thema:* ' + topicName(t.topic)];
  const notes = sourceNote(t.source);
  if (notes.length) L.push('', notes.join('  \n'));
  L.push('', '**Aufgabentext:**', '', md(t.text), '', '**Teilaufgaben:**', '', t.parts.map(partTask).join('\n'), '');
  L.push('**Lösung** *(erst zeigen, nachdem ich geantwortet habe)*:', '', t.parts.map(partSolution).join('\n'));
  if (t.explain) L.push('', '*Erklärung / Lösungsweg:* ' + md(t.explain).replace(/\n\n/g, ' '));
  if (t.hints && t.hints.length) L.push('', '*Tipps (nur auf Nachfrage):* ' + t.hints.map(mdInline).join(' · '));
  L.push('');
  return L.join('\n');
}

/* ---------- Bausteine ---------- */
const DAY = 'Dienstag, 1.12.2026';
const ANWEISUNG = `Du bist mein geduldiger Nachhilfelehrer für Rechnungswesen (Fachoberschule, Industriebetrieb, Industriekontenrahmen IKR). Am ${DAY} schreibe ich meine Klausur über **Kapitel 5 „Jahresabschluss“ (Lerngebiet 5)**. Unten (bzw. in der Datei) steht alles aus meinem Unterricht: die Themen nach Wichtigkeit für die Prüfung, meine Kontenliste, die Tafel-Lektionen, Regeln, Formeln, typische Fehler, Original-Prüfungsaufgaben (FOS 2014, 2015, 2023, 2024, 2025) und Übungsaufgaben – mit Lösungen.

**So arbeitest du mit mir:**
1. Erkläre in **einfachem Deutsch**: kurze Sätze, ein Schritt nach dem anderen, kleine Zahlen, Beispiele aus dem Alltag. Sag immer, **warum** etwas so gebucht oder bewertet wird.
2. Halte dich an **meine Unterlagen**. Benutze nur die Kontonummern und Kontennamen aus meiner Kontenliste. Erfinde keine Prüfungsthemen, keine Buchinhalte und keine anderen Kontonummern.
3. Tafelbilder und Aufgabentexte dürfen **nicht verändert** werden. Wenn sich Angaben widersprechen oder deine Rechnung von der angegebenen Lösung abweicht: Zeig mir den Widerspruch, rechne beide Wege vor und **entscheide nicht einfach selbst**. Rangfolge der Quellen: Aufgabenstellung > Tafelbild > Skript > Notizen > Lösungen.
4. Steht bei einer Aufgabe „Text rekonstruiert“ oder „Lösung selbst erstellt – keine amtliche Lösung“, sag mir das und rechne zur Sicherheit nach.
5. Wenn wir eine Aufgabe üben:
   a) Zeig mir die Aufgabe im Originaltext.
   b) Lass mich zuerst antworten – **verrate die Lösung nicht vorher**.
   c) Prüf meine Antwort.
   d) Erklär mir genau, was falsch war und warum.
   e) Zeig den ganzen Lösungsweg.
   f) Gib mir danach eine **ähnliche Aufgabe mit anderen Zahlen**.
6. Buchungssätze erklärst du immer in diesen Schritten:
   Was ist passiert? → Welche Konten? → Aktiv-, Passiv-, Aufwands- oder Ertragskonto? → Nimmt es zu oder ab? → Soll → Haben → Warum? → Buchungssatz.
   Den Buchungssatz zeigst du als Tabelle: | Soll-Konto | Betrag | Haben-Konto | Betrag |
7. Wenn ich **„Prüfung“** schreibe: Gib mir gemischte Aufgaben auf Prüfungsniveau, ohne Hilfen, mit Punkten wie in den Originalen. Erst am Ende: Auswertung, Punkte, meine häufigsten Fehler und welche Themen ich noch lernen muss.
8. Wenn ich **„einfacher“** schreibe: Erklär es noch einmal mit einem Alltagsbeispiel und kleineren Zahlen.
9. Antworte kurz. Lieber mehrere kleine Schritte mit einer Rückfrage als ein langer Text.

**Zum Start:** Lies alles. Antworte dann nur mit einer kurzen Liste der Themen (wichtigste zuerst) und frag mich, womit ich anfangen will.`;

function rankingMd() {
  const L = ['| Rang | Kapitel | Thema | Wichtigkeit | kam in der Prüfung | Originalaufgaben (davon Prüfung) |', '|---|---|---|---|---|---|'];
  T.topics().forEach((t, i) => { const s = T.sources(t.id); L.push('| ' + (i + 1) + ' | ' + t.ch + ' | ' + t.title + ' | ' + T.prio(t.id) + ' | ' + (s.years.join(', ') || '–') + ' | ' + s.tasks + ' (' + s.exam + ') |'); });
  L.push('', 'Reihenfolge = wie oft das Thema in den Prüfungen 2014, 2015, 2023, 2024 und 2025 und in den Lehrer-Lösungen vorkam.');
  return L.join('\n');
}
function typicalBookings(id) {
  const books = [];
  RW.Gen.forTopic(id).forEach(g => { try { RW.Gen.make(g, 1, 11).parts.filter(p => p.type === 'booking' && p.sol[0] && p.sol[0].length).forEach(p => { const sol = p.sol[0]; const f = s => sol.filter(l => l[0] === s).map(l => accName(l[1])).join(' + '); books.push(RW.Gen.REG[g].title + ': ' + f('S') + ' **an** ' + f('H')); }); } catch (e) { /* Generator ohne Buchung */ } });
  return [...new Set(books)];
}
function topicCore(t, L) {
  const N = RW.Narration[t.id] || {}, les = RW.Lessons[t.id] || {};
  L.push('**Einfach erklärt:** ' + mdInline(t.simple || ''), '');
  L.push('**Regel / Merksatz:** ' + mdInline(t.rule || ''), '');
  if (N.formulas && N.formulas.length) L.push('**Formeln:** ' + N.formulas.map(f => mdInline(f[0])).join(' · '), '');
  const tb = typicalBookings(t.id);
  if (tb.length) L.push('**Typische Buchungssätze:**', '', ...tb.map(b => '- ' + b), '');
  if (les.terms && les.terms.length) L.push('**Fachbegriffe:**', '', ...les.terms.map(x => '- **' + mdInline(x[0]) + '**: ' + mdInline(x[1])), '');
  if (les.mistakes && les.mistakes.length) L.push('**Typische Fehler:**', '', ...les.mistakes.map(x => '- ' + mdInline(x)), '');
}
function topicLesson(t, L) {
  const les = RW.Lessons[t.id] || {};
  if (les.intro) L.push('**Einstieg:** ' + mdInline(les.intro), '');
  (les.steps || []).forEach((s, i) => {
    L.push('#### Tafelbild ' + (i + 1) + ': ' + mdInline(s.t), '', md(s.h), '');
    if (s.ask) {
      L.push('*Frage an der Tafel:* ' + md(s.ask.text).replace(/\n\n/g, ' '), '');
      s.ask.parts.forEach(p => { if (p.type === 'choice') L.push(p.options.map((o, k) => LETTER[k] + ') ' + mdInline(o)).join(' · ')); });
      L.push('*Lösung:* ' + s.ask.parts.map(p => partSolution(p).replace(/^- [^:]*: /, '')).join(' · ') + (s.ask.explain && !s.ask.parts.some(p => p.why) ? ' – ' + mdInline(s.ask.explain) : ''), '');
    }
  });
  const alt = les.alt || {};
  if (alt.einfach || alt.alltag || (alt.schritte && alt.schritte.length)) {
    L.push('#### Anders erklärt (aus meiner Lern-App)', '');
    if (alt.einfach) L.push('- **Ganz einfach:** ' + mdInline(alt.einfach));
    if (alt.alltag) L.push('- **Aus dem Alltag:** ' + mdInline(alt.alltag));
    if (alt.schritte && alt.schritte.length) L.push('- **Schritt für Schritt:** ' + alt.schritte.map((x, i) => (i + 1) + '. ' + mdInline(x)).join(' '));
    L.push('');
  }
  if (les.quiz && les.quiz.length) {
    L.push('#### Kontrollfragen (aus meiner Lern-App)', '');
    les.quiz.forEach((q, i) => L.push((i + 1) + '. ' + mdInline(q.q) + '  ', '   ' + q.o.map((o, k) => LETTER[k] + ') ' + mdInline(o)).join(' · ') + '  ', '   *Lösung:* ' + LETTER[q.a] + (q.why ? ' – ' + mdInline(q.why) : '')));
    L.push('');
  }
}

/* ---------- Dateien zusammensetzen ---------- */
const ids = T.topics().map(t => t.id);
const tasks = RW.Tasks.list.filter(t => ids.includes(t.topic));
const exams = tasks.filter(t => t.exam), others = tasks.filter(t => !t.exam);
const yearOf = t => { const m = String(t.title).match(/(20\d\d)/); return m ? m[1] : null; };
const MISSING = 'Zu den Schulbuch-Nummern (308, 309, 312, 313, 318, 320, 337–339, 344, 345, 349–352, 359, 360, 362, 372, 378, 398–400) lagen nur Lösungstabellen vor, keine Aufgabentexte. Diese Aufgaben stehen deshalb nur dort drin, wo der Text aus Lehrer-Material vorlag oder aus dem Lösungsblatt rekonstruiert wurde (so gekennzeichnet).';

function komplett() {
  const L = ['# Rechnungswesen Kapitel 5 – Jahresabschluss (IKR): meine Unterlagen für ChatGPT', '',
    'Klausur: ' + DAY + ' · Fachoberschule · Industriekontenrahmen (IKR) · Schulbuch: Schmolke/Deitermann „Industrielles Rechnungswesen – IKR“', '',
    'Inhalt: 0. Anweisung · 1. Themen nach Wichtigkeit · 2. Kontenliste · 3. Themen mit Tafelbildern, Regeln und Formeln · 4. Original-Prüfungsaufgaben · 5. Übungsaufgaben aus Skript und Aufgabenblättern · 6. Was fehlt', '',
    '## 0. Anweisung an dich (ChatGPT)', '', ANWEISUNG, '',
    '## 1. Themen nach Wichtigkeit für die Klausur', '', rankingMd(), '',
    '## 2. Meine Kontenliste LG 5 (nur diese Nummern und Namen verwenden)', '', kontenMd(), '',
    '## 3. Die Themen im Einzelnen', ''];
  T.topics().forEach((t, i) => { L.push('### 3.' + (i + 1) + ' ' + t.ch + ' ' + t.title + ' (Wichtigkeit: ' + T.prio(t.id) + ')', ''); topicCore(t, L); topicLesson(t, L); });
  L.push('## 4. Original-Prüfungsaufgaben', '', 'Alle als Prüfungsaufgabe gekennzeichneten Aufgaben zu Kapitel 5 – nach Jahr. Punkte wie im Original, soweit bekannt.', '');
  const groups = {};
  exams.forEach(t => { const y = yearOf(t) || 'Zusatz'; (groups[y] = groups[y] || []).push(t); });
  Object.keys(groups).sort((a, b) => (a === 'Zusatz') - (b === 'Zusatz') || a.localeCompare(b)).forEach(y => {
    L.push('### ' + (y === 'Zusatz' ? 'Zusatzmaterial (von der Lehrkraft als prüfungsrelevant markiert)' : 'Abschlussprüfung ' + y), '');
    groups[y].forEach(t => L.push(taskMd(t, 4)));
  });
  L.push('## 5. Übungsaufgaben aus Skript, Aufgabenblättern und Lehrer-Lösungen', '');
  ids.forEach(id => { const list = others.filter(t => t.topic === id); if (!list.length) return; L.push('### ' + topicName(id), ''); list.forEach(t => L.push(taskMd(t, 4))); });
  L.push('## 6. Was in meinen Unterlagen fehlt', '', MISSING, '', '*Ende der Unterlagen.*', '');
  return L.join('\n');
}
function kurz() {
  const L = ['# Rechnungswesen Kapitel 5 – Jahresabschluss (IKR): Kurzfassung für ChatGPT', '',
    'Klausur: ' + DAY + ' · Fachoberschule · Industriekontenrahmen (IKR)', '',
    '## Anweisung', '', ANWEISUNG.replace('Unten (bzw. in der Datei) steht alles aus meinem Unterricht: die Themen nach Wichtigkeit für die Prüfung, meine Kontenliste, die Tafel-Lektionen, Regeln, Formeln, typische Fehler, Original-Prüfungsaufgaben (FOS 2014, 2015, 2023, 2024, 2025) und Übungsaufgaben – mit Lösungen.', 'Unten stehen die Themen nach Wichtigkeit für die Prüfung, meine Kontenliste, Regeln, Formeln, typische Buchungssätze und typische Fehler. Die ganzen Aufgabentexte schicke ich dir, wenn wir sie üben.'), '',
    '## Themen nach Wichtigkeit', '', rankingMd(), '',
    '## Kontenliste LG 5 (nur diese Nummern und Namen verwenden)', ''];
  KL.forEach(c => L.push('**' + c.title.replace(/^Klasse /, 'Kl. ') + ':** ' + c.rows.map(r => r.nr + ' ' + r.name).join(' · ')));
  if (EXTRA.length) L.push('**Außerdem in Prüfungsaufgaben:** ' + EXTRA.map(x => x.nr + ' ' + x.name + ' (' + x.where + ')').join(' · '));
  L.push('', 'Personenkonten: 44001 usw. → 4400; 24001 usw. → 2400.', '', '## Themen: Regeln, Formeln, Buchungssätze, Fehler', '');
  T.topics().forEach(t => {
    const N = RW.Narration[t.id] || {}, les = RW.Lessons[t.id] || {};
    L.push('### ' + t.ch + ' ' + t.title + ' (' + T.prio(t.id) + ')', '');
    L.push('- **Regel:** ' + mdInline(t.rule || ''));
    if (N.formulas && N.formulas.length) L.push('- **Formeln:** ' + N.formulas.map(f => mdInline(f[0])).join(' · '));
    const tb = typicalBookings(t.id); if (tb.length) L.push('- **Buchungssätze:** ' + tb.join(' · '));
    if (les.mistakes && les.mistakes.length) L.push('- **Typische Fehler:** ' + les.mistakes.map(mdInline).join(' · '));
    L.push('');
  });
  L.push('## Diese Original-Prüfungsaufgaben gibt es (Texte schicke ich beim Üben)', '');
  exams.forEach(t => L.push('- ' + t.title + ' – ' + topicName(t.topic)));
  L.push('');
  return L.join('\n');
}

fs.mkdirSync(OUT, { recursive: true });
const files = [['Kapitel5_ChatGPT_komplett.md', komplett()], ['Kapitel5_ChatGPT_Kurzfassung.md', kurz()]];
files.forEach(([f, s]) => { fs.writeFileSync(path.join(OUT, f), s); console.log(path.join('docs/chatgpt', f) + ':', s.length, 'Zeichen,', s.split('\n').length, 'Zeilen'); });
// Selbstkontrolle: keine HTML-Reste, alle Prüfungsaufgaben enthalten
const all = files[0][1];
const left = all.match(/<\/?(p|div|table|td|tr|span|b|br|li|ol|small)\b[^>]*>/g);
if (left) { console.error('HTML-Reste:', left.slice(0, 5)); process.exitCode = 1; }
const missing = tasks.filter(t => all.indexOf('#### ' + t.title + '\n') < 0);
if (missing.length) { console.error('fehlende Aufgaben:', missing.map(t => t.id)); process.exitCode = 1; }
console.log('Aufgaben:', tasks.length, '(Prüfung', exams.length + ', Übung', others.length + ') · Themen:', ids.length, '· Konten:', KL.reduce((n, c) => n + c.rows.length, 0));
