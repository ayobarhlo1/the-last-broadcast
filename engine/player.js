/* =====================================================================
   THE LAST BROADCAST — player
   Needs window.TIMELINE (from tools/build.py) and SHOTS (from film.js).
   SHOTS: [{ from:'L01', to:'L03', pad:0, draw(c), hud(c), sfx:[[t,name,gain]] }]
   c = { t (global s), lt (shot-local s), d (shot duration), p (lt/d),
         line(id) → {start,end} in shot-local time, at(id) local start }
   ===================================================================== */
let _shots = null, _chunks = null;
function layout() {
  if (_shots) return _shots;
  const L = {}; TIMELINE.lines.forEach(l => L[l.id] = l);
  _shots = SHOTS.map((s, i) => {
    const l0 = L[s.from];
    const start = s.w != null ? wordTime(l0, s.w) - (s.lead ?? 0.12) : l0.start, endLine = L[s.to || s.from];
    return { ...s, i, start, end: endLine.end + (s.pad || 0) };
  });
  // make shots contiguous; padding pushes nothing (pads are already in timeline gaps)
  for (let i = 0; i < _shots.length - 1; i++) _shots[i].end = _shots[i + 1].start;
  _chunks = TIMELINE.lines.filter(l => l.text && l.text.trim()).flatMap(chunkLine);
  return _shots;
}
/* time of word n (0-based, counted like the script text) in a line */
function wordTime(l, n) {
  if (l.words && l.words[n] != null) return l.words[n];
  const ws = (l.text || '').replace(/[*^]/g, '').split(/\s+/).filter(Boolean), wt = ws.map(w => w.length + 2), tot = wt.reduce((a, b) => a + b, 0) || 1;
  let acc = 0; for (let i = 0; i < Math.min(n, ws.length); i++) acc += wt[i];
  return l.start + (l.end - l.start - (l.gap || 0)) * acc / tot;
}
function shotAt(t) { const S = layout(); if (t < S[0].start) return S[0]; for (const s of S) if (t >= s.start && t < s.end) return s; return S[S.length - 1]; }   // before the first line: hold shot 1 (no flash of the last shot)
function ctxFor(s, t) {
  const L = {}; TIMELINE.lines.forEach(l => L[l.id] = l);
  return { t, lt: t - s.start, d: s.end - s.start, p: (t - s.start) / (s.end - s.start), shot: s,
    line: id => ({ start: L[id].start - s.start, end: L[id].end - s.start }), at: id => L[id].start - s.start, w: (id, n) => wordTime(L[id], n) - s.start };
}
/* global camera life: intro push on every cut, punch-in on keywords,
   hard punch + shake on SLAM words, slow handheld drift */
function globalCam(t, s, c) {
  let z = 1.018, shk = 0;   // tiny overscan so the drift never shows an edge
  if (!s.noIntro) z += 0.06 * (1 - ease.out(seg(c.lt, 0, 0.8)));
  for (const ch of _chunks) {
    if (t < ch.start || t > ch.start + 1.2) continue;
    const u = t - ch.start;
    if (ch.slam) { const d = Math.exp(-u * 3.2); z += 0.11 * (u < 0.1 ? u / 0.1 : d); shk += 16 * Math.exp(-u * 5); }
    else if (ch.words.some(w => w.key)) z += 0.035 * (u < 0.12 ? u / 0.12 : Math.exp(-(u - 0.12) * 2.4));
  }
  const dx = Math.sin(t * 0.37) * 7 + (shk ? Math.sin(t * 57) * shk : 0), dy = Math.cos(t * 0.29) * 5 + (shk ? Math.cos(t * 49) * shk * 0.7 : 0), rot = Math.sin(t * 0.23) * 0.4;
  return `translate(${960 + dx},${540 + dy}) rotate(${rot}) scale(${z}) translate(-960,-540)`;
}
const TRANS = ['cut', 'whip', 'zoom', 'cut', 'iris', 'whipUp', 'glitch', 'cut', 'spin', 'zoomOut', 'whipL', 'dip', 'cut', 'flash'];
const BAR = 72;   // letterbox bar height (2.35:1 ≈ 1920×817 picture)
function autoTrans(s, c, body) {
  if (s.trans || s.cutSfx === false || s.i === 0) return body;
  const type = s.transType || TRANS[s.i % TRANS.length], lt = c.lt, id = 'tr' + s.i;
  if (type === 'cut') return body;
  if (type === 'flash') return body + flash(lt, 0.2);
  if (type === 'dip') return body + (lt < 0.28 ? `<rect width="1920" height="1080" fill="#05040F" opacity="${1 - ease.out(lt / 0.28)}"/>` : '');
  const d = { zoom: 0.38, zoomOut: 0.4, spin: 0.42, iris: 0.4, glitch: 0.24 }[type] || 0.3; if (lt > d) return body;
  const k = ease.out(lt / d);
  if (type === 'zoom') return `<defs><filter id="${id}"><feGaussianBlur stdDeviation="${14 * (1 - k)}"/></filter></defs><g filter="url(#${id})" transform="translate(960,540) scale(${lerp(1.35, 1, k)}) translate(-960,-540)">${body}</g>`;
  if (type === 'zoomOut') return `<rect width="1920" height="1080" fill="#05040F"/><defs><filter id="${id}"><feGaussianBlur stdDeviation="${10 * (1 - k)}"/></filter></defs><g filter="url(#${id})" transform="translate(960,540) scale(${lerp(0.7, 1, k)}) translate(-960,-540)">${body}</g>`;
  if (type === 'spin') return `<rect width="1920" height="1080" fill="#05040F"/><defs><filter id="${id}"><feGaussianBlur stdDeviation="${16 * (1 - k)}"/></filter></defs><g filter="url(#${id})" transform="translate(960,540) rotate(${lerp(-14, 0, k)}) scale(${lerp(1.4, 1, k)}) translate(-960,-540)">${body}</g>`;
  if (type === 'iris') return `<rect width="1920" height="1080" fill="#05040F"/><defs><clipPath id="${id}"><circle cx="960" cy="540" r="${lerp(20, 1150, ease.inOut(lt / d))}"/></clipPath></defs><g clip-path="url(#${id})">${body}</g><circle cx="960" cy="540" r="${lerp(20, 1150, ease.inOut(lt / d))}" fill="none" stroke="${PAL.coral}" stroke-width="${8 * (1 - k)}"/>`;
  if (type === 'glitch') { const a = 26 * (1 - k);
    return `<defs><filter id="${id}" x="-5%" width="110%"><feOffset in="SourceGraphic" dx="${-a}" result="o1"/><feColorMatrix in="o1" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="R"/><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="G"/><feOffset in="SourceGraphic" dx="${a}" result="o3"/><feColorMatrix in="o3" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="B"/><feBlend in="R" in2="G" mode="screen" result="RG"/><feBlend in="RG" in2="B" mode="screen"/></filter></defs><g filter="url(#${id})">${body}</g>` + (() => { const r = rng(Math.floor(lt * 60) + s.i); let o = ''; for (let q = 0; q < 5; q++) o += `<rect x="0" y="${r() * 1080}" width="1920" height="${6 + r() * 26}" fill="${[PAL.coral, PAL.teal, '#fff'][q % 3]}" opacity="${0.35 * (1 - k)}"/>`; return o; })(); }
  const vert = type === 'whipUp', dir = type === 'whipL' ? -1 : 1;
  return `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${vert ? `0 ${70 * (1 - k)}` : `${70 * (1 - k)} 0`}"/></filter></defs><g filter="url(#${id})" transform="translate(${vert ? 0 : dir * 460 * (1 - k)},${vert ? 380 * (1 - k) : 0})">${body}</g>`;
}
function frameSVG(f) {
  const t = f / TIMELINE.fps, s = shotAt(t), c = ctxFor(s, t);
  let body = s.draw(c);
  if (!s.noDust) body += dust(t);
  body = `<g transform="${globalCam(t, s, c)}">${body}</g>`;
  body = autoTrans(s, c, body);
  // cinematic grade: warm highlights / teal shadows (soft-light), gentle bloom
  body += `<rect width="1920" height="1080" fill="url(#grade)" style="mix-blend-mode:soft-light" opacity="0.32"/><rect width="1920" height="1080" fill="url(#bloom)" style="mix-blend-mode:screen"/>`;
  const bars = false;                          // full-frame 16:9 (letterbox removed by request)                       // 2.35:1 letterbox on story scenes; the studio stays TV-framed
  if (bars) body += `<rect width="1920" height="${BAR}" fill="#050409"/><rect y="${1080 - BAR}" width="1920" height="${BAR}" fill="#050409"/>`;
  if (s.hud) body += bars ? `<g transform="translate(0,${BAR - 26})">${s.hud(c)}</g>` : s.hud(c);
  if (!s.noCaptions) body += captionLayer(_chunks, t, { y: s.captionY ?? (bars ? 1036 : 1000) });
  if (s.trans) body += s.trans(c);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs>${body}<rect width="1920" height="1080" filter="url(#grain)"/></svg>`;
}
function renderFrame(f) { document.getElementById('stage').innerHTML = frameSVG(f); return true; }
function totalFrames() { layout(); return Math.ceil(_shots[_shots.length - 1].end * TIMELINE.fps); }
/* audio cues: shot sfx (shot-local) + automatic ones (cuts, slams) */
function getCues() {
  const S = layout(), cues = [];
  S.forEach(s => {
    (s.sfx || []).forEach(([lt, name, gain]) => cues.push({ t: s.start + lt, name, gain: gain ?? 1 }));
    if (s.cutSfx && s.i > 0) cues.push({ t: s.start, name: s.cutSfx, gain: 0.5 });   // opt-in only: no whoosh on every cut
  });
  _chunks.forEach(ch => { if (ch.slam) cues.push({ t: ch.start, name: 'slam', gain: 1 }); });
  return { cues, moods: (typeof MOODS !== 'undefined' ? MOODS : []).map(m => ({ ...m, t: m.at ? TIMELINE.lines.find(l => l.id === m.at).start + (m.off || 0) : m.t })), total: S[S.length - 1].end };
}
