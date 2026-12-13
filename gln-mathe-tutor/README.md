# GLN Mathe Tutor – dein persönlicher Mathe-Lehrer für die Fachabi-GLN

Eine Lern-App für die Mathe-GLN der Fachoberschule (Wirtschaftsinformatik).
Sie arbeitet mit **deinen Originalaufgaben** aus

- ILA-Woche 3, S. 101–108
- Script Mathe, S. 109–113 (Flächen zwischen Graphen)
- Script Mathe, S. 114–119 (Integralrechnung im Sachzusammenhang)

und erklärt jedes Thema Schritt für Schritt. Verstehen kommt vor Auswendiglernen.

---

## 1. Sofort benutzen (ohne Installation)

Öffne den Link, den du im Chat bekommen hast. Die App läuft direkt im Browser,
auf iPhone, iPad, Laptop und PC. Dein Fortschritt wird **nur in diesem Browser**
gespeichert.

## 2. Auf dem eigenen Rechner starten

Du brauchst [Node.js](https://nodejs.org) (Version 20 oder neuer).

```bash
cd gln-mathe-tutor
npm install        # einmalig: lädt die Bausteine herunter
npm run dev        # startet die App
```

Dann im Browser öffnen: <http://localhost:5173>

**Auf dem Handy im gleichen WLAN:** `npm run dev -- --host` starten und die
angezeigte Adresse (z. B. `http://192.168.0.23:5173`) auf dem Handy öffnen.

## 3. Als App installieren (PWA, funktioniert auch offline)

```bash
npm run build      # erzeugt den fertigen Ordner dist/
npm run preview    # testet die fertige Version unter http://localhost:4173
```

Den Ordner `dist/` kannst du auf jeden statischen Webspace hochladen
(z. B. GitHub Pages, Netlify, eigener Server). Für die Installation braucht die
Seite **HTTPS** (oder `localhost`). Danach:

- **iPhone/iPad (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“
- **PC/Mac (Chrome/Edge):** Installieren-Symbol rechts in der Adressleiste

Nach dem ersten Öffnen funktioniert die App auch ohne Internet.
Hinweis: Über den Chat-Link (eingebettete Vorschau) ist keine Installation möglich –
dafür brauchst du eine eigene Adresse wie oben beschrieben.

---

## So lernst du mit der App

| Bereich | Wofür |
| --- | --- |
| **Dashboard** | Wie viel du schon kannst, Lernzeit, letzte Fehler und die **nächste empfohlene Aufgabe** |
| **Lernplan** | Reihenfolge für heute Abend (ca. 7 h, mit Pflicht-Blöcken, falls die Zeit knapp wird) |
| **Themen lernen** | 7 Module mit je 6 Phasen (siehe unten) |
| **Originalaufgaben** | Jede Aufgabe aus deinen Unterlagen: vorrechnen lassen, Schritt für Schritt lösen oder alleine lösen |
| **Übungen** | 13 Aufgabentypen mit immer neuen Zahlen (Ableiten, Integral, Fläche, Tangente, Winkel …) |
| **GLN-Prüfung** | Probeklausur mit Timer, Punkten, Musterlösungen und Notenschätzung |
| **Fehleranalyse** | Deine Fehler nach Typ sortiert, mit passenden Wiederholungsaufgaben |
| **Formelsammlung** | Alle Formeln auf einen Blick – für morgen früh |
| **Lernfortschritt** | Phasen, Lernzeit, Übungen, Prüfungen; Zurücksetzen |

### Die 6 Phasen jedes Themas

- **A – Verstehen:** einfache Erklärung mit Alltagsbeispielen, Graphen und Mini-Frage
- **B – Vorrechnen:** Originalaufgabe; zu jedem Schritt: Was machen wir? Warum? Welche Formel? Woher kommen die Zahlen? Was bedeutet das Ergebnis?
- **C – Mitmachen:** du rechnest Schritt für Schritt, die App prüft sofort. Tipps nur auf Wunsch. Nach 3 Fehlern kommt eine einfachere Erklärung.
- **D – Alleine:** eine weitere Originalaufgabe ohne Hilfe, danach Auswertung jedes Schritts
- **E – Neue Aufgabe:** ähnliche GLN-Aufgabe (nicht aus den Unterlagen)
- **F – Test:** 3 leichte, 3 mittlere, 2 GLN-Aufgaben – Lösungen erst nach dem Abgeben

### Eingabe-Tipps

- Komma oder Punkt: `4,5` oder `4.5`
- Brüche: `7/26`, Terme: `-1/12x^3 + x^2 - 3x` (Potenz mit `^`)
- Mehrere Lösungen mit Semikolon: `-2; 1`
- Einheiten darfst du mitschreiben (`9,42 m³`, `14,55°`) – sie werden ignoriert.
- Unter dem Eingabefeld steht „Ich lese: …“ – so siehst du, wie die App deinen Term versteht.

---

## Hinweise zu den Unterlagen

Unklare oder fehlerhafte Stellen in den Vorlagen wurden **nicht erfunden oder
verändert**, sondern in der App bei der jeweiligen Aufgabe als „Hinweis zur Vorlage“
markiert, unter anderem:

- ILA S. 101: Der Funktionsterm fehlt; der Graph ist nachgezeichnet, Werte sind abgelesen. „g“ statt „f“ ist ein Tippfehler.
- ILA Aufgabe 6b und 8.1.2: Tipp- bzw. Nummerierungsfehler im Aufgabentext.
- Script 1b: Das Tafelbild zeigt nur die erste Teilfläche (1,83 FE); die ganze Fläche ist 31/6 ≈ 5,17 FE.
- Script S. 116: In den Notizen steht 0,185x⁴ – richtig ist 0,1875x⁴.
- Wasserbecken: Die Notizen am Graphen (5,8 / 8,4 / 7,2 m³) stimmen nicht; die richtigen Werte stehen in der App.
- Pflanze: Die als „Falsch“ markierten Antworten sind abgedeckt und nicht lesbar.
- Rakete: Die Einheitenangabe im Script ist vertauscht (m/s gehört zur Änderungsrate).

Aufgaben, die **nicht** aus den Unterlagen stammen, sind deutlich als
„Neue Aufgabe“ bzw. „Original-Funktion, Frage ergänzt“ gekennzeichnet.

## Notenschätzung

Die Prüfungssimulation schätzt eine Note nach einem angenommenen Schlüssel
(ab 92 % → 1, 81 % → 2, 67 % → 3, 50 % → 4, 30 % → 5). Die App prüft nur
Endergebnisse. Deine Lehrkraft bewertet auch den Rechenweg und kann einen anderen
Schlüssel verwenden – die Schätzung **garantiert keine Note**.

## Datenschutz

- Keine Anmeldung, kein Server, keine kostenpflichtigen Dienste.
- Es werden **keine Daten** an fremde Server gesendet.
- Fortschritt, Fehler und Lernzeit liegen nur im `localStorage` deines Browsers.
  Löschen: *Lernfortschritt → Fortschritt zurücksetzen*.

---

## Qualitätssicherung (für Technik-Interessierte)

```bash
npm test                    # 29 Tests: Parser, Bewertung, alle Aufgaben, Generatoren
python3 verify/verify.py    # prüft alle Musterlösungen unabhängig mit SymPy
```

- `npm test` schreibt alle erwarteten Antworten nach `verify/answers.json`.
- `verify/verify.py` rechnet **229 Ergebnisse** (Zahlen, Nullstellen, Terme,
  Stammfunktionen) unabhängig aus den Originalfunktionen nach (`pip install sympy`).
- Jeder Übungsgenerator wird 400-mal mit Zufallszahlen erzeugt und numerisch
  gegengeprüft (Ableitung, Simpson-Integration, Nullstellen).
- Orientiertes Integral und Flächeninhalt werden überall getrennt behandelt.

### Technik

React 19, TypeScript, Vite, Tailwind CSS 4, KaTeX, eigene SVG-Funktionsgraphen
(mit Zoom und Tangenten-Regler), PWA (vite-plugin-pwa), localStorage.

```
src/
  data/tasks/ila.ts       ILA-Woche 3 (Originale + ergänzte Fragen)
  data/tasks/script.ts    Script S. 109–119
  data/tasks/neu.ts       neue GLN-Aufgaben (Phase E)
  data/modules.ts         7 Module: Erklärungen, Phasen, Tests
  data/generators.ts      Übungsgeneratoren (exakte Bruchrechnung)
  data/exam.ts            Prüfungsvarianten und Notenschlüssel
  lib/expr.ts, check.ts   Term-Parser, Bewertung, Fehlerklassifikation
  lib/store.ts            lokaler Speicher
  components/, pages/     Oberfläche
tests/                    Vitest
verify/verify.py          SymPy-Gegenprüfung
```
