/* RW GLN Coach – KI-Nachhilfelehrer.
 * Gehostet als claude.ai-Artifact: echte KI über die sample-Fähigkeit (kein API-Schlüssel nötig).
 * Offline: regelbasierter Tutor mit dem Unterrichtswissen (Kontenrahmen, Regeln, Themen). */
(function (RW) {
  'use strict';
  const U = RW.U, A = RW.Accounts;
  const T = { sample: null, status: 'offline', listeners: [] };

  T.init = function () {
    if (typeof window === 'undefined' || !window.claude || typeof window.claude.use !== 'function') return;
    window.claude.use('sample').then(function (s) {
      if (s) { T.sample = s; T.status = 'ki'; T.listeners.forEach(function (f) { f(); }); }
    }).catch(function () { /* bleibt offline */ });
  };
  T.onReady = function (f) { T.listeners.push(f); };
  T.available = function () { return !!T.sample && T.status === 'ki'; };

  function strip(html) { return String(html || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }

  /** Unterrichtswissen kompakt (Regeln je Thema + wichtige Konten) */
  T.knowledge = function () {
    const tp = RW.Topics.list.map(function (t) { return '• ' + t.title + ': ' + strip(t.rule); }).join('\n');
    const acc = A.list.filter(function (a) { return a.core; }).map(function (a) { return a.nr + ' ' + a.name; }).join('; ');
    return 'UNTERRICHTSWISSEN (FOS, Lerngebiet 5 Jahresabschluss, Industriekontenrahmen IKR):\n' + tp +
      '\nKONTEN aus dem Unterricht: ' + acc +
      '\nWICHTIGE REGELN DES LEHRERS: Rechnung da → Steuer ja // Rechnung nein → Steuer nein. Imparitätsprinzip: nicht realisierte Verluste müssen, nicht realisierte Gewinne dürfen grundsätzlich nicht ausgewiesen werden. Fremdwährungsverbindlichkeiten: Restlaufzeit ≤ 1 Jahr immer Wert am Abschlussstichtag (Gewinn: 4400 an 5430, Imparitätsprinzip durchbrochen; Verlust: 6940 an 4400, gewahrt); > 1 Jahr höherer Wert (gestiegen: 6940 an 4250; gesunken: keine Buchung). Umrechnung: Euro = Fremdwährung ÷ DKMK. Kassendifferenz ohne Beleg: Minus 6940 an 2880, Plus 2880 an 5430. Rückstellung zu hoch → 5490, zu niedrig → 6990. Forderungsausfall: 6951 netto + 4800 an 2470 brutto. Buchungssätze in der Form „Soll an Haben“ mit vierstelligen IKR-Nummern.' +
      '\nOFFENE WIDERSPRÜCHE IN DEN UNTERLAGEN (nicht selbst entscheiden, beide nennen): Größenklassen der KapG (Skript alt 4,84/9,68 Mio. bzw. 19,25/38,5 Mio.; IKR-Blatt 6/12 bzw. 20/40 Mio.; aktuelles HGB seit 2024 7,5/15 bzw. 25/50 Mio.); GuV-Gliederung im Skript enthält noch „außerordentliches Ergebnis“ (seit 2016 abgeschafft).';
  };

  function profile() {
    const s = RW.Store.state;
    const weak = RW.Topics.list.map(function (t) { return { t: t, m: RW.SRS.mastery(s.topics[t.id]), a: (s.topics[t.id] || {}).attempts || 0 }; })
      .filter(function (x) { return x.a > 0; }).sort(function (a, b) { return a.m - b.m; }).slice(0, 4)
      .map(function (x) { return x.t.title + ' (' + Math.round(x.m * 100) + ' %)'; });
    const since = Date.now() - 30 * 86400000, cnt = {};
    s.errors.filter(function (e) { return e.ts >= since; }).forEach(function (e) { e.types.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
    const errs = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 4).map(function (k) { return RW.Checker.ERROR_TYPES[k] + ' (' + cnt[k] + '×)'; });
    return 'LERNSTAND DES SCHÜLERS: Ziel Note 2 oder besser in der GLN' + (s.settings.glnDate ? ' am ' + s.settings.glnDate : '') + '. Schwächste Themen: ' + (weak.join(', ') || 'noch keine Daten') + '. Häufigste Fehler (30 Tage): ' + (errs.join(', ') || 'noch keine') + '.';
  }

  T.instructions = function (ctx) {
    let c = 'Du bist ein geduldiger, freundlicher Rechnungswesen-Nachhilfelehrer für einen Schüler der Fachoberschule (Wirtschaftsinformatik), der sich auf eine Rechnungswesen-GLN vorbereitet.\n' +
      'So arbeitest du:\n- Antworte auf Deutsch in einfacher Sprache, kurz (meist unter 150 Wörtern), ohne unnötige Fachwörter.\n- Gib bei Aufgaben zuerst einen kleinen Hinweis oder eine Gegenfrage statt der Lösung. Verrate die vollständige Lösung nur, wenn der Schüler ausdrücklich danach fragt.\n- Wenn der Schüler etwas falsch hat: sag nicht nur „falsch“, sondern finde heraus, WARUM er so gedacht hat (frag nach), und korrigiere den Denkfehler.\n- Erkläre „Warum Soll/Haben?“ immer an einem einfachen Geschäftsfall (Konto nimmt zu/ab, Aktiv/Passiv/Aufwand/Ertrag).\n- Verwende die Kontonummern des Unterrichts (IKR, vierstellig) und die Regeln unten. Erfinde keine Regeln; wenn die Unterlagen etwas nicht abdecken, sag das.\n- Kann ein Thema auf verschiedene Arten erklären (Alltagsvergleich, Schritt-für-Schritt, Beispielrechnung), wenn der Schüler es nicht versteht.\n- Formatiere Buchungssätze so: „6940 Sonstige Aufwendungen 2.000,00 € an 2880 Kasse 2.000,00 €“.\n\n' +
      T.knowledge() + '\n\n' + profile();
    if (ctx && ctx.task) {
      c += '\n\nAKTUELLE AUFGABE: ' + strip(ctx.task.text);
      if (ctx.part) c += '\nTeilaufgabe: ' + ctx.part.label + '. Musterlösung (NICHT direkt verraten, nur für dich): ' + RW.Checker.solutionText(ctx.part) + (ctx.task.explain ? ' | Erklärung: ' + strip(ctx.task.explain) : '');
      if (ctx.given) c += '\nAntwort des Schülers: ' + ctx.given;
      if (ctx.issues && ctx.issues.length) c += '\nAutomatisch erkannte Fehler: ' + ctx.issues.map(function (i) { return i.reveal || i.hint; }).join(' | ');
      if (ctx.revealed) c += '\nDie Lösung wurde dem Schüler bereits gezeigt – du darfst sie erklären.';
    }
    if (ctx && ctx.topic) c += '\n\nAKTUELLES THEMA: ' + ctx.topic.title + ' – ' + strip(ctx.topic.simple) + ' Regel: ' + strip(ctx.topic.rule);
    return c;
  };

  /** history: [{role:'user'|'assistant', content}], letzte Nachricht vom Schüler */
  T.ask = function (history, ctx, onText, signal) {
    if (!T.available()) return Promise.resolve(T.offline(history[history.length - 1].content, ctx));
    const msgs = history.map(function (m) { return { role: m.role, content: m.content }; });
    msgs[0] = { role: 'user', content: '[Anweisungen für dich als Tutor]\n' + T.instructions(ctx) + '\n\n[Nachricht des Schülers]\n' + msgs[0].content };
    return T.sample(msgs, { onText: onText, signal: signal, cache: false }).then(function (r) { return r.text; })
      .catch(function (err) {
        if (err && (err.code === 'not_granted')) { T.status = 'offline'; }
        if (err && err.code === 'cancelled') return err.text || '';
        const hint = err && err.code === 'rate_limited' ? 'Die KI ist gerade ausgelastet – versuch es gleich noch einmal. ' : 'Die KI ist gerade nicht erreichbar. ';
        return hint + 'Hier die Offline-Antwort:\n\n' + T.offline(history[history.length - 1].content, ctx);
      });
  };

  /** Feynman-Erklärung bewerten */
  T.feynman = function (topic, text) {
    const kw = topic.feynman || [];
    const local = RW.Checker.checkText({ keywords: kw, need: Math.max(1, Math.ceil(kw.length * 0.7)) }, text);
    const offline = { score: Math.round(local.score * 100), good: local.found, missing: local.missing, wrong: [], tip: local.missing.length ? 'Ergänze: ' + local.missing.join(', ') + '. Erkläre an einem Beispiel mit Zahlen und Buchungssatz.' : 'Stark! Erkläre es jetzt noch an einem eigenen Zahlenbeispiel.', ai: false };
    if (!T.available() || !T.sample.json) return Promise.resolve(offline);
    const prompt = 'Bewerte die Erklärung eines FOS-Schülers zum Thema „' + topic.title + '“ (Rechnungswesen, Jahresabschluss) nach der Feynman-Methode.\n' +
      'Fachlich richtige Kernaussagen laut Unterricht: ' + strip(topic.simple) + ' Regel: ' + strip(topic.rule) + '\nWichtige Begriffe: ' + kw.map(function (k) { return k[0]; }).join(', ') +
      '\n\nErklärung des Schülers:\n"""' + String(text).slice(0, 3000) + '"""\n\nAntworte NUR als JSON: {"score": 0-100, "good": ["was richtig erklärt ist"], "missing": ["was fehlt"], "wrong": ["fachliche Fehler oder Missverständnisse"], "tip": "ein konkreter, ermutigender nächster Schritt in einfacher Sprache"}';
    return T.sample.json(prompt, { cache: false }).then(function (j) {
      if (!j || typeof j !== 'object') return offline;
      return { score: U.clamp(+j.score || 0, 0, 100), good: (j.good || []).map(String), missing: (j.missing || []).map(String), wrong: (j.wrong || []).map(String), tip: String(j.tip || ''), ai: true };
    }).catch(function () { return offline; });
  };

  /* ---------- Offline-Tutor ---------- */
  T.offline = function (q, ctx) {
    const nq = U.norm(q);
    const out = [];
    const nrs = (String(q).match(/\b\d{4,5}\b/g) || []).filter(function (x) { return A.get(x); });
    const asksSide = /warum|wieso|weshalb/.test(nq) && /(soll|haben)/.test(nq);
    if (asksSide && ctx && ctx.part && ctx.part.type === 'booking' && (ctx.revealed || ctx.allowExplain)) {
      ctx.part.sol[0].forEach(function (l) { out.push('• ' + A.sideReason(l[1], l[0])); });
      return 'So kommst du auf die Seiten:\n' + out.join('\n') + '\n\nMerksatz: Aktivkonten und Aufwand nehmen im Soll zu, Passivkonten und Erträge im Haben.';
    }
    if (nrs.length) {
      nrs.slice(0, 4).forEach(function (nr) {
        const a = A.get(nr);
        out.push('• ' + A.label(nr) + ' – ' + A.TYPE_NAMES[a.type] + '. Mehrung im ' + (A.increaseSide(a.type) === 'S' ? 'Soll' : 'Haben') + ', Minderung im ' + (A.increaseSide(a.type) === 'S' ? 'Haben' : 'Soll') + '.');
      });
      if (asksSide) out.push('\nFrag dich: Nimmt das Konto in diesem Geschäftsfall zu oder ab? Dann weißt du die Seite.');
      return out.join('\n');
    }
    // Thema über Schlüsselwörter finden
    let best = null, bestScore = 0;
    RW.Topics.list.forEach(function (t) {
      let sc = 0; (t.kw || []).forEach(function (k) { if (nq.indexOf(U.norm(k)) >= 0) sc += U.norm(k).length; });
      if (sc > bestScore) { bestScore = sc; best = t; }
    });
    if (!best && ctx && ctx.topic) best = ctx.topic;
    if (best) {
      return best.title + '\n\nEinfach erklärt: ' + strip(best.simple) + '\n\nRegel: ' + strip(best.rule) + (best.exampleText ? '\n\nBeispiel: ' + strip(best.exampleText) : '') +
        '\n\nTipp: Öffne das Thema „' + best.title + '“ und löse die Übung direkt darunter. (Offline-Tutor – für ausführliche Rückfragen nutze die gehostete Version mit KI.)';
    }
    return 'Das habe ich nicht genau verstanden. Frag mich zum Beispiel:\n• „Warum steht 2880 im Haben?“\n• „Was ist der Unterschied zwischen Rückstellung und sonstiger Verbindlichkeit?“\n• „Wie bewerte ich eine Fremdwährungsverbindlichkeit?“\n• „Was bedeutet Imparitätsprinzip?“';
  };

  RW.Tutor = T;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
