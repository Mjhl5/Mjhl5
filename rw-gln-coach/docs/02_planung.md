# RW GLN Coach – Phase 2 bis 4: Auswertung, Lernstruktur, technische Planung

## Phase 2 – Vollständige Auswertung (Kurzfassung)
Alle Inhalte, Regeln, Formeln, Kontonummern und Prüfungen der Lösungen stehen in `01_materialanalyse.md`. Für die App gilt diese Gewichtung der Prüfungsrelevanz (1–5). Grundlage sind die Unterrichtshinweise, also „!! Für GLN und Prüfung“, und die FOS-Abschlussprüfungen 2014/2015:

| Thema | Gewicht | Begründung |
|---|---|---|
| 5.4 Fremdwährungsverbindlichkeiten, Imparitätsprinzip | 5 | Handnotiz „sehr wichtig“, FOS 2014 4.2–4.4, FOS 2015 4.2.2, sechs Übungsaufgaben |
| 5.2 Zeitliche Abgrenzung (2690/4890, ARAP/PRAP) | 5 | Aufgaben 308/309/312/313, FOS 2015 3.2 |
| 5.2 Rückstellungen | 4 | S. 12, FOS 2014 3.3/3.4 |
| 5.3.5 Forderungen | 4 | Nr. 349–352, Lehrer-LÖ |
| 5.3.4 Durchschnittsbewertung UV | 4 | S. 19/20, Nr. 344/345, FOS 2015 |
| 5.3.3 Bewertung AV (gemildertes NWP, Wertaufholung, Abschreibung) | 4 | Nr. 337–339 |
| 5.2.1 Soll-/Ist-Abgleich, Storno-/Korrekturbuchung | 3 | Aufgabenblatt, Aufgabe 312 |
| 5.3.1/5.3.2 Bewertungsgrundsätze HGB | 3 | Begründungsfragen in der Prüfung |
| 5.5 Bilanzgliederung, Rücklagen | 2 | Nr. 398/400 |
| 5.6 GuV-Gliederung (GKV/UKV) | 2 | Nr. 399/400 |
| 5.1 Aufstellung, Organe, Publizität | 2 | Theorie |

**Wissenslücken der Materialien und wie die App sie behandelt**
- **ARAP/PRAP (Skriptseiten fehlen):** wird mit allgemeinem Fachwissen und der FOS-Prüfung 2015 erklärt und als „Ergänzung“ gekennzeichnet.
- **Einzel- und Pauschalwertberichtigung:** werden nur im Text erwähnt. Die App erklärt sie kurz, stellt aber keine Prüfungsaufgaben dazu.
- **Disagio, Agio, Hypotheken:** werden nur als Beispiele genannt und erscheinen nur als Begriffskarte.
- **Widersprüche** (Größenklassen, GuV-Fassung, Anhang/Lagebericht): Die App zeigt beide Seiten und entscheidet nicht. Bei den Größenklassen wählst du in den Einstellungen, welche Version gilt.

## Phase 3 – Lernstruktur (Reihenfolge, Voraussetzungen)

```
Stufe A  Grundlagen ── G1 Bilanz & Bestandskonten → G2 Soll/Haben & Buchungssatz → G3 Erfolgskonten & GuV
                       → G4 Umsatzsteuer/Vorsteuer → G5 IKR & Kontonummern → G6 Stoffe (aufwandsorientiert), Privat
                       → G7 Abschreibungen → G8 Prozent, Dreisatz, Währung
Stufe B  LG 5 Teil 1 ─ 5.1 Jahresabschluss → 5.2.1 Soll/Ist → 5.2.2 Sonst. Ford./Verb. → 5.2.3 ARAP/PRAP → 5.2.4 Rückstellungen
Stufe C  Bewertung ─── 5.3.1 Grundsätze → 5.3.3 Anlagevermögen → 5.3.4 Umlaufvermögen → 5.3.5 Forderungen → 5.4 Schulden/Fremdwährung
Stufe D  Gliederung ── 5.5 Bilanz & Rücklagen → 5.6 GuV
Stufe E  Prüfungstraining (gemischt, GLN-Simulationen)
```
Ein Thema gilt als **beherrscht**, wenn die Trefferquote der letzten Versuche (gleitender Mittelwert) mindestens 80 % auf Stufe „schwer“ erreicht. Auf Stufe „leicht/mittel“ reichen 80 % zum Freischalten der nächsten Stufe.

## Phase 4 – Technische Planung

### Architektur (bewusst einfach, stabil, offline-fähig)
- **Eine Web-App ohne Server und ohne Framework.** Sie besteht aus HTML, CSS und reinem JavaScript in getrennten Modulen (`src/js/*.js`, globaler Namensraum `RW`). Ein kleines Build-Skript (`tools/build.mjs`) fügt alles zu **einer einzigen Datei** zusammen: `dist/RW-GLN-Coach.html`.
- **Zwei Wege zur Nutzung:**
  1. **Gehostet als claude.ai-Artifact** (privat, PC und Handy).
     - Speicherung über die `db`-Fähigkeit pro Person in `data/users/<id>/…`. Das ist geräteübergreifend und privat.
     - KI-Tutor über die `sample`-Fähigkeit. Es ist kein API-Schlüssel nötig.
     - Backups über `downloads`.
  2. **Offline-Datei:** Doppelklick unter Windows. Gespeichert wird im Browser (localStorage). Der Tutor läuft dann regelbasiert, ohne KI. Fortschritt lässt sich per Export/Import-Datei übertragen.
- **Datenschutz:** keine Konten, keine Tracker, keine externen Skripte, keine API-Schlüssel im Browser. Daten liegen nur in deinem Browser oder in deinem privaten Artifact-Speicher.

### Module
| Datei | Aufgabe |
|---|---|
| `core/util.js` | Runden (kaufmännisch), Geldformat, Zufall mit Seed, Datum |
| `core/accounts.js` | IKR-Kontenrahmen (Nummer, Name, Typ: aktiv/passiv/aufwand/ertrag/abschluss), Suche |
| `core/checker.js` | Buchungssatz-Prüfung (reihenfolgeunabhängig, Zeilen pro Konto zusammengefasst, Alternativlösungen, „keine Buchung“), Fehlerklassifikation, Zahlen- und Auswahlprüfung, Schlüsselwortbewertung |
| `core/generators.js` | Aufgabengeneratoren pro Thema und Schwierigkeit. Die Lösung wird aus den Regeln berechnet und nie geraten. |
| `core/srs.js` | Spaced Repetition (SM-2-Variante), Themen-Beherrschung, adaptive Schwierigkeit |
| `core/planner.js` | Dynamischer Lernplan bis zur GLN |
| `core/exam.js` | GLN-Simulation: Zusammenstellung, Zeit, Punkte, Notenschlüssel |
| `core/store.js` | Zustand, Migration, lokale Speicherung, Artifact-db-Sync, Export/Import |
| `core/tutor.js` | KI-Tutor (Systemprompt mit Lernstand und Unterrichtswissen) und Offline-Tutor |
| `content/*.js` | Themen (Erklärung, Regel, Beispiel, Übung, Verständnisfrage, Feynman-Begriffe), Originalaufgaben, Karten |
| `ui/*.js` | Ansichten: Dashboard, Grundlagen, LG 5, Aufgaben-Trainer, Buchungssatz-Trainer, Karten, Fehleranalyse, GLN, Tutor, Lernplan, Materialien, Einstellungen |

### Datenmodell (ein JSON-Zustand, versioniert)
```js
{ v: 1, updatedAt,
  settings: { theme, glnDate, minutesPerDay, daysPerWeek, gradeKey:[{grade:"1",min:92},…], sizeClasses:"skript" },
  days:   { "2026-11-26": { sec, right, wrong } },            // Lernzeit & Serie
  items:  { [itemId]: { reps, ease, interval, due, lapses, last } }, // Wiederholungsplan
  topics: { [topicId]: { score, attempts, right, level, last } },     // Beherrschung
  errors: [ { ts, task, topic, types:[…], given, expected } ],        // dauerhafte Fehlerhistorie (max. 1500)
  exams:  [ { ts, points, max, grade, perTopic, sec } ],
  feynman:{ [topicId]: { ts, text, coverage } },
  custom: { cards:[…], tasks:[…] } }                                  // eigene Erweiterungen
```

### Fehlerklassen (für die Fehleranalyse)
`seite` (Soll/Haben vertauscht) · `kontonummer` (eine Ziffer daneben, z. B. 6540/6940) · `konto` (falsches Konto) · `betrag` (Rechenfehler) · `ust` (Umsatzsteuer vergessen oder falsch) · `bruttonetto` · `fehlende_zeile` · `zu_viel` · `unausgeglichen` · `keine_buchung` (Buchung, obwohl keine nötig, oder umgekehrt) · `geschaeftsfall` (Fall nicht verstanden) · `prinzip` (Bewertungsprinzip falsch) · `formel` · `begriff`.

### Benutzeroberfläche
- Seitenleiste (Desktop) bzw. untere Navigationsleiste (Handy), hell/dunkel.
- Buchungssatz-Tabelle wie im Unterricht: Soll-Konto | Soll-Betrag | Haben-Konto | Haben-Betrag. Kontonummer mit Namensvorschlag.
- Jede Aufgabe hat eine Hinweis-Treppe: Hinweis 1 (Denkfrage) → Hinweis 2 (Konten) → Hinweis 3 (Rechenweg) → Lösung mit Erklärung. Danach wird die Aufgabe automatisch zur Wiederholung eingeplant.

## Update: Unterrichtsmodus (aktives Unterrichten)
Wunsch: Die App soll jedes Thema **beibringen**, nicht nur abfragen. Reihenfolge je Thema:
THEORIE VERSTEHEN → BEISPIELE SEHEN → GEMEINSAM ÜBEN → SELBSTSTÄNDIG ÜBEN → WISSENSTEST → WIEDERHOLEN → NÄCHSTES THEMA.

| Baustein | Datei | Aufgabe |
|---|---|---|
| Tafel-Lektionen | `src/js/content/lessons.js` | je Thema: Einstieg, Tafel-Schritte mit Zwischenfragen, Fachbegriffe, typische Fehler (auch aus deinen eigenen Blättern), 5 Erklärungsarten, Wissenstest-Fragen, Voraussetzungen |
| Unterrichts-Engine | `src/js/core/lesson.js` | Lernstände, Phasen, Bestehensgrenzen, Voraussetzungs-Check, nächstes Thema, Wiederholung |
| Ansicht | `src/js/ui/views-lesson.js` | Lernpfad `#unterricht`, Unterrichtsstunde `#lernen/<thema>` |
| Neues Grundlagenthema | `topics.js`, `generators.js` | „Geld oder Erfolg? Periodengerechte Zuordnung“ (Einzahlung/Auszahlung ↔ Ertrag/Aufwand, Abgrenzungs-Tabelle) als Voraussetzung für 5.2.2 |

**Lernstände:** Noch nicht gelernt → Gerade im Unterricht (Phase 1 begonnen) → Grundlagen verstanden (Phase 3: letzte 3 Aufgaben ≥ 67 %) → Übungen erfolgreich abgeschlossen (Phase 4: 2 von 3 ohne Hilfe) → Sicher beherrscht (Wissenstest ≥ 80 %). Test 60–79 % → bleibt „geübt“, kein neues Thema; < 60 % → zurück zum gemeinsamen Üben (bzw. zur Theorie). Drei Fehlschläge in späteren Übungen öffnen ein sicheres Thema wieder.

**Voraussetzungen:** g-bilanz → g-buchungssatz → g-erfolg → g-begriffe; g-ust ← g-buchungssatz; lg5-abgr ← g-begriffe, g-ust; lg5-rap ← lg5-abgr; lg5-rst ← lg5-abgr; lg5-av ← lg5-grunds, g-afa; lg5-uv/lg5-fw ← lg5-grunds, g-rechnen; lg5-ford ← g-ust, lg5-grunds (vollständig in `lessons.js`). Ein bestandener Grundlagen-Check gilt 45 Tage.

**Speicherung:** `state.lessons[<thema>]` wird lokal und (gehostet) im claude.ai-Konto mitgespeichert; Zwischenfragen laufen als `l:<thema>:<schritt>` in der Spaced Repetition.
