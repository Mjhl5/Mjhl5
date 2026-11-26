/* RW GLN Coach – Automatische Korrektur
 * Prüft Buchungssätze fachlich (nicht nach Antworttext): Reihenfolge egal, mehrere Zeilen pro Konto
 * werden zusammengefasst, Alternativlösungen und „keine Buchung“ werden erkannt, Personenkonten (440xx)
 * zählen wie 4400. Fehler werden klassifiziert (Soll/Haben, Kontonummer, Konto, Betrag, USt …). */
(function (RW) {
  'use strict';
  const U = RW.U, A = RW.Accounts;
  const SIDE = { S: 'Soll', H: 'Haben' };
  const TAX = { '2600': 1, '4800': 1, '2604': 1 };

  const ERROR_TYPES = {
    seite: 'Soll und Haben vertauscht',
    kontonummer: 'Kontonummer vertippt (Ziffer daneben)',
    konto: 'Falsches Konto gewählt',
    betrag: 'Rechen- oder Betragsfehler',
    ust: 'Umsatzsteuer/Vorsteuer vergessen oder falsch',
    bruttonetto: 'Brutto und Netto verwechselt',
    fehlende_zeile: 'Buchungssatz unvollständig',
    zu_viel: 'Überflüssige Buchungszeile',
    unausgeglichen: 'Soll-Summe ≠ Haben-Summe',
    keine_buchung: '„Keine Buchung“ falsch eingeschätzt',
    geschaeftsfall: 'Geschäftsfall nicht verstanden',
    vorzeichen: 'Gewinn/Verlust (Vorzeichen) verwechselt',
    rundung: 'Rundungsfehler',
    formel: 'Formel/Rechenweg falsch',
    prinzip: 'Bewertungsprinzip falsch',
    begriff: 'Fachbegriff/Regel nicht sicher',
    leer: 'Keine Antwort'
  };

  function normLines(answer) {
    const out = [];
    (answer && answer.lines || []).forEach(function (l) {
      const k = A.parseNr(l.k);
      const b = U.parseNum(l.b);
      const s = l.s === 'H' ? 'H' : 'S';
      if (!k && (isNaN(b) || b === 0)) return; // leere Zeile
      out.push({ s: s, k: k, kc: A.canonical(k), b: isNaN(b) ? NaN : Math.abs(b) });
    });
    return out;
  }
  function aggregate(lines) {
    const m = {};
    lines.forEach(function (l) {
      const key = l.s + '|' + A.canonical(l.k);
      m[key] = U.r2((m[key] || 0) + (isNaN(l.b) ? 0 : l.b));
    });
    return m;
  }
  function solLines(alt) { return alt.map(function (x) { return { s: x[0], k: x[1], kc: A.canonical(x[1]), b: x[2] }; }); }
  function sameMaps(a, b, tol) {
    const ka = Object.keys(a).filter(function (k) { return Math.abs(a[k]) > tol; });
    const kb = Object.keys(b).filter(function (k) { return Math.abs(b[k]) > tol; });
    if (ka.length !== kb.length) return false;
    return ka.every(function (k) { return b[k] !== undefined && Math.abs(a[k] - b[k]) <= tol; });
  }
  function netMap(agg) {
    const n = {};
    Object.keys(agg).forEach(function (key) {
      const p = key.split('|');
      n[p[1]] = U.r2((n[p[1]] || 0) + (p[0] === 'S' ? agg[key] : -agg[key]));
    });
    return n;
  }
  function digitDiff(a, b) {
    if (!a || !b || a.length !== b.length) return 99;
    let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
    return d;
  }
  function near(x, y, tol) { return !isNaN(x) && Math.abs(x - y) <= tol; }

  /** Diagnose einer Nutzerlösung gegen eine erwartete Lösung. */
  function diagnose(user, alt, tol) {
    const exp = solLines(alt);
    const ua = aggregate(user);
    // Nutzer-Aggregat als Liste
    const uList = Object.keys(ua).map(function (key) { const p = key.split('|'); return { s: p[0], k: p[1], b: ua[key], used: false }; });
    const ea = aggregate(exp);
    const eList = Object.keys(ea).map(function (key) { const p = key.split('|'); return { s: p[0], k: p[1], b: ea[key], done: false }; });
    const issues = []; let earned = 0;
    // Pass 1: gleiches Konto, gleiche Seite
    eList.forEach(function (e) {
      const u = uList.find(function (x) { return !x.used && x.s === e.s && x.k === e.k; });
      if (!u) return;
      u.used = true; e.done = true; earned += 0.5;
      if (near(u.b, e.b, tol)) { earned += 0.5; return; }
      const types = ['betrag'];
      if (near(u.b, e.b * 1.19, tol * 2) || near(u.b, e.b / 1.19, tol * 2)) types.push('bruttonetto');
      if (TAX[e.k]) types.push('ust');
      issues.push({ types: types, k: e.k, s: e.s,
        hint: 'Beim Konto ' + e.k + ' (' + SIDE[e.s] + ') stimmt der Betrag nicht (bei dir ' + U.eur(u.b) + ').',
        reveal: 'Beim Konto ' + A.label(e.k) + ' gehören ' + U.eur(e.b) + ' ins ' + SIDE[e.s] + ' (bei dir ' + U.eur(u.b) + ').' });
    });
    // Pass 2: gleiches Konto, andere Seite
    eList.forEach(function (e) {
      if (e.done) return;
      const u = uList.find(function (x) { return !x.used && x.s !== e.s && x.k === e.k; });
      if (!u) return;
      u.used = true; e.done = true;
      if (near(u.b, e.b, tol)) earned += 0.5;
      issues.push({ types: ['seite'], k: e.k, s: e.s,
        hint: 'Das Konto ' + e.k + ' steht bei dir im ' + SIDE[u.s] + ' – überlege, ob es zu- oder abnimmt.',
        reveal: A.label(e.k) + ' gehört ins ' + SIDE[e.s] + ', nicht ins ' + SIDE[u.s] + '. ' + A.sideReason(e.k, e.s) });
    });
    // Pass 3: gleiche Seite, gleicher Betrag, anderes Konto
    eList.forEach(function (e) {
      if (e.done) return;
      const u = uList.find(function (x) { return !x.used && x.s === e.s && near(x.b, e.b, tol); });
      if (!u) return;
      u.used = true; e.done = true; earned += 0.5;
      const dd = digitDiff(u.k, e.k);
      const t = dd === 1 ? 'kontonummer' : 'konto';
      const types = [t]; if (TAX[e.k]) types.push('ust');
      issues.push({ types: types, k: e.k, s: e.s,
        hint: t === 'kontonummer' ? 'Im ' + SIDE[e.s] + ' ist bei ' + u.k + ' eine Ziffer falsch – vergleiche genau mit dem Kontenrahmen.' : 'Im ' + SIDE[e.s] + ' ist das Konto ' + u.k + ' (' + A.name(u.k) + ') nicht passend.',
        reveal: 'Statt ' + u.k + ' (' + A.name(u.k) + ') gehört ' + A.label(e.k) + ' ins ' + SIDE[e.s] + '.' });
    });
    // Pass 4: gleiche Seite, anderes Konto, anderer Betrag (Paarung nach Reihenfolge)
    eList.forEach(function (e) {
      if (e.done) return;
      const u = uList.find(function (x) { return !x.used && x.s === e.s && !TAX[x.k] === !TAX[e.k]; });
      if (!u) return;
      u.used = true; e.done = true;
      const types = [digitDiff(u.k, e.k) === 1 ? 'kontonummer' : 'konto', 'betrag'];
      issues.push({ types: types, k: e.k, s: e.s,
        hint: 'Im ' + SIDE[e.s] + ' stimmen bei ' + u.k + ' Konto und Betrag nicht.',
        reveal: 'Im ' + SIDE[e.s] + ' gehört ' + A.label(e.k) + ' mit ' + U.eur(e.b) + ' hin (bei dir ' + u.k + ' mit ' + U.eur(u.b) + ').' });
    });
    // fehlende Zeilen
    eList.forEach(function (e) {
      if (e.done) return;
      const types = ['fehlende_zeile']; if (TAX[e.k]) types.push('ust');
      issues.push({ types: types, k: e.k, s: e.s,
        hint: TAX[e.k] ? 'Denk an die Steuer – im ' + SIDE[e.s] + ' fehlt eine Zeile.' : 'Im ' + SIDE[e.s] + ' fehlt noch ein Konto.',
        reveal: 'Es fehlt: ' + SIDE[e.s] + ' ' + A.label(e.k) + ' ' + U.eur(e.b) + '.' });
    });
    // überflüssige Zeilen
    let penalty = 0;
    uList.forEach(function (u) {
      if (u.used || u.b === 0) return;
      penalty += 0.5;
      issues.push({ types: ['zu_viel'], k: u.k, s: u.s,
        hint: 'Die Zeile ' + SIDE[u.s] + ' ' + u.k + ' gehört nicht in diesen Buchungssatz.',
        reveal: 'Überflüssig: ' + SIDE[u.s] + ' ' + A.label(u.k) + ' ' + U.eur(u.b) + '.' });
    });
    const sumS = U.sum(user.filter(function (l) { return l.s === 'S'; }), function (l) { return isNaN(l.b) ? 0 : l.b; });
    const sumH = U.sum(user.filter(function (l) { return l.s === 'H'; }), function (l) { return isNaN(l.b) ? 0 : l.b; });
    if (Math.abs(sumS - sumH) > tol) issues.push({ types: ['unausgeglichen'], hint: 'Soll-Summe (' + U.eur(sumS) + ') und Haben-Summe (' + U.eur(sumH) + ') sind nicht gleich.', reveal: 'Soll-Summe (' + U.eur(sumS) + ') und Haben-Summe (' + U.eur(sumH) + ') müssen gleich sein.' });
    const score = U.clamp((earned - penalty) / Math.max(eList.length, 1), 0, 1);
    if (score < 0.34) issues.push({ types: ['geschaeftsfall'], hint: 'Lies den Geschäftsfall noch einmal: Was passiert wirklich? Welche Werte nehmen zu, welche ab?', reveal: '' });
    return { score: score, issues: issues };
  }

  function checkBooking(part, answer) {
    const tol = part.tol || 0.011;
    const user = normLines(answer);
    const alts = part.sol;
    const noneExpected = alts.some(function (a) { return a.length === 0; });
    const res = { correct: false, score: 0, types: [], issues: [], equivalent: false };
    if (answer && answer.none) {
      if (noneExpected) { res.correct = true; res.score = 1; return res; }
      res.types = ['keine_buchung']; res.issues = [{ types: ['keine_buchung'], hint: 'Hier ist sehr wohl eine Buchung nötig.', reveal: 'Hier muss gebucht werden.' }];
      return res;
    }
    if (user.length === 0) { res.types = noneExpected ? ['keine_buchung'] : ['leer']; res.issues = [{ types: res.types, hint: noneExpected ? 'Kreuze „Keine Buchung nötig“ an, wenn nichts zu buchen ist.' : 'Trage mindestens eine Soll- und eine Haben-Zeile ein.', reveal: '' }]; return res; }
    if (user.some(function (l) { return !l.k; })) { res.types = ['konto']; res.issues = [{ types: ['konto'], hint: 'In einer Zeile fehlt die Kontonummer.', reveal: 'Jede Zeile braucht eine Kontonummer.' }]; }
    const ua = aggregate(user);
    for (let i = 0; i < alts.length; i++) {
      if (alts[i].length && sameMaps(ua, aggregate(solLines(alts[i])), tol)) { res.correct = true; res.score = 1; res.alt = i; res.issues = []; res.types = []; return res; }
    }
    if (part.net) {
      const un = netMap(ua);
      for (let j = 0; j < alts.length; j++) {
        if (alts[j].length && sameMaps(un, netMap(aggregate(solLines(alts[j]))), tol)) {
          res.correct = true; res.score = 1; res.alt = j; res.equivalent = true; res.issues = []; res.types = []; return res;
        }
      }
    }
    if (noneExpected) { res.types = ['keine_buchung']; res.issues = [{ types: ['keine_buchung'], hint: 'Überlege, ob hier überhaupt gebucht werden muss.', reveal: 'Hier ist keine Buchung nötig.' }]; return res; }
    let best = null;
    alts.forEach(function (alt, i) { if (!alt.length) return; const d = diagnose(user, alt, tol); d.alt = i; if (!best || d.score > best.score) best = d; });
    res.score = best.score; res.alt = best.alt;
    res.issues = res.issues.concat(best.issues);
    const set = {}; res.issues.forEach(function (is) { is.types.forEach(function (t) { set[t] = 1; }); });
    res.types = Object.keys(set);
    return res;
  }

  function checkNumber(part, input) {
    const tol = part.tol === undefined ? 0.011 : part.tol;
    const v = U.parseNum(input);
    const a = part.answer;
    if (isNaN(v)) return { correct: false, score: 0, types: ['leer'], issues: [{ types: ['leer'], hint: 'Gib eine Zahl ein (z. B. 1.234,56).', reveal: '' }] };
    if (near(v, a, tol) || (part.abs && near(Math.abs(v), Math.abs(a), tol))) return { correct: true, score: 1, types: [], issues: [] };
    if (a !== 0 && near(v, -a, tol)) return { correct: false, score: 0.5, types: ['vorzeichen'], issues: [{ types: ['vorzeichen'], hint: 'Der Betrag stimmt, aber das Vorzeichen nicht.', reveal: 'Richtig: ' + U.num(a, part.dec === undefined ? 2 : part.dec) + '.' }] };
    const rtol = Math.max(tol * 6, Math.abs(a) * 0.0005);
    if (near(v, a, rtol)) return { correct: false, score: 0.75, types: ['rundung'], issues: [{ types: ['rundung'], hint: 'Fast richtig – prüfe das Runden (kaufmännisch auf 2 Nachkommastellen).', reveal: 'Exakt: ' + U.num(a, part.dec === undefined ? 2 : part.dec) + '.' }] };
    const types = ['betrag'];
    if (a && (near(v, a * 1.19, tol * 3) || near(v, a / 1.19, tol * 3))) types.push('bruttonetto');
    if (part.formula) types.push('formel');
    return { correct: false, score: 0, types: types, issues: [{ types: types, hint: part.hintWrong || 'Der Wert stimmt nicht. Prüfe deinen Rechenweg Schritt für Schritt.', reveal: 'Richtig: ' + U.num(a, part.dec === undefined ? 2 : part.dec) + (part.unit ? ' ' + part.unit : '') + '.' }] };
  }

  function checkChoice(part, input) {
    const want = Array.isArray(part.answer) ? part.answer.slice().sort() : [part.answer];
    const got = (Array.isArray(input) ? input : (input === undefined || input === null || input === '' ? [] : [+input])).map(Number).sort();
    if (!got.length) return { correct: false, score: 0, types: ['leer'], issues: [{ types: ['leer'], hint: 'Wähle eine Antwort.', reveal: '' }] };
    const ok = want.length === got.length && want.every(function (x, i) { return x === got[i]; });
    if (ok) return { correct: true, score: 1, types: [], issues: [] };
    let score = 0;
    if (want.length > 1) { const hit = got.filter(function (g) { return want.indexOf(g) >= 0; }).length; const wrong = got.length - hit; score = U.clamp((hit - wrong) / want.length, 0, 1); }
    const types = [part.errType || 'begriff'];
    const rev = want.map(function (i) { return part.options[i]; }).join(' · ');
    const ww = part.wrongWhy && got.length === 1 ? part.wrongWhy[got[0]] : '';
    return { correct: false, score: score, types: types, issues: [{ types: types, hint: ww || part.hintWrong || 'Noch nicht richtig – lies die Antworten genau.', reveal: 'Richtig: ' + rev + (part.why ? ' – ' + part.why : '') }] };
  }

  /** Freitext: Schlüsselbegriffe (mit Synonymen) zählen. keywords: [[synonym1, synonym2], …] */
  function checkText(part, input) {
    const t = ' ' + U.norm(input) + ' ';
    if (t.trim().length < 3) return { correct: false, score: 0, types: ['leer'], issues: [{ types: ['leer'], hint: 'Schreib deine Antwort in ganzen Sätzen.', reveal: '' }], found: [], missing: part.keywords.map(function (k) { return k[0]; }) };
    const found = [], missing = [];
    part.keywords.forEach(function (group) {
      const hit = group.some(function (w) { return t.indexOf(U.norm(w)) >= 0; });
      (hit ? found : missing).push(group[0]);
    });
    const need = part.need || part.keywords.length;
    const score = U.clamp(found.length / need, 0, 1);
    const correct = found.length >= need;
    return { correct: correct, score: score, types: correct ? [] : [part.errType || 'begriff'], found: found, missing: missing,
      issues: correct ? [] : [{ types: [part.errType || 'begriff'], hint: 'Es fehlen noch wichtige Begriffe (' + missing.length + ').', reveal: 'Wichtig wären: ' + missing.join(', ') + (part.model ? '. Musterantwort: ' + part.model : '') }] };
  }

  /** Tabelle (z. B. Durchschnittsbewertung): nur Zellen mit "answer" werden geprüft. */
  function checkGrid(part, input) {
    let total = 0, right = 0; const wrong = [];
    part.rows.forEach(function (row, ri) {
      row.cells.forEach(function (c, ci) {
        if (c.answer === undefined) return;
        total++;
        const v = U.parseNum(input && input[ri + ':' + ci]);
        if (near(v, c.answer, c.tol || 0.011)) right++; else wrong.push(row.label + ' / ' + part.cols[ci] + ': ' + U.num(c.answer, c.dec === undefined ? 2 : c.dec));
      });
    });
    const score = total ? right / total : 0;
    const correct = right === total;
    return { correct: correct, score: score, types: correct ? [] : ['betrag'], issues: correct ? [] : [{ types: ['betrag'], hint: (total - right) + ' von ' + total + ' Feldern stimmen noch nicht.', reveal: 'Richtig wäre: ' + wrong.join(' · ') }] };
  }

  function check(part, input) {
    switch (part.type) {
      case 'booking': return checkBooking(part, input);
      case 'number': return checkNumber(part, input);
      case 'choice': return checkChoice(part, input);
      case 'text': return checkText(part, input);
      case 'grid': return checkGrid(part, input);
      default: return { correct: false, score: 0, types: [], issues: [] };
    }
  }
  /** Lösung eines Teils als lesbarer Text */
  function solutionText(part) {
    if (part.type === 'booking') {
      const alt = part.sol[0];
      if (!alt.length) return 'Keine Buchung nötig.';
      const S = alt.filter(function (l) { return l[0] === 'S'; }).map(function (l) { return l[1] + ' ' + U.num(l[2]); });
      const H = alt.filter(function (l) { return l[0] === 'H'; }).map(function (l) { return l[1] + ' ' + U.num(l[2]); });
      return S.join(' / ') + ' an ' + H.join(' / ');
    }
    if (part.type === 'number') return U.num(part.answer, part.dec === undefined ? 2 : part.dec) + (part.unit ? ' ' + part.unit : '');
    if (part.type === 'choice') return (Array.isArray(part.answer) ? part.answer : [part.answer]).map(function (i) { return part.options[i]; }).join(' · ');
    if (part.type === 'text') return part.model || part.keywords.map(function (k) { return k[0]; }).join(', ');
    if (part.type === 'grid') return 'siehe Tabelle';
    return '';
  }
  /** Maximale Punkte eines Teils (Prüfungsmodus) */
  function points(part) {
    if (part.points) return part.points;
    if (part.type === 'booking') { const n = part.sol[0].length; return n ? Math.max(1, n * 0.5) : 1; }
    if (part.type === 'grid') { let n = 0; part.rows.forEach(function (r) { r.cells.forEach(function (c) { if (c.answer !== undefined) n++; }); }); return Math.max(1, Math.round(n * 0.25 * 2) / 2); }
    if (part.type === 'text') return part.need || 1;
    return 1;
  }

  RW.Checker = { check: check, checkBooking: checkBooking, checkNumber: checkNumber, checkChoice: checkChoice, checkText: checkText, checkGrid: checkGrid, solutionText: solutionText, points: points, ERROR_TYPES: ERROR_TYPES, SIDE: SIDE };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
