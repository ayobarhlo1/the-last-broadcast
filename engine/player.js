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
    const start = L[s.from].start, endLine = L[s.to || s.from];
    return { ...s, i, start, end: endLine.end + (s.pad || 0) };
  });
  // make shots contiguous; padding pushes nothing (pads are already in timeline gaps)
  for (let i = 0; i < _shots.length - 1; i++) _shots[i].end = _shots[i + 1].start;
  _chunks = TIMELINE.lines.flatMap(chunkLine);
  return _shots;
}
function shotAt(t) { const S = layout(); for (const s of S) if (t >= s.start && t < s.end) return s; return S[S.length - 1]; }
function ctxFor(s, t) {
  const L = {}; TIMELINE.lines.forEach(l => L[l.id] = l);
  return { t, lt: t - s.start, d: s.end - s.start, p: (t - s.start) / (s.end - s.start), shot: s,
    line: id => ({ start: L[id].start - s.start, end: L[id].end - s.start }), at: id => L[id].start - s.start };
}
function frameSVG(f) {
  const t = f / TIMELINE.fps, s = shotAt(t), c = ctxFor(s, t);
  let body = s.draw(c);
  if (s.hud) body += s.hud(c);
  if (!s.noCaptions) body += captionLayer(_chunks, t, s.captionY ? { y: s.captionY } : {});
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
    if (s.cutSfx !== false && s.i > 0) cues.push({ t: s.start, name: s.cutSfx || 'whoosh', gain: 0.5 });
  });
  _chunks.forEach(ch => { if (ch.slam) cues.push({ t: ch.start, name: 'slam', gain: 1 }); });
  return { cues, moods: (typeof MOODS !== 'undefined' ? MOODS : []).map(m => ({ ...m, t: m.at ? TIMELINE.lines.find(l => l.id === m.at).start + (m.off || 0) : m.t })), total: S[S.length - 1].end };
}
