"""Episode 01 preview: timeline + audio mix + lip-sync envelopes.
python3 anim/mix_preview.py <preview_dir>
Writes timeline.json / timeline.js (for the player) and audio.wav.
"""
import sys, json, numpy as np, soundfile as sf
from numpy.fft import rfft, irfft

D = sys.argv[1]
SR = 48000; FPS = 30; TOTAL = 30.0   # replaced after re-timing
rng = np.random.default_rng(7)
VOICE = sys.argv[2] if len(sys.argv) > 2 else f"{D}/voice"
IDMAP = {"N1":"N01","N2":"N02","M1":"M01","T1":"T01","N3":"N03","M2":"M02","T2":"T02","N4":"N04"}
dur_new = json.load(open(f"{VOICE}/durations.json"))
OLD_DUR = {"N1":1.96,"N2":2.39,"M1":0.92,"T1":4.2,"N3":1.56,"M2":0.9,"T2":1.71,"N4":4.27}

# ---------------- timeline (seconds) ----------------
LINES = [  # id, start, who, kind, text
 ("N1", 0.5,  "narr", "vo",      "You've liked Mia for four months."),
 ("N2", 2.9,  "narr", "vo",      "Today... you finally sit next to her."),
 ("M1", 5.9,  "mia",  "say",     "Hey, Noah!"),
 ("T1", 7.6,  "mia",  "thought", "Oh my God. He actually sat next to me. Don't act weird. Don't act weird."),
 ("N3", 14.1, "narr", "vo",      "Nobody else heard that."),
 ("M2", 16.25,"mia",  "say",     "...You okay?"),
 ("T2", 17.75,"mia",  "thought", "Why is he staring at me like that?"),
 ("N4", 20.1, "narr", "vo",      "Because right now... you can hear every single thing she's thinking."),
]
# re-time: keep the designed gaps between lines, stretch to the real takes
_new = []; prev_old_end = None; prev_new_end = None; anchors = [[0.0, 0.0]]
for lid, st, who, kind, text in LINES:
    d = dur_new[IDMAP[lid]]
    ns = st if prev_old_end is None else prev_new_end + (st - prev_old_end)
    anchors += [[st, ns], [st + OLD_DUR[lid], ns + d]]
    _new.append((lid, ns, who, kind, text)); prev_old_end = st + OLD_DUR[lid]; prev_new_end = ns + d
TITLE_OLD = 24.8; TITLE_NEW = prev_new_end + (TITLE_OLD - prev_old_end)
anchors += [[TITLE_OLD, TITLE_NEW], [30.0, TITLE_NEW + 5.2]]
TOTAL = round(TITLE_NEW + 5.2, 3)
LINES = _new
dur = {lid: dur_new[IDMAP[lid]] for lid in IDMAP}
SHOTS = [  # id, cam, start, end   (designed in the original 30 s timebase; player unwarps)
 ("A","A",0.0,4.0), ("B","B",4.0,7.35), ("C","C",7.35,11.95), ("D","D",11.95,13.95),
 ("E","E",13.95,16.0), ("B2","B",16.0,17.55), ("C2","C",17.55,19.85), ("D2","D",19.85,24.8), ("TITLE",None,24.8,30.0),
]

def load(lid):
    a, sr = sf.read(f"{VOICE}/{IDMAP[lid]}.wav")
    if a.ndim > 1: a = a.mean(1)
    n = int(len(a) * SR / sr)
    return np.interp(np.linspace(0, len(a)-1, n), np.arange(len(a)), a)

def conv(x, ir):
    n = len(x) + len(ir) - 1; N = 1 << (n-1).bit_length()
    return irfft(rfft(x, N) * rfft(ir, N), N)[:n]

def reverb(x, secs=0.9, mix=0.35):
    t = np.arange(int(SR*secs)) / SR
    ir = rng.standard_normal(len(t)) * np.exp(-t*6.0); ir[0] = 0; ir /= np.abs(ir).sum() / 6
    wet = conv(x, ir)[:len(x)+len(t)]
    out = np.zeros(len(wet)); out[:len(x)] += x*(1-mix); out += wet*mix
    return out

def lowpass(x, cut):
    a = np.exp(-2*np.pi*cut/SR); y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc = (1-a)*x[i] + a*acc; y[i] = acc
    return y

N = int(SR*TOTAL)
vo = np.zeros(N); amb = np.zeros(N); mus = np.zeros(N); sfx = np.zeros(N)

def W(t): return float(np.interp(t, [a for a,b in anchors], [b for a,b in anchors]))
def place(buf, sig, t, g=1.0):
    i = int(t*SR); j = min(N, i+len(sig)); buf[i:j] += sig[:j-i]*g

talk = {}
for lid, st, who, kind, text in LINES:
    a = load(lid)
    if kind == "thought":
        a = reverb(a, 1.1, 0.38)
        a = a - lowpass(a, 160)            # thin the lows: "inside her head"
    act = np.abs(a) > 0.01 * np.abs(a).max()
    r = np.sqrt(np.mean(a[act]**2)) if act.any() else 1.0
    a = a * ((0.12 if kind == "thought" else 0.13) / max(r, 1e-6))   # per-line loudness match
    place(vo, a, st, 1.0)
    if kind == "say":                      # lip-sync envelope at 30 fps
        hop = SR // FPS; env = []
        for k in range(0, len(a), hop): env.append(float(np.sqrt(np.mean(a[k:k+hop]**2) + 1e-9)))
        env = np.array(env); env = np.clip(env / (env.max()*0.7), 0, 1)
        talk[lid] = {"start": st, "env": [round(v,3) for v in env]}

# ---------------- cafeteria ambience: murmur + clinks ----------------
noise = rng.standard_normal(N)
murmur = lowpass(noise, 900) - lowpass(noise, 220)
modu = 0.6 + 0.4*np.sin(2*np.pi*np.arange(N)/SR*0.7) * np.sin(2*np.pi*np.arange(N)/SR*1.9)
amb += murmur * modu * 0.9
for _ in range(38):
    t0 = rng.uniform(0, TOTAL-0.3); f = rng.uniform(2500, 5200); L = int(SR*0.12)
    tt = np.arange(L)/SR; place(amb, np.sin(2*np.pi*f*tt)*np.exp(-tt*45)*rng.uniform(.05,.14), t0)
amb /= np.abs(amb).max(); amb *= 0.16
# ducking: the room "drops away" during thoughts and the shocked close-up
duck = np.ones(N)
def env_seg(a, b, lvl, ramp=0.25):
    i, j = int(a*SR), int(b*SR); r = int(ramp*SR)
    duck[i:j] = np.minimum(duck[i:j], lvl)
    duck[max(0,i-r):i] = np.minimum(duck[max(0,i-r):i], np.linspace(1, lvl, i-max(0,i-r)))
    duck[j:j+r] = np.minimum(duck[j:j+r], np.linspace(lvl, 1, len(duck[j:j+r])))
env_seg(W(7.45), W(13.9), 0.08); env_seg(W(17.6), W(19.6), 0.1); env_seg(W(19.85), TOTAL, 0.0, 0.8)
amb *= duck

# ---------------- music: soft lo-fi keys, then strings ----------------
def note(f, L, a=0.18, decay=2.2):
    tt = np.arange(int(SR*L))/SR
    s = np.sin(2*np.pi*f*tt) + 0.35*np.sin(2*np.pi*2*f*tt) + 0.12*np.sin(2*np.pi*3*f*tt)
    return s*np.exp(-tt*decay)*a*np.minimum(1, tt/0.01)
def m2f(m): return 440*2**((m-69)/12)
chords = [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]]   # Cmaj7 Am7 Fmaj7 G7
beat = 60/84
t = 0.0; ci = 0
while t < W(11.6):
    ch = chords[ci % 4]
    for k, m in enumerate(ch): place(mus, note(m2f(m), beat*4, 0.07), t + k*0.03)
    for b in range(4):                                  # gentle plucked melody
        m = ch[(b*2+ci) % 4] + 12
        place(mus, note(m2f(m), beat, 0.05, 5), t + b*beat + beat*0.5)
    # soft kick + brushed hat
    for b in range(4):
        tt = np.arange(int(SR*0.18))/SR
        place(mus, np.sin(2*np.pi*(55+60*np.exp(-tt*30))*tt)*np.exp(-tt*18)*0.22, t + b*beat)
        place(mus, (lowpass(rng.standard_normal(int(SR*0.05)), 8000) - lowpass(rng.standard_normal(int(SR*0.05)), 4000))*np.exp(-np.arange(int(SR*0.05))/SR*80)*0.08, t + b*beat + beat/2)
    t += beat*4; ci += 1
_a, _b = W(11.7), W(11.95)+0.15
mus[int(_a*SR):int(_b*SR)] *= np.linspace(1, 0, int(_b*SR)-int(_a*SR))
mus[int(_b*SR):] = 0
# strings swell under N4 (wonder), resolve into the title
def pad(freqs, a, b, amp):
    L = int((b-a)*SR); tt = np.arange(L)/SR; s = np.zeros(L)
    for f in freqs:
        for det in (-0.6, 0, 0.6): s += np.sin(2*np.pi*(f+det)*tt + rng.uniform(0, 6))
    s = lowpass(s, 1800); e = np.minimum(1, tt/1.6) * np.minimum(1, (L/SR - tt)/1.2)
    place(mus, s*e*amp/len(freqs), a)
pad([m2f(m) for m in (53,60,64,69)], W(19.7), W(24.9), 0.09)
pad([m2f(m) for m in (48,55,64,67,72)], W(24.8), TOTAL, 0.1)

# ---------------- sfx ----------------
def shimmer(t0, amp=0.16):
    for k, m in enumerate([84, 88, 91, 96, 100]):
        tt = np.arange(int(SR*1.4))/SR
        place(sfx, np.sin(2*np.pi*m2f(m)*tt)*np.exp(-tt*3)*amp*(0.7**k), t0 + k*0.05)
shimmer(W(7.35)); shimmer(W(17.55), 0.13)
tt = np.arange(int(SR*0.6))/SR                                   # shock "hit" on Noah close-up
place(sfx, np.sin(2*np.pi*(80*np.exp(-tt*4))*tt)*np.exp(-tt*5)*0.45, W(11.95))
wl = int(SR*0.35); w = (rng.standard_normal(wl)); w = lowpass(w, 3000)*np.hanning(wl)*0.25   # whoosh into reverse
place(sfx, w, W(13.8))
tt = np.arange(int(SR*2.5))/SR                                   # title: sub drop + shimmer
place(sfx, np.sin(2*np.pi*(45+40*np.exp(-tt*3))*tt)*np.exp(-tt*1.4)*0.55, W(24.8))
shimmer(W(24.85), 0.2)

# ---------------- mix: voice first ----------------
def rms(x): return float(np.sqrt(np.mean(x**2) + 1e-12))
active = np.abs(vo) > 0.02
vo_rms = rms(vo[active]) if active.any() else 0.1
# sidechain: smooth envelope of voice activity (attack ~80 ms, release ~450 ms)
act = active.astype(float); win = int(SR*0.08)
act = np.convolve(act, np.ones(win)/win, 'same')
env = np.zeros_like(act); a_up, a_dn = 1/(SR*0.08), 1/(SR*0.45); e = 0.0
step = 64
for i in range(0, len(act), step):
    target = 1.0 if act[i] > 0.05 else 0.0
    e += (target - e) * (step*(a_up if target > e else a_dn)); e = min(1, max(0, e))
    env[i:i+step] = e
def level(x, free_db, duck_db):
    g = rms(x[x != 0]) if np.any(x != 0) else 1.0
    base = vo_rms * 10**(free_db/20) / max(g, 1e-9)
    duck = 10**((duck_db - free_db)/20)
    return x * base * (1 - env*(1-duck))
mus_m = level(mus, -18, -30)
amb_m = level(amb, -24, -34)
sfx_m = sfx / max(1e-9, np.abs(sfx).max()) * (np.abs(vo).max()*0.35)
sfx_m *= (1 - env*0.75)                     # nothing sits on top of a line
mix = vo + mus_m + amb_m + sfx_m
mix /= max(1e-6, np.abs(mix).max()) / 0.9
fade = int(SR*0.8); mix[-fade:] *= np.linspace(1, 0, fade)
st = np.stack([mix, mix], 1)
sf.write(f"{D}/audio.wav", st, SR)
print("levels dB (rel. voice rms):", {k: round(20*np.log10(rms(v[v!=0])/vo_rms),1) for k,v in [("music",mus_m),("amb",amb_m),("sfx",sfx_m)]})

tl = {"total": TOTAL, "fps": FPS, "warp": anchors,
      "lines": [{"id":l, "start":s, "end": s+dur[l], "who":w, "kind":k, "text":t} for l,s,w,k,t in LINES],
      "shots": [{"id":i, "cam":c, "start":a, "end":b} for i,c,a,b in SHOTS],
      "talk": talk}
json.dump(tl, open(f"{D}/timeline.json","w"), indent=1)
open(f"{D}/timeline.js","w").write("const TL = " + json.dumps(tl) + ";\n")
print("ok", {l: round(s+dur[l],2) for l,s,*_ in LINES})
