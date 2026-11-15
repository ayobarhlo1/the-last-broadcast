#!/usr/bin/env python3
"""Scaffold a new episode: python3 tools/new_episode.py 002-time-stops "What If Time Stopped For Everyone Except You"
Copies the reference episode's film.js as a starting point and writes a beat-sheet script.json skeleton."""
import json, os, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug, title = sys.argv[1], sys.argv[2]
no = slug.split('-')[0][-2:]
ep = os.path.join(ROOT, 'episodes', slug)
os.makedirs(os.path.join(ep, 'voice'), exist_ok=True)
ref = os.path.join(ROOT, 'episodes', '001-world-ends')
shutil.copy(os.path.join(ref, 'film.js'), os.path.join(ep, 'film.js'))
shutil.copy(os.path.join(ref, 'thumb.js'), os.path.join(ep, 'thumb.js'))  # adapt captions/screen/badge to the new topic
beats = [
  ('L01', "Good morning. It's six twelve, and today's forecast is sunny, with a light breeze from the—", 'Cold open: normal forecast, cut off.'),
  ('L02', '…hold on.', 'Off-guard.'),
  ('L03', "Okay. Today's forecast has been updated. There is a *one hundred percent* chance of… ^WORD^.", 'Beat before the SLAM word.'),
  ('L04', 'TODO premise line: what just changed.', ''),
  ('L05', 'TODO deadline or rule: what you have / what you can do.', ''),
  ('L06', 'This is The Last Broadcast. And this is what <topic> would actually look like.', 'Title read.'),
  ('H1', 'TODO chapter one call.', 'Chapter call.'),
]
json.dump({'title': title, 'no': no, 'fps': 30, 'lead_in': 0.4,
           'voice': json.load(open(os.path.join(ref, 'script.json')))['voice'],
           'lines': [{'id': i, 'text': t, 'direction': d, 'pause': 0.4} for i, t, d in beats]},
          open(os.path.join(ep, 'script.json'), 'w'), indent=2)
print('created', ep, '\nnext: write script.json (see references/episode-formula.md), then adapt film.js shot by shot')
