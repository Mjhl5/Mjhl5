"""Objektive Stimmanalyse (Stimmtest für tools/elevenlabs.mjs): Grundfrequenz (Tiefe), Tonhöhen-Variation (Monotonie),
Sprechtempo, Pausen, Lautheit, Klangfarbe (Wärme), Übersteuerung.

Aufruf: python3 tools/k5-voice.py datei.mp3 [zeichenzahl] [--json]
"""
import subprocess, sys, json, re
import numpy as np

SR = 16000

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def f0_track(x, fmin=60, fmax=300, frame=0.04, hop=0.01):
    n = int(frame * SR); h = int(hop * SR)
    lo, hi = int(SR / fmax), int(SR / fmin)
    out = []
    for i in range(0, len(x) - n, h):
        fr = x[i:i + n] - x[i:i + n].mean()
        e = np.sqrt((fr ** 2).mean())
        if e < 0.02:
            out.append(np.nan); continue
        # YIN difference function
        d = np.array([np.sum((fr[:n - t] - fr[t:]) ** 2) for t in range(1, hi + 1)])
        cmnd = d * np.arange(1, hi + 1) / np.maximum(np.cumsum(d), 1e-12)
        cand = np.where(cmnd[lo - 1:] < 0.15)[0]
        if len(cand) == 0:
            out.append(np.nan); continue
        t = cand[0] + lo
        # lokales Minimum suchen
        while t < hi and cmnd[t] < cmnd[t - 1]:
            t += 1
        out.append(SR / t)
    return np.array(out)

def silences(path, noise='-38dB', d=0.25):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', f'silencedetect=noise={noise}:d={d}', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    starts = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', r)]
    durs = [float(v) for v in re.findall(r'silence_duration: ([\d.]+)', r)]
    return list(zip(starts, durs))

def loudness(path):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', r)
    P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
    LRA = re.findall(r'LRA:\s+(-?[\d.]+) LU', r)
    return float(I[-1]), float(P[-1]) if P else None, float(LRA[-1]) if LRA else None

def band_ratio(x):
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    low = spec[(f >= 80) & (f < 1000)].sum()
    pres = spec[(f >= 2000) & (f < 5000)].sum()
    return 10 * np.log10(low / pres)

def analyse(p, text_len=0):
    x = load(p)
    dur = len(x) / SR
    f0 = f0_track(x)
    v = f0[~np.isnan(f0)]
    med = float(np.median(v)) if len(v) else 0.0
    st = 12 * np.log2(v / med) if len(v) else np.array([0.0])
    sil = silences(p)
    inner = [s for s in sil if s[0] > 0.3 and s[0] + s[1] < dur - 0.3]
    I, P, LRA = loudness(p)
    return {
        'dauer_s': round(dur, 2),
        'f0_median_hz': round(med, 1),
        'variation_halbton_sd': round(float(np.std(st)), 2),
        'zeichen_pro_s': round(text_len / dur, 1) if text_len else None,
        'pausen_anzahl': len(inner),
        'pausen_max_s': round(max([s[1] for s in inner]), 2) if inner else 0,
        'lautheit_lufs': I, 'spitze_dbfs': P, 'lra_lu': LRA,
        'waerme_db': round(float(band_ratio(x)), 1),
        'clipping_anteil': float(np.mean(np.abs(x) > 0.99)),
    }

def verdict(r):
    tief = 'tief' if r['f0_median_hz'] < 125 else ('mittel' if r['f0_median_hz'] < 160 else 'hoch')
    var = r['variation_halbton_sd']
    lebendig = 'monoton' if var < 1.8 else ('lebendig' if var <= 6.5 else 'sehr bewegt')
    return 'Grundton %.0f Hz (%s) · Tonhöhen-Variation %.1f Halbtöne (%s) · Wärme %+.1f dB · %d Pausen' % (
        r['f0_median_hz'], tief, var, lebendig, r['waerme_db'], r['pausen_anzahl'])

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    r = analyse(a[0], int(a[1]) if len(a) > 1 else 0)
    print(json.dumps(r, ensure_ascii=False) if '--json' in sys.argv else verdict(r))
