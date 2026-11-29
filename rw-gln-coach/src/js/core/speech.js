/* RW GLN Coach – Sprecher für den Videokurs (Tafel-Kurs).
 * Eine einzige Stimme: Herr Hansen (Thorsten, Piper/Open Source). Jeder Satz ist vorab aufgenommen und liegt in der
 * Sprachbank RW.TafelAudio (Schlüssel = S.bankKey(Text)). Sätze ohne Aufnahme (z. B. Aufgaben mit Zufallszahlen)
 * erscheinen als Untertitel mit Lesezeit – es gibt keine Computer- oder Gerätestimme.
 * Außerdem: Text in Sprechform bringen (Kontonummern, Beträge, Abkürzungen) und Sprachantworten (claude.ai-Diktat). */
(function (RW) {
  'use strict';
  const S = { dict: null, fast: false, listeners: [], current: null, ctx: null, audio: null };
  const W = typeof window !== 'undefined' ? window : {};
  function cfg() { const st = RW.Store && RW.Store.state; return (st && st.video && st.video.settings) || {}; }

  /** Initialisieren: Diktat (Sprachantworten) anfragen – optional */
  S.init = function () {
    if (W.claude && typeof W.claude.use === 'function') W.claude.use('dictation').then(function (d) { if (d) { S.dict = d; emit(); } }).catch(function () {});
  };
  S.onChange = function (fn) { S.listeners.push(fn); };
  function emit() { S.listeners.forEach(function (f) { try { f(); } catch (e) { /* Anzeige */ } }); }

  S.VOICE = 'Herr Hansen (Stimme: Thorsten, Piper · Open Source)';
  S.list = function () { return [{ id: 'rec', label: S.VOICE }, { id: 'silent', label: 'Ohne Ton (nur Untertitel)' }]; };
  S.resolve = function () { return cfg().voice === 'silent' ? 'silent' : 'rec'; };
  S.label = function () { return S.resolve() === 'silent' ? 'ohne Ton' : 'Herr Hansen'; };

  /* ---------- Sprachbank ---------- */
  /** Schlüssel eines Satzes: unabhängig von Satzzeichen, Groß-/Kleinschreibung und Leerzeichen */
  S.bankKey = function (text) {
    const t = S.speakable(text).toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim();
    let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  };
  S.clip = function (text) {
    const B = RW.TafelAudio; if (!B || !text) return null;
    const c = B.clips[S.bankKey(text)]; if (!c) return null;
    const f = B.files[c[0]]; return f ? { src: f.src, s: c[1], e: c[2], env: f.env } : null;
  };
  S.has = function (text) { return !!S.clip(text); };
  function el() { if (!S.audio && W.Audio) { S.audio = new W.Audio(); S.audio.preload = 'auto'; } return S.audio; }
  /** Ausschnitt [s, e] einer Aufnahme abspielen; onStart, wenn der Ton wirklich läuft; onMouth(0–1 | null) für Lip-Sync */
  S.playClip = function (clip, o) {
    o = o || {};
    const a = el();
    let raf = 0, iv = 0, stopped = false, paused = false, started = false, res, rej, tries = 0;
    const done = new Promise(function (r, j) { res = r; rej = j; });
    if (!a) { rej({ name: 'NoAudio' }); return { done: done, pause: function () {}, resume: function () {}, stop: function () {} }; }
    const onPlaying = function () { if (!started) { started = true; if (o.onStart) o.onStart(); } };
    a.addEventListener('playing', onPlaying);
    function cleanup() { cancelAnimationFrame(raf); clearInterval(iv); a.removeEventListener('playing', onPlaying); if (o.onMouth) o.onMouth(null); }
    function check() {
      if (stopped || paused) return;
      const t = a.currentTime;
      if (!started && t > clip.s + 0.03) onPlaying();
      if (started && o.onMouth && clip.env) { const v = clip.env.charCodeAt(Math.max(0, Math.floor(t * 20))) - 48; o.onMouth(v >= 0 && v <= 9 ? v / 9 : 0); }
      if (t >= clip.e - 0.03 || a.ended) { stopped = true; cleanup(); a.pause(); res(); }
    }
    function loop() { check(); if (!stopped && !paused) raf = requestAnimationFrame(loop); }
    function go() {
      a.muted = false; a.playbackRate = o.rate || 1;
      const p = a.play();
      if (p && p.catch) p.catch(function (err) {
        if (stopped || paused) return;
        if (err && err.name === 'AbortError' && tries++ < 3) { setTimeout(function () { if (!stopped && !paused) go(); }, 60); return; }
        stopped = true; cleanup(); rej(err || { name: 'play' });
      });
      raf = requestAnimationFrame(loop); clearInterval(iv); iv = setInterval(check, 100);
    }
    function seekGo() { try { a.currentTime = clip.s; } catch (e) { /* */ } go(); }
    if (a._src !== clip.src) { a._src = clip.src; a.src = clip.src; a.load(); }
    if (a.readyState >= 1) seekGo();
    else { const on = function () { a.removeEventListener('loadedmetadata', on); if (!stopped) seekGo(); }; a.addEventListener('loadedmetadata', on); }
    return {
      done: done,
      pause: function () { if (stopped || paused) return; paused = true; a.pause(); cancelAnimationFrame(raf); clearInterval(iv); if (o.onMouth) o.onMouth(null); },
      resume: function () { if (stopped || !paused) return; paused = false; go(); },
      stop: function () { if (stopped) return; stopped = true; cleanup(); a.pause(); res(); }
    };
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
    t = t.replace(/(\d{1,2})\.(\d{1,2})\.(\d{4})?(?!\d)/g, function (m, d, mo, y, off, str) {
      const k = +mo; if (k < 1 || k > 12 || (off > 0 && /[\d.]/.test(str[off - 1]))) return m;
      return (+d) + '. ' + MON[k - 1] + (y ? ' ' + y : '') + (/^\s+[A-ZÄÖÜ]/.test(str.slice(off + m.length)) ? '.' : '');
    });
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
  function durMs(text, rate) { const words = String(text).split(/\s+/).length; return S.fast ? 15 : Math.max(1400, words * 400 / (rate || 1)); }

  /**
   * Zeilen nacheinander sprechen (aus der Sprachbank). lines: Anzeige-Texte; onLine(i) beim Start jeder Zeile; onMouth(v) für Lip-Sync.
   * Rückgabe: { done: Promise, pause(), resume(), stop() } – done löst bei „fertig“ auf und lehnt bei stop() ab.
   */
  S.say = function (lines, opt) {
    opt = opt || {};
    if (S.current) S.current.stop(true);
    const rate = +cfg().rate || 1;
    const mode = opt.silent || S.resolve() === 'silent' ? 'silent' : 'rec';
    let i = 0, paused = false, stopped = false, timer = null, startedAt = 0, remain = 0, phase = '', play = null, resolveFn, rejectFn;
    const done = new Promise(function (res, rej) { resolveFn = res; rejectFn = rej; });
    const h = { id: mode, done: done, paused: function () { return paused; } };
    S.current = h;
    function finish() { if (stopped) return; stopped = true; if (S.current === h) S.current = null; resolveFn(); }
    function line(k) { if (opt.onLine) opt.onLine(k); }
    function wait(ms, ph) { phase = ph; startedAt = Date.now(); remain = ms; timer = setTimeout(function () { phase = ''; if (ph === 'read') i++; next(); }, ms); }
    function next() {
      if (stopped || paused) return;
      if (i >= lines.length) return finish();
      const k = i, clip = mode === 'rec' && !S.fast ? S.clip(lines[k]) : null;
      if (!clip) { line(k); wait(durMs(lines[k], rate), 'read'); return; }
      phase = 'clip';
      play = S.playClip(clip, { rate: rate, onStart: function () { line(k); }, onMouth: opt.onMouth });
      play.done.then(function () { play = null; if (stopped || paused) return; i++; wait(150, 'gap'); }, function (err) {
        play = null; if (stopped) return;
        if (err && err.name === 'NotAllowedError') { stopped = true; if (S.current === h) S.current = null; rejectFn({ code: 'no_gesture' }); return; }
        line(k); wait(durMs(lines[k], rate), 'read'); // Ton nicht abspielbar → Untertitel mit Lesezeit
      });
    }
    h.pause = function () {
      if (paused || stopped) return; paused = true;
      if (phase === 'clip' && play) play.pause();
      else if (timer) { clearTimeout(timer); remain = Math.max(0, remain - (Date.now() - startedAt)); }
    };
    h.resume = function () {
      if (!paused || stopped) return; paused = false;
      if (phase === 'clip' && play) play.resume();
      else if (phase === 'read' || phase === 'gap') wait(remain, phase);
      else next();
    };
    h.stop = function (silent) { if (stopped) return; stopped = true; clearTimeout(timer); if (play) play.stop(); if (S.current === h) S.current = null; if (!silent) rejectFn({ code: 'stopped' }); else resolveFn(); };
    next();
    return h;
  };
  S.stop = function () { if (S.current) S.current.stop(true); };

  /* ---------- Töne für den Countdown ---------- */
  /** Ton freischalten (muss aus einem Klick kommen) */
  S.unlock = function () {
    try { const AC = W.AudioContext || W.webkitAudioContext; if (AC && !S.fast) { S.ctx = S.ctx || new AC(); if (S.ctx.state === 'suspended') S.ctx.resume(); } } catch (e) { /* ohne Ton */ }
    // iOS/Safari: das Audio-Element einmal im Klick stumm anspielen, danach darf es ohne weiteren Klick spielen
    const a = !S.fast && RW.TafelAudio && el();
    if (a && RW.TafelAudio.files.length && !a._unlocked && !(a._src && !a.paused)) {
      a._unlocked = true;
      try { if (!a._src) { a._src = RW.TafelAudio.files[0].src; a.src = a._src; } a.muted = true; const p = a.play(); const back = function () { if (a.muted) { a.pause(); a.muted = false; } }; if (p && p.then) p.then(back, function () { a.muted = false; }); else back(); } catch (e) { a.muted = false; }
    }
  };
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
