# Phase 6 – Testprotokoll (26.11.2026)

## Fachlogik (`node --test tests/unit.test.js`): 23 von 23 bestanden
- **Zahleneingaben:**
  - Gelesen werden 1.234,56 · 1234,56 · 1234.56 · 4.500 · 11.045,66 € · −106,76 · 1,234.50.
  - Ungültige Eingaben (Text, leer, 1,2,3) werden abgelehnt.
  - Gerundet wird kaufmännisch.
- **Buchungssätze, die als richtig erkannt werden:**
  - beliebige Reihenfolge der Zeilen
  - Kontonummer mit Namen („2880 Kasse“)
  - aufgeteilte Zeilen auf demselben Konto
  - Storno + Neubuchung statt Korrekturbuchung
  - 44003 statt 4400
- **Fehlerklassen, die erkannt werden:**
  - Soll/Haben vertauscht
  - Kontonummer vertippt (6540 statt 6940; 6990 statt 6940)
  - falsches Konto
  - Betragsfehler (1.200 statt 2.000, wie auf deinem Aufgabenblatt)
  - USt vergessen
  - brutto/netto verwechselt
  - unausgeglichen, überflüssige Zeile, leer
  - „keine Buchung“ in beide Richtungen
- **Zahlen und Freitext:**
  - Bei Zahlen werden Toleranz, Vorzeichen, Rundung sowie brutto/netto geprüft.
  - Bei Freitext werden Schlüsselbegriffe mit Synonymen und Umlauten erkannt.
- **Lehrer-Lösungen:** werden exakt reproduziert (Nr. 359, FOS 2015 4.2.2, Forderungen S. 21/22).
- **Generatoren:**
  - Alle 29 Generatoren × 3 Stufen × 100 Aufgaben (über 10.000 Teilaufgaben) wurden getestet.
  - Jede Buchung ist ausgeglichen, jedes Konto existiert im IKR, jeder Betrag ist positiv, jede Musterlösung besteht die eigene Prüfung.
- **Fachregeln in Stichproben (200 je Regel):**
  - Fremdwährung ≤ 1 Jahr: Gewinn wird mit 4400 an 5430 gebucht, Verlust mit 6940 an 4400.
  - Fremdwährung > 1 Jahr: Höchstwertprinzip.
  - Rückstellung zu hoch → 5490, zu niedrig → 6990.
  - Forderungsausfall: Abschreibung netto, USt = 19 % davon.
- **Spaced Repetition und adaptive Stufen:**
  - Falsch beantwortet → Wiederholung nach 10 Minuten; richtig → 1, 3, ≥ 7 Tage.
  - Nach drei guten Ergebnissen eine Stufe hoch, nach drei schlechten eine zurück.
- **Notenschlüssel:** Standard (IHK) und eigener Schlüssel funktionieren.
- **GLN-Simulation:** In allen drei Modi ergeben die Musterlösungen 100 % und Note 1, eine leere Abgabe Note 6.
- **Lernplan:**
  - Plant den richtigen Zeitraum, endet mit einer Prüfungsphase und bleibt im Minutenbudget.
  - Bei zu wenig Zeit kommt eine Warnung.
- **Speicherung:**
  - Fehler werden mit Fehlerart dauerhaft gespeichert.
  - Export und Import funktionieren; ungültige Sicherungsdateien werden abgelehnt.
- **Offline-Tutor:** erklärt Kontoseiten und findet das passende Thema.

## Browser (`node tests/e2e.js`, Chromium): alle Prüfungen bestanden
- **Alle 15 Bereiche** laden ohne Fehler, ohne JavaScript-Fehler in der Konsole.
- **Aufgabenblatt Nr. 7 wie im Unterricht falsch gelöst:**
  - Die App erkennt den Fehler und nennt die Fehlerart, ohne die Lösung zu verraten.
  - Die Hinweis-Treppe funktioniert.
  - Nach der Korrektur kommt die Erklärung.
  - Der Fehler wird dauerhaft gespeichert, die Aufgabe kommt mit neuen Zahlen erneut dran.
- **Lösung zeigen:** erscheint als Kontierungstabelle mit „Warum Soll/Haben?“. Storno + Neubuchung wird als gleichwertig akzeptiert.
- **Neuladen:** Fortschritt, Fehler und Wiederholungsplan bleiben erhalten.
- **Karteikarte Kontonummer:** Die Eingabe wird geprüft.
- **GLN-Simulation:**
  - Der Timer läuft, es gibt keine Hinweise, Wegnavigieren ist gesperrt.
  - Abgabe → Note nach Schlüssel, Auswertung mit Lösungen, Ergebnis gespeichert.
- **Tutor (offline)** antwortet fachlich.
- **Notenschlüssel** lässt sich ändern und wird für Noten verwendet.
- **Bildschirmgrößen 390, 720, 1280 und 1440 px:** In keinem Bereich läuft die Seite seitlich über.
- **Hell und dunkel:** beide geprüft.

## Nicht automatisch testbar
- **KI-Tutor mit echter KI:** funktioniert nur in der gehosteten Version. Beim ersten Aufruf fragt claude.ai nach deiner Zustimmung.
- **Geräteübergreifende Speicherung:** funktioniert nur in der gehosteten Version.
- **In beiden Fällen gilt:** Fällt der Dienst aus, arbeitet die App lokal weiter.
