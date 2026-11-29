/* RW GLN Coach – Sprechtext für die Sprachsynthese (Piper, Stimme Thorsten).
 * RW.Say.tts(text): Zahlen, Beträge, Daten, Gliederungsnummern, Abkürzungen und Einheiten als gesprochene Wörter,
 * plus Aussprache-Hilfen für Fachbegriffe, die das Phonem-Wörterbuch (espeak-ng) falsch zerlegt.
 * Nur für die Tonspur – Untertitel und Tafelbilder zeigen weiter den Originaltext. */
(function (RW) {
  'use strict';
  const Say = RW.Say = {};
  const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  const MONTHS = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember';

  function u100(n, tail) {
    if (n === 1) return tail ? 'eins' : 'ein';
    if (n < 20) return ONES[n];
    const t = Math.floor(n / 10), o = n % 10;
    return (o ? (o === 1 ? 'ein' : ONES[o]) + 'und' : '') + TENS[t];
  }
  // lead: steht am Anfang der ganzen Zahl → „hundert“ statt „einhundert“
  function u1000(n, tail, lead) {
    const h = Math.floor(n / 100), r = n % 100;
    let s = h ? (h === 1 && lead ? '' : u100(h, false)) + 'hundert' : '';
    if (r) s += u100(r, tail);
    return s;
  }
  /** 1234567 → „eine Million zweihundertvierunddreißigtausendfünfhundertsiebenundsechzig“ */
  Say.cardinal = function (n) {
    n = Math.floor(Math.abs(n));
    if (n === 0) return 'null';
    const mrd = Math.floor(n / 1e9), mio = Math.floor(n / 1e6) % 1000, tsd = Math.floor(n / 1000) % 1000, r = n % 1000;
    const parts = [];
    if (mrd) parts.push(mrd === 1 ? 'eine Milliarde' : u1000(mrd, true, true) + ' Milliarden');
    if (mio) parts.push(mio === 1 ? 'eine Million' : u1000(mio, true, !mrd) + ' Millionen');
    let rest = '';
    const top = !mrd && !mio;
    if (tsd) rest += (tsd === 1 && top ? '' : u1000(tsd, false, top)) + 'tausend';
    if (r) rest += u1000(r, true, top && !rest);
    if (rest) parts.push(rest);
    return parts.join(' ');
  };
  /** Ordnungszahl mit Endung: ordinal(31, 'n') → „einunddreißigsten“ */
  Say.ordinal = function (n, end) {
    const irr = { 1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht' };
    const base = n < 20 ? (irr[n] || Say.cardinal(n) + 't') : Say.cardinal(n).replace(/eins$/, 'ein') + 'st';
    return base + 'e' + (end || '');
  };
  Say.digits = function (s) { return String(s).split('').map(function (d) { return ONES[+d]; }).join(' '); };
  /** Jahreszahl: 1995 → „neunzehnhundertfünfundneunzig“, 2024 → „zweitausendvierundzwanzig“ */
  Say.year = function (n) { return n >= 1100 && n < 2000 ? u100(Math.floor(n / 100), false) + 'hundert' + (n % 100 ? u100(n % 100, true) : '') : Say.cardinal(n); };
  function num(s) { return +String(s).replace(/\./g, ''); }
  // Endung der Ordnungszahl nach dem Wort davor: „am einunddreißigsten“, „der einunddreißigste“
  function ordEnd(before) {
    const w = (before.match(/(\S+)\s*$/) || ['', ''])[1].toLowerCase();
    if (/^(der|die|das)$/.test(w)) return '';
    if (/^(ein|zum|vom|am|im|beim|dem|den|des|ab|bis|seit|nach|vor|zwischen|zur|einem|jedem|jeden)$/.test(w)) return w === 'ein' ? 'r' : 'n';
    return 'n';
  }

  // Abkürzungen, die als Wort gesprochen werden (sonst wird buchstabiert)
  const AS_WORD = { FOS: 'Fos', BOS: 'Bos', FIFO: 'Fifo', LIFO: 'Lifo', HIFO: 'Hifo', LOFO: 'Lofo', ARAP: 'A-Rap', PRAP: 'P-Rap', NICHT: 'nicht', NIE: 'nie', IMMER: 'immer', KEIN: 'kein', KEINE: 'keine', NUR: 'nur', ALLE: 'alle', BEIDE: 'beide', ODER: 'oder', UND: 'und', VOR: 'vor', NACH: 'nach', SOLL: 'Soll', HABEN: 'Haben', AN: 'an', NEU: 'neu', ALT: 'alt', IST: 'ist', MUSS: 'muss', DARF: 'darf', KANN: 'kann', WAHR: 'wahr', FALSCH: 'falsch', RICHTIG: 'richtig', JA: 'ja', NEIN: 'nein', TIPP: 'Tipp', STOPP: 'Stopp', KO: 'K-O' };
  // Abkürzungen, die ausgeschrieben werden
  const EXPAND = [
    [/\bUSt\b/g, 'Umsatzsteuer'], [/\bVSt\b/g, 'Vorsteuer'], [/\bAK\b/g, 'Anschaffungskosten'], [/\bHK\b/g, 'Herstellungskosten'], [/\bND\b/g, 'Nutzungsdauer'],
    [/\bAB\b/g, 'Anfangsbestand'], [/\bSB\b/g, 'Schlussbestand'], [/\bDKMK\b/g, 'Devisenkassamittelkurs'], [/\bUSD\b/g, 'US-Dollar'], [/\bCHF\b/g, 'Schweizer Franken'],
    [/\bCZK\b/g, 'tschechische Kronen'], [/\bGBP\b/g, 'britische Pfund'], [/\bJPY\b/g, 'japanische Yen'], [/\bEUR\b/g, 'Euro'], [/\bEStG\b/g, 'Einkommensteuergesetz'],
    [/\bKStG\b/g, 'Körperschaftsteuergesetz'], [/\bUStG\b/g, 'Umsatzsteuergesetz'], [/\bAktG\b/g, 'Aktiengesetz'], [/\bGmbHG\b/g, 'G-m-b-H-Gesetz'], [/\bAfA\b/g, 'Absetzung für Abnutzung'],
    [/\bGoB\b/g, 'Grundsätze ordnungsmäßiger Buchführung'], [/\bBWA\b/g, 'B-W-A'], [/\bUKV\b/g, 'Umsatzkostenverfahren'], [/\bGKV\b/g, 'Gesamtkostenverfahren'],
    [/\bØ-AK\b/g, 'durchschnittliche Anschaffungskosten'], [/Ø-Anschaffungskosten/g, 'durchschnittliche Anschaffungskosten'], [/Ø-/g, 'Durchschnitts-'], [/Ø\s?/g, 'durchschnittlich '],
    [/\bNr\.\s?/g, 'Nummer '], [/\bS\.\s?(?=\d)/g, 'Seite '], [/\bAbs\.\s?/g, 'Absatz '], [/\bz\.\s?B\./g, 'zum Beispiel'], [/\bd\.\s?h\./g, 'das heißt'], [/\bu\.\s?a\./g, 'unter anderem'],
    [/\bbzw\./g, 'beziehungsweise'], [/\busw\./g, 'und so weiter'], [/\bca\./g, 'circa'], [/\bggf\./g, 'gegebenenfalls'], [/\binkl\./g, 'inklusive'], [/\bzzgl\./g, 'zuzüglich'],
    [/\babzgl\./g, 'abzüglich'], [/\bMio\./g, 'Millionen'], [/\bMrd\./g, 'Milliarden'], [/\bTsd\./g, 'tausend'], [/\bStk\./g, 'Stück'], [/\bvgl\./g, 'vergleiche'], [/\bgem\./g, 'gemäß'],
    [/\bSonst\.\s?/g, 'Sonstige '], [/\bVerbindl\./g, 'Verbindlichkeiten'], [/\bAbschr\./g, 'Abschreibungen'], [/\bSachanl\./g, 'Sachanlagen'], [/\bAufw\./g, 'Aufwendungen'], [/\bAufwend\./g, 'Aufwendungen'],
    [/\bZinsaufwend\./g, 'Zinsaufwendungen'], [/\bZweifelh\./g, 'Zweifelhafte'], [/\bFord\./g, 'Forderungen'], [/\bPeriodenfr\./g, 'Periodenfremde'], [/\bAußerplanm\./g, 'Außerplanmäßige'], [/\bDr\.\s?/g, 'Doktor '], [/\bvs\./g, 'versus'],
    [/\bJan\b\.?/g, 'Januar'], [/\bFeb\b\.?/g, 'Februar'], [/\bMär\b\.?/g, 'März'], [/\bApr\b\.?/g, 'April'], [/\bJun\b\.?/g, 'Juni'], [/\bJul\b\.?/g, 'Juli'], [/\bAug\b\.?/g, 'August'], [/\bSept?\b\.?/g, 'September'], [/\bOkt\b\.?/g, 'Oktober'], [/\bNov\b\.?/g, 'November'], [/\bDez\b\.?/g, 'Dezember'],
    [/(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s?[–-]\s?(?=Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)/g, '$1 bis '],
    [/\bmind\./g, 'mindestens'], [/\bmax\./g, 'maximal'], [/\bevtl\./g, 'eventuell'], [/\bsog\./g, 'sogenannte'], [/\bJh\./g, 'Jahrhundert']
  ];
  // Aussprache-Hilfen: Fugen-s vor „sp“/„st“ (sonst „Vorsicht-schprinzip“), Wörter, die das Wörterbuch falsch betont
  const FIX = [
    [/([a-zäöüß])sprinzip/g, '$1s-Prinzip'], [/([a-zäöüß])sprinzipien/g, '$1s-Prinzipien'], [/Umsatzsteuer/g, 'Umsatz-Steuer'], [/umsatzsteuer/g, 'umsatz-steuer'],
    [/([a-zäöüß])(ungs|ions|tags|heits|keits|schafts|täts|ments)(spiel|sprung|stelle|stand|stück|stufe|stamm|stellung|stichtag|stunde)/g, '$1$2-$3'],
    [/([a-zäöü])entnahme/g, '$1-Entnahme'], [/Entnahmeschein/g, 'Entnahme-Schein'], [/wertprinzip/g, 'wert-Prinzip'], [/Aktivseite/g, 'Aktiv-Seite'], [/Passivseite/g, 'Passiv-Seite'], [/Vorsteuer/g, 'Vor-Steuer']
  ];
  const UNIT_AFTER_NUM = [[/(\d)\s?kg\b/g, '$1 Kilogramm'], [/(\d)\s?km\b/g, '$1 Kilometer'], [/(\d)\s?l\b/g, '$1 Liter'], [/(\d)\s?m²/g, '$1 Quadratmeter'], [/(\d)\s?m\b/g, '$1 Meter'], [/(\d)\s?Std\.?/g, '$1 Stunden'], [/(\d)\s?Min\.?/g, '$1 Minuten'], [/(\d)\s?t\b/g, '$1 Tonnen']];
  const UNITWORD = { l: 'Liter', kg: 'Kilogramm', km: 'Kilometer', Stk: 'Stück', Std: 'Stunde', h: 'Stunde', t: 'Tonne', m: 'Meter' };
  const PER_RIGHT = /^(l|kg|km|t|m|Stk|Std|h|Liter|Kilogramm|Monat|Jahr|Stück|Stunde|Tag|Woche|Quartal|Kilometer|Tonne|Meter|Euro|Person|Kopf|Mitarbeiter|Einheit)$/;
  const PER_LEFT = /(Euro|Dollar|Franken|Kronen|Pfund|Yen|Cent|Stück|Prozent|Liter|Kilogramm|Stunden?|Tage?|Kilometer|Tonnen?)$/;

  /** vollständiger Sprechtext für die Sprachsynthese */
  Say.tts = function (text) {
    let s = ' ' + String(text || '') + ' ';
    s = s.replace(/\[pause\]/g, ' ').replace(/…/g, ', ').replace(/\s[–—]\s/g, ', ').replace(/[„“”"]/g, '').replace(/’/g, "'");
    EXPAND.forEach(function (r) { s = s.replace(r[0], r[1]); });
    // Schrägstrich: „Euro/l“ → „Euro pro Liter“, sonst „oder“
    s = s.replace(/([A-Za-zÄÖÜäöüß0-9]+)\s?\/\s?([A-Za-zÄÖÜäöüß]+)/g, function (m, a, b) {
      if (PER_RIGHT.test(b) || PER_LEFT.test(a)) return a + ' pro ' + (UNITWORD[b] || b);
      return a + ' oder ' + b;
    });
    UNIT_AFTER_NUM.forEach(function (r) { s = s.replace(r[0], r[1]); });
    // römische Ziffern in der Bilanzgliederung: „A III“ → „A drei“
    s = s.replace(/\b([A-E])\s(IV|V|I{1,3})\b/g, function (m, l, r) { return l + ' ' + { I: 'eins', II: 'zwei', III: 'drei', IV: 'vier', V: 'fünf' }[r]; });
    // Beträge mit Cent: 9.101,55 Euro → „neuntausendeinhunderteins Euro fünfundfünfzig“
    s = s.replace(/(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})\s?(Euro|US-Dollar|Schweizer Franken)\b/g, function (m, a, c, cur) {
      const e = num(a), ct = +c;
      if (!e) return Say.cardinal(ct) + (cur === 'Euro' ? ' Cent' : ' Hundertstel ' + cur);
      return Say.cardinal(e) + ' ' + cur + (ct ? ' ' + Say.cardinal(ct) : '');
    });
    // Dezimalzahlen: 1,3580 → „eins Komma drei fünf acht null“
    // ,00 entfällt („32.700,00“ → „zweiunddreißigtausendsiebenhundert“), zwei Stellen als Zahl („Komma einundachtzig“), sonst Ziffer für Ziffer
    s = s.replace(/(\d{1,3}(?:\.\d{3})+|\d+),(\d+)/g, function (m, a, d) {
      if (/^0+$/.test(d)) return Say.cardinal(num(a));
      if (d.length === 2 && d[0] !== '0') return Say.cardinal(num(a)) + ' Komma ' + Say.cardinal(+d);
      return Say.cardinal(num(a)) + ' Komma ' + Say.digits(d);
    });
    // Gliederungsnummern: 5.2.1 / 4.1 → „fünf Punkt zwei Punkt eins“ (nicht Tausender mit drei Ziffern)
    s = s.replace(/\b(\d{1,2}(?:\.\d{1,2}){1,3})\b(?!\.?\d)/g, function (m) { return m.split('.').map(function (x) { return Say.cardinal(+x); }).join(' Punkt '); });
    // Datum mit Monatsnamen (schon aus 31.12. erzeugt): „am 31. Dezember“ → „am einunddreißigsten Dezember“
    s = s.replace(new RegExp('(\\d{1,2})\\.\\s(?=(' + MONTHS + ')\\b)', 'g'), function (m, d, mo, off, str) { return Say.ordinal(+d, ordEnd(str.slice(Math.max(0, off - 14), off))) + ' '; });
    s = s.replace(/(\d{1,2})\.\s(?=(Jahr|Jahres|Monat|Monats|Quartal|Halbjahr|Schritt|Stufe|Fall|Mal|Teil|Geschäftsjahr|Nutzungsjahr|Tag|Klasse|Stelle|Platz|Rang|Woche|Hälfte|Aufgabe|Lehrjahr|Kapitel|Absatz)\b)/g, function (m, d, w, off, str) { return Say.ordinal(+d, ordEnd(str.slice(Math.max(0, off - 14), off))) + ' '; });
    // Tausender: 72.000 → „zweiundsiebzigtausend“
    s = s.replace(/\b\d{1,3}(?:\.\d{3})+\b/g, function (m) { return Say.cardinal(num(m)); });
    // übrige ganze Zahlen; Jahreszahlen 1100–1999 als „neunzehnhundert…“; „1 Jahr“ → „ein Jahr“
    s = s.replace(/\b\d+\b/g, function (m, off, str) {
      const n = +m, after = str.slice(off + m.length, off + m.length + 3);
      if (m.length > 1 && m[0] === '0') return Say.digits(m);
      if (m.length === 4 && n >= 1100 && n < 2000) return Say.year(n);
      if (n === 1 && /^\s[A-ZÄÖÜ][a-zäöü]/.test(after)) return 'ein';
      return Say.cardinal(n);
    });
    // verbleibende Großbuchstaben-Abkürzungen buchstabieren: AG → „A-G“, EDV → „E-D-V“
    s = s.replace(/\b[A-ZÄÖÜ]{2,6}\b/g, function (m) { if (AS_WORD[m]) return AS_WORD[m]; if (/^(GmbH|HGB|GLN)$/.test(m)) return m; return m.split('').join('-'); });
    FIX.forEach(function (r) { s = s.replace(r[0], r[1]); });
    s = s.replace(/%/g, ' Prozent').replace(/§§\s?/g, 'Paragrafen ').replace(/§\s?/g, 'Paragraf ').replace(/&/g, ' und ').replace(/\s\+\s/g, ' plus ').replace(/\s=\s/g, ' gleich ');
    s = s.replace(/\s+/g, ' ').replace(/\s([,.;:!?])/g, '$1').replace(/,\s*,/g, ',').replace(/,\s*([.!?])/g, '$1').trim();
    return s;
  };

  /* ---------- Vorlesen im Unterricht ---------- */
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '', rarr: '→', larr: '←', harr: '↔', euro: '€', ndash: '–', mdash: '—', hellip: '…', sect: '§', times: '×', divide: '÷', le: '≤', ge: '≥', middot: '·', bdquo: '„', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»' };
  /** HTML einer Tafel in vorlesbare Absätze zerlegen (Tabellen und Grafiken werden nicht vorgelesen) */
  Say.blocks = function (html) {
    let h = String(html || '').replace(/<(table|svg|script|style)\b[\s\S]*?<\/\1>/gi, '\n');
    h = h.replace(/<\s*(br|hr)\b[^>]*>/gi, '\n').replace(/<\/?(p|li|h[1-6]|div|blockquote|dd|dt|dl|ul|ol|figcaption|section|tr)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ');
    h = h.replace(/&(#\d+|[a-z]+);/gi, function (m, e) { if (e[0] === '#') return String.fromCharCode(+e.slice(1)); const v = ENT[e.toLowerCase()]; return v !== undefined ? v : ' '; });
    return h.split('\n').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(function (x) { return x.length > 1 && /[A-Za-zÄÖÜäöü0-9]/.test(x); });
  };
  /** HTML der „anders erklärt“-Kästen (gleich im Unterricht und in der Aufnahme) */
  Say.altHtml = function (les, kind) {
    const a = (les && les.alt) || {};
    if (kind === 'schritte' && a.schritte) return '<p><b>Schritt für Schritt:</b></p><ol class="flow">' + a.schritte.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    if (kind === 'einfach' && a.einfach) return '<p><b>Ganz einfach gesagt:</b> ' + a.einfach + '</p>';
    if (kind === 'alltag' && a.alltag) return '<p><b>Wie im Alltag:</b> ' + a.alltag + '</p>';
    if (kind === 'tabelle' && a.tabelle) return '<p><b>Als Tabelle:</b></p>' + a.tabelle;
    if (kind === 'visuell' && a.visuell) return '<p><b>Als Bild:</b></p>' + a.visuell;
    return '';
  };
  Say.ALT_KINDS = ['einfach', 'alltag', 'tabelle', 'visuell', 'schritte'];
  /** alle vorlesbaren Texte eines Unterrichtsthemas: Einleitung, jede Tafel (Überschrift + Absätze), jede andere Erklärung */
  Say.lessonLines = function (topic) {
    const les = RW.Lessons && RW.Lessons[topic]; if (!les) return { intro: [], steps: [], alt: {} };
    const alt = {};
    Say.ALT_KINDS.forEach(function (k) { const h = Say.altHtml(les, k); if (h) alt[k] = Say.blocks(h); });
    return { intro: les.intro ? [les.intro] : [], steps: les.steps.map(function (s) { return [s.t].concat(Say.blocks(s.h)); }), alt: alt };
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
