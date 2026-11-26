// Browser-Test der fertigen Datei: node tests/e2e.js  (Screenshots in tests/shots/)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FILE = 'file://' + path.join(__dirname, '..', 'dist', 'RW-GLN-Coach.html');
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
const ROUTES = ['start', 'heute', 'grundlagen', 'lg5', 'thema/lg5-fw', 'thema/g-bilanz', 'buchung', 'aufgaben', 'karten', 'fehler', 'gln', 'tutor', 'plan', 'optionen', 'ueben'];
let failures = 0;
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

  await page.evaluate(() => { location.hash = '#start'; }); await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-start.png') });
  await page.evaluate(() => { location.hash = '#thema/lg5-fw'; }); await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-thema.png') });
  check(errors.length === 0, 'Keine JavaScript-Fehler (' + errors.slice(0, 3).join(' | ') + ')');

  console.log('8) Bildschirmgrößen: kein horizontales Scrollen');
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
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.evaluate(() => { location.hash = '#fehler'; }); await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-fehler-dark.png') });

  await browser.close();
  console.log(failures ? '\n' + failures + ' FEHLER' : '\nAlle Browser-Tests bestanden.');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
