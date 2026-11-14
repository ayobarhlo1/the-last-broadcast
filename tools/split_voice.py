#!/usr/bin/env python3
"""Split long ElevenLabs takes into one clip per script line (L01.mp3, H1.mp3 …).

usage: python3 tools/split_voice.py episodes/<ep> part1.mp3 part2.mp3 … [--any-order]

Each part must contain whole lines, read in script order, with a pause between
lines. The aligner finds every pause (silencedetect), then uses dynamic
programming to choose the cut points whose segment lengths best match each
line's expected spoken length. Part boundaries are always line boundaries.
With --any-order it also tries every ordering of the parts and keeps the best.
Writes voice/<ID>.mp3 and voice/alignment.txt (review it!).
"""
import functools, itertools, json, math, os, re, subprocess, sys

@functools.lru_cache(None)
def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)

@functools.lru_cache(None)
def silences(p, db=-36, d=0.22):
    out = subprocess.run(['ffmpeg', '-i', p, '-af', f'silencedetect=n={db}dB:d={d}', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    return tuple(zip(st, en))

def expected(text):
    s = re.sub(r'[\^*]', '', text)
    letters = len(re.findall(r'[A-Za-z0-9]', s))
    nums = len(re.findall(r'\d', s)) * 2.5          # digits are spoken as several syllables
    inner = len(re.findall(r'[.!?…:—]\s+\S', s)); commas = len(re.findall(r',', s))
    return 0.25 + (letters + nums) * 0.058 + inner * 0.35 + commas * 0.18

@functools.lru_cache(None)
def speech_bounds(p):
    """first/last non-silent instants of a part"""
    sil = silences(p, -40, 0.05); D = dur(p)
    a = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    b = sil[-1][0] if sil and sil[-1][1] >= D - 0.05 else D
    return a, b, D

def align_part(lines, part, scale):
    """best split of `lines` (all of them) into this part. returns (cost, cuts) """
    a, b, D = speech_bounds(part)
    cands = [(s, e) for s, e in silences(part) if s > a + 0.2 and e < b - 0.2]
    pts = [a] + [(s + e) / 2 for s, e in cands] + [b]
    gap = [1.0] + [e - s for s, e in cands] + [1.0]
    n, m = len(lines), len(pts)
    INF = 1e18; f = [[INF] * m for _ in range(n + 1)]; bk = [[-1] * m for _ in range(n + 1)]
    f[0][0] = 0
    for k in range(1, n + 1):
        ex = expected(lines[k - 1]['text']) * scale
        for j in range(1, m):
            if k == n and j != m - 1: continue
            best, arg = INF, -1
            for i in range(j):
                if f[k - 1][i] >= INF: continue
                seg = pts[j] - pts[i] - (gap[i] / 2 if i else 0) - (gap[j] / 2 if j < m - 1 else 0)
                if seg <= 0.15: continue
                c = f[k - 1][i] + 4.0 * math.log(seg / ex) ** 2 - (0 if j == m - 1 else 1.2 * min(gap[j], 1.2))
                if c < best: best, arg = c, i
            f[k][j], bk[k][j] = best, arg
    if f[n][m - 1] >= INF: return INF, None
    cuts, j = [], m - 1
    for k in range(n, 0, -1): cuts.append(j); j = bk[k][j]
    cuts.reverse()
    idx = [0] + cuts
    return f[n][m - 1], [(pts[idx[k]], pts[idx[k + 1]]) for k in range(n)]

def align(lines, parts, scale):
    """split the line list across parts (contiguous) and inside each part"""
    P, N = len(parts), len(lines)
    memo = {}
    def best(pi, s):
        if pi == P: return (0, []) if s == N else (1e18, None)
        if (pi, s) in memo: return memo[(pi, s)]
        res = (1e18, None)
        lo = s + 1; hi = N - (P - pi - 1)
        for e in range(lo, hi + 1):
            c1, segs = align_part_cached(pi, s, e)
            if segs is None: continue
            c2, rest = best(pi + 1, e)
            if rest is None: continue
            if c1 + c2 < res[0]: res = (c1 + c2, [(pi, s + k, segs[k]) for k in range(e - s)] + rest)
        memo[(pi, s)] = res; return res
    cache = {}
    def align_part_cached(pi, s, e):
        if (pi, s, e) not in cache:
            # quick reject: total expected must be near the part's speech length
            a, b, D = SB[pi]; tot = sum(expected(l['text']) for l in lines[s:e]) * scale
            cache[(pi, s, e)] = (1e18, None) if not (0.6 < (b - a) / tot < 1.6) else align_part(lines[s:e], parts[pi], scale)
        return cache[(pi, s, e)]
    SB = [speech_bounds(p) for p in parts]
    return best(0, 0)

def recognise(part):
    """offline word timings with pocketsphinx (ships its own English model)"""
    from pocketsphinx import Decoder
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', part, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    d = Decoder(samprate=16000); d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
    return [(re.sub(r'\(\d+\)$', '', w.word), w.start_frame / 100, w.end_frame / 100) for w in d.seg() if w.word not in ('<s>', '</s>', '<sil>', '[NOISE]')]

def norm(w): return re.sub(r"[^a-z0-9']", '', w.lower())

def align_words(lines, parts):
    """match recognised words to script words; return per-line (part, t0, t1)"""
    import difflib
    rec = []
    for pi, p in enumerate(parts):
        rec += [(norm(w), pi, a, b) for w, a, b in recognise(p)]
    script = []
    for li, l in enumerate(lines):
        for w in re.sub(r'[*^]', '', l['text']).split():
            if norm(w): script.append((norm(w), li))
    sm = difflib.SequenceMatcher(None, [w for w, _ in script], [w for w, *_ in rec], autojunk=False)
    hits = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): hits.setdefault(script[blk.a + k][1], []).append(rec[blk.b + k])
    return hits, rec

def main_words(ep, lines, parts):
    hits, rec = align_words(lines, parts)
    # first/last recognised word of each line, then extend across the gap to the neighbour
    spans = {}
    for li in range(len(lines)):
        h = hits.get(li)
        if h: spans[li] = (h[0][1], min(x[2] for x in h), max(x[3] for x in h), len(h))
    return spans, rec

def main():
    a = sys.argv[1:]; ep = a[0]; parts = [p for p in a[1:] if not p.startswith('--')]
    S = json.load(open(os.path.join(ep, 'script.json'))); lines = S['lines']
    total_speech = sum(b - a_ for a_, b, _ in (speech_bounds(p) for p in parts))
    # pauses between lines aren't speech; estimate them as ~0.55 s each
    scale = (total_speech - 0.55 * (len(lines) - len(parts))) / sum(expected(l['text']) for l in lines)
    if '--words' in a:
        return main_word_split(ep, lines, parts)
    orders = list(itertools.permutations(parts)) if '--any-order' in a else [tuple(parts)]
    results = []
    for o in orders:
        c, segs = align(lines, list(o), scale)
        results.append((c, o, segs)); print(f'order {[os.path.basename(p) for p in o]}  cost {c:.1f}')
    c, order, segs = min(results, key=lambda r: r[0])
    vdir = os.path.join(ep, 'voice'); os.makedirs(vdir, exist_ok=True)
    rep = [f'scale {scale:.3f}  cost {c:.1f}  order: ' + ' → '.join(os.path.basename(p) for p in order), '']
    for pi, li, (t0, t1) in segs:
        ln = lines[li]; src = order[pi]
        ss, ee = max(0, t0 - 0.06), t1 + 0.12
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{ss:.3f}', '-to', f'{ee:.3f}', '-i', src, '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse',
                        '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(vdir, f"{ln['id']}.mp3")], check=True)
        ex = expected(ln['text']) * scale
        flag = '  <-- check' if abs(math.log((t1 - t0) / ex)) > 0.45 else ''
        rep.append(f"{ln['id']:>4}  part{pi + 1} {t0:7.2f}-{t1:7.2f}  {t1 - t0:5.2f}s (exp {ex:4.1f}){flag}  {re.sub(r'[*^]', '', ln['text'])[:70]}")
    open(os.path.join(vdir, 'alignment.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))

def main_word_split(ep, lines, parts):
    """chunks = speech between pauses; each line gets a contiguous run of chunks.
    DP cost = recognised words landing in the wrong line + length mismatch."""
    import difflib
    chunks = []                                   # (part, t0, t1)
    for pi, p in enumerate(parts):
        a0, b0, D = speech_bounds(p)
        sil = [(s_, e_) for s_, e_ in silences(p, -36, 0.18) if s_ > a0 + 0.05 and e_ < b0 - 0.05]
        edges = [a0] + [x for se in sil for x in se] + [b0]
        for k in range(0, len(edges), 2): chunks.append((pi, edges[k], edges[k + 1]))
    G, N = len(chunks), len(lines)
    rec = []
    for pi, p in enumerate(parts): rec += [(norm(w), pi, (x + y) / 2) for w, x, y in recognise(p)]
    def chunk_of(pi, t):
        best = min(range(G), key=lambda g: 0 if chunks[g][0] == pi and chunks[g][1] - 0.1 <= t <= chunks[g][2] + 0.1 else 1e9 + abs(t - chunks[g][1]) + (0 if chunks[g][0] == pi else 1e6))
        return best
    script = [(norm(w), li) for li, l in enumerate(lines) for w in re.sub(r'[*^]', '', l['text']).split() if norm(w)]
    sm = difflib.SequenceMatcher(None, [w for w, _ in script], [w for w, *_ in rec], autojunk=False)
    cnt = [dict() for _ in range(G)]
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            li = script[blk.a + k][1]; g = chunk_of(rec[blk.b + k][1], rec[blk.b + k][2])
            cnt[g][li] = cnt[g].get(li, 0) + 1
    tot = [sum(c.values()) for c in cnt]
    total_speech = sum(c[2] - c[1] for c in chunks)
    scale = total_speech / sum(expected(l['text']) for l in lines) * 0.92
    INF = 1e18
    f = [[INF] * G for _ in range(N)]; bk = [[-1] * G for _ in range(N)]
    def seg_cost(li, g, h):
        if chunks[g][0] != chunks[h][0]: return INF
        wrong = sum(tot[x] - cnt[x].get(li, 0) for x in range(g, h + 1))
        d = chunks[h][2] - chunks[g][1]; ex = expected(lines[li]['text']) * scale
        return 6.0 * wrong + 2.0 * math.log(max(d, 0.1) / ex) ** 2
    part_start = {g for g in range(G) if g == 0 or chunks[g][0] != chunks[g - 1][0]}
    for li in range(N):
        for h in range(G):
            for g in range(h, max(-1, h - 16), -1):
                if g in part_start or g == 0: pass
                prev = 0 if (li == 0 and g == 0) else (f[li - 1][g - 1] if li > 0 and g > 0 else INF)
                if prev >= INF: 
                    if g in part_start and chunks[g][0] != chunks[h][0]: break
                    continue
                c = seg_cost(li, g, h)
                if prev + c < f[li][h]: f[li][h], bk[li][h] = prev + c, g
                if g in part_start: break
    # a line may not end mid-part unless the next line starts in the same part: enforced by contiguity
    spans, h = [], G - 1
    for li in range(N - 1, -1, -1):
        g = bk[li][h]; spans.append((li, g, h)); h = g - 1
    spans.reverse()
    vdir = os.path.join(ep, 'voice'); os.makedirs(vdir, exist_ok=True)
    rep = [f'chunk-aligned split ({G} speech chunks, cost {f[N-1][G-1]:.1f}): ' + ' → '.join(os.path.basename(p) for p in parts), '']
    for li, g, h in spans:
        pi, t0, t1 = chunks[g][0], chunks[g][1], chunks[h][2]
        start = max(0.0, t0 - 0.10); end = t1 + 0.18
        if h + 1 < G and chunks[h + 1][0] == pi: end = min(end, (t1 + chunks[h + 1][1]) / 2 + 0.05)
        ln = lines[li]
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.3f}', '-to', f'{end:.3f}', '-i', parts[pi], '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse',
                        '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(vdir, f"{ln['id']}.mp3")], check=True)
        heard = ' '.join(w for w, ppi, t in rec if ppi == pi and t0 - 0.05 <= t <= t1 + 0.05)
        rep.append(f"{ln['id']:>4} p{pi + 1} {start:6.2f}-{end:6.2f} {end - start:5.2f}s | {re.sub(r'[*^]', '', ln['text'])[:48]:<48} | heard: {heard[:60]}")
    open(os.path.join(vdir, 'alignment.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))

if __name__ == '__main__': main()
