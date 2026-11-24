#!/usr/bin/env python3
# TEMPLATE (from No. 02 "What If the Sun Disappeared for 24 Hours?"). The instruments, helpers and the STEP 6 / 6b MUSIC DIRECTION
# mix block are reusable as they are; every CUE below is tied to No. 02's shots and lines (S02_SH010, L017…) — re-cue it for each
# new film against its plan.json / timeline.json. Mix rules: references/music-direction.md.
"""FILM SCORE + SOUND DESIGN — from the end of the locked opening (L017, 53.86 s) to the end card.
All synthesised in code (no samples, no licensed music). Continues the opening's identity: D minor world, the Lydian raised 4th
(G#) as the "hidden wrongness", the felt-piano ostinato, the glassy "light-out" ring; the return resolves to D major.
Every cue is placed from renders/plan/timeline.json + plan.json, so it re-times with the edit (and with the director's VO).

Writes three stems + the M&E mix (music + effects, ducked under the provisional narration timing):
  <out_dir>/film_music.wav · film_fx.wav · film_amb.wav · film_ME.wav     (48 kHz stereo, start = film 0:00; silent until 53.86)
The opening's locked score (opening_score_v4.6.wav) is used unchanged for 0–53.86 s by tools in storyboard/production/mix_film.py.

Cue sheet (absolute film time, provisional VO timing):
  M1  53.86  S01b last minutes      the opening's build continues (16ths, cello ostinato, strings), countdown ticks
  M2  71.34  title card             a held D-minor chord with the G# ring on top; silence into Scene 2's countdown
  M3  74.34  S02 last seconds       three ticks; the light dies on the solar feed (high glass tone filters out)
  M4  TB     blackout               the light-out signature (sub drop + detuned ring), 1.5 s of near silence, then low drones
  M5  ≈90    the night sky          eerie pads (Moon, planets diagram: one soft "pip" per planet going dark)
  M6  112    the world reacts       pulse returns: three whips, phones, call-centre bed; Vale's news sting; Pip's question
  M7  132    Scene 3 (gravity)      deep space pad, gravity "pull" pulses, tea-gag pizzicato, fact sting, lonely coast
  M8  198    Scene 4 (cooling)      time-lapse ticks, cold glassy pad, wind, waves, power-down, slow piano
  M9  263    Scene 5 (uncertainty)  heartbeat pulse, services montage, phone retries, birds settle, the question → stop
  M10 309    Scene 6 (return)       "It returns" bright hit; the 8:20 build; three ticks; first light: D major swell + choir pad
  M11 361    not a reset            thinned texture, the G# returns on the orbit diagrams; park joy
  M12 391    Scene 7 (resolution)   felt-piano ostinato in D major; every morning/afternoon/sunset chords; the pull-out swell;
                                    "one star" — a single high tone; end-card sting
usage: python3 audio/score/film_score.py <project> <out_dir>
"""
import json, math, os, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(11)
PROJ = os.path.abspath(sys.argv[1]); OUTD = sys.argv[2]; os.makedirs(OUTD, exist_ok=True)
TL = json.load(open(os.path.join(PROJ, 'renders/plan/timeline.json')))
PLAN = json.load(open(os.path.join(PROJ, 'renders/plan/plan.json')))
LINE = {l['id']: l for l in TL['lines']}
SH = {s['id']: s for s in PLAN['shots']}
END = max(s['end'] for s in PLAN['shots']) + 1.0
N = int(END * SR)
T0 = LINE['L017']['start']
def L(i): return LINE[i]['start']
def Le(i): return LINE[i]['end']
def S(i): return SH[i]['start']
def Se(i): return SH[i]['end']
def word(i, n):          # the renderer's word-timing rule (_wt)
    l = LINE[i]
    if l.get('words') and n < len(l['words']): return l['words'][n]   # real word time measured from the VO (word_times.py)
    ws = l['text'].replace('*', '').replace('^', '').split(); wt = [len(w) + 2 for w in ws]
    return l['start'] + (l['end'] - l['start'] - l.get('gap', 0)) * sum(wt[:n]) / sum(wt)
TB = word('L022', 4)

# ---------------------------------------------------------------- helpers (as in the opening score)
def t_(d): return np.arange(max(1, int(d * SR))) / SR
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR * 0.45), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def adsr(n, a, r, s=1.0):
    e = np.ones(n) * s; na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, s, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def saw(f, d, harm=14):
    t = t_(d); out = np.zeros_like(t)
    for k in range(1, harm + 1):
        if f * k > SR * 0.4: break
        out += ((-1) ** (k + 1)) * np.sin(2 * np.pi * f * k * t) / k
    return out * 0.6
def noise(d): return rng.standard_normal(max(1, int(d * SR)))
def pan(x, p):
    a = (np.asarray(p) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
music = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
def place(bus, x, t0, gain=1.0, p=0.0):
    if x.ndim == 1: x = pan(x, p)
    i = int(t0 * SR); j = min(N, i + len(x))
    if i < 0: x = x[-i:]; i = 0
    if j > i: bus[i:j] += x[:j - i] * gain
def reverb_ir(secs=2.6, damp=4000, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR; irs = []
    for ch in range(2):
        ir = r.standard_normal(n) * np.exp(-t * 6.9 / secs); ir = lp(ir, damp); ir[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR)); irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return irs
IR_HALL, IR_ROOM, IR_SPACE = reverb_ir(3.2, 5000, 3), reverb_ir(0.9, 6000, 5), reverb_ir(6.0, 3500, 9)
def wet(bus, ir, mix):
    out = bus.copy()
    for ch in range(2): out[:, ch] = bus[:, ch] * (1 - mix) + fftconvolve(bus[:, ch], ir[ch])[:len(bus)] * mix * 2.2
    return out

# ---------------------------------------------------------------- instruments
def strings(notes, t0, d, gain=0.1, att=1.2, rel=1.5, bright=2600, spread=0.6, trem=0.0, bus=None):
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
    place(music if bus is None else bus, out * e[:, None] * gain / len(notes), t0)
def pad(notes, t0, d, gain=0.06, att=2.5, rel=2.5, cut=1800):      # soft sine/choir-like pad
    t = t_(d); x = np.zeros_like(t)
    for k, m in enumerate(notes):
        f = mtof(m); x += np.sin(2 * np.pi * f * t + k) + 0.3 * np.sin(2 * np.pi * 2.003 * f * t) + 0.15 * np.sin(2 * np.pi * 3.01 * f * t)
    x = lp(x * (1 + 0.15 * np.sin(2 * np.pi * 0.23 * t)), cut) * adsr(len(t), att, rel) / len(notes)
    place(music, pan(x, -0.3) * 0.6 + pan(np.roll(x, 900), 0.3) * 0.6, t0, gain)
def pluck(m, t0, gain=0.12, d=1.6, p=0.0, bright=1.0, bus=None):
    f = mtof(m); t = t_(d); e = np.exp(-t * (3.2 + 1.5 / bright))
    x = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 9)) * e
    x[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    place(music if bus is None else bus, x, t0, gain, p)
def piano(m, t0, gain=0.1, d=2.6, p=0.0):    # felt piano: soft hammer, inharmonic partials
    f = mtof(m); t = t_(d); x = np.zeros_like(t)
    for h, a in ((1, 1), (2, 0.42), (3, 0.18), (4, 0.08)): x += a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (1.6 + h * 0.9))
    x += lp(noise(d), 1200) * np.exp(-t * 60) * 0.08; x[:int(0.006 * SR)] *= np.linspace(0, 1, int(0.006 * SR))
    place(music, lp(x, 3200), t0, gain, p)
def musicbox(m, t0, gain=0.08, p=0.0):
    f = mtof(m) * 1.003; t = t_(2.4); e = np.exp(-t * 2.2)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 5) + 0.2 * np.sin(2 * np.pi * f * 6.2 * t) * np.exp(-t * 9)) * e
    place(music, x, t0, gain, p)
def sub(t0, f=48, d=0.6, gain=0.3, drop=0.0, bus=None):
    t = t_(d); fr = f * (1 - drop * t / d); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 4.0 / d)
    x[:int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR)); place(music if bus is None else bus, x, t0, gain)
def drone(m, t0, d, gain=0.08, cut=500, att=2.0, rel=2.0, swell=0.0):
    t = t_(d); x = saw(mtof(m), d, 20) + saw(mtof(m) * 1.004, d, 20) + 0.6 * saw(mtof(m - 12), d, 20)
    x = lp(x, cut) * adsr(len(t), att, rel) * (1 + swell * np.sin(np.pi * t / d) ** 2)
    place(music, pan(x, -0.15) * 0.5 + pan(x, 0.15) * 0.5, t0, gain)
BEAT = 60 / 104
def epulse(t0, d, m_list, gain=0.06, cut0=500, cut1=4000, step=BEAT / 4):
    n = int(d / step)
    for k in range(n):
        tt = t0 + k * step; f = mtof(m_list[k % len(m_list)]); dd = step * 0.9; t = t_(dd)
        x = np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 14); cut = cut0 + (cut1 - cut0) * (k / max(1, n - 1)) ** 1.5
        place(music, lp(x, cut), tt, gain * (1.0 if k % 4 == 0 else 0.7), 0.35 if k % 2 else -0.35)
def heartbeat(t0, t1, bpm=62, gain=0.2):
    k = 0
    while t0 + k * 60 / bpm < t1:
        tt = t0 + k * 60 / bpm; sub(tt, 52, 0.25, gain); sub(tt + 0.22, 48, 0.22, gain * 0.7); k += 1
def tick(t0, gain=0.25, p=0.25, wood=True):
    t = t_(0.06); x = bp(noise(0.06), 1800 if wood else 3500, 4200 if wood else 9000) * np.exp(-t * 120) + np.sin(2 * np.pi * (1100 if wood else 2400) * t) * np.exp(-t * 90) * 0.6
    place(fx, x, t0, gain, p)
def whoosh(t0, d, gain=0.3, p0=-0.6, p1=0.6, lo=300, hi=3500, shape=1.0):
    t = t_(d); x = noise(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** shape
    x = bp(x, lo, hi) * env; place(fx, pan(x, np.linspace(p0, p1, len(x))), t0, gain)
def riser_rev(t1, d, gain=0.25):
    t = t_(d); x = lp(noise(d), 6000) * np.exp(-t * 3.5); x = x + 0.4 * np.sin(2 * np.pi * 220 * t) * np.exp(-t * 4)
    x = x[::-1] * np.linspace(0.2, 1, len(x)) ** 2; place(fx, x, t1 - d, gain)
def ring(t0, d=5.0, gain=0.12, notes=(88, 88.05, 95, 100), bus=None):     # the opening's glassy "light" ring (E6 + B6 + E7)
    t = t_(d); x = sum(np.sin(2 * np.pi * mtof(m) * t + k) * (1 / (1 + k * 0.6)) for k, m in enumerate(notes)) * np.exp(-t * 0.6) * adsr(len(t), 0.01, 0.6)
    place(music if bus is None else bus, pan(x, -0.2) + pan(np.roll(x, 600), 0.2), t0, gain)
def sting(t0, notes, gain=0.12, d=3.0):      # a soft orchestral hit: low sub + short string chord + glass
    sub(t0, 44, 1.2, gain * 1.6); strings(notes, t0 - 0.02, d, gain * 0.9, att=0.05, rel=d * 0.7, bright=4200)
def city_amb(t0, t1, gain=0.05, birds=True, night=False):
    d = t1 - t0; x = lp(noise(d), 600 if night else 700) * 0.6 + bp(noise(d), 800, 3000) * (0.08 if night else 0.15)
    x = x * adsr(len(x), 0.2, 0.3); place(amb, pan(x, -0.4) + pan(np.roll(x, 2400), 0.4), t0, gain)
    if birds and not night:
        r = np.random.default_rng(int(t0 * 10))
        for _ in range(int(d * 1.2)):
            tt = t0 + r.random() * d; c = t_(0.09); f = 3200 + 1500 * r.random()
            ch = np.sin(2 * np.pi * np.cumsum(f + 1800 * np.sin(np.pi * c / 0.09)) / SR) * np.sin(np.pi * c / 0.09)
            for j in range(r.integers(1, 4)): place(amb, ch, tt + j * 0.12, 0.02, r.uniform(-0.8, 0.8))
    if night:   # crickets
        r = np.random.default_rng(int(t0 * 7))
        for _ in range(int(d * 3)):
            tt = t0 + r.random() * d; c = t_(0.05); ch = np.sin(2 * np.pi * 4600 * c) * (np.sin(2 * np.pi * 60 * c) > 0) * np.sin(np.pi * c / 0.05)
            for j in range(3): place(amb, ch, tt + j * 0.07, 0.006, r.uniform(-0.9, 0.9))
def room(t0, t1, gain=0.02, cut=300): place(amb, pan(lp(noise(t1 - t0), cut) * adsr(int((t1 - t0) * SR), 0.2, 0.3), 0), t0, gain)
def wind(t0, t1, gain=0.05):
    d = t1 - t0; t = t_(d); x = bp(noise(d), 200, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t) ** 2) * adsr(len(t), 0.6, 0.6)
    place(amb, pan(x, -0.5) + pan(np.roll(x, 7000), 0.5), t0, gain)
def waves(t0, t1, gain=0.05):
    d = t1 - t0; t = t_(d); x = lp(noise(d), 1400) * (0.3 + 0.7 * np.sin(np.pi * ((t / 5.5) % 1)) ** 3) * adsr(len(t), 0.6, 0.6)
    place(amb, pan(x, -0.4) + pan(np.roll(x, 12000), 0.4), t0, gain)
def crowd(t0, t1, gain=0.05, cheer=False):
    d = t1 - t0; t = t_(d); x = bp(noise(d), 250, 2400) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.6 * t)) * adsr(len(t), 0.3, 0.5)
    if cheer: x = x * (1 + 2.5 * np.sin(np.pi * np.clip(t / min(d, 2.5), 0, 1))) + bp(noise(d), 1500, 5000) * 0.6 * np.sin(np.pi * np.clip(t / d, 0, 1))
    place(amb, pan(x, -0.5) + pan(np.roll(x, 3000), 0.5), t0, gain)
def phone_ring(t0, gain=0.05, p=0.0, n=2):
    for k in range(n):
        t = t_(0.9); x = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * (np.sin(2 * np.pi * 20 * t) > 0) * adsr(len(t), 0.01, 0.05)
        place(fx, x, t0 + k * 1.6, gain, p)
def typing(t0, t1, gain=0.03, p=0.0, seed=1):
    r = np.random.default_rng(seed); tt = t0
    while tt < t1:
        burst = r.uniform(0.8, 2.0)
        for k in range(int(burst * 3)): x = bp(noise(0.03), 2000, 7000) * np.exp(-t_(0.03) * 160); place(fx, x, tt + k / 3 + r.uniform(0, 0.05), gain * r.uniform(0.6, 1.0), p)
        tt += burst + r.uniform(0.6, 1.5)
def click(t0, gain=0.15, p=0.0):
    t = t_(0.03); x = bp(noise(0.03), 1500, 6000) * np.exp(-t * 200) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 150) * 0.5; place(fx, x, t0, gain, p)
def hum(t0, d, gain=0.02, f=100):
    t = t_(d); x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t)) * adsr(len(t), 0.4, 0.4); place(amb, x, t0, gain)
def brake(t0, gain=0.06, p=0.0):
    d = 0.9; t = t_(d); x = bp(noise(d), 2400, 4200) * np.sin(np.pi * t / d) ** 0.6 + np.sin(2 * np.pi * np.cumsum(2900 - 300 * t) / SR) * 0.2 * np.sin(np.pi * t / d)
    place(fx, x, t0, gain, p)
def horn(t0, gain=0.05, p=0.0, d=0.5, f=410):
    t = t_(d); x = lp(sum(np.sign(np.sin(2 * np.pi * ff * t)) for ff in (f, f * 1.26)), 2500) * adsr(len(t), 0.02, 0.08); place(fx, x, t0, gain, p)
def engine_idle(t0, t1, gain=0.02):
    d = t1 - t0; t = t_(d); x = lp(sum(np.sin(2 * np.pi * 28 * h * t + h) / h for h in range(1, 6)) + 0.3 * lp(noise(d), 300), 400) * adsr(len(t), 0.5, 0.5)
    place(amb, pan(x, -0.3) + pan(np.roll(x, 500), 0.3), t0, gain)
def blip(t0, f=1800, gain=0.03, p=0.0, d=0.08):
    t = t_(d); place(fx, np.sin(2 * np.pi * f * t) * np.exp(-t * 40), t0, gain, p)
def plane(t0, d=3.0, gain=0.2):
    t = t_(d); x = (bp(noise(d), 120, 1800) * 0.8 + bp(noise(d), 2000, 6000) * 0.1) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.4
    place(fx, pan(x, np.linspace(0.8, -0.6, len(x))), t0, gain)
def powerdown(t0, d=2.5, gain=0.06):
    t = t_(d); f = 900 * np.exp(-t * 1.6) + 60; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 0.8) * adsr(len(t), 0.02, 0.4); place(fx, x, t0, gain)
def bird_wings(t0, n=6, gain=0.03):
    for k in range(n): whoosh(t0 + k * 0.12, 0.3, gain, -0.3 + k * 0.1, 0.4 + k * 0.05, 1500, 5000, 2)
def kids(t0, t1, gain=0.03):
    r = np.random.default_rng(int(t0)); d = t1 - t0
    for _ in range(int(d * 2)):
        tt = t0 + r.random() * d; c = t_(0.35); f = 600 + 400 * r.random()
        x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sin(np.pi * c / 0.35))) / SR) * np.sin(np.pi * c / 0.35) ** 2
        place(amb, lp(x + 0.3 * np.sign(x), 3000), tt, gain, r.uniform(-0.7, 0.7))

# ================================================================ M1 · S01b — the last minutes (the opening's build continues)
t1 = S('S01b_SH160')
epulse(T0, t1 - T0, [50, 62, 57, 62, 50, 62, 58, 62], 0.045, 2500, 5200, step=BEAT / 4)
k = 0; tt = T0
while tt < t1: pluck([38, 38, 45, 46][k % 4], tt, 0.15, 0.55, 0.0, 0.6); tt += BEAT; k += 1
strings([62, 65, 69, 74], T0, t1 - T0 + 0.4, 0.09, att=0.3, rel=0.6, bright=4200, spread=0.9)
strings([77, 81, 86], T0, t1 - T0 + 0.4, 0.05, att=0.3, rel=0.6, bright=6000)
city_amb(T0, S('S01b_SH150'), 0.045)                        # the park: birds, distant traffic
room(S('S01b_SH150'), t1, 0.02)
for k in range(int(t1 - T0)): tick(T0 + 0.5 + k, 0.07, 0.3)  # the countdown on screen keeps ticking (quietly)
# M2 · title card: a held chord, the G# ring on top, then a breath of silence
TT = S('S01b_SH160'); sting(TT, [50, 57, 62, 65], 0.11, 3.0); ring(TT + 0.1, 3.2, 0.05, (92, 92.06, 99))
# ================================================================ M3 · S02 — the last seconds
A2 = S('S02_SH010')
for k in range(3): tick(A2 + 0.35 + k * (3.2 / 3), 0.2, 0.0)                     # 00:03… 00:02… 00:01…
drone(38, A2, S('S02_SH030') - A2 + 2.0, 0.06, 400, 0.4, 1.2, 0.4)
strings([74, 75], A2, 6.0, 0.05, att=1.0, rel=1.0, bright=5000, trem=6.0)        # a tight high cluster (D/Eb)
room(A2, S('S02_SH030'), 0.02)
gl = S('S02_SH020'); t = t_(3.0); x = np.sin(2 * np.pi * mtof(93) * t) * np.exp(-t * 0.9) * adsr(len(t), 0.05, 1.5)   # the disc goes dark: the glass tone dies with it
place(music, lp(x, 6000), gl + 0.5, 0.05, 0.2)
# M4 · the blackout
riser_rev(TB, 1.1, 0.16)
d = 6.0; t = t_(d)
boom = np.sin(2 * np.pi * np.cumsum(50 * np.exp(-t * 0.9) + 26) / SR) * np.exp(-t * 1.3); air = lp(noise(d), 800) * np.exp(-t * 3.4) * 0.5
rg = (np.sin(2 * np.pi * 1318.5 * t) + np.sin(2 * np.pi * 1322.5 * t) + 0.6 * np.sin(2 * np.pi * 1975.5 * t + 0.4)) * np.exp(-t * 0.5) * 0.17
place(fx, np.stack([boom + air * 0.9 + rg * 0.9, boom + air + rg * 1.1], 1), TB, 0.36)
city_amb(S('S02_SH030'), TB + 0.3, 0.05)                                          # daytime street until the light dies
city_amb(TB + 0.3, Se('S02_SH040'), 0.03, night=True)
engine_idle(TB + 1.0, Se('S02_SH030'), 0.02)
for k, (dt, p) in enumerate([(0.85, -0.5), (1.0, 0.4), (1.2, -0.1), (1.35, 0.6)]): brake(TB + dt, 0.05, p)   # brake lights TB+0.8–1.4
for k in range(6): click(TB + 3.5 + 0.33 * k + (0.05 if k % 2 else 0), 0.06, -0.8 + 0.3 * k)                  # lamps TB+3.5–4.5
hum(TB + 3.6, Se('S02_SH040') - TB - 3.6, 0.008, 100)
horn(TB + 6.2, 0.03, 0.5); horn(TB + 7.4, 0.025, -0.6, 0.35, 380)
crowd(L('L023'), Se('S02_SH040'), 0.03)
drone(26, TB + 1.5, Se('S02_SH050') - TB, 0.07, 260, 2.0, 1.5)
strings([50, 53, 56], TB + 2.0, Se('S02_SH040') - TB - 1.0, 0.06, att=3.0, rel=1.5, bright=1800)           # D, F, G# — the wrongness
# M5 · the night sky
pad([62, 65, 68, 72], S('S02_SH050'), Se('S02_SH070') - S('S02_SH050'), 0.05, 2.0, 2.0, 1400)
ring(S('S02_SH060') + 0.8, 5.0, 0.03, (86, 86.04, 93))                                    # the Moon fades
for k, f in enumerate([0.0, 0.07, 0.3, 0.5, 0.74, 1.0]):                                 # one soft pip per body on the planets diagram (playhead sweeps 0.6→4.8 s)
    blip(S('S02_SH070') + 0.6 + 4.2 * f, 1400 - k * 120, 0.03, -0.6 + 0.24 * k, 0.25)
pad([57, 62, 65], S('S02_SH080'), Se('S02_SH080') - S('S02_SH080'), 0.04, 1.0, 1.0, 1200)
city_amb(S('S02_SH080'), Se('S02_SH080'), 0.03, night=True)
# M6 · the world reacts
WR = S('S02_SH090')
for k, sh in enumerate(['S02_SH090', 'S02_SH100', 'S02_SH110']): whoosh(S(sh) - 0.18, 0.4, 0.14, -0.9 if k % 2 == 0 else 0.9, 0.9 if k % 2 == 0 else -0.9, 400, 5000, 1.5)   # the whip pans
for sh in ['S02_SH090', 'S02_SH100', 'S02_SH110']: crowd(S(sh), Se(sh), 0.04)
epulse(WR, Se('S02_SH140') - WR, [50, 50, 57, 50, 58, 50, 57, 53], 0.03, 600, 2200, step=BEAT / 2)
heartbeat(WR, Se('S02_SH140'), 72, 0.12)
strings([50, 57, 62], WR, Se('S02_SH140') - WR, 0.05, att=2.0, rel=1.0, bright=2400)
for k in range(5): blip(S('S02_SH120') + 0.3 + k * 0.45, 2200 + 200 * k, 0.02, -0.6 + 0.3 * k)              # phones coming out (screen chirps)
for k, p in enumerate([-0.6, 0.2, 0.7, -0.2]): phone_ring(S('S02_SH130') + 0.2 + k * 0.7, 0.025, p)
typing(S('S02_SH130'), Se('S02_SH130'), 0.025, -0.3, 3); typing(S('S02_SH130') + 0.4, Se('S02_SH130'), 0.02, 0.4, 5); room(S('S02_SH130'), Se('S02_SH130'), 0.03, 500)
sting(S('S02_SH140'), [50, 53, 57], 0.07, 2.4); room(S('S02_SH140'), Se('S02_SH140'), 0.02)               # Vale's news sting
city_amb(S('S02_SH150'), Se('S02_SH150'), 0.03, night=True)
for k, m in enumerate([74, 69, 70, 69]): musicbox(m, S('S02_SH150') + 0.4 + k * 0.62, 0.05, 0.2)          # Pip's question: the opening's music box, alone
# ================================================================ M7 · S03 — Earth loses its anchor
A3 = S('S03_SH010'); B3 = Se('S03_SH110')
drone(26, A3, S('S03_SH040') - A3 + 1, 0.06, 220, 2.0, 1.0)
pad([50, 57, 62, 64], A3, S('S03_SH040') - A3, 0.05, 2.5, 1.5, 1300)
pad([62, 66, 69, 74], S('S03_SH020'), Se('S03_SH020') - S('S03_SH020'), 0.04, 0.8, 0.8, 2400)            # BEFORE: a warm memory (D major)
for k in range(5): sub(S('S03_SH030') + 0.5 + k * 0.95, 40, 0.8, 0.12)                                     # gravity's pull: slow inward pulses
room(S('S03_SH040'), Se('S03_SH040'), 0.02); tick(S('S03_SH040') + 0.6, 0.12, 0.1)                       # Vale taps the screen
pad([50, 53, 57, 61], S('S03_SH050'), Se('S03_SH060') - S('S03_SH050'), 0.05, 1.5, 1.0, 1600)
EDGE = S('S03_SH060') + (word('L042', 5) - L('L042'))
sub(EDGE, 38, 2.2, 0.2); ring(EDGE, 4.0, 0.04, (88, 88.06, 95))                                           # the edge passes Earth: light and pull end together
city_amb(S('S03_SH070'), Se('S03_SH070'), 0.025, night=True)
for k, m in enumerate([62, 66, 69, 66, 62, 57]): pluck(m, S('S03_SH070') + 0.4 + k * 0.42, 0.07, 0.6, 0.3 - 0.1 * k, 0.5)   # tea gag: pizzicato
place(fx, bp(noise(0.25), 400, 1600) * np.exp(-t_(0.25) * 12), S('S03_SH070') + 1.3, 0.03, 0.1)          # a sip
sting(S('S03_SH080'), [50, 57, 62, 69], 0.08, 2.8); whoosh(S('S03_SH080') + 0.2, 1.4, 0.05, -0.6, 0.6, 600, 5000)
epulse(S('S03_SH090'), Se('S03_SH090') - S('S03_SH090'), [62, 69, 62, 70], 0.025, 800, 2400, step=BEAT / 2)
pad([50, 57, 64], S('S03_SH090'), Se('S03_SH100') - S('S03_SH090'), 0.04, 1.0, 1.0, 1500)
city_amb(S('S03_SH100'), Se('S03_SH100'), 0.025, night=True)
for k in range(3): place(fx, lp(noise(0.08), 900) * np.exp(-t_(0.08) * 50), S('S03_SH100') + 4.3 + k * 0.35, 0.04)   # the foot tap
drone(26, S('S03_SH110'), B3 - S('S03_SH110') + 1.5, 0.05, 200, 3.0, 3.0)
pad([62, 69, 76], S('S03_SH110'), B3 - S('S03_SH110') + 1.0, 0.045, 3.0, 4.0, 2000)                     # the lonely coast: open fifths, high
ring(S('S03_SH110') + 6.0, 7.0, 0.025, (93, 93.05, 100))
# ================================================================ M8 · S04 — the world begins to cool
A4 = S('S04_SH010'); B4 = Se('S04_SH120')
for k in range(int((Se('S04_SH010') - A4) * 4)): tick(A4 + k / 4, 0.03 + 0.01 * (k % 4 == 0), 0.3)       # time-lapse: fast ticks
wind(A4, Se('S04_SH010'), 0.03)
pad([50, 57, 64, 69], A4, S('S04_SH050') - A4, 0.045, 2.0, 1.5, 1500)
tick(S('S04_SH020') + 0.3, 0.1, 0.4); tick(S('S04_SH020') + 1.3, 0.1, 0.4); room(S('S04_SH020'), Se('S04_SH020'), 0.02)
for k, m in enumerate([62, 60, 57, 53, 57, 60]): piano(m, S('S04_SH030') + 0.5 + k * 1.15, 0.07, 3.0, 0.1)   # slow cold piano
for k in range(6): sub(S('S04_SH040') + 0.5 + k * 1.3, 36, 0.9, 0.08)                                      # the energy budget: heat pulses leaving
powerdown(S('S04_SH040') + 1.2, 1.8, 0.03)
waves(S('S04_SH050'), Se('S04_SH050'), 0.05); city_amb(S('S04_SH050'), Se('S04_SH050'), 0.02, night=True)
pad([50, 57, 62, 66], S('S04_SH050'), Se('S04_SH050') - S('S04_SH050'), 0.04, 1.5, 1.0, 1600)            # stored heat: a warmer colour, briefly
wind(S('S04_SH060'), Se('S04_SH060'), 0.06)
strings([74, 79, 81], S('S04_SH060'), Se('S04_SH070') - S('S04_SH060'), 0.04, att=1.0, rel=1.0, bright=7000)   # frost: thin high strings
for k in range(4): blip(S('S04_SH070') + 0.5 + k * 0.6, 900 - k * 80, 0.02, -0.4 + 0.25 * k, 0.3)
powerdown(S('S04_SH080') + 0.3, 2.4, 0.05); for_k = [click(S('S04_SH080') + 0.5 + k * 0.45, 0.05, 0.4) for k in range(4)]   # inverters to standby
wind(S('S04_SH080'), Se('S04_SH090'), 0.025); city_amb(S('S04_SH090'), Se('S04_SH090'), 0.02, night=True)
for k in range(6): place(fx, lp(noise(0.12), 700) * np.exp(-t_(0.12) * 30), S('S04_SH090') + 0.3 + k * 0.55, 0.02, -0.2 + 0.05 * k)   # footsteps on soil
pad([50, 53, 57, 62], S('S04_SH090'), B4 - S('S04_SH090'), 0.04, 1.5, 2.0, 1300)
for k, m in enumerate([69, 65, 62]): piano(m, S('S04_SH100') + 0.6 + k * 1.4, 0.06, 3.2, -0.1)
drone(26, S('S04_SH120'), B4 - S('S04_SH120') + 1.0, 0.06, 220, 2.0, 2.0)
ring(S('S04_SH120') + 0.4, 6.0, 0.03, (86, 86.05, 93))                                                     # cold sustain: the missing engine
# ================================================================ M9 · S05 — the first 12 hours
A5 = S('S05_SH010'); B5 = Se('S05_SH120')
heartbeat(A5, S('S05_SH120'), 58, 0.09)
room(A5, Se('S05_SH020'), 0.02); sting(A5, [50, 53, 57, 62], 0.06, 3.0)
for k in range(4): tick(S('S05_SH020') + 0.3 + k * 0.9, 0.06, 0.0)
city_amb(S('S05_SH030'), Se('S05_SH030'), 0.03, night=True)
pad([50, 57, 60, 65], S('S05_SH030'), S('S05_SH070') - S('S05_SH030'), 0.04, 1.5, 1.0, 1400)
plane(S('S05_SH040') - 0.3, 2.4, 0.12)
room(S('S05_SH050'), Se('S05_SH050'), 0.03, 700); blip(S('S05_SH050') + 0.4, 1000, 0.02, 0.3, 0.12); blip(S('S05_SH050') + 0.9, 1000, 0.02, 0.3, 0.12)   # hospital: monitor pips
for k in range(10): blip(S('S05_SH060') + k * 0.16, 2400 + 300 * (k % 3), 0.015, -0.5 + 0.1 * k, 0.05)   # data chatter at the tower
epulse(S('S05_SH040'), Se('S05_SH060') - S('S05_SH040'), [50, 57, 50, 58], 0.025, 800, 2600, step=BEAT / 4)
room(S('S05_SH070'), Se('S05_SH080'), 0.025, 400); crowd(S('S05_SH070'), Se('S05_SH070'), 0.015)
place(fx, bp(noise(1.2), 300, 1500) * np.exp(-t_(1.2) * 2), S('S05_SH070') + 0.6, 0.02, -0.3)              # tea poured
for k in range(3):                                                                                          # busy signal → ringback → connected
    t = t_(0.25); place(fx, np.sin(2 * np.pi * 480 * t) + np.sin(2 * np.pi * 620 * t), S('S05_SH080') + 0.2 + k * 0.5, 0.012, 0.5)
for k in range(2): phone_ring(S('S05_SH080') + 1.7 + k * 0.7, 0.012, 0.5, 1)
pluck(74, S('S05_SH080') + 3.1, 0.06, 1.2, 0.3); pluck(78, S('S05_SH080') + 3.25, 0.05, 1.4, 0.3)           # relief
city_amb(S('S05_SH090'), Se('S05_SH090'), 0.025, night=True); bird_wings(S('S05_SH090') + 0.3, 5, 0.012)
city_amb(S('S05_SH100'), Se('S05_SH100'), 0.03, night=True)
room(S('S05_SH110'), Se('S05_SH110'), 0.025, 600); hum(S('S05_SH110'), Se('S05_SH110') - S('S05_SH110'), 0.006, 60)
for k in range(8): blip(S('S05_SH110') + 0.5 + k * 0.8, 1600, 0.012, 0.6, 0.06)
strings([50, 57, 62, 65], S('S05_SH100'), S('S05_SH120') - S('S05_SH100') + 0.5, 0.05, att=3.0, rel=0.5, bright=2600)
# the question: everything rises and stops (silence is the answer)
Q = S('S05_SH120'); strings([50, 53, 56, 62, 68], Q, Le('L084') - LINE['L084'].get('gap', 0) - Q + 0.35, 0.07, att=2.5, rel=0.2, bright=3000, trem=4.0)
city_amb(Q, B5, 0.02, night=True)
# ================================================================ M10 · S06 — the Sun returns
R6 = S('S06_SH020')                                                       # "It returns." — a bright hit, the first major colour since the opening
sting(R6, [50, 57, 62, 66, 69], 0.12, 2.6); ring(R6 + 0.05, 3.0, 0.05, (90, 90.04, 97))
drone(26, S('S06_SH010'), R6 - S('S06_SH010'), 0.05, 220, 2.0, 0.1)
pad([50, 56, 62], S('S06_SH010'), R6 - S('S06_SH010'), 0.04, 2.0, 0.1, 1300)                           # (impossible): the G# hanging
city_amb(S('S06_SH030'), Se('S06_SH030'), 0.025, night=True)
W6 = S('S06_SH030'); G6 = S('S06_SH060'); H6 = S('S06_SH070')
epulse(W6, G6 - W6, [50, 62, 57, 62, 50, 62, 59, 62], 0.04, 400, 4600, step=BEAT / 4)                      # the 8:20 build (B natural: hope)
k = 0; tt = W6
while tt < G6: pluck([38, 38, 45, 47][k % 4], tt, 0.13, 0.55, 0.0, 0.6); tt += BEAT; k += 1
strings([62, 66, 69, 74], W6, G6 - W6 + 0.2, 0.08, att=6.0, rel=0.2, bright=4600, spread=0.9)
for k in range(int(G6 - W6)): tick(W6 + 0.5 + k, 0.05, 0.3)
for k in range(3): tick(G6 + 0.25 + k * 0.62, 0.22, 0.0); sub(G6 + 0.25 + k * 0.62, 50, 0.4, 0.1)          # 00:03… 00:02… 00:01…
mute_win = [(H6 - 0.25, H6)]                                                                                 # a breath of silence before the light
# first light: D major swell + choir pad + the ring resolving
strings([50, 57, 62, 66, 69, 74, 78], H6, Se('S06_SH120') - H6, 0.12, att=1.8, rel=2.5, bright=6000, spread=1.0)
pad([62, 66, 69, 74, 78, 81], H6 + 0.5, Se('S06_SH120') - H6, 0.06, 2.5, 2.5, 3000)
ring(H6, 6.0, 0.06, (86, 90, 93, 98)); sub(H6, 38, 2.5, 0.2)
whoosh(H6 - 0.3, 2.6, 0.08, -0.4, 0.4, 800, 7000, 1.2)
for k in range(5): click(S('S06_SH080') + 1.2 + 0.25 * k, 0.04, -0.7 + 0.35 * k)                            # lamps click off
city_amb(S('S06_SH080'), Se('S06_SH080'), 0.035); crowd(S('S06_SH080') + 0.8, Se('S06_SH080'), 0.02)
whoosh(S('S06_SH090'), 2.0, 0.05, 0.6, -0.2, 2000, 9000, 1.0)                                              # the limb ignites
wind(S('S06_SH100'), Se('S06_SH100'), 0.02); city_amb(S('S06_SH100'), Se('S06_SH100'), 0.02)
crowd(S('S06_SH110'), Se('S06_SH110'), 0.06, cheer=True)
k = 0; tt = S('S06_SH100')
while tt < Se('S06_SH120'): piano([74, 78, 81, 78][k % 4], tt, 0.05, 1.8, 0.2); tt += BEAT; k += 1            # the ostinato returns, in D major
city_amb(S('S06_SH120'), Se('S06_SH120'), 0.03)
# M11 · not a reset
N6 = S('S06_SH130')
for k in range(3): pluck([69, 68, 69][k], N6 + 2.0 + k * 0.3, 0.07, 1.2, 0.2)                              # "not so fast": the G# returns
room(N6, Se('S06_SH130'), 0.02)
pad([50, 57, 62, 68], N6, Se('S06_SH160') - N6, 0.045, 1.0, 1.5, 1600)
epulse(S('S06_SH140'), Se('S06_SH160') - S('S06_SH140'), [62, 69, 68, 69], 0.022, 700, 2600, step=BEAT / 2)
for k in range(3): sub(S('S06_SH160') + 0.6 + k * 1.6, 40, 1.0, 0.1)                                         # gravity returns
strings([50, 57, 62, 66], S('S06_SH160'), Se('S06_SH160') - S('S06_SH160'), 0.05, att=2.0, rel=1.0, bright=3000)
city_amb(S('S06_SH170'), Se('S06_SH170'), 0.04); kids(S('S06_SH170'), Se('S06_SH170'), 0.025); bird_wings(S('S06_SH170'), 7, 0.02)
for k, m in enumerate([74, 78, 81, 86]): piano(m, S('S06_SH170') + k * BEAT / 2, 0.05, 1.6, 0.3)
pad([50, 57, 62, 68, 73], S('S06_SH180'), Se('S06_SH180') - S('S06_SH180') + 0.5, 0.045, 1.5, 1.5, 1800)   # not put back: unresolved (G#, C#)
# ================================================================ M12 · S07 — would humanity survive?
A7 = S('S07_SH010'); room(A7, Se('S07_SH010'), 0.02)
pad([50, 57, 62, 66], A7, L('L107') - A7 + 0.3, 0.04, 1.0, 0.5, 1600)
YES = L('L107'); strings([50, 57, 62, 66, 69], YES, S('S07_SH040') - YES, 0.07, att=0.8, rel=1.5, bright=4000)
k = 0; tt = YES
while tt < S('S07_SH040'): piano([62, 69, 66, 69][k % 4], tt, 0.06, 1.8, -0.1); tt += BEAT; k += 1          # the opening's ostinato, now in D major
waves(S('S07_SH020'), Se('S07_SH020'), 0.05); city_amb(S('S07_SH020'), Se('S07_SH020'), 0.025)
room(S('S07_SH030'), Se('S07_SH030'), 0.02); city_amb(S('S07_SH030'), Se('S07_SH030'), 0.012)
place(fx, bp(noise(1.6), 600, 4000) * np.sin(np.pi * t_(1.6) / 1.6), S('S07_SH030') + 0.3, 0.03, 0.4)     # curtains drawn
pad([50, 57, 60, 65], S('S07_SH040'), Se('S07_SH040') - S('S07_SH040'), 0.045, 1.0, 1.0, 1500)          # the real danger: a minor shadow
for k in range(4): sub(S('S07_SH040') + 0.6 + k * 1.2, 40, 0.8, 0.07)
# the descent: open sky → crops → leaf (one long phrase)
D7 = S('S07_SH050'); E7 = Se('S07_SH050')
strings([62, 66, 69, 74], D7, E7 - D7, 0.07, att=2.5, rel=1.0, bright=4400, spread=1.0)
strings([50, 57], D7, E7 - D7, 0.05, att=2.5, rel=1.0, bright=1800)
k = 0; tt = D7
while tt < E7: piano([74, 81, 78, 81, 74, 81, 79, 81][k % 8], tt, 0.05, 1.6, 0.2); tt += BEAT / 2; k += 1
city_amb(D7, E7, 0.02); whoosh(D7 + 1.0, 8.0, 0.03, 0.0, 0.0, 200, 2500, 1.0)
ring(L('L115') + 0.1, 3.0, 0.03, (90, 93, 98))                                                             # photosynthesis: the light received
pad([62, 66, 69, 74, 78], S('S07_SH060'), Se('S07_SH070') - S('S07_SH060'), 0.06, 1.5, 1.5, 2400)
sub(S('S07_SH070'), 36, 3.5, 0.08)
for sh, ch in (('S07_SH080', [62, 66, 69]), ('S07_SH090', [59, 62, 66]), ('S07_SH100', [55, 59, 62, 67])):  # every morning / afternoon / sunset
    strings(ch, S(sh), Se(sh) - S(sh) + 0.6, 0.07, att=0.25, rel=0.8, bright=3600); piano(ch[-1] + 12, S(sh) + 0.05, 0.06, 2.0)
city_amb(S('S07_SH080'), Se('S07_SH080'), 0.03); city_amb(S('S07_SH090'), Se('S07_SH090'), 0.03); kids(S('S07_SH090'), Se('S07_SH090'), 0.012)
city_amb(S('S07_SH100'), Se('S07_SH110'), 0.02)
for k, m in enumerate([74, 69, 70, 69]): musicbox(m, S('S07_SH110') + 0.5 + k * 0.7, 0.04, -0.1)          # Pip: the music box, now warm (with a chord)
strings([50, 57, 62, 66], S('S07_SH110'), Se('S07_SH120') - S('S07_SH110'), 0.05, att=1.0, rel=1.0, bright=2400)
room(S('S07_SH120'), Se('S07_SH120'), 0.02)
P7 = S('S07_SH130'); P7e = Se('S07_SH130')                                                                 # the long pull-out: a slow swell into vastness
strings([38, 50, 57, 62, 66, 69, 74, 81], P7, P7e - P7 + 1.0, 0.11, att=P7e - P7 - 1.0, rel=1.5, bright=5200, spread=1.0)
pad([74, 78, 81, 86], P7, P7e - P7 + 1.0, 0.05, 3.0, 1.5, 3500)
# [rev] S7-14 is now the noon park → dark (see the creative-revision block below)
STAR = word('L127', 2)                                                                                      # "…one star": a single high tone, then the end-card sting
t = t_(4.0); x = np.sin(2 * np.pi * mtof(93) * t) * adsr(len(t), 0.05, 2.0) * np.exp(-t * 0.25); place(music, x, STAR, 0.05, 0.0)
sub(STAR, 34, 2.0, 0.1)
EC = S('S07_SH160'); sting(EC, [50, 57, 62, 66, 69], 0.08, 4.0); ring(EC + 0.1, 4.0, 0.035, (90, 93, 98))
for k, m in enumerate([62, 69, 66, 69]): piano(m + 12, EC + 0.3 + k * BEAT, 0.05, 2.0, 0.1)


# ================================================================ CREATIVE REVISION (review v2): accents, silences, a stronger arc
def ss_inv(y):                                             # inverse of smoothstep (for ticks that follow an eased sweep)
    lo, hi = 0.0, 1.0
    for _ in range(30):
        m = (lo + hi) / 2; (lo, hi) = (m, hi) if 3 * m * m - 2 * m ** 3 < y else (lo, m)
    return (lo + hi) / 2
whoosh(S('S03_SH010') - 0.15, 0.9, 0.05, -0.3, 0.3, 300, 3000, 1.2)                                         # the match cut: Pip → the planet
X8 = S('S03_SH080'); whoosh(X8, Se('S03_SH080') - X8, 0.09, -0.9, 0.9, 150, 6500, 0.8)                         # FEEL the speed: rushing air past the camera
drone(31, X8, Se('S03_SH080') - X8, 0.06, 300, 0.5, 0.8)
SNAP = S('S03_SH090') + 1.5; click(SNAP, 0.25, 0.0); sub(SNAP, 44, 0.6, 0.16); ring(SNAP, 2.0, 0.03, (91, 98))   # the pull snaps
sub(S('S03_SH110') + 0.5, 30, 6.0, 0.08)                                                                   # isolation: a very low floor under the coast
M4 = S('S04_SH030'); D4 = M4 + 3.0                                                                         # the memory: warm noon, then the dissolve into now
pad([62, 66, 69, 74], M4, 3.6, 0.05, 0.6, 1.4, 2600); city_amb(M4, D4 + 0.8, 0.04)
whoosh(D4 - 0.3, 2.4, 0.04, 0.4, -0.4, 300, 2500, 1.0)
X4 = S('S04_SH050'); waves(X4, Se('S04_SH050'), 0.04)                                                      # the waterfront at night
E4 = S('S04_SH120'); HB = [E4 + 3.6, E4 + 3.95]                                                            # the missing engine: one heartbeat, then nothing
for k, t9 in enumerate(HB): sub(t9, 46 - 4 * k, 0.35, 0.22 - 0.07 * k)
X2 = S('S05_SH020')                                                                                        # the 24-hour ring sweeps: a tick per hour
for k in range(1, 13): tick(X2 + 2.6 * ss_inv(k / 12), 0.08 + 0.05 * (k == 12), 0.0)
Q5 = Le('L084') - LINE['L084'].get('gap', 0) + 0.35; mute_win.append((Q5, S('S06_SH010') + 0.6))     # from the end of the spoken words (not the pause)                                        # the cliffhanger answers with silence (through the dip)
R6r = S('S06_SH020'); whoosh(R6r - 2.6, 2.2, 0.06, -0.2, 0.2, 200, 9000, 0.6)                              # a riser into "It returns."…
mute_win.append((R6r - 0.42, R6r))                                                                         # …cut to silence for a breath…
sub(R6r, 30, 3.2, 0.32); ring(R6r, 4.0, 0.05, (86, 93, 98))                                                # …then the impact
RL = S('S06_SH040'); whoosh(RL, Se('S06_SH040') - RL, 0.06, -0.8, 0.8, 600, 9000, 0.9); ring(RL + 0.3, Se('S06_SH040') - RL, 0.02, (95, 102))   # riding the light
city_amb(S('S06_SH045'), Se('S06_SH045'), 0.02, night=True)                                                # the rooftop: hush (the audience knows; they don't)
sub(S('S06_SH070') + 0.12, 32, 2.6, 0.25)                                                                  # the light strikes Earth
P14 = S('S07_SH140'); DK = word('L126', 9)                                                                 # the park: an ordinary noon, then the light drains
city_amb(P14, DK + 0.4, 0.035); kids(P14, DK + 0.2, 0.03)
pad([62, 66, 69, 74], P14, DK - P14 + 0.6, 0.045, 0.8, 0.6, 2400)
mute_win.append((DK + 0.35, DK + 1.6))                                                                     # the catastrophe lands in silence…
drone(26, DK + 1.4, Se('S07_SH140') - DK - 1.4 + 0.6, 0.05, 220, 0.6, 0.4)                                 # …then only a low dread
CO = S('S07_SH155'); COe = Se('S07_SH155')                                                                 # the coda: the star becomes the noon Sun — D major, the world restored
strings([50, 57, 62, 66, 69, 74, 78], CO, COe - CO + 0.8, 0.1, att=0.4, rel=1.2, bright=5200, spread=1.0); ring(CO, 3.0, 0.04, (86, 90, 93, 98))
k = 0; tt = CO
while tt < COe: piano([74, 81, 78, 81][k % 4], tt, 0.05, 1.6, 0.2); tt += BEAT / 2; k += 1
city_amb(CO, COe + 0.4, 0.035); kids(CO + 0.2, COe + 0.4, 0.028)
# ================================================================ STEP 6b · THE SUSPENSE BED (director: "introduce music from the middle
# too … cinematic, suspenseful storytelling music, not too loud"). One continuous, low underscore from the world's reaction to the
# cliffhanger, so the middle never drops into dead air: D-minor strings that turn slowly (Dm → B♭ → Gm → A, the A unresolved),
# a soft low pulse like a distant clock, a thin high tremolo for unease, and a sparse three-note motif. Quiet by design; it sits
# under every other cue and ducks under the voice.
bed = np.zeros((N, 2))
B0, B1 = S('S02_SH090'), S('S05_SH120') + 0.8
PROG = [([38, 50, 57, 62, 65], 65), ([34, 46, 53, 58, 62], 62), ([31, 43, 50, 55, 58], 58), ([33, 45, 52, 57, 61], 64)]
SEG = BEAT * 24; tt = B0; k = 0
while tt < B1:
    ch, top = PROG[k % 4]; d = min(SEG, B1 - tt) + 2.5
    strings(ch, tt, d, 0.045, att=3.5, rel=3.0, bright=1300, spread=0.8, bus=bed)                       # the low string body (overlapping swells)
    strings([top + 12, top + 13 if k % 4 == 3 else top + 12], tt + 1.0, d - 1.0, 0.006, att=4.0, rel=2.5, bright=6000, trem=4.0, bus=bed)   # the thin high unease
    if k % 2 == 1:
        for j, m in enumerate([74, 77, 76]): pluck(m, tt + SEG * 0.55 + j * BEAT * 1.5, 0.022, 1.6, 0.25, 0.9, bus=bed)   # the motif, far off
    tt += SEG; k += 1
tt = B0 + BEAT; j = 0
while tt < B1 - 1.0:
    pluck(38 if (j // 8) % 2 == 0 else 33, tt, 0.04, 0.7, -0.15, 0.35, bus=bed); tt += BEAT * 2; j += 1   # the distant clock pulse
# ---------------------------------------------------------------- mix
music = wet(music, IR_HALL, 0.32); fxw = wet(fx, IR_ROOM, 0.12)
# [step 6] the chapters 3–5 "fuller bed" boost is removed (director: the soundtrack competed with the VO and SFX)
def gain_curve(spans, g, ramp=0.25):
    c = np.ones(N); r = int(ramp * SR)
    for a, b in spans:
        i, j = int(a * SR), int(b * SR); c[i:j] = np.minimum(c[i:j], g)
        if i - r > 0: c[i - r:i] = np.minimum(c[i - r:i], np.linspace(1, g, r))
        if j + r < N: c[j:j + r] = np.minimum(c[j:j + r], np.linspace(g, 1, r))
    return c
# provisional narration ducking: music −6 dB, ambience −4 dB while a line plays (re-run after the director's VO is synced)
VO = [(l['start'], l['end'] - l.get('gap', 0)) for l in TL['lines'] if l['start'] >= T0 - 0.1 and l['id'].startswith('L')]
# ================================================================ STEP 6 · MUSIC DIRECTION (final mix, director's note: "too many soundtracks
# competing with the voice-over and SFX — some too loud, some parts don't need a soundtrack at all")
#   1. the underscore sits lower overall (−4.4 dB); 2. under the voice it ducks −10.5 dB (was −6) and HOLDS across short gaps
#   (< 0.9 s) so it never pumps between sentences; 3. music-free passages where SFX and ambience tell the story; 4. the
#   story's big musical moments keep full strength.
def merged(spans, hold=0.9):
    out = []
    for a, b in sorted(spans):
        if out and a - out[-1][1] < hold: out[-1] = (out[-1][0], max(out[-1][1], b))
        else: out.append((a, b))
    return out
VOm = merged(VO)
FEATURE = [(S('S01b_SH160'), Se('S01b_SH160') + 0.5), (TB - 0.2, TB + 3.0), (S('S06_SH020') - 0.5, S('S06_SH020') + 3.0),   # title card · blackout hit · "It returns."
           (S('S06_SH070') - 0.3, Se('S06_SH120')), (S('S07_SH130'), Se('S07_SH130')),                                    # first light → "The Sun is back." · the pull-out
           (STAR - 0.3, N / SR)]                                                                                         # the star, the coda and the end card
level = np.full(N, 0.6)
# [6b] the outer chapters (1–2, 6–7), where the music was loud, sit a further 20 % lower; the quiet middle (3–5) is left as it is
_o = np.ones(N) * 0.8; _i, _j, _r = int(S('S03_SH010') * SR), int(S('S06_SH010') * SR), int(2.0 * SR); _o[_i:_j] = 1.0
_o[_i - _r:_i] = np.linspace(0.8, 1.0, _r); _o[_j:_j + _r] = np.linspace(1.0, 0.8, _r); level *= _o
for a, b in FEATURE:
    i, j, r = int(a * SR), int(b * SR), int(0.8 * SR); level[i:j] = 0.7       # [6b] the big moments −30 % (was 1.0), with slower 0.8 s ramps
    if i - r > 0: level[i - r:i] = np.maximum(level[i - r:i], np.linspace(0.6, 0.7, r))
    if j + r < N: level[j:j + r] = np.maximum(level[j:j + r], np.linspace(0.7, 0.6, r))
NOMUSIC = [(S('S02_SH120'), Se('S02_SH130')),                                    # phones out · the call centre (ringing, typing)
           (S('S02_SH140') + 1.6, Se('S02_SH140')), (S('S03_SH040'), Se('S03_SH040')),   # Vale explaining (after her sting) · over-the-shoulder
           (S('S04_SH080'), Se('S04_SH090')),                                    # solar farm · greenhouse (power-down, clicks, footsteps)
           (S('S05_SH010') + 1.8, Se('S05_SH010')),                              # Vale at hour 12 (after the sting)
           (S('S05_SH040'), Se('S05_SH060')),                                    # airports · hospitals · networks (plane, monitors, data)
           (S('S05_SH070'), S('S05_SH080') + 3.0),                               # the living room · the call (until the relief)
           (S('S05_SH090'), S('S05_SH110')),                                     # birds roosting · animals in night mode
           (S('S07_SH010'), L('L107') - 0.2)]                                    # Vale asks the question (the answer brings the music)
music *= (level * gain_curve(VOm, 0.3, 0.5) * gain_curve(NOMUSIC, 0.0, 0.9))[:, None]; amb *= gain_curve(VOm, 0.55, 0.5)[:, None]   # [6b] slower, smoother ramps
# the big moments keep their strength BETWEEN words, but still yield under the voice (measured: music must sit ≥ 10 dB under the
# VO on every line): a further −5 dB on the words inside the feature windows, −8 dB on "It returns." (the hit lands with the word)
VOf = [(a, b) for a, b in VO if any(a < fb and b > fa for fa, fb in FEATURE)]
music *= gain_curve(VOf, 0.56, 0.3)[:, None]
R86 = [(L('L086') + 0.12, Le('L086') - LINE['L086'].get('gap', 0))]; music *= gain_curve(R86, 0.4, 0.12)[:, None]
fxw *= gain_curve([(TB + 0.25, Le('L022') - LINE['L022'].get('gap', 0))], 0.45, 0.2)[:, None]   # the blackout boom hits on "begins", then sits under "…to go dark."

def mute(bus, a, b, fade=0.4):   # [6b] softer edges
    i, j, f = int(a * SR), int(b * SR), int(fade * SR); bus[i:j] *= 0.0
    if i - f > 0: bus[i - f:i] *= np.linspace(1, 0, f)[:, None]
    if j + f < N: bus[j:j + f] *= np.linspace(0, 1, f)[:, None]
# [6b] "reduce it by 30 % — anywhere the music isn't loud you don't have to reduce": a slow, level-dependent gain — passages above
# the film's typical music level come down by up to 30 % (−3.1 dB); quiet passages are left as they are. 1.5 s smoothing both ways,
# so it never pumps or jumps.
def soften_loud(bus, cut=0.7, smooth=1.5):
    m = np.sqrt(np.mean(bus ** 2, axis=1)); w = int(0.4 * SR); env = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, 'same')) + 1e-9
    act = env[env > np.percentile(env, 30)]; lo, hi = np.percentile(act, 30), np.percentile(act, 55)
    k = np.clip(np.log(env / lo) / np.log(hi / lo), 0, 1); g = 1 - (1 - cut) * k
    ws = int(smooth * SR); g = np.convolve(g, np.ones(ws) / ws, 'same'); return bus * g[:, None]
music = soften_loud(music)
bed = wet(bed, IR_HALL, 0.4) * gain_curve(VOm, 0.4, 0.6)[:, None]; music = music + bed * 0.42      # [6b] the suspense bed joins the music bus (kept well under the voice)
music *= gain_curve([(WR - 0.02, WR + 0.02)], 0.25, 0.55)[:, None]   # [6b] the montage cue swells in instead of starting at full level on the cut
for a, b in [(TB - 1.4, TB - 1.1)] + mute_win: mute(music, a, b); mute(amb, a, b)
   # storytelling silences: before the blackout and before first light
i0 = int(T0 * SR)
for bus in (music, fxw, amb): bus[:i0] = 0; bus[i0:i0 + int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))[:, None]   # joins the locked opening with a 0.25 s overlap fade
me = music * 1.0 + fxw * 0.9 + amb * 1.0
# loudness: match the opening's level (its final 10 s RMS) — computed by mix_film.py; here peak-safe at −1 dBFS
pk = np.max(np.abs(me)); scale = 0.89 / pk
import wave
def write(path, x):
    x = np.clip(x * scale, -1, 1)
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
for name, x in (('film_music', music), ('film_fx', fxw * 0.9), ('film_amb', amb), ('film_ME', me)): write(os.path.join(OUTD, name + '.wav'), x)
print(f'film score → {OUTD}  {END:.2f}s  from {T0:.2f}  TB {TB:.2f}  first light {H6:.2f}  star {STAR:.2f}  end card {EC:.2f}')
