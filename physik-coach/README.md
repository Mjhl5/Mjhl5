# Physik-Coach: Beschleunigung & Ortsfaktor

Interaktive Lern-App, um sich in **120 Minuten** auf eine Physik-Klassenarbeit vorzubereiten:
Geschwindigkeit, Beschleunigung (a = Δv/Δt), Ortsfaktor g, Gewichtskraft, Messversuch mit dem Roboter
und Messreihen auswerten.

## Benutzen

`dist/index.html` im Browser öffnen (iPhone oder Computer) – die Datei ist komplett eigenständig.
Der Fortschritt wird im Browser gespeichert; als claude.ai-Artifact zusätzlich im Konto (geräteübergreifend).

## Lernplan (120 Minuten)

| Minute  | Phase |
|---------|-------|
| 0–10    | Einstufungstest |
| 10–35   | 7 Lektionen mit Simulationen und Verständnis-Checks |
| 35–55   | Formeln & Einheiten (aus dem Kopf aufschreiben, Karteikarten) |
| 55–80   | Rechnen Schritt für Schritt (Musterlösung → selbst lösen → Level 2) |
| 80–100  | Klassenarbeitsniveau (Arbeitsblatt geprüft, Messgerät, Level 3) |
| 100–115 | Prüfungssimulation mit Note 1–6 und Fehleranalyse |
| 115–120 | Schwächen wiederholen, Spickzettel |

## Geprüfte Lösungen des Arbeitsblatts

- **6a:** Das Gerät misst zusätzlich die Zeit Δt im Gerät; g = (v₂ − v₁)/Δt.
- **6b:** g = (1,4 − 0,2) m/s / 1,5 s = **0,8 m/s²**. Masse, Volumen, Temperatur und Länge werden nicht gebraucht.
  (Die 90 cm passen rechnerisch nicht exakt zu den übrigen Werten.)
- **7:** Messreihe 1 ≈ 1,61 m/s² → Mond · Messreihe 2 ≈ 11,4 m/s² (bzw. 11,25 über Summen) → **passt zu keinem**
  der angegebenen Himmelskörper · Messreihe 3 ≈ 24,6 m/s² → Jupiter. Zum Mars passt keine Messreihe.

## Entwickeln

Quellen liegen in `src/` (CSS und JavaScript ohne externe Bibliotheken). `python3 build.py` baut daraus
`dist/index.html` (eigenständig) und `dist/artifact.html` (Inhalt für die Veröffentlichung als Artifact).
