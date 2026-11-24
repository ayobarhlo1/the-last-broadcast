"""split_takes.py <project> — split the director's 7 scene takes (audio/voice/takes-original, recording order = scenes 1–7)
into one clip per script line (audio/voice/<ID>.mp3), per scene, using the studio splitter's word-recognition mode
(pocketsphinx) with its length-based DP as the fallback. Silent cards (title, end) are never assigned audio.
Writes audio/voice/alignment.txt (per-line source, times, recognised-word coverage)."""
import json, os, sys, re, glob, subprocess
sys.path.insert(0, os.path.join((os.environ.get('STUDIO_SKILL') or json.load(open(os.path.join(os.path.abspath(sys.argv[1]), 'project.json'))).get('studio_skill') or next((c for c in (os.path.expanduser('~/.claude/skills/what-if-cinematic-studio'), '/home/user/.claude/skills/what-if-cinematic-studio') if os.path.isdir(c)), '')), 'tools'))
import split_voice as SV
P = os.path.abspath(sys.argv[1]); V = os.path.join(P, 'audio/voice')
S = json.load(open(__import__('studio_lib').ppath(P, 'script'))); lines = [l for l in S['lines'] if l.get('text')]
takes = sorted(glob.glob(os.path.join(V, 'takes-original', '*.mp3')), key=lambda f: re.search(r'T(\d\d)_(\d\d)_(\d\d)', f).groups())
assert len(takes) == 7, takes
rep = []
for sc in range(1, 8):
    L = [l for l in lines if l['scene'] == sc]; part = takes[sc - 1]
    a, b, D = SV.speech_bounds(part)
    scale = ((b - a) - 0.55 * (len(L) - 1)) / sum(SV.expected(l['text']) for l in L)
    c, segs = SV.align(L, [part], scale)                     # length/pause DP (robust baseline)
    hits, rec = SV.align_words(L, [part])                    # recognised words → per-line coverage check
    rep.append(f'== scene {sc}  take {os.path.basename(part)}  cost {c:.1f}  recognised words {len(rec)}')
    for pi, li, (t0, t1) in segs:
        ln = L[li]; h = hits.get(li, []); words = len(re.sub(r"[*^]", '', ln['text']).split())
        inside = sum(1 for _, _, wa, wb in h if wa >= t0 - 0.25 and wb <= t1 + 0.25)
        cov = inside / max(1, words); ex = SV.expected(ln['text']) * scale
        flag = '  <-- check' if (cov < 0.4 and len(rec) > 10) or abs(__import__('math').log((t1 - t0) / ex)) > 0.45 else ''
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, t0 - 0.06):.3f}', '-to', f'{t1 + 0.12:.3f}', '-i', part, '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse',
                        '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(V, f"{ln['id']}.mp3")], check=True)
        rep.append(f"{ln['id']:>4}  {t0:6.2f}-{t1:6.2f}  {t1 - t0:5.2f}s (exp {ex:4.1f})  words {inside}/{words}{flag}  {re.sub(r'[*^]', '', ln['text'])[:60]}")
open(os.path.join(V, 'alignment.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))
