#!/bin/bash
# VO SYNC PASS — run once the director's recording is in the project.
#   1. Put one clip per line in audio/voice/ named by line ID (L001.wav … L127.wav), or long takes:
#        python3 storyboard/production/split_takes.py .        (one take per scene in audio/voice/takes-original/, sorted by recording time;
#                                                               cuts in silence, writes audio/voice/L###.mp3 + alignment.txt)
#        python3 storyboard/production/tighten_pauses.py .     (Step 6 pacing: trims dead air, one natural gap per line, long inner
#                                                               pauses compressed, dramatic pauses kept; speech untouched; supersedes
#                                                               normalize_onsets.py; raw cuts kept in audio/voice/split-raw/)
#   2. bash storyboard/production/vo_sync.sh [preview|final]
# What it does: re-measures every line from the real VO (timeline.py), rebuilds every scene from its build.py (all shot timing,
# camera keys, word-synced events and clocks are derived from the line timing), re-plans, re-renders what changed,
# re-synthesises the score/SFX against the new timing, re-mixes with the VO, re-assembles, and rewrites the timing map.
# NOTE: the locked opening (S01, v4.6) re-times with its lines too; its content is unchanged, but review it after the pass.
set -e
TIER=${1:-preview}; P=$(cd "$(dirname "$0")/../.." && pwd); SKD=${STUDIO_SKILL:-$(python3 -c "import json;print(json.load(open('$P/project.json')).get('studio_skill',''))")}; [ -d "$SKD" ] || SKD=$HOME/.claude/skills/what-if-cinematic-studio; [ -d "$SKD" ] || SKD=/home/user/.claude/skills/what-if-cinematic-studio; SK=$SKD/tools; cd "$P"
python3 $SK/word_times.py . > /dev/null   # real word times (pocketsphinx) → audio/voice/words.json, used by word-timed cues
python3 $SK/timeline.py .
python3 storyboard/production/visemes.py .              # Vale lip sync data from the real VO
python3 $SK/plan.py . > /dev/null
for b in scenes/*/build.py; do python3 "$b"; done
python3 $SK/plan.py . > /dev/null
python3 audio/score/opening_score.py . audio/score/opening_score.wav   # v5b cinematic hook, re-timed to the VO (writes _music / _fx stems; the mixer ducks only the music)
python3 $SK/render.py . --tier $TIER
OUT=${2:-final/v5/02-what-if-the-sun-disappeared-for-24-hours-$TIER.mp4}   # never the default path (it would overwrite the v1 master)
python3 storyboard/production/assemble_film.py . --tier $TIER --out "$OUT"
python3 storyboard/production/vo_timing_map.py .
for s in $(python3 -c "import json;print(' '.join(sorted({x['scene'] for x in json.load(open('renders/plan/plan.json'))['shots']})))"); do python3 storyboard/production/qc_scan.py $s || true; done
