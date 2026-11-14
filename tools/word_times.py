#!/usr/bin/env python3
"""Measure when every script word is spoken, from the per-line voice clips.

usage: python3 tools/word_times.py episodes/<ep>
Writes voice/words.json = { "L01": [t0, t1, ...] }  (seconds from the clip start,
one start time per script word). Recognised words (pocketsphinx, offline) are
matched to the script; words it missed are interpolated from their neighbours,
weighted by length. build.py turns these into absolute times, so captions
highlight on the real word and shots can cut exactly on a word (`w: n`).
"""
import difflib, json, os, re, subprocess, sys

def norm(w): return re.sub(r"[^a-z0-9']", '', w.lower())

def recognise(path):
    from pocketsphinx import Decoder
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    d = Decoder(samprate=16000); d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
    words = [(re.sub(r'\(\d+\)$', '', s.word), s.start_frame / 100, s.end_frame / 100) for s in d.seg() if s.word not in ('<s>', '</s>', '<sil>', '[NOISE]')]
    dur = len(raw) / 32000
    return words, dur

def speech_span(path):
    out = subprocess.run(['ffmpeg', '-i', path, '-af', 'silencedetect=n=-38dB:d=0.08', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout)
    a = en[0] if st and st[0] < 0.05 and en else 0.0
    b = st[-1] if st and (not en or en[-1] >= dur - 0.05 or len(st) > len(en)) and st[-1] > a else dur
    return a, b

def main(ep):
    S = json.load(open(os.path.join(ep, 'script.json'))); out = {}
    for ln in S['lines']:
        if 'silent' in ln: continue
        f = os.path.join(ep, 'voice', ln['id'] + '.mp3')
        if not os.path.exists(f): continue
        sw = [w for w in re.sub(r'[*^]', '', ln['text']).split() if norm(w)]
        rec, dur = recognise(f); a, b = speech_span(f)
        sm = difflib.SequenceMatcher(None, [norm(w) for w in sw], [norm(w) for w, *_ in rec], autojunk=False)
        known = {}
        for blk in sm.get_matching_blocks():
            for k in range(blk.size): known[blk.a + k] = rec[blk.b + k][1]
        # anchors: speech start for word 0 (if unknown), speech end for the virtual word n
        n = len(sw); weights = [len(norm(w)) + 2 for w in sw]
        times = [None] * n
        for i, t in known.items(): times[i] = t
        if times[0] is None: times[0] = a
        anchors = [(i, times[i]) for i in range(n) if times[i] is not None] + [(n, b)]
        cum = [0]
        for w_ in weights: cum.append(cum[-1] + w_)
        for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
            for j in range(i0 + 1, i1):
                times[j] = t0 + (t1 - t0) * (cum[j] - cum[i0]) / max(1e-6, cum[i1] - cum[i0])
        # keep monotonic
        for j in range(1, n): times[j] = max(times[j], times[j - 1] + 0.05)
        out[ln['id']] = [round(t, 3) for t in times]
        print(f"{ln['id']:>4} {len(known):2d}/{n:2d} matched  " + ' '.join(f'{w}@{t:.2f}' for w, t in zip(sw, times))[:150])
    json.dump(out, open(os.path.join(ep, 'voice', 'words.json'), 'w'), indent=0)

if __name__ == '__main__': main(sys.argv[1])
