#!/usr/bin/env python3
"""Baut die Physik-Coach-App zu einer einzigen HTML-Datei zusammen.

dist/index.html    – eigenständige Seite (lokal öffnen, GitHub Pages, ...)
dist/artifact.html – nur der Seiteninhalt, zum Veröffentlichen als claude.ai-Artifact
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"

TITLE = "Physik-Coach Beschleunigung"
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400'
    '&family=Caveat:wght@700&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400;1,600&display=swap" rel="stylesheet">'
)
BODY = (
    '<header class="top" id="top"></header>\n'
    '<main id="main" tabindex="-1"></main>\n'
    '<div class="toast" id="toast" role="status" aria-live="polite"></div>\n'
    '<noscript><p style="padding:16px">Bitte JavaScript aktivieren – die Lern-App braucht es.</p></noscript>'
)


def build():
    css = (SRC / "styles.css").read_text(encoding="utf-8")
    js_files = sorted((SRC / "js").glob("*.js"))
    js = "\n".join(f.read_text(encoding="utf-8") for f in js_files)
    script = "(function () {\n'use strict';\n" + js + "\n})();"
    if "</script" in script.lower():
        raise SystemExit("Fehler: '</script' im JavaScript gefunden")
    content = (
        f"<title>{TITLE}</title>\n"
        '<meta name="claude:viewport-fit-sides" content="cover">\n'
        f"{FONTS}\n<style>\n{css}\n</style>\n{BODY}\n<script>\n{script}\n</script>\n"
    )
    standalone = (
        '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<meta name="description" content="Interaktive Lern-App: Beschleunigung, Ortsfaktor, Messversuche und Messreihen – in 2 Stunden fit für die Physik-Klassenarbeit.">\n'
        f"<title>{TITLE}</title>\n{FONTS}\n<style>\n{css}\n</style>\n</head>\n<body>\n{BODY}\n<script>\n{script}\n</script>\n</body>\n</html>\n"
    )
    DIST.mkdir(exist_ok=True)
    (DIST / "artifact.html").write_text(content, encoding="utf-8")
    (DIST / "index.html").write_text(standalone, encoding="utf-8")
    print(f"OK: {len(js_files)} JS-Dateien, {len(standalone) // 1024} KB")


if __name__ == "__main__":
    build()
