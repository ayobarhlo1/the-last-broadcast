"""Split one-take-per-voice ElevenLabs files into per-line clips by the [pause] gaps.
python3 anim/split_vo.py <episode_dir>
Reads voice_raw/<voice>.mp3, writes voice/<ID>.wav + voice/durations.json + a report.
"""
import sys, json, subprocess, numpy as np, soundfile as sf, re
EP = sys.argv[1]
SR = 44100

def strip(s): return re.sub(r'\[[^\]]*\]', '', s).strip()

# voice file -> ordered line IDs (same order as the generation blocks)
ORDER = {
 'narrator': [f'N{i:02d}' for i in range(1,43)],
 'mia': ['M01','T01','M02','T02','T03','T04','T05','M03','T06','M04','T07','T08','T09','M05','T10','M06','T11','M07','M08','M09','M10','M11'],
 'noah': [f'NO{i:02d}' for i in range(1,16)],
 'mum':  [f'MU{i:02d}' for i in range(1,8)],
 'kojo': ['KO01','KO02','KO03'],
 'kemi': ['KE01','KE02'],
}
TEXT = json.load(open(f'{EP}/lines.json'))

def load(path):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(SR),'-f','f32le','-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def silences(a, thr_db=-42, min_len=0.25):
    hop = int(SR*0.01); n = len(a)//hop
    e = np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)])
    db = 20*np.log10(e+1e-9); quiet = db < thr_db
    out = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if (j-i)*0.01 >= min_len: out.append((i*0.01, j*0.01))
            i = j
        else: i += 1
    return out

report = []; durs = {}
import os; os.makedirs(f'{EP}/voice', exist_ok=True)
for voice, ids in ORDER.items():
    a = load(f'{EP}/voice_raw/{voice}.mp3'); T = len(a)/SR
    sil = [s for s in silences(a) if s[0] > 0.05 and s[1] < T-0.05]       # internal gaps only
    need = len(ids) - 1
    # DP alignment: choose N-1 gaps so each piece's length matches its line's expected length
    def expect_w(lid):
        tx = strip(TEXT[lid]); return len(tx) + 12*tx.count('…') + 6*tx.count('.') + 4
    W = [expect_w(l) for l in ids]
    speech = T - sum(s[1]-s[0] for s in sil)
    rate = speech / sum(W)
    G = [(0.0, 0.0, 0.0)] + [((s0+s1)/2, s1-s0, s0) for s0, s1 in sil] + [(T, 0.0, T)]
    m = len(G); INF = 1e18
    # dp[k][j]: best cost with line k ending at gap j
    dp = [[INF]*m for _ in range(len(ids)+1)]; bk = [[-1]*m for _ in range(len(ids)+1)]
    dp[0][0] = 0.0
    for k in range(1, len(ids)+1):
        for j in range(1, m):
            if k == len(ids) and j != m-1: continue
            if k < len(ids) and j == m-1: continue
            best = INF; arg = -1
            for i in range(j):
                if dp[k-1][i] >= INF: continue
                st = G[i][0] + G[i][1]/2; en = G[j][0] - G[j][1]/2
                inner = sum(g for (_, g, _) in G[i+1:j])
                dur = max(0.05, en - st - inner*0.6)
                c = (np.log(dur / (W[k-1]*rate)))**2 - (0.35*min(G[j][1], 1.2) if j < m-1 else 0)
                v = dp[k-1][i] + c
                if v < best: best, arg = v, i
            dp[k][j] = best; bk[k][j] = arg
    path = []; j = m-1
    for k in range(len(ids), 0, -1): path.append(j); j = bk[k][j]
    cuts = sorted(G[j][0] for j in path[1:])
    bounds = [0.0] + cuts + [T]
    rows = []
    for k, lid in enumerate(ids):
        seg = a[int(bounds[k]*SR):int(bounds[k+1]*SR)]
        # trim to speech with 60 ms padding
        hop = int(SR*0.01); en = np.array([np.sqrt(np.mean(seg[i:i+hop]**2)+1e-12) for i in range(0, len(seg), hop)])
        loud = np.where(20*np.log10(en+1e-9) > -42)[0]
        if len(loud): s0 = max(0, loud[0]*hop - int(SR*0.06)); s1 = min(len(seg), (loud[-1]+1)*hop + int(SR*0.12)); seg = seg[s0:s1]
        fade = int(SR*0.01); seg[:fade] *= np.linspace(0,1,fade); seg[-fade:] *= np.linspace(1,0,fade)
        sf.write(f'{EP}/voice/{lid}.wav', seg, SR)
        d = len(seg)/SR; durs[lid] = round(d, 3)
        chars = len(strip(TEXT[lid]))
        rows.append((lid, d, chars))
    # sanity: seconds per char should be fairly consistent
    rates = np.array([d/max(c,1) for _, d, c in rows]); med = np.median(rates)
    for lid, d, c in rows:
        r = d/max(c,1)/med
        flag = '  <-- CHECK' if (r < 0.45 or r > 2.2) and c > 6 else ''
        report.append(f'{voice:9s} {lid:5s} {d:5.2f}s  {c:3d} chars  x{r:4.2f}{flag}  | {strip(TEXT[lid])[:60]}')
    report.append(f'{voice}: {len(ids)} lines, {len(sil)} internal gaps found (used {need})')
json.dump(durs, open(f'{EP}/voice/durations.json','w'), indent=1)
open(f'{EP}/voice/split_report.txt','w').write('\n'.join(report))
print('\n'.join(report))
