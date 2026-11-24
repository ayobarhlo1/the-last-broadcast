"""VO sync & timing map: every narration line with its start/end/length, the shot(s) on screen and the scene,
from renders/plan/{timeline,plan}.json. Writes final/vo-timing-map.csv and .md.
Run after every re-time (provisional now; final once the director's VO is in audio/voice/ and timeline.py has run)."""
import csv, json, os, sys
P = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
TL = json.load(open(os.path.join(P, 'renders/plan/timeline.json'))); PL = json.load(open(os.path.join(P, 'renders/plan/plan.json')))
voice = {os.path.splitext(f)[0] for f in os.listdir(os.path.join(P, 'audio/voice'))} if os.path.isdir(os.path.join(P, 'audio/voice')) else set()
tc = lambda s: f'{int(s // 60)}:{s % 60:06.3f}'
rows = []
for l in TL['lines']:
    if not l['id'].startswith('L'): continue
    a, b = l['start'], l['end'] - l.get('gap', 0)
    on = [s['id'] for s in PL['shots'] if s['start'] < b and s['end'] > a]
    rows.append({'id': l['id'], 'scene': on[0].split('_')[0] if on else '', 'start': tc(a), 'end': tc(b), 'len_s': round(b - a, 2), 'shots': ' '.join(on),
                 'source': 'director VO' if l['id'] in voice else 'provisional (estimate)', 'text': l['text'].replace('*', '').replace('^', '')})
D = os.path.join(P, json.load(open(os.path.join(P, 'project.json')))['paths'].get('delivery', 'final')); os.makedirs(D, exist_ok=True)
with open(os.path.join(D, 'vo-timing-map.csv'), 'w', newline='') as f: w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
tot = PL['shots'][-1]['end']; nv = sum(r['source'] == 'director VO' for r in rows)
md = [f"# VO sync & timing map — {json.load(open(os.path.join(P, 'project.json'))).get('title', '')}", '',
      f'Runtime {tc(tot)} · {len(rows)} lines · timing source: **{"director VO" if nv == len(rows) else f"provisional estimate ({nv} of {len(rows)} lines from the director VO)"}**.', '',
      'Times are film time (0:00 = first frame). Lines are written to these slots; when the real VO arrives every slot is re-measured and the picture, captions, SFX and music re-time to it (`storyboard/production/vo_sync.sh`).', '',
      '| ID | Scene | Start | End | Len (s) | Shots on screen | Source | Line |', '|---|---|---|---|---|---|---|---|']
md += [f"| {r['id']} | {r['scene']} | {r['start']} | {r['end']} | {r['len_s']} | {r['shots'].replace(' ', ', ')} | {r['source']} | {r['text']} |" for r in rows]
open(os.path.join(D, 'vo-timing-map.md'), 'w').write('\n'.join(md) + '\n'); print(f'timing map → final/vo-timing-map.(csv|md)  {len(rows)} lines, {nv} from VO')
