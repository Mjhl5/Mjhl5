#!/usr/bin/env python3
"""Gezielte Neuaufnahme einzelner Sätze („best of N“).

Aufruf: python3 tools/voice-retake.py build/voice/spec-k5.json --from-qa build/voice/qa-k5.json [--tries 5]
        python3 tools/voice-retake.py build/voice/spec-tafel.json --changed   (nur Sätze mit geändertem Sprechtext neu)
        python3 tools/voice-retake.py build/voice/spec-tafel.json --long 220  (lange Abschnitte in Teilen neu, damit nichts verschluckt wird)
        python3 tools/voice-retake.py build/voice/spec-k5.json --units k5-55b:33,k5-533b:29

Für jeden Satz werden N Varianten erzeugt (die Stimme variiert leicht von Durchgang zu Durchgang), gleich nachbearbeitet
(Tonhöhe, Wärme), auf die Lautstärke des alten Satzes angeglichen und mit der lokalen Spracherkennung bewertet.
Nur wenn eine Variante klar verständlicher ist als der alte Satz, wird sie zeitgenau eingesetzt; Zeitmarken und
Mundbewegung (env) der Datei werden neu berechnet.
"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
OUT = os.path.join(ROOT, 'build', 'voice', 'out')


def load_mod(name, file):
    import importlib.util
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'tools', file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


synth = load_mod('piper_synth', 'piper-synth.py')
qa = load_mod('voice_qa', 'voice-qa.py')


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def decode(path, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def process(a, sr, pitch):
    """gleiche Nachbearbeitung wie piper-synth (ohne Lautheits-Normalisierung der ganzen Datei)"""
    with tempfile.TemporaryDirectory() as d:
        i, o = os.path.join(d, 'i.wav'), os.path.join(d, 'o.wav')
        with wave.open(i, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
        af = 'rubberband=pitch=%.5f:formant=preserved:pitchq=quality,bass=g=2:f=140:w=0.8' % (2 ** (pitch / 12))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', i, '-af', af, '-ar', str(sr), o], check=True)
        return decode(o, sr)


def rms(x):
    x = x[np.abs(x) > 0.01]
    return float(np.sqrt(np.mean(x * x))) if len(x) else 1e-6


def main():
    spec = json.load(open(sys.argv[1]))
    jobs = {j['id']: j for j in spec['jobs']}
    targets = {}
    if '--from-qa' in sys.argv:
        for r in json.load(open(arg('--from-qa'))):
            for a in r.get('asr', []):
                if a.get('acc_words', a['acc']) < 0.75:
                    targets.setdefault(r['id'], []).append(a['i'])
    if '--units' in sys.argv:
        for t in arg('--units').split(','):
            j, i = t.rsplit(':', 1); targets.setdefault(j, []).append(int(i))
    forced = {}
    if '--changed' in sys.argv:
        for jid, job in jobs.items():
            f = os.path.join(OUT, jid + '.json')
            if not os.path.exists(f): continue
            r = json.load(open(f))
            if not r.get('keys') or not r.get('texts'): continue
            now = {u['key']: u['text'] for u in job['units']}
            for i, (k, t) in enumerate(zip(r['keys'], r['texts'])):
                if k in now and now[k] != t:
                    targets.setdefault(jid, []).append(i); forced[(jid, i)] = now[k]
    if '--long' in sys.argv:
        import re
        lim = int(arg('--long'))
        for jid, job in jobs.items():
            f = os.path.join(OUT, jid + '.json')
            if not os.path.exists(f): continue
            r = json.load(open(f))
            for i, t in enumerate(r.get('texts') or [u['text'] for u in job['units']]):
                if max(len(x) for x in re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ])', t)) >= lim:
                    targets.setdefault(jid, []).append(i); forced[(jid, i)] = t
    tries = int(arg('--tries', '5'))
    from faster_whisper import WhisperModel
    asr = WhisperModel(arg('--model', 'small'), device='cpu', compute_type='int8', cpu_threads=int(arg('--threads', '4')))
    voice = PiperVoice.load(spec['model'])
    sr = voice.config.sample_rate
    cfg = SynthesisConfig(length_scale=spec.get('length_scale', 1.12), noise_scale=spec.get('noise_scale', 0.5), noise_w_scale=spec.get('noise_w', 0.7), normalize_audio=True)

    def score(x, text):
        y = np.interp(np.arange(0, len(x), sr / 16000.0), np.arange(len(x)), x).astype(np.float32)
        segs, _ = asr.transcribe(y, language='de', beam_size=5, vad_filter=False, condition_on_previous_text=False)
        hyp = ' '.join(s.text.strip() for s in segs)
        return qa.accuracy(text, hyp, True), hyp

    for jid, idxs in sorted(targets.items()):
        job, res_f = jobs[jid], os.path.join(OUT, jid + '.json')
        res = json.load(open(res_f)); mp3 = os.path.join(ROOT, job['out'])
        x = decode(mp3, sr)
        changed = 0
        for i in sorted(set(idxs), reverse=True):  # von hinten, damit frühere Zeitmarken gültig bleiben
            s, e = res['u'][i]; a, b = int(s * sr), int(e * sr)
            old = x[a:b]
            keyed = res.get('keys') and {u['key']: u['text'] for u in job['units']}
            text = forced.get((jid, i)) or (keyed[res['keys'][i]] if keyed and res['keys'][i] in keyed else job['units'][i]['text'])
            old_score, old_hyp = score(old, text)
            best = (-1.0, None, old_hyp) if (jid, i) in forced else (old_score, None, old_hyp)
            for t in range(tries):
                cand = process(synth.synth_unit(voice, cfg, text), sr, float(spec.get('pitch', -0.7)))
                cand = np.concatenate([np.zeros(int(synth.EDGE * sr), dtype=np.float32), cand, np.zeros(int(synth.EDGE * sr), dtype=np.float32)])
                cand = cand * (rms(old) / rms(cand))
                sc, hyp = score(cand, text)
                if sc > best[0] + 0.05:
                    best = (sc, cand, hyp)
                if best[0] >= 0.97 or ((jid, i) in forced and t >= 1 and best[0] >= 0.85):
                    break
            if best[1] is None:
                print('%-10s Satz %3d bleibt (%.2f): %s' % (jid, i, old_score, old_hyp[:70]), flush=True); continue
            if res.get('texts'): res['texts'][i] = text
            new = np.clip(best[1], -0.99, 0.99).astype(np.float32)
            delta = (len(new) - (b - a)) / sr
            x = np.concatenate([x[:a], new, x[b:]])
            res['u'][i] = [round(s, 3), round(s + len(new) / sr, 3)]
            for k in range(i + 1, len(res['u'])):
                res['u'][k] = [round(res['u'][k][0] + delta, 3), round(res['u'][k][1] + delta, 3)]
            changed += 1
            print('%-10s Satz %3d ersetzt: %.2f → %.2f · %s' % (jid, i, old_score, best[0], best[2][:70]), flush=True)
        if not changed:
            continue
        with tempfile.TemporaryDirectory() as d:
            w_ = os.path.join(d, 'x.wav')
            with wave.open(w_, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
            tmp_mp3 = mp3 + '.neu.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w_, '-af', 'alimiter=limit=0.84:attack=2:release=40:level=disabled', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', str(spec.get('kbps', 48)) + 'k', tmp_mp3], check=True)
            os.replace(tmp_mp3, mp3)
        y = decode(mp3, sr)
        res['dur'] = round(len(y) / sr, 2)
        res['u'] = [[s, min(e, res['dur'])] for s, e in res['u']]
        res['env'] = synth.envelope(y, sr)
        if res.get('texts'): res['chars'] = sum(len(t) for t in res['texts'])
        json.dump(res, open(res_f, 'w'), ensure_ascii=False)
        print('%-10s %d Satz/Sätze ersetzt, neue Dauer %.1f s' % (jid, changed, res['dur']), flush=True)


if __name__ == '__main__':
    main()
