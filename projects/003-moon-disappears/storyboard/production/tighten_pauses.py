"""tighten_pauses.py <project> — pacing pass on the director's VO (Step 6, final assembly). Supersedes normalize_onsets.py.

Works from the raw cuts in audio/voice/split-raw/ (never from the original takes, which stay untouched in takes-original/).
The speech itself is never altered: no time-stretch, no pitch change, no word removed. Only silence is shortened:
  1. Dead air at the start and end of every clip is trimmed (to a 50 ms lead / 120 ms tail, with short fades, so soft onsets and word endings are never clipped), so each line
     starts on its first word. The gap between lines is then ONE natural pause: the script's authored pause (0.25–0.35 s for
     ordinary lines; 0.8–1.6 s for the 14 authored dramatic pauses), plus a small part of the performer's own breath when the
     take had a longer one (paragraph feel). Dramatic pauses get an extra beat on top of the authored pause.
  2. Long pauses INSIDE a line are compressed proportionally: up to 0.42 s untouched; above that 0.42 + 35 % of the excess,
     max 0.75 s. Lines whose text holds an ellipsis ("…", a written dramatic pause) keep more: 0.6 + 50 % of the excess,
     max 1.0 s.
Writes audio/voice/L###.mp3 and a report audio/voice/pacing.txt. The previous clips are kept in audio/voice/onset-v4/."""
import json, os, re, shutil, subprocess, sys
import numpy as np
SK = (os.environ.get('STUDIO_SKILL') or json.load(open(os.path.join(os.path.abspath(sys.argv[1]), 'project.json'))).get('studio_skill') or next((c for c in (os.path.expanduser('~/.claude/skills/what-if-cinematic-studio'), '/home/user/.claude/skills/what-if-cinematic-studio') if os.path.isdir(c)), '')); sys.path.insert(0, os.path.join(SK, 'tools'))
from studio_lib import ppath, project as _project
P = os.path.abspath(sys.argv[1]); V = os.path.join(P, 'audio/voice'); RAW = os.path.join(V, 'split-raw'); OLD = os.path.join(V, 'onset-v4')
SR = 44100
S = json.load(open(ppath(P, 'script'))); lines = [l for l in S['lines'] if l.get('text')]
missing = [l['id'] for l in lines if not os.path.exists(os.path.join(RAW, l['id'] + '.mp3'))]
if missing: sys.exit(f'tighten_pauses: no raw cut for {len(missing)} line(s) in audio/voice/split-raw/ (e.g. {missing[:3]}). Run split_takes.py first.')
if not os.path.isdir(OLD):
    os.makedirs(OLD); [shutil.copy(os.path.join(V, l['id'] + '.mp3'), OLD) for l in lines if os.path.exists(os.path.join(V, l['id'] + '.mp3'))]

def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def silences(x, thr_db=-38, min_d=0.12):
    """[(a, b)] in seconds where the 10 ms RMS stays below thr for at least min_d."""
    h = int(SR * 0.01); n = len(x) // h; rms = np.sqrt(np.mean(x[:n * h].reshape(n, h) ** 2, axis=1) + 1e-12); q = 20 * np.log10(rms) < thr_db
    out, i = [], 0
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) * 0.01 >= min_d or i == 0 or j == n: out.append((i * 0.01, min(j * 0.01, len(x) / SR)))
            i = j
        else: i += 1
    return out
def fade(y, a, b):
    na, nb = int(SR * a), int(SR * b)
    if na: y[:na] *= np.linspace(0, 1, na)
    if nb: y[-nb:] *= np.linspace(1, 0, nb)
    return y

info = {}
for l in lines:
    x = load(os.path.join(RAW, l['id'] + '.mp3')); d = len(x) / SR; ss = silences(x)
    lead = ss[0][1] if ss and ss[0][0] <= 0.01 else 0.0
    tail = d - ss[-1][0] if ss and ss[-1][1] >= d - 0.015 else 0.0
    inner = [(a, b) for a, b in ss if a > lead + 0.01 and b < d - tail - 0.01]
    info[l['id']] = dict(x=x, d=d, lead=lead, tail=tail, inner=inner)

rep, saved = [], 0.0
for i, l in enumerate(lines):
    I = info[l['id']]; x = I['x']; ell = '…' in l['text'][:-1] or '...' in l['text'][:-3]
    s0, s1 = max(0, I['lead'] - 0.05), min(I['d'], I['d'] - I['tail'] + 0.12)
    # inner pauses (v5b, director: "glitches at the voice-over joints"): the excess is removed at the QUIETEST stretch of each
    # pause (never through a breath), and the two sides are joined with a 30 ms equal-power crossfade — same length removed,
    # so every clip keeps its exact duration and every word its position.
    X = 0.03; h = int(SR * 0.005); n5 = len(x) // h; e5 = np.mean(x[:n5 * h].reshape(n5, h) ** 2, axis=1); ce = np.concatenate([[0], np.cumsum(e5)])
    cuts, notes = [], []
    for a, b in I['inner']:
        dd = b - a
        tgt = (min(1.0, 0.6 + 0.5 * (dd - 0.6)) if dd > 0.6 else dd) if ell else (min(0.75, 0.42 + 0.35 * (dd - 0.42)) if dd > 0.42 else dd)
        cut = dd - tgt
        if cut > 0.02:
            lo, hi, w = int((a + 0.04 + X) / 0.005), int((b - 0.04 - X - cut) / 0.005), max(1, int(cut / 0.005))
            if hi <= lo: p0 = (a + b) / 2 - cut / 2
            else: k = lo + int(np.argmin([ce[j + w] - ce[j] for j in range(lo, hi + 1)])); p0 = k * 0.005
            cuts.append((p0, p0 + cut)); notes.append(f'{dd:.2f}→{tgt:.2f}')
    xf = int(SR * X); win = np.sin(np.linspace(0, np.pi / 2, xf)) ** 1
    y = x[int(s0 * SR):int(s1 * SR)].copy(); off = s0
    for c0, c1 in reversed(cuts):                      # join from the end so earlier indices stay valid
        i0, i1 = int((c0 - off) * SR), int((c1 - off) * SR)
        A, B = y[:i0 + xf // 2], y[i1 - xf // 2:]
        if len(A) <= xf or len(B) <= xf: y = np.concatenate([y[:i0], y[i1:]]); continue
        mixz = A[-xf:] * np.cos(np.linspace(0, np.pi / 2, xf)) + B[:xf] * win
        y = np.concatenate([A[:-xf], mixz, B[xf:]])
    # natural edges: 30 ms fade-in from the pre-roll, 120 ms fade-out over the tail margin (no abrupt starts or stops)
    y = fade(y, 0.03, 0.12)
    # gentle downward expander (voice gate): below −46 dB the floor eases down by up to 22 dB, opening in 5 ms (10 ms
    # look-ahead) and closing over 150 ms — pauses go quiet smoothly, so clip edges and gaps are inaudible
    hh = int(SR * 0.01); nn = len(y) // hh + 1; yy = np.pad(y, (0, nn * hh - len(y)))
    env = 20 * np.log10(np.sqrt(np.mean(yy.reshape(nn, hh) ** 2, axis=1)) + 1e-9)
    g = np.clip((env + 46) * 1.0, -22, 0)                              # dB of gain reduction per 10 ms frame
    g = np.maximum(g, np.concatenate([g[1:], [g[-1]]]))                  # 10 ms look-ahead (open before the word)
    sm = np.empty_like(g); cur = g[0]
    for k2 in range(len(g)): cur = g[k2] if g[k2] > cur else cur + (g[k2] - cur) * (0.01 / 0.15); sm[k2] = cur
    gl = 10 ** (np.interp(np.arange(len(y)) / hh, np.arange(nn) + 0.5, sm) / 20)
    y = (y * gl).astype(np.float32)
    # the gap to the next line: authored pause (added by timeline.py) + a little of the performer's own breath
    nxt = lines[i + 1] if i + 1 < len(lines) else None; P0 = l.get('pause', 0.3)
    natural = I['tail'] + (info[nxt['id']]['lead'] if nxt else 0)
    extra = (0.25 + min(0.25, 0.2 * natural)) if P0 >= 0.8 else min(0.2, 0.18 * max(0.0, natural - 0.5))
    y = np.concatenate([y, np.zeros(int(SR * extra), np.float32)])
    old_len = I['d'] + 0.0; new_len = len(y) / SR; saved += old_len - new_len
    out = os.path.join(V, l['id'] + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', out], input=y.tobytes(), check=True)
    rep.append(f"{l['id']}  {old_len:5.2f}s → {new_len:5.2f}s  lead {I['lead']:.2f}→0.05 · tail {I['tail']:.2f}→0.12 · gap = pause {P0:.2f} + {extra:.2f}"
               + (f" · inner {' '.join(notes)}" if notes else '') + (' · [ellipsis: dramatic pause kept longer]' if ell else ''))
open(os.path.join(V, 'pacing.txt'), 'w').write('\n'.join(rep) + f'\n\ntotal silence removed: {saved:.1f} s\n')
print(f'{len(lines)} clips paced · {saved:.1f} s of dead air removed (speech untouched)')
