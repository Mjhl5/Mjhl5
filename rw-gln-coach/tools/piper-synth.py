#!/usr/bin/env python3
"""Sprachaufnahmen mit Piper (Open Source, lokal) – Stimme Thorsten (Thorsten-Voice, CC0).

Aufruf: python3 tools/piper-synth.py build/voice/spec.json [--only id1,id2] [--force]
spec.json = { model, length_scale, noise_scale, noise_w, pitch, jobs: [ { id, out, units: [ { key, text, gap } ] } ] }

Jeder Satz (jede Einheit) wird einzeln erzeugt und mit festen Pausen aneinandergesetzt.
Daher sind die Zeitmarken exakt (keine nachträgliche Ausrichtung nötig).
Danach: Stimme 0,7 Halbtöne tiefer (Formanten bleiben, klingt natürlich),
leichte Wärme (Bass +2 dB), Lautheit −16 LUFS, MP3 mono.
Ergebnis je Job: <out>.mp3 und build/voice/out/<id>.json = { dur, u: [[start, ende], …], env } (env = Mundöffnung 0–9 je 50 ms).
"""
import json, os, subprocess, sys, time, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTDIR = os.path.join(ROOT, 'build', 'voice', 'out')
SENT_GAP = 0.30   # Pause zwischen Sätzen innerhalb einer Einheit
EDGE = 0.04       # Rand der Zeitmarken


def trim(a, sr, thr=0.006):
    """Stille am Anfang/Ende eines Satzes kürzen (lässt 40 ms stehen)."""
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    pad = int(0.04 * sr)
    return a[max(0, idx[0] - pad): min(len(a), idx[-1] + pad)]


def envelope(x, sr, hop=0.05):
    """Mundöffnung 0–9 je 50 ms: Stille = 0, Sprache je Datei auf 1–9 skaliert (10.–97. Perzentil)."""
    n = int(hop * sr)
    frames = len(x) // n
    db = np.array([20 * np.log10(float(np.sqrt(np.mean(x[i * n:(i + 1) * n] ** 2))) + 1e-9) for i in range(frames)])
    act = db[db > -44]
    lo, hi = (np.percentile(act, 10), np.percentile(act, 97)) if len(act) > 10 else (-40, -15)
    out = []
    for d in db:
        if d <= -44:
            out.append('0')
        else:
            v = max(0.0, min(1.0, (d - lo) / max(1e-6, hi - lo)))
            out.append(str(int(round(1 + v * 8))))
    return ''.join(out)


def decode(path, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def run_job(voice, cfg, spec, job):
    sr = voice.config.sample_rate
    pieces, times, t = [], [], 0.0
    for u in job['units']:
        gap = float(u.get('gap', 0)) if pieces else 0.15
        if gap > 0:
            pieces.append(np.zeros(int(gap * sr), dtype=np.float32)); t += gap
        start = t
        chunks = list(voice.synthesize(u['text'], syn_config=cfg))
        for k, ch in enumerate(chunks):
            a = trim(ch.audio_float_array.astype(np.float32), sr)
            if k > 0:
                pieces.append(np.zeros(int(SENT_GAP * sr), dtype=np.float32)); t += SENT_GAP
            pieces.append(a); t += len(a) / sr
        times.append([round(max(0, start - EDGE), 3), round(t + EDGE, 3)])
    pieces.append(np.zeros(int(0.5 * sr), dtype=np.float32))
    audio = np.concatenate(pieces)
    tmp = os.path.join(OUTDIR, job['id'] + '.raw.wav')
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    pitch = 2 ** (float(spec.get('pitch', -0.7)) / 12)
    out = os.path.join(ROOT, job['out'])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    af = 'rubberband=pitch=%.5f:formant=preserved:pitchq=quality,bass=g=2:f=140:w=0.8,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=%d' % (pitch, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', str(spec.get('kbps', 48)) + 'k', out], check=True)
    x = decode(out, sr)
    dur = len(x) / sr
    os.remove(tmp)
    res = {'id': job['id'], 'dur': round(dur, 2), 'u': [[s, min(e, round(dur, 3))] for s, e in times], 'env': envelope(x, sr), 'chars': sum(len(u['text']) for u in job['units']),
           'keys': [u['key'] for u in job['units']], 'texts': [u['text'] for u in job['units']]}
    with open(os.path.join(OUTDIR, job['id'] + '.json'), 'w') as f:
        json.dump(res, f, ensure_ascii=False)
    return res


def main():
    spec = json.load(open(sys.argv[1]))
    only = None
    if '--only' in sys.argv:
        only = set(sys.argv[sys.argv.index('--only') + 1].split(','))
    force = '--force' in sys.argv
    os.makedirs(OUTDIR, exist_ok=True)
    voice = PiperVoice.load(spec['model'])
    cfg = SynthesisConfig(length_scale=spec.get('length_scale', 1.1), noise_scale=spec.get('noise_scale', 0.6), noise_w_scale=spec.get('noise_w', 0.8), normalize_audio=True)
    for job in spec['jobs']:
        if only and job['id'] not in only:
            continue
        done = os.path.join(OUTDIR, job['id'] + '.json')
        if not force and os.path.exists(done) and os.path.exists(os.path.join(ROOT, job['out'])):
            prev = json.load(open(done))
            same = prev.get('texts') == [u['text'] for u in job['units']] if prev.get('texts') else prev.get('chars') == sum(len(u['text']) for u in job['units'])
            if same and len(prev['u']) == len(job['units']):
                continue
        t0 = time.time()
        r = run_job(voice, cfg, spec, job)
        print('%-14s %7.1f s Audio  %5.1f s Rechenzeit  %d Einheiten' % (job['id'], r['dur'], time.time() - t0, len(r['u'])), flush=True)


if __name__ == '__main__':
    main()
