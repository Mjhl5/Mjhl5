#!/usr/bin/env python3
"""Exakte Satz-Zeitmarken aus einer Transkription (Wort-Zeitmarken, z. B. ElevenLabs Scribe, words.json).

Die Wörter des Sprechtexts und der Transkription werden mit difflib aufeinander abgebildet (robust gegen einzelne
abweichende Schreibweisen). Für jede Einheit (Satz, Quizfrage, Lösung): Beginn des ersten und Ende des letzten Worts.
Aufruf: k5-words.py <words.json> <einheiten.json>   (einheiten.json: [{"text": "..."}, ...])
Ausgabe: {"starts": [...], "ends": [...], "matched": Anteil zugeordneter Wörter, "dev": 0}
"""
import difflib, json, re, sys


def norm(w):
    return re.sub(r'[^0-9a-zäöüß]', '', w.lower())


def main():
    words = json.load(open(sys.argv[1]))
    words = words.get('words', words) if isinstance(words, dict) else words
    tw = [w for w in words if w.get('type', 'word') == 'word' and norm(w['text']) and w['text'] != '[pause]' and norm(w['text']) != 'pause']
    units = json.load(open(sys.argv[2]))
    sw, owner = [], []
    for i, u in enumerate(units):
        for tok in u['text'].replace('[pause]', ' ').split():
            if norm(tok):
                sw.append(norm(tok)); owner.append(i)
    sm = difflib.SequenceMatcher(a=sw, b=[norm(w['text']) for w in tw], autojunk=False)
    map_ = {}
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            map_[a + k] = b + k
    n = len(units)
    starts, ends = [None] * n, [None] * n
    for si, ui in enumerate(owner):
        if si in map_:
            w = tw[map_[si]]
            if starts[ui] is None:
                starts[ui] = w['start']
            ends[ui] = w['end']
    # Lücken (keine Zuordnung) aus den Nachbarn schätzen
    for i in range(n):
        if starts[i] is None:
            prev_end = ends[i - 1] if i > 0 and ends[i - 1] is not None else 0.0
            nxt = next((starts[j] for j in range(i + 1, n) if starts[j] is not None), prev_end + 2.0)
            starts[i], ends[i] = prev_end + 0.05, max(prev_end + 0.1, nxt - 0.05)
    # kleine Ränder: Beginn 0,08 s früher, Ende 0,12 s später (ohne Überlappung)
    out_s, out_e = [], []
    for i in range(n):
        s = max(0.0, starts[i] - 0.08)
        e = ends[i] + 0.12
        if i + 1 < n and starts[i + 1] is not None:
            e = min(e, starts[i + 1] - 0.09)
        if out_e and s < out_e[-1]:
            s = out_e[-1]
        out_s.append(round(s, 3)); out_e.append(round(max(e, s + 0.1), 3))
    print(json.dumps({'starts': out_s, 'ends': out_e, 'matched': round(len(map_) / max(1, len(sw)), 3), 'dev': 0}))


if __name__ == '__main__':
    main()
