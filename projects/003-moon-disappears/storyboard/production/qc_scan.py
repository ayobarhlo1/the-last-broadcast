"""Technical QC scan for a scene preview: flags frame-to-frame jumps (pops/glitches) that are NOT at a planned cut,
and frozen runs (identical frames > 1.5 s while the shot should move). Usage: qc_scan.py <scene_id> [video]"""
import json, subprocess, sys, numpy as np
sc = sys.argv[1]; vid = sys.argv[2] if len(sys.argv) > 2 else f'renders/previews/{sc}_preview.mp4'
plan = json.load(open('renders/plan/plan.json')); fps = plan['fps']
shots = [s for s in plan['shots'] if s['scene'] == sc]; t0 = shots[0]['start']
cuts = [round((s['start'] - t0) * fps) for s in shots]
W, H = 192, 108
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(F, axis=0)).mean(axis=(1, 2))
med = np.median(d) + 1e-3; flags = []
for i, v in enumerate(d):
    near = min(abs(i + 1 - c) for c in cuts)
    win = d[max(0, i - 6):i + 7]; loc = np.median(win) + 0.5
    if v > max(6.0, 5 * loc) and near > 2: flags.append((round((i + 1) / fps, 2), round(float(v), 1), round(float(loc), 1)))
frozen = []; run = 0
for i, v in enumerate(d):
    run = run + 1 if v < 0.02 else 0
    if run == int(1.5 * fps): frozen.append(round((i + 1) / fps - 1.5, 2))
print(f'{sc}: {len(F)} frames, {len(shots)} shots, median diff {med:.2f}')
print('  jumps off-cut (t, diff, local median):', flags or 'none')
print('  frozen runs ≥1.5 s start at:', frozen or 'none')
