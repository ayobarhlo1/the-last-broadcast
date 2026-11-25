"""mix03.py <project> <tier> — No. 03 soundtrack: synthesised mood score + SFX + the director's VO, mixed to the director's
measured rules (references/music-direction.md): music ≥ 12 dB under the voice on EVERY line (target median −20…−23 dB),
ducking holds across gaps < 0.9 s, 0.5 s ramps, no hard cuts. Writes renders/<tier>/audio/mix03.wav (pre-loudness) and a
per-line balance report renders/<tier>/audio/balance.txt."""
import json, os, sys, re
import numpy as np
P = os.path.abspath(sys.argv[1]); tier = sys.argv[2] if len(sys.argv) > 2 else 'final'
SK = json.load(open(os.path.join(P, 'project.json'))).get('studio_skill') or '/root/.claude/skills/synced/7b22353c-b83b-43e1-a408-ef9c96eb702e_b55915b0-f561-48ee-b437-66abd543dda1/what-if-cinematic-studio'
sys.path.insert(0, os.path.join(SK, 'tools'))
import audio as A
from studio_lib import abs_time, word_time
SR = A.SR
plan = json.load(open(os.path.join(P, 'renders/plan/plan.json'))); TL = json.load(open(os.path.join(P, 'renders/plan/timeline.json')))
PJ = json.load(open(os.path.join(P, 'project.json'))); L = {l['id']: l for l in TL['lines']}
total = plan['total'] + 0.5; N = int(total * SR)
music = np.zeros(N); fx = np.zeros(N); vo = np.zeros(N)
moods = sorted([{'t': abs_time(m['at'], L), 'mood': m['mood'], 'gain': m.get('gain', 1)} for m in PJ['moods']], key=lambda m: m['t'])
for i, m in enumerate(moods):
    a = m['t']; b = moods[i + 1]['t'] if i + 1 < len(moods) else total
    seg = A.MOODS[m['mood']](b - a + 1.2) * m['gain']; e = A.env(len(seg), 0.6 if i else 0.05, 1.2); p = int(a * SR)
    music[p:p + len(seg)] += (seg * e)[:N - p]
cues = [(t, n, g) for s in plan['shots'] for t, n, g in s['sfx']]
for l in TL['lines']:   # SLAM words get the slam hit
    toks = re.findall(r'\^[^^]+\^|\*[^*]+\*|\S+', l['text']); i = 0
    for tk in toks:
        if tk.startswith('^'): cues.append((word_time(l, i), 'slam', 0.8))
        i += len(tk.strip('*').split()) if tk.startswith('*') else 1
cache = {}
for t, nm, g in cues:
    if nm not in A.SFX: continue
    s = cache.setdefault(nm, A.SFX[nm]()) * g; p = int(t * SR)
    if 0 <= p < N: fx[p:p + len(s)] += s[:N - p]
spans = []
for ln in TL['lines']:
    f = os.path.join(P, 'audio/voice', ln['id'] + '.mp3')
    if os.path.exists(f):
        a = A.read_audio(f); p = int(ln['start'] * SR); vo[p:p + len(a)] += a[:N - p]; spans.append((ln['id'], ln['start'], ln['start'] + len(a) / SR))
# voice-active mask: line spans, gaps < 0.9 s bridged, 0.5 s ramps
mask = np.zeros(N)
for _, a, b in spans: mask[int(a * SR):int(b * SR)] = 1
gap = 0
for k in range(1, len(spans)):
    if spans[k][1] - spans[k - 1][2] < 0.9: mask[int(spans[k - 1][2] * SR):int(spans[k][1] * SR)] = 1
ramp = int(0.5 * SR)
def smooth(x, n=ramp):
    c = np.cumsum(np.concatenate([[0.0], x])); y = (c[n:] - c[:-n]) / n
    pad = n // 2; return np.concatenate([np.full(pad, y[0]), y, np.full(len(x) - len(y) - pad, y[-1])])
mask = np.clip(smooth(mask), 0, 1)
BASE = 2.0; DUCK = 10 ** (-12 / 20)          # music sits at BASE, and a further −12 dB whenever the voice is speaking
mus = music * BASE * (1 - mask * (1 - DUCK))
fxm = fx * 0.55 * (1 - mask * (1 - 10 ** (-5 / 20)))
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
def balance(m):
    out = []
    for i, a, b in spans:
        s, e = int(a * SR), int(b * SR); out.append((i, 20 * np.log10(rms(m[s:e]) / rms(vo[s:e]))))
    return out
# guarantee: every line ≥ 12 dB under the voice (local extra cut where a loud passage still pokes up)
for _ in range(6):
    bal = balance(mus); worst = [(i, d) for i, d in bal if d > -14.0]
    if not worst: break
    for i, d in worst:
        _, a, b = next(x for x in spans if x[0] == i); s, e = int((a - 0.4) * SR), int((b + 0.4) * SR)
        g = np.ones(N); g[max(0, s):e] = 10 ** ((-14.5 - d) / 20); g = smooth(g); mus *= g
bal = balance(mus); ds = sorted(d for _, d in bal if d > -60)
mix = mus + fxm + vo
mix /= max(1e-6, np.max(np.abs(mix))) / 0.89
out = os.path.join(P, 'renders', tier, 'audio'); os.makedirs(out, exist_ok=True)
import wave
with wave.open(os.path.join(out, 'mix03.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())
rep = [f'music vs voice per line: worst {ds[-1]:.1f} dB · median {ds[len(ds) // 2]:.1f} dB · best {ds[0]:.1f} dB (target: every line ≤ −12, median −20…−23)']
rep += [f'{i:>5} {d:6.1f} dB' for i, d in bal]
open(os.path.join(out, 'balance.txt'), 'w').write('\n'.join(rep) + '\n'); print(rep[0])
