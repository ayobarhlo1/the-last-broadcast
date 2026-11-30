"""Episode 01 cold open — EDIT v4 (reference-paced).
Voice back-to-back, a cut every ~1.7 s, upbeat bed always audible, data-driven
shots / performances for anim/player4.html.
python3 anim/ep01_edit.py <out_dir> <voice_dir>
"""
import sys, json, os, numpy as np, soundfile as sf
from scipy.signal import lfilter, butter, sosfilt, fftconvolve

OUT, VOICE = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
SR = 48000; FPS = 30
rng = np.random.default_rng(11)

def load(lid):
    a, sr = sf.read(f"{VOICE}/{lid}.wav")
    if a.ndim > 1: a = a.mean(1)
    return np.interp(np.linspace(0, len(a)-1, int(len(a)*SR/sr)), np.arange(len(a)), a)

TEXT = {"N01":"You've liked Mia for four months.","N02":"Today… you finally sit next to her.","M01":"Hey, Noah.",
        "T01":"Oh my God. He actually sat next to me. Don't act weird. Don't act weird.","N03":"Nobody else heard that.",
        "M02":"…You okay?","T02":"Why is he staring at me like that?","N04":"Because right now… you can hear every single thing she's thinking."}
KIND = {"N01":"vo","N02":"vo","M01":"say","T01":"thought","N03":"vo","M02":"say","T02":"thought","N04":"vo"}
GAP_BEFORE = {"N01":0.35,"N02":0.25,"M01":0.35,"T01":0.3,"N03":0.25,"M02":0.35,"T02":0.25,"N04":0.3}
clips = {k: load(k) for k in TEXT}
L = {}; t = 0.0
for k in TEXT:
    t += GAP_BEFORE[k]; d = len(clips[k])/SR; L[k] = (round(t,3), round(t+d,3)); t += d
TITLE = round(t + 0.35, 3); TOTAL = round(TITLE + 3.8, 3)
s = lambda k: L[k][0]; e = lambda k: L[k][1]

# ---------------- shots (u = 0..1 across the shot) ----------------
SHOTS = []
def shot(i, a, b, scene, pos, look, fov, blur, hh=1.0):
    SHOTS.append({"id":i, "start":round(a,3), "end":round(b,3), "scene":scene, "pos":pos, "look":look, "fov":fov, "blur":blur, "hh":hh})
c1 = 1.45; c2 = s("N02"); c3 = s("N02")+1.25; c4 = s("M01")-0.15; c5 = s("T01")+0.05; c6 = s("T01")+2.0
c7 = s("T01")+3.4; c8 = e("T01")+0.1; c9 = s("M02")-0.15; c10 = s("T02"); c11 = e("T02")+0.2; c12 = s("N04")+2.0
shot("ext",      0,   c1, "school",    [[0,[0,1.25,12.6]],[1,[0,1.3,11.3]]], [[0,[0,2.6,-1]]], 32, 1.0)
shot("cafWide",  c1,  c2, "cafeteria", [[0,[2.7,1.65,8.9]],[1,[2.15,1.58,8.0]]], [[0,[0.1,1.0,2.6]],[1,[0.2,1.0,2.6]]], 34, 1.2)
shot("noahTray", c2,  c3, "cafeteria", [[0,[2.7,0.95,5.9]],[1,[2.5,1.0,5.4]]], [[0,[1.3,1.42,2.98]]], 36, 3.0, 1.3)
shot("twoSit",   c3,  c4, "cafeteria", [[0,[0,1.06,5.95]],[1,[0,1.05,5.5]]], [[0,[0,0.8,2.62]]], 36, 2.2)
shot("miaMCU",   c4,  c5, "cafeteria", [[0,[-0.24,1.27,4.6]],[1,[-0.3,1.27,4.3]]], [[0,[-0.62,1.24,2.62]]], 32, 5.0)
shot("noahMCU",  c5,  c6, "cafeteria", [[0,[0.3,1.25,4.5]],[1,[0.34,1.25,4.2]]], [[0,[0.62,1.22,2.62]]], 32, 5.0)
shot("miaECU",   c6,  c7, "cafeteria", [[0,[-0.35,1.3,3.78]],[1,[-0.38,1.3,3.58]]], [[0,[-0.6,1.33,2.62]]], 30, 6.0, 1.2)
shot("noahShock",c7,  c8, "cafeteria", [[0,[0.4,1.3,3.7]],[1,[0.41,1.3,3.66]]], [[0,[0.6,1.32,2.62]]], 30, 6.0, 1.7)
shot("room",     c8,  c9, "cafeteria", [[0,[1.6,1.45,1.6]]], [[0,[-2.6,1.0,-6]],[1,[0.6,1.0,-6]]], 42, 1.4)
shot("two",      c9,  c10,"cafeteria", [[0,[0,1.05,5.55]],[1,[0,1.05,5.35]]], [[0,[0,0.8,2.62]]], 36, 2.2)
shot("miaMCU2",  c10, c11,"cafeteria", [[0,[-0.26,1.27,4.45]],[1,[-0.32,1.27,4.2]]], [[0,[-0.62,1.24,2.62]]], 32, 5.0)
shot("noahPush", c11, c12,"cafeteria", [[0,[0.1,1.1,5.5]],[1,[0.24,1.18,4.6]]], [[0,[0.35,0.95,2.62]],[1,[0.6,1.15,2.62]]], 32, 3.5)
shot("noahCU2",  c12, TITLE,"cafeteria",[[0,[0.3,1.25,4.4]],[1,[0.34,1.27,4.05]]], [[0,[0.62,1.24,2.62]]], 32, 5.0)
SHOTS.append({"id":"TITLE", "start":TITLE, "end":TOTAL, "scene":None})

# ---------------- performances (absolute times) ----------------
sit_t = c3 + 0.12
CH = [
 {"id":"mia", "from":c1, "to":TITLE, "at":"mia", "view":"q", "sit":True, "pose":"lap", "seed":1,
  "expr":[[0,"neutral"],[s("M01")-0.4,"happy"],[c6+0.2,"flustered"],[c9,"awkward"],[c10,"flustered"]],
  "look":[[0,[0.2,0.75]],[s("M01")-0.55,[0.2,0.75]],[s("M01")-0.35,[0.9,-0.1]],
          [c6+0.25,[-0.75,0.2]],[c6+0.55,[0.9,-0.1]],[c6+0.85,[-0.6,-0.3]],[c6+1.15,[0.9,0]],
          [c10,[-0.8,0.35]],[c10+0.8,[-0.8,0.35]],[c10+0.95,[0.9,0]],[c10+1.4,[0.9,0]],[c10+1.55,[-0.7,0.4]]],
  "rot":[[0,-3],[s("M01")-0.4,-3],[s("M01")-0.1,7],[c5,4],[c6+0.2,-5],[c9,2],[s("M02"),10],[c10,-5],[c10+1.0,3],[c10+1.6,-6]],
  "talk":["M01","M02"], "blinks":[s("M01")-0.4, c6+0.2, c10], "jitter":[[c6, c7, 0.9]]},
 {"id":"noah", "from":0, "to":sit_t, "at":"noahStand", "view":"qL", "pose":"hold", "seed":2, "tray":True,
  "expr":[[0,"awkward"]], "look":[[0,[0.9,0.15]],[c2+0.4,[0.3,0.6]],[c2+0.8,[0.9,0.1]]],
  "rot":[[0,2],[c2+0.4,-4],[c2+0.8,3]], "gulp":[c2+0.5]},
 {"id":"noah", "from":sit_t, "to":TITLE, "at":"noah", "view":"qL", "sit":True, "pose":"lap", "seed":2,
  "land":sit_t,
  "expr":[[0,"awkward"],[c5+0.45,"shocked"],[s("N04")+2.6,"lovestruck"]],
  "look":[[0,[0.9,0]],[c7+0.3,[0.9,0]],[c7+0.42,[-1,0.1]],[c7+0.85,[-1,0.1]],[c7+0.97,[0.3,-0.7]],[c7+1.35,[0.3,-0.7]],[c7+1.47,[0.9,0]],
          [c11+0.9,[0.9,0]],[c11+1.4,[0.6,-0.2]],[s("N04")+2.6,[0.9,0]]],
  "rot":[[0,-2],[c5+0.45,0],[c7+0.3,0],[c7+0.45,-8],[c7+0.85,-8],[c7+1.0,6],[c7+1.35,6],[c7+1.5,0],[s("N04")+2.6,0],[s("N04")+2.9,5]],
  "stare":[[c5+0.45, s("N04")+2.5]], "blinks":[c5+0.45, s("N04")+2.6]},
]

# ---------------- captions: 1–2 word chunks timed by characters ----------------
CAPS = []
for k,(a,b) in L.items():
    words = TEXT[k].split(); chunks = []; cur = []
    for w in words:
        cur.append(w)
        if len(cur) >= 2 or w[-1] in ".?!,…": chunks.append(" ".join(cur)); cur = []
    if cur: chunks.append(" ".join(cur))
    tot = sum(len(c) for c in chunks); acc = a
    for c in chunks:
        d = (b-a)*len(c)/tot; CAPS.append({"t0":round(acc,3), "t1":round(acc+d,3), "text":c, "kind":KIND[k]}); acc += d

# ---------------- audio ----------------
N = int(SR*TOTAL); vo = np.zeros(N); mus = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N)
def place(buf, sig, t0, g=1.0):
    i = max(0, int(t0*SR)); j = min(N, i+len(sig))
    if j > i: buf[i:j] += sig[:j-i]*g
def lp(x, hz): return sosfilt(butter(2, hz, 'low', fs=SR, output='sos'), x)
def hp(x, hz): return sosfilt(butter(2, hz, 'high', fs=SR, output='sos'), x)
def reverb(x, secs=1.0, mix=0.35):
    tt = np.arange(int(SR*secs))/SR; ir = rng.standard_normal(len(tt))*np.exp(-tt*6); ir[0] = 0; ir /= np.abs(ir).sum()/6
    w = fftconvolve(x, ir)[:len(x)+len(tt)]; out = np.zeros(len(w)); out[:len(x)] += x*(1-mix); return out + w*mix
talk = {}
for k,(a,b) in L.items():
    x = clips[k]
    if KIND[k] == "thought": x = hp(reverb(x, 1.0, 0.32), 160)
    act = np.abs(x) > 0.01*np.abs(x).max(); r = np.sqrt(np.mean(x[act]**2))
    x = x * ((0.12 if KIND[k]=="thought" else 0.13)/r)
    place(vo, x, a)
    if KIND[k] == "say":
        hop = SR//FPS; env = np.array([np.sqrt(np.mean(clips[k][i:i+hop]**2)+1e-9) for i in range(0, len(clips[k]), hop)])
        talk[k] = {"start":a, "env":[round(float(v),3) for v in np.clip(env/(env.max()*0.7),0,1)]}

# --- upbeat lo-fi pop bed, 100 bpm ---
BPM = 100; beat = 60/BPM
def m2f(m): return 440*2**((m-69)/12)
def tone(f, L, a, dec, harm=(1,.35,.12)):
    tt = np.arange(int(SR*L))/SR; s_ = sum(h*np.sin(2*np.pi*f*(i+1)*tt) for i,h in enumerate(harm))
    return s_*np.exp(-tt*dec)*a*np.minimum(1, tt/0.005)
def kick(): tt = np.arange(int(SR*0.25))/SR; return np.sin(2*np.pi*(50+90*np.exp(-tt*35))*tt)*np.exp(-tt*14)
def snare(): n = int(SR*0.18); tt = np.arange(n)/SR; return hp(rng.standard_normal(n),1500)*np.exp(-tt*22)*0.6 + np.sin(2*np.pi*190*tt)*np.exp(-tt*30)*0.4
def hat(o=False): n = int(SR*(0.12 if o else 0.04)); tt = np.arange(n)/SR; return hp(rng.standard_normal(n),7000)*np.exp(-tt*(25 if o else 90))*0.35
prog = [[65,69,72,76],[64,67,71,74],[62,65,69,72],[60,64,67,71]]   # Fmaj7 Em7 Dm7 Cmaj7
bass = [41,40,38,36]
drums = np.zeros(N); keys = np.zeros(N); bas = np.zeros(N); bell = np.zeros(N)
bar = 0; t0 = 0.0
while t0 < TOTAL:
    ch = prog[bar%4]
    for k_,m in enumerate(ch): place(keys, tone(m2f(m), beat*2.2, 0.06, 2.4), t0 + k_*0.012)
    for k_,m in enumerate(ch): place(keys, tone(m2f(m), beat*2.0, 0.045, 2.8), t0 + beat*2.5 + k_*0.012)
    place(bas, tone(m2f(bass[bar%4]), beat*1.6, 0.32, 1.6, (1,.25)), t0); place(bas, tone(m2f(bass[bar%4]+12), beat*0.8, 0.18, 3, (1,.2)), t0+beat*2.5)
    for b_ in range(4):
        tb = t0 + b_*beat
        if b_ in (0,2): place(drums, kick(), tb, 0.9)
        if b_ == 2 and bar%2: place(drums, kick(), tb+beat*0.75, 0.6)
        if b_ in (1,3): place(drums, snare(), tb, 0.55)
        place(drums, hat(), tb, 0.5); place(drums, hat(b_==3), tb+beat/2, 0.4)
    mel = [ch[2]+12, ch[3]+12, ch[1]+12, ch[2]+12]
    for b_, m in enumerate(mel): place(bell, tone(m2f(m), beat, 0.05, 5, (1,.5,.25,.1)), t0 + b_*beat + beat*0.5)
    t0 += beat*4; bar += 1
# arrangement: full groove -> DROP on the shock cut -> back in on the room -> drums out (emotional) under N04 -> title hit
def gate(x, a, b, ramp=0.03):
    i, j = int(a*SR), int(b*SR); r = int(ramp*SR); g = np.ones(N); g[i:j] = 0
    g[max(0,i-r):i] = np.linspace(1,0,i-max(0,i-r)); g[j:j+r] = np.linspace(0,1,len(g[j:j+r])); return x*g
drop_a, drop_b = c7, c8
drums = gate(drums, drop_a, drop_b); bas = gate(bas, drop_a, drop_b); keys = gate(keys, drop_a, drop_b, 0.06); bell = gate(bell, drop_a, drop_b)
emo = s("N04") - 0.1
drums = gate(drums, emo, TITLE); bell = gate(bell, emo, TITLE)
keys[int(emo*SR):int(TITLE*SR)] = lp(keys[int(emo*SR):int(TITLE*SR)], 1400)
mus = drums*0.9 + keys + bas + bell
mus[int(TITLE*SR):] *= 0     # title: just the hit + pad
# --- sfx ---
def shimmer(t_, amp=0.16):
    for k_, m in enumerate([84,88,91,96,100]):
        tt = np.arange(int(SR*1.2))/SR; place(sfx, np.sin(2*np.pi*m2f(m)*tt)*np.exp(-tt*3.2)*amp*(0.7**k_), t_ + k_*0.045)
def whoosh(t_, amp=0.35, L_=0.4):
    n = int(SR*L_); w = lp(rng.standard_normal(n), 2500)*np.hanning(n)*amp; place(sfx, w, t_ - L_*0.6)
def scratch(t_):
    n = int(SR*0.35); tt = np.arange(n)/SR; f = 900 - 700*tt/0.35
    place(sfx, hp(rng.standard_normal(n),600)*0.25*np.exp(-tt*4) + np.sin(2*np.pi*np.cumsum(f)/SR)*0.25*np.exp(-tt*5), t_)
shimmer(s("T01")-0.2); shimmer(s("T02")-0.2, 0.13)
whoosh(c3); whoosh(c8, 0.3); whoosh(c1, 0.25)
scratch(c7)
tt = np.arange(int(SR*2.2))/SR; place(sfx, np.sin(2*np.pi*(45+40*np.exp(-tt*3))*tt)*np.exp(-tt*1.4)*0.6, TITLE); shimmer(TITLE+0.05, 0.2)
pad_t = np.arange(int(SR*(TOTAL-TITLE)))/SR; pad = sum(np.sin(2*np.pi*m2f(m)*pad_t) for m in (53,60,64,69))*np.minimum(1,pad_t/0.8)*0.05
place(sfx, lp(pad, 1800), TITLE)
# room tone
nz = rng.standard_normal(N); amb = (lp(nz, 900) - lp(nz, 220)); amb *= 0.6 + 0.4*np.sin(2*np.pi*np.arange(N)/SR*0.7)
amb[int(drop_a*SR):int(drop_b*SR)] *= 0.15; amb[int(TITLE*SR):] = 0
# --- mix: voice on top, bed ALWAYS audible (~ -22 dB), light duck (-4 dB) under speech ---
def rms(x): x = x[np.abs(x) > 1e-6]; return float(np.sqrt(np.mean(x**2))) if len(x) else 1.0
vo_r = rms(vo[np.abs(vo) > 0.02])
act = (np.abs(vo) > 0.02).astype(float); act = np.convolve(act, np.ones(int(SR*0.12))/int(SR*0.12), 'same')
env = lfilter([0.0006], [1, -0.9994], (act > 0.05).astype(float)); env = np.clip(env/ max(env.max(),1e-9) * 1.0, 0, 1)
duck = 1 - env*(1 - 10**(-4/20))
mus_m = mus * (vo_r*10**(-22/20)/rms(mus)) * duck
amb_m = amb * (vo_r*10**(-32/20)/rms(amb))
sfx_m = sfx / max(np.abs(sfx).max(),1e-9) * np.abs(vo).max()*0.42
mix = vo + mus_m + amb_m + sfx_m
mix /= np.abs(mix).max()/0.92
f = int(SR*0.6); mix[-f:] *= np.linspace(1,0,f)
sf.write(f"{OUT}/audio.wav", np.stack([mix,mix],1), SR)

TL = {"total":TOTAL, "fps":FPS, "title":TITLE, "lines":[{"id":k,"start":a,"end":b,"kind":KIND[k],"text":TEXT[k]} for k,(a,b) in L.items()],
      "shots":SHOTS, "chars":CH, "caps":CAPS, "talk":talk,
      "lower":{"t0":0.3, "t1":2.5, "loc":"WESTBROOK HIGH", "time":"TUE · 12:10 PM"}}
json.dump(TL, open(f"{OUT}/timeline.json","w"), indent=1)
open(f"{OUT}/timeline.js","w").write("const TL = " + json.dumps(TL) + ";\n")
cuts = [x["start"] for x in SHOTS[1:]]
print("total", TOTAL, "| shots", len(SHOTS)-1, "| avg shot", round(TITLE/(len(SHOTS)-1),2), "s | speech",
      round(sum(b-a for a,b in L.values())/TITLE*100), "% of picture time")
