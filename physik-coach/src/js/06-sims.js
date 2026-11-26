/* ===================== Simulationen & Widgets ===================== */
const RAF = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : (f => setTimeout(() => f(performance.now()), 16));
const CAF = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : clearTimeout;
function css(v) { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888'; } catch (e) { return '#888'; } }

/* ---------- 1) Zwei Autos mit Tacho + v-t-Diagramm ---------- */
function simCar(el) {
  const tA = 4; let tB = 12; let raf = null, t0 = 0, ptsA = [], ptsB = [];
  const SPEED = 2; // Simulationssekunden pro echter Sekunde
  function gauge(cx, cy, id, color, name) {
    let s = '<circle cx="' + cx + '" cy="' + cy + '" r="72" fill="var(--paper)" stroke="var(--line2)" stroke-width="2"/>';
    for (let v = 0; v <= 120; v += 10) {
      const a = (135 + v / 120 * 270) * Math.PI / 180, big = v % 20 === 0;
      const r1 = big ? 58 : 63, r2 = 69;
      s += '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) + '" stroke="var(--ink2)" stroke-width="' + (big ? 2 : 1) + '"/>';
      if (big) s += '<text x="' + (cx + 47 * Math.cos(a)).toFixed(1) + '" y="' + (cy + 47 * Math.sin(a) + 4).toFixed(1) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + v + '</text>';
    }
    s += '<text x="' + cx + '" y="' + (cy + 30) + '" text-anchor="middle" font-size="11" fill="var(--muted)">km/h</text>';
    s += '<text x="' + cx + '" y="' + (cy + 50) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + color + '">' + name + '</text>';
    s += '<line id="' + id + '" x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - 56) + '" stroke="' + color + '" stroke-width="4" stroke-linecap="round" transform="rotate(-135 ' + cx + ' ' + cy + ')"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="' + color + '"/>';
    return s;
  }
  const X = t => 44 + t / 16 * 300, Y = v => 160 - v / 120 * 145;
  let grid = '';
  for (let v = 0; v <= 120; v += 20) grid += '<line x1="44" x2="344" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)" /><text x="38" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11" fill="var(--muted)">' + v + '</text>';
  for (let t = 0; t <= 16; t += 2) grid += '<text x="' + X(t) + '" y="176" text-anchor="middle" font-size="11" fill="var(--muted)">' + t + '</text>';
  el.innerHTML = '<div class="sim"><div class="sim-fig paper"><svg viewBox="0 0 360 180" role="img" aria-label="Zwei Tachometer: Sportwagen und Familienauto">' +
    gauge(92, 88, 'nA', 'var(--red)', 'Sportwagen') + gauge(268, 88, 'nB', 'var(--blue)', 'Familienauto') + '</svg></div>' +
    '<div class="sim-read"><div><b>Zeit</b><span class="big" data-r="t">0,0 s</span></div><div><b style="color:var(--red)">Sportwagen</b><span class="big" data-r="a">0 km/h</span><br><span data-r="am">= 0,0 m/s</span></div><div><b style="color:var(--blue)">Familienauto</b><span class="big" data-r="b">0 km/h</span><br><span data-r="bm">= 0,0 m/s</span></div></div>' +
    '<div class="sim-fig"><svg viewBox="0 0 360 186" role="img" aria-label="Geschwindigkeit-Zeit-Diagramm">' + grid +
    '<line x1="44" x2="344" y1="160" y2="160" stroke="var(--ink2)"/><line x1="44" x2="44" y1="12" y2="160" stroke="var(--ink2)"/>' +
    '<text x="344" y="150" text-anchor="end" font-size="11.5" fill="var(--ink2)">t in s</text><text x="50" y="22" font-size="11.5" fill="var(--ink2)">v in km/h</text>' +
    '<polyline data-p="A" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" points=""/><polyline data-p="B" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" points=""/></svg></div>' +
    '<div class="sim-ctl"><button type="button" class="btn sm" data-a="go">' + ico('play', 16) + ' Start</button><button type="button" class="btn ghost sm" data-a="reset">Zurück</button>' +
    '<label class="rng">Familienauto braucht <b data-r="tb">12</b> s<input type="range" min="6" max="16" step="1" value="12" aria-label="Zeit des Familienautos"></label></div><div class="sim-out"></div></div>';
  const q = s => $('[data-r="' + s + '"]', el);
  function draw(t) {
    const vA = Math.min(100, 100 * t / tA), vB = Math.min(100, 100 * t / tB);
    $('#nA', el).setAttribute('transform', 'rotate(' + (-135 + vA / 120 * 270) + ' 92 88)');
    $('#nB', el).setAttribute('transform', 'rotate(' + (-135 + vB / 120 * 270) + ' 268 88)');
    q('t').textContent = fmtF(t, 1) + ' s';
    q('a').textContent = Math.round(vA) + ' km/h'; q('am').textContent = '= ' + fmtF(vA / 3.6, 1) + ' m/s';
    q('b').textContent = Math.round(vB) + ' km/h'; q('bm').textContent = '= ' + fmtF(vB / 3.6, 1) + ' m/s';
    ptsA.push(X(t).toFixed(1) + ',' + Y(vA).toFixed(1)); ptsB.push(X(t).toFixed(1) + ',' + Y(vB).toFixed(1));
    $('[data-p="A"]', el).setAttribute('points', ptsA.join(' ')); $('[data-p="B"]', el).setAttribute('points', ptsB.join(' '));
  }
  function reset() { CAF(raf); raf = null; ptsA = []; ptsB = []; draw(0); ptsA = []; ptsB = []; $('.sim-out', el).innerHTML = ''; }
  function frame(ts) {
    const t = Math.min(16, (ts - t0) / 1000 * SPEED);
    draw(t);
    if (t < Math.min(16, tB + 2)) raf = RAF(frame);
    else {
      raf = null;
      $('.sim-out', el).innerHTML = '<p><b>Beide erreichen 100 km/h ≈ 27,8 m/s.</b></p><p><span style="color:var(--red)">Sportwagen:</span> $a = {27,8 [m/s]|4 [s]} ≈ 6,9 [m/s²]$ &nbsp; <span style="color:var(--blue)">Familienauto:</span> $a = {27,8 [m/s]|' + tB + ' [s]} ≈ ' + fmt(27.78 / tB, 1) + ' [m/s²]$</p><p class="small">Steile Linie = große Beschleunigung. Waagerechte Linie (konstant 100 km/h) = keine Beschleunigung.</p>';
      $('.sim-out', el).innerHTML = rich($('.sim-out', el).innerHTML);
    }
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'reset') reset();
    if (b.dataset.a === 'go') { reset(); t0 = performance.now(); raf = RAF(frame); }
  });
  $('input[type=range]', el).addEventListener('input', e => { tB = +e.target.value; q('tb').textContent = tB; reset(); });
  reset();
}

/* ---------- 2) Steine fallen auf verschiedenen Himmelskörpern ---------- */
function simPlanets(el, o) {
  o = o || {};
  const bodies = o.bodies || PK, H = o.H || 20, ghostDt = o.ghost || 0.25, single = bodies.length === 1;
  const colW = single ? 160 : 100, W = colW * bodies.length + (single ? 60 : 0);
  const top = 18, bot = 268, px = (bot - top) / H;
  let raf = null, t0 = 0, done = {};
  let svg = '<svg viewBox="0 0 ' + W + ' 300" role="img" aria-label="Fallende Steine">';
  if (single) { // Höhen-Skala links
    for (let m = 0; m <= H; m += (H > 30 ? 10 : 5)) svg += '<line x1="44" x2="52" y1="' + (top + m * px) + '" y2="' + (top + m * px) + '" stroke="var(--muted)"/><text x="40" y="' + (top + m * px + 4) + '" text-anchor="end" font-size="11" fill="var(--muted)">' + m + ' m</text>';
  }
  bodies.forEach((k, i) => {
    const x0 = (single ? 60 : 0) + i * colW, cx = x0 + colW / 2;
    svg += '<rect x="' + (cx - 30) + '" y="' + (top - 8) + '" width="60" height="' + (bot - top + 16) + '" rx="10" fill="var(--surface)" stroke="var(--line2)"/>' +
      '<rect x="' + (cx - 36) + '" y="' + (bot + 8) + '" width="72" height="6" rx="3" fill="' + PLANETS[k].c + '" opacity=".55"/>' +
      '<g data-gh="' + k + '"></g><circle data-st="' + k + '" cx="' + cx + '" cy="' + top + '" r="8" fill="' + PLANETS[k].c + '" stroke="var(--ink)" stroke-width="1.2"/>' +
      '<text x="' + cx + '" y="294" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + PLANETS[k].n + '</text>';
  });
  svg += '</svg>';
  el.innerHTML = '<div class="sim"><div class="sim-fig" style="max-width:' + (single ? 420 : 560) + 'px;margin:0 auto">' + svg + '</div>' +
    '<div class="sim-read' + (bodies.length === 4 ? ' four' : '') + '">' + bodies.map(k => '<div><b><span class="dotp" style="background:' + PLANETS[k].c + '"></span> ' + PLANETS[k].n + '</b>g = ' + fmt(PLANETS[k].g) + ' m/s²<br><span class="big" data-v="' + k + '">0,0 m/s</span><br><span data-t="' + k + '">t = 0,00 s</span></div>').join('') + '</div>' +
    '<div class="sim-ctl"><button type="button" class="btn sm" data-a="go">' + ico('play', 16) + ' Fallen lassen</button><button type="button" class="btn ghost sm" data-a="reset">Zurück</button><span class="small">Punkte: Ort alle ' + fmt(ghostDt) + ' s · Höhe ' + fmt(H) + ' m</span></div><div class="sim-out"></div></div>';
  const tLand = k => Math.sqrt(2 * H / PLANETS[k].g);
  function place(k, t) {
    const g = PLANETS[k].g, tt = Math.min(t, tLand(k)), y = 0.5 * g * tt * tt;
    $('[data-st="' + k + '"]', el).setAttribute('cy', (top + y * px).toFixed(1));
    $('[data-v="' + k + '"]', el).textContent = fmtF(g * tt, 1) + ' m/s';
    $('[data-t="' + k + '"]', el).textContent = (t >= tLand(k) ? 'unten nach ' : 't = ') + fmtF(tt, 2) + ' s';
  }
  function ghosts(t) {
    bodies.forEach(k => {
      const g = PLANETS[k].g, cx = +$('[data-st="' + k + '"]', el).getAttribute('cx');
      let s = '';
      for (let tg = ghostDt; tg <= Math.min(t, tLand(k)) + 1e-9; tg += ghostDt) { const y = 0.5 * g * tg * tg; s += '<circle cx="' + cx + '" cy="' + (top + y * px).toFixed(1) + '" r="4" fill="' + PLANETS[k].c + '" opacity=".45"/>'; }
      $('[data-gh="' + k + '"]', el).innerHTML = s;
    });
  }
  function reset() { CAF(raf); raf = null; done = {}; bodies.forEach(k => place(k, 0)); ghosts(0); $('.sim-out', el).innerHTML = ''; }
  function frame(ts) {
    const t = (ts - t0) / 1000;
    bodies.forEach(k => place(k, t)); ghosts(t);
    if (bodies.some(k => t < tLand(k))) raf = RAF(frame);
    else {
      raf = null;
      const sorted = bodies.slice().sort((a, b) => tLand(a) - tLand(b));
      $('.sim-out', el).innerHTML = single
        ? '<p>Nach 1 s: 9,8 m/s · nach 2 s: 19,6 m/s · nach 3 s: 29,4 m/s. <b>Jede Sekunde +9,81 m/s.</b> Die Punkte liegen immer weiter auseinander, weil der Stein immer schneller wird.</p>'
        : '<p><b>Reihenfolge unten:</b> ' + sorted.map(k => PLANETS[k].n + ' (' + fmtF(tLand(k), 2) + ' s)').join(' → ') + '</p><p class="small">Gleiche Höhe, verschiedene Zeiten: Je größer $g$, desto schneller wird der Stein schneller – und desto früher ist er unten.</p>';
      $('.sim-out', el).innerHTML = rich($('.sim-out', el).innerHTML);
      if (o.onDone) o.onDone();
    }
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'reset') reset();
    if (b.dataset.a === 'go') { reset(); t0 = performance.now(); raf = RAF(frame); }
  });
  reset();
}

/* ---------- 3) Hammer und Feder ---------- */
function simFeather(el) {
  const H = 1.5, g = 9.81, vt = 0.7, SLOW = 2, top = 24, bot = 262, px = (bot - top) / H;
  let air = true, raf = null, t0 = 0;
  const hammer = '<g data-o="h"><rect x="-16" y="-9" width="32" height="12" rx="2" fill="var(--stone)"/><rect x="-3" y="1" width="6" height="26" rx="2" fill="var(--jupiter)"/></g>';
  const feather = '<g data-o="f"><path d="M0 -14 C 12 -6, 12 10, 0 18 C -12 10, -12 -6, 0 -14 Z" fill="var(--surface2)" stroke="var(--ink2)" stroke-width="1.2"/><line x1="0" y1="-14" x2="0" y2="24" stroke="var(--ink2)" stroke-width="1.4"/></g>';
  el.innerHTML = '<div class="sim"><div class="sim-fig" style="max-width:420px;margin:0 auto"><svg viewBox="0 0 300 290" role="img" aria-label="Hammer und Feder fallen">' +
    '<rect x="40" y="10" width="220" height="266" rx="14" fill="var(--surface)" stroke="var(--line2)"/><rect data-air x="41" y="11" width="218" height="264" rx="13" fill="var(--earth)" opacity=".10"/>' +
    '<g transform="translate(105 ' + top + ')">' + hammer + '</g><g transform="translate(195 ' + top + ')">' + feather + '</g>' +
    '<text x="105" y="270" text-anchor="middle" font-size="12.5" fill="var(--ink)">Hammer</text><text x="195" y="270" text-anchor="middle" font-size="12.5" fill="var(--ink)">Feder</text></svg></div>' +
    '<div class="sim-read"><div><b>Hammer</b><span class="big" data-r="h">–</span></div><div><b>Feder</b><span class="big" data-r="f">–</span></div></div>' +
    '<div class="sim-ctl"><div class="seg2" role="group" aria-label="Luft"><button type="button" class="on" data-air="1">Mit Luft (Erde)</button><button type="button" data-air="0">Ohne Luft (Vakuum)</button></div>' +
    '<button type="button" class="btn sm" data-a="go">' + ico('play', 16) + ' Fallen lassen</button></div><div class="sim-out"></div></div>';
  const yFree = t => 0.5 * g * t * t;
  const yAir = t => vt * vt / g * Math.log(Math.cosh(g * t / vt));
  const tFree = Math.sqrt(2 * H / g);
  const tAirF = (() => { let lo = 0, hi = 20; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (yAir(m) < H) lo = m; else hi = m; } return lo; })();
  function pos(which, t) {
    const y = Math.min(H, which === 'f' && air ? yAir(t) : yFree(t));
    const gEl = $('[data-o="' + which + '"]', el).parentNode;
    gEl.setAttribute('transform', 'translate(' + (which === 'h' ? 105 : 195) + ' ' + (top + y * px).toFixed(1) + ')');
    return y >= H;
  }
  function reset() { CAF(raf); raf = null; pos('h', 0); pos('f', 0); $('[data-r="h"]', el).textContent = '–'; $('[data-r="f"]', el).textContent = '–'; $('.sim-out', el).innerHTML = ''; }
  function frame(ts) {
    const t = (ts - t0) / 1000 / SLOW;
    const hd = pos('h', t), fd = pos('f', t);
    if (hd) $('[data-r="h"]', el).textContent = 'unten nach ' + fmtF(tFree, 2) + ' s';
    if (fd) $('[data-r="f"]', el).textContent = 'unten nach ' + fmtF(air ? tAirF : tFree, 2) + ' s';
    if (!(hd && fd)) raf = RAF(frame);
    else $('.sim-out', el).innerHTML = air ? '<p>Mit Luft bremst der <b>Luftwiderstand</b> die leichte Feder stark. Der Hammer merkt davon kaum etwas.</p>' : '<p><b>Ohne Luft kommen beide gleichzeitig an.</b> Die Masse spielt keine Rolle – genau wie bei David Scott auf dem Mond.</p>';
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.air != null) { air = b.dataset.air === '1'; $$('.seg2 button', el).forEach(x => x.classList.toggle('on', x === b)); $('[data-air]', el).setAttribute('opacity', air ? '.10' : '0'); reset(); }
    if (b.dataset.a === 'go') { reset(); t0 = performance.now(); raf = RAF(frame); }
  });
  reset();
}

/* ---------- 4) Der Roboter mit Messgerät ---------- */
function simDevice(el, o) {
  o = o || {};
  const full = o.mode === 'full';
  const y0 = 64, y1 = 124, y2 = 304, yEnd = 336; // Loslassen, Lichtschranke 1, Lichtschranke 2, Boden
  let run = null, raf = null, choice = 'x', state = 'idle';
  const svg = '<svg viewBox="0 0 320 350" role="img" aria-label="Roboter lässt einen Stein durch ein Messgerät fallen">' +
    '<rect x="14" y="300" width="74" height="40" rx="8" fill="var(--surface2)" stroke="var(--line2)"/>' +
    '<path d="M51 302 L51 150 L150 46 L200 46" fill="none" stroke="var(--ink2)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="51" cy="150" r="10" fill="var(--paper)" stroke="var(--ink2)" stroke-width="4"/><circle cx="150" cy="46" r="9" fill="var(--paper)" stroke="var(--ink2)" stroke-width="4"/>' +
    '<g data-claw><path d="M186 46 L186 58 L191 70" fill="none" stroke="var(--ink2)" stroke-width="5" stroke-linecap="round"/><path d="M214 46 L214 58 L209 70" fill="none" stroke="var(--ink2)" stroke-width="5" stroke-linecap="round"/></g>' +
    '<rect x="168" y="' + (y1 - 8) + '" width="64" height="' + (y2 - y1 + 16) + '" rx="10" fill="var(--paper)" stroke="var(--ink2)" stroke-width="2"/>' +
    '<rect x="152" y="' + (y1 - 7) + '" width="14" height="14" rx="3" fill="var(--red)"/><rect x="234" y="' + (y1 - 7) + '" width="14" height="14" rx="3" fill="var(--ink2)"/>' +
    '<line data-b1 x1="166" x2="234" y1="' + y1 + '" y2="' + y1 + '" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 4"/>' +
    '<rect x="152" y="' + (y2 - 7) + '" width="14" height="14" rx="3" fill="var(--red)"/><rect x="234" y="' + (y2 - 7) + '" width="14" height="14" rx="3" fill="var(--ink2)"/>' +
    '<line data-b2 x1="166" x2="234" y1="' + y2 + '" y2="' + y2 + '" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 4"/>' +
    '<rect x="254" y="' + (y1 - 11) + '" width="34" height="22" rx="6" fill="var(--paper)" stroke="var(--line2)"/><text x="271" y="' + (y1 + 5) + '" text-anchor="middle" font-size="13" font-style="italic" font-family="STIX Two Text, serif" fill="var(--ink)">v₁</text>' +
    '<rect x="254" y="' + (y2 - 11) + '" width="34" height="22" rx="6" fill="var(--paper)" stroke="var(--line2)"/><text x="271" y="' + (y2 + 5) + '" text-anchor="middle" font-size="13" font-style="italic" font-family="STIX Two Text, serif" fill="var(--ink)">v₂</text>' +
    '<rect x="160" y="338" width="80" height="8" rx="3" fill="var(--surface2)"/>' +
    '<circle data-stone cx="200" cy="' + y0 + '" r="9" fill="var(--stone)"/></svg>';
  const planets = [['x', 'Zufall'], ['mond', 'Mond'], ['mars', 'Mars'], ['erde', 'Erde'], ['jupiter', 'Jupiter']];
  el.innerHTML = '<div class="sim"><div class="dev"><div class="sim-fig paper">' + svg + '</div><div class="devpanel">' +
    '<div class="lcd"><span>$v₁$ (Eintritt)</span><b data-r="v1">–</b><span>$v₂$ (Austritt)</span><b data-r="v2">–</b><span>Zeit im Gerät</span><b data-r="dt">–</b></div>' +
    '<div class="small" data-r="info"></div>' +
    (full ? '<label class="small" for="dvp' + (++UID) + '">Himmelskörper</label><select class="msel" id="dvp' + UID + '" data-r="pl">' + planets.map(p => '<option value="' + p[0] + '">' + p[1] + (p[0] === 'x' ? ' (geheim)' : '') + '</option>').join('') + '</select>' : '') +
    '<button type="button" class="btn sm" data-a="drop">' + ico('play', 16) + ' Stein fallen lassen</button><span class="small" data-r="slow"></span></div></div>' +
    (full ? '<div class="sim-out" data-r="task"></div>' : '<div class="sim-out" data-r="task"></div>') + '</div>';
  $('[data-r="v1"]', el).previousElementSibling.innerHTML = rich('$v₁$ (Eintritt)');
  $('[data-r="v2"]', el).previousElementSibling.innerHTML = rich('$v₂$ (Austritt)');
  const out = $('[data-r="task"]', el);
  function newRun() {
    const key = choice === 'x' ? R.pick(PK) : choice;
    const g = PLANETS[key].g, L = R.pick([0.6, 0.9, 1.2]), h0 = L / 3;
    const v1 = Math.sqrt(2 * g * h0), v2 = Math.sqrt(v1 * v1 + 2 * g * L), dt = (v2 - v1) / g;
    const T = Math.sqrt(2 * (h0 + L) / g);
    const slow = clamp(2.8 / T, 1, 14);
    const r = { key, g, L, h0, v1, v2, dt, T, slow, v1r: round(v1, 2), v2r: round(v2, 2), dtr: round(dt, 3), m: R.pick([0.3, 0.8, 1.5, 2.4]), vol: R.pick([12, 30, 75, 140]), temp: R.pick([-150, -40, 20, 120, 300]) };
    r.gExp = (r.v2r - r.v1r) / r.dtr;
    return r;
  }
  function setLCD(k, v) { const b = $('[data-r="' + k + '"]', el); b.textContent = v; b.classList.toggle('lit', v !== '–'); }
  function drop() {
    CAF(raf); run = newRun(); state = 'fall';
    setLCD('v1', '–'); setLCD('v2', '–'); setLCD('dt', '–');
    $('[data-r="info"]', el).innerHTML = full ? 'Stein: ' + fmt(run.m) + ' kg · ' + run.vol + ' cm³ · Temperatur ' + fmt(run.temp) + ' °C · Rohrlänge ' + fmt(run.L * 100) + ' cm · keine Atmosphäre' : '';
    $('[data-r="slow"]', el).textContent = 'Zeitlupe: ' + fmt(run.slow, 1) + '-mal langsamer';
    $('[data-claw]', el).setAttribute('transform', 'translate(0 -6)');
    out.innerHTML = '';
    const pxm = (y2 - y1) / run.L, t0 = performance.now();
    const t1 = Math.sqrt(2 * run.h0 / run.g), t2 = run.T, tEnd = Math.sqrt(2 * (run.h0 + run.L + (yEnd - y2) / pxm) / run.g);
    function frame(ts) {
      const t = (ts - t0) / 1000 / run.slow;
      const y = y0 + 0.5 * run.g * t * t * pxm;
      $('[data-stone]', el).setAttribute('cy', Math.min(yEnd, y).toFixed(1));
      if (t >= t1) { setLCD('v1', fmtF(run.v1r, 2) + ' m/s'); $('[data-b1]', el).setAttribute('stroke-width', t < t1 + 0.05 ? 5 : 2); }
      if (t >= t1 && t < t2) setLCD('dt', fmtF(t - t1, 3) + ' s');
      if (t >= t2) { setLCD('v2', fmtF(run.v2r, 2) + ' m/s'); setLCD('dt', fmtF(run.dtr, 3) + ' s'); $('[data-b2]', el).setAttribute('stroke-width', t < t2 + 0.05 ? 5 : 2); }
      if (t < tEnd) raf = RAF(frame); else { raf = null; finished(); }
    }
    raf = RAF(frame);
  }
  function finished() {
    state = 'done';
    $('[data-claw]', el).removeAttribute('transform');
    if (!full) {
      out.innerHTML = rich('<p>Das Gerät hat gemessen: $v₁ = ' + fmtF(run.v1r, 2) + ' [m/s]$ und $v₂ = ' + fmtF(run.v2r, 2) + ' [m/s]$. Die Stoppuhr zeigt, wie lange der Stein im Gerät war: ' + fmtF(run.dtr, 3) + ' s. <b>Genau diese Zeit ist der Schlüssel.</b></p>');
      if (o.onDone) o.onDone(run);
      return;
    }
    const host = document.createElement('div');
    out.innerHTML = '<p class="small">Berechne aus der Anzeige den Ortsfaktor. Rechne mit den angezeigten Werten.</p>';
    out.appendChild(host);
    const q = { id: 'SIM-dev', key: 'g:g', type: 'num', skills: ['messung', 'formel'], q: 'Wie groß ist $g$ auf diesem Himmelskörper?', label: '$g$ =', a: run.gExp, tol: 0.025, unit: 'm/s²', unitAlt: ['N/kg'], units: U_G,
      diag: [{ v: run.v2r / run.dtr, t: 'v1', m: 'Da fehlt $v₁$: zuerst $Δv = v₂ − v₁$.' }, { v: run.dtr / (run.v2r - run.v1r), t: 'kehr', m: 'Umgedreht: $Δv$ oben, $Δt$ unten.' }, { v: run.v2r - run.v1r, t: 'ungeteilt', m: 'Das ist erst $Δv$ – noch durch die Zeit teilen.' }, { v: run.m * run.gExp, t: 'ablenk', m: 'Die Masse brauchst du nicht.' }, { v: run.L / run.dtr, t: 'ablenk', m: 'Die Rohrlänge brauchst du nicht.' }],
      sol: '$g = {' + fmtF(run.v2r, 2) + ' [m/s] − ' + fmtF(run.v1r, 2) + ' [m/s]|' + fmtF(run.dtr, 3) + ' [s]} = {' + fmt(run.v2r - run.v1r) + ' [m/s]|' + fmtF(run.dtr, 3) + ' [s]} ≈ ' + fmt(run.gExp) + ' [m/s²]$',
      ex: 'Das war: <b>' + PLANETS[run.key].n + '</b> mit $g = ' + fmt(run.g) + ' [m/s²]$. Masse, Volumen, Temperatur und Rohrlänge waren nur Ablenkung.' };
    mountQ(host, q, { ctx: 'messgeraet', onResolved: r => { if (r.firstOk || true) { S.flags.dev = true; save(); } if (o.onDone) o.onDone(run); }, onNext: () => { drop(); }, nextLabel: 'Neuer Versuch' });
  }
  el.addEventListener('click', e => { const b = e.target.closest('[data-a="drop"]'); if (b) drop(); });
  const sel = $('[data-r="pl"]', el);
  if (sel) sel.addEventListener('change', () => { choice = sel.value; });
  $('[data-r="info"]', el).innerHTML = full ? 'Tipp: Wähle „Zufall" – dann musst du selbst herausfinden, wo der Roboter steht.' : '';
}

/* ---------- 5) Formeldreieck ---------- */
function wTriangle(el) {
  const sets = { a: { top: 'Δv', l: 'a', r: 'Δt', f: { top: '$Δv = a · Δt$', l: '$a = {Δv|Δt}$', r: '$Δt = {Δv|a}$' }, name: 'Beschleunigung' }, f: { top: 'F_G', l: 'm', r: 'g', f: { top: '$F_G = m · g$', l: '$m = {F_G|g}$', r: '$g = {F_G|m}$' }, name: 'Gewichtskraft' } };
  let cur = 'a', cov = null;
  function lab(t) { return t === 'Δv' ? 'Δ<tspan font-style="italic">v</tspan>' : t === 'Δt' ? 'Δ<tspan font-style="italic">t</tspan>' : t === 'F_G' ? '<tspan font-style="italic">F</tspan><tspan font-size="14" dy="5">G</tspan>' : '<tspan font-style="italic">' + t + '</tspan>'; }
  function draw() {
    const s = sets[cur];
    const fill = k => cov === k ? 'var(--blue)' : 'var(--paper)', col = k => cov === k ? 'var(--blue-ink)' : 'var(--ink)';
    el.innerHTML = '<div class="sim"><div class="sim-ctl" style="border-top:0;border-bottom:1px solid var(--line)"><div class="seg2" role="group"><button type="button" class="' + (cur === 'a' ? 'on' : '') + '" data-s="a">Beschleunigung</button><button type="button" class="' + (cur === 'f' ? 'on' : '') + '" data-s="f">Gewichtskraft</button></div></div>' +
      '<div class="sim-fig" style="max-width:360px;margin:0 auto;padding:10px 0"><svg viewBox="0 0 260 200" role="img" aria-label="Formeldreieck">' +
      '<path data-k="top" d="M130 12 L184 104 L76 104 Z" fill="' + fill('top') + '" style="cursor:pointer"/>' +
      '<path data-k="l" d="M76 104 L130 104 L130 190 L26 190 Z" fill="' + fill('l') + '" style="cursor:pointer"/>' +
      '<path data-k="r" d="M130 104 L184 104 L234 190 L130 190 Z" fill="' + fill('r') + '" style="cursor:pointer"/>' +
      '<path d="M130 12 L234 190 L26 190 Z" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/><line x1="76" y1="104" x2="184" y2="104" stroke="var(--ink)" stroke-width="2.5"/><line x1="130" y1="104" x2="130" y2="190" stroke="var(--ink)" stroke-width="2.5"/>' +
      '<text x="130" y="84" text-anchor="middle" font-size="26" font-family="STIX Two Text, serif" fill="' + col('top') + '" pointer-events="none">' + lab(s.top) + '</text>' +
      '<text x="92" y="160" text-anchor="middle" font-size="26" font-family="STIX Two Text, serif" fill="' + col('l') + '" pointer-events="none">' + lab(s.l) + '</text>' +
      '<text x="168" y="160" text-anchor="middle" font-size="26" font-family="STIX Two Text, serif" fill="' + col('r') + '" pointer-events="none">' + lab(s.r) + '</text>' +
      '<text x="130" y="186" text-anchor="middle" font-size="18" fill="var(--muted)" pointer-events="none">·</text></svg></div>' +
      '<div class="sim-out">' + (cov ? '<p>Gesucht abgedeckt → <span style="font-size:22px">' + rich(s.f[cov]) + '</span></p>' : '<p class="small">Tippe auf eine Größe im Dreieck – sie wird „abgedeckt", und du siehst, wie du sie berechnest.</p>') + '</div></div>';
  }
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'), s = e.target.closest('[data-s]');
    if (s) { cur = s.dataset.s; cov = null; draw(); }
    if (k) { cov = k.dataset.k; draw(); }
  });
  draw();
}

/* ---------- 6) Δ auf dem Zahlenstrahl ---------- */
function wDline(el) {
  let v1 = 3, v2 = 8;
  el.innerHTML = '<div class="sim"><div class="sim-fig" style="padding:6px 0"><svg viewBox="0 0 340 92" role="img" aria-label="Zahlenstrahl für Geschwindigkeiten"></svg></div>' +
    '<div class="sim-ctl"><label class="rng">$v₁$ = <b data-r="a"></b> m/s<input type="range" min="0" max="10" step="0.5" value="3" data-k="1" aria-label="v1"></label><label class="rng">$v₂$ = <b data-r="b"></b> m/s<input type="range" min="0" max="10" step="0.5" value="8" data-k="2" aria-label="v2"></label></div><div class="sim-out"></div></div>';
  $$('.rng', el).forEach(l => { l.innerHTML = rich(l.innerHTML); });
  const X = v => 20 + v * 30;
  function draw() {
    const d = v2 - v1, col = d >= 0 ? 'var(--green)' : 'var(--red)';
    let s = '<line x1="20" x2="320" y1="62" y2="62" stroke="var(--ink2)" stroke-width="2"/>';
    for (let v = 0; v <= 10; v++) s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="57" y2="67" stroke="var(--ink2)"/><text x="' + X(v) + '" y="84" text-anchor="middle" font-size="11" fill="var(--muted)">' + v + '</text>';
    if (Math.abs(d) > 0.01) s += '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + col + '"/></marker></defs><line x1="' + X(v1) + '" x2="' + X(v2) + '" y1="38" y2="38" stroke="' + col + '" stroke-width="4" marker-end="url(#ah)"/>' +
      '<text x="' + ((X(v1) + X(v2)) / 2) + '" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="' + col + '">Δv = ' + (d > 0 ? '+' : '') + fmt(d, 1) + ' m/s</text>';
    s += '<circle cx="' + X(v1) + '" cy="62" r="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/><circle cx="' + X(v2) + '" cy="62" r="7" fill="' + col + '"/>';
    $('svg', el).innerHTML = s;
    $('[data-r="a"]', el).textContent = fmt(v1, 1); $('[data-r="b"]', el).textContent = fmt(v2, 1);
    $('.sim-out', el).innerHTML = rich('<p>$Δv = v₂ − v₁ = ' + fmt(v2, 1) + ' − ' + fmt(v1, 1) + ' = ' + fmt(d, 1) + ' [m/s]$ → ' + (d > 0 ? 'schneller geworden' : d < 0 ? '<b>langsamer</b> geworden (negativ!)' : 'keine Änderung') + '</p>');
  }
  el.addEventListener('input', e => { if (e.target.dataset.k === '1') v1 = +e.target.value; if (e.target.dataset.k === '2') v2 = +e.target.value; draw(); });
  draw();
}

function mountWidget(el, w, o) {
  if (!el || !w) return;
  if (w === 'car') simCar(el);
  else if (w === 'planets') simPlanets(el, o);
  else if (w === 'fallEarth') simPlanets(el, { bodies: ['erde'], H: 44.1, ghost: 0.5 });
  else if (w === 'feather') simFeather(el);
  else if (w === 'deviceDemo') simDevice(el, { mode: 'demo' });
  else if (w === 'device') simDevice(el, Object.assign({ mode: 'full' }, o || {}));
  else if (w === 'triangle') wTriangle(el);
  else if (w === 'dline') wDline(el);
}
