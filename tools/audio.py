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
# ---------------- cinematic layer (v3) ----------------
def reverb(x, secs=2.4, wet=0.3, damp=3500, seed=3):
    """convolution with a decaying, darkened noise tail (a small hall)"""
    r = np.random.default_rng(seed); n = int(secs * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / secs))
    ir = lp_fast(ir, damp); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:L]
    out = np.zeros(L); out[:len(x)] += x * (1 - wet); out += y * wet * 0.9
    return out
def sfx_impact():                       # deep cinematic hit: sub drop + thump + air
    d = 3.2; t = t_(d)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 50 * np.exp(-t * 6)) / SR) * np.exp(-t * 1.4)
    thump = lp_fast(noise(d), 180) * np.exp(-t * 9) * 3
    air = (noise(d) - lp_fast(noise(d), 900)) * np.exp(-t * 14) * 0.25
    return reverb((sub * 0.9 + thump + air) * env(len(t), 0.002, 1.2), 3.0, 0.35) * 0.8
def sfx_braam():                        # trailer brass: detuned saw stack, slow swell, dark filter
    d = 3.4; t = t_(d); x = np.zeros_like(t)
    for f in (55, 82.41, 110, 164.8):
        for det in (-0.08, 0.0, 0.08):
            ph = 2 * np.pi * f * 2 ** (det / 12) * t
            x += sum(np.sin(k * ph) / k for k in range(1, 9))
    x = lp_fast(x / 12, 700) * (np.minimum(1, t / 0.08) * np.exp(-t * 0.9))
    return reverb(x * env(len(t), 0.01, 1.4), 3.0, 0.4) * 0.55
def sfx_whoosh():                       # smooth air pass with a short tail
    d = 1.1; t = t_(d); n = noise(d); x = t / d
    band = (lp_fast(n, 2600) - lp_fast(n, 260)) * (np.sin(np.pi * np.clip(x * 1.25, 0, 1)) ** 3)
    return reverb(band * 0.5, 1.4, 0.3)
def sfx_riser():                        # tension swell into a cut
    d = 2.6; t = t_(d); k = (t / d) ** 2.2
    tone = sum(np.sin(2 * np.pi * np.cumsum(f0 * 2 ** (t / d * 1.5)) / SR) for f0 in (110, 165, 220)) / 3
    air = (lp_fast(noise(d), 4000) - lp_fast(noise(d), 500)) * 0.6
    return reverb((tone * 0.35 + air) * k * 0.7, 1.8, 0.3)
def sfx_tick():                         # woody clock tick
    t = t_(0.09); x = (np.sin(2 * np.pi * 1700 * t) * 0.6 + np.sin(2 * np.pi * 3100 * t) * 0.3) * np.exp(-t * 90)
    return reverb(x * 0.35, 0.6, 0.18)
def sfx_buzz():                         # phone vibrating on a table
    out = np.zeros(int(1.5 * SR))
    for k in range(2):
        t = t_(0.42); x = np.sign(np.sin(2 * np.pi * 172 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
        x = lp_fast(x, 900) * env(len(t), 0.01, 0.04); p = int(k * 0.62 * SR); out[p:p + len(x)] += x * 0.28
    return out
def sfx_heartbeat():
    out = np.zeros(int(1.3 * SR))
    for o, a in [(0, 1), (0.24, 0.65)]:
        t = t_(0.28); b = np.sin(2 * np.pi * 46 * t) * np.exp(-t * 16) * a + lp_fast(noise(0.28), 120) * np.exp(-t * 30) * a
        p = int(o * SR); out[p:p + len(b)] += b * 0.9
    return reverb(out, 1.0, 0.2)
def sfx_tape():                         # tape rewind
    d = 1.4; t = t_(d); f = 900 * np.exp(-t * 1.2) + 120
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + (lp_fast(noise(d), 3000) - lp_fast(noise(d), 600)) * 0.35
    return x * env(len(t), 0.02, 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
def sfx_swell():                        # soft reversed-cymbal swell for chapter cards
    d = 1.6; n = noise(d) - lp_fast(noise(d), 2500); k = (t_(d) / d) ** 3
    return reverb(n * k * 0.18, 1.2, 0.3)[:int(d * SR) + int(0.3 * SR)]
def sfx_ring():                         # soft ring-back tone (no harsh beeps)
    out = np.zeros(int(3.2 * SR))
    for k in range(2):
        t = t_(1.0); x = (np.sin(2 * np.pi * 425 * t) + 0.5 * np.sin(2 * np.pi * 850 * t)) * env(len(t), 0.03, 0.15)
        p = int(k * 1.6 * SR); out[p:p + len(x)] += lp_fast(x, 1500) * 0.08
    return reverb(out, 0.8, 0.2)
SFX = {k[4:]: v for k, v in globals().items() if k.startswith('sfx_')}
for weak in ('pop', 'chime', 'crowd', 'flap', 'alert', 'slam'): SFX.pop(weak, None)
SFX['slam'] = lambda: sfx_impact() * 0.8 + np.pad(sfx_braam(), (0, max(0, len(sfx_impact()) - len(sfx_braam()))))[:len(sfx_impact())]

# ---------------- melancholy piano ----------------
def piano_note(f, d=3.5, vel=0.7):
    t = t_(d); B = 0.00035; x = np.zeros_like(t)
    for n in range(1, 11):
        fn = n * f * np.sqrt(1 + B * n * n)
        if fn > 9000: break
        a = (1 / n ** 1.35) * (0.55 + 0.45 * vel) ** (n * 0.4)
        dec = np.exp(-t * (0.55 + 0.32 * n)) * 0.75 + np.exp(-t * (2.5 + 1.2 * n)) * 0.25
        for det in (-0.6, 0.6):          # two slightly detuned strings
            x += a * dec * np.sin(2 * np.pi * (fn + det * n * 0.15) * t)
    ham = lp_fast(noise(0.03), 2500) * np.exp(-t_(0.03) * 120) * 0.15
    x[:len(ham)] += ham
    return x * vel * env(len(t), 0.002, 0.6) / 4
def mood_piano(d):
    out = np.zeros(int(d * SR) + int(4 * SR)); bar = 3.2
    prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (38, [57, 62, 65]), (40, [56, 59, 64])]   # Am  F  Dm  E
    mel = [76, 74, 72, 71, 72, 69, 71, 68]
    tt, i = 0.0, 0
    while tt < d:
        root, ch = prog[i % 4]
        def put(m, at, v, dur=4.5):
            q = int(at * SR)
            if q < len(out): n_ = piano_note(note(m), dur, v); out[q:q + len(n_)] += n_[:len(out) - q]
        put(root, tt, 0.55); put(root + 12, tt + 0.02, 0.35)
        for k, m in enumerate(ch): put(m, tt + 0.45 + k * 0.38, 0.38)
        if i % 2 == 0: put(mel[(i // 2) % len(mel)], tt + 1.7, 0.5)
        if i % 4 == 3: put(mel[((i // 2) + 1) % len(mel)], tt + 2.5, 0.42)
        tt += bar; i += 1
    return reverb(out[:int(d * SR)], 3.2, 0.42) [:int(d * SR)] * 1.5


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
MOODS = {'sunny': mood_sunny, 'tense': mood_tense, 'hopeful': mood_hopeful, 'silence': mood_silence, 'piano': mood_piano}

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
        if nm not in SFX: print('  (skipped weak/unknown sfx:', nm + ')'); continue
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
    mix = music * 0.45 + fx * 0.6 + vo * 1.0   # subtle bed; piano mood carries its own gain
    mix /= max(1e-6, np.max(np.abs(mix))) / 0.89
    st = np.stack([mix, mix], 1)
    with wave.open(out_p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
    print('audio', out_p, f'{total:.1f}s', 'voice:' + ('yes' if have_vo else 'none (scratch timing)'))

if __name__ == '__main__': main(*sys.argv[1:5])
