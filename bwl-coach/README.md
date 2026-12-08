# BWL-Coach – dein KI-Nachhilfelehrer für BWL

Eine Lern-App für BWL in der FOS 12 (Wirtschaftsinformatik). Sie ist kein Chatbot, der Lösungen ausspuckt:
Jede Aufgabe wird in **5 Schritten** erarbeitet, und die Lösung gibt es erst am Ende.

1. **Erklärung** – das Thema in einfacher Sprache, mit Fachbegriffen, Formeln und Alltagsbeispiel
2. **Beispiel** – eine ähnliche Aufgabe mit anderen Zahlen, Schritt für Schritt mit „Warum?“
3. **Wissenscheck** – kurze Fragen; bei Fehlern erklärt die App den Denkfehler und zeigt ein weiteres Beispiel
4. **Selbst lösen** – du rechnest die Originalaufgabe in Teilschritten, mit gestuften Tipps statt Lösungen
5. **Musterlösung** – als ausführliche Lernlösung und als kurze Arbeitsblatt-Lösung (kopieren/drucken)

Dazu kommen die Modi **Üben** (neue Zahlen, so oft du willst), **Arbeitsblatt**, **Prüfungssimulation**
(ohne Hilfe, mit Zeit, danach Notenpunkte), **Wiederholen** (deine Fehler kommen nach 1, 3, 7 und 14 Tagen wieder),
ein **KI-Tutor**, ein **Break-Even-Simulator** und ein **Dashboard** mit deinem Fortschritt.

Du kannst Material **hochladen**: PDF (mit Seitenauswahl), Fotos, Screenshots (auch per Einfügen), Word-Dateien
oder Text. Die KI erkennt die Aufgaben, trennt Teilaufgaben, liest Tabellen, Diagramme, Formeln und Handschrift
und fragt nach, wenn etwas unklar ist. Sie erfindet keine Daten.

## Was ohne KI funktioniert

Alles zu **LG 5 „Produktion und Kosten“ ab 5.5.5.1 (Erlösfunktion) bis zum Ende** ist eingebaut und läuft komplett
offline: alle Themen mit Erklärung, Beispiel und Wissenscheck, **Übung 12 und 13** mit geführten Rechenschritten,
Üben, Prüfung, Wiederholen und der Simulator.

Auch ohne KI kann die App aus PDFs mit Textebene, Word-Dateien und eingefügtem Text die Aufgaben heraussuchen
(Theorie und abgedruckte Lösungen lässt sie weg). Bei Break-Even-Aufgaben liest sie die Zahlen aus dem Text
und baut daraus die Rechenschritte. Für Fotos, Handschrift, andere Themen und den Tutor braucht sie die KI.

## Am schnellsten: als Claude-Artefakt (ohne Server, ohne API-Schlüssel)

Die App läuft auch direkt in Claude, als privates Artefakt. Auf dem iPhone öffnest du sie in der Claude-App.

- Die **KI läuft über dein Claude-Konto**. Du brauchst weder einen Server noch einen API-Schlüssel oder Zugangscode.
- Dein **Fortschritt wird privat in deinem Claude-Konto gespeichert** (nur für dich sichtbar). Am PC und auf dem
  iPhone hast du denselben Stand. Änderungen von einem anderen Gerät übernimmt die App automatisch, solange sie offen ist.
- Die Sicherung („Sicherung herunterladen“) läuft über den Speichern-Dialog von Claude.
- Einschränkungen dort: kein Drucken (Lösungen lassen sich kopieren), keine Installation als eigene App,
  ohne Internet keine KI.

Neu veröffentlichen nach Änderungen: `npm run build`, dann den Inhalt von `dist/` ohne `sw.js` und
`workbox-*.js` hochladen (Claude führt dort keine Service Worker aus). Die `.pfb`-Schriftdateien von PDF.js
werden dort nicht ausgeliefert. Sie werden nur für seltene PDFs ohne eingebettete Schriften gebraucht.

## Am PC starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.12.

```bash
cd bwl-coach
npm install
npm run build
npm start          # → http://127.0.0.1:8787
```

**KI einschalten (am eigenen PC):** Melde dich einmal im Browser an. Du musst dafür keinen Schlüssel anlegen:

```bash
ant auth login     # Anthropic-CLI, siehe https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

Danach `npm start` neu starten. Alternativ trägst du einen API-Schlüssel ein: `.env.example` nach `.env` kopieren
und `ANTHROPIC_API_KEY` setzen (Schlüssel: https://platform.claude.com/settings/keys). Die `.env` wird nie
hochgeladen (steht in `.gitignore`).

Ohne Zugangscode nimmt der lokale Server KI-Anfragen nur von diesem Computer an.

## Auf dem iPhone / Tablet nutzen (online stellen mit Vercel)

1. Dieses Repository bei [Vercel](https://vercel.com) importieren, **Root Directory: `bwl-coach`**.
2. Unter *Settings → Environment Variables* eintragen:
   - `ANTHROPIC_API_KEY`: ein eigener API-Schlüssel nur für diese App
   - `APP_ACCESS_CODE`: ein frei gewählter Zugangscode (mind. 8 Zeichen), damit niemand sonst auf deine Kosten die KI nutzt
   - optional `AI_MODEL`: siehe „Kosten“
3. Deployen, die Adresse in Safari öffnen, **Teilen → „Zum Home-Bildschirm“**. Die App startet dann wie eine normale App
   und funktioniert auch offline.
4. In der App unter **Einstellungen** den Zugangscode eintragen und „Verbindung testen“ tippen.

Falls Vercel beim Deployen die Laufzeit `maxDuration` in `vercel.json` ablehnt, setze sie dort auf den Wert, den
dein Tarif erlaubt (z. B. 60).

## Kosten niedrig halten

- Die eingebauten Inhalte kosten nichts, nur KI-Anfragen kosten Geld (abgerechnet über dein Anthropic-Konto).
- Die KI erstellt Erklärung, Beispiel und Wissenscheck **einmal pro Thema** und speichert sie. Teilaufgaben
  desselben Themas teilen sich diese Inhalte.
- Der gleichbleibende Teil der Anweisungen wird zwischengespeichert (Prompt-Caching), das macht Folgeanfragen günstiger.
- In den Einstellungen unter *Erweitert → Gründlichkeit* „Schnell & günstig“ wählen.
- Mit `AI_MODEL` ein günstigeres Modell wählen, z. B. `claude-sonnet-5-5` oder `claude-haiku-5-5`
  (Standard: `claude-opus-5-5`, die beste Qualität).
- Beim Hochladen nur die Seiten mit Aufgaben auswählen. Hat die PDF gut lesbaren Text ohne Tabellen oder Diagramme,
  kannst du „Seiten zusätzlich als Bild senden“ ausschalten (Seiten ohne Text werden trotzdem als Bild gelesen).
- Lege in der Claude Console ein monatliches Ausgabenlimit fest.

## Datenschutz und Sicherheit

- Dein Fortschritt, deine Uploads und Chats bleiben **im Browser auf deinem Gerät** (kein Konto, keine Datenbank,
  kein Tracking). Unter *Einstellungen* kannst du eine Sicherung herunterladen, laden oder alles löschen.
- An die KI gehen nur die Seiten bzw. Texte, die du auswählst, über **deinen eigenen Server**. Der API-Schlüssel
  liegt nur dort und kommt nie in den Browser.
- Der Server prüft den Zugangscode zeitkonstant, begrenzt Anfragen pro IP und Anfragegröße und speichert nichts.
- Die Sicherungsdatei enthält deinen Zugangscode nicht.
- Als Claude-Artefakt liegt der Fortschritt in deinem privaten Bereich der App in deinem Claude-Konto
  (`data/users/<deine ID>`). Andere, mit denen du die App teilst, sehen ihn nicht. Zugangscode und Server-Adresse
  werden dort nie gespeichert.

## Für Entwickler

```bash
npm run dev        # Oberfläche mit Hot Reload (Vite)
npm run dev:api    # parallel: nur die KI-Schnittstelle auf :8787 (Vite leitet /api dorthin weiter)
npm test           # Unit-Tests (Vitest)
npm run typecheck
```

| Ordner | Inhalt |
| --- | --- |
| `src/pages` | Seiten: Start, Aufgaben, 5-Schritte-Ablauf, Hochladen, Lernen, Üben, Prüfung, Wiederholen, Tutor, Simulator, Einstellungen |
| `src/components` | Bausteine: Antwortprüfung, Wissenscheck, geführte Schritte, Lösung, Chat, Diagramme |
| `src/content/lg5` | eingebaute Inhalte LG 5 (Erklärungen, Beispiel- und Übungsgeneratoren, Übung 12/13) |
| `src/ai` | KI-Anbindung: Schemas für strukturierte Antworten, Prüfung der KI-Antworten, Tutor-Logik |
| `src/upload` | PDF-, Bild- und Word-Verarbeitung, Aufgabenerkennung ohne KI |
| `server`, `api` | KI-Proxy (lokaler Node-Server und Vercel-Funktion), Zugangscode, Rate-Limit, Streaming |
| `shared` | Grundanweisungen an die KI (Tutor-Regeln) |
| `tests` | Unit-Tests |
