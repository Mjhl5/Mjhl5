#!/usr/bin/env python3
"""Ordnet die Sätze eines Drehbuchs den Stellen in einer Audiodatei zu (ohne Spracherkennung).

Zweistufig:
  1. Abschnittsgrenzen (im Sprechtext mit [pause] markiert → lange Pausen von ca. 0,8–1,5 s) werden als Anker gesucht:
     dynamische Programmierung über die langen Pausen, Reihenfolge bleibt erhalten, lange Pausen werden stark bevorzugt,
     die Lage im Text (Zeichenanteil) nur schwach.
  2. Innerhalb jedes Abschnitts werden die Satzgrenzen den Pausen zugeordnet: erwartete Lage aus der Zeichenzahl
     (lokal, kaum Drift), längere Pausen bevorzugt.
Aufruf: k5-align.py <audio> <saetze.json>   (saetze.json: [{"chars": n, "seg": bool}, ...]; seg = Satz beginnt einen Abschnitt)
Ausgabe: {"dur", "starts", "ends", "dev" (mittlere Abweichung Satzgrenze ↔ Erwartung in s), "anchors" (Anzahl Abschnittsgrenzen)}
"""
import json, re, subprocess, sys


def silences(path, noise='-40dB', d=0.12):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', f'silencedetect=noise={noise}:d={d}', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    st = [float(v) for v in re.findall(r'silence_start: (-?[\d.]+)', r)]
    en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', r)]
    h, m, s = re.findall(r'time=(\d+):(\d+):([\d.]+)', r)[-1]
    total = int(h) * 3600 + int(m) * 60 + float(s)
    out = [(max(0.0, a), en[i] if i < len(en) else total) for i, a in enumerate(st)]
    return out, total


def dp_pick(cands, exp, w_len, w_pos, w_pos_lin=0.0):
    """Wählt für jede erwartete Grenze (exp, aufsteigend) eine Pause aus cands (aufsteigend) – Reihenfolge erhalten."""
    n, m = len(exp), len(cands)
    if n == 0:
        return []
    if m < n:
        return None
    INF = float('inf')
    dp = [[INF] * m for _ in range(n)]
    bk = [[-1] * m for _ in range(n)]

    def cost(k, j):
        a, b = cands[j]
        mid = (a + b) / 2
        dev = abs(mid - exp[k])
        return w_pos * dev * dev + w_pos_lin * dev - w_len * min(b - a, 1.6)

    for j in range(m):
        dp[0][j] = cost(0, j)
    for k in range(1, n):
        best, bj = INF, -1
        for j in range(m):
            if j >= 1 and dp[k - 1][j - 1] < best:
                best, bj = dp[k - 1][j - 1], j - 1
            if best < INF:
                dp[k][j] = best + cost(k, j)
                bk[k][j] = bj
    j = min(range(m), key=lambda j: dp[n - 1][j])
    picks = [0] * n
    for k in range(n - 1, -1, -1):
        picks[k] = j
        j = bk[k][j]
    return picks


def main():
    audio, spec = sys.argv[1], sys.argv[2]
    sents = json.load(open(spec))
    sil, total = silences(audio)
    t0 = sil[0][1] if sil and sil[0][0] <= 0.05 else 0.0
    t1 = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    inner = [s for s in sil if s[0] > t0 + 0.05 and s[1] < t1 - 0.05]
    n = len(sents)
    chars = [max(1, s['chars']) for s in sents]
    seg_idx = [i for i in range(1, n) if sents[i].get('seg')]
    # 1) Anker: Abschnittsgrenzen
    tot_chars = sum(chars)
    cum = [0]
    for c in chars:
        cum.append(cum[-1] + c)
    exp_seg = [t0 + (t1 - t0) * cum[i] / tot_chars for i in seg_idx]
    long_c = [s for s in inner if s[1] - s[0] >= 0.45]
    picks = dp_pick(long_c, exp_seg, w_len=30.0, w_pos=0.0, w_pos_lin=0.15) if seg_idx else []
    if picks is None:
        long_c = inner
        picks = dp_pick(long_c, exp_seg, w_len=30.0, w_pos=0.0, w_pos_lin=0.15)
    anchors = {seg_idx[k]: long_c[picks[k]] for k in range(len(seg_idx))}
    # 2) Satzgrenzen innerhalb der Abschnitte
    bounds = {}
    bounds.update(anchors)
    blocks = [0] + seg_idx + [n]
    devs = []
    for b in range(len(blocks) - 1):
        a_i, z_i = blocks[b], blocks[b + 1]
        start_t = t0 if a_i == 0 else anchors[a_i][1]
        end_t = t1 if z_i == n else anchors[z_i][0]
        inner_idx = list(range(a_i + 1, z_i))
        if not inner_idx:
            continue
        cands = [s for s in inner if s[0] > start_t + 0.1 and s[1] < end_t - 0.1]
        sub_chars = sum(chars[a_i:z_i])
        exp = [start_t + (end_t - start_t) * (cum[i] - cum[a_i]) / sub_chars for i in inner_idx]
        p = dp_pick(cands, exp, w_len=2.5, w_pos=0.8)
        if p is None:
            for k, i in enumerate(inner_idx):
                bounds[i] = (exp[k] - 0.05, exp[k] + 0.05)
                devs.append(1.0)
            continue
        for k, i in enumerate(inner_idx):
            bounds[i] = cands[p[k]]
            devs.append(abs((cands[p[k]][0] + cands[p[k]][1]) / 2 - exp[k]))
    starts, ends = [round(t0, 3)], []
    for i in range(1, n):
        a, b = bounds[i]
        ends.append(round(a + 0.06, 3))
        starts.append(round(max(a, b - 0.06), 3))
    ends.append(round(t1 + 0.05, 3))
    dev = round(sum(devs) / len(devs), 3) if devs else 0.0
    print(json.dumps({'dur': round(total, 3), 'starts': starts, 'ends': ends, 'dev': dev, 'anchors': len(seg_idx)}))


if __name__ == '__main__':
    main()
