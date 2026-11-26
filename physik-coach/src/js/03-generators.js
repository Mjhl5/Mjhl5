/* ===================== Aufgaben-Generatoren ===================== */
const U_V = ['m/s', 'm/s²', 'km/h', 's'];
const U_A = ['m/s', 'm/s²', 's', 'N'];
const U_G = ['m/s', 'm/s²', 'N/kg', 'N'];
const U_T = ['s', 'm/s', 'm/s²'];
const U_F = ['N', 'kg', 'N/kg', 'm/s²'];
const PK = ['mond', 'mars', 'erde', 'jupiter'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pName = k => PLANETS[k] ? PLANETS[k].n : '';
const artDem = k => (k === 'erde' ? 'der Erde' : 'dem ' + pName(k)); // "auf dem Mond", "auf der Erde"
const refLine = keys => keys.map(k => pName(k) + ' ' + fmt(PLANETS[k].g)).join(' · ') + ' m/s²';

/* passende Fallzeit, damit Werte realistisch bleiben */
function pickDt(g, v1, maxL) {
  const c = [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2];
  const ok = c.filter(dt => { const v2 = v1 + g * dt; const L = (v1 + v2) / 2 * dt; return g * dt >= 0.5 && L <= (maxL || 2.6) && L >= 0.2; });
  return R.pick(ok.length ? ok : [0.2]);
}
function seriesDts(g) {
  const pools = g < 2.5 ? [1.0, 1.2, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5] : g < 6 ? [0.5, 0.8, 1.0, 1.2, 1.5, 2.0, 2.5, 3.0] : g < 14 ? [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2] : [0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5];
  return R.sample(pools, 3).sort((a, b) => a - b);
}
function makeSeries(g) {
  const dt = seriesDts(g);
  const dv = dt.map(t => round(g * t * (1 + R.float(-0.04, 0.04, 3)), 1));
  return { dt, dv };
}
function seriesStats(s) {
  const r = s.dv.map((v, i) => v / s.dt[i]);
  return { r, mean: avg(r), alt: sum(s.dv) / sum(s.dt) };
}
function closestBody(g, keys) { // null wenn nichts nah genug (> 10 %)
  let best = null, bd = 1e9;
  keys.forEach(k => { const d = Math.abs(g - PLANETS[k].g) / PLANETS[k].g; if (d < bd) { bd = d; best = k; } });
  return bd <= 0.1 ? best : null;
}
function seriesTable(s, label) {
  return '<div class="sheet-t"><table>' + (label ? '<caption class="small" style="text-align:left;padding:6px 10px">' + label + '</caption>' : '') +
    '<tr><th>Δv in m/s</th>' + s.dv.map(v => '<td>' + fmt(v, 2) + '</td>').join('') + '</tr>' +
    '<tr><th>Δt in s</th>' + s.dt.map(v => '<td>' + fmt(v, 2) + '</td>').join('') + '</tr></table></div>';
}
function seriesSolution(s, keys, label) {
  const st = seriesStats(s);
  const k = closestBody(st.mean, keys);
  return '<p>' + (label || '') + ' ' + st.r.map((x, i) => '$' + fmt(s.dv[i]) + ' : ' + fmt(s.dt[i]) + ' ≈ ' + fmt(x) + '$').join(' · ') + '</p>' +
    '<p>Mittelwert $≈ ' + fmt(st.mean) + ' [m/s²]$ → <b>' + (k ? pName(k) + ' (' + fmt(PLANETS[k].g) + ' m/s²)' : 'passt zu keinem der angegebenen Himmelskörper') + '</b></p>';
}
const WHO = ['Ein Roboter', 'Eine Raumsonde', 'Ein Landemodul', 'Eine Forscherin', 'Ein Erkundungsroboter'];
const OBJ = [['einen Stein', 'der Stein'], ['eine Metallkugel', 'die Kugel'], ['einen Holzwürfel', 'der Würfel'], ['eine Gummikugel', 'die Kugel']];
const PLACE = ['auf einem fremden Planeten', 'auf dem Exoplaneten Kepler-7c', 'auf einem unbekannten Himmelskörper', 'auf dem Planeten Xeno-4'];

function deviceValues(includeX) {
  const pool = includeX ? PK.concat(['x']) : PK;
  const pk = R.pick(pool);
  const g = pk === 'x' ? R.pick([0.8, 2.4, 5.6, 6.3, 12.5, 15.2]) : PLANETS[pk].g;
  const v1 = R.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2]);
  const dt = pickDt(g, v1);
  return { pk, g, v1, dt, who: R.int(0, WHO.length - 1), obj: R.int(0, OBJ.length - 1), place: R.int(0, PLACE.length - 1), m: R.pick([0.2, 0.5, 0.8, 1.2, 2, 3.5]), vol: R.pick([8, 10, 15, 25, 40, 60, 120]), temp: R.pick([-180, -60, -20, 15, 85, 200, 350]) };
}
function deviceDerived(p) {
  const v2 = round(p.v1 + p.g * p.dt, 2);
  const dv = round(v2 - p.v1, 2);
  const gA = dv / p.dt;
  const L = Math.round((p.v1 + v2) / 2 * p.dt * 100);
  return { v2, dv, gA, L };
}
function deviceText(p, d) {
  const o = OBJ[p.obj];
  return WHO[p.who] + ' lässt ' + PLACE[p.place] + ' ' + o[0] + ' (m = ' + fmt(p.m) + ' kg, V = ' + p.vol + ' cm³) durch ein ' + d.L + ' cm langes Messgerät fallen. Es gibt keine Atmosphäre, die Temperatur beträgt ' + fmt(p.temp) + ' °C. Beim Eintritt ist ' + o[1] + ' $' + fmt(p.v1) + ' [m/s]$ schnell, beim Austritt $' + fmt(d.v2) + ' [m/s]$. ' + cap(o[1]) + ' braucht ' + fmt(p.dt) + ' s durch das Gerät.';
}
function gDiag(p, d) {
  return [
    { v: d.v2 / p.dt, t: 'v1', m: 'Du hast $v₂ : Δt$ gerechnet. Der Körper war beim Eintritt schon ' + fmt(p.v1) + ' m/s schnell – zuerst $Δv = v₂ − v₁$!' },
    { v: p.dt / d.dv, t: 'kehr', m: 'Umgedreht: $Δt : Δv$. Richtig ist $Δv : Δt$.' },
    { v: d.dv * p.dt, t: 'mal', m: 'Malgenommen statt geteilt.' },
    { v: d.dv, t: 'ungeteilt', m: fmt(d.dv) + ' m/s ist erst $Δv$. Jetzt noch durch ' + fmt(p.dt) + ' s teilen.' },
    { v: (d.v2 + p.v1) / p.dt, t: 'summe', m: 'Plus statt Minus: $Δv = v₂ − v₁$.' },
    { v: d.L / 100 / p.dt, t: 'ablenk', m: 'Du hast die Länge des Geräts benutzt – die brauchst du für $g = {Δv|Δt}$ nicht.' },
    { v: p.m * d.gA, t: 'ablenk', m: 'Du hast mit der Masse gerechnet – die spielt für $g$ keine Rolle.' },
  ];
}
function gSol(p, d) {
  return six({ geg: '$v₁ = ' + fmt(p.v1) + ' [m/s]$, $v₂ = ' + fmt(d.v2) + ' [m/s]$, $Δt = ' + fmt(p.dt) + ' [s]$', ges: 'Ortsfaktor $g$', formel: '$g = {Δv|Δt}$ mit $Δv = v₂ − v₁$', ein: '$g = {' + fmt(d.v2) + ' [m/s] − ' + fmt(p.v1) + ' [m/s]|' + fmt(p.dt) + ' [s]}$', re: '$Δv = ' + fmt(d.dv) + ' [m/s]$ → $' + fmt(d.dv) + ' : ' + fmt(p.dt) + ' ≈ ' + fmt(d.gA) + '$', erg: '$g ≈ ' + fmt(d.gA) + ' [m/s²]$' });
}
function bodyMC(keys, answerKey, withNone) {
  const opts = keys.map(k => pName(k) + ' (' + fmt(PLANETS[k].g) + ' m/s²)');
  if (withNone) opts.push('Zu keinem davon');
  const a = answerKey ? keys.indexOf(answerKey) : opts.length - 1;
  return { opts, a, noShuffle: true };
}

const GEN = {
  dv: { lv: 2, sk: ['delta'],
    make() { const brake = Math.random() < 0.3; let v1 = R.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]); const d = R.pick([1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7]); if (brake) v1 = v1 + d + R.pick([0, 1, 2]); return { v1, d: brake ? -d : d, c: brake ? R.int(1, 3) : R.int(0, 3) }; },
    build(p) {
      const v2 = round(p.v1 + p.d, 2);
      const t = [
        'Ein Stein tritt mit $v₁ = ' + fmt(p.v1) + ' [m/s]$ in ein Messgerät ein und verlässt es mit $v₂ = ' + fmt(v2) + ' [m/s]$.',
        'Eine Radfahrerin fährt zuerst mit ' + fmt(p.v1) + ' m/s, kurz darauf mit ' + fmt(v2) + ' m/s.',
        'Ein Ball rollt mit ' + fmt(p.v1) + ' m/s. Etwas später ist er ' + fmt(v2) + ' m/s schnell.',
        'Ein Aufzug fährt mit ' + fmt(p.v1) + ' m/s. Kurz danach fährt er mit ' + fmt(v2) + ' m/s.'][p.c];
      return { type: 'num', skills: ['delta'], q: t + ' Wie groß ist die Geschwindigkeitsänderung $Δv$?', label: '$Δv$ =', a: p.d, unit: 'm/s', units: ['m/s', 'm/s²', 's'],
        diag: [{ v: v2 + p.v1, t: 'summe', m: 'Du hast addiert. Δ heißt Differenz: Danach minus Davor.' }, { v: -p.d, t: 'vorz', m: 'Vorzeichen vertauscht: Danach minus Davor, also $v₂ − v₁$.' }, { v: v2, t: 'v1', m: 'Das ist $v₂$. Gefragt ist die <b>Änderung</b>.' }],
        sol: '$Δv = v₂ − v₁ = ' + fmt(v2) + ' [m/s] − ' + fmt(p.v1) + ' [m/s] = ' + fmt(p.d) + ' [m/s]$' + (p.d < 0 ? ' – negativ, weil es langsamer wurde.' : '') };
    } },
  a0: { lv: 2, sk: ['formel'],
    make() { let a, dt; do { a = R.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]); dt = R.pick([2, 2.5, 3, 4, 5, 6, 8]); } while (a * dt > 40 || a * dt < 2); return { a, dt, c: R.int(0, 3) }; },
    build(p) {
      const v2 = round(p.a * p.dt, 2);
      const who = ['Ein E-Scooter', 'Eine Sprinterin', 'Ein Rennwagen', 'Ein Zug'][p.c];
      return { type: 'num', skills: ['formel'], q: who + ' startet aus dem Stand und ist nach ' + fmt(p.dt) + ' s ' + fmt(v2) + ' m/s schnell. Berechne die Beschleunigung.', label: '$a$ =', a: p.a, unit: 'm/s²', units: U_A,
        diag: [{ v: p.dt / v2, t: 'kehr', m: 'Umgedreht: Zeit durch Geschwindigkeit. Richtig: $Δv : Δt$.' }, { v: v2 * p.dt, t: 'mal', m: 'Malgenommen – Beschleunigung ist Änderung <b>pro</b> Zeit.' }, { v: v2, t: 'ungeteilt', m: 'Das ist erst $Δv$. Jetzt noch durch ' + fmt(p.dt) + ' s teilen.' }],
        sol: six({ geg: '$v₁ = 0$, $v₂ = ' + fmt(v2) + ' [m/s]$, $Δt = ' + fmt(p.dt) + ' [s]$', ges: '$a$', formel: '$a = {Δv|Δt}$', ein: '$a = {' + fmt(v2) + ' [m/s] − 0|' + fmt(p.dt) + ' [s]}$', re: '$' + fmt(v2) + ' : ' + fmt(p.dt) + ' = ' + fmt(p.a) + '$', erg: '$a = ' + fmt(p.a) + ' [m/s²]$' }), mean: 'Jede Sekunde ' + fmt(p.a) + ' m/s schneller.' };
    } },
  a: { lv: 2, sk: ['formel', 'delta'],
    make() { return { v1: R.int(2, 8), a: R.pick([0.5, 1, 1.5, 2, 2.5, 3]), dt: R.pick([2, 3, 4, 5, 6]), c: R.int(0, 3) }; },
    build(p) {
      const v2 = round(p.v1 + p.a * p.dt, 2), dv = round(v2 - p.v1, 2);
      const t = [
        'Ein Radfahrer fährt mit ' + fmt(p.v1) + ' m/s. Er tritt kräftig in die Pedale und ist ' + fmt(p.dt) + ' s später ' + fmt(v2) + ' m/s schnell.',
        'Ein Bus fährt mit ' + fmt(p.v1) + ' m/s. Nach dem Ortsschild beschleunigt er und fährt ' + fmt(p.dt) + ' s später mit ' + fmt(v2) + ' m/s.',
        'Eine Skaterin rollt mit ' + fmt(p.v1) + ' m/s auf eine Rampe zu. Bergab wird sie in ' + fmt(p.dt) + ' s auf ' + fmt(v2) + ' m/s schneller.',
        'Ein Regionalzug fährt mit ' + fmt(p.v1) + ' m/s aus dem Bahnhof. ' + fmt(p.dt) + ' s später zeigt der Tacho ' + fmt(v2) + ' m/s.'][p.c];
      return { type: 'num', skills: ['formel', 'delta'], q: t + ' Berechne die Beschleunigung.', label: '$a$ =', a: p.a, unit: 'm/s²', units: U_A,
        diag: [{ v: v2 / p.dt, t: 'v1', m: 'Du hast $v₂ : Δt$ gerechnet. Am Anfang waren es schon ' + fmt(p.v1) + ' m/s – zuerst $Δv = v₂ − v₁$!' }, { v: p.dt / dv, t: 'kehr', m: 'Umgedreht – die Zeit gehört nach unten.' }, { v: dv * p.dt, t: 'mal', m: 'Malgenommen – Beschleunigung ist Änderung <b>pro</b> Zeit.' }, { v: dv, t: 'ungeteilt', m: fmt(dv) + ' ist erst $Δv$. Jetzt noch durch ' + fmt(p.dt) + ' s teilen.' }, { v: (v2 + p.v1) / p.dt, t: 'summe', m: 'Plus statt Minus: $Δv = v₂ − v₁$.' }],
        sol: six({ geg: '$v₁ = ' + fmt(p.v1) + ' [m/s]$, $v₂ = ' + fmt(v2) + ' [m/s]$, $Δt = ' + fmt(p.dt) + ' [s]$', ges: 'Beschleunigung $a$', formel: '$a = {Δv|Δt}$ mit $Δv = v₂ − v₁$', ein: '$a = {' + fmt(v2) + ' [m/s] − ' + fmt(p.v1) + ' [m/s]|' + fmt(p.dt) + ' [s]}$', re: '$Δv = ' + fmt(dv) + ' [m/s]$ → $' + fmt(dv) + ' : ' + fmt(p.dt) + ' = ' + fmt(p.a) + '$', erg: '$a = ' + fmt(p.a) + ' [m/s²]$' }),
        mean: 'Jede Sekunde ' + fmt(p.a) + ' m/s schneller.' };
    } },
  kmh: { lv: 2, sk: ['umrechnen'],
    make() { const pr = R.pick([[18, 5], [36, 10], [54, 15], [72, 20], [90, 25], [108, 30], [126, 35], [144, 40], [45, 12.5], [63, 17.5]]); return { to: Math.random() < 0.7, k: pr[0], m: pr[1] }; },
    build(p) {
      if (p.to) return { type: 'num', skills: ['umrechnen'], q: 'Rechne $' + fmt(p.k) + ' [km/h]$ in m/s um.', label: '$v$ =', a: p.m, unit: 'm/s', units: ['m/s', 'km/h'],
        diag: [{ v: p.k * 3.6, t: 'kmhfalsch', m: 'Mal statt geteilt. Zu m/s hin wird die Zahl kleiner: : 3,6.' }, { v: p.k, t: 'kmh', m: 'Das ist dieselbe Zahl – du musst umrechnen.' }, { v: p.k / 10, t: 'kmhfalsch', m: 'Durch 10 statt durch 3,6.' }],
        sol: '$' + fmt(p.k) + ' : 3,6 = ' + fmt(p.m) + '$ → ' + fmt(p.k) + ' km/h = ' + fmt(p.m) + ' m/s' };
      return { type: 'num', skills: ['umrechnen'], q: 'Rechne $' + fmt(p.m) + ' [m/s]$ in km/h um.', label: '$v$ =', a: p.k, unit: 'km/h', units: ['m/s', 'km/h'],
        diag: [{ v: p.m / 3.6, t: 'kmhfalsch', m: 'Geteilt statt mal. Zu km/h hin wird die Zahl größer: · 3,6.' }, { v: p.m, t: 'kmh', m: 'Das ist dieselbe Zahl – du musst umrechnen.' }],
        sol: '$' + fmt(p.m) + ' · 3,6 = ' + fmt(p.k) + '$ → ' + fmt(p.m) + ' m/s = ' + fmt(p.k) + ' km/h' };
    } },
  akmh: { lv: 2, sk: ['formel', 'umrechnen'],
    make() { const pr = R.pick([[72, 5], [90, 10], [108, 12], [36, 4], [54, 6], [100, 8], [100, 10], [50, 4], [126, 14], [144, 16]]); return { k: pr[0], dt: pr[1], c: R.int(0, 3) }; },
    build(p) {
      const v = p.k / 3.6, a = v / p.dt;
      const who = ['Ein Auto', 'Ein E-Auto', 'Ein Motorrad', 'Ein ICE'][p.c];
      return { type: 'num', skills: ['formel', 'umrechnen'], q: who + ' beschleunigt in ' + fmt(p.dt) + ' s von 0 auf ' + fmt(p.k) + ' km/h. Berechne die Beschleunigung in m/s².', label: '$a$ =', a, unit: 'm/s²', units: U_A,
        diag: [{ v: p.k / p.dt, t: 'kmh', m: 'Du hast mit km/h gerechnet. Erst umrechnen: ' + fmt(p.k) + ' : 3,6 ≈ ' + fmt(v) + ' m/s.' }, { v: p.k * 3.6 / p.dt, t: 'kmhfalsch', m: 'Beim Umrechnen mal 3,6 statt geteilt.' }, { v: p.dt / v, t: 'kehr', m: 'Umgedreht – die Zeit gehört nach unten.' }, { v: v, t: 'ungeteilt', m: fmt(v) + ' m/s ist erst $Δv$. Noch durch ' + fmt(p.dt) + ' s teilen.' }],
        sol: six({ geg: '$v₁ = 0$, $v₂ = ' + fmt(p.k) + ' [km/h] = ' + fmt(p.k) + ' : 3,6 ≈ ' + fmt(v) + ' [m/s]$, $Δt = ' + fmt(p.dt) + ' [s]$', ges: '$a$', formel: '$a = {Δv|Δt}$', ein: '$a = {' + fmt(v) + ' [m/s]|' + fmt(p.dt) + ' [s]}$', re: '$' + fmt(v) + ' : ' + fmt(p.dt) + ' ≈ ' + fmt(a) + '$', erg: '$a ≈ ' + fmt(a) + ' [m/s²]$' }) };
    } },
  brake: { lv: 2, sk: ['beschl', 'delta'],
    make() { const a = R.pick([-2, -2.5, -3, -4, -5, -6]); const dt = R.pick([2, 3, 4, 5]); const v2 = R.pick([0, 0, 2, 4, 5]); return { a, dt, v2, v1: round(v2 - a * dt, 2) }; },
    build(p) {
      const dv = p.v2 - p.v1;
      return { type: 'num', skills: ['beschl', 'delta'], q: 'Ein Auto fährt mit ' + fmt(p.v1) + ' m/s auf eine rote Ampel zu und bremst in ' + fmt(p.dt) + ' s auf ' + fmt(p.v2) + ' m/s ab. Berechne die Beschleunigung $a$ – mit Vorzeichen!', label: '$a$ =', a: p.a, unit: 'm/s²', units: U_A,
        diag: [{ v: -p.a, t: 'vorz', m: 'Fast! Aber das Auto wird <b>langsamer</b>: $Δv = ' + fmt(p.v2) + ' − ' + fmt(p.v1) + '$ ist negativ, also ist auch $a$ negativ.' }, { v: p.dt / dv, t: 'kehr', m: 'Umgedreht – die Zeit gehört nach unten.' }, { v: dv * p.dt, t: 'mal', m: 'Malgenommen statt geteilt.' }, { v: dv, t: 'ungeteilt', m: 'Das ist erst $Δv$. Noch durch ' + fmt(p.dt) + ' s teilen.' }],
        sol: '$Δv = ' + fmt(p.v2) + ' [m/s] − ' + fmt(p.v1) + ' [m/s] = ' + fmt(dv) + ' [m/s]$ → $a = {' + fmt(dv) + ' [m/s]|' + fmt(p.dt) + ' [s]} = ' + fmt(p.a) + ' [m/s²]$ (negativ = Bremsen)' };
    } },
  fall: { lv: 2, sk: ['umstellen', 'ortsfaktor'],
    make() { return { pk: R.pick(PK), t: R.pick([1.5, 2, 2.5, 3, 4, 5]) }; },
    build(p) {
      const g = PLANETS[p.pk].g, v = g * p.t;
      return { type: 'num', skills: ['umstellen', 'ortsfaktor'], q: 'Auf ' + artDem(p.pk) + ' ($g = ' + fmt(g) + ' [m/s²]$) fällt ein Stein aus der Ruhe, ohne Luftwiderstand. Wie schnell ist er nach ' + fmt(p.t) + ' s?', label: '$v$ =', a: v, unit: 'm/s', units: U_V,
        diag: [{ v: g / p.t, t: 'umst', m: 'Geteilt statt mal. Jede Sekunde kommen ' + fmt(g) + ' m/s dazu → $g · Δt$.' }, { v: p.t / g, t: 'umst', m: 'Formeldreieck: $Δv = g · Δt$ (mal).' }, { v: g, t: 'umst', m: 'So schnell ist er nach <b>1</b> s. Nach ' + fmt(p.t) + ' s: $g · ' + fmt(p.t) + '$.' }, { v: g + p.t, t: 'umst', m: 'Nicht addieren – multiplizieren: $g · Δt$.' }],
        hint: 'Formeldreieck: $Δv = g · Δt$. Jede Sekunde kommt $g$ dazu.', sol: '$Δv = g · Δt = ' + fmt(g) + ' [m/s²] · ' + fmt(p.t) + ' [s] = ' + fmt(v) + ' [m/s]$' };
    } },
  falltime: { lv: 3, sk: ['umstellen', 'ortsfaktor'],
    make() { return { pk: R.pick(PK), t: R.pick([1.5, 2, 2.5, 3, 4]) }; },
    build(p) {
      const g = PLANETS[p.pk].g, v = round(g * p.t, 2);
      return { type: 'num', skills: ['umstellen', 'ortsfaktor'], q: 'Auf ' + artDem(p.pk) + ' ($g = ' + fmt(g) + ' [m/s²]$) wird ein Stein fallen gelassen (Start aus der Ruhe, keine Luft). Nach welcher Zeit ist er ' + fmt(v) + ' m/s schnell?', label: '$Δt$ =', a: v / g, unit: 's', units: U_T,
        diag: [{ v: v * g, t: 'umst', m: 'Mal statt geteilt. Formeldreieck: $Δt = {Δv|g}$.' }, { v: g / v, t: 'kehr', m: 'Umgedreht: $Δv$ oben, $g$ unten.' }],
        hint: 'Formeldreieck: $Δt = {Δv|g}$.', sol: '$Δt = {Δv|g} = {' + fmt(v) + ' [m/s]|' + fmt(g) + ' [m/s²]} ≈ ' + fmt(v / g) + ' [s]$' };
    } },
  fg: { lv: 2, sk: ['gewicht'],
    make() { return { pk: R.pick(PK), m: R.pick([0.5, 1.5, 2, 2.5, 3, 4, 5, 8, 12, 60]), c: R.int(0, 2) }; },
    build(p) {
      const g = PLANETS[p.pk].g, F = p.m * g;
      const what = ['Ein Rucksack', 'Ein Gesteinsbrocken', 'Ein Messgerät'][p.c];
      return { type: 'num', skills: ['gewicht'], q: what + ' mit der Masse ' + fmt(p.m) + ' kg befindet sich auf ' + artDem(p.pk) + ' ($g = ' + fmt(g) + ' [N/kg]$). Wie groß ist seine Gewichtskraft?', label: '$F_G$ =', a: F, unit: 'N', units: U_F,
        diag: [{ v: p.m / g, t: 'formel', m: 'Geteilt statt mal: $F_G = m · g$.' }, { v: g / p.m, t: 'formel', m: '$F_G = m · g$ – Masse mal Ortsfaktor.' }, { v: p.m, t: 'begriff', m: 'Das ist die Masse (kg). Gesucht ist die Kraft in N: $m · g$.' }, { v: p.m + g, t: 'formel', m: 'Nicht addieren: $F_G = m · g$.' }],
        sol: '$F_G = m · g = ' + fmt(p.m) + ' [kg] · ' + fmt(g) + ' [N/kg] = ' + fmt(F) + ' [N]$' };
    } },
  g: { lv: 2, sk: ['messung', 'formel'],
    make() { const d = deviceValues(true); return { g: d.g, v1: d.v1, dt: d.dt }; },
    build(p) {
      const v2 = round(p.v1 + p.g * p.dt, 2), dv = round(v2 - p.v1, 2), gA = dv / p.dt;
      return { type: 'num', skills: ['messung', 'formel'], q: 'Ein Stein fällt ohne Luftwiderstand an zwei Lichtschranken vorbei. An der ersten ist er ' + fmt(p.v1) + ' m/s schnell, an der zweiten ' + fmt(v2) + ' m/s. Dazwischen vergehen ' + fmt(p.dt) + ' s. Berechne den Ortsfaktor $g$.', label: '$g$ =', a: gA, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G,
        diag: [{ v: v2 / p.dt, t: 'v1', m: 'Da fehlt $v₁$: zuerst $Δv = v₂ − v₁$.' }, { v: p.dt / dv, t: 'kehr', m: 'Umgedreht – $Δv$ oben, $Δt$ unten.' }, { v: dv * p.dt, t: 'mal', m: 'Malgenommen statt geteilt.' }, { v: dv, t: 'ungeteilt', m: 'Das ist erst $Δv$.' }, { v: (v2 + p.v1) / p.dt, t: 'summe', m: 'Plus statt Minus.' }],
        sol: '$g = {' + fmt(v2) + ' [m/s] − ' + fmt(p.v1) + ' [m/s]|' + fmt(p.dt) + ' [s]} = {' + fmt(dv) + ' [m/s]|' + fmt(p.dt) + ' [s]} ≈ ' + fmt(gA) + ' [m/s²]$' };
    } },
  mw: { lv: 2, sk: ['messreihe'],
    make() { const b = R.pick([1.6, 3.7, 9.8, 24.8, 5.2, 12.4]); return { v: [0, 1, 2].map(() => round(b * (1 + R.float(-0.05, 0.05, 3)), 2)) }; },
    build(p) {
      const m = avg(p.v);
      return { type: 'num', skills: ['messreihe'], q: 'Eine Messreihe ergab $g₁ = ' + fmt(p.v[0]) + '$, $g₂ = ' + fmt(p.v[1]) + '$ und $g₃ = ' + fmt(p.v[2]) + '$ (in m/s²). Berechne den Mittelwert.', label: 'Mittelwert =', a: m, tol: 0.01, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G,
        diag: [{ v: sum(p.v), t: 'mittel', m: 'Das ist die Summe. Noch durch 3 teilen.' }, { v: Math.max.apply(null, p.v), t: 'mittel', m: 'Das ist nur der größte Wert.' }, { v: p.v[0], t: 'mittel', m: 'Das ist nur der erste Wert.' }],
        sol: '${' + p.v.map(x => fmt(x)).join(' + ') + '|3} = {' + fmt(sum(p.v)) + '|3} ≈ ' + fmt(m) + ' [m/s²]$' };
    } },
  which: { lv: 3, sk: ['ortsfaktor', 'messreihe'],
    make() { const x = Math.random() < 0.2; return { pk: x ? 'x' : R.pick(PK), gx: R.pick([6.2, 14.6, 0.7, 5.4]), t: R.pick([1.5, 2, 2.5, 3, 4]) }; },
    build(p) {
      const g = p.pk === 'x' ? p.gx : PLANETS[p.pk].g, v = round(g * p.t, 2), gA = v / p.t;
      const mc = bodyMC(PK, p.pk === 'x' ? null : p.pk, true);
      return { type: 'parts', skills: ['ortsfaktor', 'messreihe'], intro: '<div class="task"><p>Ein Stein fällt auf einem Himmelskörper ohne Atmosphäre aus der Ruhe. Nach ' + fmt(p.t) + ' s ist er ' + fmt(v) + ' m/s schnell.</p></div>',
        parts: [
          { type: 'num', skills: ['formel', 'ortsfaktor'], q: 'Berechne den Ortsfaktor $g$.', label: '$g$ =', a: gA, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: [{ v: v * p.t, t: 'mal', m: 'Malgenommen – geteilt!' }, { v: p.t / v, t: 'kehr', m: 'Umgedreht.' }], sol: '$g = {' + fmt(v) + ' [m/s]|' + fmt(p.t) + ' [s]} ≈ ' + fmt(gA) + ' [m/s²]$' },
          Object.assign({ type: 'mc', skills: ['messreihe'], q: 'Auf welchem Himmelskörper wurde gemessen?', ex: p.pk === 'x' ? fmt(gA) + ' m/s² liegt bei keinem der Werte in der Nähe.' : fmt(gA) + ' m/s² ≈ ' + pName(p.pk) + '.', errAll: 'zuord' }, mc)] };
    } },
  device: { lv: 3, sk: ['messung', 'formel'],
    make() { return deviceValues(true); },
    build(p) {
      const d = deviceDerived(p), o = OBJ[p.obj];
      const opts = ['Masse ' + fmt(p.m) + ' kg', 'Volumen ' + p.vol + ' cm³', 'Länge ' + d.L + ' cm', 'Temperatur ' + fmt(p.temp) + ' °C', '$v₁ = ' + fmt(p.v1) + ' [m/s]$', '$v₂ = ' + fmt(d.v2) + ' [m/s]$', 'Zeit ' + fmt(p.dt) + ' s'];
      const mc = bodyMC(PK, p.pk === 'x' ? null : p.pk, true);
      return { type: 'parts', skills: ['messung', 'formel'], intro: '<div class="task"><p>' + deviceText(p, d) + '</p></div>',
        parts: [
          { type: 'multi', skills: ['messung'], q: 'Welche Angaben brauchst du, um den Ortsfaktor zu berechnen?', opts, a: [4, 5, 6], ex: 'Nur $v₁$, $v₂$ und die Zeit. Masse, Volumen, Temperatur und Länge sind Ablenkung.' },
          { type: 'num', skills: ['delta'], q: 'Berechne $Δv$.', label: '$Δv$ =', a: d.dv, unit: 'm/s', units: ['m/s', 'm/s²', 's'], diag: [{ v: d.v2 + p.v1, t: 'summe', m: 'Plus statt Minus.' }, { v: -d.dv, t: 'vorz', m: 'Danach minus Davor.' }], sol: '$Δv = ' + fmt(d.v2) + ' − ' + fmt(p.v1) + ' = ' + fmt(d.dv) + ' [m/s]$' },
          { type: 'num', skills: ['messung', 'formel'], q: 'Berechne den Ortsfaktor $g$.', label: '$g$ =', a: d.gA, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: gDiag(p, d), sol: gSol(p, d) },
          Object.assign({ type: 'mc', skills: ['messreihe'], q: 'Wo könnte gemessen worden sein?', ex: p.pk === 'x' ? 'Kein Tabellenwert liegt in der Nähe von ' + fmt(d.gA) + ' m/s².' : fmt(d.gA) + ' m/s² ≈ ' + pName(p.pk) + ' (' + fmt(p.g) + ' m/s²).', errAll: 'zuord' }, mc)] };
    } },
  series: { lv: 3, sk: ['messreihe'],
    make() {
      const ref = R.pick([['mond', 'mars', 'jupiter'], ['mond', 'erde', 'jupiter'], ['mars', 'erde', 'jupiter'], ['mond', 'mars', 'erde']]);
      const none = Math.random() < 0.3;
      let g;
      if (none) { const other = PK.filter(k => !ref.includes(k)); g = Math.random() < 0.5 ? PLANETS[other[0]].g : R.pick([6.2, 15.5, 0.7, 11.4, 5.8]); } else g = PLANETS[R.pick(ref)].g;
      return { ref, s: makeSeries(g) };
    },
    build(p) {
      const st = seriesStats(p.s), k = closestBody(st.mean, p.ref);
      const mc = bodyMC(p.ref, k, true);
      return { type: 'parts', skills: ['messreihe'], intro: '<div class="task"><p>Auf einem Himmelskörper wurden Objekte fallen gelassen (keine Atmosphäre). Vergleichswerte: ' + refLine(p.ref) + '.</p>' + seriesTable(p.s) + '</div>',
        parts: [
          { type: 'num', skills: ['formel'], q: 'Berechne $g$ für die erste Messung.', label: '$g₁$ =', a: st.r[0], unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: [{ v: p.s.dt[0] / p.s.dv[0], t: 'kehr', m: 'Umgedreht: $Δv : Δt$.' }, { v: p.s.dv[0] * p.s.dt[0], t: 'mal', m: 'Malgenommen – geteilt!' }], sol: '$g₁ = {' + fmt(p.s.dv[0]) + '|' + fmt(p.s.dt[0]) + '} ≈ ' + fmt(st.r[0]) + ' [m/s²]$' },
          { type: 'num', skills: ['messreihe'], q: 'Berechne die anderen beiden Werte und dann den Mittelwert aller drei.', label: 'Mittelwert =', a: st.mean, alt: [st.alt], tol: 0.03, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: [{ v: sum(st.r), t: 'mittel', m: 'Das ist die Summe – noch durch 3 teilen.' }], sol: seriesSolution(p.s, p.ref, '') },
          Object.assign({ type: 'mc', skills: ['messreihe'], q: 'Zu welchem Himmelskörper passt die Messreihe?', ex: k ? 'Mittelwert ≈ ' + fmt(st.mean) + ' m/s² ≈ ' + pName(k) + '.' : 'Mittelwert ≈ ' + fmt(st.mean) + ' m/s² – kein Vergleichswert liegt nah dran. Also: passt zu keinem!', errAll: 'zuord' }, mc)] };
    } },
  errfind: { lv: 3, sk: ['messung', 'delta'],
    make() { const d = deviceValues(false); d.e = R.pick(['v1', 'kehr', 'summe', 'ablenk']); d.name = R.pick(['Tom', 'Lena', 'Can', 'Mia', 'Jonas', 'Elif', 'Noah', 'Lea']); return d; },
    build(p) {
      const d = deviceDerived(p);
      const wrong = {
        v1: '$g = {' + fmt(d.v2) + ' [m/s]|' + fmt(p.dt) + ' [s]} ≈ ' + fmt(d.v2 / p.dt) + ' [m/s²]$',
        kehr: '$g = {' + fmt(p.dt) + ' [s]|' + fmt(d.v2) + ' [m/s] − ' + fmt(p.v1) + ' [m/s]} ≈ ' + fmt(p.dt / d.dv) + ' [m/s²]$',
        summe: '$g = {' + fmt(d.v2) + ' [m/s] + ' + fmt(p.v1) + ' [m/s]|' + fmt(p.dt) + ' [s]} ≈ ' + fmt((d.v2 + p.v1) / p.dt) + ' [m/s²]$',
        ablenk: '$g = {' + fmt(d.L / 100) + ' [m]|' + fmt(p.dt) + ' [s]} ≈ ' + fmt(d.L / 100 / p.dt) + ' [m/s²]$' }[p.e];
      const keys = ['v1', 'kehr', 'summe', 'ablenk'];
      const txt = { v1: 'Die Anfangsgeschwindigkeit $v₁$ wurde nicht abgezogen.', kehr: 'Der Bruch ist umgedreht (Zeit durch Geschwindigkeit).', summe: '$v₁$ und $v₂$ wurden addiert statt subtrahiert.', ablenk: 'Die Länge des Messgeräts wurde benutzt – die braucht man nicht.' };
      return { type: 'parts', skills: ['messung', 'delta'], intro: '<div class="task"><p>' + deviceText(p, d) + '</p><p><b>' + p.name + ' rechnet:</b> ' + wrong + '</p></div>',
        parts: [
          { type: 'mc', skills: ['messung', 'delta'], q: 'Welchen Fehler hat ' + p.name + ' gemacht?', opts: keys.map(k => txt[k]), a: keys.indexOf(p.e), ex: txt[p.e] + ' Richtig ist $g = {v₂ − v₁|Δt}$.' },
          { type: 'num', skills: ['messung', 'formel'], q: 'Berechne $g$ richtig.', label: '$g$ =', a: d.gA, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: gDiag(p, d), sol: gSol(p, d) }] };
    } },
  fgdev: { lv: 3, sk: ['messung', 'gewicht'],
    make() { return deviceValues(false); },
    build(p) {
      const d = deviceDerived(p), F = p.m * d.gA;
      return { type: 'parts', skills: ['messung', 'gewicht'], intro: '<div class="task"><p>' + deviceText(p, d) + '</p></div>',
        parts: [
          { type: 'num', skills: ['messung', 'formel'], q: 'Berechne den Ortsfaktor $g$.', label: '$g$ =', a: d.gA, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: gDiag(p, d), sol: gSol(p, d) },
          { type: 'num', skills: ['gewicht'], q: 'Wie groß ist die Gewichtskraft des Körpers auf diesem Himmelskörper? (Jetzt brauchst du die Masse!)', label: '$F_G$ =', a: F, tol: 0.03, unit: 'N', units: U_F, diag: [{ v: p.m / d.gA, t: 'formel', m: 'Geteilt statt mal: $F_G = m · g$.' }, { v: p.m, t: 'begriff', m: 'Das ist die Masse. Gesucht: $m · g$.' }], sol: '$F_G = m · g = ' + fmt(p.m) + ' [kg] · ' + fmt(d.gA) + ' [N/kg] ≈ ' + fmt(F) + ' [N]$' }] };
    } },
  /* ---- nur für die Prüfung ---- */
  xcar: { lv: 3, sk: ['formel', 'umrechnen'],
    make() { const c = R.pick([[36, 72, 5], [18, 90, 4], [54, 126, 5], [0, 54, 5], [36, 90, 5], [72, 144, 10], [0, 100, 8], [0, 72, 5], [18, 54, 4]]); return { k1: c[0], k2: c[1], dt: c[2], w: R.int(0, 2) }; },
    build(p) {
      const v1 = p.k1 / 3.6, v2 = p.k2 / 3.6, a = (v2 - v1) / p.dt;
      const who = ['Ein Auto', 'Ein Motorrad', 'Ein Linienbus'][p.w];
      const start = p.k1 === 0 ? 'aus dem Stand' : 'von ' + fmt(p.k1) + ' km/h';
      return { type: 'parts', skills: ['formel', 'umrechnen'], intro: '<div class="task"><p>' + who + ' beschleunigt in ' + fmt(p.dt) + ' s ' + start + ' auf ' + fmt(p.k2) + ' km/h.</p></div>',
        parts: [
          { type: 'given', skills: ['umrechnen'], q: 'Rechne die Geschwindigkeiten in m/s um.', fields: [{ label: '$v₁$ =', unit: 'm/s', a: v1, diag: [{ v: p.k1 * 3.6, t: 'kmhfalsch', m: '$v₁$: mal statt geteilt.' }] }, { label: '$v₂$ =', unit: 'm/s', a: v2, diag: [{ v: p.k2, t: 'kmh', m: '$v₂$ ist noch in km/h.' }, { v: p.k2 * 3.6, t: 'kmhfalsch', m: '$v₂$: mal statt geteilt.' }] }] },
          { type: 'num', skills: ['formel', 'einheit'], q: 'Berechne die Beschleunigung.', label: '$a$ =', a, unit: 'm/s²', units: U_A, diag: [{ v: (p.k2 - p.k1) / p.dt, t: 'kmh', m: 'Mit km/h gerechnet.' }, { v: v2 / p.dt, t: 'v1', m: 'Da fehlt $v₁$.' }, { v: p.dt / (v2 - v1), t: 'kehr', m: 'Umgedreht.' }],
            sol: '$a = {' + fmt(v2) + ' [m/s] − ' + fmt(v1) + ' [m/s]|' + fmt(p.dt) + ' [s]} ≈ ' + fmt(a) + ' [m/s²]$' },
          { type: 'mc', skills: ['einheit', 'beschl'], q: 'Was bedeutet dein Ergebnis?', opts: ['Das Fahrzeug wird jede Sekunde um etwa ' + fmt(a, 1) + ' m/s schneller.', 'Das Fahrzeug fährt mit ' + fmt(a, 1) + ' m/s.', 'Das Fahrzeug braucht ' + fmt(a, 1) + ' s.', 'Das Fahrzeug legt ' + fmt(a, 1) + ' m zurück.'], a: 0, ex: 'm/s² = pro Sekunde so viele m/s mehr.' }] };
    } },
  xdevice: { lv: 3, sk: ['messung'],
    make() { return deviceValues(false); },
    build(p) {
      const d = deviceDerived(p), F = p.m * d.gA;
      const opts = ['Masse ' + fmt(p.m) + ' kg', 'Volumen ' + p.vol + ' cm³', 'Länge ' + d.L + ' cm', 'Temperatur ' + fmt(p.temp) + ' °C', '$v₁ = ' + fmt(p.v1) + ' [m/s]$', '$v₂ = ' + fmt(d.v2) + ' [m/s]$', 'Zeit ' + fmt(p.dt) + ' s'];
      return { type: 'parts', skills: ['messung'], intro: '<div class="task"><p>' + deviceText(p, d) + '</p></div>',
        parts: [
          { type: 'mc', skills: ['messung'], q: 'Ein anderes Gerät misst nur $v₁$ und $v₂$. Warum reicht das nicht, um $g$ zu bestimmen?', opts: ['Man braucht auch die Zeit $Δt$, in der sich die Geschwindigkeit ändert.', 'Man braucht zusätzlich die Masse des Körpers.', 'Man braucht zusätzlich die Temperatur.', 'Doch, $v₁$ und $v₂$ reichen aus.'], a: 0, ex: '$g = {Δv|Δt}$ – ohne Zeit kein „pro Zeit".' },
          { type: 'multi', skills: ['messung'], q: 'Welche Angaben brauchst du, um $g$ zu berechnen?', opts, a: [4, 5, 6], ex: 'Nur $v₁$, $v₂$ und die Zeit.' },
          { type: 'num', skills: ['delta'], q: 'Berechne $Δv$.', label: '$Δv$ =', a: d.dv, unit: 'm/s', units: ['m/s', 'm/s²', 's'], diag: [{ v: d.v2 + p.v1, t: 'summe', m: 'Plus statt Minus.' }, { v: -d.dv, t: 'vorz', m: 'Danach minus Davor.' }] },
          { type: 'num', skills: ['messung', 'formel'], q: 'Berechne den Ortsfaktor $g$ (mit Einheit).', label: '$g$ =', a: d.gA, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: gDiag(p, d), sol: gSol(p, d) },
          { type: 'num', skills: ['gewicht'], q: 'Wie groß ist die Gewichtskraft des Körpers auf diesem Himmelskörper?', label: '$F_G$ =', a: F, tol: 0.03, unit: 'N', units: U_F, diag: [{ v: p.m / d.gA, t: 'formel', m: 'Geteilt statt mal.' }, { v: p.m, t: 'begriff', m: 'Das ist die Masse.' }], sol: '$F_G = ' + fmt(p.m) + ' [kg] · ' + fmt(d.gA) + ' [N/kg] ≈ ' + fmt(F) + ' [N]$' }] };
    } },
  xseries: { lv: 3, sk: ['messreihe'],
    make() {
      const ref = R.pick([['mond', 'mars', 'jupiter'], ['mond', 'erde', 'jupiter'], ['mars', 'erde', 'jupiter'], ['mond', 'mars', 'erde']]);
      const gs = R.shuffle(ref).map(k => PLANETS[k].g);
      if (Math.random() < 0.6) { // eine Messreihe passt zu keinem
        const fakes = [6.2, 15.5, 0.7, 11.4, 5.8, 17.0].filter(g => !closestBody(g, ref) && ref.every(k => Math.abs(g - PLANETS[k].g) / PLANETS[k].g > 0.25));
        gs[R.int(0, 2)] = R.pick(fakes);
      }
      return { ref, s: gs.map(g => makeSeries(g)) };
    },
    build(p) {
      const parts = [];
      p.s.forEach((s, i) => {
        const st = seriesStats(s), k = closestBody(st.mean, p.ref);
        parts.push({ type: 'num', skills: ['messreihe', 'formel'], plabel: 'Messreihe ' + (i + 1), q: 'Messreihe ' + (i + 1) + ': Mittelwert von $g$?', label: '$g$ ≈', a: st.mean, alt: [st.alt], tol: 0.03, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G, diag: [{ v: sum(st.r), t: 'mittel', m: 'Summe statt Mittelwert.' }], sol: seriesSolution(s, p.ref, 'Messreihe ' + (i + 1) + ':') });
        parts.push(Object.assign({ type: 'mc', skills: ['messreihe'], plabel: 'Messreihe ' + (i + 1), q: 'Messreihe ' + (i + 1) + ' passt zu …', ex: k ? pName(k) + '.' : 'keinem der angegebenen Himmelskörper.', errAll: 'zuord' }, bodyMC(p.ref, k, true)));
      });
      return { type: 'parts', skills: ['messreihe'], intro: '<div class="task"><p>Auf verschiedenen Himmelskörpern wurden Objekte fallen gelassen (ohne Luft). Entscheide anhand einer Rechnung, welche Messreihe zu welchem Himmelskörper passt. Vergleichswerte: ' + refLine(p.ref) + '.</p>' +
        p.s.map((s, i) => seriesTable(s, 'Messreihe ' + (i + 1))).join('<div style="height:8px"></div>') + '</div>', parts };
    } },
};
const GEN_L2 = ['dv', 'a0', 'a', 'kmh', 'akmh', 'brake', 'fall', 'fg', 'g', 'mw'];
const GEN_L3 = ['device', 'series', 'errfind', 'fgdev', 'which', 'falltime'];
