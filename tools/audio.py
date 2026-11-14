"""Synthesised score + SFX + voiceover mix for THE LAST BROADCAST.
Everything is generated with numpy — no sample libraries, no licences.
usage: python3 audio.py <cues.json> <timeline.json> <episode_dir> <out.wav>
"""
import json, sys, os, subprocess, wave
import numpy as np

SR = 48000
rs = np.random.default_rng(7)

def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.2):
    e = np.ones(n); na, nr = min(n // 2, int(a * SR)), min(n // 2, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr and nr < n: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lp_fast(x, cut):  # cheap block one-pole via cumulative filter (vectorised approx)
    from numpy.lib.stride_tricks import sliding_window_view as sw
    k = max(1, int(SR / cut / 2)); ker = np.ones(k) / k
    return np.convolve(x, ker, mode='same')
def noise(d): return rs.standard_normal(int(d * SR))
def note(f): return 440 * 2 ** ((f - 69) / 12)

# ---------------- SFX ----------------
def sfx_whoosh():
    d = 0.6; n = noise(d); t = t_(d)
    sweep = np.sin(np.pi * t / d) ** 2
    x = t / d; hi = (n - lp_fast(n, 400)) * (1 - x) + (n - lp_fast(n, 3400)) * x
    return lp_fast(hi, 6000) * sweep * 0.35
def sfx_slam():
    d = 1.4; t = t_(d)
    f = 70 * np.exp(-t * 3) + 38
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    hit = lp_fast(noise(d), 2500) * np.exp(-t * 18) * 0.8
    return (boom * 0.9 + hit) * 0.9
def sfx_flap():
    d = 0.7; out = np.zeros(int(d * SR))
    for i in range(14):
        p = int((i * 0.045 + rs.random() * 0.01) * SR); c = lp_fast(noise(0.012), 3500) * env(int(0.012 * SR), 0.0005, 0.008)
        out[p:p + len(c)] += c * 0.5
    return out
def sfx_alert():
    out = np.zeros(int(1.9 * SR))
    for k in range(3):
        for j, f in enumerate([988, 784]):
            t = t_(0.16); tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.005, 0.05)
            p = int((k * 0.6 + j * 0.2) * SR); out[p:p + len(t)] += tone * 0.32
    return out
def sfx_tick():
    t = t_(0.05); return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 120) * 0.25
def sfx_pop():
    t = t_(0.12); f = 500 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.3
def sfx_riser():
    d = 2.0; t = t_(d); f = 200 * 2 ** (t * 2)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 + lp_fast(noise(d), 3000) * 0.1) * (t / d) ** 2
def sfx_glitch():
    d = 0.5; n = noise(d); g = (np.sin(2 * np.pi * 37 * t_(d)) > 0).astype(float)
    return lp_fast(n, 5000) * g * np.exp(-t_(d) * 4) * 0.35
def sfx_heartbeat():
    out = np.zeros(int(1.2 * SR))
    for o, a in [(0, 1), (0.22, 0.7)]:
        t = t_(0.2); b = np.sin(2 * np.pi * 50 * t) * np.exp(-t * 22) * a
        p = int(o * SR); out[p:p + len(b)] += b * 0.8
    return out
def sfx_crowd():
    d = 4.0; n = lp_fast(noise(d), 900) - lp_fast(noise(d), 150)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t_(d) + rs.random() * 6)
    return n * mod * env(len(n), 0.8, 1.2) * 0.25
def sfx_chime():
    out = np.zeros(int(2.2 * SR))
    for i, m in enumerate([72, 76, 79, 84]):
        t = t_(1.6); tone = (np.sin(2 * np.pi * note(m) * t) + 0.25 * np.sin(4 * np.pi * note(m) * t)) * np.exp(-t * 3)
        p = int(i * 0.12 * SR); out[p:p + len(t)] += tone * 0.18
    return out
def sfx_static():
    d = 1.0; return (noise(d) - lp_fast(noise(d), 1500)) * 0.12 * env(int(d * SR), 0.01, 0.3)
def sfx_ring():
    out = np.zeros(int(2.4 * SR))
    for k in range(2):
        t = t_(0.8); tone = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.12 * env(len(t), 0.01, 0.05)
        p = int(k * 1.3 * SR); out[p:p + len(t)] += tone
    return out
SFX = {k[4:]: v for k, v in globals().items() if k.startswith('sfx_')}

# ---------------- MUSIC (moods) ----------------
def pad(freqs, d, bright=0.3, amp=0.12):
    t = t_(d); s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            s += np.sin(2 * np.pi * ff * t + rs.random() * 6) + bright * np.sin(4 * np.pi * ff * t)
    return s / (len(freqs) * 2) * amp
def pluck(f, d=0.6, amp=0.2):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7) * amp
def mood_sunny(d):
    out = np.zeros(int(d * SR)); beat = 60 / 112
    chords = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]]
    i = 0; tt = 0.0
    while tt < d:
        ch = chords[(i // 8) % 4]; m = ch[i % 3] + (12 if i % 4 == 3 else 0)
        p = int(tt * SR); pl = pluck(note(m), 0.5, 0.06); out[p:p + len(pl)] += pl[:len(out) - p]
        if i % 8 == 0:
            pd = pad([note(x - 12) for x in ch], min(beat * 8, d - tt), 0.2, 0.07); out[p:p + len(pd)] += pd[:len(out) - p]
        tt += beat / 2; i += 1
    return out
def mood_tense(d):
    t = t_(d)
    drone = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.41 * t) * 0.3 + np.sin(2 * np.pi * 110.3 * t) * 0.15)
    drone *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t)
    wind = lp_fast(noise(d), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t + 1)) * 0.6
    pulse = np.zeros_like(t)
    for k in np.arange(0, d, 1.0):
        p = int(k * SR); b = np.sin(2 * np.pi * 60 * t_(0.25)) * np.exp(-t_(0.25) * 14); pulse[p:p + len(b)] += b[:len(pulse) - p] * 0.5
    hi = pad([note(81), note(84)], d, 0.1, 0.03) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t))
    return drone * 0.07 + wind * 0.035 + pulse * 0.0 + hi * 0.8
def mood_hopeful(d):
    out = np.zeros(int(d * SR)); bar = 2.6
    chords = [[53, 57, 60, 64], [48, 52, 55, 59], [45, 48, 52, 57], [43, 47, 50, 55]]  # Fmaj7 Cmaj7 Am7 G
    tt = 0.0; i = 0
    while tt < d:
        ch = chords[i % 4]; p = int(tt * SR)
        pd = pad([note(x) for x in ch], min(bar + 0.6, d - tt), 0.25, 0.09) * env(int(min(bar + 0.6, d - tt) * SR), 0.6, 0.8)
        out[p:p + len(pd)] += pd[:len(out) - p]
        for k, m in enumerate([ch[-1] + 12, ch[1] + 12, ch[2] + 12]):
            q = int((tt + k * bar / 3) * SR)
            if q < len(out): pl = pluck(note(m), 1.2, 0.07); out[q:q + len(pl)] += pl[:len(out) - q]
        tt += bar; i += 1
    return out
def mood_silence(d): return np.zeros(int(d * SR))
MOODS = {'sunny': mood_sunny, 'tense': mood_tense, 'hopeful': mood_hopeful, 'silence': mood_silence}

def read_audio(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768

def main(cues_p, tl_p, ep, out_p):
    C = json.load(open(cues_p)); TL = json.load(open(tl_p)); total = C['total'] + 0.5
    N = int(total * SR); music = np.zeros(N); fx = np.zeros(N); vo = np.zeros(N)
    # music sections with 1.2 s crossfades
    moods = sorted(C['moods'], key=lambda m: m['t'])
    for i, m in enumerate(moods):
        a = m['t']; b = moods[i + 1]['t'] if i + 1 < len(moods) else total
        seg = MOODS[m['mood']](b - a + 1.2) * m.get('gain', 1.0)
        e = env(len(seg), 0.6 if i else 0.05, 1.2); p = int(a * SR)
        music[p:p + len(seg)] += (seg * e)[:N - p]
    cache = {}
    for c in C['cues']:
        nm = c['name']
        if nm not in SFX: continue
        if nm not in cache: cache[nm] = SFX[nm]()
        s = cache[nm] * c.get('gain', 1); p = int(c['t'] * SR)
        if p < N: fx[p:p + len(s)] += s[:N - p]
    # voiceover: one file per line, placed at the line start
    have_vo = False
    for ln in TL['lines']:
        for ext in ('mp3', 'wav', 'm4a'):
            f = os.path.join(ep, 'voice', f"{ln['id']}.{ext}")
            if os.path.exists(f):
                a = read_audio(f); p = int(ln['start'] * SR); vo[p:p + len(a)] += a[:N - p]; have_vo = True; break
    # duck music under voice
    if have_vo:
        envl = lp_fast((np.abs(vo) > 0.02).astype(float), 4); music *= 1 - 0.55 * np.clip(envl * 3, 0, 1)
    mix = music * 0.45 + fx * 0.7 + vo * 1.0   # subtle bed: music sits ~7 dB lower
    mix /= max(1e-6, np.max(np.abs(mix))) / 0.89
    st = np.stack([mix, mix], 1)
    with wave.open(out_p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
    print('audio', out_p, f'{total:.1f}s', 'voice:' + ('yes' if have_vo else 'none (scratch timing)'))

if __name__ == '__main__': main(*sys.argv[1:5])
