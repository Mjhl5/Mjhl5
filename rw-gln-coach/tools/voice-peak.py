#!/usr/bin/env python3
"""Spitzenpegel begrenzen: Dateien mit True Peak über −1 dB werden mit einem Begrenzer (−1,5 dBFS) neu kodiert.
Die Zeitachse bleibt gleich (Zeitmarken, Untertitel und Lip-Sync passen weiter).
Aufruf: python3 tools/voice-peak.py build/voice/spec-tafel.json [build/voice/spec-k5.json …]"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def peak(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
    return float(p[-1]) if p else -99.0


def dur(path):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip())


for spec_f in sys.argv[1:]:
    spec = json.load(open(spec_f))
    for job in spec['jobs']:
        mp3 = os.path.join(ROOT, job['out'])
        if not os.path.exists(mp3): continue
        p = peak(mp3)
        if p <= -1.0: continue
        tmp = mp3 + '.lim.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', 'alimiter=limit=0.84:attack=2:release=40:level=disabled', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', str(spec.get('kbps', 48)) + 'k', tmp], check=True)
        d0, d1 = dur(mp3), dur(tmp)
        if abs(d0 - d1) > 0.08:
            print('%-24s Dauer weicht ab (%.2f → %.2f), übersprungen' % (job['id'], d0, d1)); os.remove(tmp); continue
        os.replace(tmp, mp3)
        res_f = os.path.join(ROOT, 'build', 'voice', 'out', job['id'] + '.json')
        if os.path.exists(res_f): os.utime(res_f)  # Ergebnis gilt weiter für die neue Datei
        print('%-24s Spitze %+.1f dB → %+.1f dB' % (job['id'], p, peak(mp3)), flush=True)
