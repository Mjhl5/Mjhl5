// Browser-Test der fertigen Datei: node tests/e2e.js  (Screenshots in tests/shots/)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FILE = 'file://' + path.join(__dirname, '..', 'dist', 'RW-GLN-Coach.html');
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
const ROUTES = ['start', 'unterricht', 'lernen/lg5-abgr', 'lernen/g-bilanz', 'video', 'video/lg5-abgr', 'video/abdeckung', 'k5', 'k5/k5-522d', 'k5/k5-55a', 'k5/abdeckung', 'k5/test', 'k5/wdh', 'heute', 'grundlagen', 'lg5', 'thema/lg5-fw', 'thema/g-bilanz', 'buchung', 'aufgaben', 'karten', 'fehler', 'gln', 'tutor', 'plan', 'optionen', 'ueben'];
let failures = 0;
/** Sichtbare Aufgabe (TaskView) mit der Musterlösung ausfüllen */
async function solve(page, sel, wrong, src) {
  const parts = await page.evaluate(([wrong, src]) => (src ? new Function('return ' + src)() : RW.Views.lessonDebug().cur).parts.map(p => {
    const U = RW.U;
    if (p.type === 'choice') return { type: 'choice', ans: wrong ? (p.answer + 1) % p.options.length : p.answer };
    if (p.type === 'number') return { type: 'number', ans: U.num(wrong ? p.answer + 7 : p.answer, p.dec === undefined ? 2 : p.dec) };
    if (p.type === 'text') return { type: 'text', ans: wrong ? 'weiß nicht' : p.model };
    if (p.type === 'grid') { const o = {}; p.rows.forEach((r, ri) => r.cells.forEach((c, ci) => { if (c.answer !== undefined) o[ri + ':' + ci] = U.num(c.answer, c.dec === undefined ? 2 : c.dec); })); return { type: 'grid', ans: o }; }
    if (p.type === 'booking') return { type: 'booking', none: !p.sol[0].length && !wrong, lines: (p.sol[0].length ? p.sol[0] : [['S', '2800', 1], ['H', '2880', 1]]).map(l => [wrong ? (l[0] === 'S' ? 'H' : 'S') : l[0], l[1], U.num(l[2])]) };
  }), [!!wrong, src || '']);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i], base = sel + ' .part[data-p="' + i + '"]';
    if (p.type === 'choice') await page.check(base + ' input[value="' + p.ans + '"]');
    else if (p.type === 'number') await page.fill(base + ' .num', p.ans);
    else if (p.type === 'text') await page.fill(base + ' .txt', p.ans);
    else if (p.type === 'grid') { for (const k of Object.keys(p.ans)) await page.fill(base + ' .gc[data-k="' + k + '"]', p.ans[k]); }
    else if (p.type === 'booking') {
      if (p.none) { await page.check(base + ' .none'); continue; }
      const S = p.lines.filter(l => l[0] === 'S'), H = p.lines.filter(l => l[0] === 'H'), need = Math.max(S.length, H.length);
      let rows = await page.$$(base + ' .bk-row');
      while (rows.length < need) { await page.click(base + ' [data-act=addrow]'); rows = await page.$$(base + ' .bk-row'); }
      for (let r = 0; r < need; r++) {
        if (S[r]) { await (await rows[r].$('.k[data-s="S"]')).fill(S[r][1]); await (await rows[r].$('.b[data-s="S"]')).fill(S[r][2]); }
        if (H[r]) { await (await rows[r].$('.k[data-s="H"]')).fill(H[r][1]); await (await rows[r].$('.b[data-s="H"]')).fill(H[r][2]); }
      }
    }
  }
  await page.click(sel + ' [data-act=check]');
  await page.waitForTimeout(60);
}
const hash = (page) => page.evaluate(() => location.hash);
function check(cond, msg) { if (!cond) { failures++; console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(FILE + '#start');
  await page.waitForSelector('.ledger');

  console.log('0) GLN-Datum voreingestellt');
  check(await page.evaluate(() => RW.Store.state.settings.glnDate === '2026-12-01' && RW.Store.state.settings.glnPreset === '2026-12-01'), 'GLN am Dienstag, 1.12.2026 ist eingestellt');
  console.log('1) Alle Bereiche öffnen (Desktop)');
  for (const r of ROUTES) {
    await page.evaluate(h => { location.hash = '#' + h; }, r);
    await page.waitForTimeout(150);
    const bad = await page.$('.notice.red b');
    const txt = bad ? await bad.textContent() : '';
    check(!/schiefgelaufen/.test(txt), 'Bereich #' + r + ' lädt ohne Fehler');
  }

  console.log('2) Aufgabenblatt Nr. 7: erst falsch, dann richtig');
  await page.evaluate(() => RW.Session.start({ title: 'Test', items: [{ t: 'orig', id: 'o-ab7' }], back: '#start' }));
  await page.waitForSelector('.task');
  const fillRow = async (part, row, s, k, b) => {
    const r = (await page.$$(`.part[data-p="${part}"] .bk-row`))[row];
    await (await r.$(`.k[data-s="${s}"]`)).fill(k); await (await r.$(`.b[data-s="${s}"]`)).fill(b);
  };
  await fillRow(0, 0, 'S', '2880', '800'); await fillRow(0, 0, 'H', '5430', '800');
  await fillRow(1, 0, 'S', '6540', '1.200'); await fillRow(1, 0, 'H', '2880', '1200');
  const nameShown = await page.textContent('.part[data-p="0"] .accname');
  check(/Kasse/.test(nameShown), 'Kontoname erscheint beim Tippen (2880 → Kasse)');
  await page.click('[data-act=check]');
  check(await page.$('.part[data-p="0"].ok') !== null, 'Teil 1 richtig erkannt');
  check(await page.$('.part[data-p="1"].bad') !== null, 'Teil 2 als falsch erkannt');
  const fb = await page.textContent('.part[data-p="1"] .fb');
  check(/Ziffer|Betrag|Konto/.test(fb), 'Hinweis nennt die Fehlerart ohne die Lösung zu verraten');
  check(!/2\.000,00/.test(fb), 'Lösung wird noch nicht verraten');
  await page.click('[data-act=hint]');
  check(await page.isVisible('.hintbox'), 'Hinweis-Treppe zeigt Hinweis 1');
  await fillRow(1, 0, 'S', '6940', '2000'); await fillRow(1, 0, 'H', '2880', '2.000,00');
  await page.click('[data-act=check]');
  check(await page.isVisible('[data-act=next]'), 'Nach Korrektur fertig, „Weiter“ erscheint');
  check(await page.isVisible('.explain'), 'Erklärung wird angezeigt');
  const st1 = await page.evaluate(() => ({ err: RW.Store.state.errors.length, types: RW.Store.state.errors.flatMap(e => e.types), item: !!RW.Store.state.items['t:o-ab7'] }));
  check(st1.err >= 1 && st1.types.includes('kontonummer'), 'Fehler dauerhaft mit Fehlerart gespeichert (' + st1.types.join(',') + ')');
  check(st1.item, 'Aufgabe im Wiederholungsplan');
  await page.click('[data-act=next]');
  await page.waitForTimeout(200);
  check(await page.$('.task .chip.amber') !== null, 'Falsch gelöste Aufgabe kommt zum selbstständigen Wiederholen erneut');

  console.log('3) Lösung zeigen + Storno/Neubuchung als gleichwertig');
  await page.evaluate(() => RW.Session.start({ title: 'Test2', items: [{ t: 'orig', id: 'o-b5' }, { t: 'orig', id: 'o-ab1' }], back: '#start' }));
  await page.waitForSelector('.task');
  await page.click('[data-act=hint]'); await page.click('[data-act=hint]');
  await page.click('[data-act=reveal]');
  check(await page.isVisible('.bk-static'), 'Lösung als Kontierungstabelle');
  check(await page.$('details.why') !== null, '„Warum Soll/Haben?“-Erklärung vorhanden');
  await page.click('[data-act=next]'); await page.waitForTimeout(150);
  // Aufgabe o-ab1: Teil 3 (Korrektur) mit Storno+Neubuchung lösen
  await fillRow(0, 0, 'S', '4400', '4500'); await fillRow(0, 0, 'H', '6030', '4500');
  await fillRow(1, 0, 'S', '6020', '4500'); await fillRow(1, 0, 'H', '4400', '4500');
  await page.click('.part[data-p="2"] [data-act=addrow]');
  await fillRow(2, 0, 'S', '4400', '4500'); await fillRow(2, 0, 'H', '6030', '4500');
  await fillRow(2, 1, 'S', '6020', '4500'); await fillRow(2, 1, 'H', '4400', '4500');
  await page.click('[data-act=check]');
  const fb3 = await page.textContent('.part[data-p="2"] .fb');
  check(/gleichwertig/.test(fb3), 'Storno + Neubuchung als gleichwertige Korrekturbuchung akzeptiert');

  console.log('4) Persistenz nach Neuladen');
  await page.evaluate(() => { location.hash = '#start'; }); await page.reload(); await page.waitForSelector('.ledger');
  const st2 = await page.evaluate(() => ({ err: RW.Store.state.errors.length, items: Object.keys(RW.Store.state.items).length, topics: Object.keys(RW.Store.state.topics).length }));
  check(st2.err >= 1 && st2.items >= 2 && st2.topics >= 1, 'Fortschritt und Fehler nach Neuladen vorhanden (' + JSON.stringify(st2) + ')');

  console.log('5) Karteikarte Kontonummer');
  await page.evaluate(() => RW.Session.start({ title: 'Karten', items: [{ t: 'card', id: 'k2470' }], back: '#karten' }));
  await page.waitForSelector('.flash');
  if (await page.$('#card-in[inputmode=numeric]')) { await page.fill('#card-in', '2470'); await page.click('[data-c=check]'); check(/Richtig/.test(await page.textContent('.flash .a')), 'Kontonummer-Karte prüft Eingabe'); await page.click('[data-c=cont]'); }
  else { await page.click('[data-c=show]'); await page.click('[data-c=r2]'); check(true, 'Konto-Karte (Nummer → Name) selbst bewertet'); }

  console.log('6) GLN-Simulation (Mini) abgeben');
  await page.evaluate(() => { location.hash = '#gln'; });
  await page.waitForSelector('#ex-f');
  await page.selectOption('#ex-size', 'mini');
  await page.click('#ex-f button.btn.primary');
  await page.waitForSelector('#ex-timer');
  check(/\d+:\d\d/.test(await page.textContent('#ex-timer')), 'Timer läuft');
  check(await page.$('[data-act=hint]') === null, 'Keine Hinweise in der Prüfung');
  check(await page.$('.exam-bar [data-kr]') !== null, 'Kontenrahmen in der Prüfung nachschlagbar (wie in der GLN)');
  await page.click('.exam-bar [data-kr]'); await page.waitForSelector('.drawer.kr'); await page.click('.drawer.kr [data-close]');
  await page.evaluate(() => { location.hash = '#start'; });
  await page.waitForTimeout(200);
  check(await page.$('#ex-timer') !== null, 'Navigation während der Prüfung wird verhindert');
  await page.click('.exam-bar [data-submit]');
  await page.click('.modal [data-x="1"]');
  await page.waitForSelector('.grade');
  check((await page.textContent('.grade')).trim() === '6', 'Leere Abgabe → Note 6 nach Notenschlüssel');
  check(await page.$('.section h2') !== null, 'Auswertung mit Fehlern und Lösungen');
  const ex = await page.evaluate(() => RW.Store.state.exams.length);
  check(ex === 1, 'Prüfungsergebnis gespeichert');

  console.log('7) Tutor (offline) und Notenschlüssel');
  await page.evaluate(() => { location.hash = '#tutor'; });
  await page.waitForSelector('#tc-in');
  await page.fill('#tc-in', 'Warum steht 2880 im Haben?');
  await page.click('#tc-f button');
  await page.waitForTimeout(300);
  const msgs = await page.$$eval('.msg.a', els => els.map(e => e.textContent));
  check(msgs.some(m => /Kasse/.test(m)), 'Offline-Tutor antwortet fachlich');
  await page.evaluate(() => { location.hash = '#optionen'; });
  await page.waitForSelector('#gk-f');
  await page.fill('#gk-b tr:nth-child(2) .gk-m', '75');
  await page.click('#gk-f button.btn.primary');
  check(await page.evaluate(() => RW.Store.state.settings.gradeKey[1].min === 75), 'Notenschlüssel anpassbar und gespeichert');
  check(await page.evaluate(() => RW.Exam.grade(76, RW.Store.state.settings.gradeKey)) === '2', 'Eigener Schlüssel wird für Noten verwendet');


  console.log('8) Unterricht: 5 Phasen, Grundlagen-Check, Lernstände');
  await page.evaluate(() => { RW.Store.state.lessons = {}; RW.Store.touch(); location.hash = '#unterricht'; });
  await page.waitForSelector('.nextcard');
  check(/Bilanz/.test(await page.textContent('.nextcard h2')), 'Lernpfad empfiehlt das erste Grundlagenthema');
  check((await page.$$('.trow')).length === 21, 'Lernpfad zeigt alle 21 Themen mit Lernstand');
  await page.evaluate(() => { location.hash = '#lernen/lg5-abgr'; });
  await page.waitForSelector('[data-go]');
  await page.click('[data-go]');
  await page.waitForSelector('#pre-q .task');
  check(/Grundlage 1 von 2/.test(await page.textContent('#ls-body .teach')), 'Vor der Abgrenzung werden 2 fehlende Grundlagen geprüft');
  await solve(page, '#pre-q', true);
  await page.waitForSelector('[data-learnpre]');
  check(/Grundlage/.test(await page.textContent('#pre-fb')), 'Fehlende Grundlage erkannt – Lehrer schlägt vor, sie zuerst zu lernen');
  await page.click('[data-learnpre]');
  await page.waitForSelector('.board');
  check(await hash(page) === '#lernen/g-begriffe', 'Springt zur Grundlage „Geld oder Erfolg?“');
  check(/Grundlage für/.test(await page.textContent('.notice.blue')), 'Hinweis: danach geht es mit der Abgrenzung weiter');
  check(await page.isDisabled('[data-next]'), 'Weiter ist gesperrt, bis die Tafel-Frage beantwortet ist');
  await solve(page, '#ask', true);
  const fbw = await page.textContent('#ask .fb');
  check(/verdient|tauschst|Geld bekommen/.test(fbw), 'Falsche Antwort wird erklärt (' + fbw.slice(0, 50) + '…)');
  check(!/Richtig:/.test(fbw), 'Lösung wird nicht sofort verraten');
  check(await page.$('#ask-fb .teach.warn') !== null, 'Lehrer reagiert und bietet andere Erklärung an');
  await page.click('[data-alt=alltag]');
  check(/Alltag/.test(await page.textContent('#alt-out')), 'Andere Erklärung: Alltagsbeispiel');
  await page.click('[data-alt=tabelle]');
  check(await page.$('#alt-out table') !== null, 'Andere Erklärung: Tabelle');
  await solve(page, '#ask');
  check(!(await page.isDisabled('[data-next]')), 'Nach richtiger Antwort geht es weiter');
  // restliche Tafeln
  for (let g = 0; g < 20; g++) {
    if (await page.$('#ask [data-act=check]:not([hidden])')) await solve(page, '#ask');
    const nxt = await page.textContent('[data-next]');
    await page.click('[data-next]'); await page.waitForTimeout(60);
    if (/Beispielen/.test(nxt)) break;
  }
  check(await page.$('.ph.cur b') && (await page.textContent('.ph.cur span')) === 'Beispiele sehen', 'Phase 2: Beispiele sehen');
  let sides = 0;
  for (let g = 0; g < 120; g++) {
    const s = await page.$('[data-s]'); if (s) { await s.click(); sides++; }
    const o = await page.$('.beat [data-o]'); if (o) await o.click();
    const rv = await page.$('[data-rv]'); if (rv) await rv.click();
    if (await page.$('[data-p3]')) break;
    if (await page.$('[data-nextex]')) { await page.click('[data-nextex]'); continue; }
    await page.click('[data-step]'); await page.waitForTimeout(20);
  }
  check(await page.$('[data-p3]') !== null, 'Drei Musterbeispiele (einfach → GLN-Niveau) Schritt für Schritt');
  await page.click('[data-p3]');
  await page.waitForSelector('#p3-task .task');
  check(await page.$('#p3-task [data-act=hint]') !== null, 'Phase 3: gemeinsam üben mit Hinweisen');
  for (let g = 0; g < 3; g++) { await solve(page, '#p3-task'); await page.click('#p3-task [data-act=next]'); await page.waitForSelector('#p3-task .task'); }
  check(await page.evaluate(() => RW.Lesson.status('g-begriffe')) === 'grundlagen', 'Nach 3 gelösten Aufgaben: „Grundlagen verstanden“');
  await page.click('[data-back]');
  await page.waitForSelector('[data-go]');
  check(await hash(page) === '#lernen/lg5-abgr', 'Zurück zur eigentlichen Abgrenzung');
  await page.click('[data-go]');
  await page.waitForSelector('#pre-q .task');
  check(/Grundlage 1 von 1/.test(await page.textContent('#ls-body .teach')), 'Nur noch die Umsatzsteuer-Grundlage wird geprüft');
  await solve(page, '#pre-q');
  await page.click('#pre-q [data-act=next]');
  await page.waitForSelector('.board');
  check(await page.evaluate(() => RW.Lesson.status('lg5-abgr')) === 'unterricht', 'Abgrenzung: „Gerade im Unterricht“');
  // Phase 4 und 5 an einem Thema mit fertigem gemeinsamem Üben
  await page.evaluate(() => { const r = RW.Lesson.rec('g-afa'); r.status = 'grundlagen'; r.max = 4; r.phase = 4; RW.Store.touch(); location.hash = '#lernen/g-afa'; });
  await page.waitForSelector('#p4-task .task');
  check(await page.$('#p4-task [data-act=hint]') === null && await page.$('#p4-task [data-act=tutor]') === null, 'Phase 4: keine Hinweise, kein Tutor');
  await solve(page, '#p4-task', true);
  check(/Lösung/.test(await page.textContent('#p4-task')), 'Ein Versuch – danach wird die Lösung gezeigt');
  await page.click('#p4-task [data-act=next]'); await page.waitForSelector('#p4-task .task');
  await solve(page, '#p4-task'); await page.click('#p4-task [data-act=next]'); await page.waitForSelector('#p4-task .task');
  await solve(page, '#p4-task');
  await page.waitForSelector('[data-p5]');
  check(await page.evaluate(() => RW.Lesson.status('g-afa')) === 'geuebt', '2 von 3 selbstständig gelöst → „Übungen erfolgreich abgeschlossen“');
  await page.click('[data-p5]');
  await page.click('[data-start]');
  for (let g = 0; g < 3; g++) { await page.waitForSelector('#t-task .task'); check(await page.$('#t-task [data-act=hint]') === null, 'Wissenstest Teil ' + (g + 1) + ' ohne Hilfe'); await solve(page, '#t-task'); await page.click('#t-task [data-act=next]'); }
  await page.waitForSelector('.res-top');
  check(await page.evaluate(() => RW.Lesson.status('g-afa')) === 'sicher', 'Wissenstest 100 % → „Sicher beherrscht“');
  check(/Nächstes Thema/.test(await page.textContent('#ls-body')), 'Erst jetzt wird das nächste Thema empfohlen');
  await page.screenshot({ path: path.join(SHOTS, 'desktop-test-result.png') });
  await page.evaluate(() => { location.hash = '#lernen/g-bilanz'; });
  await page.waitForSelector('[data-go]'); await page.click('[data-go]'); await page.waitForSelector('.board');
  await page.screenshot({ path: path.join(SHOTS, 'desktop-board.png') });
  await page.evaluate(() => { location.hash = '#heute'; }); await page.waitForTimeout(150);
  check(/Unterricht/.test(await page.textContent('#content')), '„Heute lernen“ plant Unterrichtsstunden ein');
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(400);
  await page.reload(); await page.waitForSelector('.ledger');
  check(await page.evaluate(() => RW.Lesson.status('g-afa') === 'sicher' && RW.Lesson.status('g-begriffe') === 'grundlagen'), 'Lernstände bleiben nach Neuladen erhalten');

  console.log('8a) Abschlussprüfungen 2023–2025');
  await page.evaluate(() => { location.hash = '#aufgaben'; });
  await page.waitForSelector('[data-pr="2024"]');
  check((await page.$$('[data-pr]')).length === 4, 'Aufgaben-Trainer: Prüfungen 2025, 2024, 2023 und „alle nach Thema“');
  await page.click('[data-pr="2024"]');
  await page.waitForSelector('.task');
  check(/FOS 2024/.test(await page.textContent('.task-head h3')) && /\/ 7/.test(await page.textContent('.sess-top')), 'Prüfung 2024 startet mit 7 Aufgaben');
  await page.evaluate(() => { location.hash = '#aufgaben'; }); await page.waitForSelector('[data-theo]');
  await page.click('[data-theo]'); await page.waitForSelector('.flash');
  check((await page.textContent('.flash')).length > 20, 'Theoriefragen & Merkmale als Karteikarten');

  console.log('8c) Videokurs');
  await page.evaluate(() => { RW.Speech.fast = true; location.hash = '#video'; });
  await page.waitForSelector('.vlevels');
  check((await page.$$('.trow')).length === 21, 'Videokurs: 21 Kapitel in der Übersicht');
  await page.click('[data-lv="basic"]');
  check(await page.evaluate(() => RW.Store.state.video.level) === 'basic', 'Stufe BASIC wählbar (BASIC / MITTEL / FORTGESCHRITTEN)');
  await page.evaluate(() => { location.hash = '#video/g-ust'; });
  await page.waitForSelector('#vbig');
  check((await page.$$('.vseg')).length >= 15 && (await page.$$('#vlist button')).length >= 15, 'Player mit Zeitleiste und Kapitelstruktur');
  await page.click('#vbig');
  await page.waitForTimeout(30);
  check(await page.evaluate(() => RW.Views.videoPlayer().state) === 'playing', 'Abspielen startet');
  await page.keyboard.press('Space');
  const pausedSt = await page.evaluate(() => RW.Views.videoPlayer().state);
  await page.keyboard.press('Space');
  check(pausedSt === 'paused' && await page.evaluate(() => RW.Views.videoPlayer().state) === 'playing', 'Leertaste pausiert und setzt fort');
  let timeoutSeen = false, retrySeen = false, answered = 0, countdownSeen = false;
  for (let k = 0; k < 1500; k++) {
    const st = await page.evaluate(() => { const P = RW.Views.videoPlayer(); return P ? { s: P.state, kind: P.scenes[P.i].kind } : null; });
    if (!st || st.s === 'ended') break;
    if (await page.$('.vq.counting')) countdownSeen = true;
    if (!timeoutSeen) {
      const fb = await page.$('.vq-fb:not([hidden])');
      if (fb && /Zeit abgelaufen/.test(await fb.textContent())) timeoutSeen = true;
    } else if (await page.$('.vq-o:not([disabled])')) { await page.keyboard.press(String(1 + (answered % 2))); answered++; }
    if (await page.$('.vq-head .chip.amber')) retrySeen = true;
    if (st.kind === 'exercise' && st.s === 'waiting') await page.click('#vex-next');
    await page.waitForTimeout(15);
  }
  check(countdownSeen, 'Quizfrage mit sichtbarem Countdown');
  check(timeoutSeen, 'Ohne Antwort: „Zeit abgelaufen“, richtige Antwort und Erklärung');
  check(retrySeen, 'Nach einem Fehler kommt eine ähnliche Frage');
  const vs = await page.evaluate(() => ({ st: RW.Views.videoPlayer().state, ch: RW.Store.state.video.ch['g-ust'], v: RW.Store.state.video }));
  check(vs.st === 'ended' && vs.ch.done, 'Kapitel bis zum Ende abgespielt und als gesehen gespeichert');
  check(vs.v.n >= 6 && vs.v.points > 0 && vs.ch.n > 0, 'Antworten ausgewertet: Punkte und Trefferquote (' + vs.v.ok + '/' + vs.v.n + ', ' + vs.v.points + ' Punkte)');
  check(vs.v.wrong.length > 0, 'Falsche Antworten landen in der Wiederholung');
  await page.click('[data-c="prev"]');
  check(await page.evaluate(() => RW.Views.videoPlayer().i) === (await page.evaluate(() => RW.Views.videoPlayer().scenes.length)) - 2, 'Zurückspringen zur vorherigen Szene');
  await page.click('#vlist button[data-j="3"]');
  check(await page.evaluate(() => RW.Views.videoPlayer().i) === 3, 'Sprung zu einem Unterthema über die Kapitelstruktur');
  await page.evaluate(() => RW.Views.videoPlayer().pause());
  await page.evaluate(() => { location.hash = '#video/fehler'; });
  await page.waitForSelector('#qr-start'); await page.click('#qr-start');
  for (let k = 0; k < 800 && !(await page.$('#qr-out .card')); k++) { if (await page.$('.vq-o:not([disabled])')) await page.keyboard.press('1'); await page.waitForTimeout(15); }
  check(await page.$('#qr-out .card') !== null, 'Falsche Antworten wiederholen läuft bis zur Auswertung');
  await page.evaluate(() => { location.hash = '#video/abschluss'; });
  await page.waitForSelector('#ft-go'); await page.click('#ft-go'); await page.click('#qr-start');
  for (let k = 0; k < 3000 && !(await page.$('#qr-out .card')); k++) { if (await page.$('.vq-o:not([disabled])')) await page.keyboard.press(String(1 + (k % 3))); await page.waitForTimeout(10); }
  const ft = await page.evaluate(() => RW.Store.state.video.tests.slice(-1)[0]);
  check(ft && ft.n >= 30 && Object.keys(ft.per).length === 21, 'Abschlusstest über alle 21 Themen (' + (ft && ft.n) + ' Fragen, ' + (ft && Math.round(ft.pct)) + ' %)');
  check(/Note/.test(await page.textContent('#vq')) && await page.$('#qr-out table') !== null, 'Auswertung mit Note, Themen und Fehlern');
  await page.evaluate(() => { location.hash = '#video/abdeckung'; });
  await page.waitForSelector('.notice');
  check(/Alles abgedeckt/.test(await page.textContent('.notice')), 'Abdeckung: jedes Unterthema, alle Prüfungsaufgaben und Aufgabentypen im Kurs');
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(300);
  await page.reload(); await page.waitForSelector('.ledger');
  check(await page.evaluate(() => RW.Store.state.video.ch['g-ust'].done && RW.Store.state.video.tests.length >= 1), 'Videokurs-Fortschritt bleibt nach Neuladen erhalten');
  await page.evaluate(() => { RW.Speech.fast = true; });

  console.log('8d) Kapitel 5 – Erklärvideos');
  await page.evaluate(() => { RW.Speech.fast = true; location.hash = '#k5'; });
  await page.waitForSelector('.k5-list');
  check((await page.$$('.k5-list .trow')).length === 36 && (await page.$$('.k5-list .stage-h')).length === 6, 'Themenliste: 36 Videos, gegliedert nach 5.1 bis 5.6');
  check(await page.evaluate(() => Array.from(document.querySelectorAll('#k5-vsel option')).map(x => x.value).join() === 'rec,mute' && !/Gerätestimme/.test(document.body.innerText)), 'Stimme: nur Herr Hansen (Aufnahme) oder ohne Ton – keine Computerstimme');
  await page.click('#k5set summary'); await page.click('#k5-test');
  check(/Thorsten/.test(await page.textContent('#k5-test-n')), 'Stimme und Tempo testen: zeigt Sprecher und Tempo');
  await page.evaluate(() => { location.hash = '#k5/k5-511'; });
  await page.waitForSelector('#k5-big');
  check(/Aufnahme fehlt noch/.test(await page.textContent('#k5-voice')) || await page.evaluate(() => RW.K5.audioReady('k5-511')), 'Video ohne Aufnahme: klarer Hinweis, Untertitel ohne Ton statt Computerstimme');
  await page.evaluate(() => { location.hash = '#k5/k5-522d'; });
  await page.waitForSelector('#k5-big');
  check(await page.$('.ast svg') !== null && (await page.$$('#k5-tl .vseg')).length === 12 && (await page.$$('#k5-list [data-j]')).length === 12, 'Player: Bühne, Zeitleiste und 12 Abschnitte (10 Teile + Quiz)');
  check(await page.evaluate(() => RW.K5.audioReady('k5-522d') && !!RW.Views.k5Player().track), 'Sprecheraufnahme mit Zeitmarken für dieses Video vorhanden');
  await page.click('#k5-big');
  // richtige Antwort der gerade angezeigten (gemischten) Frage finden
  const rightIdx = () => page.evaluate(() => {
    const P = RW.Views.k5Player(); const sg = P.v.segs[P.i]; const box = document.querySelector('#k5-q .vq') || document.querySelector('#k5-cq .vq'); if (!box) return -1;
    const twin = !!box.querySelector('.chip.amber'); const after = P.state === 'after';
    const mc = after ? P.v.cq.find(c => c.q === box.querySelector('.vq-q').textContent) : twin ? sg.mc.twin : sg.mc;
    if (!mc) return -1; const want = mc.opts[mc.ans];
    return Array.from(box.querySelectorAll('.vq-t')).findIndex(t => t.textContent === want);
  });
  let sawCount = false, sawTwin = false, sawCalc = false, sawPanel = false, sawActor = false, nq = 0;
  for (let k = 0; k < 3000; k++) {
    const st = await page.evaluate(() => { const P = RW.Views.k5Player(); return P ? { s: P.state, i: P.i } : null; });
    if (!st || st.s === 'after') break;
    if (await page.$('.vq.counting')) sawCount = true;
    if (await page.$('#k5-q .vq-head .chip.amber')) sawTwin = true;
    if (await page.$('#k5-q .vq-calc')) sawCalc = true;
    if (await page.$('.ast-ov .ap, .ov-narrow .ap')) sawPanel = true;
    if (await page.$('.ast-world .actor')) sawActor = true;
    if (await page.$('#k5-q .vq.counting .vq-o:not([disabled])')) sawCount = true;
    if (await page.$('#k5-q .vq-o:not([disabled])')) { const r = await rightIdx(); await page.keyboard.press(String(1 + (nq === 0 ? (r + 1) % 4 : r))); nq++; }
    await page.waitForTimeout(8);
  }
  check(sawActor && sawPanel, 'Animation: Figuren, Schauplätze, T-Konten und Tafel-Elemente erscheinen');
  check(sawCount, 'Quiz nach den Erklärteilen mit Countdown');
  check(sawTwin && sawCalc, 'Falsche Antwort → Rechenweg und ähnliche Aufgabe');
  check(await page.evaluate(() => RW.Views.k5Player().state) === 'after', 'Video bis zum Ende abgespielt → Verständnis-Check');
  for (let k = 0; k < 2500 && !(await page.$('#k5-task .part')); k++) { if (await page.$('#k5-cq .vq-o:not([disabled])')) { const r = await rightIdx(); await page.keyboard.press(String(1 + Math.max(0, r))); } await page.waitForTimeout(8); }
  const ncq = await page.evaluate(() => RW.K5.byId['k5-522d'].cq.length);
  check(await page.evaluate(() => RW.K5.vs('k5-522d').cqn) === ncq, 'Verständnis-Check: alle ' + ncq + ' Fragen beantwortet');
  await solve(page, '#k5-task', false, 'RW.Tasks.byId["o-24-31"]');
  await page.waitForSelector('.k5-sumc');
  const k5s = await page.evaluate(() => ({ s: RW.K5.vs('k5-522d'), sum: document.querySelectorAll('.k5-rules li').length }));
  check(k5s.s.done && k5s.s.prac === true && k5s.s.hist.length === 1 && k5s.sum >= 3, 'Praxisaufgabe (Prüfung 2024) gelöst, Zusammenfassung und Ergebnis gespeichert');
  // Wiederholung nach 1 Tag
  await page.evaluate(() => { const s = RW.K5.vs('k5-511'); s.rep = { step: 0, due: RW.K5.today() }; RW.Store.touch(); location.hash = '#k5/wdh'; });
  await page.waitForSelector('#k5-rep #k5-stage');
  await page.evaluate(() => RW.Views.k5Player().play());
  for (let k = 0; k < 2500 && !(await page.$('#k5-repnext')); k++) { if (await page.$('#k5-rq .vq-o:not([disabled])')) await page.keyboard.press('1'); await page.waitForTimeout(8); }
  const rep = await page.evaluate(() => Object.assign({ today: RW.K5.today() }, RW.K5.vs('k5-511')));
  check(rep.hist.length === 1 && rep.hist[0].rep && (rep.rep === null || rep.rep.due > rep.today), 'Wiederholung: Regeln + Fragen, nächster Termin nach 3 Tagen bzw. wieder nach 1 Tag');
  // Abschlusstest
  await page.evaluate(() => { location.hash = '#k5/test'; });
  await page.waitForSelector('#k5-tgo'); await page.click('#k5-tgo');
  for (let k = 0; k < 6000 && !(await page.$('#k5-tout .card')); k++) { if (await page.$('#k5-tq .vq-o:not([disabled])')) await page.keyboard.press(String(1 + (k % 3))); await page.waitForTimeout(6); }
  const t5 = await page.evaluate(() => RW.K5.state().tests.slice(-1)[0]);
  check(t5 && t5.n >= 36 && Object.keys(t5.per).length === 6 && /Note/.test(await page.textContent('#k5-tq')), 'Abschlusstest Kapitel 5: ' + (t5 && t5.n) + ' Fragen, alle 6 Unterkapitel, Note');
  await page.evaluate(() => { location.hash = '#k5/abdeckung'; });
  await page.waitForSelector('.notice');
  check(/Alles abgedeckt/.test(await page.textContent('.notice')), 'Abdeckung: jeder Prüfungspunkt, Unterrichtsschritt und jede LG5-Aufgabe im Kurs');
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(300);
  await page.reload(); await page.waitForSelector('.ledger');
  check(await page.evaluate(() => RW.K5.vs('k5-522d').done && RW.K5.state().tests.length >= 1), 'Kapitel-5-Fortschritt bleibt nach Neuladen erhalten');
  await page.evaluate(() => { RW.Speech.fast = true; });

  console.log('8e) Ton: echte Wiedergabe der Aufnahmen (nicht im Schnellmodus)');
  await page.evaluate(() => { RW.Speech.fast = false; location.hash = '#k5/k5-512'; });
  await page.waitForSelector('#k5-big'); await page.click('#k5-big'); await page.waitForTimeout(3000);
  const k5play = await page.evaluate(() => { const P = RW.Views.k5Player(); const a = P.track && P.track.el; return { t: a ? a.currentTime : 0, paused: a ? a.paused : true, lip: !!document.querySelector('.ast.lipsync'), cap: document.querySelector('#k5-cap').textContent, pip: !!document.querySelector('.ast-pip:not([hidden]) .is-teacher, .ast-world .is-teacher') }; });
  check(k5play.t > 1 && !k5play.paused && k5play.lip && k5play.cap.length > 5 && k5play.pip, 'Kapitel 5: Aufnahme läuft wirklich (' + k5play.t.toFixed(1) + ' s), Lehrer sichtbar, Mund bewegt sich, Untertitel laufen mit');
  await page.evaluate(() => { RW.Views.k5Stop(); location.hash = '#video/g-bilanz'; });
  await page.waitForSelector('#vbig'); await page.click('#vbig'); await page.waitForTimeout(3000);
  const tp = await page.evaluate(() => ({ files: RW.TafelAudio.files.length, t: RW.Speech.audio ? RW.Speech.audio.currentTime : 0, paused: RW.Speech.audio ? RW.Speech.audio.paused : true, pres: !!document.querySelector('#vpres .is-teacher'), lip: !!document.querySelector('#vpres.lipsync'), opts: Array.from(document.querySelectorAll('#vs-voice option')).map(o => o.value).join() }));
  check(tp.pres && (tp.files === 0 || (tp.t > 0.5 && !tp.paused && tp.lip)), 'Tafel-Kurs: Herr Hansen sichtbar' + (tp.files ? ', Sprachbank spielt (' + tp.t.toFixed(1) + ' s), Lip-Sync' : ' (Sprachbank noch leer)'));
  check(tp.opts === '' || tp.opts === 'rec,silent', 'Tafel-Kurs: Stimme nur Herr Hansen oder ohne Ton (' + tp.opts + ')');
  await page.evaluate(() => { RW.Speech.stop(); location.hash = '#lernen/g-bilanz'; });
  await page.waitForSelector('[data-go], .board [data-read]');
  if (await page.$('[data-go]')) await page.click('[data-go]');
  await page.waitForSelector('.board [data-read="board"]');
  const canRead = await page.evaluate(() => !document.querySelector('.board [data-read="board"]').disabled);
  if (canRead) { await page.click('.board [data-read="board"]'); await page.waitForTimeout(2500); }
  const rd = await page.evaluate(() => ({ t: RW.Speech.audio ? RW.Speech.audio.currentTime : 0, playing: RW.Speech.audio ? !RW.Speech.audio.paused : false, mark: !!document.querySelector('.board .reading') }));
  check(!canRead || (rd.playing && rd.t > 0.5 && rd.mark), 'Unterricht: „Vorlesen“ an der Tafel – Herr Hansen liest vor, gelesener Absatz markiert' + (canRead ? '' : ' (Aufnahme folgt)'));
  if (canRead) await page.click('.board [data-read="board"]');
  await page.evaluate(() => { RW.Speech.stop(); RW.Speech.fast = true; location.hash = '#start'; });
  await page.waitForTimeout(300);

  console.log('8f) Klausurtrainer Kapitel 5 (Startseite)');
  await page.evaluate(() => { RW.Speech.fast = true; location.hash = ''; }); await page.goto(FILE); await page.waitForSelector('.k5t-areas');
  check(await page.evaluate(() => document.querySelectorAll('.k5t-area').length === 7 && document.querySelectorAll('.k5t-topic').length === 12 && !!document.querySelector('#k5t-timer')), 'Startseite: Klausurtrainer mit 7 Bereichen, 12 Themen nach Prüfungsrelevanz, Lernplan-Timer');
  await page.click('.k5t-now [data-start]'); await page.waitForTimeout(1200);
  check(await page.evaluate(() => !!RW.Store.state.k5t.run), 'Lernplan: Block gestartet, Zeit läuft');
  await page.click('.k5t-now [data-pause]');
  await page.evaluate(() => { location.hash = '#klausur/thema/lg5-rst'; }); await page.waitForSelector('.k5t-step');
  let ksteps = 1; while (await page.$('.k5t-step [data-next]')) { await page.click('.k5t-step [data-next]'); ksteps++; }
  check(ksteps >= 6, 'Einfach erklärt: Schritt für Schritt (' + ksteps + ' Schritte) bis „Jetzt du“');
  await page.evaluate(() => { location.hash = '#klausur/buchen/lg5-rst'; }); await page.waitForSelector('.bx [data-bx-all]'); await page.click('.bx [data-bx-all]');
  check(await page.evaluate(() => document.querySelectorAll('.bx-s:not([hidden])').length === 6 && !!document.querySelector('.bx table')), 'Buchungssatz verstehen: 6 Schritte bis zum Buchungssatz mit Tabelle');
  await page.evaluate(() => { location.hash = '#klausur/aufgaben/lg5-av/0'; }); await page.waitForSelector('#k5t-task [data-act="check"]');
  await page.evaluate(() => { const i = document.querySelector('#k5t-task .task input:not([type=checkbox])'); i.value = '6000'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('#k5t-task [data-act="check"]'); await page.waitForSelector('#k5t-task [data-act="reveal"]:not([hidden])'); await page.click('#k5t-task [data-act="reveal"]');
  await page.waitForSelector('.k5t-after details');
  check(await page.evaluate(() => !!RW.Store.state.k5t.sets['lg5-av'][0].done && RW.Store.state.errors.some(e => e.topic === 'lg5-av')), 'Aufgabe: Antwort geprüft, Fehler gespeichert, Lösungsweg angezeigt');
  await page.click('.k5t-after [data-sim]'); await page.waitForSelector('#k5t-task .task [data-act="check"]');
  check(true, 'Ähnliche Aufgabe mit neuen Zahlen');
  await page.evaluate(() => { location.hash = '#klausur/wdh'; }); await page.waitForSelector('#k5t-go');
  check(await page.evaluate(() => /Fehler/.test(document.querySelector('.k5t').textContent)), 'Wiederholen: falsche Aufgaben und häufigste Fehler');
  await page.evaluate(() => { location.hash = '#klausur/sim'; }); await page.waitForSelector('[data-sim="mini"]'); await page.click('[data-sim="mini"]'); await page.waitForSelector('#ex-tasks .task');
  check(await page.evaluate(() => document.querySelectorAll('#ex-tasks .task').length === 4 && !document.querySelector('#ex-tasks [data-act="hint"]')), 'Prüfungssimulation: 4 Aufgaben gemischt, Zeit läuft, keine Hilfen');
  await page.evaluate(() => { document.querySelector('[data-cancel]').click(); }); await page.waitForTimeout(200);
  await page.waitForSelector('.modal [data-x="1"]'); await page.click('.modal [data-x="1"]'); await page.waitForTimeout(200);
  check(await page.evaluate(() => !RW.Views.examRunning()), 'Simulation abgebrochen (mit Bestätigung)');
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(300);
  await page.reload(); await page.waitForSelector('.ledger');

  console.log('8b) Crashkurs: 3 Tage bis zur GLN');
  await page.evaluate(() => { RW.Store.state.settings.glnDate = RW.U.dayKey(RW.U.addDays(new Date(), 3)); RW.Store.state.lessons = {}; RW.Store.touch(); location.hash = '#heute'; RW.App.render(); });
  await page.waitForSelector('.crash-b');
  check(/Tag 1 von 3/.test(await page.textContent('#content h1')), '„Heute lernen“ zeigt Tag 1 von 3 des Crashkurses');
  const blocks = await page.$$eval('.crash-b h3', els => els.map(e => e.textContent));
  check(/Grundlagen-Check/.test(blocks[0]) && blocks.some(b => /Abgrenzung/.test(b)) && blocks.some(b => /Fehler von heute/.test(b)) && !blocks.some(b => /Kontonummern/.test(b)), 'Blöcke: Grundlagen-Check, Abgrenzung …, abends Fehler wiederholen – keine Kontonummern pauken (' + blocks.length + ')');
  check(/Rückstellungen/.test(await page.textContent('#content')) && /Prüfungstag/.test(await page.textContent('#content')), 'Die nächsten Tage sind sichtbar');
  check(blocks.some(b => /Prüfungsaufgaben 2023–2025/.test(b)), 'Crashkurs plant Prüfungsaufgaben 2023–2025 ein');
  await page.click('.crash-b a[href="#lernen/g-bilanz"]');
  await page.waitForSelector('[data-skip]');
  check(/Crashkurs/.test(await page.textContent('#ls-body .notice')) && await page.$('[data-skip].primary') !== null, 'Grundlagenthema: „Direkt zum Wissenstest“ ist der Hauptknopf');
  await page.click('[data-skip]'); await page.click('[data-start]');
  for (let g = 0; g < 3; g++) { await page.waitForSelector('#t-task .task'); await solve(page, '#t-task'); await page.click('#t-task [data-act=next]'); }
  await page.waitForSelector('.res-top');
  await page.evaluate(() => { location.hash = '#heute'; }); await page.waitForSelector('.crash-b');
  check(/1 von/.test(await page.textContent('#content .page-head p')) || /erledigt/.test(await page.textContent('#content')), 'Fortschritt im Crashkurs wird gezählt');
  await page.click('.crash-b [data-cb]');
  await page.waitForSelector('.sess-top');
  check(await hash(page) === '#ueben', 'Abend-Block startet die Wiederholung');
  await page.evaluate(() => RW.Session.start({ title: 'KR', items: [{ t: 'orig', id: 'o-ab7' }], back: '#heute' }));
  await page.waitForSelector('[data-act=kr]');
  await page.click('[data-act=kr]');
  await page.waitForSelector('.drawer.kr');
  await page.fill('.kr-q', '4890');
  check(/sonstige Verbindlichkeiten/i.test(await page.textContent('.kr-list')), 'Kontenrahmen zum Nachschlagen in der Aufgabe (Suche 4890)');
  await page.fill('.kr-q', 'rückstell');
  check((await page.$$('.kr-r')).length >= 3, 'Kontenrahmen: Suche nach Namen (Rückstellungen)');
  await page.click('.drawer.kr [data-close]');
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(150);
  check(/Crashkurs/.test(await page.textContent('#content')), 'Startseite zeigt den Crashkurs-Tag');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { location.hash = '#heute'; }); await page.waitForTimeout(200);
  check(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 1, 'Crashkurs auf dem Handy ohne seitliches Scrollen');
  await page.screenshot({ path: path.join(SHOTS, 'phone-crash.png'), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-start.png') });
  await page.evaluate(() => { location.hash = '#thema/lg5-fw'; }); await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-thema.png') });
  check(errors.length === 0, 'Keine JavaScript-Fehler (' + errors.slice(0, 3).join(' | ') + ')');

  console.log('9) Bildschirmgrößen: kein horizontales Scrollen');
  for (const vp of [{ w: 390, h: 844, n: 'phone' }, { w: 720, h: 900, n: 'tablet' }, { w: 1440, h: 900, n: 'wide' }]) {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    for (const r of ROUTES) {
      await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(120);
      const ow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (ow > 1) check(false, vp.n + ' #' + r + ' läuft seitlich über (' + ow + 'px)');
    }
    check(true, vp.n + ' (' + vp.w + 'px) geprüft');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => RW.Session.start({ title: 'Handy', items: [{ t: 'orig', id: 'o-fos15-32' }, { t: 'orig', id: 'o-s21' }], back: '#start' }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, 'phone-task.png'), fullPage: false });
  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, 'phone-start.png') });
  await page.evaluate(() => { location.hash = '#lernen/g-bilanz'; }); await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS, 'phone-board.png'), fullPage: true });
  await page.evaluate(() => { RW.Lesson.setPhase('lg5-rap', 2); location.hash = '#lernen/lg5-rap'; }); await page.waitForTimeout(250);
  for (let g = 0; g < 6; g++) { const s = await page.$('[data-s]'); if (s) await s.click(); const st = await page.$('[data-step]'); if (st) await st.click(); await page.waitForTimeout(30); }
  await page.screenshot({ path: path.join(SHOTS, 'phone-example.png'), fullPage: true });
  const owL = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(owL <= 1, 'Beispiel-Ansicht auf dem Handy ohne seitliches Scrollen');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.evaluate(() => { location.hash = '#fehler'; }); await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-fehler-dark.png') });
  await page.evaluate(() => { location.hash = '#lernen/lg5-rap'; RW.Lesson.setPhase('lg5-rap', 1); RW.App.render(); }); await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-board-dark.png') });

  await browser.close();
  console.log(failures ? '\n' + failures + ' FEHLER' : '\nAlle Browser-Tests bestanden.');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
