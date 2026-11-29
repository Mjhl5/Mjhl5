/* RW GLN Coach – Animations-Engine für die Kapitel-5-Videos.
 * Bühne 1600 × 900 (skaliert auf jede Bildschirmbreite): Schauplatz (SVG), Figuren und Requisiten (SVG),
 * Effekte (Geld- und Warenflüsse, Pfeile) und Tafel-/Info-Elemente (HTML: T-Konten, Buchungssätze, Rechenwege,
 * Zeitstrahl, Rechnungen, Tabellen, Regeln). Jede Animation ist ein „Cue“ aus dem Drehbuch (siehe core/k5.js). */
(function (RW) {
  'use strict';
  const A = RW.Anim = {};
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1600, H = 900, FLOOR = 792;
  const esc = function (s) { return RW.U.esc(s); };

  /* ================= FIGUREN ================= */
  const SKIN = { l: '#f4d2b5', m: '#dba57c', d: '#9a6646', b: '#f7dcc6' };
  const CAST = {
    teacher: { name: 'Herr Hansen', role: 'dein Lehrer', skin: SKIN.l, hair: '#5b4636', style: 'short', beard: true, glasses: true, shirt: '#f3f6fb', jacket: '#2f5d9b', pants: '#4a505c', shoe: '#3a2a20' },
    lena: { name: 'Lena', role: 'Geschäftsführerin', skin: SKIN.m, hair: '#2b1d16', style: 'bun', shirt: '#ffffff', jacket: '#1f8a84', pants: '#24344d', shoe: '#1d1d1d', lips: true },
    max: { name: 'Max', role: 'Verkäufer', skin: SKIN.l, hair: '#8a5a2e', style: 'curly', shirt: '#d64545', pants: '#3f5f8f', shoe: '#2b2b2b', tag: true },
    schulz: { name: 'Frau Schulz', role: 'Buchhaltung', skin: SKIN.b, hair: '#b9b4ad', style: 'bob', glasses: true, shirt: '#ffffff', jacket: '#7a4fa3', pants: '#3b3346', shoe: '#2b2b2b', lips: true },
    tom: { name: 'Tom', role: 'Lager', skin: SKIN.d, hair: '#1b1b1b', style: 'cap', cap: '#f08a24', shirt: '#6c7a89', vest: '#e9d93b', pants: '#34495e', shoe: '#2b2b2b' },
    weber: { name: 'Herr Weber', role: 'Bankberater', skin: SKIN.l, hair: '#d9b45a', style: 'side', shirt: '#ffffff', jacket: '#1e2f4f', tie: '#c0392b', pants: '#1e2f4f', shoe: '#111' },
    kunde: { name: 'Kundin', role: '', skin: SKIN.d, hair: '#2a1a12', style: 'long', shirt: '#f7f7f7', jacket: '#2e9d5b', pants: '#2c3e50', shoe: '#5a3e2b', lips: true },
    aydin: { name: 'Dr. Aydin', role: 'Wirtschaftsprüferin', skin: SKIN.m, hair: '#1c1310', style: 'long', glasses: true, shirt: '#ffffff', jacket: '#5b6270', pants: '#3b4049', shoe: '#1d1d1d', lips: true },
    koch: { name: 'Luca', role: 'Koch', skin: SKIN.l, hair: '#3b2a20', style: 'chef', shirt: '#ffffff', apron: '#ffffff', pants: '#2b2b2b', shoe: '#2b2b2b', beard: true },
    roth: { name: 'Frau Roth', role: 'Vermieterin', skin: SKIN.b, hair: '#b5472a', style: 'long', shirt: '#fff4e6', jacket: '#c8a27a', pants: '#5a4634', shoe: '#3a2a20', lips: true },
    anwalt: { name: 'Dr. Brandner', role: 'Rechtsanwalt', skin: SKIN.l, hair: '#9aa0a6', style: 'side', glasses: true, shirt: '#ffffff', jacket: '#23272e', tie: '#2f5d9b', pants: '#23272e', shoe: '#111' },
    p1: { name: 'Herr Klein', role: '', skin: SKIN.m, hair: '#3a2a20', style: 'short', shirt: '#ffffff', jacket: '#7f8c8d', tie: '#2e9d5b', pants: '#55606b', shoe: '#222' },
    p2: { name: 'Frau Berg', role: '', skin: SKIN.l, hair: '#c49a3a', style: 'bob', shirt: '#ffffff', jacket: '#a93f55', pants: '#3b3346', shoe: '#222', lips: true },
    p3: { name: 'Herr Demir', role: '', skin: SKIN.d, hair: '#111', style: 'short', shirt: '#ffffff', jacket: '#34495e', tie: '#f2c94c', pants: '#34495e', shoe: '#222', beard: true }
  };
  A.CAST = CAST;
  const POSE = {
    idle: [8, -6, -8, 6], point: [8, -6, -100, -12], up: [8, -6, -152, -8], pointl: [100, 12, -8, 6], wave: [8, -6, -150, -30],
    hold: [-18, -58, 18, 58], think: [8, -6, 24, 150], shrug: [34, -104, -34, 104], cheer: [150, 12, -150, -12], give: [8, -6, -62, -24], present: [62, 24, -62, -24]
  };
  function hair(c) {
    const h = c.hair;
    switch (c.style) {
      case 'bun': return { back: '', front: '<path d="M-41,-266 Q-44,-310 0,-306 Q44,-310 41,-266 Q34,-292 0,-292 Q-34,-292 -41,-266Z" fill="' + h + '"/><circle cx="0" cy="-312" r="17" fill="' + h + '"/>' };
      case 'curly': return { back: '', front: [[-30, -292], [-14, -304], [4, -306], [22, -300], [34, -286], [-38, -276], [38, -272]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="' + h + '"/>'; }).join('') };
      case 'bob': return { back: '<path d="M-46,-262 Q-50,-312 0,-310 Q50,-312 46,-262 L46,-228 Q40,-222 34,-230 L-34,-230 Q-40,-222 -46,-228Z" fill="' + h + '"/>', front: '<path d="M-42,-262 Q-40,-300 0,-300 Q30,-300 42,-268 Q20,-288 -8,-284 Q-30,-280 -42,-262Z" fill="' + h + '"/>' };
      case 'long': return { back: '<path d="M-46,-262 Q-52,-314 0,-312 Q52,-314 46,-262 L50,-190 Q30,-178 26,-200 L-26,-200 Q-30,-178 -50,-190Z" fill="' + h + '"/>', front: '<path d="M-42,-262 Q-42,-302 0,-302 Q42,-302 42,-262 Q30,-290 4,-290 Q-4,-276 -42,-262Z" fill="' + h + '"/>' };
      case 'side': return { back: '', front: '<path d="M-41,-262 Q-46,-310 4,-308 Q46,-306 41,-262 Q36,-288 10,-290 Q-10,-286 -22,-290 Q-34,-282 -41,-262Z" fill="' + h + '"/>' };
      case 'cap': return { back: '', front: '<path d="M-42,-272 Q-40,-312 0,-312 Q40,-312 42,-272Z" fill="' + c.cap + '"/><path d="M-6,-276 Q30,-282 62,-270 Q40,-262 -4,-268Z" fill="' + c.cap + '" opacity=".9"/><rect x="-42" y="-276" width="84" height="8" rx="4" fill="#00000022"/>' };
      case 'chef': return { back: '', front: '<rect x="-34" y="-326" width="68" height="44" rx="10" fill="#fff" stroke="#d9dde3" stroke-width="3"/><circle cx="-22" cy="-330" r="18" fill="#fff"/><circle cx="0" cy="-338" r="22" fill="#fff"/><circle cx="22" cy="-330" r="18" fill="#fff"/><rect x="-36" y="-292" width="72" height="14" rx="5" fill="#eef1f5"/>' };
      default: return { back: '', front: '<path d="M-41,-266 Q-44,-312 0,-308 Q44,-312 41,-266 Q36,-290 0,-292 Q-36,-290 -41,-266Z" fill="' + h + '"/>' };
    }
  }
  function arm(c, side) {
    const sleeve = c.jacket || c.vest && c.shirt || c.shirt;
    const x = side === 'l' ? -50 : 50;
    return '<g transform="translate(' + x + ',-206)"><g class="sw ' + side + '"><g class="sh ' + side + '"><rect x="-11" y="-6" width="22" height="62" rx="11" fill="' + sleeve + '"/>' +
      '<g transform="translate(0,52)"><g class="el ' + side + '"><rect x="-10" y="-6" width="20" height="54" rx="10" fill="' + sleeve + '"/><circle cy="54" r="11" fill="' + c.skin + '"/><g class="hold" transform="translate(0,60)"></g></g></g></g></g></g>';
  }
  A.figure = function (type) {
    const c = CAST[type] || CAST.p1;
    const hr = hair(c), dark = '#2b2b2b';
    let torso = '<path d="M-50,-204 Q-54,-216 -40,-218 L40,-218 Q54,-216 50,-204 L46,-122 Q46,-110 34,-110 L-34,-110 Q-46,-110 -46,-122Z" fill="' + c.shirt + '"/>';
    if (c.jacket) torso += '<path d="M-50,-204 Q-54,-216 -40,-218 L-10,-218 L-4,-112 L-34,-110 Q-46,-110 -46,-122Z" fill="' + c.jacket + '"/><path d="M50,-204 Q54,-216 40,-218 L10,-218 L4,-112 L34,-110 Q46,-110 46,-122Z" fill="' + c.jacket + '"/>';
    if (c.vest) torso += '<path d="M-44,-206 L-14,-216 L-10,-112 L-40,-112Z" fill="' + c.vest + '"/><path d="M44,-206 L14,-216 L10,-112 L40,-112Z" fill="' + c.vest + '"/><rect x="-44" y="-160" width="34" height="7" fill="#ffffffaa"/><rect x="10" y="-160" width="34" height="7" fill="#ffffffaa"/>';
    if (c.apron) torso += '<path d="M-34,-190 L34,-190 L40,-96 L-40,-96Z" fill="#fff" stroke="#dfe3e8" stroke-width="3"/>';
    if (c.tie) torso += '<path d="M0,-216 L-7,-206 L0,-150 L7,-206Z" fill="' + c.tie + '"/>';
    if (c.tag) torso += '<rect x="14" y="-196" width="26" height="14" rx="3" fill="#fff"/><rect x="18" y="-191" width="18" height="4" rx="2" fill="' + c.shirt + '"/>';
    const leg = function (x) { return '<g transform="translate(' + x + ',-118)"><g class="lg' + (x < 0 ? ' l' : ' r') + '"><rect x="-12" y="0" width="24" height="112" rx="10" fill="' + c.pants + '"/><ellipse cx="' + (x < 0 ? -4 : 4) + '" cy="112" rx="19" ry="9" fill="' + c.shoe + '"/></g></g>'; };
    const face = '<g class="eyes"><circle cx="-14" cy="-264" r="4.6" fill="' + dark + '"/><circle cx="14" cy="-264" r="4.6" fill="' + dark + '"/><circle cx="-12.5" cy="-265.5" r="1.4" fill="#fff"/><circle cx="15.5" cy="-265.5" r="1.4" fill="#fff"/></g>' +
      '<g class="brows"><path class="bl" d="M-22,-277 Q-14,-282 -6,-278" stroke="' + (c.style === 'chef' ? c.hair : c.hair) + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><path class="br" d="M6,-278 Q14,-282 22,-277" stroke="' + c.hair + '" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>' +
      '<path d="M1,-260 q-5,9 2,11" stroke="#00000033" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      (c.glasses ? '<g fill="#ffffff22" stroke="#2b2b2b" stroke-width="2.6"><circle cx="-14" cy="-264" r="10.5"/><circle cx="14" cy="-264" r="10.5"/><path d="M-3.5,-265 Q0,-268 3.5,-265" fill="none"/></g>' : '') +
      (c.beard ? '<path d="M-37,-262 Q-38,-222 0,-214 Q38,-222 37,-262 Q32,-238 0,-236 Q-32,-238 -37,-262Z" fill="' + c.hair + '" opacity=".92"/>' : '') +
      '<g transform="translate(0,-242)"><g class="mouth"><path class="m-n" d="M-11,-2 Q0,7 11,-2" stroke="#7a3b2b" stroke-width="3.2" fill="none" stroke-linecap="round"/><path class="m-h" d="M-13,-4 Q0,12 13,-4 Z" fill="#7a2b2b"/><path class="m-s" d="M-10,5 Q0,-4 10,5" stroke="#7a3b2b" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse class="m-o" cx="0" cy="1" rx="6" ry="7" fill="#7a2b2b"/><g class="m-t"><ellipse cx="0" cy="1" rx="9" ry="5.5" fill="#7a2b2b"/></g></g></g>' +
      (c.lips ? '' : '');
    return '<g class="afig">' + leg(-18) + leg(18) + hr.back + arm(c, 'l') + '<rect x="-10" y="-236" width="20" height="22" fill="' + c.skin + '"/>' + torso + arm(c, 'r') +
      '<circle cx="-40" cy="-260" r="8" fill="' + c.skin + '"/><circle cx="40" cy="-260" r="8" fill="' + c.skin + '"/><circle cx="0" cy="-262" r="40" fill="' + c.skin + '"/>' + face + hr.front + '</g>';
  };
  /** Kopf allein (für das Lehrer-Fenster) */
  A.head = function (type) {
    return '<svg viewBox="-62 -334 124 124" class="pip-svg"><g class="actor talkable is-teacher">' + A.figure(type || 'teacher') + '</g></svg>';
  };
  /** Geste passend zum Satz: Frage → offene Hände, Regel → Zeigefinger, Buchung/Konto → zeigen, Rechnung → präsentieren */
  let gStep = 0;
  A.gestureFor = function (text) {
    const t = String(text || '');
    if (/\?\s*$/.test(t)) return 'shrug';
    if (/\b(merk|wichtig|achtung|vorsicht|regel|prinzip|nie\b|immer\b|niemals|pflicht|muss|müssen)/i.test(t)) return 'up';
    if (/\b(soll|haben|bucht|buchen|buchung|buchungssatz|konto|t-konto|bilanz|an\s+\d|an das|g-u-v|guv)\b/i.test(t)) return 'point';
    if (/(euro|€|prozent|rechn|geteilt|mal\b|plus|minus|ergibt|summe|betrag)/i.test(t)) return 'present';
    return ['give', 'idle', 'present', 'idle'][gStep++ % 4];
  };
  /** Präsentator außerhalb der Bühne (Tafel-Kurs): Geste und Lip-Sync */
  A.gesturePresenter = function (box, name) { const g = box && box.querySelector('.actor'); if (g) actorPose(g, name); };
  A.mouth = function (box, v) {
    if (!box) return;
    if (v === null || v === undefined) { box.classList.remove('lipsync'); box._mo = 0; return; }
    box.classList.add('lipsync');
    const m = box._mo = (box._mo || 0) * 0.3 + v * 0.7;
    const e = box.querySelector('.m-t'); if (e) e.style.transform = 'scale(' + (0.78 + m * 0.32).toFixed(3) + ',' + (0.1 + m * 1.2).toFixed(3) + ')';
  };
  /** Lehrer als Präsentator (Kopf, Oberkörper, Arme – damit Gesten sichtbar sind) */
  A.presenter = function () {
    return '<svg viewBox="-136 -330 272 204" class="pip-svg" preserveAspectRatio="xMidYMin meet"><g class="actor talkable is-teacher">' + A.figure('teacher') + '</g></svg>';
  };

  /* ================= REQUISITEN ================= */
  function txt(x, y, s, size, color, weight, anchor) { return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 22) + '" fill="' + (color || '#22313f') + '" font-weight="' + (weight || 700) + '" text-anchor="' + (anchor || 'middle') + '" font-family="inherit">' + esc(s) + '</text>'; }
  const PROPS = {
    box: function (o) { return '<rect x="-56" y="-92" width="112" height="92" rx="5" fill="#c8925a"/><rect x="-56" y="-92" width="112" height="16" fill="#b27c47"/><rect x="-9" y="-92" width="18" height="92" fill="#e6c595"/>' + (o.label ? '<rect x="-40" y="-56" width="80" height="30" rx="4" fill="#fff"/>' + txt(0, -34, o.label, 18) : ''); },
    boxes: function (o) { return PROPS.box({}).replace(/<rect/, '<rect') + '<g transform="translate(70,0)">' + PROPS.box({}) + '</g><g transform="translate(34,-92) scale(.9)">' + PROPS.box({ label: o.label }) + '</g>'; },
    wood: function (o) { let s = ''; for (let i = 0; i < 6; i++) s += '<rect x="' + (-110 + (i % 2) * 8) + '" y="' + (-18 - i * 18) + '" width="220" height="16" rx="4" fill="' + (i % 2 ? '#c99561' : '#d9a974') + '" stroke="#a8743f" stroke-width="2"/>'; return s + '<rect x="-100" y="-4" width="20" height="4" fill="#8a5a2e"/><rect x="80" y="-4" width="20" height="4" fill="#8a5a2e"/>' + (o.label ? '<rect x="-60" y="-150" width="120" height="30" rx="6" fill="#fff"/>' + txt(0, -128, o.label, 18) : ''); },
    barrel: function (o) { return '<rect x="-46" y="-130" width="92" height="130" rx="14" fill="#2f6db3"/><rect x="-46" y="-104" width="92" height="8" fill="#245a95"/><rect x="-46" y="-34" width="92" height="8" fill="#245a95"/><rect x="-30" y="-86" width="60" height="40" rx="5" fill="#fff"/>' + txt(0, -60, o.label || 'Heizöl', 15); },
    register: function (o) { return '<rect x="-80" y="-40" width="160" height="40" rx="6" fill="#4a5568"/><rect x="-70" y="-110" width="140" height="74" rx="8" fill="#5f6b7d"/><rect x="-56" y="-100" width="112" height="34" rx="4" fill="#0f2a1d"/>' + txt(0, -76, o.label || '0,00 €', 20, '#5dff9a', 700) + '<g fill="#cfd6df">' + [0, 1, 2, 3].map(function (i) { return '<rect x="' + (-54 + i * 28) + '" y="-60" width="22" height="16" rx="3"/>'; }).join('') + '</g><rect x="-80" y="-26" width="160" height="10" fill="#3b4453"/>'; },
    bills: function () { return '<g>' + [0, 1, 2].map(function (i) { return '<rect x="' + (-44 + i * 4) + '" y="' + (-30 - i * 7) + '" width="88" height="44" rx="5" fill="#4caf7a" stroke="#2e7d55" stroke-width="2.5"/>'; }).join('') + '<circle cx="4" cy="-36" r="12" fill="#e9f7ef"/>' + txt(4, -29, '€', 18, '#2e7d55') + '</g>'; },
    coins: function () { return [[-20, -14], [12, -14], [-4, -28]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="#f2c94c" stroke="#c79a1e" stroke-width="3"/>'; }).join('') + txt(-4, -21, '€', 16, '#9a7412'); },
    laptop: function (o) { return '<rect x="-80" y="-112" width="160" height="100" rx="8" fill="#2d3748"/><rect x="-70" y="-102" width="140" height="80" rx="4" fill="' + (o.color || '#e8f1ff') + '"/>' + (o.label ? txt(0, -56, o.label, 16) : '') + '<path d="M-96,-12 L96,-12 L108,0 L-108,0Z" fill="#a0aec0"/>'; },
    van: function (o) { return '<path d="M-170,-40 L-170,-150 Q-170,-166 -154,-166 L60,-166 Q84,-166 98,-146 L140,-96 Q170,-92 170,-62 L170,-40Z" fill="' + (o.color || '#ffffff') + '" stroke="#c9d2dc" stroke-width="4"/><path d="M66,-150 L94,-150 L128,-104 L66,-104Z" fill="#a7d3f2"/>' + txt(-50, -96, o.label || 'Holzform', 28, '#1f8a84', 800) + '<circle cx="-100" cy="-36" r="30" fill="#2b2b2b"/><circle cx="-100" cy="-36" r="13" fill="#c9d2dc"/><circle cx="100" cy="-36" r="30" fill="#2b2b2b"/><circle cx="100" cy="-36" r="13" fill="#c9d2dc"/>'; },
    car: function (o) { return '<path d="M-180,-46 L-180,-86 Q-176,-104 -150,-108 L-92,-112 L-48,-156 Q-36,-166 -14,-166 L72,-166 Q96,-164 110,-146 L140,-110 Q178,-104 184,-82 L184,-46Z" fill="' + (o.color || '#d64545') + '"/><path d="M-36,-150 L-2,-150 L-2,-114 L-72,-114Z" fill="#cfe8fb"/><path d="M10,-150 L70,-150 Q86,-148 94,-136 L112,-114 L10,-114Z" fill="#cfe8fb"/><circle cx="-110" cy="-42" r="34" fill="#2b2b2b"/><circle cx="-110" cy="-42" r="14" fill="#cfd6df"/><circle cx="112" cy="-42" r="34" fill="#2b2b2b"/><circle cx="112" cy="-42" r="14" fill="#cfd6df"/><rect x="160" y="-96" width="20" height="10" rx="4" fill="#ffe08a"/>' + (o.label ? '<rect x="-60" y="-220" width="120" height="36" rx="8" fill="#fff" stroke="#e2e8f0" stroke-width="2"/>' + txt(0, -195, o.label, 20) : ''); },
    machine: function (o) { return '<rect x="-130" y="-170" width="260" height="170" rx="12" fill="#7d8ea3"/><rect x="-130" y="-170" width="260" height="28" rx="12" fill="#5f6f84"/><rect x="40" y="-130" width="70" height="50" rx="6" fill="#1d2a38"/><rect x="48" y="-122" width="54" height="10" rx="2" fill="#5dd39e"/><circle cx="60" cy="-60" r="10" fill="#f2c94c"/><circle cx="90" cy="-60" r="10" fill="#e05252"/><rect x="-110" y="-120" width="120" height="70" rx="6" fill="#e2e8f0"/><rect x="-104" y="-112" width="108" height="8" fill="#a0aec0"/><rect x="-104" y="-96" width="108" height="8" fill="#a0aec0"/>' + txt(0, -150, o.label || '', 18, '#fff'); },
    edv: function () { return '<rect x="-100" y="-160" width="150" height="104" rx="8" fill="#2d3748"/><rect x="-92" y="-152" width="134" height="88" rx="4" fill="#9fd3ff"/><rect x="-36" y="-56" width="20" height="30" fill="#4a5568"/><rect x="-70" y="-28" width="90" height="10" rx="4" fill="#4a5568"/><rect x="66" y="-150" width="54" height="150" rx="6" fill="#4a5568"/><circle cx="93" cy="-126" r="6" fill="#5dd39e"/><rect x="76" y="-104" width="34" height="6" fill="#2d3748"/>'; },
    hall: function (o) { return '<path d="M-180,0 L-180,-170 L0,-240 L180,-170 L180,0Z" fill="#c7cdd6"/><path d="M-196,-164 L0,-250 L196,-164" stroke="#8a94a6" stroke-width="14" fill="none" stroke-linejoin="round"/><rect x="-60" y="-120" width="120" height="120" fill="#8a94a6"/><g stroke="#77818f" stroke-width="4">' + [0, 1, 2, 3].map(function (i) { return '<line x1="-60" y1="' + (-100 + i * 26) + '" x2="60" y2="' + (-100 + i * 26) + '"/>'; }).join('') + '</g>' + (o.label ? txt(0, -150, o.label, 24) : ''); },
    calendar: function (o) { return '<rect x="-70" y="-160" width="140" height="160" rx="10" fill="#fff" stroke="#d9dee6" stroke-width="3"/><rect x="-70" y="-160" width="140" height="46" rx="10" fill="#e05252"/><rect x="-70" y="-130" width="140" height="16" fill="#e05252"/>' + txt(0, -126, o.month || 'DEZ', 26, '#fff', 800) + txt(0, -40, o.day || '31', 64, '#22313f', 800) + '<circle cx="-40" cy="-162" r="6" fill="#4a5568"/><circle cx="40" cy="-162" r="6" fill="#4a5568"/>'; },
    shares: function (o) { return '<rect x="-90" y="-130" width="180" height="120" rx="6" fill="#fff8e6" stroke="#c79a1e" stroke-width="4"/><rect x="-78" y="-118" width="156" height="96" rx="4" fill="none" stroke="#e0c47a" stroke-width="2"/>' + txt(0, -84, o.label || 'AKTIE', 26, '#9a7412', 800) + '<circle cx="50" cy="-42" r="16" fill="#e05252"/><path d="M42,-30 L38,-6 L50,-16 L62,-6 L58,-30Z" fill="#e05252"/>'; },
    folder: function (o) { return '<rect x="-36" y="-150" width="72" height="150" rx="6" fill="' + (o.color || '#3d7bd9') + '"/><rect x="-24" y="-130" width="48" height="60" rx="4" fill="#fff"/>' + txt(0, -95, o.label || '', 15) + '<circle cx="0" cy="-30" r="9" fill="#ffffff88"/>'; },
    doc: function (o) { return '<path d="M-60,-160 L36,-160 L60,-136 L60,0 L-60,0Z" fill="#fff" stroke="#d9dee6" stroke-width="3"/><path d="M36,-160 L36,-136 L60,-136" fill="#eef2f7" stroke="#d9dee6" stroke-width="3"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="-44" y="' + (-120 + i * 20) + '" width="' + (i === 4 ? 50 : 88) + '" height="7" rx="3" fill="#cbd5e1"/>'; }).join('') + (o.label ? txt(0, -136, o.label, 16) : ''); },
    piggy: function () { return '<ellipse cx="0" cy="-60" rx="80" ry="58" fill="#f6a5b8"/><circle cx="64" cy="-72" r="22" fill="#f6a5b8"/><ellipse cx="80" cy="-68" rx="10" ry="8" fill="#e98aa2"/><circle cx="58" cy="-84" r="5" fill="#2b2b2b"/><rect x="-14" y="-122" width="40" height="8" rx="4" fill="#c76a82"/><rect x="-52" y="-16" width="16" height="16" rx="4" fill="#e98aa2"/><rect x="30" y="-16" width="16" height="16" rx="4" fill="#e98aa2"/>'; },
    safe: function () { return '<rect x="-90" y="-180" width="180" height="180" rx="12" fill="#5f6b7d"/><rect x="-76" y="-166" width="152" height="152" rx="8" fill="#738096"/><circle cx="0" cy="-90" r="36" fill="#cfd6df"/><circle cx="0" cy="-90" r="10" fill="#4a5568"/>'; },
    scale: function () { return '<rect x="-6" y="-190" width="12" height="180" fill="#9a7412"/><rect x="-60" y="-14" width="120" height="14" rx="6" fill="#9a7412"/><rect x="-110" y="-188" width="220" height="8" rx="4" fill="#9a7412"/><path d="M-110,-180 L-140,-110 L-80,-110Z" fill="none" stroke="#9a7412" stroke-width="3"/><path d="M110,-180 L80,-110 L140,-110Z" fill="none" stroke="#9a7412" stroke-width="3"/><ellipse cx="-110" cy="-108" rx="34" ry="8" fill="#f2c94c"/><ellipse cx="110" cy="-108" rx="34" ry="8" fill="#f2c94c"/><circle cx="0" cy="-196" r="10" fill="#f2c94c"/>'; },
    cloud: function () { return '<g fill="#5b6575"><circle cx="-50" cy="-60" r="40"/><circle cx="0" cy="-84" r="52"/><circle cx="54" cy="-60" r="40"/><rect x="-90" y="-60" width="184" height="40" rx="20"/></g><path d="M0,-30 L-22,24 L2,20 L-14,70 L28,4 L4,8 L20,-30Z" fill="#f2c94c"/>'; },
    globe: function (o) { return '<circle cx="0" cy="-80" r="76" fill="#3d7bd9"/><path d="M-60,-110 Q-20,-130 10,-104 Q40,-80 10,-64 Q-20,-50 -40,-74 Q-70,-90 -60,-110Z M20,-40 Q50,-40 56,-14 Q30,0 14,-14Z" fill="#5dd39e"/><circle cx="0" cy="-80" r="76" fill="none" stroke="#2a5fae" stroke-width="5"/>' + (o.label ? '<rect x="-46" y="-190" width="92" height="40" rx="10" fill="#fff"/>' + txt(0, -162, o.label, 24) : ''); },
    chair: function () { return '<rect x="-40" y="-150" width="12" height="150" rx="4" fill="#a8743f"/><rect x="28" y="-80" width="12" height="80" rx="4" fill="#a8743f"/><rect x="-40" y="-90" width="80" height="16" rx="5" fill="#c99561"/><rect x="-40" y="-150" width="12" height="70" rx="4" fill="#a8743f"/><rect x="-44" y="-160" width="20" height="70" rx="5" fill="#c99561"/><rect x="-28" y="-74" width="10" height="74" rx="4" fill="#a8743f"/>'; },
    table: function () { return '<rect x="-110" y="-104" width="220" height="18" rx="6" fill="#c99561"/><rect x="-96" y="-88" width="14" height="88" rx="4" fill="#a8743f"/><rect x="82" y="-88" width="14" height="88" rx="4" fill="#a8743f"/>'; },
    shelf: function () { return '<rect x="-80" y="-220" width="160" height="220" rx="6" fill="#c99561"/><rect x="-70" y="-210" width="140" height="62" fill="#e9d3b4"/><rect x="-70" y="-140" width="140" height="62" fill="#e9d3b4"/><rect x="-70" y="-70" width="140" height="62" fill="#e9d3b4"/>'; },
    parcel: function (o) { return '<rect x="-46" y="-70" width="92" height="70" rx="4" fill="#d2a06a"/><rect x="-46" y="-70" width="92" height="12" fill="#b9874f"/><rect x="-6" y="-70" width="12" height="70" fill="#e8c79a"/><rect x="-36" y="-44" width="36" height="22" rx="3" fill="#fff"/>' + (o.label ? txt(-18, -28, o.label, 11) : ''); },
    magnifier: function () { return '<circle cx="-14" cy="-90" r="38" fill="#cfe8fbaa" stroke="#4a5568" stroke-width="10"/><rect x="14" y="-62" width="20" height="70" rx="8" transform="rotate(-40 24 -27)" fill="#4a5568"/>'; },
    key: function () { return '<circle cx="-40" cy="-40" r="26" fill="none" stroke="#c79a1e" stroke-width="12"/><rect x="-16" y="-46" width="90" height="12" rx="4" fill="#c79a1e"/><rect x="50" y="-46" width="10" height="28" fill="#c79a1e"/><rect x="66" y="-46" width="10" height="20" fill="#c79a1e"/>'; },
    plate: function () { return '<ellipse cx="0" cy="-14" rx="60" ry="16" fill="#fff" stroke="#d9dee6" stroke-width="3"/><path d="M-30,-22 Q0,-62 30,-22Z" fill="#f2c94c"/><circle cx="-8" cy="-34" r="7" fill="#e05252"/><circle cx="10" cy="-30" r="6" fill="#5dd39e"/>'; },
    phone: function () { return '<rect x="-30" y="-110" width="60" height="110" rx="10" fill="#2d3748"/><rect x="-24" y="-100" width="48" height="84" rx="4" fill="#9fd3ff"/>'; },
    clock: function () { return '<circle cx="0" cy="-70" r="66" fill="#fff" stroke="#4a5568" stroke-width="8"/><line x1="0" y1="-70" x2="0" y2="-116" stroke="#22313f" stroke-width="7" stroke-linecap="round"/><line x1="0" y1="-70" x2="34" y2="-70" stroke="#22313f" stroke-width="7" stroke-linecap="round"/>'; },
    house: function (o) { return '<rect x="-150" y="-260" width="300" height="260" fill="#e8d7c3"/><path d="M-170,-256 L0,-360 L170,-256Z" fill="#b5472a"/>' + [[-110, -220], [30, -220], [-110, -130], [30, -130]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="80" height="60" rx="4" fill="#a7d3f2" stroke="#fff" stroke-width="6"/>'; }).join('') + '<rect x="-30" y="-90" width="60" height="90" fill="#7a4c2b"/>' + (o.label ? '<rect x="-120" y="-310" width="240" height="40" rx="6" fill="#fff"/>' + txt(0, -282, o.label, 22, '#b5472a', 800) : ''); },
    warn: function () { return '<path d="M0,-150 L80,0 L-80,0Z" fill="#f2c94c" stroke="#c79a1e" stroke-width="6" stroke-linejoin="round"/>' + txt(0, -22, '!', 80, '#22313f', 900); },
    truck: function (o) { return '<rect x="-200" y="-190" width="250" height="150" rx="8" fill="' + (o.color || '#f08a24') + '"/><path d="M60,-150 L130,-150 L180,-96 L180,-40 L60,-40Z" fill="#4a5568"/><path d="M72,-138 L124,-138 L160,-98 L72,-98Z" fill="#a7d3f2"/>' + txt(-76, -104, o.label || '', 26, '#fff', 800) + [-140, -20, 120].map(function (x) { return '<circle cx="' + x + '" cy="-36" r="30" fill="#2b2b2b"/><circle cx="' + x + '" cy="-36" r="12" fill="#cfd6df"/>'; }).join(''); },
    pallet: function () { return '<rect x="-110" y="-22" width="220" height="10" fill="#b9874f"/><rect x="-110" y="-10" width="30" height="10" fill="#a8743f"/><rect x="-15" y="-10" width="30" height="10" fill="#a8743f"/><rect x="80" y="-10" width="30" height="10" fill="#a8743f"/>'; },
    screen: function (o) { return '<rect x="-160" y="-200" width="320" height="190" rx="10" fill="#2d3748"/><rect x="-148" y="-188" width="296" height="166" rx="6" fill="#fff"/>' + txt(0, -150, o.label || '', 22) + '<polyline points="-120,-50 -60,-80 0,-70 60,-120 120,-140" fill="none" stroke="#2e9d5b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'; }
  };
  A.PROPS = Object.keys(PROPS);

  /* ================= SCHAUPLÄTZE ================= */
  function floor(c, c2) { return '<rect y="' + FLOOR + '" width="1600" height="' + (H - FLOOR) + '" fill="' + c + '"/><rect y="' + (FLOOR - 8) + '" width="1600" height="10" fill="' + (c2 || '#00000018') + '"/>'; }
  function sign(x, y, w, t, bg, fg) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="56" rx="10" fill="' + bg + '"/>' + txt(x + w / 2, y + 39, t, 30, fg || '#fff', 800); }
  function windowSky(x, y, w, h) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#cfe8fb"/><g fill="#a9c4dc">' +
      [0, 1, 2, 3, 4, 5].map(function (i) { const bw = w / 7, bh = 60 + ((i * 53) % 110); return '<rect x="' + (x + 14 + i * (bw + 6)) + '" y="' + (y + h - bh) + '" width="' + bw + '" height="' + bh + '"/>'; }).join('') +
      '</g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="none" stroke="#fff" stroke-width="14"/><line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + h) + '" stroke="#fff" stroke-width="10"/>';
  }
  function shelfRow(x, y, w, colors) { let s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="10" fill="#8a94a6"/>'; for (let i = 0; i < Math.floor(w / 46); i++) { const c = colors[i % colors.length], h = 34 + (i * 17) % 30; s += '<rect x="' + (x + 8 + i * 46) + '" y="' + (y - h) + '" width="36" height="' + h + '" rx="4" fill="' + c + '"/>'; } return s; }
  const PLACES = {
    board: { label: 'Klassenzimmer', board: true, svg: function () { return '<rect width="1600" height="900" fill="#efe7d8"/>' + floor('#c9a27a', '#b48a5e') + '<rect x="318" y="44" width="1254" height="612" rx="16" fill="#8a5a35"/><rect x="334" y="60" width="1222" height="580" rx="8" fill="#2f5b49"/><rect x="360" y="640" width="1170" height="16" rx="5" fill="#76492a"/><rect x="420" y="632" width="38" height="9" rx="4" fill="#fff"/><rect x="474" y="633" width="30" height="8" rx="4" fill="#f2c94c"/><rect x="40" y="420" width="150" height="10" rx="4" fill="#b48a5e"/><rect x="70" y="330" width="90" height="90" rx="10" fill="#2e9d5b"/><rect x="90" y="400" width="50" height="22" fill="#a8743f"/>'; } },
    office: { label: 'Büro', svg: function () { return '<rect width="1600" height="900" fill="#e8eef5"/>' + windowSky(980, 90, 520, 380) + floor('#b9c3cf') + '<rect x="90" y="170" width="320" height="16" fill="#a0aec0"/><rect x="90" y="300" width="320" height="16" fill="#a0aec0"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { const c = ['#3d7bd9', '#e05252', '#2e9d5b', '#f2c94c', '#7a4fa3', '#f08a24'][i]; return '<rect x="' + (104 + i * 50) + '" y="88" width="38" height="82" rx="4" fill="' + c + '"/><rect x="' + (104 + i * 50) + '" y="218" width="38" height="82" rx="4" fill="' + c + '" opacity=".8"/>'; }).join('') + '<rect x="520" y="600" width="520" height="22" rx="6" fill="#8a5a35"/><rect x="540" y="622" width="18" height="170" fill="#76492a"/><rect x="1000" y="622" width="18" height="170" fill="#76492a"/><rect x="640" y="470" width="190" height="124" rx="10" fill="#2d3748"/><rect x="652" y="482" width="166" height="98" rx="4" fill="#9fd3ff"/><rect x="722" y="594" width="26" height="8" fill="#4a5568"/><rect x="900" y="560" width="40" height="40" rx="6" fill="#e05252"/><rect x="1400" y="640" width="70" height="152" rx="10" fill="#c99561"/><circle cx="1435" cy="600" r="60" fill="#2e9d5b"/>'; } },
    warehouse: { label: 'Lager', svg: function () { let s = '<rect width="1600" height="900" fill="#d9dde3"/>'; for (let x = 0; x < 1600; x += 40) s += '<rect x="' + x + '" y="0" width="20" height="' + FLOOR + '" fill="#cfd4db"/>'; s += floor('#b7bcc4') + '<rect y="850" width="1600" height="10" fill="#f2c94c"/>'; [80, 1000].forEach(function (x0) { s += '<rect x="' + x0 + '" y="150" width="14" height="642" fill="#e07b2e"/><rect x="' + (x0 + 506) + '" y="150" width="14" height="642" fill="#e07b2e"/>'; [300, 500, 700].forEach(function (y) { s += '<rect x="' + x0 + '" y="' + y + '" width="520" height="14" fill="#2f5d9b"/>'; for (let i = 0; i < 4; i++) s += '<g transform="translate(' + (x0 + 80 + i * 120) + ',' + y + ') scale(.8)">' + PROPS.box({}) + '</g>'; }); }); return s; } },
    shop: { label: 'Werksverkauf', svg: function () { return '<rect width="1600" height="900" fill="#f6efe4"/>' + floor('#d8c7b0') + sign(560, 40, 480, 'WERKSVERKAUF', '#1f8a84') + '<rect x="60" y="420" width="420" height="20" fill="#a8743f"/><rect x="60" y="600" width="420" height="20" fill="#a8743f"/><g transform="translate(140,600) scale(.7)">' + PROPS.chair() + '</g><g transform="translate(270,600) scale(.7)">' + PROPS.chair() + '</g><g transform="translate(380,600) scale(.5)">' + PROPS.table() + '</g><g transform="translate(170,420) scale(.6)">' + PROPS.shelf() + '</g><g transform="translate(330,420) scale(.6)">' + PROPS.shelf() + '</g><rect x="1060" y="620" width="460" height="172" rx="10" fill="#c99561"/><rect x="1060" y="606" width="460" height="22" rx="8" fill="#a8743f"/><g transform="translate(1290,606)">' + PROPS.register({ label: '' }) + '</g>'; } },
    supermarket: { label: 'Supermarkt', svg: function () { const C = ['#e05252', '#f2c94c', '#2e9d5b', '#3d7bd9', '#f08a24', '#7a4fa3']; return '<rect width="1600" height="900" fill="#eef6ee"/>' + floor('#dfe4e8') + sign(560, 30, 480, 'FRISCHMARKT', '#2e9d5b') + '<rect x="60" y="140" width="640" height="560" rx="10" fill="#fff"/>' + shelfRow(80, 260, 600, C) + shelfRow(80, 420, 600, C.slice().reverse()) + shelfRow(80, 580, 600, C) + '<rect x="900" y="140" width="640" height="560" rx="10" fill="#fff"/>' + shelfRow(920, 260, 600, C.slice(2).concat(C.slice(0, 2))) + shelfRow(920, 420, 600, C) + shelfRow(920, 580, 600, C.slice().reverse()); } },
    bank: { label: 'Bank', svg: function () { return '<rect width="1600" height="900" fill="#eae6df"/><g stroke="#d9d3c8" stroke-width="3" fill="none"><path d="M0,200 Q400,160 800,220 T1600,180"/><path d="M0,420 Q500,380 900,440 T1600,400"/></g>' + floor('#a59f97') + sign(640, 40, 320, 'BANK', '#1e2f4f') + '<circle cx="230" cy="420" r="170" fill="#9aa3ae"/><circle cx="230" cy="420" r="140" fill="#b8c0ca"/><circle cx="230" cy="420" r="40" fill="#7d8794"/><g stroke="#7d8794" stroke-width="10">' + [0, 60, 120].map(function (a) { return '<line x1="230" y1="420" x2="' + (230 + 120 * Math.cos(a * Math.PI / 180)) + '" y2="' + (420 + 120 * Math.sin(a * Math.PI / 180)) + '"/>'; }).join('') + '</g><rect x="820" y="560" width="700" height="232" rx="10" fill="#7a5a43"/><rect x="820" y="546" width="700" height="24" rx="8" fill="#5c4130"/><rect x="840" y="250" width="660" height="296" fill="#cfe8fb" opacity=".55"/><g stroke="#fff" stroke-width="8"><line x1="1060" y1="250" x2="1060" y2="546"/><line x1="1280" y1="250" x2="1280" y2="546"/></g>'; } },
    cardealer: { label: 'Autohaus', svg: function () { return '<rect width="1600" height="900" fill="#f4f6f8"/><rect x="40" y="110" width="1520" height="560" fill="#d8ecfa"/><g fill="#bcd6ea"><rect x="80" y="420" width="200" height="250"/><rect x="300" y="360" width="160" height="310"/><rect x="1180" y="400" width="200" height="270"/></g><g stroke="#fff" stroke-width="16">' + [40, 420, 800, 1180, 1560].map(function (x) { return '<line x1="' + x + '" y1="110" x2="' + x + '" y2="670"/>'; }).join('') + '<line x1="40" y1="110" x2="1560" y2="110"/></g>' + sign(520, 30, 560, 'AUTOHAUS BRENNER', '#d64545') + floor('#d7dbe0') + '<ellipse cx="1180" cy="800" rx="300" ry="26" fill="#00000014"/>'; } },
    restaurant: { label: 'Restaurant', svg: function () { return '<rect width="1600" height="900" fill="#e9c9a8"/>' + floor('#a8743f', '#8a5a35') + sign(560, 30, 480, 'TRATTORIA ROMA', '#b5472a') + '<rect x="980" y="160" width="520" height="260" rx="10" fill="#f6efe4"/><rect x="980" y="390" width="520" height="30" fill="#c99561"/><g transform="translate(1100,390) scale(.8)">' + PROPS.plate() + '</g><g transform="translate(1240,390) scale(.8)">' + PROPS.plate() + '</g><g transform="translate(1380,390) scale(.8)">' + PROPS.plate() + '</g>' + [220, 560].map(function (x) { return '<line x1="' + x + '" y1="0" x2="' + x + '" y2="190" stroke="#5c4130" stroke-width="4"/><path d="M' + (x - 50) + ',230 Q' + x + ',160 ' + (x + 50) + ',230Z" fill="#f2c94c"/><g transform="translate(' + x + ',700)">' + PROPS.table() + '</g><g transform="translate(' + (x - 140) + ',792) scale(.8)">' + PROPS.chair() + '</g>'; }).join(''); } },
    online: { label: 'Onlineshop', svg: function () { return '<rect width="1600" height="900" fill="#eef0fb"/>' + floor('#c8cde6') + '<rect x="500" y="80" width="940" height="560" rx="18" fill="#2d3748"/><rect x="520" y="100" width="900" height="500" rx="8" fill="#fff"/><rect x="520" y="100" width="900" height="70" rx="8" fill="#1f8a84"/>' + txt(640, 147, 'holzform.shop', 30, '#fff', 800, 'start') + [0, 1, 2].map(function (i) { return '<rect x="' + (560 + i * 290) + '" y="200" width="250" height="360" rx="12" fill="#f4f6fb"/><g transform="translate(' + (685 + i * 290) + ',430) scale(.9)">' + [PROPS.chair(), PROPS.table(), PROPS.shelf()][i] + '</g><rect x="' + (590 + i * 290) + '" y="490" width="190" height="46" rx="10" fill="#f08a24"/>' + txt(685 + i * 290, 521, 'In den Warenkorb', 18, '#fff'); }).join('') + '<rect x="930" y="640" width="80" height="60" fill="#4a5568"/><rect x="820" y="700" width="300" height="18" rx="6" fill="#4a5568"/><g transform="translate(180,792)">' + PROPS.parcel({}) + '</g><g transform="translate(290,792)">' + PROPS.parcel({}) + '</g><g transform="translate(235,722)">' + PROPS.parcel({}) + '</g>'; } },
    realestate: { label: 'Immobilie', svg: function () { return '<rect width="1600" height="900" fill="#cfe6f7"/><circle cx="1420" cy="140" r="70" fill="#ffe08a"/><rect x="0" y="' + FLOOR + '" width="1600" height="108" fill="#9aa3ae"/><rect x="0" y="' + (FLOOR - 14) + '" width="1600" height="16" fill="#c7cdd6"/><rect x="820" y="120" width="620" height="672" fill="#e8d7c3"/>' + [0, 1, 2, 3].map(function (r) { return [0, 1, 2, 3].map(function (c) { return '<rect x="' + (860 + c * 145) + '" y="' + (160 + r * 130) + '" width="100" height="84" rx="4" fill="#a7d3f2" stroke="#fff" stroke-width="6"/>'; }).join(''); }).join('') + '<rect x="1080" y="660" width="100" height="132" fill="#7a4c2b"/><rect x="850" y="610" width="200" height="50" rx="6" fill="#e05252"/>' + txt(950, 644, 'ZU VERMIETEN', 22, '#fff', 800) + '<rect x="80" y="380" width="320" height="412" fill="#d7dbe0"/>' + [0, 1, 2].map(function (r) { return '<rect x="110" y="' + (410 + r * 120) + '" width="260" height="70" rx="4" fill="#a7d3f2" stroke="#fff" stroke-width="5"/>'; }).join(''); } },
    factory: { label: 'Werkhalle', svg: function () { return '<rect width="1600" height="900" fill="#dfe3e6"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (90 + i * 300) + '" y="60" width="200" height="140" rx="6" fill="#cfe8fb" stroke="#fff" stroke-width="8"/>'; }).join('') + floor('#a9b0b8') + '<rect y="846" width="1600" height="8" fill="#f2c94c"/><rect x="80" y="640" width="980" height="40" rx="20" fill="#4a5568"/><g class="belt">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<g transform="translate(' + (150 + i * 160) + ',640) scale(.55)">' + PROPS.chair() + '</g>'; }).join('') + '</g>' + [140, 520, 900].map(function (x) { return '<rect x="' + x + '" y="680" width="20" height="112" fill="#4a5568"/>'; }).join('') + '<g transform="translate(1320,792)">' + PROPS.machine({ label: 'CNC' }) + '</g><rect x="1180" y="0" width="12" height="300" fill="#8a94a6"/><path d="M1186,300 q-20,30 0,50 q20,10 20,-10" stroke="#8a94a6" stroke-width="8" fill="none"/>'; } },
    boardroom: { label: 'Sitzungssaal', svg: function () { return '<rect width="1600" height="900" fill="#f1ede6"/>' + floor('#b9a58c') + '<g transform="translate(800,330)">' + PROPS.screen({ label: 'Jahresabschluss' }) + '</g>' + sign(40, 40, 360, 'SONNENRAD AG', '#f08a24') + '<path d="M300,640 L1300,640 L1420,760 L180,760Z" fill="#7a5a43"/><path d="M180,760 L1420,760 L1420,780 L180,780Z" fill="#5c4130"/><circle cx="1500" cy="560" r="70" fill="#2e9d5b"/><rect x="1470" y="620" width="60" height="172" rx="10" fill="#c99561"/>'; } },
    street: { label: 'Straße', svg: function () { return '<rect width="1600" height="900" fill="#d7ecfb"/>' + [[0, 300, '#e8d7c3'], [260, 220, '#d7dbe0'], [520, 340, '#f1e3c8'], [860, 260, '#e5d2e8'], [1160, 320, '#d9e7d4'], [1400, 240, '#e8d7c3']].map(function (b) { return '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + (b[0] === 520 ? 340 : 260) + '" height="' + (FLOOR - b[1]) + '" fill="' + b[2] + '"/>'; }).join('') + '<rect y="' + FLOOR + '" width="1600" height="108" fill="#8a94a6"/><g fill="#fff">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="' + (40 + i * 200) + '" y="842" width="100" height="10" rx="4"/>'; }).join('') + '</g>'; } }
  };
  A.PLACES = Object.keys(PLACES);
  A.placeLabel = function (p) { return PLACES[p] ? PLACES[p].label : p; };

  /* ================= KONTENNAMEN (kurz, für Tafel und T-Konten) ================= */
  const SHORT = { '0760': 'Verpackungsmaschinen', '0840': 'Fuhrpark', '0860': 'Büromaschinen/EDV', '0500': 'Grundstücke', '1500': 'Wertpapiere des AV', '2000': 'Rohstoffe', '2020': 'Hilfsstoffe', '2030': 'Betriebsstoffe', '2400': 'Forderungen a. LL', '2470': 'Zweifelhafte Forderungen', '2600': 'Vorsteuer', '2690': 'Sonstige Forderungen', '2800': 'Bank', '2880': 'Kasse', '2900': 'Aktive Rechnungsabgrenzung', '3001': 'Privat', '3700': 'Pensionsrückstellungen', '3800': 'Steuerrückstellungen', '3900': 'Sonstige Rückstellungen', '4250': 'Langfr. Bankverbindlichkeiten', '4400': 'Verbindlichkeiten a. LL', '4800': 'Umsatzsteuer', '4890': 'Sonstige Verbindlichkeiten', '4900': 'Passive Rechnungsabgrenzung', '5000': 'Umsatzerlöse', '5401': 'Mieterträge', '5430': 'Sonst. betr. Erträge', '5455': 'Erträge aus abgeschr. Ford.', '5490': 'Periodenfremde Erträge', '5710': 'Zinserträge', '6000': 'Aufw. Rohstoffe', '6010': 'Aufw. Fremdbauteile', '6020': 'Aufw. Hilfsstoffe', '6030': 'Aufw. Betriebsstoffe', '6150': 'Vertriebsprovisionen', '6160': 'Fremdinstandhaltung', '6520': 'Abschreibungen auf Sachanlagen', '6550': 'Außerplanm. Abschreibungen', '6700': 'Mieten', '6770': 'Rechts- und Beratungskosten', '6900': 'Versicherungsbeiträge', '6940': 'Sonstige Aufwendungen', '6951': 'Abschr. auf Forderungen', '6990': 'Periodenfremde Aufwendungen', '7020': 'Grundsteuer', '7400': 'Abschr. auf Finanzanlagen', '7510': 'Zinsaufwendungen', '7700': 'Gewerbesteuer', '8010': 'Schlussbilanzkonto', '8020': 'GuV-Konto' };
  A.accName = function (nr) {
    if (SHORT[nr]) return SHORT[nr];
    if (/^240\d\d$/.test(nr)) return 'Debitor';
    if (/^440\d\d$/.test(nr)) return 'Kreditor';
    const a = RW.Accounts && RW.Accounts.get(nr); return a ? a.name : '';
  };
  function money(s) {
    const t = String(s).trim();
    if (/€/.test(t) || /[a-z]/i.test(t)) return t;
    const n = RW.U.parseNum(t); return isNaN(n) ? t : RW.U.eur(n);
  }
  A.money = money;

  /* ================= BÜHNE ================= */
  const SLOTS_BOARD = { T: [370, 84], L: [370, 100], R: [965, 100], C: [610, 110], BL: [370, 380], BR: [965, 380], B: [610, 400] };
  const SLOTS = { T: [400, 36], TL: [50, 40], TR: [1010, 40], L: [60, 130], R: [1010, 140], C: [470, 150], BL: [60, 420], BR: [1010, 420], B: [470, 430] };

  A.NARROW = 700; // schmaler als 700 px: Tafel-Elemente unter der Bühne (lesbar auf dem Handy)
  A.Stage = function (host) {
    const self = this;
    this.host = host;
    host.innerHTML = '<div class="ast-wrap"><div class="ast"><div class="ast-in"><svg class="ast-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs><marker id="ast-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10z" fill="context-stroke"/></marker></defs>' +
      '<g class="ast-bg"></g><g class="ast-world"></g><g class="ast-fx"></g><text class="ast-bt" x="945" y="370" text-anchor="middle"></text></svg><div class="ast-ov ov-wide"></div>' +
      '<div class="ast-pip" hidden><div class="pip-c">' + A.presenter() + '</div><span>Herr Hansen</span></div></div></div><div class="ast-ov ov-narrow"></div></div>';
    this.wrap = host.firstChild; this.el = this.wrap.firstChild; this.inner = this.el.firstChild;
    this.svg = this.inner.querySelector('svg');
    this.bg = this.svg.querySelector('.ast-bg'); this.world = this.svg.querySelector('.ast-world'); this.fx = this.svg.querySelector('.ast-fx'); this.bt = this.svg.querySelector('.ast-bt');
    this.ovWide = this.inner.querySelector('.ov-wide'); this.ovNarrow = this.wrap.querySelector('.ov-narrow'); this.ov = this.ovWide;
    this.pip = this.inner.querySelector('.ast-pip');
    this.items = {}; this.place = null; this.n = 0; this.anims = []; this.narrow = false;
    this.fit = function () {
      const w = self.el.clientWidth || 800;
      self.inner.style.transform = 'scale(' + (w / W) + ')';
      const nar = w < A.NARROW;
      if (nar !== self.narrow) {
        self.narrow = nar; self.el.classList.toggle('narrow', nar); self.wrap.classList.toggle('narrow', nar);
        const from = nar ? self.ovWide : self.ovNarrow, to = nar ? self.ovNarrow : self.ovWide;
        Array.prototype.slice.call(from.children).forEach(function (c) { if (!c.classList.contains('bubble') && !c.classList.contains('free')) to.appendChild(c); });
        self.ov = to;
      }
    };
    if (typeof ResizeObserver !== 'undefined') { this.ro = new ResizeObserver(this.fit); this.ro.observe(this.el); } else window.addEventListener('resize', this.fit);
    this.fit();
  };
  const S = A.Stage.prototype;
  S.destroy = function () { if (this.ro) this.ro.disconnect(); else window.removeEventListener('resize', this.fit); this.anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* */ } }); };
  S.isBoard = function () { return !!(this.place && PLACES[this.place] && PLACES[this.place].board); };
  S.reset = function () { this.bg.innerHTML = ''; this.world.innerHTML = ''; this.fx.innerHTML = ''; this.ovWide.innerHTML = ''; this.ovNarrow.innerHTML = ''; this.items = {}; this.place = null; this.pip.hidden = true; this.bt.textContent = ''; };
  /** Stichwort groß auf der Tafel (nur auf schmalen Bildschirmen sichtbar, wo das Tafelbild unter der Bühne steht) */
  S.boardText = function (t) { this.bt.textContent = this.isBoard() ? t : ''; };
  S.setPaused = function (p) { this.el.classList.toggle('paused', !!p); this.anims.forEach(function (a) { try { if (p) a.pause(); else if (a.playState === 'paused') a.play(); } catch (e) { /* */ } }); };
  S.setTalking = function (t) { this.el.classList.toggle('talking', !!t); if (!t) this.setMouth(null); };
  /** Lip-Sync: Mundöffnung 0–1 aus der Lautstärke der Aufnahme (null = Mund ruht) */
  S.setMouth = function (v) {
    if (v === null || v === undefined) { if (this.el.classList.contains('lipsync')) { this.el.classList.remove('lipsync'); this._mo = 0; } return; }
    if (!this.el.classList.contains('lipsync')) this.el.classList.add('lipsync');
    const m = this._mo = (this._mo || 0) * 0.3 + v * 0.7;
    const tr = 'scale(' + (0.78 + m * 0.32).toFixed(3) + ',' + (0.1 + m * 1.2).toFixed(3) + ')';
    const els = this.el.querySelectorAll('.is-teacher .m-t');
    for (let i = 0; i < els.length; i++) els[i].style.transform = tr;
  };
  /** Geste des Lehrers (Figur auf der Bühne und im Präsentator-Fenster) */
  S.gesture = function (name) {
    const self = this;
    Object.keys(this.items).forEach(function (k) { const it = self.items[k]; if (it.kind === 'actor' && it.type === 'teacher') actorPose(it.g, name); });
    const pg = this.pip.querySelector('.actor'); if (pg) actorPose(pg, name);
    this.lastGesture = name;
  };
  S.instant = function (on) {
    this.el.classList.toggle('instant', !!on); this.wrap.classList.toggle('instant', !!on);
    if (!on) { Array.prototype.slice.call(this.wrap.querySelectorAll('.pop')).forEach(function (e) { e.classList.remove('pop'); }); void this.el.offsetWidth; }
  };
  S.id = function (id) { return id || ('i' + (++this.n)); };
  function pos(st, o, defW) {
    if (o.at && /^\d+,\d+$/.test(o.at)) { const p = o.at.split(','); return [+p[0], +p[1]]; }
    const slots = st.isBoard() ? SLOTS_BOARD : SLOTS;
    const p = slots[o.at || (st.isBoard() ? 'L' : 'TR')] || slots.L;
    return [o.x !== undefined ? o.x : p[0], o.y !== undefined ? o.y : p[1]];
  }
  /** Mittelpunkt eines Elements in Bühnenkoordinaten (für Pfeile und Geldflüsse) */
  S.center = function (id, part) {
    const it = this.items[id];
    if (it && it.kind === 'panel' && this.narrow) return [800, 120];
    if (!it) { if (/^\d+,\d+$/.test(id)) { const p = id.split(','); return [+p[0], +p[1]]; } return [800, 450]; }
    if (it.kind === 'actor') return [it.x, FLOOR - (part === 'hand' ? 150 : 200) * it.s];
    if (it.kind === 'prop') return [it.x, it.y - 60 * it.s];
    const r = it.el.getBoundingClientRect(), base = this.inner.getBoundingClientRect(), k = (this.el.clientWidth || W) / W;
    return [(r.left - base.left) / k + r.width / k / 2, (r.top - base.top) / k + r.height / k / 2];
  };
  function svgEl(tag, attrs, html) { const e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html) e.innerHTML = html; return e; }
  function panel(st, id, cls, o, html, defW) {
    const p = pos(st, o, defW);
    const el = document.createElement('div');
    const paper = /^(ainv|bubble|anote)/.test(cls);
    el.className = 'ap ' + cls + (st.isBoard() && !paper ? ' chalk' : '') + ' pop';
    el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px';
    if (o.w || defW) el.style.width = (o.w || defW) + 'px';
    el.innerHTML = html;
    if (st.items[id] && st.items[id].el && st.items[id].el.parentNode) st.items[id].el.parentNode.removeChild(st.items[id].el);
    (/^bubble/.test(cls) ? st.ovWide : st.ov).appendChild(el);
    st.items[id] = { kind: 'panel', el: el, cls: cls };
    return el;
  }
  function actorPose(g, name) {
    const p = POSE[name] || POSE.idle;
    const set = function (sel, deg) { const e = g.querySelector(sel); if (e) e.style.transform = 'rotate(' + deg + 'deg)'; };
    set('.sh.l', p[0]); set('.el.l', p[1]); set('.sh.r', p[2]); set('.el.r', p[3]);
    g.classList.toggle('waving', name === 'wave');
  }

  /* ================= CUES ================= */
  S.run = function (cue, ctx) {
    const f = this['c_' + cue.a];
    if (!f) { if (typeof console !== 'undefined') console.warn('K5-Anim: unbekannter Cue', cue.a); return; }
    try { f.call(this, cue.args, cue.o, ctx || {}); } catch (e) { if (typeof console !== 'undefined') console.warn('K5-Anim', cue.a, e); }
  };
  S.c_place = function (a) {
    const name = a[0];
    this.reset();
    this.place = name;
    const P = PLACES[name] || PLACES.board;
    this.bg.innerHTML = P.svg();
    this.el.setAttribute('data-place', name);
    this.el.classList.remove('fade'); void this.el.offsetWidth; this.el.classList.add('fade');
    this.pip.hidden = !!P.board;
    if (P.board) this.c_actor(['teacher', 'teacher'], { x: 190, face: 'r', from: 'none' });
  };
  S.c_actor = function (a, o) {
    const id = a[0], type = a[1] || a[0];
    const x = o.x !== undefined ? o.x : 800, s = o.s || 1;
    const outer = svgEl('g', { 'class': 'actor-wrap' });
    const g = svgEl('g', { 'class': 'actor talkable' + (type === 'teacher' ? ' is-teacher' : '') });
    const flip = svgEl('g', { 'class': 'flip' });
    flip.innerHTML = A.figure(type);
    g.appendChild(flip);
    if (o.label !== '' && (o.label || CAST[type])) {
      const c = CAST[type] || {}; const lab = o.label || (c.name + (c.role ? ' · ' + c.role : ''));
      const w = Math.max(90, lab.length * 11 + 28);
      g.appendChild(svgEl('g', { 'class': 'nametag' }, '<rect x="' + (-w / 2) + '" y="14" width="' + w + '" height="34" rx="17" fill="#ffffffe6" stroke="#d9dee6" stroke-width="2"/>' + txt(0, 38, lab, 19, '#22313f', 700)));
    }
    outer.appendChild(g);
    this.world.appendChild(outer);
    const it = { kind: 'actor', el: outer, g: g, flip: flip, x: x, s: s, type: type };
    this.items[id] = it;
    const startX = o.from === 'none' || this.el.classList.contains('instant') ? x : (o.from === 'l' || (o.from !== 'r' && x < 800) ? -160 : W + 160);
    outer.style.transform = 'translate(' + startX + 'px,' + FLOOR + 'px) scale(' + s + ')';
    this.c_face([id, o.face || (startX < x ? 'r' : startX > x ? 'l' : 'r')], {});
    actorPose(g, o.pose || 'idle');
    if (o.mood) g.classList.add('mood-' + o.mood);
    if (startX !== x) { const self = this; g.classList.add('walking'); void outer.getBoundingClientRect(); outer.style.transform = 'translate(' + x + 'px,' + FLOOR + 'px) scale(' + s + ')'; setTimeout(function () { g.classList.remove('walking'); if (!o.face) self.c_face([id, x < 800 ? 'r' : 'l'], {}); }, 1250); }
  };
  S.c_face = function (a) { const it = this.items[a[0]]; if (it && it.flip) it.flip.style.transform = a[1] === 'l' ? 'scaleX(-1)' : ''; };
  S.c_pose = function (a) { const it = this.items[a[0]]; if (it && it.g) actorPose(it.g, a[1]); };
  S.c_mood = function (a) { const it = this.items[a[0]]; if (!it || !it.g) return; it.g.className.baseVal = it.g.className.baseVal.replace(/\s?mood-\w+/g, '') + (a[1] && a[1] !== 'neutral' ? ' mood-' + a[1] : ''); };
  S.c_walk = function (a, o) {
    const it = this.items[a[0]]; if (!it) return;
    const x = o.x !== undefined ? o.x : +a[1];
    if (it.kind === 'actor') { this.c_face([a[0], x > it.x ? 'r' : 'l'], {}); it.g.classList.add('walking'); const g = it.g; setTimeout(function () { g.classList.remove('walking'); }, 1250); it.x = x; it.el.style.transform = 'translate(' + x + 'px,' + FLOOR + 'px) scale(' + it.s + ')'; }
    else { it.x = x; if (o.y !== undefined) it.y = o.y; it.el.style.transform = 'translate(' + it.x + 'px,' + it.y + 'px) scale(' + it.s + ')'; }
  };
  S.c_move = S.c_walk;
  S.c_exit = function (a) {
    const it = this.items[a[0]]; if (!it) return;
    const el = it.el; delete this.items[a[0]];
    if (it.kind === 'actor') { const to = it.x < 800 ? -200 : W + 200; this.c_face([a[0], to < it.x ? 'l' : 'r'], {}); it.g.classList.add('walking'); el.style.transform = 'translate(' + to + 'px,' + FLOOR + 'px) scale(' + it.s + ')'; }
    else el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  };
  S.c_prop = function (a, o) {
    const id = a[0], type = a[1];
    const f = PROPS[type]; if (!f) return;
    const x = o.x !== undefined ? o.x : 800, y = o.y !== undefined ? o.y : FLOOR, s = o.s || 1;
    const outer = svgEl('g', { 'class': 'prop-wrap' });
    const g = svgEl('g', { 'class': 'prop pop' }, f(o));
    outer.appendChild(g);
    outer.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
    if (this.items[id] && this.items[id].el.parentNode) this.items[id].el.parentNode.removeChild(this.items[id].el);
    this.world.appendChild(outer);
    this.items[id] = { kind: 'prop', el: outer, g: g, x: x, y: y, s: s, type: type };
  };
  /** Requisit in die Hand einer Figur geben (wandert mit) */
  S.c_give = function (a) {
    const it = this.items[a[0]], to = this.items[a[1]]; if (!it || !to || to.kind !== 'actor') return;
    const hand = to.g.querySelector('.el.r .hold');
    const self = this;
    const target = [to.x + 40 * to.s, FLOOR - 150 * to.s];
    it.el.style.transform = 'translate(' + target[0] + 'px,' + target[1] + 'px) scale(' + (it.s * 0.55) + ')';
    setTimeout(function () { if (!self.items[a[0]]) return; it.el.style.transition = 'none'; it.el.style.transform = 'scale(.55)'; it.g.classList.remove('pop'); hand.appendChild(it.el); void it.el.getBoundingClientRect(); it.el.style.transition = ''; it.kind = 'held'; }, this.el.classList.contains('instant') ? 0 : 900);
    this.c_pose([a[1], 'give'], {});
  };
  S.c_say = function (a, o) { this.bubble(a[0], a[1], 'say', o); };
  S.c_think = function (a, o) { this.bubble(a[0], a[1], 'think', o); };
  S.bubble = function (who, text, kind, o) {
    const it = this.items[who]; if (!it) return;
    const id = 'bub-' + who;
    const x = it.x, y = FLOOR - 340 * it.s;
    const el = panel(this, id, 'bubble ' + kind + (x > 1100 ? ' left' : ''), { at: Math.round(x > 1100 ? x - 330 : x - 40) + ',' + Math.max(10, Math.round(y - 110)) }, esc(text), o.w || 320);
    el.classList.add('fresh');
    if (it.g) { it.g.classList.add('speaking'); const g = it.g; clearTimeout(it.spk); it.spk = setTimeout(function () { g.classList.remove('speaking'); }, 1800); }
  };
  S.clearBubbles = function () { const self = this; Object.keys(this.items).forEach(function (k) { if (k.indexOf('bub-') === 0 && !self.items[k].el.classList.contains('keep')) { const el = self.items[k].el; el.classList.add('out'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400); delete self.items[k]; } }); };
  S.c_hide = function (a) { const it = this.items[a[0]]; if (!it) return; const el = it.el; delete this.items[a[0]]; el.classList.add('out'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 500); };
  S.c_clear = function (a) {
    const what = a[0] || 'ov', self = this;
    Object.keys(this.items).forEach(function (k) { const it = self.items[k]; if ((what === 'ov' && it.kind === 'panel') || (what === 'world' && it.kind !== 'panel') || what === 'all') { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); delete self.items[k]; } });
    if (what !== 'world') this.fx.innerHTML = '';
  };
  /** Geld fliegt von A nach B */
  S.c_money = function (a, o) {
    const from = this.center(a[0], 'hand'), to = this.center(a[1], 'hand'), label = a[2] ? money(a[2]) : '';
    const self = this, n = o.n || 5, instant = this.el.classList.contains('instant');
    if (instant) return;
    for (let i = 0; i < n; i++) {
      const g = svgEl('g', { 'class': 'bill' }, '<rect x="-30" y="-16" width="60" height="32" rx="5" fill="#4caf7a" stroke="#2e7d55" stroke-width="2.5"/>' + txt(0, 8, '€', 20, '#e9f7ef'));
      this.fx.appendChild(g);
      const mx = (from[0] + to[0]) / 2, my = Math.min(from[1], to[1]) - 160 - i * 6;
      const kf = [];
      for (let t = 0; t <= 1.0001; t += 0.1) { const x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * mx + t * t * to[0], y = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * my + t * t * to[1]; kf.push({ transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (t * 30 - 15 + i * 6) + 'deg)', opacity: t > 0.92 ? 0 : 1 }); }
      if (g.animate) { const an = g.animate(kf, { duration: 1300, delay: i * 140, easing: 'ease-in-out', fill: 'both' }); this.anims.push(an); an.onfinish = function () { if (g.parentNode) g.parentNode.removeChild(g); self.anims = self.anims.filter(function (x) { return x !== an; }); }; }
      else g.parentNode.removeChild(g);
    }
    if (label) {
      const lx = (from[0] + to[0]) / 2, ly = Math.min(from[1], to[1]) - 190;
      const l = svgEl('g', { transform: 'translate(' + lx + ',' + ly + ')' }, '<g class="mlabel pop"><rect x="-' + (label.length * 8 + 22) + '" y="-30" width="' + (label.length * 16 + 44) + '" height="48" rx="24" fill="#2e9d5b"/>' + txt(0, 4, label, 26, '#fff', 800) + '</g>');
      this.fx.appendChild(l);
      setTimeout(function () { l.classList.add('out'); setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, 600); }, 2600);
    }
  };
  S.c_arrow = function (a, o) {
    if (this.narrow && [a[0], a[1]].some(function (k) { return this.items[k] && this.items[k].kind === 'panel'; }, this)) return;
    const p = this.center(a[0]), q = this.center(a[1]), id = o.id || ('ar-' + a[0] + '-' + a[1]);
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 - (o.bend !== undefined ? o.bend : 80);
    const col = o.color === 'red' ? '#e05252' : o.color === 'green' ? '#2e9d5b' : this.isBoard() ? '#f2c94c' : '#3d7bd9';
    const g = svgEl('g', { 'class': 'arrow' }, '<path d="M' + p[0] + ',' + p[1] + ' Q' + mx + ',' + my + ' ' + q[0] + ',' + q[1] + '" stroke="' + col + '" stroke-width="7" fill="none" stroke-linecap="round" marker-end="url(#ast-ar)" pathLength="100" class="draw"/>' + (a[2] ? '<g transform="translate(' + mx + ',' + (my + 18) + ')"><rect x="-' + (a[2].length * 7.5 + 14) + '" y="-24" width="' + (a[2].length * 15 + 28) + '" height="38" rx="19" fill="' + col + '"/>' + txt(0, 3, a[2], 22, '#fff', 800) + '</g>' : ''));
    this.fx.appendChild(g);
    this.items[id] = { kind: 'fx', el: g };
  };
  S.c_hl = function (a) {
    const it = this.items[a[0]]; if (!it) return;
    const el = it.kind === 'panel' ? it.el : it.g;
    el.classList.remove('hl'); void (el.getBoundingClientRect && el.getBoundingClientRect()); el.classList.add('hl');
    setTimeout(function () { el.classList.remove('hl'); }, 2600);
  };
  S.c_ok = function (a) { this.markIt(a[0], 'ok'); };
  S.c_no = function (a) { this.markIt(a[0], 'no'); };
  S.markIt = function (id, kind) {
    const it = this.items[id]; if (!it || it.kind !== 'panel') return;
    const m = document.createElement('div'); m.className = 'amark ' + kind; m.textContent = kind === 'ok' ? '✓' : '✗';
    it.el.appendChild(m); it.el.classList.add(kind === 'ok' ? 'is-ok' : 'is-no');
  };

  /* ---------- Tafel- und Info-Elemente ---------- */
  S.c_title = function (a, o) { panel(this, o.id || 'title', 'atitle', { at: this.isBoard() ? '400,190' : '300,220' }, '<div class="at-nr">' + esc(a[0] || '') + '</div><div class="at-t">' + esc(a[1] || '') + '</div>' + (a[2] ? '<div class="at-s">' + esc(a[2]) + '</div>' : ''), this.isBoard() ? 1080 : 1000); };
  S.c_term = function (a, o) {
    const id = o.id || 'terms';
    let it = this.items[id];
    if (!it) { panel(this, id, 'aterms', o, '<div class="ap-h">' + esc(o.title || 'Fachbegriffe') + '</div><div class="at-list"></div>', o.w || 560); it = this.items[id]; }
    const row = document.createElement('div'); row.className = 'at-row pop'; row.innerHTML = '<b>' + esc(a[0]) + '</b><span>' + esc(a[1] || '') + '</span>';
    it.el.querySelector('.at-list').appendChild(row);
  };
  S.c_tk = function (a, o) {
    const id = a[0], nr = a[1], name = o.name || a[2] || A.accName(nr);
    panel(this, id, 'atk', o, '<div class="atk-h"><b>' + esc(nr) + '</b> ' + esc(name) + '</div><div class="atk-b"><div class="atk-c atk-s"><span class="atk-l">S</span></div><div class="atk-c atk-hb"><span class="atk-l">H</span></div></div>', o.w || 400);
  };
  S.c_post = function (a, o) {
    const it = this.items[a[0]]; if (!it) return;
    const side = a[1] === 'H' ? '.atk-hb' : '.atk-s';
    const row = document.createElement('div'); row.className = 'atk-e pop' + (o.mark ? ' ' + o.mark : '');
    row.innerHTML = '<span>' + esc(a[2] || '') + '</span><b>' + esc(money(a[3] || '')) + '</b>';
    it.el.querySelector(side).appendChild(row);
    if (o.from && this.items[o.from]) this.c_arrow([o.from, a[0]], { bend: 40, id: 'ar-' + o.from + a[0] + side });
  };
  /** Buchungssatz:  book id 2900=900 an 6900=900   (mehrere Konten möglich, Name mit 2900:Name) */
  S.c_book = function (a, o) {
    const id = o.id || 'book';
    const rows = []; let haben = false;
    a.forEach(function (t) {
      if (t === 'an') { haben = true; return; }
      const m = String(t).split('='), accP = m[0].split(':'), nr = accP[0], nm = accP[1] ? accP[1].replace(/_/g, ' ') : A.accName(nr);
      rows.push({ h: haben, nr: nr, nm: nm, am: m[1] !== undefined ? money(m[1]) : '' });
    });
    const html = (o.title ? '<div class="ap-h">' + esc(o.title) + '</div>' : '') + '<table class="bk-t">' + rows.map(function (r, i) {
      const firstH = r.h && (i === 0 || !rows[i - 1].h);
      return '<tr class="' + (r.h ? 'bk-h' : 'bk-s') + '"><td class="bk-an">' + (firstH ? 'an' : '') + '</td><td class="bk-nr">' + esc(r.nr) + '</td><td class="bk-nm">' + esc(r.nm) + '</td><td class="bk-am">' + esc(r.am) + '</td></tr>';
    }).join('') + '</table>';
    panel(this, id, 'abook', o, html, o.w || 700);
  };
  S.c_calc = function (a, o) {
    const id = o.id || 'calc';
    panel(this, id, 'acalc', o, (o.title ? '<div class="ap-h">' + esc(o.title) + '</div>' : '') + '<div class="ac-lines"></div>', o.w || 640);
    const self = this; a.forEach(function (l) { self.calcLine(id, l); });
  };
  S.calcLine = function (id, l) {
    const it = this.items[id]; if (!it) return;
    const strong = l[0] === '!';
    const d = document.createElement('div'); d.className = 'ac-l pop' + (strong ? ' strong' : '');
    d.textContent = strong ? l.slice(1) : l;
    it.el.querySelector('.ac-lines').appendChild(d);
  };
  S['c_calc+'] = function (a, o) { const id = o.id || 'calc'; if (!this.items[id]) this.c_calc([], o); const self = this; a.forEach(function (l) { self.calcLine(id, l); }); };
  S.c_list = function (a, o) {
    const id = o.id || 'list';
    panel(this, id, 'alist', o, (o.title || a[0] ? '<div class="ap-h">' + esc(o.title || a[0]) + '</div>' : '') + '<ul></ul>', o.w || 760);
    const self = this; a.slice(o.title ? 0 : 1).forEach(function (l) { self.listItem(id, l, o); });
  };
  S.listItem = function (id, l, o) { const it = this.items[id]; if (!it) return; const li = document.createElement('li'); li.className = 'pop' + (o && o.style ? ' ' + o.style : ''); li.textContent = l; it.el.querySelector('ul').appendChild(li); };
  S['c_list+'] = function (a, o) { const id = o.id || 'list'; if (!this.items[id]) this.c_list([''], o); const self = this; a.forEach(function (l) { self.listItem(id, l, o); }); };
  S.c_table = function (a, o) {
    const id = o.id || 'table';
    const head = String(a[0] || '').split('|');
    panel(this, id, 'atable', o, (o.title ? '<div class="ap-h">' + esc(o.title) + '</div>' : '') + '<table><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table>', o.w || 760);
    const self = this; a.slice(1).forEach(function (r) { self.tableRow(id, r); });
  };
  S.tableRow = function (id, r) { const it = this.items[id]; if (!it) return; const strong = r[0] === '!'; const tr = document.createElement('tr'); tr.className = 'pop' + (strong ? ' strong' : ''); tr.innerHTML = (strong ? r.slice(1) : r).split('|').map(function (c) { return '<td>' + esc(c) + '</td>'; }).join(''); it.el.querySelector('tbody').appendChild(tr); };
  S['c_row+'] = function (a, o) { const id = o.id || 'table'; const self = this; a.forEach(function (r) { self.tableRow(id, r); }); };
  S.c_hlrow = function (a) { const it = this.items[a[0]]; if (!it) return; const rows = it.el.querySelectorAll('tbody tr, li, .ac-l, .at-row, .af-n, tr'); const r = rows[+a[1] - 1]; if (r) { r.classList.add('rowhl'); } };
  /** Zeitstrahl über den Jahreswechsel: cal id <Startmonat> <Anzahl> old="…" new="…" pay=<Monatsindex> */
  S.c_cal = function (a, o) {
    const id = a[0], start = +a[1] || 10, n = +a[2] || 12;
    const M = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    let cells = '', oldN = 0;
    for (let i = 0; i < n; i++) { const m = (start - 1 + i) % 12; const isOld = start - 1 + i < 12; if (isOld) oldN++; cells += '<div class="cal-m ' + (isOld ? 'old' : 'new') + (o.pay !== undefined && +o.pay === i + 1 ? ' pay' : '') + '" style="--d:' + (i * 0.06) + 's">' + M[m] + '</div>'; }
    const html = (o.title ? '<div class="ap-h">' + esc(o.title) + '</div>' : '') + '<div class="cal-row" style="--n:' + n + '">' + cells + (oldN > 0 && oldN < n ? '<div class="cal-cut" style="left:calc(' + (oldN / n * 100) + '% - 2px)"><span>31.12.</span></div>' : '') + '</div>' +
      '<div class="cal-lab"><div class="old" style="flex:' + oldN + '">' + esc(o.old || 'altes Jahr') + '</div>' + (n - oldN > 0 ? '<div class="new" style="flex:' + (n - oldN) + '">' + esc(o['new'] || 'neues Jahr') + '</div>' : '') + '</div>';
    panel(this, id, 'acal', o, html, o.w || 900);
  };
  /** Rechnung: inv id "Absender" "Titel" "Position|Betrag" … total="…" */
  S.c_inv = function (a, o) {
    const id = a[0];
    const rows = a.slice(3).map(function (r) { const p = r.split('|'); return '<tr><td>' + esc(p[0]) + '</td><td class="n">' + esc(p[1] ? money(p[1]) : '') + '</td></tr>'; }).join('');
    panel(this, id, 'ainv', o, '<div class="inv-top"><b>' + esc(a[1] || '') + '</b><span>' + esc(o.date || '') + '</span></div><div class="inv-t">' + esc(a[2] || 'Rechnung') + '</div><table>' + rows + (o.total ? '<tr class="tot"><td>' + esc(o.totl || 'Rechnungsbetrag') + '</td><td class="n">' + esc(money(o.total)) + '</td></tr>' : '') + '</table>', o.w || 470);
  };
  S.c_stamp = function (a, o) {
    const target = o.on && this.items[o.on];
    const el = document.createElement('div'); el.className = 'astamp ' + (o.color || 'red'); el.textContent = a[0];
    if (target && target.kind === 'panel') target.el.appendChild(el);
    else { el.style.left = (o.x || 1100) + 'px'; el.style.top = (o.y || 200) + 'px'; el.classList.add('free'); this.ov.appendChild(el); this.items[o.id || ('st' + (++this.n))] = { kind: 'panel', el: el }; }
  };
  S.c_note = function (a, o) { panel(this, o.id || ('note' + (++this.n)), 'anote ' + (o.color || 'yellow'), o, esc(a[0]), o.w || 380); };
  /** Ablauf: flow id "A" "B" "C" (Pfeile dazwischen), flow+ id "D" */
  S.c_flow = function (a, o) {
    const id = a[0];
    panel(this, id, 'aflow' + (o.dir === 'v' ? ' v' : ''), o, (o.title ? '<div class="ap-h">' + esc(o.title) + '</div>' : '') + '<div class="af-row"></div>', o.w || 1100);
    const self = this; a.slice(1).forEach(function (n) { self.flowNode(id, n); });
  };
  S.flowNode = function (id, n) {
    const it = this.items[id]; if (!it) return;
    const row = it.el.querySelector('.af-row');
    if (row.children.length) { const ar = document.createElement('div'); ar.className = 'af-a pop'; ar.textContent = it.el.classList.contains('v') ? '↓' : '→'; row.appendChild(ar); }
    const p = n.split('|'); const d = document.createElement('div'); d.className = 'af-n pop'; d.innerHTML = '<b>' + esc(p[0]) + '</b>' + (p[1] ? '<span>' + esc(p[1]) + '</span>' : ''); row.appendChild(d);
  };
  S['c_flow+'] = function (a) { const self = this; a.slice(1).forEach(function (n) { self.flowNode(a[0], n); }); };
  /** Bilanz (T-Form): bil id "Aktiva-Zeile" … / "Passiva-Zeile" … (Trenner "/") */
  S.c_bil = function (a, o) {
    const id = a[0]; const L = [], R = []; let right = false;
    a.slice(1).forEach(function (x) { if (x === '/') { right = true; return; } (right ? R : L).push(x); });
    const col = function (arr) { return arr.map(function (x) { const sub = x[0] === '-'; const p = (sub ? x.slice(1) : x).split('|'); return '<div class="bi-r pop' + (sub ? ' sub' : '') + '"><span>' + esc(p[0]) + '</span>' + (p[1] ? '<b>' + esc(money(p[1])) + '</b>' : '') + '</div>'; }).join(''); };
    panel(this, id, 'abil', o, '<div class="atk-h">' + esc(o.title || 'Bilanz') + '</div><div class="bi-b"><div class="bi-c"><div class="bi-l">Aktiva</div>' + col(L) + '</div><div class="bi-c"><div class="bi-l">Passiva</div>' + col(R) + '</div></div>', o.w || 980);
  };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
