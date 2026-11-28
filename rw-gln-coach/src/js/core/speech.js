/* RW GLN Coach – Sprecher für den Videokurs.
 * Reihenfolge: 1) natürliche männliche deutsche Browserstimme (z. B. „Conrad“ in Edge), 2) Claude-Stimme (claude.ai, tts),
 * 3) andere deutsche Browserstimme (tiefer gestellt), 4) ohne Ton (Untertitel, Zeit nach Textlänge).
 * Außerdem: Text in Sprechform bringen (Kontonummern, Beträge, Abkürzungen) und Sprachantworten (claude.ai-Diktat). */
(function (RW) {
  'use strict';
  const S = { claude: null, claudeBlocked: false, dict: null, fast: false, listeners: [], current: null, ctx: null };
  const W = typeof window !== 'undefined' ? window : {};
  const MALE = /conrad|killian|kasper|stefan|florian|ralf|bernd|christoph|klaus|jonas|markus|yannick|martin|viktor|hans|thomas|male\b|männlich|maennlich/i;
  const FEMALE = /katja|hedda|amala|anna|helena|petra|marlene|vicki|sabine|female|weiblich|google deutsch|seraphina|louisa|elke|ingrid|tanja|klarissa|maja|gisela|ute\b/i;
  const NATURAL = /natural|neural|online|premium|enhanced|siri/i;
  const CLAUDE_VOICES = ['buttery', 'rounded', 'glassy', 'airy'];

  function synth() { try { return W.speechSynthesis || null; } catch (e) { return null; } }
  function webVoices() { const s = synth(); try { return s ? s.getVoices().filter(function (v) { return /^de/i.test(v.lang); }) : []; } catch (e) { return []; } }
  function score(v) { let x = 0; if (MALE.test(v.name)) x += 5; if (FEMALE.test(v.name)) x -= 5; if (NATURAL.test(v.name)) x += 2; if (/de[-_]DE/i.test(v.lang)) x += 1; return x; }
  function cfg() { const st = RW.Store && RW.Store.state; return (st && st.video && st.video.settings) || {}; }

  /** Initialisieren: Browserstimmen laden, Claude-Stimme und Diktat anfragen (beides optional) */
  S.init = function () {
    const s = synth();
    if (s && 'onvoiceschanged' in s) s.onvoiceschanged = function () { emit(); };
    if (W.claude && typeof W.claude.use === 'function') {
      W.claude.use('tts').then(function (t) { if (t) { S.claude = t; emit(); } }).catch(function () {});
      W.claude.use('dictation').then(function (d) { if (d) { S.dict = d; emit(); } }).catch(function () {});
    }
  };
  S.onChange = function (fn) { S.listeners.push(fn); };
  function emit() { S.listeners.forEach(function (f) { try { f(); } catch (e) { /* Anzeige */ } }); }

  /** Alle wählbaren Stimmen */
  S.list = function () {
    const out = [{ id: 'auto', label: 'Automatisch (tiefe männliche Stimme, wenn vorhanden)' }];
    webVoices().sort(function (a, b) { return score(b) - score(a); }).forEach(function (v) {
      out.push({ id: 'web:' + v.voiceURI, label: v.name + (MALE.test(v.name) ? ' · männlich' : FEMALE.test(v.name) ? ' · weiblich' : '') + (NATURAL.test(v.name) ? ' · natürlich' : ''), kind: 'web', male: MALE.test(v.name) });
    });
    if (S.claude && !S.claudeBlocked) CLAUDE_VOICES.forEach(function (n) { out.push({ id: 'claude:' + n, label: 'Claude-Stimme „' + n + '“ (claude.ai)', kind: 'claude' }); });
    out.push({ id: 'silent', label: 'Ohne Ton (nur Untertitel)' });
    return out;
  };
  /** Welche Stimme wird gerade benutzt? */
  S.resolve = function () {
    const want = cfg().voice || 'auto';
    if (want === 'silent') return 'silent';
    if (want.indexOf('claude:') === 0 && S.claude && !S.claudeBlocked) return want;
    if (want.indexOf('web:') === 0 && webVoices().some(function (v) { return 'web:' + v.voiceURI === want; })) return want;
    const best = webVoices().sort(function (a, b) { return score(b) - score(a); })[0];
    if (best && score(best) >= 5) return 'web:' + best.voiceURI;
    if (S.claude && !S.claudeBlocked) return 'claude:buttery';
    if (best) return 'web:' + best.voiceURI;
    return 'silent';
  };
  S.label = function () {
    const id = S.resolve();
    if (id === 'silent') return 'ohne Ton';
    if (id.indexOf('claude:') === 0) return 'Claude-Stimme';
    const v = webVoices().filter(function (x) { return 'web:' + x.voiceURI === id; })[0];
    return v ? v.name : 'Browserstimme';
  };

  /* ---------- Sprechform ---------- */
  const ABBR = [[/\bz\. ?B\./g, 'zum Beispiel'], [/\bd\. ?h\./g, 'das heißt'], [/\bggf\./g, 'gegebenenfalls'], [/\bbzw\./g, 'beziehungsweise'], [/\bu\. ?a\./g, 'unter anderem'], [/\binkl\./g, 'inklusive'], [/\bmax\./g, 'maximal'], [/\bvgl\./g, 'vergleiche'],
    [/\bNr\./g, 'Nummer'], [/\bS\. (?=\d)/g, 'Seite '], [/§ ?/g, 'Paragraf '], [/\bAbs\./g, 'Absatz'], [/\ba\. ?LL\b/g, 'aus Lieferungen und Leistungen'], [/\bLL\b/g, 'Lieferungen und Leistungen'],
    [/\bUSt\b/g, 'Umsatzsteuer'], [/\bAfA\b/g, 'Abschreibung'], [/\bAK\b/g, 'Anschaffungskosten'], [/\bARAP\b/g, 'aktive Rechnungsabgrenzung'], [/\bPRAP\b/g, 'passive Rechnungsabgrenzung'], [/\bRAP\b/g, 'Rechnungsabgrenzung'],
    [/\bGuV\b/g, 'G und V'], [/\bHGB\b/g, 'H G B'], [/\bIKR\b/g, 'I K R'], [/\bNWP\b/g, 'Niederstwertprinzip'], [/\bHWP\b/g, 'Höchstwertprinzip'], [/\bDKMK\b/g, 'Devisenkassamittelkurs'], [/\bKapG\b/g, 'Kapitalgesellschaft'],
    [/\bGLN\b/g, 'G L N'], [/\bFOS\b/g, 'F O S'], [/\bSFR\b/g, 'Schweizer Franken'], [/\bCHF\b/g, 'Schweizer Franken'], [/\bUSD\b/g, 'Dollar'], [/\bCZK\b/g, 'Kronen'], [/\bJÜ\b/g, 'Jahresüberschuss'], [/\bAV\b/g, 'Anlagevermögen'], [/\bUV\b/g, 'Umlaufvermögen'],
    [/\bAB\b/g, 'Anfangsbestand'], [/\bSB\b/g, 'Schlussbestand'], [/\bGKV\b/g, 'Gesamtkostenverfahren'], [/\bGWG\b/g, 'geringwertige Wirtschaftsgüter'], [/\bGmbH\b/g, 'G m b H'], [/\bOHG\b/g, 'O H G'], [/\bAG\b/g, 'A G'], [/\bEDV\b/g, 'E D V'], [/\bKfz\b/g, 'K f z'],
    [/\bVG\b/g, 'Vermögensgegenstände'], [/\bEK\b/g, 'Eigenkapital'], [/\bND\b/g, 'Nutzungsdauer']];
  const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  function pair(p) { return p === '00' ? 'null null' : p[0] === '0' ? 'null ' + p[1] : p; }
  function konto(nr) { return nr[0] === '0' ? nr.split('').map(function (d) { return d === '0' ? 'null' : d; }).join(' ') : pair(nr.slice(0, 2)) + ' ' + pair(nr.slice(2)); }
  /** Text so umformen, dass ihn eine deutsche Stimme gut vorliest */
  S.speakable = function (text) {
    let t = String(text || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    ABBR.forEach(function (a) { t = t.replace(a[0], a[1]); });
    // Datum 31.12.2024 / 31.12.
    t = t.replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})?(?!\d)/g, function (m, d, mo, y) { const k = +mo; if (k < 1 || k > 12) return m; return (+d) + '. ' + MON[k - 1] + (y ? ' ' + y : ''); });
    // Beträge 1.200,50 € → 1200 Euro 50
    t = t.replace(/(\d[\d.]*),(\d{2})\s?€/g, function (m, a, c) { return a.replace(/\./g, '') + ' Euro' + (c === '00' ? '' : ' ' + c); });
    // Kontonummern (vierstellig, im Kontenrahmen) → „48 90“; Personenkonten 44001 → „4 4 0 0 1“
    t = t.replace(/\b(\d{4,5})\b/g, function (m, g, off, str) {
      if (m.length === 5 && /^(240|440)\d\d$/.test(m)) return m.split('').join(' ');
      if (m.length !== 4 || !RW.Accounts || !RW.Accounts.get(m)) return m;
      // Jahreszahl (z. B. „Dezember 2020“, „Prüfung 2020“) bleibt eine Zahl
      if (/^20\d\d$/.test(m) && /(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jahr|jahr|Prüfung|F O S)\s*$/.test(str.slice(Math.max(0, off - 16), off))) return m;
      return konto(m);
    });
    t = t.replace(/(\d)\s?%/g, '$1 Prozent').replace(/€/g, ' Euro').replace(/÷/g, ' geteilt durch ').replace(/×/g, ' mal ').replace(/−/g, ' minus ').replace(/\s\+\s/g, ' plus ')
      .replace(/\s=\s/g, ' gleich ').replace(/→/g, ', also ').replace(/↔/g, ' gehört zu ').replace(/≤/g, ' höchstens ').replace(/≥/g, ' mindestens ').replace(/≠/g, ' ungleich ').replace(/\s>\s/g, ' mehr als ').replace(/\s<\s/g, ' weniger als ')
      .replace(/Σ/g, 'Summe ').replace(/Ø/g, 'Durchschnitt ').replace(/·/g, ', ').replace(/\s\/\s/g, ' oder ').replace(/(\d)\/(\d)/g, '$1 oder $2').replace(/„|“|"/g, '').replace(/\s+/g, ' ').trim();
    return t;
  };
  /** Satzweise teilen (Browserstimmen brechen lange Texte sonst ab) */
  function chunks(text) {
    const parts = String(text).match(/[^.!?]+[.!?]*\s*/g) || [text];
    const out = []; let cur = '';
    parts.forEach(function (p) { if ((cur + p).length > 190 && cur) { out.push(cur.trim()); cur = p; } else cur += p; });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function durMs(text, rate) { const words = String(text).split(/\s+/).length; return S.fast ? 15 : Math.max(1400, words * 400 / (rate || 1)); }

  /**
   * Zeilen nacheinander sprechen. lines: Anzeige-Texte; onLine(i) beim Start jeder Zeile.
   * Rückgabe: { done: Promise, pause(), resume(), stop() } – done löst bei „fertig“ auf und lehnt bei stop() ab.
   */
  S.say = function (lines, opt) {
    opt = opt || {};
    if (S.current) S.current.stop(true);
    const rate = (cfg().rate || 1);
    const id = opt.silent ? 'silent' : S.resolve();
    const spoken = lines.map(S.speakable);
    let i = 0, paused = false, stopped = false, timer = null, startedAt = 0, remain = 0, resolveFn, rejectFn;
    const done = new Promise(function (res, rej) { resolveFn = res; rejectFn = rej; });
    const h = { id: id, done: done, paused: function () { return paused; } };
    S.current = h;
    function finish() { if (stopped) return; stopped = true; if (S.current === h) S.current = null; resolveFn(); }
    function line(k) { if (opt.onLine) opt.onLine(k); }

    if (id === 'silent' || S.fast) {
      const run = function (ms) { startedAt = Date.now(); remain = ms; timer = setTimeout(function () { i++; next(); }, ms); };
      const next = function () { if (stopped || paused) return; if (i >= lines.length) return finish(); line(i); run(durMs(lines[i], rate)); };
      h.pause = function () { if (paused || stopped) return; paused = true; clearTimeout(timer); remain = Math.max(0, remain - (Date.now() - startedAt)); };
      h.resume = function () { if (!paused || stopped) return; paused = false; run(remain); };
      h.stop = function (silent) { if (stopped) return; stopped = true; clearTimeout(timer); if (S.current === h) S.current = null; if (!silent) rejectFn({ code: 'stopped' }); else resolveFn(); };
      next();
      return h;
    }

    if (id.indexOf('claude:') === 0) {
      const t = S.claude, voice = id.slice(7);
      const unLine = t.onLine(function (e) { const k = e && e.id ? +String(e.id).slice(1) : (e && e.line) || 0; if (!isNaN(k)) line(k); });
      line(0);
      t.speak(spoken.map(function (s, k) { return { text: s.slice(0, 1990), id: 'L' + k }; }), { language: 'de', voice: voice, rate: Math.max(0.7, Math.min(1.5, 0.95 * rate)) })
        .then(function () { unLine(); finish(); })
        .catch(function (err) {
          unLine();
          if (stopped) return;
          const code = err && err.code;
          if (code === 'stopped') { stopped = true; if (S.current === h) S.current = null; rejectFn(err); return; }
          if (code === 'not_granted') { S.claudeBlocked = true; emit(); }
          else if (code === 'rate_limited' || code === 'unavailable' || code === 'upstream_error') { S.claudeBlocked = true; emit(); }
          // weiter ohne Claude-Stimme (bei not_granted nur Untertitel), ab der aktuellen Zeile
          stopped = true; if (S.current === h) S.current = null;
          if (code === 'no_gesture') { rejectFn({ code: 'no_gesture' }); return; }
          const rest = S.say(lines, { onLine: opt.onLine, silent: code === 'not_granted' });
          rest.done.then(resolveFn, rejectFn);
          h.pause = rest.pause; h.resume = rest.resume; h.stop = rest.stop;
        });
      h.pause = function () { if (stopped) return; paused = true; t.pause().catch(function () {}); };
      h.resume = function () { if (stopped) return; paused = false; t.resume().catch(function () {}); };
      h.stop = function (silent) { if (stopped) return; stopped = true; unLine(); t.stop().catch(function () {}); if (S.current === h) S.current = null; if (!silent) rejectFn({ code: 'stopped' }); else resolveFn(); };
      return h;
    }

    // Browserstimme
    const s = synth();
    const voice = webVoices().filter(function (v) { return 'web:' + v.voiceURI === id; })[0];
    const male = voice && MALE.test(voice.name);
    let parts = [], p = 0, watchdog = null;
    function speakPart() {
      if (stopped || paused) return;
      if (p >= parts.length) { i++; return nextLine(); }
      const u = new W.SpeechSynthesisUtterance(parts[p]);
      if (voice) u.voice = voice;
      u.lang = (voice && voice.lang) || 'de-DE';
      u.rate = Math.max(0.5, Math.min(2, 0.92 * rate));
      u.pitch = male ? 0.9 : 0.75; // ruhig und tief
      const myP = p;
      u.onend = function () { clearTimeout(watchdog); if (stopped || paused || myP !== p) return; p++; speakPart(); };
      u.onerror = function (e) { clearTimeout(watchdog); if (stopped || paused) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; p++; speakPart(); };
      clearTimeout(watchdog);
      watchdog = setTimeout(function () { if (!stopped && !paused && myP === p) { try { s.cancel(); } catch (x) { /* ignorieren */ } p++; speakPart(); } }, durMs(parts[p], rate) * 2.5 + 4000);
      try { s.speak(u); } catch (e) { p++; setTimeout(speakPart, 50); }
    }
    function nextLine() {
      if (stopped || paused) return;
      if (i >= lines.length) return finish();
      line(i); parts = chunks(spoken[i]); p = 0; speakPart();
    }
    h.pause = function () { if (paused || stopped) return; paused = true; clearTimeout(watchdog); try { s.cancel(); } catch (e) { /* ignorieren */ } };
    h.resume = function () { if (!paused || stopped) return; paused = false; speakPart(); };
    h.stop = function (silent) { if (stopped) return; stopped = true; clearTimeout(watchdog); try { s.cancel(); } catch (e) { /* ignorieren */ } if (S.current === h) S.current = null; if (!silent) rejectFn({ code: 'stopped' }); else resolveFn(); };
    try { s.cancel(); } catch (e) { /* ignorieren */ }
    nextLine();
    return h;
  };
  S.stop = function () { if (S.current) S.current.stop(true); };

  /* ---------- Töne für den Countdown ---------- */
  /** Ton freischalten (muss aus einem Klick kommen) */
  S.unlock = function () { try { const AC = W.AudioContext || W.webkitAudioContext; if (AC && !S.fast) { S.ctx = S.ctx || new AC(); if (S.ctx.state === 'suspended') S.ctx.resume(); } } catch (e) { /* ohne Ton */ } };
  S.beep = function (kind) {
    if (S.fast || cfg().sound === false) return;
    try {
      const AC = W.AudioContext || W.webkitAudioContext; if (!AC) return;
      S.ctx = S.ctx || new AC();
      const c = S.ctx, o = c.createOscillator(), g = c.createGain();
      const f = { tick: 660, go: 880, ok: 988, bad: 220 }[kind] || 660;
      o.frequency.value = f; o.type = 'sine'; g.gain.value = 0.0001;
      o.connect(g); g.connect(c.destination);
      const now = c.currentTime, len = kind === 'ok' || kind === 'bad' ? 0.28 : 0.09;
      g.gain.exponentialRampToValueAtTime(0.12, now + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      o.start(now); o.stop(now + len + 0.02);
    } catch (e) { /* ohne Ton */ }
  };

  /* ---------- Sprachantwort ---------- */
  S.canListen = function () { return !!S.dict || !!(W.SpeechRecognition || W.webkitSpeechRecognition); };
  /** Muss direkt aus einem Klick/Tastendruck aufgerufen werden. onText(text, final). Rückgabe: stop() */
  S.listen = function (onText) {
    if (S.current) S.current.pause();
    if (S.dict) {
      const d = S.dict;
      const u1 = d.onPartial(function (e) { onText(e.text || '', false); });
      const u2 = d.onFinal(function (e) { onText(e.text || '', true); });
      d.start({ language: 'de' }).catch(function () { u1(); u2(); });
      return function () { u1(); u2(); return d.stop().catch(function () {}); };
    }
    const R = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!R) return function () {};
    try {
      const r = new R(); r.lang = 'de-DE'; r.interimResults = true; r.continuous = false;
      r.onresult = function (e) { let txt = ''; let fin = false; for (let k = 0; k < e.results.length; k++) { txt += e.results[k][0].transcript; fin = fin || e.results[k].isFinal; } onText(txt, fin); };
      r.start();
      return function () { try { r.stop(); } catch (e) { /* ignorieren */ } return Promise.resolve(); };
    } catch (e) { return function () {}; }
  };

  RW.Speech = S;
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
