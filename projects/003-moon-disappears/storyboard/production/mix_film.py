"""Final soundtrack: the locked opening score (0–53.86 s, unchanged) + the film M&E (from 53.86 s) [+ the director's VO when supplied].
VO input (optional): audio/voice/ with one file per line named <ID>.wav/.mp3 (e.g. L017.wav), placed at each line's start in
renders/plan/timeline.json — run tools/timeline.py first so line starts follow the real VO lengths. When VO is present, music under
the opening is ducked −6 dB during lines too (the opening's CONTENT is unchanged). Output is loudness-normalised (−14 LUFS, −1.5 dBTP before AAC, so the encoded master stays ≤ −1 dBTP).
usage: python3 storyboard/production/mix_film.py <project> <film_ME.wav> <out.wav>"""
import json, os, subprocess, sys, wave, glob
import numpy as np
P, ME, OUT = sys.argv[1:4]; SR = 48000
def rd(p):
    if not p.endswith('.wav') or wave.open(p).getframerate() != SR:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
        return np.frombuffer(raw, np.int16).reshape(-1, 2) / 32768
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()) / 32768
    return x if x.shape[1] == 2 else np.repeat(x, 2, 1)
TL = json.load(open(os.path.join(P, 'renders/plan/timeline.json'))); _PJ = json.load(open(os.path.join(P, 'project.json'))); _S = json.load(open(os.path.join(P, _PJ.get('paths', {}).get('script', 'script.json'))))
_split = _PJ.get('opening_score_until') or next((l['id'] for l in _S['lines'] if l.get('scene', 1) != _S['lines'][0].get('scene', 1)), None)   # the film score takes over at this line
T0 = {l['id']: l for l in TL['lines']}[_split]['start']
OPS = os.path.join(P, 'audio/score/opening_score.wav')   # re-timed to the director's VO (same cues as v4.6); v4.6 kept for the provisional cut
V5 = os.path.join(P, 'audio/score/opening_score')         # [v5b] the cinematic hook, as stems (music | sfx+ambience)
STEMS = os.path.exists(V5 + '_music.wav')
if STEMS: op_m, op_f = rd(V5 + '_music.wav'), rd(V5 + '_fx.wav'); op = op_m + op_f
else: op = rd(OPS if os.path.exists(OPS) else os.path.join(P, 'audio/score/opening_score.wav'))
me = rd(ME)
mix = me.copy(); n = min(len(op), len(mix)); j0 = int(T0 * SR); f = int(0.25 * SR)
fade = np.ones(n); fade[j0:j0 + f] = np.linspace(1, 0, f)[:n - j0] if j0 < n else 1; fade[j0 + f:] = 0
opening = op[:n] * fade[:, None]   # (replaced below by the ducked stems when they exist)
vo = np.zeros_like(mix); have = []
for l in TL['lines']:
    c = [p for p in glob.glob(os.path.join(P, 'audio/voice', l['id'] + '.*')) if p.endswith(('.wav', '.mp3', '.m4a', '.flac'))]
    if not c: continue
    x = rd(c[0]); i = int(l['start'] * SR); j = min(len(vo), i + len(x)); vo[i:j] += x[:j - i]; have.append(l['id'])
if have:   # duck the opening's score under the VO as well (the film M&E is already ducked by film_score.py)
    g = np.ones(len(mix)); r = int(0.25 * SR)
    for l in TL['lines']:
        if l['id'] in have and l['start'] < T0:
            a, b = int(l['start'] * SR), int((l['end'] - l.get('gap', 0) + 0.6) * SR); g[a:b] = 0.32; g[max(0, a - r):a] = np.minimum(g[max(0, a - r):a], np.linspace(1, 0.32, a - max(0, a - r)))
    w4 = int(0.45 * SR); g = np.convolve(np.pad(g, (w4, w4), mode='edge'), np.ones(w4) / w4, 'same')[w4:-w4]   # [v5b] smooth release AND attack (no level jumps at line ends)
    # [step 6] the opening's score (content unchanged) sits −3 dB lower overall and ducks −10 dB under the voice, holding
    # through the short gaps between lines (the +0.6 s tail above) so it doesn't pump; its hits between lines still land.
    if STEMS:   # [v5b] only the opening's MUSIC ducks under the voice (−10 dB, holding through the short gaps); its sound design ducks
                # by −7 dB (as in the approved v4 mix) so the clock, the kick and the jet still land; loud music passages come down up to 30 %, smoothly
        gm = g[:n] * 0.85; gf = 0.45 + 0.55 * (g[:n] - 0.32) / 0.68
        m_ = op_m[:n] * gm[:, None]
        w = int(0.4 * SR); env = np.sqrt(np.convolve(np.mean(m_ ** 2, axis=1), np.ones(w) / w, 'same')) + 1e-9
        act = env[env > np.percentile(env, 30)]; lo, hi = np.percentile(act, 45), np.percentile(act, 75)
        k = np.clip(np.log(env / lo) / np.log(hi / lo), 0, 1); gl = np.convolve(1 - 0.3 * k, np.ones(int(1.5 * SR)) / int(1.5 * SR), 'same')
        opening = (m_ * gl[:, None] + op_f[:n] * gf[:, None]) * fade[:, None]
    else: opening = opening * (g[:n] * 0.7)[:, None]
    mix = mix + vo * 1.0
mix[:n] += opening
tmp = OUT + '.tmp.wav'
with wave.open(tmp, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix / max(1e-9, np.max(np.abs(mix))) * 0.89, -1, 1) * 32767).astype(np.int16).tobytes())
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr   # two-pass loudnorm
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), OUT], check=True); os.remove(tmp)
print(f'mix → {OUT}  VO lines: {len(have)} / {len(TL["lines"])}  ({"provisional M&E only — no VO supplied yet" if not have else "with VO"})')
