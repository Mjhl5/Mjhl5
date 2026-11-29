# RW GLN Coach

Dein persönlicher Nachhilfelehrer für Rechnungswesen: **Lerngebiet 5 – Jahresabschluss** (FOS, IKR). Ziel: GLN mit Note 2 oder besser.

## So startest du

**Variante A – gehostet bei claude.ai (empfohlen, PC und Handy):**
Öffne den Link zur App, den du von Claude bekommen hast.
- Dein Fortschritt wird privat in deinem claude.ai-Konto gespeichert, also auf PC und Handy gleich.
- Der KI-Tutor ist aktiv. Beim ersten Mal fragt claude.ai, ob die Seite die KI nutzen darf.

**Variante B – offline als Datei (Windows):**
1. Lade `dist/RW-GLN-Coach.html` herunter.
2. Öffne die Datei per Doppelklick in Chrome, Edge oder Firefox.
3. Der Fortschritt wird in diesem Browser gespeichert. Mit *Optionen → Sicherung herunterladen/laden* kannst du ihn auf ein anderes Gerät übertragen.
4. Offline antwortet der Tutor regelbasiert, mit deinen Unterrichtsregeln.

## Was die App kann

| Bereich | Was du dort machst |
|---|---|
| **Start (Wissensbilanz)** | Links steht, was du kannst, rechts, was fehlt. Außerdem: Gesamtfortschritt, geschätzte Note, richtig/falsch, Lernzeit, Lernserie, fällige Wiederholungen, Empfehlungen. |
| **Unterricht** | Die App bringt dir jedes der 21 Themen bei wie ein Lehrer an der Tafel – in 5 Phasen (siehe unten). Der Lernpfad zeigt deinen Lernstand je Thema und empfiehlt das nächste erst, wenn das aktuelle sicher sitzt. |
| **Kapitel 5 – Erklärvideos** | 36 animierte Erklärvideos, eins für jeden Unterpunkt von 5.1 bis 5.6. Herr Hansen (Cartoon-Lehrer) erzählt eine Geschichte mit wiederkehrenden Figuren an echten Orten (Werkhalle, Lager, Büro, Bank, Autohaus, Restaurant, Onlineshop …), Geld- und Warenflüsse, animierte T-Konten, Buchungssätze, Rechenwege, Zeitstrahl über den 31.12. Je Video 10 Teile, Quiz mit Countdown nach den Erklärteilen (Fehler → Rechenweg + ähnliche Aufgabe), Verständnis-Check, Praxisaufgabe, Zusammenfassung; Wiederholung schwieriger Videos nach 1, 3 und 7 Tagen; Abschlusstest Kapitel 5; Abdeckungsprüfung. Details: `docs/05_kapitel5_videos.md`. |
| **Videokurs (Tafel)** | 21 Kapitel. Ein Sprecher erklärt jedes Thema an der Tafel, die Tafel baut sich dazu Schritt für Schritt auf, mit Untertiteln. Pro Kapitel: Was bedeutet das? → Warum wichtig? → je Unterthema Tafel + Quizfrage → Regeln & Formeln → Fachbegriffe → Beispiel Schritt für Schritt → typische Fehler → Theoriefragen → Kapitel-Quiz → Übungsaufgabe. Dazu drei Stufen (BASIC, MITTEL, FORTGESCHRITTEN), Punkte, Trefferquote, Schwächen, Fehlerwiederholung, Abschlusstest und eine Abdeckungsprüfung. |
| **Heute lernen** | Kurze Einheiten aus deinem Lernplan: erst Wiederholungen, dann Unterricht bzw. Übung. |
| **Grundlagen / Lerngebiet 5** | Themenlisten mit Lernstand. Zu jedem Thema gibt es zusätzlich einen Spickzettel: einfach erklärt → Regel → Beispiel → Übung → Verständnisfrage → Feynman-Erklärung. |
| **Buchungssätze** | Geschäftsfall → Buchungssatz. Die App prüft Konten, Nummern, Soll/Haben, Vollständigkeit und Beträge. |
| **Aufgaben-Trainer** | Leicht, mittel, schwer, gemischt oder GLN-ähnlich. Dazu deine Originalaufgaben mit geprüften Lösungen, die **Jahresabschluss-Aufgaben der Abschlussprüfungen 2023, 2024 und 2025** (nach Jahr oder Thema), „Theoriefragen & Merkmale“ als Karteikarten und eigene Aufgaben. |
| **Karteikarten** | Begriffe, Regeln und alle Kontonummern aus dem Unterricht, mit Spaced Repetition. |
| **Fehleranalyse** | Alle Fehler dauerhaft gespeichert, nach Fehlerart und Thema. Zeigt den Trend pro Woche und startet ein Schwächen-Training. |
| **GLN-Simulation** | Mit Zeitlimit, ohne Hilfen. Danach Punkte, Note nach deinem Notenschlüssel, Fehler mit Lösungen und Verbesserungsplan. |
| **KI-Tutor** | Erklärt in einfacher Sprache, gibt Hinweise statt Lösungen und fragt nach, warum du einen Fehler gemacht hast. |
| **Lernplan** | Plant von heute bis zum GLN-Datum, mit deinen Minuten pro Tag. |
| **Optionen** | Notenschlüssel deiner Schule, hell/dunkel, Datensicherung, eigene Aufgaben, Übersicht über die Unterlagen. |

## Der Unterricht: 5 Phasen je Thema
**THEORIE VERSTEHEN → BEISPIELE SEHEN → GEMEINSAM ÜBEN → SELBSTSTÄNDIG ÜBEN → WISSENSTEST → WIEDERHOLEN → NÄCHSTES THEMA**

0. **Grundlagen-Check:** Vor einem Thema prüft die App kurz die Voraussetzungen (z. B. vor der Abgrenzung: „Geld oder Erfolg?“ und Umsatzsteuer). Fehlt eine, wird sie zuerst unterrichtet; danach geht es genau dort weiter.
1. **Theorie verstehen:** Tafelbilder Schritt für Schritt (Was? Warum? Wie? Regeln, Konten). Zwischendurch stellt der Lehrer eine Frage und **wartet auf deine Antwort**. Bei falschen Antworten erklärt er, warum sie falsch ist, ohne die Lösung zu verraten. Danach: Fachbegriffe, typische Fehler, Merkzettel.
2. **Beispiele sehen:** drei Musterbeispiele – sehr einfach, schwieriger, GLN-Niveau. Bei jeder Buchungszeile fragt der Lehrer: „Soll oder Haben?“ und begründet es.
3. **Gemeinsam üben:** Aufgaben von leicht nach mittel, mit Hinweis-Treppe. Geschafft, wenn die letzten 3 Aufgaben im Schnitt mindestens 67 % haben.
4. **Selbstständig üben:** 3 Aufgaben ohne Hinweise und ohne Tutor, ein Versuch. Mindestens 2 müssen sitzen, sonst geht es zurück zum gemeinsamen Üben.
5. **Wissenstest:** Verständnisfragen, eine Rechen- oder Buchungsaufgabe und eine typische GLN-Aufgabe. Ab 80 % ist das Thema „sicher beherrscht“.

**Andere Erklärung:** In Phase 1–3 kannst du jederzeit wählen: einfacher, Alltagsbeispiel, als Tabelle, visuell, Schritt für Schritt oder ein anderes Beispiel (in der gehosteten Version auch von der KI für genau den Tafel-Schritt).

**Lernstände:** Noch nicht gelernt → Gerade im Unterricht → Grundlagen verstanden → Übungen erfolgreich abgeschlossen → Sicher beherrscht. Machst du bei einem sicheren Thema später wiederholt Fehler, wird es wieder geöffnet und zur Wiederholung vorgeschlagen.

**Schon gekonnt?** Mit „Ich kann das schon – direkt zum Wissenstest“ überspringst du den Unterricht. Bestehst du den Test nicht, beginnt der Unterricht ganz normal.

**Vorlesen:**
- Neben jedem Tafelbild, der Einleitung und den Kästen „Ich erkläre es dir anders“ gibt es den Knopf **🔊 Vorlesen**.
- Herr Hansen liest den Text mit derselben Stimme wie in den Videos vor, Absatz für Absatz; der gerade gelesene Absatz wird gelb markiert.
- Nochmal tippen beendet das Vorlesen. Tabellen werden nicht vorgelesen, nur die Texte.

## Crashkurs (höchstens 3 Tage bis zur GLN)
Liegt das GLN-Datum höchstens 3 Tage entfernt, zeigt „Heute lernen“ einen festen Crashkurs mit ca. 5–6 Stunden pro Tag. Die Reihenfolge richtet sich nach den Themen, die in deinen FOS-Prüfungen und auf deinen Aufgabenblättern die meisten Punkte bringen:
- **Tag 1:** Grundlagen-Check (direkt zum Wissenstest), Geld oder Erfolg?, Soll-/Ist-Abgleich, Abgrenzung, ARAP/PRAP, abends die Fehler des Tages wiederholen
- **Tag 2:** Wiederholungen, Rückstellungen, Bewertungsgrundsätze (Imparitätsprinzip), Fremdwährung, Forderungen, abends die Fehler des Tages wiederholen
- **Tag 3:** Wiederholungen, Durchschnittsbewertung, Anlagevermögen, GLN-Simulation, Schwächen-Training, Spickzettel 5.1/5.5/5.6
- **Prüfungstag:** nur Merkzettel (Abgrenzungs-Tabelle, Fremdwährung, Aufbau des Kontenrahmens)

Kontonummern werden nicht auswendig gelernt – in der GLN gibt es den Kontenrahmen. In jeder Buchungsaufgabe und in der GLN-Simulation kannst du ihn deshalb über den Knopf „Kontenrahmen“ nachschlagen (Suche nach Nummer oder Name).

Erledigte Blöcke werden abgehakt, Liegengebliebenes kommt am nächsten Tag zuerst. Das GLN-Datum ist auf **Dienstag, 1.12.2026** voreingestellt und lässt sich im Lernplan ändern.

## Klausurtrainer Kapitel 5 (Startseite)
Beim Öffnen startet die App jetzt direkt im **Klausurtrainer** (`#klausur`). Ziel ist, die Aufgaben aus Kapitel 5 selbstständig zu lösen.

- **12 Themen** sind sortiert nach Häufigkeit in den Prüfungen 2014/2015 und 2023–2025. Ganz oben stehen Anlagevermögen, sonstige Forderungen/Verbindlichkeiten und Rückstellungen.
- **1 Einfach erklärt:**
  - Ein Schritt nach dem anderen: worum es geht, Alltagsbeispiel, einfache Fassung, Fachbegriffe, Regel, Vorgehen, Beispiel mit kleinen Zahlen, typische Fehler.
  - Mit „Vorlesen“.
- **2 Regeln und Merksätze:** alle Regeln, Formeln und typischen Fehler, wichtigste zuerst.
- **3 Buchungssätze verstehen:**
  - Immer 6 Schritte: Was ist passiert? Welche Konten? Soll? Haben? Warum? Buchungssatz mit Kontrolle.
  - Wahlweise zum Mitlesen oder selbst buchen.
- **4 Aufgaben:**
  - Je Thema 3 einfache, 3 mittlere und 2 Prüfungsaufgaben.
  - Ablauf: selbst antworten, prüfen, Fehler erklärt, vollständiger Lösungsweg, ähnliche Aufgabe mit neuen Zahlen.
  - Ergebnisse und Fehler werden gespeichert.
- **5 Prüfungsaufgaben:** die Originalaufgaben zum Jahresabschluss, nach Prüfung und Jahr.
- **6 Wiederholen:** alles, was falsch war, dazu deine häufigsten Fehlerarten und die Themen, die du noch üben solltest.
- **7 Prüfungssimulation:**
  - Kurz (4 Aufgaben, 30 min) oder voll (10 Aufgaben, 90 min).
  - Gemischte Reihenfolge, Zeit, Punkte und keine Hilfen.
  - Danach Note, Fehler mit Lösung und was du noch lernen musst.
- **Lernplan:**
  - Sonntag 2 h, Montag gut 4½ h, wichtigste Prüfungsthemen zuerst.
  - Jeder Block hat einen Timer (Start, Pause, Fertig); dazu gibt es eine Fortschrittsanzeige je Tag.
- **Deine Daten:** Alle bisherigen Bereiche und gespeicherten Daten bleiben erhalten. Die Themenübersicht mit Quellen steht in `docs/06_klausurtrainer_kapitel5.md`.

## Kapitel 5 – Erklärvideos: Bedienung
- **Themenliste** (`#k5`): alle 36 Videos nach 5.1–5.6, mit ✓ für angesehene Videos, Trefferquote und nächstem Wiederholungstermin.
- **Player:** großer Knopf oder Leertaste, ← / → springt einen Teil zurück/vor, ↺ wiederholt, UT schaltet Untertitel, ⛶ Vollbild. Auf dem Handy steht das Tafelbild (T-Konten, Buchungssätze, Rechnungen) lesbar unter der Bühne.
- **Ton und Lehrer:** Herr Hansen erklärt jedes Video mit einer echten männlichen Stimme. Es ist die Stimme Thorsten, erzeugt mit der Open-Source-Sprachsynthese Piper: ruhig, tief, Hochdeutsch, kostenlos und frei nutzbar (CC0). Die Figur ist immer sichtbar, bewegt den Mund synchron zur Sprache und gestikuliert passend zum Inhalt. Untertitel und Animationen starten genau mit dem gesprochenen Satz. Unter „Sprecher und Einstellungen“ wählst du Herr Hansen oder „ohne Ton“, stellst das Tempo ein (0,85×–1,25×) und kannst mit **Stimme und Tempo testen** probehören.
- **Aufnahmen erzeugen:** `node tools/voice.mjs spec all`, dann `python3 tools/piper-synth.py build/voice/spec-k5.json` (und `spec-tafel.json`), dann `node tools/voice.mjs apply all` und `node tools/build.mjs`. Danach `python3 tools/voice-qa.py …` prüft jedes Video. Optional lässt sich ElevenLabs (bezahltes Abo) über `tools/elevenlabs.mjs` nutzen; der API-Schlüssel steht nur in der Umgebungsvariablen `ELEVENLABS_API_KEY`. Details: `docs/05_kapitel5_videos.md`, Abschnitte 2 und 4.
- **Nach dem Video:** 3–5 Verständnisfragen, eine Praxisaufgabe (meist aus Prüfungen), Zusammenfassung. Unter 80 % oder Praxisaufgabe nicht geschafft → das Video kommt nach 1, 3 und 7 Tagen als Kurz-Wiederholung (`#k5/wdh`, auch auf der Startseite).
- **Abschlusstest Kapitel 5** (`#k5/test`): mindestens eine Frage zu jedem der 36 Unterpunkte, Note nach deinem Notenschlüssel, Auswertung je Unterkapitel, alle Fehler mit Rechenweg.

## Videokurs (Tafel): Bedienung
- **Abspielen / Pause:** großer Knopf, Play-Taste oder Leertaste. **← / →** springt eine Szene zurück oder vor, **↺** wiederholt die Szene. Über die Zeitleiste oder die Kapitelstruktur springst du direkt zu jedem Unterthema. Die App merkt sich, wo du aufgehört hast.
- **Quizfragen:** Erst liest der Sprecher die Frage vor. Danach hast du **3 Sekunden** (Countdown 3 – 2 – 1) zum Antworten: tippen, Taste 1–4 oder per Mikrofon („B“ sagen; Mikrofon antippen oder Taste M). Danach kommen die richtige Antwort und die Erklärung, und bei einem Fehler erklärt der Sprecher, was falsch war. Anschließend kommt eine **ähnliche Frage** zum erneuten Versuch. Die Bedenkzeit lässt sich bei Bedarf auf 5, 8 oder 15 Sekunden stellen.
- **Stimme:** Dieselbe Stimme wie in Kapitel 5: Herr Hansen (Thorsten). Er erscheint in einer Leiste unter der Tafel und bewegt den Mund synchron. Vorab aufgenommen sind alle Erklärungen, Beispiele, Theorie- und Quizfragen, Rückmeldungen und Fehlererklärungen, für alle drei Niveaustufen. Rechenaufgaben, die mit Zufallszahlen neu entstehen (Abschlusstest, Fehler wiederholen, ähnliche Frage), stehen auf dem Bildschirm; Herr Hansen kündigt sie an und gibt die Rückmeldung. Eine Computerstimme gibt es nicht. Unter „Stimme und Einstellungen“ kannst du Tempo, Untertitel, Töne und Bedenkzeit ändern und mit „Probe hören“ testen.
- **Ehrlich gesagt:** Der „Videokurs“ ist ein animierter, gesprochener Player in der App, also interaktiv und jederzeit anhaltbar. Eine echte MP4-Datei kannst du mit `node tools/render-video.js <video> <sekunden>` aus dem Player aufnehmen (Bild und Ton synchron).

## Wie gelernt wird
- **Active Recall:** Du antwortest immer zuerst selbst. Bei Karteikarten deckst du erst danach auf.
- **Learning by Doing mit Hinweis-Treppe:** Hinweis 1 → 2 → 3, erst dann die Lösung. Hast du eine Aufgabe falsch gelöst oder die Lösung angesehen, kommt sie in derselben Übung noch einmal, **mit neuen Zahlen**.
- **Spaced Repetition:** Was falsch war, kommt noch am selben Tag wieder. Was sitzt, kommt nach 1, 3, 7 … Tagen.
- **Adaptiv:** Jedes Thema hat drei Stufen. Ab 80 % auf einer Stufe geht es eine Stufe höher, bei unter 40 % eine zurück.
- **Feynman:** Du erklärst ein Thema in eigenen Worten. Die App (oder die KI) zeigt dir, was fehlt und was fachlich falsch ist.

## Fachliche Korrektur
Die Prüfung vergleicht keinen Antworttext, sondern die Buchung selbst:
- Die Reihenfolge der Zeilen ist egal. Mehrere Zeilen auf demselben Konto werden zusammengezählt.
- Storno + Neubuchung zählt genauso wie eine Korrekturbuchung.
- Personenkonten wie 44002 zählen wie 4400.
- „Keine Buchung nötig“ ist als Antwort möglich.
- Zahlen darfst du als 1.234,56 oder 1234.56 eingeben.

Fehler werden eingeordnet als: Soll/Haben vertauscht, Kontonummer vertippt (z. B. 6540 statt 6940), falsches Konto, Betrag, Umsatzsteuer vergessen, brutto/netto verwechselt, Zeile fehlt oder ist zu viel, unausgeglichen, Prinzip falsch, Gewinn/Verlust verwechselt.

## Für Entwickler
```
node tools/build.mjs          # baut dist/RW-GLN-Coach.html und dist/artifact.html
node --test tests/unit.test.js  # 47 Tests (Fachlogik, 10.000+ erzeugte Aufgaben, Kapitel 5, ElevenLabs-Zeitmarken, kein API-Schlüssel im Code)
node tests/e2e.js             # Browser-Test (Playwright): alle Bereiche, Eingaben, Speicherung, GLN, 390/720/1280/1440 px
```
Aufbau: `src/js/core` (Fachlogik), `src/js/content` (Unterrichtsinhalte), `src/js/ui` (Oberfläche), `docs/` (Materialanalyse, Planung, Testprotokoll).
