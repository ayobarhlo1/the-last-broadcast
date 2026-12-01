"""Cinematic test cut from Muse AI clips: VO + Epidemic music/SFX + captions + grade.
python3 anim/muse_edit.py <episode_dir> <sfx_dir> <out.mp4>
"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont, ImageFilter

EP, SFX, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
CLIPS = f"{EP}/muse_clips"; VO = f"{EP}/preview/voice_fast"
W, H, FPS, SR = 1920, 1080, 30, 48000
FONT_B = "/home/user/the-last-broadcast/engine/fonts/Nunito-900.ttf"
FONT_M = "/home/user/the-last-broadcast/engine/fonts/Nunito-800.ttf"

# ---------------- voice placement ----------------
VO_AT = {"N01":0.35, "N02":2.65, "M01":5.40, "T01":6.55, "N03":12.40, "M02":13.95, "T02":15.25, "N04":17.55}
KIND = {"N01":"vo","N02":"vo","M01":"say","T01":"thought","N03":"vo","M02":"say","T02":"thought","N04":"vo"}
TEXT = {"N01":"You've liked Mia for four months.","N02":"Today… you finally sit next to her.","M01":"Hey, Noah.",
        "T01":"Oh my God. He actually sat next to me. Don't act weird. Don't act weird.","N03":"Nobody else heard that.",
        "M02":"…You okay?","T02":"Why is he staring at me like that?","N04":"Because right now… you can hear every single thing she's thinking."}

# ---------------- edit decision list ----------------
# (clip, in, out, start_on_timeline, zoom_from, zoom_to, focus(x,y in 0..1), transition_in, rings_at(x,y)|None)
EDL = [
 ("shot01", 0.40, 2.30, 0.00, 1.00, 1.06, (0.55,0.45), "fade",     None),
 ("shot02", 6.30, 8.30, 1.90, 1.02, 1.10, (0.62,0.55), "whip",     None),
 ("shot04", 0.15, 2.35, 3.55, 1.00, 1.05, (0.50,0.45), "dissolve", None),
 ("shot05", 2.85, 4.40, 5.30, 1.02, 1.07, (0.42,0.42), "dissolve", None),
 ("shot06", 0.60, 3.50, 6.85, 1.00, 1.08, (0.50,0.42), "glow",     None),
 ("shot05", 0.50, 2.20, 9.75, 1.04, 1.12, (0.40,0.40), "dissolve", (0.40,0.33)),
 ("shot06", 4.00, 5.40, 11.45, 1.10, 1.10, (0.50,0.42), "cut",     None),
 ("shot02", 0.60, 2.10, 12.85, 1.00, 1.05, (0.50,0.50), "whip",    None),
 ("shot04", 2.30, 4.00, 13.85, 1.22, 1.26, (0.35,0.20), "dissolve", None),
 ("shot05", 7.60, 9.60, 15.75, 1.03, 1.09, (0.42,0.40), "glow",    (0.42,0.32)),
 ("shot06", 5.50, 9.90, 17.75, 1.00, 1.16, (0.50,0.42), "dissolve", None),
]
TITLE_AT = 22.15; TOTAL = 25.6
XF = 0.22   # dissolve / whip length (s)

# ---------------- audio ----------------
def load(path):
    raw = subprocess.run(["ffmpeg","-v","error","-i",path,"-ac","2","-ar",str(SR),"-f","f32le","-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1,2).copy()
N = int(TOTAL*SR)
voice = np.zeros((N,2)); music = np.zeros((N,2)); amb = np.zeros((N,2)); sfx = np.zeros((N,2))
def place(buf, sig, t, g=1.0):
    i = max(0, int(t*SR)); j = min(N, i+len(sig))
    if j > i: buf[i:j] += sig[:j-i]*g
def rms(x): x = x[np.abs(x).max(1) > 1e-4] if x.ndim == 2 else x; return float(np.sqrt(np.mean(x**2))) if len(x) else 1.0

from scipy.signal import fftconvolve, butter, sosfilt
rng = np.random.default_rng(3)
def reverb(x, secs=1.1, mix=0.3):
    tt = np.arange(int(SR*secs))/SR; ir = rng.standard_normal(len(tt))*np.exp(-tt*5); ir[0] = 0; ir /= np.abs(ir).sum()/5
    out = np.zeros((len(x)+len(tt)-1, 2))
    for c in range(2): out[:, c] = fftconvolve(x[:, c], ir)[:len(out)]
    dry = np.zeros_like(out); dry[:len(x)] = x
    return dry*(1-mix) + out*mix
def hp(x, hz): return sosfilt(butter(2, hz, 'high', fs=SR, output='sos'), x, axis=0)

talkspans = []
for k, t in VO_AT.items():
    v = load(f"{VO}/{k}.wav")
    if KIND[k] == "thought": v = hp(reverb(v, 1.0, 0.3), 150)
    v *= 0.14/rms(v)
    place(voice, v, t); talkspans.append((t, t+len(v)/SR))

# music: jazzy beat (loop) -> stop on the shock -> back -> dreamy piano for the ending
jazz = load(f"{SFX}/music_jazz.mp3"); dreamy = load(f"{SFX}/music_dreamy.mp3")
def loop_to(sig, dur):
    reps = int(np.ceil(dur*SR/len(sig))) + 1
    return np.concatenate([sig]*reps)[:int(dur*SR)]
seg1 = loop_to(jazz, 11.45 + 0.3)
f = int(0.25*SR); seg1[-f:] *= np.linspace(1,0,f)[:,None]
place(music, seg1, 0.0)
seg2 = loop_to(jazz[int(3.5*SR):], 17.75 - 12.85 + 0.6); fi = int(0.15*SR); seg2[:fi] *= np.linspace(0,1,fi)[:,None]
fo = int(0.8*SR); seg2[-fo:] *= np.linspace(1,0,fo)[:,None]
place(music, seg2, 12.85)
seg3 = loop_to(dreamy, TOTAL - 17.45); fi = int(0.9*SR); seg3[:fi] *= np.linspace(0,1,fi)[:,None]
place(music, seg3, 17.45, 1.15)

cafe = load(f"{SFX}/amb_cafeteria.mp3")[int(20*SR):]
a = cafe[:int(TOTAL*SR)].copy()
g = np.ones(N)
def ramp(t0, t1, v0, v1): i, j = int(t0*SR), int(t1*SR); g[i:j] = np.linspace(v0, v1, j-i)
g[:int(1.9*SR)] = 0.35                    # exterior: distant
ramp(1.75, 2.05, 0.35, 1.0)
ramp(6.4, 6.7, 1.0, 0.18)                 # her thoughts: the room falls away
g[int(6.7*SR):int(12.85*SR)] = 0.18
g[int(11.45*SR):int(12.85*SR)] = 0.0      # shock: total silence
ramp(12.85, 13.05, 0.0, 1.15)             # "Nobody else heard that": room slams back
ramp(15.2, 15.5, 1.0, 0.25); g[int(15.5*SR):int(17.75*SR)] = 0.25
ramp(17.6, 19.0, 0.25, 0.08); g[int(19.0*SR):] = 0.08
g[int(TITLE_AT*SR):] = 0
amb = a * g[:,None]

for name, t, gain in [("sfx_whoosh", 1.65, 0.8), ("sfx_shimmer", 6.35, 0.9), ("sfx_scratch", 11.40, 1.0),
                      ("sfx_whoosh", 12.62, 0.7), ("sfx_twinkle", 15.15, 0.7), ("sfx_boom", TITLE_AT, 1.0), ("sfx_shimmer", TITLE_AT+0.05, 0.6)]:
    place(sfx, load(f"{SFX}/{name}.mp3"), t, gain)

# mix: voice on top; music clearly present (~ -16 dB), ducked ~5 dB under speech
vr = rms(voice)
env = np.zeros(N)
for a0, a1 in talkspans: env[int(max(0,a0-0.08)*SR):int(min(TOTAL,a1+0.15)*SR)] = 1
k = int(0.12*SR); env = np.convolve(env, np.ones(k)/k, 'same')
duck = (1 - env*(1 - 10**(-5/20)))[:,None]
mus = music * (vr*10**(-14/20)/rms(music)) * duck
am  = amb * (vr*10**(-22/20)/rms(amb))
sx  = sfx * (vr*10**(-9/20)/rms(sfx)) * (1 - env*0.5)[:,None]
mix = voice + mus + am + sx
mix = np.tanh(mix / (np.abs(mix).max()*0.85) * 1.4) * 0.89     # gentle glue / limiter
fo = int(0.5*SR); mix[-fo:] *= np.linspace(1,0,fo)[:,None]
sf.write(f"{EP}/muse_test_audio.wav", mix, SR)

# ---------------- captions ----------------
CAPS = []
for k, t0 in VO_AT.items():
    d = sf.info(f"{VO}/{k}.wav").duration
    words = TEXT[k].split(); chunks = []; cur = []
    for w in words:
        cur.append(w)
        if len(cur) >= 2 or w[-1] in ".?!,…": chunks.append(" ".join(cur)); cur = []
    if cur: chunks.append(" ".join(cur))
    tot = sum(len(c) for c in chunks); acc = t0
    for c in chunks:
        dd = d*len(c)/tot; CAPS.append((acc, acc+dd, c, KIND[k])); acc += dd

fB = ImageFont.truetype(FONT_B, 76); fT = ImageFont.truetype(FONT_M, 64)
fTitle = ImageFont.truetype(FONT_B, 112); fTitle2 = ImageFont.truetype(FONT_B, 128)
def draw_caption(img, t):
    c = next((c for c in CAPS if c[0] <= t < c[1] + 0.04), None)
    if not c: return img
    t0, t1, text, kind = c; u = min(1, (t - t0)/0.1); sc = 0.84 + 0.16*(1-(1-u)**3)
    layer = Image.new("RGBA", (W, H), (0,0,0,0)); d = ImageDraw.Draw(layer)
    if kind == "thought":
        tw = d.textlength(text, font=fT); bw, bh = tw + 140, 104; x0, y0 = (W-bw)/2, 900
        glow = Image.new("RGBA", (W, H), (0,0,0,0)); gd = ImageDraw.Draw(glow)
        gd.rounded_rectangle([x0-6, y0-6, x0+bw+6, y0+bh+6], radius=58, fill=(63,224,208,120))
        layer.alpha_composite(glow.filter(ImageFilter.GaussianBlur(14)))
        d.rounded_rectangle([x0, y0, x0+bw, y0+bh], radius=52, fill=(6,35,42,200), outline=(63,224,208,255), width=4)
        cx, cy = x0+54, y0+bh/2
        d.ellipse([cx-7, cy-7, cx+7, cy+7], fill=(63,224,208,255))
        for r in (18, 30): d.arc([cx-r, cy-r, cx+r, cy+r], -50, 50, fill=(63,224,208,255), width=5)
        d.text((x0+96, y0+bh/2), text, font=fT, fill=(207,255,248,255), anchor="lm")
    else:
        d.text((W/2, 950), text, font=fB, fill=(255,255,255,255), anchor="mm", stroke_width=11, stroke_fill=(11,9,24,255))
    if sc < 0.999:
        layer = layer.resize((int(W*sc), int(H*sc)), Image.LANCZOS)
        big = Image.new("RGBA", (W, H), (0,0,0,0)); big.alpha_composite(layer, (int((W-layer.width)/2), int(950*(1-sc))))
        layer = big
    if u < 1: layer.putalpha(layer.getchannel("A").point(lambda v: int(v*u)))
    img.alpha_composite(layer); return img

# vignette + grain
yy, xx = np.mgrid[0:H, 0:W]; rr = np.sqrt(((xx-W/2)/(W/2))**2 + ((yy-H*0.47)/(H/2))**2)
VIG = np.clip(1 - 0.42*np.clip(rr-0.55, 0, 1)**1.6, 0, 1)[..., None].astype(np.float32)

def grade(fr):
    x = fr.astype(np.float32)/255
    x = np.clip((x - 0.5)*1.06 + 0.5, 0, 1)                         # a touch of contrast
    x = x*np.array([1.02, 1.0, 0.97], np.float32)                   # warm
    x = x*VIG
    x += rng.normal(0, 0.012, (H//2, W//2, 1)).astype(np.float32).repeat(2,0).repeat(2,1)   # grain
    return (np.clip(x, 0, 1)*255).astype(np.uint8)

def clip_frames(clip, a, b):
    """decode [a-handle, b+handle] at 30 fps, 1920x1080"""
    a2 = max(0, a - XF); b2 = b + XF
    vf = f"fps={FPS},scale={W}:{H}:flags=lanczos,unsharp=5:5:0.5"
    raw = subprocess.run(["ffmpeg","-v","error","-ss",str(a2),"-t",str(b2-a2),"-i",f"{CLIPS}/{clip}.mp4","-vf",vf,"-f","rawvideo","-pix_fmt","rgb24","-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3), (a - a2)

segs = []
for i, (clip, a, b, st, z0, z1, foc, tr, rings) in enumerate(EDL):
    end = EDL[i+1][3] if i+1 < len(EDL) else TITLE_AT
    segs.append({"clip":clip, "a":a, "b":b, "st":st, "end":end, "tr":tr, "rings":rings, "z0":z0, "z1":z1, "foc":foc, "fr":None})
def ensure(i):
    for j, s_ in enumerate(segs):
        if j not in (i, i-1) and s_["fr"] is not None: s_["fr"] = None
    if segs[i]["fr"] is None: segs[i]["fr"], segs[i]["off"] = clip_frames(segs[i]["clip"], segs[i]["a"], segs[i]["b"])
def seg_frame(s, t):
    k = int(round((t - s["st"] + s["off"]) * FPS)); k = max(0, min(len(s["fr"])-1, k)); fr = s["fr"][k]
    u = min(1, max(0, (t - s["st"]) / max(1e-6, s["end"] - s["st"]))); u = u*u*(3-2*u)
    z = s["z0"] + (s["z1"] - s["z0"])*u
    if z <= 1.001: return fr
    cw, ch = W/z, H/z; fx, fy = s["foc"]; x0 = (W-cw)*fx; y0 = (H-ch)*fy
    return np.array(Image.fromarray(fr).resize((W, H), Image.BICUBIC, box=(x0, y0, x0+cw, y0+ch)))

enc = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
                        "-i",f"{EP}/muse_test_audio.wav","-c:v","libx264","-preset","slow","-crf","17","-pix_fmt","yuv420p",
                        "-c:a","aac","-b:a","256k","-shortest","-movflags","+faststart",OUT], stdin=subprocess.PIPE)
nF = int(TOTAL*FPS)
thought_spans = [(VO_AT[k], VO_AT[k] + sf.info(f"{VO}/{k}.wav").duration) for k in ("T01","T02")]
for n in range(nF):
    t = n/FPS
    if t >= TITLE_AT:
        lt = t - TITLE_AT
        img = Image.new("RGBA", (W, H), (7,6,15,255)); d = ImageDraw.Draw(img)
        for i in range(6):
            r = (lt*240 + i*170) % 1000; a_ = int(70*(1 - r/1000))
            d.ellipse([W/2-r, H/2-r, W/2+r, H/2+r], outline=(63,224,208,a_), width=3)
        for i, (txt, col, at, fnt) in enumerate([("What If You Could Hear",(255,244,220),0.05,fTitle),("Everything Your Crush",(255,244,220),0.3,fTitle),("Thinks About You?",(255,201,60),0.55,fTitle2)]):
            u = max(0, min(1, (lt-at)/0.25))
            if u <= 0: continue
            lay = Image.new("RGBA", (W, H), (0,0,0,0)); ld = ImageDraw.Draw(lay)
            ld.text((W/2, 400 + i*140), txt, font=fnt, fill=col+(int(255*u),), anchor="mm", stroke_width=10, stroke_fill=(28,23,48,int(255*u)))
            img.alpha_composite(lay)
        fr = np.array(img.convert("RGB"))
        fade = max(0, min(1, (t - (TOTAL-0.5))/0.5)); fr = (fr*(1-fade)).astype(np.uint8)
        enc.stdin.write(fr.tobytes()); continue
    i = max(j for j, s in enumerate(segs) if s["st"] <= t)
    ensure(i); s = segs[i]; base = seg_frame(s, t).astype(np.float32)
    # transitions into this segment
    lt = t - s["st"]
    if i > 0 and lt < XF and s["tr"] in ("dissolve","whip","glow"):
        ensure(i); prev = seg_frame(segs[i-1], min(t, segs[i-1]["end"] + XF*0.9)).astype(np.float32); u = lt/XF; u = u*u*(3-2*u)
        if s["tr"] == "whip":
            sh = int((1-u)*W*0.18); prevs = np.roll(prev, int(u*W*0.25), axis=1); bases = np.roll(base, sh, axis=1)
            blurred = (prevs*(1-u) + bases*u)
            k = 9; acc = np.zeros_like(blurred)
            for o in range(-k, k+1, 3): acc += np.roll(blurred, o*6, axis=1)
            base = acc/len(range(-k, k+1, 3))
        else:
            base = prev*(1-u) + base*u
            if s["tr"] == "glow": base = base + np.array([40,190,180], np.float32)*(0.35*np.sin(u*np.pi))
    if s["tr"] == "fade" and t < 0.35: base *= t/0.35
    fr = grade(np.clip(base, 0, 255).astype(np.uint8))
    img = Image.fromarray(fr).convert("RGBA")
    # thought FX: teal tint + rings around Mia
    th = next(((a0,a1) for a0,a1 in thought_spans if a0-0.2 <= t <= a1+0.3), None)
    if th:
        a0, a1 = th; inten = min(1, (t-a0+0.2)/0.3) * min(1, (a1+0.3-t)/0.3)
        tint = Image.new("RGBA", (W, H), (14,111,115,int(38*inten))); img.alpha_composite(tint)
        if s["rings"]:
            rx, ry = s["rings"]; lay = Image.new("RGBA", (W, H), (0,0,0,0)); d = ImageDraw.Draw(lay)
            for q in range(4):
                ph = ((t - a0)*1.0 + q/4) % 1; r = 220 + ph*760
                d.ellipse([rx*W-r, ry*H-r*0.88, rx*W+r, ry*H+r*0.88], outline=(63,224,208,int(130*(1-ph)*inten)), width=int(7*(1-ph))+2)
            img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(1.2)))
    img = draw_caption(img, t)
    enc.stdin.write(np.array(img.convert("RGB")).tobytes())
enc.stdin.close(); enc.wait()
print("done", OUT, TOTAL, "s")
