"""Camera-key helpers for the production scenes (bible §3): continuous moves are written as per-frame keys sampled from a
smooth path, so they never stop or hesitate halfway; two-key moves use the engine's own ease."""
import math
FPS = 30
def ss(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def keys(fn, dur):
    out = []
    for n in range(int(round(dur * FPS)) + 1):
        t = min(dur, n / FPS); p, r = fn(t)
        out.append({'t': round(t, 4), 'pos': [round(v, 4) for v in p], 'rot': [round(v, 3) for v in r]})
    return out
def ease2(p0, p1, r0=(0, 0, 0), r1=(0, 0, 0), dur=3.0):
    return [{'t': 0, 'pos': list(p0), 'rot': list(r0)}, {'t': dur, 'pos': list(p1), 'rot': list(r1)}]
def noise(t, seed, f=1.3):
    a = [(seed * 1.7 + k * 2.3) % 6.28 for k in range(3)]; fr = [f, f * 1.73, f * 2.61]
    return sum(math.sin(fr[k] * 2 * math.pi * t + a[k]) * w for k, w in enumerate((1, 0.5, 0.25))) / 1.75
L = lambda name, draw, depth=None, **k: {**{'name': name, 'draw': draw, 'lit': k.pop('lit', 0)}, **({'depth': depth} if depth else {}), **k}
E = lambda name, env, depth, **k: {'name': name, 'env': env, 'depth': depth, 'lit': k.pop('lit', 0), **k}
