#!/usr/bin/env python3
# TEMPLATE (from No. 02 "What If the Sun Disappeared for 24 Hours?"). The instruments, helpers and the STEP 6 / 6b MUSIC DIRECTION
# mix block are reusable as they are; every CUE below is tied to No. 02's shots and lines (S02_SH010, L017…) — re-cue it for each
# new film against its plan.json / timeline.json. Mix rules: references/music-direction.md.
"""PLACEHOLDER SCORE + SOUND DESIGN — opening animatic v2 (director's creative revision 2, 2026-11-17).

Not final music: a synthesised placeholder that demonstrates the intended musical IDENTITY so the director can judge it.
Every event is placed from the project's own timing (renders/plan/timeline.json + plan.json), so it re-times with the edit.

Musical identity: D minor world, opening in a bright-but-uneasy D Lydian colour (the raised 4th, G#, is the "hidden wrongness").
Tempo 120 bpm locked to the countdown: one tick per displayed second = every second beat.
  A  0–15 s    Normality with hidden tension: felt-piano ostinato, airy high strings, a soft sub pulse UNDER the brightness, quiet ticks.
  B  15–25 s   Something is wrong: harmony slides to Bb/Gm, cello drone and restrained bass swells, strings tighten upward (cluster).
  C  25–30 s   The disappearance: everything filters away to one glassy tone → full silence → a reversed "inhale" → the impact:
               a sub drop + air pressure + a high, detuned "light-out" ring that hangs — the Sun's sonic signature.
  D  30–40 s   Realisation: ticking in the foreground, low tremolo strings, one restrained low hit per "Not…", a muted impact on "gone".
  E  40–46.5 s Dramatic irony: the opening ostinato returns as a fragile music-box over a heartbeat pulse; it STOPS on
               "Nobody on Earth would know" — three deliberate ticks, sub under each, as the timer reveals itself.
  F  46.5 s–   The countdown & the science: rhythmic electronic 16ths open up, cello ostinato, strings swell; a measured hit as the light
               reaches Earth; ends on the build (cliff-hanger cut).
Sound design (not on every movement): city ambience only in street shots (none in space); the clock tick + mechanical flip; the
kick (leather thump) + ball rushing the lens; a car zip and a panned, Doppler-shifted minibus that carries over the cut into the
jet; birds; a photon "travel" whoosh panned with the camera. Silence is used twice on purpose (before the vanish; after "gone").

usage: python3 audio/score/opening_score.py <project> <out.wav>
"""
import json, math, os, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(7)
PROJ = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]
TL = json.load(open(os.path.join(PROJ, 'renders/plan/timeline.json')))
PLAN = json.load(open(os.path.join(PROJ, 'renders/plan/plan.json')))
LINE = {l['id']: l for l in TL['lines']}
SHOT = {s['shot']: s for s in PLAN['shots'] if s['scene'] == 'S01'}
DUR = SHOT['SH130']['end'] + 0.2
N = int(DUR * SR)
L = lambda i: LINE[i]['start']
def word(i, n):          # same rule as the renderer's _wt (word timing by length)
    l = LINE[i]
    if l.get('words') and n < len(l['words']): return l['words'][n]   # real word time measured from the VO (word_times.py)
    ws = l['text'].replace('*', '').replace('^', '').split(); wt = [len(w) + 2 for w in ws]
    return l['start'] + (l['end'] - l['start'] - l['gap']) * sum(wt[:n]) / sum(wt)
FLIP = L('L001') + 0.9; VANISH = L('L008') + 0.55; GONE = word('L012', 2); REVEAL = L('L014')
T_A, T_B, T_C, T_D, T_E, T_F = 0.0, SHOT['SH060']['start'], SHOT['SH090']['start'], L('L009'), L('L013'), L('L015')
BEAT = 0.5

# ---------------------------------------------------------------- helpers
def t_(d): return np.arange(int(d * SR)) / SR
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR * 0.45), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def adsr(n, a, r, s=1.0):
    e = np.ones(n) * s; na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, s, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def saw(f, d, harm=14, phase=0.0):
    t = t_(d); out = np.zeros_like(t)
    for k in range(1, harm + 1):
        if f * k > SR * 0.4: break
        out += ((-1) ** (k + 1)) * np.sin(2 * np.pi * f * k * t + phase * k) / k
    return out * 0.6
def noise(d): return rng.standard_normal(int(d * SR))
def pan(x, p):          # p -1 (L) .. +1 (R), equal power; p can be an array
    a = (np.asarray(p) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def place(bus, x, t0, gain=1.0, p=0.0):
    if x.ndim == 1: x = pan(x, p)
    i = int(t0 * SR); j = min(N, i + len(x))
    if i < 0: x = x[-i:]; i = 0
    if j > i: bus[i:j] += x[:j - i] * gain
def reverb_ir(secs=2.6, damp=4000, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    irs = []
    for ch in range(2):
        ir = r.standard_normal(n) * np.exp(-t * 6.9 / secs); ir = lp(ir, damp); ir[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR)); irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return irs
IR_HALL, IR_ROOM = reverb_ir(3.2, 5000, 3), reverb_ir(0.9, 6000, 5)
def wet(bus, ir, mix):
    out = bus.copy()
    for ch in range(2): out[:, ch] = bus[:, ch] * (1 - mix) + fftconvolve(bus[:, ch], ir[ch])[:len(bus)] * mix * 2.2
    return out

music = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2))

# ---------------------------------------------------------------- instruments
def strings(notes, t0, d, gain=0.1, att=1.2, rel=1.5, bright=2600, spread=0.6, trem=0.0):
    """ensemble strings: 3 detuned saws per note, slow vibrato, warm low-pass; trem = tremolo rate (Hz) for unease"""
    n = int(d * SR); t = t_(d); out = np.zeros((n, 2))
    for k, m in enumerate(notes):
        f = mtof(m)
        for j, det in enumerate((-0.11, 0.0, 0.12)):
            vib = 1 + 0.0025 * np.sin(2 * np.pi * (5.1 + j * 0.3) * t + k)
            ph = 2 * np.pi * np.cumsum(f * (1 + det / 100 * 6) * vib) / SR
            v = sum(((-1) ** (h + 1)) * np.sin(ph * h) / h for h in range(1, 10) if f * h < 9000)
            out += pan(v, (k / max(1, len(notes) - 1) - 0.5) * spread + (j - 1) * 0.15)
    out[:, 0] = lp(out[:, 0], bright); out[:, 1] = lp(out[:, 1], bright)
    e = adsr(n, att, rel)
    if trem: e = e * (0.6 + 0.4 * np.sin(2 * np.pi * trem * t) ** 2)
    place(music, out * e[:, None] * gain / len(notes), t0)
def pluck(m, t0, gain=0.12, d=1.6, p=0.0, bright=1.0, bus=None):
    f = mtof(m); t = t_(d); e = np.exp(-t * (3.2 + 1.5 / bright))
    x = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 9)) * e
    x[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    place(music if bus is None else bus, x, t0, gain, p)
def piano(m, t0, gain=0.1, d=2.6, p=0.0):    # felt piano (as in the film score): soft hammer, inharmonic partials
    f = mtof(m); t = t_(d); x = np.zeros_like(t)
    for h, a in ((1, 1), (2, 0.42), (3, 0.18), (4, 0.08)): x += a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (1.6 + h * 0.9))
    x += lp(noise(d), 1200) * np.exp(-t * 60) * 0.08; x[:int(0.006 * SR)] *= np.linspace(0, 1, int(0.006 * SR))
    place(music, lp(x, 3200), t0, gain, p)
def musicbox(m, t0, gain=0.08, p=0.0):
    f = mtof(m) * 1.003; t = t_(2.4); e = np.exp(-t * 2.2)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 5) + 0.2 * np.sin(2 * np.pi * f * 6.2 * t) * np.exp(-t * 9)) * e
    place(music, x, t0, gain, p)
def sub(t0, f=48, d=0.6, gain=0.3, drop=0.0):
    t = t_(d); fr = f * (1 - drop * t / d); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 4.0 / d)
    x[:int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR)); place(music, x, t0, gain)
def drone(m, t0, d, gain=0.08, cut=500, att=2.0, rel=2.0, swell=0.0):
    t = t_(d); x = saw(mtof(m), d, 20) + saw(mtof(m) * 1.004, d, 20) + 0.6 * saw(mtof(m - 12), d, 20)
    x = lp(x, cut) * adsr(len(t), att, rel) * (1 + swell * np.sin(np.pi * t / d) ** 2)
    place(music, pan(x, -0.15) * 0.5 + pan(x, 0.15) * 0.5, t0, gain)
def epulse(t0, d, m_list, gain=0.06, cut0=500, cut1=4000, step=BEAT / 4):
    """rhythmic electronic 16ths: filtered square stabs whose filter opens over the section"""
    n = int(d / step)
    for k in range(n):
        tt = t0 + k * step; m = m_list[k % len(m_list)]; f = mtof(m); dd = step * 0.9; t = t_(dd)
        x = np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 14)
        cut = cut0 + (cut1 - cut0) * (k / max(1, n - 1)) ** 1.5
        place(music, lp(x, cut), tt, gain * (1.0 if k % 4 == 0 else 0.7), 0.35 if k % 2 else -0.35)
def taiko(t0, gain=0.35):
    t = t_(1.2); x = np.sin(2 * np.pi * np.cumsum(70 - 25 * t) / SR) * np.exp(-t * 5) + lp(noise(1.2), 300) * np.exp(-t * 18) * 0.5
    place(music, x, t0, gain)
def tick(t0, gain=0.25, p=0.25, wood=True):
    t = t_(0.06); x = bp(noise(0.06), 1800 if wood else 3500, 4200 if wood else 9000) * np.exp(-t * 120) + np.sin(2 * np.pi * (1100 if wood else 2400) * t) * np.exp(-t * 90) * 0.6
    place(fx, x, t0, gain, p)
def whoosh(t0, d, gain=0.3, p0=-0.6, p1=0.6, lo=300, hi=3500, shape=1.0):
    t = t_(d); x = noise(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** shape
    x = bp(x, lo, hi) * env; place(fx, pan(x, np.linspace(p0, p1, len(x))), t0, gain)
def riser_rev(t1, d, gain=0.25):      # reversed swell that ENDS exactly at t1 (the "inhale")
    t = t_(d); x = lp(noise(d), 6000) * np.exp(-t * 3.5); x = x + 0.4 * np.sin(2 * np.pi * 220 * t) * np.exp(-t * 4)
    x = x[::-1] * np.linspace(0.2, 1, len(x)) ** 2; place(fx, x, t1 - d, gain)

# v3: the score runs on its OWN pulse (104 bpm, from the first frame) — independent of the countdown's 1-second ticks.
BEAT = 60 / 104; GRID0 = 0.30
def beats(t0, t1, step=1.0):
    k = math.ceil((t0 - GRID0) / (BEAT * step)); out = []
    while GRID0 + k * BEAT * step < t1: out.append(GRID0 + k * BEAT * step); k += 1
    return out
# ---------------------------------------------------------------- A · normality with hidden tension (0–15 s)
ost = [62, 69, 74, 76, 80, 74, 69, 76]                         # D A D' E' G#' D' A E' — Lydian G# = the hidden "wrongness"
# [v5 · director: "make the music in the hook very cinematic, tension and smooth"] the plucked ostinato becomes a legato felt piano
# over a low cello pedal; a soft tremolo of tension (the G#/A rub) creeps in under the brightness after the flip; a cinematic
# swell (reversed air + rising strings) carries into the Sun reveal.
for k, tt in enumerate(beats(GRID0, T_B - 0.1)):
    piano(ost[k % 8], tt, 0.075 if tt < FLIP else 0.09, 2.4, -0.3 + 0.6 * (k % 2))
strings([38, 50], 0.2, T_B + 0.6, 0.055, att=3.5, rel=1.2, bright=900)                                  # cello + bass pedal: weight under the light
strings([80, 81], FLIP + 1.5, T_B - FLIP - 1.2, 0.012, att=6.0, rel=0.8, bright=7000, trem=5.5)        # the hidden wrongness, barely there
riser_rev(T_B - 0.1, 2.2, 0.08)                                                                       # the swell into the Sun
strings([50, 57, 62], T_B - 3.0, 3.2, 0.05, att=2.6, rel=0.4, bright=2400)
for tt in beats(FLIP, T_B, 4.0): sub(tt, 46, 0.7, 0.12)          # a soft pulse under the brightness (every bar, not every tick)
strings([74, 81, 86, 88], 0.2, T_B + 1.0, 0.065, att=2.5, rel=1.5, bright=5200, spread=0.9)
strings([62, 69], 0.2, T_B + 0.8, 0.05, att=3.0, rel=1.2, bright=1800)
strings([57, 64], SHOT['SH050']['start'], T_B - SHOT['SH050']['start'] + 0.5, 0.05, att=1.2, rel=0.6, bright=3000)   # the sky shot lifts the harmony
# ---------------------------------------------------------------- B · something is wrong (15–25 s): one continuous, natural build
dB = T_C - T_B
strings([62, 69, 74, 78], T_B - 0.3, 2.8, 0.09, att=0.8, rel=1.2, bright=5200, spread=0.9)            # the Sun reveal: D major opens wide…
strings([58, 65, 70, 74], T_B + 2.2, 3.2, 0.09, att=1.3, rel=1.2, bright=3800)                       # …slides to Bb (the light dims harmonically)
strings([55, 62, 67, 70, 72], T_B + 4.6, dB - 4.8, 0.065, att=2.4, rel=0.5, bright=2600)              # Gm(add9), held under Vale
drone(38, T_B + 3.0, dB - 3.1, 0.065, cut=360, att=4.0, rel=0.5, swell=0.7)                            # bass grows slowly from nothing
for tt in beats(T_B + 4.2, T_C - 0.8, 2.0): sub(tt, 44, 0.6, 0.04 + 0.1 * (tt - T_B - 4.2) / (dB - 5.0))   # pulse returns, gradually stronger
strings([81, 82], T_B + 6.0, dB - 6.2, 0.028, att=3.2, rel=0.3, bright=7000, trem=5)                  # high semitone rub creeping in
t = T_B; k = 0
while t < T_B + 5.5:                                                                                 # the ostinato fades out under the reveal
    pluck([62, 69, 70, 69][k % 4], t, 0.08 * (1 - (t - T_B) / 5.5), 1.8, -0.2); t += BEAT; k += 1
# ---------------------------------------------------------------- C · the disappearance (25–30 s)
glass = np.sin(2 * np.pi * mtof(93) * t_(VANISH - 1.9 - T_C)) * 0.6
place(music, glass * adsr(len(glass), 0.6, 0.9), T_C, 0.035, 0.2)
riser_rev(VANISH, 1.15, 0.2)
def vanish_signature(t0):
    d = 6.0; t = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(50 * np.exp(-t * 0.9) + 26) / SR) * np.exp(-t * 1.3)
    air = lp(noise(d), 800) * np.exp(-t * 3.4) * 0.5
    ring = (np.sin(2 * np.pi * 1318.5 * t) + np.sin(2 * np.pi * 1322.5 * t) + 0.6 * np.sin(2 * np.pi * 1975.5 * t + 0.4) + 0.4 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 0.5) * 0.17
    thump = lp(noise(0.2), 180) * np.exp(-t_(0.2) * 30)
    x = np.stack([boom + air * 0.9 + ring * 0.9, boom + air + ring * 1.1], 1); x[:len(thump)] += thump[:, None] * 0.6
    x[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))[:, None]
    place(fx, x, t0, 0.42)                                                                            # powerful, but controlled
vanish_signature(VANISH)
# ---------------------------------------------------------------- D · realisation (30–40 s): no hits — strings and the clock
drone(38, T_D - 0.3, GONE - T_D + 0.3, 0.07, cut=300, att=1.5, rel=0.3)
strings([50, 57, 62], T_D, GONE - T_D, 0.07, att=1.2, rel=0.25, bright=1400, trem=7.5)
for i in ('L009', 'L010', 'L011'):
    pluck(38, L(i) + 0.02, 0.22, 1.2, -0.1, 0.4); pluck(50, L(i) + 0.02, 0.10, 1.0, 0.1, 0.4)      # a low pizzicato on each "Not…"
    whoosh(L(i) + 0.9, 0.26, 0.09, -0.5, 0.5, 1500, 7000, 2.0)                                       # the strike-through (quiet)
strings([74, 75], L('L011'), GONE - L('L011'), 0.04, att=1.5, rel=0.15, bright=6000, trem=9)
# "gone": the strings simply STOP — the silence is the hit
# ---------------------------------------------------------------- E · dramatic irony (40–46.5 s): the music box, meant to hurt a little
mb = [74, 81, 86, 88, 92, 86, 81, 88]                                                                 # the opening motif, an octave up
tt = T_E + 0.25; k = 0; step = BEAT * 1.25
while tt < REVEAL - 0.3:
    musicbox(mb[k % 8], tt, 0.06, -0.3 + 0.6 * (k % 2)); k += 1; step *= 1.035; tt += step                    # slowing, like a winding-down box
musicbox(86, REVEAL - 0.25, 0.09, 0.0)                                                                # last note rings into the reveal
strings([62, 66, 69, 76], T_E, 1.9, 0.045, att=0.8, rel=0.6, bright=2600)                              # D maj9 — warm, tender
strings([59, 62, 66, 69], T_E + 1.5, REVEAL - T_E - 1.3, 0.045, att=0.8, rel=0.6, bright=2400)          # B m7 — the ache
cello = [(50, 0.2, 1.6), (54, 1.8, 1.4)]
for m, o, d in cello: strings([m], T_E + o, d, 0.05, att=0.5, rel=0.6, bright=1200)
for k in range(int((REVEAL - T_E) / 1.0)): sub(T_E + 0.1 + k, 52, 0.25, 0.10); sub(T_E + 0.35 + k, 46, 0.25, 0.07)   # heartbeat (quiet)
for k in range(3):
    tt = FLIP + math.ceil(REVEAL - FLIP) + k; tick(tt, 0.6, 0.0); sub(tt, 44, 0.5, 0.18)
drone(38, REVEAL + 1.0, T_F - REVEAL - 0.5, 0.05, cut=260, att=1.6, rel=0.3)
# ---------------------------------------------------------------- F · countdown & the science (46.5 s →): a measured build
dF = DUR - T_F
# [v5] cinematic drive instead of electronic 16ths: string spiccato eighths, a low pizzicato bass, soft taiko on each bar
for k, tt in enumerate(beats(T_F, DUR, 0.5)): pluck([62, 57, 62, 58][k % 4], tt, 0.05, 0.35, -0.3 + 0.6 * (k % 2), 0.55)
for k, tt in enumerate(beats(T_F, DUR)): pluck([38, 38, 45, 46][k % 4], tt, 0.12, 0.7, 0.0, 0.45)
for tt in beats(T_F, DUR, 4.0): taiko(tt, 0.12)
strings([62, 65, 69, 74], T_F, dF, 0.09, att=4.0, rel=0.1, bright=4200, spread=0.9)
strings([77, 81, 86], T_F + 2.5, dF - 2.5, 0.06, att=3.0, rel=0.1, bright=6500)
ARRIVE = T_F + 0.82 * (SHOT['SH130']['end'] - SHOT['SH130']['start'])
strings([50, 57, 62, 69], ARRIVE - 0.1, DUR - ARRIVE + 0.2, 0.08, att=0.15, rel=0.1, bright=3000); sub(ARRIVE, 42, 1.4, 0.22)   # the arrival: a chord lands, no hit

# ---------------------------------------------------------------- SOUND DESIGN
# the countdown: a quiet tick per displayed second (not in space/silence moments; loud only at the reveal)
k = 0
while FLIP + k < DUR:
    tt = FLIP + k; k += 1
    if T_C - 0.4 < tt < T_D or GONE - 0.1 < tt < REVEAL + 3.0: continue
    tick(tt, (0.08 if tt < T_D else 0.16 if tt < T_E else 0.11) * (0.85 + 0.3 * ((k * 7) % 5) / 4), 0.3)
tick(L('L001') + 0.05, 0.3, 0.0); tick(FLIP - 1.0 + 0.05, 0.3, 0.0)   # the clock's own seconds before the flip
clunk = lp(noise(0.12), 1600) * np.exp(-t_(0.12) * 50) + np.sin(2 * np.pi * 180 * t_(0.12)) * np.exp(-t_(0.12) * 40) * 0.8
place(fx, clunk, FLIP, 0.55, 0.0); sub(FLIP, 50, 0.8, 0.35)                                     # mechanical flip + a felt low hit

def city_amb(t0, t1, gain=0.06):
    d = t1 - t0; x = lp(noise(d), 700) * 0.6 + bp(noise(d), 800, 3000) * 0.15
    x = x * adsr(len(x), 0.15, 0.25); place(amb, pan(x, -0.4) + pan(np.roll(x, 2400), 0.4), t0, gain)
    r = np.random.default_rng(int(t0 * 10))
    for _ in range(int(d * 1.2)):                                                         # birdsong chirps
        tt = t0 + r.random() * d; c = t_(0.09); f = 3200 + 1500 * r.random()
        ch = np.sin(2 * np.pi * np.cumsum(f + 1800 * np.sin(np.pi * c / 0.09)) / SR) * np.sin(np.pi * c / 0.09)
        for j in range(r.integers(1, 4)): place(amb, ch, tt + j * 0.12, 0.02, r.uniform(-0.8, 0.8))
for a, b in (('SH010', 'SH050'), ('SH120', 'SH120')): city_amb(SHOT[a]['start'], SHOT[b]['end'])
city_amb(SHOT['SH050']['start'], SHOT['SH065']['end'], 0.035)
# SH020: air rush of the crane-down + bird wings
whoosh(SHOT['SH020']['start'] - 0.1, 1.2, 0.22, 0.2, -0.2, 200, 2500, 1.4)
for k in range(2): whoosh(SHOT['SH020']['start'] + 0.5 + k * 0.6, 0.35, 0.025, -0.4 + k * 0.4, -0.2 + k * 0.4, 1800, 5000, 2)   # soft wing flutters (birds now fly at natural speed)
# SH025: (v4) no lens-crossing passer-by

# SH030: the kick + the ball rushing the lens (gets louder and brighter to the cut)
KICK = SHOT['SH030']['start'] + 1.08
kt = t_(0.18); kick = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-kt * 25) + 55) / SR) * np.exp(-kt * 22) + lp(noise(0.18), 2500) * np.exp(-kt * 60) * 0.7
place(fx, kick, KICK, 0.6, 0.05)
whoosh(KICK + 0.02, SHOT['SH030']['end'] - KICK + 0.02, 0.26, -0.5, 1.0, 600, 5000, 1.3)   # v4.1: ends at the cut (no longer masks the car arriving from the left)        # the ball streaks across L→R and over the cut
# SH040: car zip (L→R) + minibus engine approaching from the right with Doppler, carrying over the cut into the jet
CAR = SHOT['SH040']['start'] + 0.62          # v4: the near-lane car's centre passes frame centre (2100 px/s)
whoosh(CAR - 0.42, 0.9, 0.32, -0.95, 0.95, 200, 3000, 2.5)
d = 3.4; t = t_(d); b0 = SHOT['SH040']['start'] + 2.2   # v4: minibus enters from the LEFT in the near lane; closest at the cut
dist = np.abs(t - (SHOT['SH040']['end'] - b0)) * 7 + 0.6; vel = np.sign((SHOT['SH040']['end'] - b0) - t)
f0 = 52 * (1 + 0.06 * vel); eng = sum(np.sin(2 * np.pi * np.cumsum(f0 * h) / SR) / h for h in range(1, 9)) + 0.3 * lp(noise(d), 900)
eng = lp(eng, 1400) / dist ** 1.1
place(fx, pan(eng, np.clip(-0.9 + 1.5 * t / (SHOT['SH040']['end'] - b0 + 0.6), -0.9, 0.8)), b0, 0.3)
# SH050: jet roar overhead, panned L→R
d = 3.6; t = t_(d); jet = (bp(noise(d), 120, 1800) * 0.8 + bp(noise(d), 2000, 6000) * 0.12) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6
place(fx, pan(jet, np.linspace(-0.8, 0.8, len(jet))), SHOT['SH050']['start'] - 0.3, 0.32)
# SH060: the crane reveal — an air swell
whoosh(SHOT['SH060']['start'] + 0.2, 2.0, 0.08, 0.0, 0.0, 300, 4000, 1.2)
# SH080: studio room tone (very quiet)
place(amb, pan(lp(noise(SHOT['SH080']['end'] - SHOT['SH080']['start']), 300), 0), SHOT['SH080']['start'], 0.02)
# SH100: the strike sounds are in D; SH120 passers-by


# SH130: the photon travels L→R with the camera
d = ARRIVE - T_F; t = t_(d); ph = bp(noise(d), 1500, 7000) * (0.4 + 0.6 * (t / d)) + np.sin(2 * np.pi * np.cumsum(600 + 900 * t / d) / SR) * 0.08
place(fx, pan(ph * adsr(len(t), 0.4, 0.2), np.linspace(-0.6, 0.6, len(t))), T_F, 0.10)

# ---------------------------------------------------------------- mix
music = wet(music, IR_HALL, 0.32); fx_w = wet(fx, IR_ROOM, 0.12)
# v4.1 QC: duck the music ~6 dB under the SH040 car pass so its L→R direction reads (measured: music leaned R under the approach)
_i, _j, _r = int((CAR - 0.5) * SR), int((CAR + 0.45) * SR), int(0.12 * SR)
_g = np.ones(N); _g[_i:_j] = 0.5; _g[_i - _r:_i] = np.linspace(1, 0.5, _r); _g[_j:_j + _r] = np.linspace(0.5, 1, _r)
music = music * _g[:, None]
mix = music * 1.0 + fx_w * 0.9 + amb * 1.0
mus_st = music * 1.0; fx_st = fx_w * 0.9 + amb * 1.0             # [v5] stems: the mixer ducks only the MUSIC under the voice
# hard silence windows (storytelling): before the vanish, and after "gone" until the cut
def mute(a, b, fade=0.25):
    i, j = int(a * SR), int(b * SR); f = int(fade * SR)
    for X in (mix, mus_st, fx_st):
        X[i:j] *= 0.0
        if i - f > 0: X[i - f:i] *= np.linspace(1, 0, f)[:, None]
mute(VANISH - 1.9, VANISH - 1.15, 0.5)          # true silence just before the inhale
peak = np.max(np.abs(mix)); sc = 0.89 / peak
import wave
for path, X in ((OUT, mix), (OUT.replace('.wav', '_music.wav'), mus_st), (OUT.replace('.wav', '_fx.wav'), fx_st)):
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(X * sc, -1, 1) * 32767).astype(np.int16).tobytes())
print(f'score → {OUT}  {DUR:.2f}s  FLIP {FLIP:.2f}  VANISH {VANISH:.2f}  GONE {GONE:.2f}  REVEAL {REVEAL:.2f}  ARRIVE {ARRIVE:.2f}')
