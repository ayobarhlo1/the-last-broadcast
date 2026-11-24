"""Assemble the whole documentary: the studio's frame-exact edit of every shot clip (compose.edit) + the film soundtrack
(locked opening score 0–53.86 s + film_score.py M&E [+ VO]) → delivery/.
usage: python3 storyboard/production/assemble_film.py <project> [--tier preview|final] [--skip-score]"""
import json, os, re, subprocess, sys
SK = os.path.join((os.environ.get('STUDIO_SKILL') or json.load(open(os.path.join(os.path.abspath(sys.argv[1]), 'project.json'))).get('studio_skill') or next((c for c in (os.path.expanduser('~/.claude/skills/what-if-cinematic-studio'), '/home/user/.claude/skills/what-if-cinematic-studio') if os.path.isdir(c)), '')), 'tools'); sys.path.insert(0, SK)
import compose
a = sys.argv[1:]; P = os.path.abspath(a[0]); tier = a[a.index('--tier') + 1] if '--tier' in a else 'preview'
plan = json.load(open(os.path.join(P, 'renders/plan/plan.json'))); fps = plan['fps']; shots = plan['shots']
if tier == 'final':   # every scene must be approved (the studio rule)
    ok = {m.group(1) for m in re.finditer(r'^\|\s*(S\d+[a-z]?)\s*\|.*\|\s*APPROVED[^|]*\|', open(os.path.join(P, 'storyboard/approvals.md')).read(), re.M)}
    miss = sorted({s['scene'] for s in shots} - ok)
    if miss: sys.exit(f'not approved: {miss}')
R = os.path.join(P, 'renders', tier); AU = os.path.join(R, 'audio'); os.makedirs(AU, exist_ok=True)
video = os.path.join(R, 'edit', 'film_video.mp4'); compose.edit(P, shots, tier, video, fps)
if '--skip-score' not in a: subprocess.run([sys.executable, os.path.join(P, 'audio/score/film_score.py'), P, AU], check=True)
mix = os.path.join(AU, 'film_mix.wav'); subprocess.run([sys.executable, os.path.join(P, 'storyboard/production/mix_film.py'), P, os.path.join(AU, 'film_ME.wav'), mix], check=True)
DL = os.path.join(P, json.load(open(os.path.join(P, 'project.json')))['paths'].get('delivery', 'final')); os.makedirs(DL, exist_ok=True)
out = os.path.join(DL, f"02-what-if-the-sun-disappeared-for-24-hours{'' if tier == 'final' else '-' + tier}.mp4")
if '--out' in a: out = os.path.join(P, a[a.index('--out') + 1])          # e.g. --out final/review-v2/…mp4 (never overwrites the review master)
os.makedirs(os.path.dirname(out), exist_ok=True)
t0 = shots[0]['f_start'] / fps; dur = (shots[-1]['f_end'] - shots[0]['f_start']) / fps
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-ss', f'{t0:.4f}', '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
                '-t', f'{dur:.4f}', '-movflags', '+faststart', out], check=True)
print('DONE →', os.path.relpath(out, P), f'{dur:.2f}s')
