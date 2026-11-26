/* ===================== Fragen-Komponente ===================== */
let UID = 0;
const UNIT_WHY = { 'm/s²': 'Beschleunigungen ($a$ und $g$) haben die Einheit m/s².', 'm/s': 'Geschwindigkeiten (auch $Δv$) haben die Einheit m/s.', 's': 'Zeiten haben die Einheit s.', 'N': 'Kräfte haben die Einheit N (Newton).', 'km/h': 'Hier ist km/h gefragt.', 'kg': 'Massen haben die Einheit kg.' };

function normFormula(s) {
  let t = String(s || '').replace(/\s+/g, '');
  t = t.replace(/[÷:]/g, '/').replace(/[×·⋅∙*]/g, '*').replace(/[−–—]/g, '-');
  t = t.replace(/(delta|Delta|DELTA|δ|Δ|∆)/g, 'D');
  t = t.replace(/₁/g, '1').replace(/₂/g, '2').replace(/_/g, '');
  t = t.replace(/(^|[^A-Za-z])d(?=[vt])/g, '$1D');
  t = t.replace(/(^|[^A-Za-z])[Ff][Gg]?(?==)/, '$1F').replace(/=[Ff][Gg]?$/, '=F');
  t = t.replace(/[A-Za-z]/g, ch => (ch === 'D' || ch === 'F') ? ch : ch.toLowerCase());
  t = t.replace(/^F=mg$/, 'F=m*g').replace(/^F=gm$/, 'F=g*m').replace(/^Dv=aDt$/, 'Dv=a*Dt').replace(/^Dv=Dta$/, 'Dv=Dt*a');
  return t;
}
const TOK = { 'Δv': 'Dv', 'Δt': 'Dt', 'v₂': 'v2', 'v₁': 'v1', '−': '-', '·': '*', 'F_G': 'F' };
const tokNorm = t => TOK[t] || t;
function formulaMatches(t, acc) {
  if (acc.includes(t)) return true;
  const i = t.indexOf('=');
  return i > 0 && acc.includes(t.slice(i + 1) + '=' + t.slice(0, i));
}
function prettyFormula(t) { return String(t || '').replace(/D/g, 'Δ').replace(/\*/g, ' · ').replace(/\//g, ' / ').replace(/=/g, ' = ').replace(/-/g, ' − ').replace(/v1/g, 'v₁').replace(/v2/g, 'v₂').replace(/F(?=\s|=|$)/g, 'F_G'); }
const tileLabel = t => ({ 'Δv': 'Δ<i>v</i>', 'Δt': 'Δ<i>t</i>', 'v₂': '<i>v</i>₂', 'v₁': '<i>v</i>₁', 'F_G': '<i>F</i><sub>G</sub>', a: '<i>a</i>', g: '<i>g</i>', m: '<i>m</i>', v: '<i>v</i>', t: '<i>t</i>', s: '<i>s</i>' }[t] || esc(t));
function normWord(s) { return String(s || '').trim().toLowerCase().replace(/[.,;:!?„“”"'()]/g, '').replace(/-$/, '').replace(/\s+/g, ' '); }
function lev(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 1) return 2;
  const d = []; for (let i = 0; i <= m; i++) { d[i] = [i]; } for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function wordOk(acc, v) { const w = normWord(v); return acc.some(a => { const x = normWord(a); return x === w || (x.length >= 5 && lev(x, w) <= 1); }); }

/* ---------- Bewertung ---------- */
function ansFromRaw(q, raw) {
  if (raw == null) return null;
  if (q.type === 'formula') {
    if (typeof raw === 'string') return raw;
    if (raw.t != null) return raw.t.trim() ? normFormula(raw.t) : null;
    return raw.b && raw.b.length ? normFormula(raw.b.map(i => tokNorm(FTEST[q.f].tiles[i])).join('')) : null;
  }
  return raw;
}
function gradeNum(q, ans) {
  const val = parseNum(ans && ans.v);
  if (!isFinite(val)) return { ok: false, empty: true, msg: 'Da steht noch keine Zahl.' };
  const tol = q.tol || 0.02, targets = [q.a].concat(q.alt || []);
  const valOk = targets.some(t => approx(val, t, tol));
  const unit = (ans && ans.u) || unitFromText(ans && ans.v);
  const unitOk = !(q.units && q.unit) || unit === q.unit || (q.unitAlt || []).includes(unit);
  const base = { val, unit, valOk, unitOk };
  if (valOk && unitOk) return Object.assign(base, { ok: true });
  if (valOk) return Object.assign(base, { ok: false, err: 'einheit', msg: (unit ? 'Die Zahl stimmt! Aber die Einheit ' + unit + ' passt nicht. ' : 'Die Zahl stimmt! Aber die Einheit fehlt. ') + (UNIT_WHY[q.unit] || '') });
  const d = (q.diag || []).find(x => approx(val, x.v, 0.015));
  if (d) return Object.assign(base, { ok: false, err: d.t, msg: d.m });
  if (Math.abs(val) > 1e-3 && targets.some(t => approx(-val, t, tol))) return Object.assign(base, { ok: false, err: 'vorz', msg: 'Der Betrag stimmt, aber das Vorzeichen nicht. Danach minus Davor!' });
  if (targets.some(t => approx(val, t * 10, 0.02) || approx(val, t / 10, 0.02))) return Object.assign(base, { ok: false, err: 'rechnen', msg: 'Kommafehler? Deine Zahl ist genau 10-mal zu groß oder zu klein.' });
  if (targets.some(t => approx(val, t, 0.09))) return Object.assign(base, { ok: false, err: 'rechnen', msg: 'Knapp daneben – prüfe die Rechnung und runde erst ganz am Ende.' });
  return Object.assign(base, { ok: false, err: null, msg: 'Das Ergebnis stimmt leider nicht.' });
}
function gradeQ(q, ans) {
  switch (q.type) {
    case 'mc': { const ok = ans === q.a; return { ok, err: ok ? null : ((q.err && q.err[ans]) || q.errAll || null), msg: ok ? '' : ((q.fb && q.fb[ans]) || '') }; }
    case 'tf': { const ok = ans === q.a; return { ok, err: ok ? null : (q.errAll || null), msg: ok ? '' : 'Die Aussage ist ' + (q.a ? '<b>richtig</b>.' : '<b>falsch</b>.') }; }
    case 'num': return gradeNum(q, ans);
    case 'given': {
      const res = q.fields.map((f, i) => {
        const v = parseNum(ans && ans[i]);
        if (!isFinite(v)) return { ok: false, msg: rich(f.label) + ' fehlt noch.' };
        if (approx(v, f.a, f.tol || 0.02)) return { ok: true };
        const d = (f.diag || []).find(x => approx(v, x.v, 0.015));
        return { ok: false, err: d ? d.t : null, msg: d ? d.m : rich(f.label) + ' stimmt nicht.' + (f.hint ? ' Tipp: ' + f.hint : '') };
      });
      const ok = res.every(r => r.ok);
      return { ok, res, err: ok ? null : (res.find(r => r.err) || {}).err || null, msg: res.filter(r => !r.ok).map(r => r.msg).join('<br>'), partial: res.filter(r => r.ok).length / res.length };
    }
    case 'multi': {
      const set = new Set(ans || []), cor = new Set(q.a);
      const missing = q.a.filter(i => !set.has(i)), extra = (ans || []).filter(i => !cor.has(i));
      const ok = !missing.length && !extra.length;
      return { ok, missing, extra, partial: clamp((q.a.length - missing.length - extra.length) / q.a.length, 0, 1),
        err: ok ? null : (extra.length && (q.skills || []).includes('messung') ? 'ablenk' : null),
        msgSoft: ok ? '' : (extra.length ? 'Mindestens eine Angabe ist überflüssig – eine Ablenkung! ' : '') + (missing.length ? 'Es fehlt noch ' + (missing.length === 1 ? 'eine Angabe' : missing.length + ' Angaben') + '.' : ''),
        msg: ok ? '' : (missing.length ? 'Es fehlt: ' + missing.map(i => rich(q.opts[i])).join(', ') + '. ' : '') + (extra.length ? 'Nicht nötig: ' + extra.map(i => rich(q.opts[i])).join(', ') + '.' : '') };
    }
    case 'cloze': { const res = q.blanks.map((b, i) => wordOk(b.acc, ans && ans[i])); const ok = res.every(Boolean); return { ok, res, partial: res.filter(Boolean).length / res.length, msg: ok ? '' : (res.filter(x => !x).length === 1 ? 'Eine Lücke stimmt noch nicht.' : 'Mehrere Lücken stimmen noch nicht.') }; }
    case 'match': { const res = q.rows.map((r, i) => ans && ans[i] === r[1]); const ok = res.every(Boolean); return { ok, res, partial: res.filter(Boolean).length / res.length, msg: ok ? '' : res.filter(x => !x).length + ' von ' + res.length + ' Zuordnungen stimmen noch nicht.' }; }
    case 'formula': { const t = ans || ''; const ok = formulaMatches(t, FTEST[q.f].acc); const w = WRONGF[t]; return { ok, err: ok ? null : (w ? w[0] : 'formel'), msg: ok ? '' : (w ? w[1] : 'Das ist noch nicht die richtige Formel.') }; }
    case 'order': { const a = ans || []; const ok = a.length === q.items.length && a.every((v, i) => v === i); const fw = a.findIndex((v, i) => v !== i); return { ok, partial: a.filter((v, i) => v === i).length / q.items.length, msg: ok ? '' : 'Ab Schritt ' + (fw + 1) + ' stimmt die Reihenfolge nicht.' }; }
    case 'explain': return { ok: true };
  }
  return { ok: false };
}
function correctText(q) {
  switch (q.type) {
    case 'mc': return 'Richtig ist: ' + rich(q.opts[q.a]);
    case 'tf': return 'Die Aussage ist ' + (q.a ? 'richtig' : 'falsch') + '.';
    case 'num': return rich((q.label || '') + ' ') + '<span class="res">' + fmt(q.a) + ' ' + esc(q.unit || '') + '</span>';
    case 'given': return q.fields.map(f => rich(f.label) + ' ' + fmt(f.a) + ' ' + esc(f.unit)).join(' · ');
    case 'multi': return 'Richtig: ' + q.a.map(i => rich(q.opts[i])).join(', ');
    case 'cloze': return 'Lösung: ' + q.blanks.map(b => '<b>' + esc(b.acc[0]) + '</b>').join(' · ');
    case 'match': return q.rows.map(r => rich(r[0]) + ' → ' + esc(r[1])).join(' · ');
    case 'formula': return 'Richtig: ' + rich(FTEST[q.f].show);
    case 'order': return q.items.map((x, i) => (i + 1) + '. ' + esc(x)).join(' · ');
  }
  return '';
}
function answerText(q, raw) {
  const a = ansFromRaw(q, raw);
  if (a == null || (Array.isArray(a) && !a.length)) return '<i>keine Antwort</i>';
  switch (q.type) {
    case 'mc': return rich(q.opts[a]);
    case 'tf': return a ? 'Richtig' : 'Falsch';
    case 'num': return esc(a.v || '–') + ' ' + esc(a.u || unitFromText(a.v) || '(ohne Einheit)');
    case 'given': return q.fields.map((f, i) => rich(f.label) + ' ' + esc(a[i] || '–')).join(' · ');
    case 'multi': return a.map(i => rich(q.opts[i])).join(', ');
    case 'cloze': case 'match': return a.map(x => esc(x || '–')).join(' · ');
    case 'formula': return '<span class="m">' + esc(prettyFormula(a)) + '</span>';
    case 'order': return a.map(i => esc(q.items[i])).join(' → ');
  }
  return '';
}

/* ---------- Eingabe-HTML ---------- */
function inputHTML(q, I) {
  switch (q.type) {
    case 'mc': return '<div class="opts" role="radiogroup">' + I.ord.map((oi, k) => '<button type="button" class="opt" role="radio" aria-checked="false" data-i="' + oi + '"><span class="k">' + 'ABCDEFG'[k] + '</span><span class="ot">' + rich(q.opts[oi]) + '</span></button>').join('') + '</div>';
    case 'tf': return '<div class="tf" role="radiogroup"><button type="button" class="opt tfb" data-v="1"><span class="k">' + ico('check', 16) + '</span><span class="ot">Richtig</span></button><button type="button" class="opt tfb" data-v="0"><span class="k">' + ico('x', 16) + '</span><span class="ot">Falsch</span></button></div>';
    case 'num': return '<div class="numrow"><label class="nl" for="n' + I.id + '">' + rich(q.label || 'Ergebnis =') + '</label><input id="n' + I.id + '" class="numin" type="text" inputmode="decimal" autocomplete="off" placeholder="Zahl"><button type="button" class="btn ghost sm" data-act="neg" aria-label="Vorzeichen wechseln">±</button></div>' +
      (q.units ? '<div class="units" role="radiogroup" aria-label="Einheit">' + q.units.map(u => '<button type="button" class="chip unit" data-u="' + esc(u) + '">' + esc(u) + '</button>').join('') + '</div>' : '') +
      '<p class="tip small">Komma oder Punkt – beides geht.' + (q.units ? ' Dann die Einheit antippen.' : '') + '</p>';
    case 'given': return '<div class="giv">' + q.fields.map((f, i) => '<div class="numrow"><label class="nl" for="g' + I.id + '_' + i + '">' + rich(f.label) + '</label><input id="g' + I.id + '_' + i + '" class="numin gin" type="text" inputmode="decimal" autocomplete="off" placeholder="Zahl"><span class="gu">' + esc(f.unit) + '</span></div>').join('') + '</div><p class="tip small">Komma oder Punkt – beides geht.</p>';
    case 'multi': return '<p class="small">Mehrere Antworten möglich – tippe alle passenden an.</p><div class="chips">' + I.ord.map(oi => '<button type="button" class="chip mchip" aria-pressed="false" data-i="' + oi + '">' + rich(q.opts[oi]) + '</button>').join('') + '</div>';
    case 'cloze': return '<p class="clozet">' + rich(q.text).replace(/\[(\d)\]/g, (_, n) => '<input class="clz" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lücke ' + n + '">') + '</p>';
    case 'match': return '<div class="match">' + q.rows.map((r, i) => '<label class="mrow"><span>' + rich(r[0]) + '</span><select class="msel" data-r="' + i + '"><option value="">– wählen –</option>' + I.choices.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('') + '</select></label>').join('') + '</div>';
    case 'formula': {
      const T = FTEST[q.f];
      return '<div class="fbuild"><div class="fslot" aria-live="polite"></div><div class="tiles">' + I.tiles.map(i => '<button type="button" class="tile" data-ti="' + i + '">' + tileLabel(T.tiles[i]) + '</button>').join('') + '</div>' +
        '<div class="row"><button type="button" class="btn ghost sm" data-act="fundo">' + ico('undo', 16) + ' Zurück</button><button type="button" class="btn ghost sm" data-act="fclear">Leeren</button><button type="button" class="linkbtn" data-act="ftype">Lieber tippen</button></div>' +
        '<div class="ftyped" hidden><input class="txtin fti" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="z. B. a = dv/dt"><p class="small">Δ als „d" oder „delta", Brüche mit „/", mal mit „*".</p></div></div>';
    }
    case 'explain': return '<textarea class="expl" placeholder="Schreib deine Erklärung in ganzen Sätzen – so wie in der Arbeit."></textarea>';
    case 'order': return '<div class="order"><div class="ord-ans"></div><div class="ord-pool">' + I.ord.map(oi => '<button type="button" class="chip ochip" data-i="' + oi + '">' + esc(q.items[oi]) + '</button>').join('') + '</div></div>';
  }
  return '';
}

/* ---------- Komponente ---------- */
function mountQ(root, q, o) {
  o = o || {};
  if (q.type === 'parts') return mountParts(root, q, o);
  if (q.type === 'card') return mountCard(root, q, o);
  const mode = o.mode || 'learn';
  const I = { id: ++UID, sel: null, multi: [], built: [], typed: false, ordAns: [], unit: null, attempt: 0, locked: false, struck: new Set(), firstOk: false, firstErr: null, resolvedSent: false };
  if (q.type === 'mc' || q.type === 'multi') I.ord = q.noShuffle ? q.opts.map((_, i) => i) : R.shuffle(q.opts.map((_, i) => i));
  if (q.type === 'match') I.choices = R.shuffle(q.choices);
  if (q.type === 'order') I.ord = R.shuffle(q.items.map((_, i) => i));
  if (q.type === 'formula') I.tiles = R.shuffle(FTEST[q.f].tiles.map((_, i) => i));
  const key = q.key || (q.id ? 'q:' + q.id : null);
  const maxA = o.maxAttempts || ((q.type === 'tf' || (q.type === 'mc' && q.opts.length <= 2)) ? 1 : 2);
  root.innerHTML = '<div class="q" data-t="' + q.type + '">' + (q.q ? '<div class="qq">' + rich(q.q) + '</div>' : '') + '<div class="qin">' + inputHTML(q, I) + '</div>' + (mode === 'exam' ? '' : '<div class="qbar"></div>') + '<div class="qfb" aria-live="polite"></div></div>';
  const qel = root.firstElementChild, qin = $('.qin', qel), bar = $('.qbar', qel), fbox = $('.qfb', qel);

  function raw() {
    switch (q.type) {
      case 'mc': case 'tf': return I.sel;
      case 'num': { const v = $('.numin', qin).value; return v.trim() || I.unit ? { v, u: I.unit } : null; }
      case 'given': case 'cloze': { const vals = $$(q.type === 'given' ? '.gin' : '.clz', qin).map(x => x.value); return vals.some(v => v.trim()) ? vals : null; }
      case 'match': { const vals = $$('.msel', qin).map(x => x.value); return vals.some(v => v) ? vals : null; }
      case 'multi': return I.multi.length ? I.multi.slice() : null;
      case 'formula': return I.typed ? { t: $('.fti', qin).value } : (I.built.length ? { b: I.built.slice() } : null);
      case 'explain': { const t = $('.expl', qin).value; return t.trim() ? t : null; }
      case 'order': return I.ordAns.length ? I.ordAns.slice() : null;
    }
    return null;
  }
  function complete() {
    const r = raw();
    if (r == null) return false;
    switch (q.type) {
      case 'num': return !!String(r.v).trim();
      case 'given': case 'cloze': case 'match': return r.every(v => String(v).trim());
      case 'formula': return ansFromRaw(q, r) != null;
      case 'explain': return r.trim().length >= 8;
      case 'order': return r.length === q.items.length;
    }
    return true;
  }
  function changed() {
    if (mode === 'exam') { if (o.onChange) o.onChange(raw()); return; }
    const b = $('[data-act="check"]', bar);
    if (b) b.disabled = !complete();
  }
  function setRaw(v) {
    if (v == null) return;
    switch (q.type) {
      case 'mc': case 'tf': I.sel = v; paintSel(); break;
      case 'num': $('.numin', qin).value = v.v || ''; I.unit = v.u || null; paintUnits(); break;
      case 'given': case 'cloze': $$(q.type === 'given' ? '.gin' : '.clz', qin).forEach((x, i) => { x.value = v[i] || ''; }); break;
      case 'match': $$('.msel', qin).forEach((x, i) => { x.value = v[i] || ''; }); break;
      case 'multi': I.multi = v.slice(); $$('.mchip', qin).forEach(c => c.setAttribute('aria-pressed', I.multi.includes(+c.dataset.i) ? 'true' : 'false')); break;
      case 'formula': if (v.t != null) { I.typed = true; $('.ftyped', qin).hidden = false; $('.fti', qin).value = v.t; } else { I.built = (v.b || []).slice(); } paintFormula(); break;
      case 'explain': $('.expl', qin).value = v; break;
      case 'order': I.ordAns = v.slice(); paintOrder(); break;
    }
  }
  function paintSel() {
    if (q.type === 'mc') $$('.opt', qin).forEach(b => { const on = +b.dataset.i === I.sel; b.classList.toggle('sel', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    if (q.type === 'tf') $$('.tfb', qin).forEach(b => { const on = I.sel === (b.dataset.v === '1'); b.classList.toggle('sel', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  }
  function paintUnits() { $$('.unit', qin).forEach(c => c.classList.toggle('on', c.dataset.u === I.unit)); }
  function paintFormula() {
    const T = FTEST[q.f], slot = $('.fslot', qin);
    slot.innerHTML = I.built.length ? I.built.map((ti, k) => '<button type="button" class="tile in" data-bi="' + k + '">' + tileLabel(T.tiles[ti]) + '</button>').join('') : '<span class="ph">Tippe die Bausteine in der richtigen Reihenfolge an …</span>';
    $$('.tile[data-ti]', qin).forEach(b => { b.disabled = I.locked || I.built.includes(+b.dataset.ti); });
    $('.tiles', qin).hidden = I.typed; $('.fslot', qin).hidden = I.typed;
    $$('[data-act="fundo"],[data-act="fclear"]', qin).forEach(b => { b.hidden = I.typed; });
  }
  function paintOrder() {
    $('.ord-ans', qin).innerHTML = I.ordAns.map(i => '<button type="button" class="chip ochip" data-oi="' + i + '">' + esc(q.items[i]) + '</button>').join('');
    $$('.ord-pool .ochip', qin).forEach(c => { c.hidden = I.ordAns.includes(+c.dataset.i); });
  }
  function lock(on) {
    I.locked = on;
    $$('button, input, select, textarea', qin).forEach(el => {
      if (!on && el.classList.contains('opt') && I.struck.has(+el.dataset.i)) return;
      el.disabled = on;
    });
    if (q.type === 'formula') paintFormula();
  }
  function clearMarks() {
    $$('.right, .wrong, .ok, .bad, .miss', qin).forEach(el => el.classList.remove('right', 'wrong', 'ok', 'bad', 'miss'));
  }
  function paint(g, r, reveal) {
    clearMarks();
    switch (q.type) {
      case 'mc': $$('.opt', qin).forEach(b => { const i = +b.dataset.i; if (i === r && !g.ok) b.classList.add('wrong'); if (i === q.a && (g.ok || reveal)) b.classList.add('right'); }); break;
      case 'tf': $$('.tfb', qin).forEach(b => { const v = b.dataset.v === '1'; if (v === r && !g.ok) b.classList.add('wrong'); if (v === q.a && (g.ok || reveal)) b.classList.add('right'); }); break;
      case 'num': $('.numin', qin).classList.add(g.valOk ? 'ok' : 'bad'); $$('.unit', qin).forEach(c => { if (c.dataset.u === g.unit) c.classList.add(g.unitOk ? 'right' : 'wrong'); if (reveal && c.dataset.u === q.unit && !g.unitOk) c.classList.add('right'); }); break;
      case 'given': $$('.gin', qin).forEach((x, i) => x.classList.add(g.res[i].ok ? 'ok' : 'bad')); break;
      case 'multi': $$('.mchip', qin).forEach(c => { const i = +c.dataset.i, on = I.multi.includes(i), cor = q.a.includes(i); if (on && cor && (g.ok || reveal)) c.classList.add('right'); if (on && !cor) c.classList.add('wrong'); if (!on && cor && reveal) c.classList.add('miss'); }); break;
      case 'cloze': $$('.clz', qin).forEach((x, i) => x.classList.add(g.res[i] ? 'ok' : 'bad')); break;
      case 'match': $$('.mrow', qin).forEach((x, i) => x.classList.add(g.res[i] ? 'ok' : 'bad')); break;
      case 'formula': $('.fslot', qin).classList.add(g.ok ? 'ok' : 'bad'); break;
    }
  }
  function resolved() {
    if (I.resolvedSent) return;
    I.resolvedSent = true;
    if (o.onResolved) o.onResolved({ firstOk: I.firstOk, ok: true, err: I.firstErr });
  }
  function nextBtn(label) { return o.onNext ? '<button type="button" class="btn" data-act="next">' + (label || o.nextLabel || 'Weiter') + ' ' + ico('arrow', 18) + '</button>' : ''; }
  function rec(ok, g, extra) {
    if (o.norec) return;
    record(Object.assign({ key, skills: q.skills || [], ok, err: g && g.err, ctx: o.ctx, review: q.review, imp: q.imp, noSrs: o.noSrs }, extra || {}));
  }

  function check() {
    if (!complete()) return;
    const r = raw();
    if (q.type === 'num' && q.units && q.unit && !(r.u || unitFromText(r.v))) {
      const u = $('.units', qin); u.classList.add('nag');
      fbox.innerHTML = '<div class="fb"><div class="mk">!</div><div><h4>Fast fertig: Welche Einheit?</h4><p>Tippe noch die Einheit an. In der Arbeit gibt es ohne Einheit Punktabzug!</p></div></div>';
      return;
    }
    const a = ansFromRaw(q, r);
    if (mode === 'quiet') { lock(true); bar.innerHTML = ''; if (o.onQuietAnswer) o.onQuietAnswer(a, false, gradeQ(q, a)); return; }
    if (q.type === 'explain') return explainFlow(a);
    I.attempt++;
    const g = gradeQ(q, a);
    lock(true);
    paint(g, a, false);
    bar.innerHTML = '';
    if (g.ok) {
      rec(true, g, { retry: I.attempt > 1 });
      I.firstOk = I.attempt === 1;
      showOk();
    } else {
      if (I.attempt === 1) { rec(false, g); I.firstErr = g.err || null; }
      if (I.attempt < maxA) showRetry(g); else showFinal(g, a);
    }
  }
  let fbBar = null;
  function showOk() {
    const praise = I.attempt > 1 ? 'Jetzt stimmt’s!' : R.pick(['Richtig!', 'Genau!', 'Stark!', 'Sehr gut!', 'Perfekt!']);
    fbox.innerHTML = '<div class="fb ok"><div class="mk">' + (I.attempt > 1 ? 'r' : '✓') + '</div><div><h4>' + praise + '</h4>' + (q.ex ? '<p>' + rich(q.ex) + '</p>' : '') +
      (q.mean ? '<p class="small"><b>Bedeutung:</b> ' + rich(q.mean) + '</p>' : '') + '<div class="fu"></div><div class="fbbar"></div></div></div>';
    fbBar = $('.fbbar', fbox); // eigene Leiste merken, bevor die Nachfrage eine eigene bekommt
    if (q.fu && I.attempt === 1 && mode === 'learn') {
      const fu = $('.fu', fbox);
      fu.innerHTML = '<div class="fuh">Kurzer Verständnis-Check – damit wir sicher sind, dass es kein Glück war:</div><div class="fuq"></div>';
      mountQ($('.fuq', fu), q.fu, { ctx: o.ctx, maxAttempts: 1, noSrs: true, noGuess: true, noRepeatNote: true, onResolved: r => {
        if (!r.firstOk) { markGuessed(key, q.skills, q.review); I.firstOk = false; }
        finishBar(!r.firstOk);
      } });
    } else finishBar(false);
  }
  function finishBar(fuWrong) {
    const fb = fbBar || $('.fbbar', fbox);
    const canGuess = I.attempt === 1 && mode === 'learn' && !o.noGuess && !fuWrong;
    fb.innerHTML = (fuWrong ? '<span class="small">' + ico('repeat', 16) + ' Die Frage hattest du richtig, die Begründung noch nicht – beides kommt später nochmal.</span>' : canGuess ? '<button type="button" class="linkbtn" data-act="guess">Ehrlich gesagt: geraten</button>' : '<span></span>') + nextBtn();
    resolved();
  }
  function showRetry(g) {
    const sk = (q.skills || [])[0];
    const why = g.msgSoft || g.msg || 'Das passt leider noch nicht.';
    fbox.innerHTML = '<div class="fb bad"><div class="mk">✗</div><div><h4>Noch nicht richtig – kein Problem.</h4><p><b>Warum:</b> ' + rich(why) + '</p>' +
      '<div class="sec"><b>So denkst du richtig:</b> ' + rich(q.hint || HINT[sk] || '') + '</div>' +
      '<div class="sec"><b>Einfacheres Beispiel:</b> ' + rich(q.simple || SIMPLE[sk] || '') + '</div>' +
      '<div class="fbbar"><span></span><button type="button" class="btn" data-act="retry">' + ico('repeat', 18) + ' Jetzt nochmal versuchen</button></div></div></div>';
  }
  function showFinal(g, a) {
    const sk = (q.skills || [])[0];
    paint(g, a, true);
    const sol = q.sol || (q.ex ? correctText(q) + '<br>' + q.ex : correctText(q));
    fbox.innerHTML = '<div class="fb bad"><div class="mk">f</div><div><h4>' + (maxA === 1 ? 'Leider falsch – so ist es richtig:' : 'Hier ist die Lösung:') + '</h4>' +
      (g.msg ? '<p><b>' + (maxA === 1 ? 'Warum' : 'Dein Fehler') + ':</b> ' + rich(g.msg) + '</p>' : '') + '<div>' + rich(sol) + '</div>' +
      (maxA === 1 ? '<div class="sec"><b>Einfacheres Beispiel:</b> ' + rich(q.simple || SIMPLE[sk] || '') + '</div>' : '') +
      (o.noRepeatNote ? '' : '<p class="small">' + ico('repeat', 16) + ' Keine Sorge – eine ähnliche Frage kommt später nochmal, damit es sitzt.</p>') +
      '<div class="fbbar"><span></span>' + nextBtn(o.onNext ? 'Verstanden – weiter' : '') + '</div></div></div>';
    I.firstOk = false;
    resolved();
  }
  function explainFlow(text) {
    lock(true); bar.innerHTML = '';
    const found = q.keys.map(k => new RegExp(k.re, 'i').test(text));
    const n = found.filter(Boolean).length, sugg = n === q.keys.length ? 2 : n ? 1 : 0;
    fbox.innerHTML = '<div class="fb"><div class="mk">?</div><div><h4>Vergleiche mit der Musterantwort</h4><p class="small">Diese Punkte gehören hinein (automatisch in deinem Text gesucht):</p><ul class="keys">' +
      q.keys.map((k, i) => '<li class="' + (found[i] ? 'hit' : 'miss') + '">' + (found[i] ? '✓ ' : '○ ') + esc(k.l) + '</li>').join('') + '</ul>' +
      '<div class="box merke"><b>Musterantwort:</b> ' + rich(q.model) + '</div><p><b>Wie gut war deine Erklärung?</b> Sei ehrlich – dann weiß ich, was wir wiederholen.</p>' +
      '<div class="row">' + [[2, 'Alles drin'], [1, 'Teilweise'], [0, 'Fehlt viel']].map(x => '<button type="button" class="btn sm ' + (x[0] === sugg ? '' : 'ghost') + '" data-act="rate" data-r="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><div class="fbbar"></div></div></div>';
  }

  qel.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t || t.closest('.q') !== qel || t.disabled) return;
    const act = t.dataset.act;
    if (act === 'check') return check();
    if (act === 'idk') { lock(true); bar.innerHTML = ''; if (o.onQuietAnswer) o.onQuietAnswer(null, true, { ok: false }); return; }
    if (act === 'retry') {
      if (q.type === 'mc' && I.sel != null) { I.struck.add(I.sel); const b = $('.opt[data-i="' + I.sel + '"]', qin); if (b) b.classList.add('struck'); I.sel = null; paintSel(); }
      if (q.type === 'multi') { /* Auswahl bleibt zum Korrigieren */ }
      fbox.innerHTML = ''; clearMarks(); lock(false);
      $$('.opt.struck', qin).forEach(b => { b.disabled = true; });
      bar.innerHTML = '<button type="button" class="btn" data-act="check">Prüfen</button>';
      changed();
      const f = $('input, select, textarea', qin); if (f && q.type !== 'mc') f.focus();
      return;
    }
    if (act === 'next') { if (o.onNext) o.onNext({ firstOk: I.firstOk, ok: true, err: I.firstErr }); return; }
    if (act === 'guess') { markGuessed(key, q.skills, q.review); I.firstOk = false; t.outerHTML = '<span class="small">Danke für deine Ehrlichkeit! Ich frage dich das gleich nochmal anders.</span>'; return; }
    if (act === 'rate') {
      const r = +t.dataset.r;
      rec(r >= 1, null, { guessed: r === 1 });
      I.firstOk = r === 2;
      const fb = $('.fb', fbox); fb.classList.add(r === 2 ? 'ok' : 'bad'); $('.mk', fb).textContent = r === 2 ? '✓' : '~';
      $$('[data-act="rate"]', fbox).forEach(b => { b.disabled = true; });
      $('.fbbar', fbox).innerHTML = '<span class="small">' + (r === 2 ? 'Super – genau so schreibst du es in der Arbeit.' : 'Lies die Musterantwort laut vor – das hilft beim Merken. Die Frage kommt später nochmal.') + '</span>' + nextBtn();
      resolved();
      return;
    }
    if (act === 'neg') { const inp = $('.numin', qin); const v = inp.value.trim(); inp.value = v.startsWith('-') || v.startsWith('−') ? v.slice(1) : '-' + v; changed(); return; }
    if (act === 'fundo') { I.built.pop(); paintFormula(); changed(); return; }
    if (act === 'fclear') { I.built = []; paintFormula(); changed(); return; }
    if (act === 'ftype') { I.typed = !I.typed; $('.ftyped', qin).hidden = !I.typed; t.textContent = I.typed ? 'Lieber Bausteine' : 'Lieber tippen'; paintFormula(); changed(); if (I.typed) $('.fti', qin).focus(); return; }
    if (I.locked) return;
    if (t.classList.contains('opt') && q.type === 'mc') { I.sel = +t.dataset.i; paintSel(); changed(); return; }
    if (t.classList.contains('tfb')) { I.sel = t.dataset.v === '1'; paintSel(); changed(); return; }
    if (t.classList.contains('unit')) { I.unit = t.dataset.u; paintUnits(); $$('.units', qin).forEach(u => u.classList.remove('nag')); changed(); return; }
    if (t.classList.contains('mchip')) { const i = +t.dataset.i; I.multi = I.multi.includes(i) ? I.multi.filter(x => x !== i) : I.multi.concat([i]); t.setAttribute('aria-pressed', I.multi.includes(i) ? 'true' : 'false'); changed(); return; }
    if (t.dataset.ti != null) { I.built.push(+t.dataset.ti); paintFormula(); changed(); return; }
    if (t.dataset.bi != null) { I.built.splice(+t.dataset.bi, 1); paintFormula(); changed(); return; }
    if (t.classList.contains('ochip')) { if (t.dataset.oi != null) I.ordAns = I.ordAns.filter(x => x !== +t.dataset.oi); else I.ordAns.push(+t.dataset.i); paintOrder(); changed(); return; }
  });
  qel.addEventListener('input', e => { if (e.target.closest('.q') === qel) changed(); });
  qel.addEventListener('change', e => { if (e.target.closest('.q') === qel) changed(); });
  qel.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input') && e.target.closest('.q') === qel && mode !== 'exam') { e.preventDefault(); const b = $('[data-act="check"]', bar); if (b && !b.disabled) check(); } });

  if (q.type === 'formula') paintFormula();
  if (mode === 'exam') { if (o.init != null) setRaw(o.init); }
  else {
    bar.innerHTML = mode === 'quiet' ? '<button type="button" class="btn" data-act="check" disabled>Antworten</button><button type="button" class="btn ghost" data-act="idk">Weiß ich (noch) nicht</button>'
      : '<button type="button" class="btn" data-act="check" disabled>' + (q.type === 'explain' ? 'Mit Musterantwort vergleichen' : 'Prüfen') + '</button>';
  }
  return { root, raw };
}

/* ---------- Mehrteilige Aufgaben ---------- */
function mountParts(root, q, o) {
  const res = [];
  let i = 0;
  const letters = 'abcdefgh';
  root.innerHTML = '<div class="parts">' + (q.title ? '<h3>' + rich(q.title) + '</h3>' : '') + (q.intro ? '<div class="pintro">' + rich(q.intro) + '</div>' : '') + '<div class="plist"></div></div>';
  const list = $('.plist', root);
  const label = k => q.parts[k].plabel || ('Teil ' + letters[k] + ')');
  function show() {
    const p = q.parts[i];
    const box = document.createElement('div');
    box.className = 'part';
    box.innerHTML = '<div class="ph">' + rich(label(i)) + '</div><div class="pq"></div>';
    list.appendChild(box);
    const last = i === q.parts.length - 1;
    mountQ($('.pq', box), p, Object.assign({}, o, { noSrs: true, noRepeatNote: true, onResolved: null, nextLabel: last ? (o.nextLabel || 'Weiter') : 'Weiter zu ' + label(i + 1),
      onNext: r => { res.push(r); box.classList.add('donep'); $$('[data-act="next"]', box).forEach(b => b.remove()); i++; if (i < q.parts.length) show(); else finish(); } }));
    if (i > 0) setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }
  function finish() {
    const ok = res.filter(r => r.firstOk).length;
    const all = ok === res.length;
    if (!o.noSrs && q.key) { srsUpdate(q.key, all ? (S.srs[q.key] ? 2 : 3) : 0, q.imp, q.skills); if (all && !S.srs[q.key].lap) delete S.srs[q.key]; save(); }
    if (o.onNext) o.onNext({ firstOk: all, ok: true, score: ok / res.length, parts: res });
    if (o.onResolved) o.onResolved({ firstOk: all, ok: true, score: ok / res.length });
  }
  show();
  return { root };
}

/* ---------- Karteikarte (in Wiederholungen) ---------- */
function mountCard(root, q, o) {
  const c = q.card;
  root.innerHTML = '<div class="fc"><div class="front">' + rich(c.f) + '</div><div class="cin"><input class="txtin" type="text" autocomplete="off" placeholder="Deine Antwort (optional) – erst denken, dann aufdecken"></div>' +
    '<div class="row" style="justify-content:center"><button type="button" class="btn" data-act="flip">Aufdecken</button></div><div class="back" hidden>' + rich(c.b) + '</div></div>' +
    '<div class="rate" hidden>' + [[0, 'Nochmal', 'wusste ich nicht'], [1, 'Schwer', 'fast'], [2, 'Gut', 'gewusst'], [3, 'Leicht', 'sofort']].map(x => '<button type="button" class="btn ' + (x[0] === 0 ? 'warn' : x[0] === 3 ? 'good' : 'sec') + '" data-r="' + x[0] + '">' + x[1] + '<small>' + x[2] + '</small></button>').join('') + '</div>';
  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.act === 'flip') { $('.back', root).hidden = false; t.parentElement.remove(); $('.rate', root).hidden = false; return; }
    if (t.dataset.r != null) {
      const r = +t.dataset.r;
      srsUpdate(q.key, r, c.imp, [c.sk]);
      record({ key: q.key, skills: [c.sk], ok: r >= 2, noSrs: true, ctx: 'karte' });
      S.cards[c.id] = (S.cards[c.id] || 0) + 1;
      S.flags.cardsN = (S.flags.cardsN || 0) + 1;
      save();
      $$('.rate button', root).forEach(b => { b.disabled = true; });
      if (o.onNext) o.onNext({ firstOk: r >= 2, ok: true, rating: r });
    }
  });
  return { root };
}
