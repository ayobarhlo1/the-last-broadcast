#!/usr/bin/env python3
"""THE LAST BROADCAST — one command from script to finished MP4.

  python3 tools/build.py episodes/001-world-ends             # full render
  python3 tools/build.py episodes/001-world-ends --stills 2,8.5,30
  python3 tools/build.py episodes/001-world-ends --from 20 --to 40
  python3 tools/build.py episodes/001-world-ends --vo-sheet  # write ElevenLabs script only

Timing: if episodes/<ep>/voice/L01.mp3 … exist, each line lasts exactly as long
as its clip (+ the line's pause). Otherwise lines are timed at a natural
~150 wpm narration pace, so the animatic is ready before the voice is.
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.path.join(ROOT, 'engine')

def spoken(text):
    return re.sub(r'[\^*]', '', text)

def dur_of(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())

def estimate(text):
    s = spoken(text); words = len(s.split())
    stops = len(re.findall(r'[.!?…]', s)); commas = len(re.findall(r'[,—:]', s))
    return 0.25 + words * 0.40 + stops * 0.25 + commas * 0.14

def timeline(ep):
    S = json.load(open(os.path.join(ep, 'script.json')))
    t = S.get('lead_in', 0.4); lines = []; voiced = 0
    wj = os.path.join(ep, 'voice', 'words.json'); WT = json.load(open(wj)) if os.path.exists(wj) else {}
    for ln in S['lines']:
        d = None
        if 'silent' in ln:                      # music/SFX-only beat: no voice, no captions
            lines.append({'id': ln['id'], 'text': '', 'start': round(t, 3), 'end': round(t + ln['silent'], 3), 'gap': 0}); t += ln['silent']; continue
        for ext in ('mp3', 'wav', 'm4a'):
            f = os.path.join(ep, 'voice', f"{ln['id']}.{ext}")
            if os.path.exists(f): d = dur_of(f); voiced += 1; break
        if d is None: d = estimate(ln['text'])
        gap = ln.get('pause', 0.3)
        rec = {'id': ln['id'], 'text': ln['text'], 'start': round(t, 3), 'end': round(t + d + gap, 3), 'gap': gap}
        if ln['id'] in WT and d is not None: rec['words'] = [round(t + w, 3) for w in WT[ln['id']]]
        lines.append(rec)
        t += d + gap
    return {'fps': S.get('fps', 30), 'title': S['title'], 'no': S['no'], 'lines': lines, 'voiced': voiced}, S

def vo_sheet(ep, S):
    v = S.get('voice', {})
    out = [f"# ElevenLabs voiceover — {S['title']} (Forecast No. {S['no']})", '',
           '## Voice setup', '',
           f"- **Voice:** {v.get('voice', '')}",
           f"- **Model:** {v.get('model', '')}",
           f"- **Settings:** {v.get('settings', '')}",
           f"- **Delivery:** {v.get('direction', '')}", '',
           '## How to export', '',
           '1. Generate **one clip per line** below.',
           '2. Name each clip exactly as its ID: `L01.mp3`, `L02.mp3`, and so on.',
           f"3. Drop them into `{os.path.relpath(os.path.join(ep, 'voice'), ROOT)}/`.",
           '4. Run the build again. Every shot, caption and sound effect re-times itself to your real voice.', '',
           'Text in **bold** carries extra emphasis. A `[pause]` tag means a short beat inside the line.', '',
           '| ID | Line | Direction |', '|---|---|---|']
    for ln in S['lines']:
        if 'silent' in ln: continue
        txt = re.sub(r'\^([^^]+)\^', r'**\1**', ln['text']); txt = re.sub(r'\*([^*]+)\*', r'**\1**', txt)
        out.append(f"| `{ln['id']}` | {txt} | {ln.get('direction', '')} |")
    out += ['', '## Plain text', '', 'For pasting the whole script in one go to preview the read:', '', '```']
    out += [spoken(ln['text']) for ln in S['lines'] if 'silent' not in ln] + ['```', '']
    p = os.path.join(ep, 'VOICEOVER_ELEVENLABS.md'); open(p, 'w').write('\n'.join(out)); return p

def stage(ep, TL):
    work = os.path.join(ep, 'build', 'work'); os.makedirs(work, exist_ok=True)
    for f in os.listdir(ENGINE):
        src = os.path.join(ENGINE, f)
        if os.path.isdir(src): shutil.copytree(src, os.path.join(work, f), dirs_exist_ok=True)
        else: shutil.copy(src, work)
    shutil.copy(os.path.join(ep, 'film.js'), work)
    open(os.path.join(work, 'timeline.js'), 'w').write('window.TIMELINE=' + json.dumps(TL) + ';')
    json.dump(TL, open(os.path.join(ep, 'build', 'timeline.json'), 'w'), indent=1)
    return work

def main():
    a = sys.argv[1:]; ep = os.path.abspath(a[0]); opt = lambda k: a[a.index(k) + 1] if k in a else None
    TL, S = timeline(ep)
    print(f"{S['title']}: {len(TL['lines'])} lines, {TL['lines'][-1]['end']:.1f}s, voiced {TL['voiced']}/{len(TL['lines'])}")
    print('voiceover sheet →', vo_sheet(ep, S))
    if '--vo-sheet' in a: return
    work = stage(ep, TL); out = os.path.join(ep, 'build')
    node_env = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
    cmd = ['node', os.path.join(ROOT, 'tools', 'render.js'), work, out, opt('--workers') or '4']
    if opt('--stills'): subprocess.run(cmd + ['--stills', opt('--stills')], check=True, env=node_env); return
    if opt('--from'): cmd += ['--from', opt('--from')]
    if opt('--to'): cmd += ['--to', opt('--to')]
    subprocess.run(cmd, check=True, env=node_env)
    video = os.path.join(out, 'video.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(out, 'segs.txt'), '-c', 'copy', video], check=True)
    wav = os.path.join(out, 'mix.wav')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'audio.py'), os.path.join(out, 'cues.json'), os.path.join(out, 'timeline.json'), ep, wav], check=True)
    slug = re.sub(r'[^a-z0-9]+', '-', S['title'].lower()).strip('-')
    final = os.path.join(ep, f"{S['no']}-{slug}.mp4")
    ss = ['-ss', opt('--from')] if opt('--from') else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video] + ss + ['-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', final], check=True)
    print('DONE →', final)

if __name__ == '__main__': main()
