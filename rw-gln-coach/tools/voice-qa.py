#!/usr/bin/env python3
"""Qualitätsprüfung der Tonspuren – jedes Video/jede Datei einzeln.

Aufruf: python3 tools/voice-qa.py build/voice/spec-k5.json [--asr 8] [--model small] [--out build/voice/qa-k5.json]

1) Alle Sätze (ohne Spracherkennung): Länge, Sprechtempo (Zeichen/s), Sprachanteil (findet stumme oder abgebrochene Sätze),
   Lautheit und Übersteuerung der Datei.
2) Stichprobe je Datei (--asr N Sätze, fester Zufall): lokale Spracherkennung (faster-whisper) und Wortgenauigkeit gegen den Soll-Text,
   zusätzlich ohne Zahlwörter (die Erkennung schreibt Kontonummern als Ziffern, z. B. „achtundzwanzig achtzig“ → „2880“; maßgeblich für „OK“).
   Zahlen, die die Erkennung als Ziffern schreibt, werden vorher in Wörter umgesetzt (num2words).
"""
import json, os, random, re, subprocess, sys, difflib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 16000


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def loudness(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
    return (float(i[-1]) if i else None, float(p[-1]) if p else None)


def words(t):
    from num2words import num2words
    t = re.sub(r'(\d+)\.(?=\s)', lambda m: num2words(int(m.group(1)), lang='de', to='ordinal'), t)
    t = re.sub(r'(\d+),(\d+)', lambda m: num2words(int(m.group(1)), lang='de') + ' komma ' + ' '.join(num2words(int(d), lang='de') for d in m.group(2)), t)
    t = re.sub(r'\d{1,3}(?:\.\d{3})+|\d+', lambda m: num2words(int(m.group(0).replace('.', '')), lang='de'), t)
    t = t.replace('%', ' prozent').replace('€', ' euro').replace('§', ' paragraf ').lower().replace('ß', 'ss').replace('-', '')
    out = []
    for w in re.sub(r'[^a-zäöü0-9 ]+', ' ', t).split():
        if re.search(r'(eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|zig|ssig|hundert|tausend|erst|dritt)', w):
            w = re.sub(r'^ein(hundert|tausend)', r'\1', w); w = re.sub(r'(st|t)e[nrms]?$', r'\1', w)
        out.append(w)
    return out


NUMW = None


def is_num(w):
    import re as _re
    return bool(_re.fullmatch(r'[0-9]+|(null|eins?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|und|hundert|tausend|zig|ssig|zehn|komma|millionen?|erst|zweit|dritt|viert|fünft|sechst|siebt|acht|neunt|zehnt|st|t|e|en|er)+', w))


def accuracy(ref, hyp, skip_numbers=False):
    r, h = words(ref), words(hyp)
    if skip_numbers:
        r, h = [w for w in r if not is_num(w)], [w for w in h if not is_num(w)]
    sm = difflib.SequenceMatcher(a=r, b=h, autojunk=False)
    return sum(b.size for b in sm.get_matching_blocks()) / max(1, len(r))


def main():
    spec = json.load(open(sys.argv[1]))
    n_asr = int(arg('--asr', '0'))
    out_path = arg('--out', os.path.join(ROOT, 'build', 'voice', 'qa-' + os.path.basename(sys.argv[1]).replace('spec-', '')))
    model = None
    if n_asr:
        from faster_whisper import WhisperModel
        model = WhisperModel(arg('--model', 'small'), device='cpu', compute_type='int8', cpu_threads=int(arg('--threads', '4')))
    report = []
    for job in spec['jobs']:
        res_f = os.path.join(ROOT, 'build', 'voice', 'out', job['id'] + '.json')
        mp3 = os.path.join(ROOT, job['out'])
        if not (os.path.exists(res_f) and os.path.exists(mp3)):
            report.append({'id': job['id'], 'status': 'fehlt'}); print('%-24s FEHLT' % job['id'], flush=True); continue
        res = json.load(open(res_f))
        # Texte immer über die in der Aufnahme gespeicherten Schlüssel zuordnen (nicht über die Position)
        if res.get('keys'):
            by_key = {u['key']: u for u in job['units']}
            job = dict(job, units=[by_key.get(k, {'key': k, 'text': t}) for k, t in zip(res['keys'], res.get('texts', [''] * len(res['keys'])))])
        x = decode(mp3)
        lufs, peak = loudness(mp3)
        units, flags = [], []
        for i, (u, (s, e)) in enumerate(zip(job['units'], res['u'])):
            seg = x[int(s * SR):int(e * SR)]
            dur = e - s
            n = int(0.05 * SR)
            fr = [seg[k:k + n] for k in range(0, max(0, len(seg) - n), n)]
            db = np.array([20 * np.log10(float(np.sqrt(np.mean(f * f))) + 1e-9) for f in fr]) if fr else np.array([-90.0])
            speech = float(np.mean(db > -40))
            rate = len(u['text']) / max(0.05, dur)
            un = {'i': i, 'key': u['key'], 'dur': round(dur, 2), 'speech': round(speech, 2), 'rate': round(rate, 1)}
            if dur < 0.35 or speech < 0.45 or not (6 <= rate <= 24):
                un['flag'] = 'Länge/Tempo/Sprachanteil auffällig'; flags.append(un)
            units.append(un)
        asr = []
        if model:
            rnd = random.Random(job['id'])
            pick = sorted(rnd.sample(range(len(units)), min(n_asr, len(units))))
            for i in pick:
                s, e = res['u'][i]
                seg = x[int(max(0, s - 0.05) * SR):int((e + 0.1) * SR)]
                segs, _ = model.transcribe(seg, language='de', beam_size=5, vad_filter=False, condition_on_previous_text=False)
                hyp = ' '.join(t.text.strip() for t in segs)
                acc = accuracy(job['units'][i]['text'], hyp)
                acc_w = accuracy(job['units'][i]['text'], hyp, True)
                asr.append({'i': i, 'acc': round(acc, 3), 'acc_words': round(acc_w, 3), 'hyp': hyp, 'ref': job['units'][i]['text']})
        mean_acc = round(float(np.mean([a['acc'] for a in asr])), 3) if asr else None
        mean_w = round(float(np.mean([a['acc_words'] for a in asr])), 3) if asr else None
        low = [a for a in asr if a['acc_words'] < 0.75]
        ok = not flags and (lufs is None or -18.5 <= lufs <= -13.5) and (peak is None or peak <= -0.3) and (mean_w is None or (mean_w >= 0.85 and not low))
        report.append({'id': job['id'], 'status': 'ok' if ok else 'prüfen', 'dur': res['dur'], 'units': len(units), 'lufs': lufs, 'peak': peak, 'flags': flags, 'asr_mean': mean_acc, 'asr_words': mean_w, 'asr': asr})
        print('%-24s %-6s %7.1f s  %3d Sätze  %6s LUFS  Spitze %5s dB  Stichprobe %s %s' % (job['id'], 'OK' if ok else 'PRÜFEN', res['dur'], len(units), lufs, peak,
              ('%.1f %% (Wörter ohne Zahlen %.1f %%)' % (mean_acc * 100, mean_w * 100)) if mean_acc is not None else '–', ('· ' + str(len(flags)) + ' auffällige Sätze' if flags else '') + ('· ' + str(len(low)) + ' unklare Sätze' if low else '')), flush=True)
    json.dump(report, open(out_path, 'w'), ensure_ascii=False, indent=1)
    good = sum(1 for r in report if r['status'] == 'ok')
    print('Ergebnis: %d von %d Dateien in Ordnung · Bericht: %s' % (good, len(report), os.path.relpath(out_path, ROOT)))


if __name__ == '__main__':
    main()
