/* ===================== Inhalte ===================== */
const SKILLS = {
  geschw: { n: 'Geschwindigkeit verstehen', t: 'A', l: 1 },
  umrechnen: { n: 'km/h ↔ m/s umrechnen', t: 'A', l: 1 },
  beschl: { n: 'Beschleunigung verstehen', t: 'A', l: 2 },
  delta: { n: 'Δv und Δt berechnen', t: 'A', l: 3 },
  formel: { n: 'Mit $a = Δv / Δt$ rechnen', t: 'A', l: 4 },
  einheit: { n: 'Einheiten (m/s, m/s², N/kg)', t: 'A', l: 4 },
  umstellen: { n: 'Formel umstellen', t: 'A', l: 4 },
  ortsfaktor: { n: 'Ortsfaktor g & Gravitation', t: 'B', l: 5 },
  gewicht: { n: 'Gewichtskraft $F_G = m · g$', t: 'B', l: 5 },
  messung: { n: 'Messversuch (Roboter-Aufgabe)', t: 'C', l: 6 },
  messreihe: { n: 'Messreihen auswerten', t: 'D', l: 7 },
};
const TOPICS = { A: 'A · Beschleunigung', B: 'B · Ortsfaktor & Gravitation', C: 'C · Messversuch', D: 'D · Messreihen' };
const PLANETS = {
  mond: { n: 'Mond', g: 1.62, c: 'var(--moon)' },
  mars: { n: 'Mars', g: 3.71, c: 'var(--mars)' },
  erde: { n: 'Erde', g: 9.81, c: 'var(--earth)' },
  jupiter: { n: 'Jupiter', g: 24.79, c: 'var(--jupiter)' },
};
const ERR = {
  v1: { n: 'v₁ nicht abgezogen (v₂ statt Δv benutzt)', tip: 'Immer zuerst Δv = v₂ − v₁ rechnen – der Körper war am Anfang schon unterwegs.' },
  kehr: { n: 'Bruch umgedreht (Δt durch Δv)', tip: '„Änderung pro Zeit": Δv steht oben, Δt unten.' },
  mal: { n: 'Malgenommen statt geteilt', tip: '„pro" heißt „geteilt durch".' },
  ungeteilt: { n: 'Nur Δv berechnet, nicht durch Δt geteilt', tip: 'Nach Δv kommt noch: durch Δt teilen.' },
  summe: { n: 'Plus statt Minus bei Δ', tip: 'Δ ist eine Differenz: Danach minus Davor.' },
  kmh: { n: 'km/h nicht in m/s umgerechnet', tip: 'Vor dem Rechnen: km/h ÷ 3,6 = m/s.' },
  kmhfalsch: { n: 'Falsch umgerechnet (· 3,6 statt ÷ 3,6)', tip: 'Zu m/s hin wird die Zahl kleiner: ÷ 3,6.' },
  vorz: { n: 'Vorzeichen vertauscht', tip: 'Danach minus Davor. Wird etwas langsamer, ist Δv negativ.' },
  einheit: { n: 'Falsche Einheit', tip: 'v in m/s · a und g in m/s² (g auch N/kg) · F in N · t in s.' },
  ablenk: { n: 'Unnötige Angabe benutzt (Masse, Länge …)', tip: 'Für g = Δv/Δt zählen nur v₁, v₂ und Δt.' },
  formel: { n: 'Falsche Formel benutzt', tip: 'a = Δv/Δt · F_G = m · g · Δv = a · Δt · Δt = Δv/a' },
  umst: { n: 'Formel falsch umgestellt', tip: 'Formeldreieck: Gesuchtes abdecken, Rest ablesen.' },
  mittel: { n: 'Mittelwert falsch gebildet', tip: 'Alle Werte addieren, dann durch die Anzahl teilen.' },
  zuord: { n: 'Messreihe falsch zugeordnet', tip: 'Mit allen Tabellenwerten vergleichen. Liegt keiner nah dran: „passt zu keinem".' },
  rechnen: { n: 'Rechen- oder Rundungsfehler', tip: 'Zwischenschritte aufschreiben, erst am Ende runden.' },
  begriff: { n: 'Begriffe verwechselt', tip: 'v = wie schnell · a = wie schnell sich v ändert · m = Masse (kg) · F_G = Gewichtskraft (N).' },
};
const HINT = {
  geschw: 'Geschwindigkeit = Weg pro Zeit: $v = {s|t}$. Wie viele Meter kommen auf eine Sekunde?',
  umrechnen: 'km/h → m/s: durch 3,6 teilen. Die Zahl in m/s ist immer die kleinere.',
  beschl: 'Beschleunigung fragt nicht „wie schnell?", sondern „wie schnell ändert sich die Geschwindigkeit?".',
  delta: 'Δ heißt Änderung: Danach minus Davor, also $v₂ − v₁$.',
  formel: 'Erst $Δv = v₂ − v₁$, dann durch die Zeit teilen: $a = {Δv|Δt}$.',
  einheit: 'Rechne mit den Einheiten mit: ${[m/s]|[s]} = [m/s²]$. Kraft hat N, Masse kg.',
  umstellen: 'Formeldreieck: $Δv$ oben, $a$ und $Δt$ unten. Gesuchtes abdecken.',
  ortsfaktor: '$g$ ist die Fallbeschleunigung: Jede Sekunde wird ein fallender Körper um $g$ m/s schneller.',
  gewicht: 'Gewichtskraft = Masse mal Ortsfaktor: $F_G = m · g$.',
  messung: 'Nur $v₁$, $v₂$ und $Δt$ zählen: $g = {v₂ − v₁|Δt}$. Alles andere ist Ablenkung.',
  messreihe: 'Jede Messung einzeln $g = {Δv|Δt}$, dann Mittelwert, dann mit allen Tabellenwerten vergleichen.',
};
const SIMPLE = {
  geschw: 'Ein Fußgänger geht 6 m in 4 s: $v = {6 [m]|4 [s]} = 1,5 [m/s]$ – in jeder Sekunde 1,5 m.',
  umrechnen: '$36 [km/h] : 3,6 = 10 [m/s]$. Zu m/s hin wird die Zahl kleiner.',
  beschl: 'Ein Fahrrad steht (0 m/s) und ist nach 2 s 4 m/s schnell. Es wird jede Sekunde 2 m/s schneller → $a = 2 [m/s²]$.',
  delta: 'Davor 3 m/s, danach 8 m/s: $Δv = 8 − 3 = 5 [m/s]$ (Danach minus Davor).',
  formel: '$Δv = 6 [m/s]$ in $Δt = 3 [s]$: $a = {6 [m/s]|3 [s]} = 2 [m/s²]$.',
  einheit: 'Geschwindigkeit: m/s (Meter pro Sekunde). Beschleunigung: m/s² (m/s pro Sekunde).',
  umstellen: 'Jede Sekunde +2 m/s, und das 3 Sekunden lang: $Δv = 2 · 3 = 6 [m/s]$.',
  ortsfaktor: 'Mond: $g = 1,62 [m/s²]$ → ein fallender Stein wird jede Sekunde 1,62 m/s schneller. Nach 2 s: 3,24 m/s.',
  gewicht: '1 kg auf der Erde: $F_G = 1 [kg] · 9,81 [N/kg] = 9,81 [N]$. 2 kg → doppelt so viel: 19,62 N.',
  messung: '$v₁ = 1 [m/s]$, $v₂ = 3 [m/s]$, $Δt = 1 [s]$ → $Δv = 2 [m/s]$ → $g = 2 : 1 = 2 [m/s²]$.',
  messreihe: 'Werte 2, 3 und 4 → Summe 9 → Mittelwert $9 : 3 = 3$.',
};
function six(o) {
  return '<ol class="six">' +
    '<li><div><b>Gegeben:</b> ' + o.geg + '</div></li>' +
    '<li><div><b>Gesucht:</b> ' + o.ges + '</div></li>' +
    '<li><div><b>Formel:</b> ' + o.formel + '</div></li>' +
    '<li><div><b>Einsetzen:</b> ' + o.ein + '</div></li>' +
    '<li><div><b>Rechnen:</b> ' + o.re + '</div></li>' +
    '<li><div><b>Ergebnis:</b> <span class="res">' + o.erg + '</span>' + (o.satz ? '<br><span class="small">' + o.satz + '</span>' : '') + '</div></li></ol>';
}

/* ---------- Formel-Bausteine (für Formel-Aufgaben) ---------- */
const FTEST = {
  a: { tiles: ['a', '=', 'Δv', '/', 'Δt', '·', 'v', 't', 's', '−'], acc: ['a=Dv/Dt', 'a=(v2-v1)/Dt', 'a=Dv/t', 'a=(v2-v1)/t', 'a=v2-v1/Dt'], show: '$a = {Δv|Δt}$' },
  g: { tiles: ['g', '=', 'Δv', '/', 'Δt', '·', 'm', 'v₂'], acc: ['g=Dv/Dt', 'g=(v2-v1)/Dt', 'g=Dv/t', 'g=(v2-v1)/t'], show: '$g = {Δv|Δt}$' },
  gdev: { tiles: ['g', '=', '(', 'v₂', '−', 'v₁', ')', '/', 'Δt', '+', '·', 'm'], acc: ['g=(v2-v1)/Dt', 'g=(v2-v1)/t', 'g=Dv/Dt', 'g=v2-v1/Dt', 'g=(-v1+v2)/Dt'], show: '$g = {v₂ − v₁|Δt}$' },
  dv: { tiles: ['Δv', '=', 'v₂', '−', 'v₁', '+', '·', 'a'], acc: ['Dv=v2-v1', 'Dv=-v1+v2'], show: '$Δv = v₂ − v₁$' },
  fg: { tiles: ['F_G', '=', 'm', '·', 'g', '/', 'a', '+'], acc: ['F=m*g', 'F=g*m'], show: '$F_G = m · g$' },
  umst: { tiles: ['Δv', '=', 'a', '·', 'Δt', '/', 'g', '+'], acc: ['Dv=a*Dt', 'Dv=Dt*a'], show: '$Δv = a · Δt$' },
  umst2: { tiles: ['Δt', '=', 'Δv', '/', 'a', '·', 'v', '+'], acc: ['Dt=Dv/a'], show: '$Δt = {Δv|a}$' },
  v: { tiles: ['v', '=', 's', '/', 't', '·', 'a', 'm'], acc: ['v=s/t'], show: '$v = {s|t}$' },
};
const WRONGF = {
  'a=Dt/Dv': ['kehr', 'Umgedreht! Die Zeit steht unten: Änderung <b>pro</b> Zeit.'],
  'a=Dv*Dt': ['mal', 'Nicht mal: Beschleunigung ist Änderung <b>pro</b> Zeit → geteilt.'],
  'a=Dt*Dv': ['mal', 'Nicht mal: Beschleunigung ist Änderung <b>pro</b> Zeit → geteilt.'],
  'a=v/t': ['formel', 'Fast! Es heißt $Δv$ (die Änderung), nicht $v$. Nur wenn der Körper bei 0 startet, ist $Δv = v$.'],
  'a=s/t': ['formel', 'Das ist die Formel für die Geschwindigkeit $v = {s|t}$.'],
  'g=Dt/Dv': ['kehr', 'Umgedreht! Die Zeit steht unten.'],
  'g=Dv*Dt': ['mal', 'Nicht mal: geteilt durch die Zeit.'],
  'g=v2/Dt': ['v1', 'Da fehlt $v₁$: Es zählt die Änderung $v₂ − v₁$.'],
  'g=v2/t': ['v1', 'Da fehlt $v₁$: Es zählt die Änderung $v₂ − v₁$.'],
  'g=(v1-v2)/Dt': ['vorz', 'Andersherum: Danach minus Davor → $v₂ − v₁$.'],
  'g=(v2+v1)/Dt': ['summe', 'Δ ist eine Differenz: $v₂ − v₁$, nicht plus.'],
  'Dv=v1-v2': ['vorz', 'Andersherum: Danach minus Davor → $v₂ − v₁$.'],
  'Dv=v2+v1': ['summe', 'Δ ist eine Differenz (Minus), keine Summe.'],
  'Dv=v1+v2': ['summe', 'Δ ist eine Differenz (Minus), keine Summe.'],
  'F=m/g': ['formel', 'Masse <b>mal</b> Ortsfaktor, nicht geteilt.'],
  'F=g/m': ['formel', 'Masse <b>mal</b> Ortsfaktor, nicht geteilt.'],
  'F=m+g': ['formel', 'Masse <b>mal</b> Ortsfaktor, nicht plus.'],
  'Dv=a/Dt': ['umst', 'Formeldreieck: $a$ und $Δt$ stehen unten nebeneinander → mal.'],
  'Dv=Dt/a': ['umst', 'Formeldreieck: $a$ und $Δt$ stehen unten nebeneinander → mal.'],
  'Dt=a/Dv': ['umst', 'Formeldreieck: $Δv$ oben geteilt durch $a$ unten.'],
  'Dt=Dv*a': ['umst', 'Formeldreieck: $Δv$ oben <b>geteilt</b> durch $a$ unten.'],
  'v=t/s': ['kehr', 'Umgedreht: Weg durch Zeit.'],
  'v=s*t': ['mal', 'Weg <b>durch</b> Zeit, nicht mal.'],
};

/* ---------- Formelkarten (Phase 3) ---------- */
const FORMULAS = [
  { id: 'dv', name: 'Geschwindigkeitsänderung', f: '$Δv = v₂ − v₁$',
    parts: [['$Δv$', 'Geschwindigkeitsänderung', 'm/s'], ['$v₂$', 'Endgeschwindigkeit (danach)', 'm/s'], ['$v₁$', 'Anfangsgeschwindigkeit (davor)', 'm/s']],
    when: 'Immer, wenn eine Geschwindigkeit davor und danach gegeben ist – zum Beispiel beim Eintritt und Austritt aus dem Messgerät.',
    ex: '$v₁ = 0,5 [m/s]$, $v₂ = 3,5 [m/s]$ → $Δv = 3,5 [m/s] − 0,5 [m/s] = 3 [m/s]$',
    esel: '„Danach minus Davor" – der spätere Wert steht vorne.',
    whenQ: { q: 'Ein Stein ist beim Eintritt 0,3 m/s und beim Austritt 2,1 m/s schnell. Was rechnest du als Erstes?', opts: ['$Δv = v₂ − v₁$', '$F_G = m · g$', '$v = {s|t}$', '$Δt = t₂ − t₁$'] },
    insQ: { q: '$v₁ = 1,5 [m/s]$, $v₂ = 6 [m/s]$. Berechne $Δv$.', label: '$Δv$ =', a: 4.5, unit: 'm/s', diag: [{ v: 7.5, t: 'summe', m: 'Plus statt Minus: $6 − 1,5$.' }, { v: -4.5, t: 'vorz', m: 'Danach minus Davor: $6 − 1,5$.' }] } },
  { id: 'a', name: 'Beschleunigung', f: '$a = {Δv|Δt}$',
    parts: [['$a$', 'Beschleunigung', 'm/s²'], ['$Δv$', 'Geschwindigkeitsänderung', 'm/s'], ['$Δt$', 'Zeitspanne (wie lange es dauert)', 's']],
    when: 'Wenn gefragt ist, wie schnell etwas schneller (oder langsamer) wird.',
    ex: 'Fahrrad: 0 → 6 m/s in 3 s → $a = {6 [m/s]|3 [s]} = 2 [m/s²]$',
    esel: '„Änderung pro Zeit" – „pro" heißt geteilt. Die Zeit steht immer unten.',
    whenQ: { q: 'Ein Zug wird in 20 s von 10 m/s auf 30 m/s schneller. Gesucht ist, wie stark er beschleunigt. Welche Formel?', opts: ['$a = {Δv|Δt}$', '$v = {s|t}$', '$F_G = m · g$', '$Δv = a · Δt$'] },
    insQ: { q: '$Δv = 12 [m/s]$, $Δt = 4 [s]$. Berechne $a$.', label: '$a$ =', a: 3, unit: 'm/s²', diag: [{ v: 48, t: 'mal', m: 'Malgenommen – es muss geteilt werden.' }, { v: 0.333, t: 'kehr', m: 'Umgedreht: $12 : 4$, nicht $4 : 12$.' }] } },
  { id: 'g', name: 'Ortsfaktor (Fallbeschleunigung)', f: '$g = {Δv|Δt}$',
    parts: [['$g$', 'Ortsfaktor = Fallbeschleunigung', 'm/s² (= N/kg)'], ['$Δv$', 'Geschwindigkeitsänderung beim Fallen', 'm/s'], ['$Δt$', 'Fallzeit', 's']],
    when: 'Bei Fallversuchen: Ein Körper fällt frei (ohne Luftwiderstand). Dann ist seine Beschleunigung genau g.',
    ex: 'Stein: 0,5 → 3,5 m/s in 0,8 s → $g = {3 [m/s]|0,8 [s]} = 3,75 [m/s²]$ (fast Mars)',
    esel: '$g$ ist auch nur ein $a$ – nämlich das beim Fallen. Gleiche Formel!',
    whenQ: { q: 'Ein Roboter misst, wie schnell ein Stein beim Fallen wird. Gesucht ist der Ortsfaktor. Welche Formel?', opts: ['$g = {Δv|Δt}$', '$F_G = m · g$', '$g = Δv · Δt$', '$v = {s|t}$'] },
    insQ: { q: 'Ein Stein wird beim Fallen in $Δt = 0,5 [s]$ um $Δv = 1,85 [m/s]$ schneller. Berechne $g$.', label: '$g$ =', a: 3.7, unit: 'm/s²', unitAlt: ['N/kg'], diag: [{ v: 0.925, t: 'mal', m: 'Malgenommen – teilen!' }, { v: 0.27, t: 'kehr', m: 'Umgedreht: $1,85 : 0,5$.' }] } },
  { id: 'fg', name: 'Gewichtskraft', f: '$F_G = m · g$',
    parts: [['$F_G$', 'Gewichtskraft', 'N'], ['$m$', 'Masse', 'kg'], ['$g$', 'Ortsfaktor', 'N/kg']],
    when: 'Wenn gefragt ist, wie stark ein Körper an einem Ort nach unten gezogen wird (in Newton).',
    ex: '2 kg auf dem Mond: $F_G = 2 [kg] · 1,62 [N/kg] = 3,24 [N]$',
    esel: '„Masse mal g". Die Masse bleibt überall gleich – die Gewichtskraft wechselt mit g.',
    whenQ: { q: 'Gesucht ist, mit welcher Kraft ein 3-kg-Stein auf dem Mars nach unten gezogen wird. Welche Formel?', opts: ['$F_G = m · g$', '$g = {Δv|Δt}$', '$a = {Δv|Δt}$', '$Δv = a · Δt$'] },
    insQ: { q: 'Ein Stein mit $m = 3 [kg]$ liegt auf dem Mars ($g = 3,71 [N/kg]$). Berechne $F_G$.', label: '$F_G$ =', a: 11.13, unit: 'N', diag: [{ v: 0.809, t: 'formel', m: 'Geteilt statt mal: $F_G = m · g$.' }, { v: 3, t: 'begriff', m: 'Das ist die Masse. Gesucht ist die Kraft: $m · g$.' }] } },
  { id: 'umst', name: 'Umgestellt (Formeldreieck)', f: '$Δv = a · Δt$', f2: '$Δt = {Δv|a}$',
    parts: [['$Δv$', 'Geschwindigkeitsänderung', 'm/s'], ['$a$', 'Beschleunigung (oder $g$)', 'm/s²'], ['$Δt$', 'Zeitspanne', 's']],
    when: 'Wenn nicht a gesucht ist: „Wie schnell ist der Stein nach 3 s?" (→ Δv) oder „Wie lange dauert es …?" (→ Δt).',
    ex: 'Mars, 3 s fallen: $Δv = 3,71 [m/s²] · 3 [s] = 11,13 [m/s]$',
    esel: 'Formeldreieck: Δv oben, a und Δt unten. Oben geteilt durch unten – unten nebeneinander heißt mal.',
    whenQ: { q: 'Auf dem Mond fällt ein Stein 4 s lang aus der Ruhe. Gesucht: seine Geschwindigkeit. Welche Formel?', opts: ['$Δv = g · Δt$', '$g = {Δv|Δt}$', '$Δt = {Δv|g}$', '$F_G = m · g$'] },
    insQ: { q: 'Mond: $g = 1,62 [m/s²]$, $Δt = 4 [s]$, Start aus der Ruhe. Wie schnell ist der Stein dann?', label: '$v$ =', a: 6.48, unit: 'm/s', diag: [{ v: 0.405, t: 'umst', m: 'Geteilt statt mal: $Δv = g · Δt$.' }, { v: 2.469, t: 'umst', m: 'Geteilt statt mal: $Δv = g · Δt$.' }] } },
];

/* ---------- Lektionen (Phase 2) ---------- */
const LESSONS = [
  { n: 1, id: 'L1', title: 'Geschwindigkeit – wie schnell?', min: 3, sk: ['geschw', 'umrechnen'],
    sum: ['Geschwindigkeit = Weg pro Zeit: $v = {s|t}$', 'Einheit m/s: so viele Meter in jeder Sekunde', 'km/h : 3,6 = m/s'],
    steps: [
      { t: 'Was ist Geschwindigkeit?',
        h: '<p>Geschwindigkeit sagt dir, <b>wie viel Weg</b> du <b>in einer bestimmten Zeit</b> schaffst.</p>' +
          '<div class="scroll"><table class="mini"><tr><td>Fußgänger</td><td>≈ 1,5 m/s</td></tr><tr><td>Fahrrad</td><td>≈ 5 m/s</td></tr><tr><td>Auto in der Stadt (50 km/h)</td><td>≈ 14 m/s</td></tr><tr><td>Stein nach 1 s freiem Fall (Erde)</td><td>≈ 9,8 m/s</td></tr></table></div>' +
          '<div class="box merke"><b>Merke:</b> Symbol $v$ (von engl. <i>velocity</i>). Einheit <b>m/s</b> = „Meter pro Sekunde": so viele Meter in <b>jeder</b> Sekunde.</div>',
        c: { id: 'L1a', type: 'mc', skills: ['geschw'], q: 'Ein Radfahrer fährt mit 5 m/s. Was bedeutet das?',
          opts: ['Er fährt in jeder Sekunde 5 Meter weit.', 'Er fährt insgesamt nur 5 Meter.', 'Er wird jede Sekunde 5 m/s schneller.', 'Er fährt 5 Sekunden lang.'], a: 0,
          fb: { 1: '„Insgesamt" steht nirgends. m/s heißt: in <b>jeder</b> Sekunde 5 m.', 2: 'Das wäre eine Beschleunigung (5 m/s²). Die Geschwindigkeit sagt nur, wie schnell er <b>gerade</b> ist.', 3: 'Wie lange er fährt, steht hier gar nicht.' },
          ex: '5 m/s = in jeder Sekunde 5 Meter. Nach 1 s: 5 m, nach 2 s: 10 m, nach 3 s: 15 m.',
          simple: 'Stell dir vor, du schaust jede Sekunde nach, wo der Radfahrer ist: bei 5 m, 10 m, 15 m … Jede Sekunde kommen 5 m dazu.', review: 'q:B1-01' } },
      { t: 'Die Formel v = s / t',
        h: '<p>Kennst du den Weg $s$ und die Zeit $t$, teilst du einfach:</p><div class="fbig">$v = {s|t}$</div>' +
          '<p><b>Warum geteilt?</b> Du willst wissen, wie viel Weg auf <b>eine</b> Sekunde kommt. 100 m in 20 s heißt: 100 m verteilt auf 20 Sekunden.</p>' +
          '<p class="calc">$v = {100 [m]|20 [s]} = 5 [m/s]$</p>',
        c: { id: 'L1b', type: 'num', skills: ['geschw'], q: 'Ein Hund rennt 30 m in 3 s. Wie groß ist seine Geschwindigkeit?', label: '$v$ =', a: 10, unit: 'm/s', units: ['m/s', 'm/s²', 'm', 's'],
          diag: [{ v: 90, t: 'mal', m: 'Du hast malgenommen. Weg <b>durch</b> Zeit: 30 : 3.' }, { v: 0.333, t: 'kehr', m: 'Umgedreht: Zeit durch Weg. Richtig ist Weg durch Zeit.' }],
          sol: '$v = {30 [m]|3 [s]} = 10 [m/s]$ – der Hund schafft 10 m in jeder Sekunde.', simple: '12 m in 4 s → 12 : 4 = 3 → 3 m/s.' } },
      { t: 'km/h und m/s umrechnen',
        h: '<p>Im Alltag sagt man km/h, in der Physik rechnet man meistens mit <b>m/s</b>.</p>' +
          '<div class="box merke"><b>1 m/s = 3,6 km/h</b><br>km/h → m/s: <b>: 3,6</b> &nbsp;·&nbsp; m/s → km/h: <b>· 3,6</b></div>' +
          '<p><b>Warum 3,6?</b> 1 m/s heißt 1 m in jeder Sekunde. Eine Stunde hat 3600 s → 3600 m = 3,6 km. Also ist 1 m/s = 3,6 km/h.</p>' +
          '<div class="scroll"><table class="mini tnum"><tr><td>36 km/h</td><td>= 10 m/s</td></tr><tr><td>72 km/h</td><td>= 20 m/s</td></tr><tr><td>100 km/h</td><td>≈ 27,8 m/s</td></tr></table></div>' +
          '<div class="box esel"><b>Eselsbrücke:</b> Die Zahl in m/s ist immer <b>kleiner</b> als in km/h. Auf dem Weg zu m/s also: teilen.</div>',
        c: { id: 'L1c', type: 'mc', skills: ['umrechnen'], q: 'Wie viel sind 72 km/h in m/s?', opts: ['20 m/s', '259,2 m/s', '72 m/s', '7,2 m/s'], a: 0,
          fb: { 1: 'Du hast mal 3,6 gerechnet. Zu m/s hin wird die Zahl kleiner → teilen: 72 : 3,6.', 2: 'km/h und m/s sind verschiedene Einheiten – du musst umrechnen.', 3: 'Du hast durch 10 geteilt. Richtig ist : 3,6.' },
          ex: '$72 : 3,6 = 20$ → 72 km/h = 20 m/s.', simple: '36 km/h : 3,6 = 10 m/s. 72 ist doppelt so viel wie 36 – also 20 m/s.', review: 'g:kmh' } },
    ] },
  { n: 2, id: 'L2', title: 'Beschleunigung – wie schnell werde ich schneller?', min: 4, sk: ['beschl'],
    sum: ['Beschleunigung = wie schnell sich die Geschwindigkeit ändert', 'Konstant fahren → $a = 0$', 'Bremsen → $a$ ist negativ'],
    steps: [
      { t: 'Zwei Autos, gleiches Ziel', w: 'car',
        h: '<p>Beide Autos beschleunigen auf 100 km/h. Starte die Simulation und schau auf die Tachos: Welches wird <b>schneller schneller</b>?</p>',
        after: '<div class="box merke"><b>Beschleunigung</b> sagt, <b>wie schnell sich die Geschwindigkeit ändert</b>. Symbol $a$ (von engl. <i>acceleration</i>). Im Diagramm gilt: Je steiler die Linie, desto größer die Beschleunigung. Waagerecht heißt: keine Beschleunigung.</div>',
        c: { id: 'L2a', type: 'mc', skills: ['beschl'], q: 'Sportwagen: 0 → 100 km/h in 4 s. Familienauto: 0 → 100 km/h in 12 s. Wer hat die größere Beschleunigung?',
          opts: ['Der Sportwagen', 'Das Familienauto', 'Beide gleich – beide erreichen 100 km/h', 'Das kann man nicht sagen'], a: 0, noShuffle: true,
          fb: { 1: 'Das Familienauto braucht 12 s – es ändert seine Geschwindigkeit langsamer.', 2: 'Gleiche Endgeschwindigkeit heißt nicht gleiche Beschleunigung. Entscheidend ist, <b>wie schnell</b> die 100 km/h erreicht werden.', 3: 'Doch: gleiche Änderung (0 → 100 km/h), aber in weniger Zeit → größere Beschleunigung.' },
          ex: 'Der Sportwagen schafft dieselbe Geschwindigkeitsänderung in einem Drittel der Zeit → dreimal so große Beschleunigung.',
          fu: { id: 'L2a-fu', type: 'mc', skills: ['beschl'], q: 'Und warum ist das so?', opts: ['Er schafft dieselbe Geschwindigkeitsänderung in kürzerer Zeit.', 'Er ist am Ende schneller.', 'Er ist schwerer.', 'Er fährt einen längeren Weg.'], a: 0,
            fb: { 1: 'Am Ende sind beide gleich schnell (100 km/h).', 2: 'Die Masse ist hier nicht entscheidend – es geht um Δv und Δt.', 3: 'Der Weg spielt für die Beschleunigung keine Rolle.' }, ex: 'Beschleunigung = Geschwindigkeitsänderung pro Zeit.' } } },
      { t: 'Geschwindigkeit ist nicht Beschleunigung',
        h: '<div class="cmp"><div><h4>Geschwindigkeit $v$</h4><p>Wie schnell bin ich <b>gerade</b>?</p><p>Einheit: m/s</p><p>Zeigt der Tacho.</p></div><div><h4>Beschleunigung $a$</h4><p>Wie schnell <b>ändert</b> sich meine Geschwindigkeit?</p><p>Einheit: m/s²</p><p>Spürst du: Du wirst in den Sitz gedrückt.</p></div></div>' +
          '<p>Ein Auto fährt <b>konstant</b> 130 km/h → große Geschwindigkeit, aber Beschleunigung <b>0</b>: Es ändert sich ja nichts.</p><p>Eine Rakete beim Start ist noch langsam – hat aber eine <b>riesige</b> Beschleunigung.</p>',
        c: { id: 'L2b', type: 'tf', skills: ['beschl'], q: 'Ein ICE fährt 10 Minuten lang konstant mit 250 km/h. In dieser Zeit ist seine Beschleunigung groß.', a: false,
          ex: 'Konstant heißt: Die Geschwindigkeit ändert sich nicht. $Δv = 0$ → $a = 0$. Schnell sein ist nicht dasselbe wie beschleunigen!',
          simple: 'Im Zug, der gleichmäßig fährt, merkst du kaum etwas. Erst beim Anfahren oder Bremsen wirst du gedrückt – das ist Beschleunigung.', review: 'q:B1-03' } },
      { t: 'Auch Bremsen ist Beschleunigung',
        h: '<p>Wird man langsamer, ist die Änderung <b>negativ</b>. Dann ist auch $a$ negativ – man sagt auch Bremsverzögerung.</p>' +
          '<p class="calc">Fahrrad bremst in 2 s von 6 m/s auf 2 m/s:<br>$Δv = 2 [m/s] − 6 [m/s] = −4 [m/s]$ → $a = {−4 [m/s]|2 [s]} = −2 [m/s²]$</p>',
        c: { id: 'L2c', type: 'mc', skills: ['beschl', 'delta'], q: 'Ein Auto bremst von 20 m/s auf 5 m/s. Wie groß ist $Δv$?', opts: ['$−15 [m/s]$', '$15 [m/s]$', '$25 [m/s]$', '$−25 [m/s]$'], a: 0,
          fb: { 1: 'Danach minus Davor: $5 − 20 = −15$. Beim Bremsen wird die Geschwindigkeit kleiner → Δv ist negativ.', 2: 'Δ heißt Differenz (Minus), nicht Summe.', 3: 'Δ heißt Differenz (Minus), nicht Summe.' },
          ex: '$Δv = v₂ − v₁ = 5 [m/s] − 20 [m/s] = −15 [m/s]$. Negativ, weil das Auto langsamer wird.', review: 'g:dv' } },
    ] },
  { n: 3, id: 'L3', title: 'Δ – das Zeichen für Änderung', min: 3, sk: ['delta'],
    sum: ['Δ = Änderung = Danach minus Davor', '$Δv = v₂ − v₁$ und $Δt = t₂ − t₁$', 'Startet ein Körper nicht bei 0: immer erst Δv rechnen!'],
    steps: [
      { t: 'Was bedeutet Δ?', w: 'dline',
        h: '<p>Δ ist der griechische Buchstabe „Delta". In der Physik bedeutet er <b>Änderung</b>.</p><div class="fbig">$Δv = v₂ − v₁$</div>' +
          '<p>$v₁$ = Geschwindigkeit <b>davor</b> (Anfang), $v₂$ = Geschwindigkeit <b>danach</b> (Ende).</p>' +
          '<div class="box esel"><b>Eselsbrücke:</b> Δ = <b>D</b>anach minus <b>D</b>avor.</div>' +
          '<p>Alltag: Du hast 3 € im Geldbeutel, später 8 €. Die Änderung ist 8 € − 3 € = 5 €. Mit Geschwindigkeiten geht es genauso. Probier es aus:</p>',
        c: { id: 'L3a', type: 'num', skills: ['delta'], q: 'Ein Bus fährt mit 4 m/s. Kurz danach fährt er mit 9 m/s. Wie groß ist $Δv$?', label: '$Δv$ =', a: 5, unit: 'm/s', units: ['m/s', 'm/s²', 's'],
          diag: [{ v: 13, t: 'summe', m: 'Du hast addiert. Δ heißt Differenz: 9 − 4.' }, { v: -5, t: 'vorz', m: 'Andersherum: Danach minus Davor → 9 − 4.' }, { v: 9, t: 'v1', m: 'Das ist $v₂$. Gefragt ist die <b>Änderung</b>: 9 − 4.' }],
          hint: 'Danach minus Davor: $v₂ − v₁$.', sol: '$Δv = 9 [m/s] − 4 [m/s] = 5 [m/s]$', review: 'g:dv' } },
      { t: 'Δt – die Zeitspanne',
        h: '<p>$Δt$ ist die <b>Zeit, die zwischen davor und danach vergeht</b>. Oft steht sie direkt in der Aufgabe („braucht 1,5 s"). Manchmal musst du rechnen:</p><div class="fbig">$Δt = t₂ − t₁$</div>' +
          '<p>Beispiel: Die Stoppuhr zeigt am Anfang 2 s und am Ende 5 s → $Δt = 5 [s] − 2 [s] = 3 [s]$.</p>',
        c: { id: 'L3b', type: 'num', skills: ['delta'], q: 'Ein Stein passiert die erste Lichtschranke bei $t₁ = 1,2 [s]$ und die zweite bei $t₂ = 2,0 [s]$. Wie groß ist $Δt$?', label: '$Δt$ =', a: 0.8, unit: 's', units: ['s', 'm/s', 'm/s²'],
          diag: [{ v: 3.2, t: 'summe', m: 'Du hast addiert. Zeitspanne = Ende minus Anfang: 2,0 − 1,2.' }, { v: -0.8, t: 'vorz', m: 'Andersherum: Ende minus Anfang → 2,0 − 1,2.' }, { v: 2, t: 'v1', m: '2,0 s ist der Zeitpunkt am Ende. Gesucht ist die <b>Spanne</b>: 2,0 − 1,2.' }],
          hint: 'Ende minus Anfang: $t₂ − t₁$.', sol: '$Δt = 2,0 [s] − 1,2 [s] = 0,8 [s]$' } },
      { t: 'Die wichtigste Falle',
        h: '<div class="box falle"><b>Achtung Falle:</b> Startet ein Körper <b>nicht bei 0</b>, darfst du <b>nicht</b> einfach $v₂$ durch $Δt$ teilen. Erst $Δv$ ausrechnen!</div>' +
          '<div class="cmp"><div class="bad"><h4>✗ Falsch</h4><p>$a = {4 [m/s]|1 [s]} = 4 [m/s²]$</p></div><div class="good"><h4>✓ Richtig</h4><p>$a = {4 [m/s] − 1 [m/s]|1 [s]} = 3 [m/s²]$</p></div></div>' +
          '<p class="small">Stein mit $v₁ = 1 [m/s]$, $v₂ = 4 [m/s]$, $Δt = 1 [s]$. Genau diese Falle steckt in deiner Roboter-Aufgabe: Dort ist $v₁ = 0,2 [m/s]$ – nicht 0!</p>',
        c: { id: 'L3c', type: 'mc', skills: ['delta', 'formel'], q: '$v₁ = 2 [m/s]$, $v₂ = 8 [m/s]$, $Δt = 2 [s]$. Welche Rechnung ist richtig?', opts: ['$a = {8 − 2|2} = 3 [m/s²]$', '$a = {8|2} = 4 [m/s²]$', '$a = {8 + 2|2} = 5 [m/s²]$', '$a = {2|8 − 2} ≈ 0,33 [m/s²]$'], a: 0,
          fb: { 1: 'Du hast $v₁$ vergessen. Der Körper war schon 2 m/s schnell – nur die <b>Änderung</b> zählt.', 2: 'Δ heißt Minus, nicht Plus.', 3: 'Umgedreht! Δv gehört nach oben, Δt nach unten.' },
          err: { 1: 'v1', 2: 'summe', 3: 'kehr' },
          ex: 'Erst $Δv = 8 − 2 = 6 [m/s]$, dann $a = 6 : 2 = 3 [m/s²]$.', review: 'g:a', imp: true } },
    ] },
  { n: 4, id: 'L4', title: 'Die Formel a = Δv / Δt', min: 4, sk: ['formel', 'einheit', 'umstellen'],
    sum: ['$a = {Δv|Δt}$ – Änderung pro Zeit', 'Einheit m/s²: pro Sekunde so viele m/s schneller', 'Formeldreieck: $Δv = a · Δt$ und $Δt = {Δv|a}$'],
    steps: [
      { t: 'Warum wird geteilt?',
        h: '<p>Beschleunigung = Geschwindigkeits<b>änderung pro Zeit</b>. „Pro" heißt in der Physik immer <b>geteilt durch</b> – wie bei Kilometer <b>pro</b> Stunde.</p><div class="fbig">$a = {Δv|Δt}$</div>' +
          '<p>Beispiel: Ein Fahrrad wird in 3 s um 6 m/s schneller. Wie viel pro Sekunde? $6 : 3 = 2$. Es wird also jede Sekunde 2 m/s schneller:</p>' +
          '<div class="scroll"><table class="mini tnum"><tr><th>Zeit</th><td>0 s</td><td>1 s</td><td>2 s</td><td>3 s</td></tr><tr><th>$v$</th><td>0</td><td>2</td><td>4</td><td>6 m/s</td></tr></table></div>',
        c: { id: 'L4a', type: 'cloze', skills: ['beschl', 'formel'], q: 'Ergänze den Merksatz:', text: 'Beschleunigung ist die Geschwindigkeits[1] geteilt durch die [2].',
          blanks: [{ acc: ['änderung', 'aenderung', 'anderung', 'veränderung', 'veraenderung', 'differenz'] }, { acc: ['zeit', 'zeitspanne', 'dauer', 'δt', 'dt', 'zeitänderung', 'zeitaenderung', 'zeitdifferenz', 'fallzeit'] }],
          ex: 'Beschleunigung ist die Geschwindigkeits<b>änderung</b> geteilt durch die <b>Zeit</b>: $a = {Δv|Δt}$.' } },
      { t: 'Die Einheit m/s²',
        h: '<p>Rechne mit den Einheiten: m/s geteilt durch s ergibt <b>m/s²</b>. Sprich: „Meter pro Sekunde <b>pro Sekunde</b>".</p>' +
          '<div class="box merke">$a = 2 [m/s²]$ heißt: <b>In jeder Sekunde wird man um 2 m/s schneller.</b></div>' +
          '<div class="scroll"><table class="tab"><thead><tr><th>Größe</th><th>Zeichen</th><th>Einheit</th></tr></thead><tbody>' +
          '<tr><td>Weg</td><td>$s$</td><td>m</td></tr><tr><td>Zeit</td><td>$t$, $Δt$</td><td>s</td></tr><tr><td>Geschwindigkeit</td><td>$v$, $Δv$</td><td>m/s</td></tr><tr><td>Beschleunigung</td><td>$a$</td><td>m/s²</td></tr><tr><td>Ortsfaktor</td><td>$g$</td><td>m/s² = N/kg</td></tr><tr><td>Masse</td><td>$m$</td><td>kg</td></tr><tr><td>Gewichtskraft</td><td>$F_G$</td><td>N (Newton)</td></tr></tbody></table></div>',
        c: { id: 'L4b', type: 'mc', skills: ['einheit'], q: 'Was bedeutet $a = 3 [m/s²]$?', opts: ['Jede Sekunde wird die Geschwindigkeit um 3 m/s größer.', 'Der Körper fährt mit 3 m/s.', 'Der Körper legt 3 m zurück.', 'Die Bewegung dauert 3 s.'], a: 0,
          fb: { 1: '3 m/s wäre eine Geschwindigkeit. m/s² ist eine Beschleunigung: <b>pro Sekunde</b> 3 m/s mehr.', 2: 'Ein Weg hätte die Einheit m.', 3: 'Eine Dauer hätte die Einheit s.' },
          ex: 'm/s² = (m/s) pro s: In jeder Sekunde kommen 3 m/s dazu – 3, 6, 9, 12 m/s …', imp: true, review: 'q:B1-21' } },
      { t: 'Das Formeldreieck', w: 'triangle',
        h: '<p>Manchmal ist nicht $a$ gesucht, sondern $Δv$ oder $Δt$. Dann hilft das Formeldreieck. Tippe auf die gesuchte Größe:</p>',
        after: '<div class="box esel"><b>Eselsbrücke:</b> Oben geteilt durch unten. Unten nebeneinander heißt mal.</div>',
        c: { id: 'L4c', type: 'mc', skills: ['umstellen'], q: 'Ein Auto beschleunigt 5 s lang mit $2 [m/s²]$. Um wie viel wird es schneller?', opts: ['$Δv = 2 [m/s²] · 5 [s] = 10 [m/s]$', '$Δv = 2 : 5 = 0,4 [m/s]$', '$Δv = 5 : 2 = 2,5 [m/s]$', '$Δv = 2 + 5 = 7 [m/s]$'], a: 0,
          fb: { 1: 'Jede Sekunde +2 m/s, und das 5 Sekunden lang → 2 · 5.', 2: 'Jede Sekunde +2 m/s, und das 5 Sekunden lang → 2 · 5.', 3: 'Nicht addieren: 5-mal je 2 m/s → 2 · 5.' },
          ex: 'Formeldreieck: $Δv$ abdecken → $a · Δt$ bleibt übrig. $2 · 5 = 10 [m/s]$.', review: 'g:fall' } },
    ] },
  { n: 5, id: 'L5', title: 'Ortsfaktor g und Gravitation', min: 5, sk: ['ortsfaktor', 'gewicht'],
    sum: ['Gravitation zieht Körper an – Fallen ist Beschleunigen', '$g$ = Fallbeschleunigung am Ort: Mond 1,62 · Mars 3,71 · Erde 9,81 · Jupiter 24,79 m/s²', 'Ohne Luft fallen alle Körper gleich schnell', '$F_G = m · g$ – die Masse bleibt, die Gewichtskraft ändert sich'],
    steps: [
      { t: 'Gravitation: Alles wird angezogen',
        h: '<p><b>Gravitation</b> (Schwerkraft) ist die Anziehung zwischen Körpern, die eine Masse haben. Die Erde zieht dich, deinen Stift und jeden Stein zu sich – darum fällt alles nach unten.</p>' +
          '<p>Die Kraft, mit der ein Körper nach unten gezogen wird, heißt <b>Gewichtskraft</b> $F_G$ (Einheit: Newton, N).</p>' +
          '<p>Je <b>mehr Masse</b> ein Himmelskörper hat, desto stärker zieht er. Auch die Größe spielt mit: Ist man weiter vom Mittelpunkt weg, wird die Anziehung schwächer.</p>',
        c: { id: 'L5a', type: 'mc', skills: ['ortsfaktor'], q: 'Warum fällt ein losgelassener Stein nach unten?', opts: ['Die Erde zieht ihn durch die Gravitation an.', 'Die Luft drückt ihn nach unten.', 'Steine sind schwerer als Luft und sinken darum.', 'Weil er vorher in Bewegung war.'], a: 0,
          fb: { 1: 'Luft drückt nicht nach unten – sie bremst eher (Luftwiderstand). Ohne Luft fällt der Stein sogar ungebremst.', 2: 'Auch ohne Luft (auf dem Mond) fällt der Stein. Der Grund ist die Anziehung des Himmelskörpers.', 3: 'Auch ein ruhender Stein fällt, wenn man ihn loslässt.' },
          ex: 'Die Erde hat eine riesige Masse und zieht den Stein an: Gravitation.' } },
      { t: 'Fallen heißt beschleunigen', w: 'fallEarth',
        h: '<p>Ein fallender Stein wird <b>jede Sekunde schneller</b> – auf der Erde jede Sekunde um 9,81 m/s. Die Punkte zeigen, wo der Stein alle 0,5 s ist: Die Abstände werden immer größer.</p>' +
          '<div class="scroll"><table class="mini tnum"><tr><th>Zeit</th><td>0 s</td><td>1 s</td><td>2 s</td><td>3 s</td></tr><tr><th>$v$</th><td>0</td><td>9,81</td><td>19,62</td><td>29,43 m/s</td></tr></table></div>' +
          '<div class="box merke">Diese Fallbeschleunigung heißt <b>Ortsfaktor $g$</b>. Auf der Erde: $g ≈ 9,81 [m/s²]$.</div>',
        c: { id: 'L5b', type: 'num', skills: ['ortsfaktor', 'umstellen'], q: 'Ein Stein fällt auf der Erde aus der Ruhe (ohne Luftwiderstand). Wie schnell ist er nach 2 s?', label: '$v$ =', a: 19.62, unit: 'm/s', units: ['m/s', 'm/s²', 's'],
          diag: [{ v: 9.81, t: 'umst', m: '9,81 m/s hat er nach <b>1</b> s. Nach 2 s kommen nochmal 9,81 m/s dazu.' }, { v: 4.905, t: 'umst', m: 'Du hast geteilt. Jede Sekunde kommen 9,81 m/s dazu → mal 2.' }, { v: 11.81, t: 'umst', m: 'Nicht addieren: 2 Sekunden lang je 9,81 m/s → 9,81 · 2.' }],
          hint: 'Jede Sekunde +9,81 m/s. Wie viel nach 2 Sekunden? $Δv = g · Δt$', sol: '$Δv = g · Δt = 9,81 [m/s²] · 2 [s] = 19,62 [m/s]$', review: 'g:fall' } },
      { t: 'Warum heißt g Ortsfaktor?', w: 'planets',
        h: '<p>$g$ hängt vom <b>Ort</b> ab – also davon, auf welchem Himmelskörper du bist. Lass die Steine gleichzeitig aus 20 m Höhe fallen:</p>',
        after: '<div class="box merke">Großes $g$ → der Stein wird schneller schneller → er ist früher unten. Darum „fallen Dinge auf dem Jupiter schneller".</div>' +
          '<p><b>Warum ist $g$ verschieden?</b> Die Himmelskörper haben verschieden viel <b>Masse</b> (und sind verschieden groß). Jupiter hat über 300-mal so viel Masse wie die Erde → stärkere Anziehung. Der Mond hat nur etwa ein Achtzigstel der Erdmasse → dort ist $g$ nur etwa ein Sechstel so groß wie auf der Erde.</p>',
        c: { id: 'L5c', type: 'mc', skills: ['ortsfaktor'], q: 'Auf welchem Himmelskörper ist ein fallender Stein nach 1 s am schnellsten?', opts: ['Jupiter', 'Erde', 'Mars', 'Mond'], a: 0, noShuffle: true,
          fb: { 1: 'Die Erde hat 9,81 m/s² – Jupiter hat mehr.', 2: 'Mars hat nur 3,71 m/s².', 3: 'Der Mond hat das kleinste $g$ (1,62 m/s²) – dort ist der Stein am langsamsten.' },
          ex: 'Nach 1 s ist $v = g · 1 [s]$. Jupiter hat das größte $g$: 24,79 m/s.',
          fu: { id: 'L5c-fu', type: 'mc', skills: ['ortsfaktor'], q: 'Und warum?', opts: ['Weil dort $g$ am größten ist – die Geschwindigkeit wächst pro Sekunde am stärksten.', 'Weil Jupiter am weitesten von der Sonne weg ist.', 'Weil es dort keine Luft gibt.', 'Weil der Stein dort mehr Masse hat.'], a: 0,
            fb: { 1: 'Der Abstand zur Sonne spielt für $g$ auf dem Planeten keine Rolle.', 2: 'Luft bremst nur – sie macht $g$ nicht größer oder kleiner.', 3: 'Die Masse des Steins ist überall gleich.' }, ex: '$g$ ist auf dem Jupiter am größten, weil Jupiter so viel Masse hat.' } } },
      { t: 'Schwer oder leicht – egal!', w: 'feather',
        h: '<p>Ohne Luft fallen <b>alle Körper gleich schnell</b> – egal wie schwer. Das hat der Astronaut David Scott 1971 auf dem Mond gezeigt: Hammer und Feder kamen gleichzeitig unten an.</p><p>Auf der Erde fällt eine Feder nur langsamer, weil die <b>Luft</b> sie bremst (Luftwiderstand). Probier es aus:</p>',
        after: '<div class="box merke">„Keine Atmosphäre" heißt: <b>kein Luftwiderstand</b>. Der Stein fällt frei, seine Beschleunigung ist genau $g$. Die Masse des Steins brauchst du für $g$ nicht!</div>',
        c: { id: 'L5d', type: 'tf', skills: ['ortsfaktor'], q: 'Ohne Luft fällt ein 2-kg-Stein schneller als ein 10-g-Steinchen.', a: false, imp: true,
          ex: 'Ohne Luft beschleunigen alle Körper gleich, nämlich mit $g$. Die Masse spielt keine Rolle.', simple: 'Hammer und Feder auf dem Mond: gleichzeitig unten. Nur Luft kann einen Unterschied machen.', review: 'q:B1-13' } },
      { t: 'a oder g? Und die Gewichtskraft',
        h: '<div class="cmp"><div><h4>$a$ – Beschleunigung</h4><p>Jede Beschleunigung: Auto, Fahrrad, Rakete, Bremsen.</p></div><div><h4>$g$ – Ortsfaktor</h4><p>Die besondere Beschleunigung beim <b>freien Fall</b> an einem bestimmten Ort.</p></div></div>' +
          '<p>Gerechnet wird gleich: $g = {Δv|Δt}$. Fällt ein Körper frei, gilt $a = g$.</p>' +
          '<p>$g$ hat noch eine zweite Bedeutung: So viel <b>Newton Gewichtskraft pro Kilogramm</b> wirken an diesem Ort. Darum schreibt man auch $g = 9,81 [N/kg]$. Das ist dasselbe: $1 [N/kg] = 1 [m/s²]$.</p>' +
          '<div class="fbig">$F_G = m · g$</div><p class="calc">Stein mit 2 kg: Erde $2 [kg] · 9,81 [N/kg] = 19,62 [N]$ · Mond $2 [kg] · 1,62 [N/kg] = 3,24 [N]$</p>' +
          '<div class="box merke">Die <b>Masse</b> (kg) bleibt überall gleich. Die <b>Gewichtskraft</b> (N) ändert sich mit $g$.</div>',
        c: { id: 'L5e', type: 'mc', skills: ['gewicht'], q: 'Eine Astronautin hat 60 kg Masse. Was ändert sich auf dem Mond?', opts: ['Ihre Gewichtskraft wird kleiner, ihre Masse bleibt 60 kg.', 'Ihre Masse wird kleiner.', 'Masse und Gewichtskraft werden beide kleiner.', 'Nichts ändert sich.'], a: 0,
          fb: { 1: 'Die Masse (wie viel „Stoff") bleibt gleich. Nur die Anziehung ist schwächer.', 2: 'Die Masse bleibt gleich – nur $F_G = m · g$ wird kleiner, weil $g$ kleiner ist.', 3: 'Die Gewichtskraft ändert sich: Auf dem Mond ist $g$ viel kleiner.' },
          ex: '$F_G = m · g$: $m$ bleibt 60 kg, $g$ sinkt von 9,81 auf 1,62 N/kg → $F_G$ sinkt von 588,6 N auf 97,2 N.', review: 'g:fg' } },
    ] },
  { n: 6, id: 'L6', title: 'Der Messversuch mit dem Roboter', min: 4, sk: ['messung'],
    sum: ['Das Gerät muss zusätzlich die Zeit $Δt$ messen', '$g = {v₂ − v₁|Δt}$', 'Masse, Volumen, Temperatur, Länge: Ablenkung', '„Keine Atmosphäre": kein Luftwiderstand → $a = g$'],
    steps: [
      { t: 'Der Aufbau', w: 'deviceDemo',
        h: '<p>Der Roboter lässt einen Stein in ein Messgerät fallen. Das Gerät misst die Geschwindigkeit beim <b>Eintritt</b> ($v₁$) und beim <b>Austritt</b> ($v₂$). Lass den Stein fallen und schau auf die Anzeige:</p>',
        c: { id: 'L6a', type: 'mc', skills: ['messung'], q: 'Mit $v₁$ und $v₂$ kennst du $Δv$. Was muss das Gerät <b>zusätzlich</b> messen, um die Beschleunigung zu bestimmen?', opts: ['Die Zeit $Δt$, die der Stein vom Eintritt bis zum Austritt braucht.', 'Die Masse des Steins.', 'Die Temperatur im Gerät.', 'Das Volumen des Steins.'], a: 0, imp: true,
          fb: { 1: 'Die Masse spielt beim freien Fall keine Rolle – alle Körper fallen gleich schnell.', 2: 'Die Temperatur hat mit der Anziehung nichts zu tun.', 3: 'Das Volumen braucht man für die Beschleunigung nicht.' },
          ex: 'Beschleunigung = Geschwindigkeitsänderung <b>pro Zeit</b>. Ohne die Zeit $Δt$ kein „pro Zeit".',
          fu: { id: 'L6a-fu', type: 'mc', skills: ['messung'], q: 'Warum braucht man genau diese Zeit?', opts: ['Weil Beschleunigung die Geschwindigkeitsänderung <b>pro Zeit</b> ist: $a = {Δv|Δt}$.', 'Weil schwere Steine länger brauchen.', 'Weil man sonst die Länge des Geräts nicht kennt.', 'Weil sich sonst $v₁$ nicht messen lässt.'], a: 0,
            fb: { 1: 'Schwere und leichte Steine fallen ohne Luft gleich schnell.', 2: 'Die Länge brauchst du für $g = {Δv|Δt}$ gar nicht.', 3: '$v₁$ misst das Gerät direkt.' }, ex: '$a = {Δv|Δt}$ – die Zeit steht im Nenner.' } } },
      { t: 'Die Formel für das Messgerät',
        h: '<div class="fbig">$g = {v₂ − v₁|Δt}$</div><p>So kannst du Teil a) in der Arbeit beantworten:</p>' +
          '<div class="box merke"><i>„Das Gerät misst zusätzlich die Zeit $Δt$, die der Stein für den Weg durch das Messgerät braucht (Fallzeit). Damit gilt: $g = a = {Δv|Δt} = {v₂ − v₁|Δt}$."</i></div>',
        c: { id: 'L6b', type: 'formula', skills: ['messung', 'formel'], q: 'Jetzt du: Baue die Formel für den Ortsfaktor aus dem Messversuch – mit $v₁$ und $v₂$.', f: 'gdev', review: 'f:gdev' } },
      { t: 'Was ist wichtig – was ist Ablenkung?',
        h: '<p>Klassenarbeiten enthalten oft <b>Extra-Angaben</b>, die du gar nicht brauchst. Damit wird getestet, ob du die Physik verstanden hast.</p>' +
          '<div class="scroll"><table class="tab"><thead><tr><th>Angabe</th><th>Für g?</th><th>Warum</th></tr></thead><tbody>' +
          '<tr><td>$v₁$, $v₂$</td><td class="yes">ja</td><td>für $Δv$</td></tr><tr><td>Zeit $Δt$</td><td class="yes">ja</td><td>für „pro Zeit"</td></tr>' +
          '<tr><td>„keine Atmosphäre"</td><td class="yes">Begründung</td><td>kein Luftwiderstand → $a = g$</td></tr><tr><td>Masse</td><td class="no">nein</td><td>alle Körper fallen gleich schnell</td></tr>' +
          '<tr><td>Volumen</td><td class="no">nein</td><td>spielt ohne Luft keine Rolle</td></tr><tr><td>Temperatur</td><td class="no">nein</td><td>hat mit der Anziehung nichts zu tun</td></tr>' +
          '<tr><td>Länge des Geräts</td><td class="no">nein</td><td>kommt in $g = {Δv|Δt}$ nicht vor</td></tr></tbody></table></div>',
        c: { id: 'L6c', type: 'multi', skills: ['messung'], q: 'Eine Kugel (m = 500 g, V = 20 cm³) fällt durch ein 1,2 m langes Messgerät. Es ist 15 °C warm, es gibt keine Luft. Gemessen: $v₁ = 0,5 [m/s]$, $v₂ = 2,5 [m/s]$, $Δt = 0,8 [s]$. Welche Angaben brauchst du, um $g$ zu berechnen?',
          opts: ['Masse 500 g', 'Volumen 20 cm³', 'Länge 1,2 m', 'Temperatur 15 °C', '$v₁ = 0,5 [m/s]$', '$v₂ = 2,5 [m/s]$', '$Δt = 0,8 [s]$'], a: [4, 5, 6], imp: true,
          ex: 'Nur $v₁$, $v₂$ und $Δt$ kommen in $g = {v₂ − v₁|Δt}$ vor. Alles andere ist Ablenkung.' } },
      { t: 'Jetzt rechnen',
        h: '<p>Nimm die Werte aus dem letzten Schritt: $v₁ = 0,5 [m/s]$, $v₂ = 2,5 [m/s]$, $Δt = 0,8 [s]$.</p>',
        c: { id: 'L6d', type: 'num', skills: ['messung', 'formel'], q: 'Berechne den Ortsfaktor $g$.', label: '$g$ =', a: 2.5, unit: 'm/s²', unitAlt: ['N/kg'], units: ['m/s', 'm/s²', 'N/kg', 's'],
          diag: [{ v: 3.125, t: 'v1', m: 'Du hast $v₂ : Δt$ gerechnet. Zuerst $Δv = 2,5 − 0,5$!' }, { v: 0.4, t: 'kehr', m: 'Umgedreht: $Δt : Δv$. Richtig ist $Δv : Δt$.' }, { v: 1.6, t: 'mal', m: 'Malgenommen statt geteilt.' }, { v: 2, t: 'ungeteilt', m: '2 m/s ist erst $Δv$. Jetzt noch durch 0,8 s teilen.' }, { v: 3.75, t: 'summe', m: 'Plus statt Minus: $Δv = 2,5 − 0,5$.' }, { v: 1.5, t: 'ablenk', m: 'Du hast die Länge 1,2 m benutzt – die brauchst du nicht.' }],
          hint: 'Erst $Δv = v₂ − v₁$, dann $g = {Δv|Δt}$.',
          sol: six({ geg: '$v₁ = 0,5 [m/s]$, $v₂ = 2,5 [m/s]$, $Δt = 0,8 [s]$', ges: 'Ortsfaktor $g$', formel: '$g = {Δv|Δt}$', ein: '$g = {2,5 [m/s] − 0,5 [m/s]|0,8 [s]}$', re: '$Δv = 2 [m/s]$ → $2 : 0,8 = 2,5$', erg: '$g = 2,5 [m/s²]$' }), review: 'g:g' } },
    ] },
  { n: 7, id: 'L7', title: 'Messreihen auswerten und zuordnen', min: 4, sk: ['messreihe'],
    sum: ['Für jede Messung $g = {Δv|Δt}$ rechnen', 'Mittelwert = Summe : Anzahl', 'Mit den Tabellenwerten vergleichen – passt keiner, schreib das hin!'],
    steps: [
      { t: 'Mehrere Messungen → Mittelwert',
        h: '<p>Eine <b>Messreihe</b> sind mehrere Messungen desselben Versuchs. Für <b>jede</b> Messung rechnest du $g = {Δv|Δt}$.</p><p>Echte Messungen sind nie perfekt – die Werte weichen ein bisschen voneinander ab. Darum bildet man den <b>Mittelwert</b>:</p>' +
          '<div class="fbig">Mittelwert $= {g₁ + g₂ + g₃|3}$</div>' +
          '<div class="sheet-t"><table><tr><th>Δv in m/s</th><td>3,6</td><td>7,5</td><td>11,0</td></tr><tr><th>Δt in s</th><td>1,0</td><td>2,0</td><td>3,0</td></tr><tr><th>g in m/s²</th><td>3,60</td><td>3,75</td><td>3,67</td></tr></table></div>' +
          '<p class="calc">Mittelwert $= {3,60 + 3,75 + 3,67|3} ≈ 3,67 [m/s²]$ → passt zum <b>Mars</b> (3,71 m/s²).</p>',
        c: { id: 'L7a', type: 'num', skills: ['messreihe'], q: 'Drei Messungen ergaben $1,5 [m/s²]$, $1,7 [m/s²]$ und $1,6 [m/s²]$. Berechne den Mittelwert.', label: 'Mittelwert =', a: 1.6, unit: 'm/s²', unitAlt: ['N/kg'], units: ['m/s', 'm/s²', 's'],
          diag: [{ v: 4.8, t: 'mittel', m: 'Das ist die Summe. Jetzt noch durch die Anzahl (3) teilen.' }, { v: 1.7, t: 'mittel', m: 'Das ist der größte Wert, nicht der Mittelwert.' }],
          hint: 'Alle drei addieren, dann durch 3 teilen.', sol: '${1,5 + 1,7 + 1,6|3} = {4,8|3} = 1,6 [m/s²]$', review: 'g:mw' } },
      { t: 'Zuordnen',
        h: '<p>Vergleiche deinen Mittelwert mit den Tabellenwerten. Nimm den Himmelskörper, dessen Wert <b>am nächsten</b> liegt – aber nur, wenn er auch wirklich nah dran ist.</p>' +
          '<div class="box merke"><b>Faustregel:</b> Weicht dein Wert um mehr als etwa 10 % von allen Tabellenwerten ab, passt die Messreihe zu <b>keinem</b>. Dann schreibst du genau das hin.</div>',
        c: { id: 'L7b', type: 'mc', skills: ['messreihe'], q: 'Mittelwert: $24,5 [m/s²]$. Vergleichswerte: Mond 1,62 · Mars 3,71 · Jupiter 24,79 m/s². Wozu passt die Messreihe?', opts: ['Jupiter', 'Mars', 'Mond', 'Zu keinem'], a: 0, noShuffle: true,
          fb: { 1: '3,71 ist viel kleiner als 24,5.', 2: '1,62 ist viel kleiner als 24,5.', 3: '24,5 liegt sehr nah an 24,79 – nur etwa 1 % Unterschied. Das ist ein Treffer.' }, ex: '24,5 ≈ 24,79 → Jupiter (Abweichung etwa 1 %).' } },
      { t: 'Wenn nichts passt',
        h: '<p>Jetzt der Profi-Fall. Lies genau!</p>',
        after: '<div class="box falle"><b>Genau das passiert in deinem Arbeitsblatt:</b> Messreihe 2 ergibt etwa 11,3 m/s². Das passt weder zu Mond, Mars noch Jupiter. Das schauen wir uns in Phase 5 genau an.</div>',
        c: { id: 'L7c', type: 'mc', skills: ['messreihe'], q: 'Mittelwert: $6,1 [m/s²]$. Vergleichswerte: Mond 1,62 · Mars 3,71 · Jupiter 24,79 m/s². Wozu passt die Messreihe?', opts: ['Zu keinem der drei – 6,1 liegt weit weg von allen Werten.', 'Mars, weil 3,71 am nächsten liegt.', 'Jupiter', 'Mond'], a: 0, noShuffle: true, imp: true,
          fb: { 1: '3,71 ist zwar am nächsten – aber 6,1 ist über 60 % größer! Das ist kein Treffer. Schreib: „passt zu keinem der angegebenen Himmelskörper".', 2: '24,79 ist viel zu groß.', 3: '1,62 ist viel zu klein.' },
          err: { 1: 'zuord', 2: 'zuord', 3: 'zuord' },
          ex: 'Kein Tabellenwert liegt in der Nähe von 6,1. Also: passt zu keinem – und genau das hinschreiben.', review: 'q:B3-06' } },
    ] },
];

/* ---------- Einstufungstest (Phase 1) ---------- */
const PLACEMENT = [
  { id: 'P1', type: 'mc', skills: ['geschw'], q: 'Ein Auto fährt mit 20 m/s. Was bedeutet das?', opts: ['Es legt in jeder Sekunde 20 m zurück.', 'Es wird jede Sekunde 20 m/s schneller.', 'Es fährt 20 Sekunden lang.', 'Es hat insgesamt 20 m zurückgelegt.'], a: 0, ex: 'm/s = Meter pro Sekunde: in jeder Sekunde 20 m.', review: 'q:B1-01' },
  { id: 'P2', type: 'mc', skills: ['beschl'], q: 'Was gibt die Beschleunigung an?', opts: ['Wie schnell sich die Geschwindigkeit ändert.', 'Wie schnell ein Körper gerade ist.', 'Welchen Weg ein Körper zurücklegt.', 'Wie schwer ein Körper ist.'], a: 0, ex: 'Beschleunigung = Geschwindigkeitsänderung pro Zeit.', review: 'q:B1-02' },
  { id: 'P3', type: 'num', skills: ['delta'], q: 'Ein Stein ist zuerst 2 m/s schnell, später 7 m/s. Wie groß ist die Geschwindigkeitsänderung $Δv$?', label: '$Δv$ =', a: 5, unit: 'm/s', units: ['m/s', 'm/s²', 's'], ex: '$Δv = 7 − 2 = 5 [m/s]$ (Danach minus Davor).', review: 'g:dv' },
  { id: 'P4', type: 'mc', skills: ['formel'], q: 'Welche Formel berechnet die Beschleunigung?', opts: ['$a = {Δv|Δt}$', '$a = {Δt|Δv}$', '$a = Δv · Δt$', '$a = {s|t}$'], a: 0, ex: 'Änderung pro Zeit: $a = {Δv|Δt}$.', review: 'f:a' },
  { id: 'P5', type: 'mc', skills: ['einheit'], q: 'Welche Einheit hat die Beschleunigung?', opts: ['m/s²', 'm/s', 'km/h', 'N'], a: 0, ex: 'm/s geteilt durch s = m/s².', review: 'q:B1-05' },
  { id: 'P6', type: 'num', skills: ['formel'], q: 'Ein Fahrrad wird in 4 s von 0 auf 8 m/s schneller. Wie groß ist seine Beschleunigung?', label: '$a$ =', a: 2, unit: 'm/s²', units: ['m/s', 'm/s²', 's'], ex: '$a = {8 [m/s]|4 [s]} = 2 [m/s²]$', review: 'g:a0' },
  { id: 'P7', type: 'mc', skills: ['ortsfaktor'], q: 'Was gibt der Ortsfaktor $g$ an?', opts: ['Die Fallbeschleunigung an einem Ort – wie stark ein Himmelskörper anzieht.', 'Die Geschwindigkeit, mit der ein Stein aufschlägt.', 'Die Masse eines Planeten.', 'Die Zeit, die ein Stein zum Fallen braucht.'], a: 0, ex: '$g$ = Fallbeschleunigung, auf der Erde 9,81 m/s².', review: 'q:B1-10' },
  { id: 'P8', type: 'tf', skills: ['ortsfaktor'], q: 'Auf dem Mond (ohne Luft) fällt ein schwerer Stein schneller als eine Feder.', a: false, ex: 'Falsch: Ohne Luft fallen alle Körper gleich schnell.', review: 'q:B1-13' },
  { id: 'P9', type: 'mc', skills: ['messung'], q: 'Ein Messgerät misst die Geschwindigkeit eines fallenden Steins beim Eintritt und beim Austritt. Was muss es zusätzlich messen, um $g$ zu bestimmen?', opts: ['Die Zeit, die der Stein durch das Gerät braucht.', 'Die Masse des Steins.', 'Die Temperatur.', 'Das Volumen des Steins.'], a: 0, ex: '$g = {Δv|Δt}$ – ohne Zeit geht es nicht.', review: 'q:B1-16' },
  { id: 'P10', type: 'mc', skills: ['messreihe'], q: 'Ein fallender Stein wird in 2 s um 7,4 m/s schneller. Wozu passt das? (Mond 1,62 · Mars 3,71 · Jupiter 24,79 m/s²)', opts: ['Mars', 'Mond', 'Jupiter', 'Zu keinem'], a: 0, noShuffle: true, ex: '$7,4 : 2 = 3,7 [m/s²]$ ≈ Mars.', review: 'g:which' },
  { id: 'P11', type: 'mc', skills: ['umrechnen'], q: 'Wie viel sind 36 km/h in m/s?', opts: ['10 m/s', '129,6 m/s', '36 m/s', '3,6 m/s'], a: 0, ex: '$36 : 3,6 = 10$', review: 'g:kmh' },
  { id: 'P12', type: 'mc', skills: ['gewicht'], q: 'Ein Stein hat die Masse 2 kg. Wie groß ist seine Gewichtskraft auf der Erde ($g = 9,81 [N/kg]$)?', opts: ['19,62 N', '2 N', '4,9 N', '9,81 N'], a: 0, ex: '$F_G = 2 [kg] · 9,81 [N/kg] = 19,62 [N]$', review: 'g:fg' },
];

/* ---------- Fragenbank Level 1 (Grundlagen) ---------- */
const BANK1 = [
  { id: 'B1-01', type: 'mc', skills: ['geschw'], q: 'Was gibt die Geschwindigkeit an?', opts: ['Wie viel Weg man in einer bestimmten Zeit zurücklegt.', 'Wie stark sich die Geschwindigkeit ändert.', 'Wie schwer ein Körper ist.', 'Wie lange eine Bewegung dauert.'], a: 0, fb: { 1: 'Das ist die Beschleunigung.', 2: 'Das wäre die Masse.', 3: 'Das wäre eine Zeit.' }, ex: 'Geschwindigkeit = Weg pro Zeit, $v = {s|t}$. 10 m/s heißt: 10 Meter in jeder Sekunde.' },
  { id: 'B1-02', type: 'mc', skills: ['beschl'], q: 'Was gibt die Beschleunigung an?', opts: ['Wie stark sich die Geschwindigkeit pro Zeit ändert.', 'Wie schnell ein Körper gerade ist.', 'Welchen Weg ein Körper zurücklegt.', 'Wie lange ein Körper fällt.'], a: 0, fb: { 1: 'Das ist die Geschwindigkeit.', 2: 'Das ist der Weg.', 3: 'Das ist die Fallzeit.' }, ex: 'Beschleunigung = Geschwindigkeitsänderung pro Zeit: $a = {Δv|Δt}$.', imp: true,
    fu: { id: 'B1-02-fu', type: 'mc', skills: ['beschl'], q: 'Woran erkennst du, dass ein Körper beschleunigt?', opts: ['Seine Geschwindigkeit wird größer oder kleiner.', 'Er bewegt sich.', 'Er ist schwer.', 'Er ist sehr schnell.'], a: 0, fb: { 1: 'Auch wer gleichmäßig fährt, bewegt sich – ohne zu beschleunigen.', 2: 'Die Masse sagt nichts über Beschleunigung.', 3: 'Schnell sein heißt nicht beschleunigen (z. B. konstant 130 km/h).' }, ex: 'Beschleunigung = Geschwindigkeit ändert sich.' } },
  { id: 'B1-03', type: 'tf', skills: ['beschl'], q: 'Ein Zug fährt 20 Minuten lang konstant mit 160 km/h. Seine Beschleunigung ist in dieser Zeit 0 m/s².', a: true, ex: 'Konstant → $Δv = 0$ → $a = 0$. Schnell sein heißt nicht beschleunigen.' },
  { id: 'B1-04', type: 'tf', skills: ['beschl'], q: 'Ein Auto, das gerade an der Ampel losfährt, ist noch langsam, kann aber eine große Beschleunigung haben.', a: true, ex: 'Beim Anfahren ändert sich die Geschwindigkeit stark → große Beschleunigung, obwohl das Auto noch langsam ist.' },
  { id: 'B1-05', type: 'mc', skills: ['einheit'], q: 'Welche Einheit hat die Beschleunigung?', opts: ['m/s²', 'm/s', 'km/h', 'N'], a: 0, fb: { 1: 'm/s ist die Einheit der Geschwindigkeit.', 2: 'km/h ist auch eine Geschwindigkeit.', 3: 'N (Newton) ist die Einheit der Kraft.' }, ex: '$a = {Δv|Δt}$ → ${[m/s]|[s]} = [m/s²]$.', imp: true },
  { id: 'B1-06', type: 'mc', skills: ['einheit'], q: 'Welche Einheit hat die Geschwindigkeit?', opts: ['m/s', 'm/s²', 's', 'kg'], a: 0, fb: { 1: 'm/s² ist die Beschleunigung.', 2: 's ist die Zeit.', 3: 'kg ist die Masse.' }, ex: 'Weg durch Zeit: m durch s = m/s.' },
  { id: 'B1-07', type: 'mc', skills: ['einheit', 'ortsfaktor'], q: 'In welchen Einheiten kann man den Ortsfaktor $g$ angeben?', opts: ['m/s² oder N/kg', 'm/s oder km/h', 'kg oder g', 'N oder kg'], a: 0, fb: { 1: 'Das sind Geschwindigkeiten.', 2: 'Das sind Massen.', 3: 'N ist eine Kraft, kg eine Masse.' }, ex: '$g$ ist eine Beschleunigung (m/s²) – und gleichzeitig „Newton pro Kilogramm" (N/kg). $1 [N/kg] = 1 [m/s²]$.' },
  { id: 'B1-08', type: 'mc', skills: ['delta'], q: 'Was bedeutet das Zeichen Δ (Delta) in der Physik?', opts: ['Änderung: Endwert minus Anfangswert', 'Durchschnitt', 'Dreieck', 'Summe'], a: 0, fb: { 1: 'Durchschnitt = Mittelwert, das ist etwas anderes.', 2: 'Δ sieht aus wie ein Dreieck, bedeutet aber „Änderung".', 3: 'Δ ist eine Differenz, keine Summe.' }, ex: 'Δ = Danach minus Davor: $Δv = v₂ − v₁$.', imp: true },
  { id: 'B1-09', type: 'mc', skills: ['formel'], q: 'Welche Formel ist richtig?', opts: ['$a = {Δv|Δt}$', '$a = {Δt|Δv}$', '$a = Δv · Δt$', '$a = v + t$'], a: 0, fb: { 1: 'Umgedreht: Die Zeit gehört nach unten.', 2: 'Beschleunigung ist Änderung <b>pro</b> Zeit – geteilt, nicht mal.', 3: 'Geschwindigkeit und Zeit kann man nicht addieren.' }, err: { 1: 'kehr', 2: 'mal', 3: 'formel' }, ex: 'Änderung pro Zeit: $a = {Δv|Δt}$.', imp: true },
  { id: 'B1-10', type: 'mc', skills: ['ortsfaktor'], q: 'Was gibt der Ortsfaktor $g$ an?', opts: ['Die Fallbeschleunigung an einem Ort – wie stark ein Himmelskörper anzieht.', 'Die Geschwindigkeit, mit der ein Stein aufschlägt.', 'Die Masse eines Planeten.', 'Die Zeit, die ein Stein zum Fallen braucht.'], a: 0, fb: { 1: 'Das ist eine Geschwindigkeit, keine Beschleunigung.', 2: 'Die Masse beeinflusst $g$, aber $g$ selbst ist eine Beschleunigung.', 3: 'Das ist eine Zeit.' }, ex: '$g$ = Fallbeschleunigung. Auf der Erde: jede Sekunde 9,81 m/s schneller.', imp: true },
  { id: 'B1-11', type: 'mc', skills: ['ortsfaktor'], q: 'Auf welchem Himmelskörper ist $g$ am kleinsten?', opts: ['Mond', 'Mars', 'Erde', 'Jupiter'], a: 0, noShuffle: true, fb: { 1: 'Mars: 3,71 m/s² – der Mond hat weniger.', 2: 'Erde: 9,81 m/s².', 3: 'Jupiter hat das größte $g$: 24,79 m/s².' }, ex: 'Mond 1,62 < Mars 3,71 < Erde 9,81 < Jupiter 24,79 m/s².' },
  { id: 'B1-12', type: 'tf', skills: ['ortsfaktor'], q: 'Auf dem Jupiter wird ein fallender Stein pro Sekunde stärker schneller als auf der Erde.', a: true, ex: 'Jupiter: $g = 24,79 [m/s²]$, Erde: $9,81 [m/s²]$. Auf dem Jupiter kommen pro Sekunde 24,79 m/s dazu.' },
  { id: 'B1-13', type: 'tf', skills: ['ortsfaktor'], q: 'Ohne Luft fällt ein schwerer Stein schneller als ein leichter Stein.', a: false, imp: true, ex: 'Ohne Luft fallen alle Körper gleich schnell – sie beschleunigen alle mit $g$.' },
  { id: 'B1-14', type: 'mc', skills: ['gewicht'], q: 'Was passiert mit der Masse eines Astronauten auf dem Mond?', opts: ['Sie bleibt gleich.', 'Sie wird kleiner.', 'Sie wird größer.', 'Sie wird null.'], a: 0, fb: { 1: 'Die Gewichtskraft wird kleiner, die Masse nicht.', 2: 'Weder Masse noch Gewichtskraft werden größer.', 3: 'Masse verschwindet nicht.' }, ex: 'Masse = wie viel „Stoff" – überall gleich. Nur die Gewichtskraft $F_G = m · g$ ändert sich.' },
  { id: 'B1-15', type: 'mc', skills: ['gewicht'], q: 'Welche Formel berechnet die Gewichtskraft?', opts: ['$F_G = m · g$', '$F_G = {m|g}$', '$F_G = {g|m}$', '$F_G = m + g$'], a: 0, fb: { 1: 'Masse <b>mal</b> Ortsfaktor.', 2: 'Masse <b>mal</b> Ortsfaktor.', 3: 'Masse <b>mal</b> Ortsfaktor.' }, ex: '$F_G = m · g$: 2 kg auf der Erde → $2 · 9,81 = 19,62 [N]$.' },
  { id: 'B1-16', type: 'mc', skills: ['messung'], q: 'Ein Messgerät misst $v₁$ und $v₂$. Was fehlt noch, um die Beschleunigung zu berechnen?', opts: ['Die Zeit $Δt$', 'Die Masse', 'Die Temperatur', 'Das Volumen'], a: 0, fb: { 1: 'Die Masse brauchst du nicht – alle Körper fallen gleich.', 2: 'Temperatur ist eine Ablenkung.', 3: 'Volumen ist eine Ablenkung.' }, err: { 1: 'ablenk', 2: 'ablenk', 3: 'ablenk' }, ex: '$a = {Δv|Δt}$ – ohne $Δt$ geht es nicht.', imp: true },
  { id: 'B1-17', type: 'tf', skills: ['messung'], q: 'Für die Berechnung von $g$ mit $g = {Δv|Δt}$ braucht man die Masse des Steins.', a: false, ex: 'In $g = {Δv|Δt}$ kommt keine Masse vor. Alle Körper fallen ohne Luft gleich schnell.' },
  { id: 'B1-18', type: 'mc', skills: ['umrechnen'], q: 'Wie rechnet man km/h in m/s um?', opts: ['durch 3,6 teilen', 'mal 3,6', 'durch 60 teilen', 'mal 1000'], a: 0, fb: { 1: 'Mal 3,6 ist der Weg von m/s nach km/h.', 2: '60 wäre für Minuten und Stunden.', 3: 'Das wäre km → m, aber die Stunde fehlt.' }, err: { 1: 'kmhfalsch' }, ex: '$1 [m/s] = 3,6 [km/h]$ → km/h : 3,6 = m/s.' },
  { id: 'B1-19', type: 'cloze', skills: ['beschl', 'formel'], q: 'Ergänze:', text: 'Die Beschleunigung ist die Änderung der [1] pro [2].', blanks: [{ acc: ['geschwindigkeit', 'geschwindigkeiten'] }, { acc: ['zeit', 'zeiteinheit', 'sekunde', 'zeitspanne', 'δt', 'dt'] }], ex: 'Beschleunigung = Änderung der <b>Geschwindigkeit</b> pro <b>Zeit</b>.' },
  { id: 'B1-20', type: 'cloze', skills: ['delta'], q: 'Ergänze:', text: '$Δv$ berechnet man so: [1]geschwindigkeit minus [2]geschwindigkeit.', blanks: [{ acc: ['end', 'end-', 'endgeschwindigkeit', 'v2'] }, { acc: ['anfangs', 'anfang', 'anfangs-', 'start', 'anfangsgeschwindigkeit', 'v1'] }], ex: '$Δv = v₂ − v₁$ = Endgeschwindigkeit minus Anfangsgeschwindigkeit.' },
  { id: 'B1-21', type: 'mc', skills: ['einheit'], q: 'Was bedeutet $a = 5 [m/s²]$?', opts: ['Die Geschwindigkeit nimmt jede Sekunde um 5 m/s zu.', 'Der Körper fährt mit 5 m/s.', 'Der Körper fährt 5 Sekunden lang.', 'Der Körper legt 5 m zurück.'], a: 0, fb: { 1: 'Das wäre eine Geschwindigkeit.', 2: 'Das wäre eine Zeit.', 3: 'Das wäre ein Weg.' }, ex: 'm/s² = pro Sekunde so viele m/s mehr.' },
  { id: 'B1-22', type: 'mc', skills: ['ortsfaktor'], q: 'Warum ist $g$ auf dem Mond kleiner als auf der Erde?', opts: ['Der Mond hat viel weniger Masse als die Erde.', 'Auf dem Mond gibt es keine Luft.', 'Der Mond ist weiter von der Sonne weg.', 'Auf dem Mond ist es kälter.'], a: 0, fb: { 1: 'Luft hat mit Gravitation nichts zu tun – sie bremst nur.', 2: 'Der Abstand zur Sonne bestimmt nicht das $g$ auf der Oberfläche.', 3: 'Temperatur hat mit Anziehung nichts zu tun.' }, ex: '$g$ hängt von Masse (und Größe) des Himmelskörpers ab. Der Mond hat etwa ein Achtzigstel der Erdmasse.', imp: true },
  { id: 'B1-23', type: 'tf', skills: ['ortsfaktor'], q: 'Auf dem Mond gibt es keine Schwerkraft, weil es dort keine Luft gibt.', a: false, ex: 'Auf dem Mond gibt es Schwerkraft ($g = 1,62 [m/s²]$) – sonst würden die Astronauten wegschweben. Luft hat mit Gravitation nichts zu tun.' },
  { id: 'B1-24', type: 'mc', skills: ['beschl'], q: 'Ein Fahrrad bremst. Was gilt für die Beschleunigung?', opts: ['Sie ist negativ.', 'Sie ist null.', 'Sie ist positiv.', 'Beim Bremsen gibt es keine Beschleunigung.'], a: 0, fb: { 1: 'Die Geschwindigkeit ändert sich – also ist $a$ nicht null.', 2: 'Die Geschwindigkeit wird kleiner → Δv negativ → $a$ negativ.', 3: 'Auch Bremsen ist eine Geschwindigkeitsänderung.' }, err: { 2: 'vorz' }, ex: 'Langsamer werden → $Δv < 0$ → $a < 0$.' },
  { id: 'B1-25', type: 'mc', skills: ['ortsfaktor', 'beschl'], q: 'Was ist der Unterschied zwischen $a$ und $g$?', opts: ['$a$ ist jede Beschleunigung, $g$ ist die Fallbeschleunigung an einem bestimmten Ort.', '$a$ und $g$ sind immer gleich groß.', '$g$ ist eine Geschwindigkeit, $a$ eine Beschleunigung.', '$a$ gibt es nur bei Autos, $g$ nur auf der Erde.'], a: 0, fb: { 1: 'Ein Auto kann mit 3 m/s² beschleunigen – das hat mit $g$ nichts zu tun.', 2: 'Beide sind Beschleunigungen (m/s²).', 3: '$g$ gibt es auf jedem Himmelskörper, $a$ bei jeder Bewegung.' }, ex: '$g$ ist ein besonderes $a$: das beim freien Fall. Gleiche Formel: $g = {Δv|Δt}$.', imp: true },
  { id: 'B1-26', type: 'match', skills: ['einheit'], q: 'Ordne jeder Größe ihre Einheit zu.', rows: [['Geschwindigkeit $v$', 'm/s'], ['Beschleunigung $a$', 'm/s²'], ['Zeit $Δt$', 's'], ['Masse $m$', 'kg'], ['Gewichtskraft $F_G$', 'N']], choices: ['m/s', 'm/s²', 's', 'kg', 'N', 'm'], ex: '$v$: m/s · $a$: m/s² · $t$: s · $m$: kg · $F_G$: N' },
  { id: 'B1-27', type: 'match', skills: ['formel', 'delta'], q: 'Was bedeuten die Zeichen?', rows: [['$a$', 'Beschleunigung'], ['$Δv$', 'Geschwindigkeitsänderung'], ['$Δt$', 'Zeitspanne'], ['$g$', 'Ortsfaktor']], choices: ['Beschleunigung', 'Geschwindigkeitsänderung', 'Zeitspanne', 'Ortsfaktor', 'Gewichtskraft', 'Weg'], ex: '$a$ = Beschleunigung · $Δv$ = Geschwindigkeitsänderung · $Δt$ = Zeitspanne · $g$ = Ortsfaktor' },
  { id: 'B1-28', type: 'tf', skills: ['umrechnen'], q: '36 km/h sind 10 m/s.', a: true, ex: '$36 : 3,6 = 10$ ✓' },
  { id: 'B1-29', type: 'mc', skills: ['messreihe'], q: 'Warum bildet man bei einer Messreihe den Mittelwert?', opts: ['Messungen haben kleine Fehler – der Mittelwert gleicht sie aus.', 'Damit man weniger rechnen muss.', 'Weil der größte Wert immer falsch ist.', 'Weil nur der erste Wert zählt.'], a: 0, fb: { 1: 'Man rechnet sogar mehr – aber das Ergebnis wird genauer.', 2: 'Kein Wert ist automatisch falsch.', 3: 'Alle Werte zählen gleich.' }, ex: 'Jede Messung ist etwas ungenau. Der Mittelwert ist genauer als eine einzelne Messung.' },
  { id: 'B1-30', type: 'tf', skills: ['messung', 'ortsfaktor'], q: '„Keine Atmosphäre" bedeutet: kein Luftwiderstand. Die gemessene Beschleunigung ist dann genau $g$.', a: true, imp: true, ex: 'Ohne Luft wirkt nur die Gravitation → freier Fall → $a = g$.' },
  { id: 'B1-31', type: 'explain', skills: ['beschl'], q: 'Erkläre in eigenen Worten: Was ist Beschleunigung?', keys: [{ l: 'Geschwindigkeit', re: 'geschwind|tempo|schnell' }, { l: 'ändert sich (schneller oder langsamer)', re: 'änder|aender|zunimm|abnimm|schneller|langsamer|zunahme|wächst|waechst|größer|groesser|kleiner' }, { l: 'pro Zeit / pro Sekunde', re: 'zeit|sekunde|pro s|je s|Δt|dt' }], model: 'Beschleunigung gibt an, wie stark sich die Geschwindigkeit pro Zeit ändert: $a = {Δv|Δt}$, Einheit m/s².' },
  { id: 'B1-32', type: 'explain', skills: ['ortsfaktor'], q: 'Erkläre in eigenen Worten: Was ist der Ortsfaktor $g$?', keys: [{ l: 'Fallbeschleunigung / Beschleunigung beim Fallen', re: 'beschleunig|fall' }, { l: 'hängt vom Ort (Himmelskörper) ab', re: 'ort|planet|himmelsk|mond|erde|jupiter|mars' }, { l: 'Wert oder Einheit (9,81 · m/s² · N/kg)', re: '9[,.]8|m/s|n/kg|newton' }], model: 'Der Ortsfaktor $g$ ist die Fallbeschleunigung an einem Ort. Er gibt an, wie stark ein Himmelskörper anzieht – auf der Erde $9,81 [m/s²]$ (= 9,81 N/kg), auf dem Mond 1,62 m/s².' },
];

/* ---------- Fragenbank Level 3 (Klassenarbeit, statisch) ---------- */
const BANK3 = [
  { id: 'B3-01', type: 'mc', skills: ['ortsfaktor', 'messung'], q: 'Lisa sagt: „Je schwerer der Stein, desto größer ist das gemessene $g$." Stimmt das (ohne Luft)?', opts: ['Nein – $g$ hängt nur vom Ort ab, nicht vom Stein.', 'Ja – schwere Steine fallen schneller.', 'Ja – aber nur auf dem Jupiter.', 'Nein – leichte Steine fallen schneller.'], a: 0, fb: { 1: 'Ohne Luft fallen schwere und leichte Steine gleich schnell.', 2: 'Auch auf dem Jupiter fallen alle Körper gleich schnell.', 3: 'Ohne Luft fallen alle gleich schnell.' }, ex: '$g$ ist eine Eigenschaft des Ortes (Himmelskörpers), nicht des fallenden Körpers.' },
  { id: 'B3-02', type: 'mc', skills: ['messung'], q: 'Warum ist die Angabe „keine Atmosphäre" für die Messung wichtig?', opts: ['Ohne Luft gibt es keinen Luftwiderstand – der Stein fällt frei, seine Beschleunigung ist genau $g$.', 'Ohne Luft gibt es keine Schwerkraft.', 'Ohne Luft ist der Stein leichter.', 'Ohne Luft misst das Gerät die Temperatur genauer.'], a: 0, fb: { 1: 'Schwerkraft hat mit Luft nichts zu tun.', 2: 'Die Masse ändert sich nicht.', 3: 'Die Temperatur spielt keine Rolle.' }, ex: 'Mit Luft würde der Luftwiderstand bremsen – dann wäre die gemessene Beschleunigung kleiner als $g$.', imp: true },
  { id: 'B3-03', type: 'mc', skills: ['messreihe'], q: 'Drei Messungen ergeben $3,6$, $3,8$ und $3,7 [m/s²]$. Welche Aussage ist am besten?', opts: ['Mittelwert 3,7 m/s² → passt zum Mars (3,71 m/s²).', 'Nur die erste Messung zählt: 3,6 m/s².', 'Der größte Wert zählt: 3,8 m/s².', 'Die Werte sind verschieden, also ist die Messung unbrauchbar.'], a: 0, fb: { 1: 'Alle Messungen zählen – darum Mittelwert.', 2: 'Alle Messungen zählen – darum Mittelwert.', 3: 'Kleine Abweichungen sind normal. Dafür gibt es den Mittelwert.' }, ex: '${3,6 + 3,8 + 3,7|3} = 3,7 [m/s²]$ ≈ Mars.' },
  { id: 'B3-04', type: 'mc', skills: ['ortsfaktor', 'messung'], q: 'Max misst auf der Erde (mit Luft) für einen Tischtennisball nur $8,9 [m/s²]$. Warum weniger als 9,81?', opts: ['Der Luftwiderstand bremst den leichten Ball.', 'Der Ball ist zu leicht für die Schwerkraft.', 'Auf der Erde ist $g$ manchmal kleiner.', 'Max hat bestimmt falsch gemessen.'], a: 0, fb: { 1: 'Die Schwerkraft wirkt auf jeden Körper.', 2: '$g$ ist auf der Erde (fast) überall 9,81 m/s².', 3: 'Die Messung passt gut zu Luftwiderstand.' }, ex: 'Mit Luft wird ein leichter Ball gebremst → gemessenes $a$ < $g$.' },
  { id: 'B3-05', type: 'mc', skills: ['messung'], q: 'Warum misst das Gerät die Geschwindigkeit an <b>zwei</b> Stellen?', opts: ['Um die Geschwindigkeitsänderung $Δv = v₂ − v₁$ zu bestimmen.', 'Damit die Messung doppelt so genau ist.', 'Weil der Stein zweimal fällt.', 'Um die Masse des Steins zu bestimmen.'], a: 0, fb: { 1: 'Es geht nicht um Genauigkeit, sondern um die Änderung.', 2: 'Der Stein fällt nur einmal.', 3: 'Die Masse lässt sich so nicht bestimmen – und man braucht sie auch nicht.' }, ex: 'Beschleunigung braucht eine Änderung: davor ($v₁$) und danach ($v₂$).' },
  { id: 'B3-06', type: 'mc', skills: ['messreihe'], q: 'Eine Messreihe ergibt im Mittel $11,3 [m/s²]$. Vergleichswerte: Mond 1,62 · Mars 3,71 · Jupiter 24,79 m/s². Was schreibst du?', opts: ['Sie passt zu keinem der angegebenen Himmelskörper.', 'Mars – das ist der mittlere Wert.', 'Jupiter – der Wert ist ungefähr halb so groß.', 'Mond – irgendeiner muss es ja sein.'], a: 0, fb: { 1: '3,71 ist viel kleiner als 11,3. Nicht raten, sondern vergleichen!', 2: 'Halb so groß ist kein Treffer.', 3: 'Raten bringt keine Punkte. Wenn nichts passt, schreib das hin.' }, err: { 1: 'zuord', 2: 'zuord', 3: 'zuord' }, ex: '11,3 liegt weit weg von 1,62, 3,71 und 24,79 → passt zu keinem. (Das ist genau Messreihe 2 aus deinem Arbeitsblatt.)', imp: true },
  { id: 'B3-07', type: 'mc', skills: ['delta', 'messung'], q: 'Ein Stein tritt mit $0,4 [m/s]$ ins Messgerät ein. Darf man $g = {v₂|Δt}$ rechnen?', opts: ['Nein – weil $v₁ ≠ 0$ ist, muss man $Δv = v₂ − v₁$ nehmen.', 'Ja – $v₁$ ist so klein, das ist egal.', 'Ja – im Messgerät zählt nur $v₂$.', 'Nein – man muss $v₁ + v₂$ nehmen.'], a: 0, fb: { 1: 'Auch kleine Werte machen das Ergebnis falsch – und kosten Punkte.', 2: 'Es zählt die Änderung von $v₁$ auf $v₂$.', 3: 'Δ ist eine Differenz, keine Summe.' }, err: { 1: 'v1', 2: 'v1', 3: 'summe' }, ex: 'Immer $Δv = v₂ − v₁$. Nur wenn $v₁ = 0$ ist, gilt $Δv = v₂$.', imp: true },
  { id: 'B3-08', type: 'mc', skills: ['gewicht', 'ortsfaktor'], q: 'Ein Stein hat auf der Erde die Gewichtskraft 19,62 N. Wie groß ist sie auf dem Mond?', opts: ['3,24 N', '19,62 N', '2 N', '120 N'], a: 0, fb: { 1: 'Die Gewichtskraft hängt von $g$ ab – auf dem Mond ist sie kleiner.', 2: '2 kg ist die Masse, nicht die Gewichtskraft auf dem Mond.', 3: 'Auf dem Mond ist $g$ kleiner, nicht größer.' }, ex: 'Masse: $19,62 : 9,81 = 2 [kg]$. Mond: $F_G = 2 [kg] · 1,62 [N/kg] = 3,24 [N]$.' },
  { id: 'B3-09', type: 'explain', skills: ['messung'], q: 'Erkläre: Warum kann man den Ortsfaktor durch einen Fallversuch bestimmen?', keys: [{ l: 'Körper fällt frei / ohne Luftwiderstand', re: 'frei|luft|atmosph|widerstand' }, { l: 'Beschleunigung ist dann genau g', re: 'beschleunig|a ?= ?g|gleich g' }, { l: 'Δv und Δt messen: g = Δv / Δt', re: 'Δv|dv|geschwind|zeit|Δt|dt' }], model: 'Ein frei fallender Körper (ohne Luftwiderstand) beschleunigt genau mit $g$. Misst man, um wie viel er in einer bestimmten Zeit schneller wird, erhält man $g = {Δv|Δt}$.' },
  { id: 'B3-10', type: 'explain', skills: ['ortsfaktor'], q: 'Erkläre: Warum ist $g$ auf dem Jupiter viel größer als auf dem Mond?', keys: [{ l: 'Masse des Himmelskörpers', re: 'masse|schwer' }, { l: 'Jupiter hat viel mehr → stärkere Anziehung', re: 'mehr|größer|groesser|stärker|staerker|viel' }], model: 'Jupiter hat sehr viel mehr Masse als der Mond. Je mehr Masse ein Himmelskörper hat, desto stärker zieht er an – desto größer ist $g$.' },
];

/* ---------- Einheiten-Blitz (Phase 3) ---------- */
const UNITS = [
  { id: 'U1', type: 'mc', skills: ['einheit'], q: 'Einheit der Geschwindigkeit $v$?', opts: ['m/s', 'm/s²', 'N', 'kg'], a: 0 },
  { id: 'U2', type: 'mc', skills: ['einheit'], q: 'Einheit der Beschleunigung $a$?', opts: ['m/s²', 'm/s', 's', 'N'], a: 0 },
  { id: 'U3', type: 'mc', skills: ['einheit'], q: 'Einheit der Zeitspanne $Δt$?', opts: ['s', 'm/s', 'm', 'm/s²'], a: 0 },
  { id: 'U4', type: 'mc', skills: ['einheit', 'ortsfaktor'], q: 'Einheit des Ortsfaktors $g$?', opts: ['m/s² (oder N/kg)', 'm/s', 'kg', 'N'], a: 0 },
  { id: 'U5', type: 'mc', skills: ['einheit', 'gewicht'], q: 'Einheit der Gewichtskraft $F_G$?', opts: ['N (Newton)', 'kg', 'm/s²', 'N/kg'], a: 0 },
  { id: 'U6', type: 'mc', skills: ['einheit'], q: 'Einheit der Masse $m$?', opts: ['kg', 'N', 'm', 'm/s'], a: 0 },
  { id: 'U7', type: 'mc', skills: ['einheit', 'delta'], q: 'Einheit der Geschwindigkeitsänderung $Δv$?', opts: ['m/s', 'm/s²', 's', 'N'], a: 0 },
  { id: 'U8', type: 'mc', skills: ['einheit', 'umrechnen'], q: '$1 [m/s]$ sind …', opts: ['3,6 km/h', '36 km/h', '0,36 km/h', '60 km/h'], a: 0 },
];
const ORDER6 = { id: 'O6', type: 'order', skills: ['formel'], q: 'Bring die 6 Schritte beim Rechnen in die richtige Reihenfolge. Tippe sie nacheinander an.', items: ['Gegeben', 'Gesucht', 'Formel', 'Einsetzen', 'Rechnen', 'Ergebnis mit Einheit'], ex: 'Gegeben – Gesucht – Formel – Einsetzen – Rechnen – Ergebnis (mit Einheit, doppelt unterstrichen).' };
const CLOZE3 = [
  { id: 'C3-1', type: 'cloze', skills: ['ortsfaktor'], q: 'Ergänze:', text: 'Ohne Luft fallen alle Körper gleich [1]. Ihre Beschleunigung ist der Ortsfaktor [2].', blanks: [{ acc: ['schnell'] }, { acc: ['g'] }], ex: 'Ohne Luft fallen alle Körper gleich <b>schnell</b>. Ihre Beschleunigung ist der Ortsfaktor <b>g</b>.' },
  { id: 'C3-2', type: 'cloze', skills: ['gewicht'], q: 'Ergänze:', text: 'Die [1] eines Körpers ist überall gleich. Die [2] hängt vom Ortsfaktor ab.', blanks: [{ acc: ['masse'] }, { acc: ['gewichtskraft', 'gewicht', 'schwerkraft', 'kraft'] }], ex: 'Die <b>Masse</b> ist überall gleich. Die <b>Gewichtskraft</b> $F_G = m · g$ hängt vom Ortsfaktor ab.' },
];

/* ---------- Prüfungs-Aufgaben (Phase 6) ---------- */
const EXAM_THEORY = [
  { id: 'EX-T1', type: 'mc', skills: ['beschl'], q: 'Ein Motorrad fährt 3 Minuten lang gleichmäßig mit 90 km/h. Wie groß ist seine Beschleunigung in dieser Zeit?', opts: ['0 m/s²', '90 m/s²', '25 m/s²', '1,5 m/s²'], a: 0, ex: 'Gleichmäßig → keine Änderung → $a = 0$.' },
  { id: 'EX-T2', type: 'tf', skills: ['ortsfaktor'], q: 'Auf dem Mars fallen eine Feder und ein Hammer ohne Luft gleich schnell.', a: true, ex: 'Ohne Luft fallen alle Körper gleich schnell (mit $g$).' },
  { id: 'EX-T3', type: 'mc', skills: ['einheit', 'ortsfaktor'], q: 'Was bedeutet $g = 3,71 [m/s²]$ auf dem Mars?', opts: ['Ein fallender Körper wird jede Sekunde um 3,71 m/s schneller.', 'Ein Körper fällt mit 3,71 m/s.', 'Ein Körper fällt 3,71 s lang.', 'Ein Körper wiegt dort 3,71 kg.'], a: 0, ex: 'm/s² = pro Sekunde so viele m/s mehr.' },
  { id: 'EX-T4', type: 'mc', skills: ['delta'], q: 'Ein Ball rollt erst mit 6 m/s, dann mit 2 m/s. Wie groß ist $Δv$?', opts: ['−4 m/s', '4 m/s', '8 m/s', '−8 m/s'], a: 0, err: { 1: 'vorz', 2: 'summe', 3: 'summe' }, ex: 'Danach minus Davor: $2 − 6 = −4 [m/s]$.' },
  { id: 'EX-T5', type: 'tf', skills: ['gewicht'], q: 'Ein 5-kg-Rucksack hat auf dem Jupiter eine größere Masse als auf der Erde.', a: false, ex: 'Die Masse bleibt gleich; nur die Gewichtskraft ist größer.' },
  { id: 'EX-T6', type: 'mc', skills: ['ortsfaktor'], q: 'Wovon hängt der Ortsfaktor eines Himmelskörpers vor allem ab?', opts: ['Von seiner Masse (und Größe).', 'Von seiner Temperatur.', 'Von seiner Atmosphäre.', 'Von seiner Entfernung zur Sonne.'], a: 0, ex: 'Mehr Masse → stärkere Anziehung → größeres $g$.' },
  { id: 'EX-T7', type: 'mc', skills: ['messung'], q: 'Welche Angabe brauchst du <b>nicht</b>, um $g$ mit einem Messgerät zu bestimmen?', opts: ['Das Volumen des Körpers', 'Die Geschwindigkeit beim Eintritt', 'Die Geschwindigkeit beim Austritt', 'Die Zeit im Messgerät'], a: 0, ex: '$g = {v₂ − v₁|Δt}$ – kein Volumen.' },
  { id: 'EX-T8', type: 'mc', skills: ['umrechnen'], q: 'Wie viel sind 54 km/h in m/s?', opts: ['15 m/s', '194,4 m/s', '5,4 m/s', '54 m/s'], a: 0, err: { 1: 'kmhfalsch', 3: 'kmh' }, ex: '$54 : 3,6 = 15$' },
  { id: 'EX-T9', type: 'tf', skills: ['beschl'], q: 'Ein Körper kann gleichzeitig eine kleine Geschwindigkeit und eine große Beschleunigung haben.', a: true, ex: 'Zum Beispiel eine Rakete beim Start.' },
  { id: 'EX-T10', type: 'mc', skills: ['formel'], q: 'Dieselbe Geschwindigkeitsänderung geschieht in der halben Zeit. Was passiert mit $a$?', opts: ['$a$ wird doppelt so groß.', '$a$ wird halb so groß.', '$a$ bleibt gleich.', '$a$ wird viermal so groß.'], a: 0, ex: '$a = {Δv|Δt}$: kleinerer Nenner → größeres $a$. Halbe Zeit → doppelte Beschleunigung.' },
  { id: 'EX-T11', type: 'mc', skills: ['messreihe'], q: 'Messungen ergaben $g₁ = 9,6$, $g₂ = 10,0$ und $g₃ = 9,8 [m/s²]$. Wie groß ist der Mittelwert?', opts: ['9,8 m/s²', '29,4 m/s²', '10,0 m/s²', '9,6 m/s²'], a: 0, err: { 1: 'mittel', 2: 'mittel', 3: 'mittel' }, ex: '${9,6 + 10,0 + 9,8|3} = {29,4|3} = 9,8 [m/s²]$' },
  { id: 'EX-T12', type: 'tf', skills: ['einheit', 'ortsfaktor'], q: '$1 [N/kg]$ ist dasselbe wie $1 [m/s²]$.', a: true, ex: 'Darum kann man $g$ in N/kg oder m/s² angeben.' },
  { id: 'EX-T13', type: 'mc', skills: ['beschl'], q: 'Ein Aufzug fährt an: in 2 s von 0 auf 3 m/s. Danach fährt er 10 s gleichmäßig. Wann ist seine Beschleunigung größer?', opts: ['In den ersten 2 Sekunden.', 'In den 10 Sekunden danach.', 'Immer gleich.', 'Er beschleunigt gar nicht.'], a: 0, ex: 'Beim Anfahren ändert sich $v$ (1,5 m/s²), danach nicht mehr (0 m/s²).' },
  { id: 'EX-T14', type: 'mc', skills: ['gewicht'], q: 'Auf welchem Himmelskörper hat derselbe Körper die größte Gewichtskraft?', opts: ['Jupiter', 'Erde', 'Mars', 'Mond'], a: 0, noShuffle: true, ex: '$F_G = m · g$ – Jupiter hat das größte $g$.' },
];
const EXAM_FORM = [
  { id: 'EX-F1', type: 'formula', skills: ['formel'], q: 'Schreibe die Formel für die Beschleunigung auf.', f: 'a' },
  { id: 'EX-F2', type: 'mc', skills: ['einheit'], q: 'Welche Einheit hat die Beschleunigung?', opts: ['m/s²', 'm/s', 'N', 's'], a: 0, ex: 'm/s².' },
  { id: 'EX-F3', type: 'mc', skills: ['einheit', 'ortsfaktor'], q: 'Welche zwei Einheiten sind für $g$ richtig?', opts: ['m/s² und N/kg', 'm/s und N', 'kg und N', 'm/s und km/h'], a: 0, ex: 'm/s² und N/kg – das ist dasselbe.' },
  { id: 'EX-F4', type: 'formula', skills: ['gewicht'], q: 'Schreibe die Formel für die Gewichtskraft auf.', f: 'fg' },
  { id: 'EX-F5', type: 'formula', skills: ['delta'], q: 'Schreibe die Formel für die Geschwindigkeitsänderung auf.', f: 'dv' },
];
const EXAM_REASON = [
  { id: 'EX-R1', type: 'mc', skills: ['ortsfaktor'], q: 'Begründe: Warum kommen auf dem Mond Hammer und Feder gleichzeitig unten an?', opts: ['Ohne Luft gibt es keinen Luftwiderstand – alle Körper beschleunigen gleich mit $g$.', 'Auf dem Mond gibt es keine Schwerkraft.', 'Der Hammer ist auf dem Mond leichter als die Feder.', 'Der Mond dreht sich zu langsam.'], a: 0, ex: 'Ohne Luftwiderstand fallen alle Körper gleich.' },
  { id: 'EX-R2', type: 'mc', skills: ['messreihe'], q: 'Begründe: Warum bildet man bei einer Messreihe den Mittelwert?', opts: ['Einzelne Messungen sind ungenau – der Mittelwert gleicht kleine Fehler aus.', 'Damit das Ergebnis größer wird.', 'Weil man nur so Planeten zuordnen darf.', 'Weil die erste Messung immer falsch ist.'], a: 0, ex: 'Der Mittelwert gleicht zufällige Messfehler aus.' },
  { id: 'EX-R3', type: 'mc', skills: ['ortsfaktor'], q: 'Begründe: Warum ist $g$ auf dem Jupiter größer als auf der Erde?', opts: ['Jupiter hat viel mehr Masse und zieht deshalb stärker an.', 'Jupiter ist weiter von der Sonne entfernt.', 'Auf dem Jupiter gibt es mehr Luft.', 'Auf dem Jupiter ist es kälter.'], a: 0, ex: 'Mehr Masse → stärkere Anziehung.' },
  { id: 'EX-R4', type: 'mc', skills: ['messung'], q: 'Begründe: Warum braucht man für $g$ die Masse des fallenden Körpers nicht?', opts: ['Ohne Luft fallen alle Körper gleich schnell – $g$ hängt nur vom Ort ab.', 'Weil die Masse immer 1 kg ist.', 'Weil man die Masse nicht messen kann.', 'Weil die Masse schon in $Δt$ steckt.'], a: 0, ex: '$g$ ist eine Eigenschaft des Ortes.' },
  { id: 'EX-R5', type: 'mc', skills: ['delta', 'messung'], q: 'Begründe: Warum darf man im Messversuch nicht einfach $g = {v₂|Δt}$ rechnen?', opts: ['Der Körper hat beim Eintritt schon die Geschwindigkeit $v₁$ – es zählt nur die Änderung $v₂ − v₁$.', 'Weil $v₂$ immer zu klein ist.', 'Weil man $v₁$ und $v₂$ addieren muss.', 'Doch, das darf man immer.'], a: 0, err: { 1: 'v1', 2: 'summe', 3: 'v1' }, ex: 'Beschleunigung = Änderung pro Zeit.' },
];

/* ---------- Karteikarten ---------- */
const CARDS = [
  { id: 'K01', f: 'Was ist Geschwindigkeit?', b: 'Wie viel Weg man pro Zeit zurücklegt. $v = {s|t}$, Einheit m/s.', sk: 'geschw' },
  { id: 'K02', f: 'Was bedeutet 1 m/s?', b: 'In jeder Sekunde 1 Meter.', sk: 'geschw' },
  { id: 'K03', f: 'Was ist Beschleunigung?', b: 'Wie stark sich die Geschwindigkeit pro Zeit ändert. $a = {Δv|Δt}$', sk: 'beschl', imp: true },
  { id: 'K04', f: 'Unterschied Geschwindigkeit ↔ Beschleunigung?', b: '$v$: wie schnell man gerade ist. $a$: wie schnell sich $v$ ändert. Konstant 130 km/h → $a = 0$.', sk: 'beschl', imp: true },
  { id: 'K05', f: 'Was bedeutet Δ (Delta)?', b: 'Änderung: Endwert minus Anfangswert – „Danach minus Davor".', sk: 'delta' },
  { id: 'K06', f: 'Formel für Δv?', b: '$Δv = v₂ − v₁$', sk: 'delta', imp: true },
  { id: 'K07', f: 'Formel für die Beschleunigung?', b: '$a = {Δv|Δt}$', sk: 'formel', imp: true },
  { id: 'K08', f: 'Einheit der Beschleunigung?', b: 'm/s² – „Meter pro Sekunde pro Sekunde".', sk: 'einheit', imp: true },
  { id: 'K09', f: 'Was bedeutet $a = 2 [m/s²]$?', b: 'Jede Sekunde wird man um 2 m/s schneller.', sk: 'einheit' },
  { id: 'K10', f: 'km/h → m/s?', b: 'Durch 3,6 teilen. (100 km/h ≈ 27,8 m/s)', sk: 'umrechnen', imp: true },
  { id: 'K11', f: 'm/s → km/h?', b: 'Mal 3,6. (10 m/s = 36 km/h)', sk: 'umrechnen' },
  { id: 'K12', f: 'Was ist der Ortsfaktor $g$?', b: 'Die Fallbeschleunigung an einem Ort (wie stark ein Himmelskörper anzieht). $g = {Δv|Δt}$, Einheit m/s² oder N/kg.', sk: 'ortsfaktor', imp: true },
  { id: 'K13', f: '$g$ auf der Erde?', b: '≈ 9,81 m/s² (= 9,81 N/kg)', sk: 'ortsfaktor' },
  { id: 'K14', f: '$g$ auf Mond, Mars, Jupiter?', b: 'Mond 1,62 · Mars 3,71 · Jupiter 24,79 m/s²', sk: 'ortsfaktor' },
  { id: 'K15', f: 'Warum ist $g$ auf Himmelskörpern verschieden?', b: 'Sie haben verschieden viel Masse (und sind verschieden groß). Mehr Masse → stärkere Anziehung.', sk: 'ortsfaktor' },
  { id: 'K16', f: 'Fällt ein schwerer Stein schneller als ein leichter (ohne Luft)?', b: 'Nein! Ohne Luft fallen alle Körper gleich schnell (Hammer und Feder auf dem Mond).', sk: 'ortsfaktor', imp: true },
  { id: 'K17', f: 'Warum ist „keine Atmosphäre" wichtig?', b: 'Kein Luftwiderstand → freier Fall → gemessene Beschleunigung = $g$.', sk: 'messung' },
  { id: 'K18', f: 'Unterschied $a$ und $g$?', b: '$a$: jede Beschleunigung. $g$: die Beschleunigung beim freien Fall an einem bestimmten Ort.', sk: 'ortsfaktor' },
  { id: 'K19', f: 'Formel für die Gewichtskraft?', b: '$F_G = m · g$ (N = kg · N/kg)', sk: 'gewicht', imp: true },
  { id: 'K20', f: 'Masse oder Gewichtskraft – was ändert sich auf dem Mond?', b: 'Die Masse (kg) bleibt gleich, die Gewichtskraft (N) wird kleiner.', sk: 'gewicht' },
  { id: 'K21', f: 'Roboter-Aufgabe: Was misst das Gerät zusätzlich zu $v₁$ und $v₂$?', b: 'Die Zeit $Δt$ zwischen Eintritt und Austritt (Fallzeit).', sk: 'messung', imp: true },
  { id: 'K22', f: 'Formel im Messversuch?', b: '$g = {v₂ − v₁|Δt}$', sk: 'messung', imp: true },
  { id: 'K23', f: 'Welche Angaben sind beim Messversuch Ablenkung?', b: 'Masse, Volumen, Temperatur, Länge des Geräts.', sk: 'messung' },
  { id: 'K24', f: 'Wie wertet man eine Messreihe aus?', b: 'Für jede Messung $g = {Δv|Δt}$ → Mittelwert → mit den Tabellenwerten vergleichen.', sk: 'messreihe' },
  { id: 'K25', f: 'Was, wenn keine Messreihe zu einem Planeten passt?', b: 'Ausdrücklich hinschreiben: „passt zu keinem der angegebenen Himmelskörper".', sk: 'messreihe', imp: true },
  { id: 'K26', f: 'Die 6 Schritte beim Rechnen?', b: 'Gegeben – Gesucht – Formel – Einsetzen – Rechnen – Ergebnis mit Einheit.', sk: 'formel' },
  { id: 'K27', f: 'Formeldreieck: $Δv$ = ?', b: '$Δv = a · Δt$', sk: 'umstellen' },
  { id: 'K28', f: 'Formeldreieck: $Δt$ = ?', b: '$Δt = {Δv|a}$', sk: 'umstellen' },
  { id: 'K29', f: 'Bremsen: Welches Vorzeichen hat $a$?', b: 'Negativ – die Geschwindigkeit nimmt ab.', sk: 'beschl' },
  { id: 'K30', f: 'Wie berechnet man einen Mittelwert?', b: 'Alle Werte addieren, durch die Anzahl teilen.', sk: 'messreihe' },
  { id: 'K31', f: '1 N/kg = ?', b: '1 m/s² – darum hat $g$ zwei Einheiten.', sk: 'einheit' },
];

/* ---------- Rechnen Schritt für Schritt (Phase 4) ---------- */
const WORKED = [
  { id: 'W1', title: 'Musterlösung 1: Das Auto', task: 'Ein Auto beschleunigt in 8 s von 0 auf 100 km/h. Berechne die Beschleunigung.',
    steps: [
      ['Gegeben', '$v₁ = 0 [m/s]$ (aus dem Stand) · $v₂ = 100 [km/h] = 100 : 3,6 ≈ 27,8 [m/s]$ · $Δt = 8 [s]$', 'km/h sofort in m/s umrechnen!'],
      ['Gesucht', 'die Beschleunigung $a$', ''],
      ['Formel', '$a = {Δv|Δt}$ mit $Δv = v₂ − v₁$', ''],
      ['Einsetzen', '$a = {27,8 [m/s] − 0 [m/s]|8 [s]}$', 'Einheiten mitschreiben.'],
      ['Rechnen', '$Δv = 27,8 [m/s]$ → $27,8 : 8 ≈ 3,47$', 'Erst am Ende runden.'],
      ['Ergebnis', '$a ≈ 3,5 [m/s²]$', 'Antwortsatz: Das Auto wird jede Sekunde etwa 3,5 m/s schneller.'],
    ] },
  { id: 'W2', title: 'Musterlösung 2: Fallversuch mit Ablenkungen', task: 'Auf dem Planeten Kepler-X lässt ein Roboter eine Metallkugel (m = 0,4 kg) durch eine 75 cm lange Messröhre fallen. Es gibt keine Atmosphäre. Beim Eintritt ist die Kugel 0,6 m/s schnell, beim Austritt 2,4 m/s. Sie braucht 0,5 s durch die Röhre. Bestimme den Ortsfaktor.',
    steps: [
      ['Gegeben', '$v₁ = 0,6 [m/s]$ · $v₂ = 2,4 [m/s]$ · $Δt = 0,5 [s]$ <br><span class="small">Nicht nötig: <s>m = 0,4 kg</s>, <s>75 cm</s>. „Keine Atmosphäre" = freier Fall, also $a = g$.</span>', 'Ablenkungen durchstreichen.'],
      ['Gesucht', 'der Ortsfaktor $g$', ''],
      ['Formel', '$g = {Δv|Δt}$ mit $Δv = v₂ − v₁$', ''],
      ['Einsetzen', '$g = {2,4 [m/s] − 0,6 [m/s]|0,5 [s]}$', ''],
      ['Rechnen', '$Δv = 1,8 [m/s]$ → $1,8 : 0,5 = 3,6$', ''],
      ['Ergebnis', '$g = 3,6 [m/s²]$', 'Das passt am besten zum Mars (3,71 m/s²) – etwa 3 % Abweichung, das ist normale Messungenauigkeit.'],
    ] },
];
const GUIDED = [
  { id: 'G1', type: 'parts', guided: true, skills: ['formel', 'umrechnen'], title: 'Jetzt du: Das Motorrad',
    intro: '<div class="task"><p>Ein Motorrad beschleunigt in 5 s von 0 auf 72 km/h. Berechne die Beschleunigung.</p></div>',
    parts: [
      { plabel: '1. Gegeben', type: 'given', skills: ['umrechnen', 'delta'], q: 'Schreib die gegebenen Werte <b>in m/s und s</b> auf.', fields: [
        { label: '$v₁$ =', unit: 'm/s', a: 0, hint: '„aus dem Stand" heißt $v₁ = 0$.' },
        { label: '$v₂$ =', unit: 'm/s', a: 20, hint: '72 km/h in m/s: durch 3,6.', diag: [{ v: 72, t: 'kmh', m: '$v₂$ steht noch in km/h. Erst : 3,6!' }, { v: 259.2, t: 'kmhfalsch', m: '$v₂$: Mal statt geteilt. 72 : 3,6.' }] },
        { label: '$Δt$ =', unit: 's', a: 5 }] },
      { plabel: '2. Gesucht', type: 'mc', skills: ['beschl'], q: 'Was ist gesucht?', opts: ['die Beschleunigung $a$', 'die Geschwindigkeit $v$', 'die Zeit $Δt$', 'die Gewichtskraft $F_G$'], a: 0, noShuffle: true, ex: '„Berechne die Beschleunigung" → gesucht ist $a$.' },
      { plabel: '3. Formel', type: 'mc', skills: ['formel'], q: 'Welche Formel brauchst du?', opts: ['$a = {Δv|Δt}$', '$a = {Δt|Δv}$', '$a = Δv · Δt$', '$v = {s|t}$'], a: 0, err: { 1: 'kehr', 2: 'mal', 3: 'formel' }, ex: 'Beschleunigung = Änderung pro Zeit.' },
      { plabel: '4. Einsetzen', type: 'mc', skills: ['formel', 'umrechnen'], q: 'Welche Zeile ist richtig eingesetzt?', opts: ['$a = {20 [m/s] − 0 [m/s]|5 [s]}$', '$a = {72 [km/h]|5 [s]}$', '$a = {5 [s]|20 [m/s]}$', '$a = 20 [m/s] · 5 [s]$'], a: 0, fb: { 1: 'In km/h eingesetzt – erst in m/s umrechnen!', 2: 'Umgedreht: $Δv$ gehört nach oben.', 3: 'Malgenommen – es wird geteilt.' }, err: { 1: 'kmh', 2: 'kehr', 3: 'mal' }, ex: 'Werte in m/s und s, $Δv$ oben, $Δt$ unten.' },
      { plabel: '5. Rechnen', type: 'num', skills: ['delta'], q: 'Wie groß ist $Δv$?', label: '$Δv$ =', a: 20, unit: 'm/s', units: ['m/s', 'm/s²', 'km/h'], diag: [{ v: 72, t: 'kmh', m: 'Das ist noch km/h. In m/s: 20.' }] },
      { plabel: '6. Ergebnis', type: 'num', skills: ['formel', 'einheit'], q: 'Wie groß ist die Beschleunigung? Mit Einheit!', label: '$a$ =', a: 4, unit: 'm/s²', units: ['m/s', 'm/s²', 's', 'km/h'], diag: [{ v: 14.4, t: 'kmh', m: 'Mit km/h gerechnet. Nimm 20 m/s.' }, { v: 100, t: 'mal', m: 'Malgenommen – teilen!' }, { v: 0.25, t: 'kehr', m: 'Umgedreht: $20 : 5$.' }], sol: '$a = {20 [m/s]|5 [s]} = 4 [m/s²]$', mean: 'Das Motorrad wird jede Sekunde um 4 m/s schneller.' },
    ] },
  { id: 'G2', type: 'parts', guided: true, skills: ['messung', 'formel'], title: 'Jetzt du: Die Raumsonde',
    intro: '<div class="task"><p>Eine Raumsonde lässt auf einem fremden Himmelskörper einen Stein (m = 1,5 kg, V = 600 cm³) durch ein Messgerät fallen. Die Temperatur beträgt −170 °C, eine Atmosphäre gibt es nicht. Beim Eintritt ist der Stein 0,4 m/s schnell, beim Austritt 1,2 m/s. Er braucht 0,5 s durch das Gerät. Bestimme den Ortsfaktor und ordne ihn zu (Mond 1,62 · Mars 3,71 · Erde 9,81 m/s²).</p></div>',
    parts: [
      { plabel: '0. Sortieren', type: 'multi', skills: ['messung'], q: 'Welche Angaben brauchst du für $g$?', opts: ['m = 1,5 kg', 'V = 600 cm³', '−170 °C', 'keine Atmosphäre (Begründung: freier Fall)', '$v₁ = 0,4 [m/s]$', '$v₂ = 1,2 [m/s]$', '$Δt = 0,5 [s]$'], a: [3, 4, 5, 6], ex: 'Rechnen mit $v₁$, $v₂$, $Δt$. „Keine Atmosphäre" begründet, warum $a = g$ ist.' },
      { plabel: '1. Gegeben', type: 'given', skills: ['messung'], q: 'Trag die Werte ein, mit denen du rechnest.', fields: [{ label: '$v₁$ =', unit: 'm/s', a: 0.4 }, { label: '$v₂$ =', unit: 'm/s', a: 1.2 }, { label: '$Δt$ =', unit: 's', a: 0.5 }] },
      { plabel: '2. Formel', type: 'formula', skills: ['messung', 'formel'], q: 'Baue die Formel.', f: 'gdev' },
      { plabel: '3. Rechnen', type: 'num', skills: ['delta'], q: 'Berechne $Δv$.', label: '$Δv$ =', a: 0.8, unit: 'm/s', units: ['m/s', 'm/s²', 's'], diag: [{ v: 1.6, t: 'summe', m: 'Plus statt Minus.' }, { v: -0.8, t: 'vorz', m: 'Danach minus Davor: $1,2 − 0,4$.' }] },
      { plabel: '4. Ergebnis', type: 'num', skills: ['messung', 'formel'], q: 'Berechne $g$ – mit Einheit.', label: '$g$ =', a: 1.6, unit: 'm/s²', unitAlt: ['N/kg'], units: ['m/s', 'm/s²', 'N/kg', 'N'], diag: [{ v: 2.4, t: 'v1', m: '$v₂ : Δt$ – da fehlt $v₁$.' }, { v: 0.4, t: 'mal', m: 'Malgenommen: $0,8 · 0,5$. Es wird geteilt.' }, { v: 0.625, t: 'kehr', m: 'Umgedreht: $0,5 : 0,8$.' }, { v: 3.2, t: 'summe', m: 'Mit $v₁ + v₂$ gerechnet.' }], sol: '$g = {1,2 [m/s] − 0,4 [m/s]|0,5 [s]} = {0,8 [m/s]|0,5 [s]} = 1,6 [m/s²]$' },
      { plabel: '5. Zuordnen', type: 'mc', skills: ['messreihe'], q: 'Wo wurde gemessen?', opts: ['Mond (1,62)', 'Mars (3,71)', 'Erde (9,81)', 'Passt zu keinem'], a: 0, noShuffle: true, ex: '1,6 ≈ 1,62 → Mond.' },
    ] },
];

/* ---------- Arbeitsblatt (Phase 5) ---------- */
const SHEET = {
  t6: 'Ein Roboter bestimmt den Ortsfaktor auf einem fremden Planeten. Er lässt Steine durch ein Messgerät fallen. Das Gerät misst die Geschwindigkeit der Steine beim Eintritt und beim Austritt aus dem Messgerät.',
  t6a: 'a) Das Gerät kann eine weitere physikalische Größe messen und damit die Beschleunigung auf dem Planeten bestimmen. Gib an, welche Größe das Messgerät noch erfasst und wie es damit die Beschleunigung bestimmen kann (Formel).',
  t6b: 'b) Ein Stein der Masse 2 kg und dem Volumen V = 10 cm³ benötigt durch das 90 cm lange Messgerät 1,5 s. Beim Eintritt hat der Stein die Geschwindigkeit $v₁ = 0,2 [m/s]$. Beim Verlassen ist er $v₂ = 1,4 [m/s]$ schnell. Auf dem Planeten gibt es keine Atmosphäre und es herrscht eine Temperatur von 200 °C. Wie groß ist der Ortsfaktor auf dem Planeten?',
  t7: 'Die Gravitationskraft auf einen Körper hängt von den Eigenschaften des Planeten ab, auf dem sich der Körper befindet. Auf verschiedenen Planeten wurden Objekte fallen gelassen und dabei die Fallzeit und die Geschwindigkeitsänderung erfasst. Entscheiden Sie anhand einer Rechnung, welche Messreihe zu welchem Planeten passt.',
  series: [
    { dv: [2.5, 3.8, 7.2], dt: [1.6, 2.4, 4.3] },
    { dv: [1.2, 4.3, 8], dt: [0.1, 0.4, 0.7] },
    { dv: [2.4, 4.2, 12], dt: [0.1, 0.17, 0.48] },
  ],
};
