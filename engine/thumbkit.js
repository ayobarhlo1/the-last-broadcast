// Thumbnail kit — shared helpers for every episode's thumb.js (loaded by tools/thumb.js after the engine).
// See references/thumbnails.md for the formula and when to use each piece.
//   W2(svg)                      1920×1080 wrapper with vignette + grade (exported at 1280×720)
//   rich(x,y,[[text,col],…],size,{rot,anchor,sw,ls})   multi-colour dialogue caption with heavy ink stroke
//   burst / neon / arrowLab      emotion lines, neon light streak, "YOU" arrow labels
//   doomSky()                    orange-red catastrophe glow from above (draw over the world, before text)
//   meteor(x,y,len,ang) embers(n,seed)   falling fire + drifting sparks
//   alertScreen(x,y,w,h,{title,ticker})  glowing red emergency screen with cracked map
//   sweatSet([[x,y,scale],…])    THUMBNAIL-ONLY panic sweat drops (never in the film)
//   countdownBadge(x,y,label,t)  pulsing panic pin + big red pill ("9 HRS LEFT" / "08:59:59")
const W2 = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs>${s}<rect width="1920" height="1080" fill="url(#vig)"/><rect width="1920" height="1080" fill="url(#grade)" style="mix-blend-mode:soft-light" opacity="0.3"/></svg>`;
const rich = (x, y, parts, size, o = {}) => `<g transform="translate(${x},${y}) rotate(${o.rot || 0})"><text text-anchor="${o.anchor || 'middle'}" font-family="Nunito" font-weight="900" font-size="${size}" letter-spacing="${o.ls ?? 1}" stroke="#0A0814" stroke-width="${o.sw ?? 22}" paint-order="stroke" stroke-linejoin="round">${parts.map(([t, c]) => `<tspan fill="${c}">${esc(t)}</tspan>`).join('')}</text></g>`;
const burst = (x, y, r, n, col, a0 = -60, a1 = 60) => { let s = ''; for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / Math.max(1, n - 1)) * Math.PI / 180; s += `<path d="M${x + Math.cos(a) * r} ${y + Math.sin(a) * r} L${x + Math.cos(a) * (r + 60)} ${y + Math.sin(a) * (r + 60)}" stroke="${col}" stroke-width="16" stroke-linecap="round"/><path d="M${x + Math.cos(a) * r} ${y + Math.sin(a) * r} L${x + Math.cos(a) * (r + 60)} ${y + Math.sin(a) * (r + 60)}" stroke="#0A0814" stroke-width="26" stroke-linecap="round" opacity="0.0"/>`; } return s; };
const neon = (d, col = '#FF3DF0') => `<path d="${d}" stroke="${col}" stroke-width="46" fill="none" opacity="0.35" filter="url(#blur14)" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const arrowLab = (txt, x, y, tx, ty, col = '#FFD23F') => `<path d="M${x} ${y + 30} Q${(x + tx) / 2 + 40} ${(y + ty) / 2} ${tx} ${ty}" stroke="#0A0814" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${x} ${y + 30} Q${(x + tx) / 2 + 40} ${(y + ty) / 2} ${tx} ${ty}" stroke="${PAL.rimRed}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${tx - 22} ${ty - 30} L${tx} ${ty} L${tx + 26} ${ty - 22}" stroke="#0A0814" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${tx - 22} ${ty - 30} L${tx} ${ty} L${tx + 26} ${ty - 22}" stroke="${PAL.rimRed}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + rich(x, y, [[txt, col]], 92, { sw: 20 });
const doomSky = () => `<defs><radialGradient id="doomG" cx="0.55" cy="-0.05" r="0.9"><stop offset="0" stop-color="#FFB15A" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FF5A2B" stop-opacity="0.6"/><stop offset="0.75" stop-color="#8A1530" stop-opacity="0.25"/><stop offset="1" stop-color="#2A0A20" stop-opacity="0"/></radialGradient><linearGradient id="alertScr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF4A3A"/><stop offset="1" stop-color="#9A0F22"/></linearGradient><radialGradient id="redPool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FF3B30" stop-opacity="0.55"/><stop offset="1" stop-color="#FF3B30" stop-opacity="0"/></radialGradient></defs>
<rect x="-600" y="-400" width="3120" height="1880" fill="#FF6A2B" opacity="0.30" style="mix-blend-mode:multiply"/>
<rect x="-600" y="-400" width="3120" height="1500" fill="url(#doomG)" style="mix-blend-mode:screen"/>`;
const meteor = (x, y, len, ang = 62) => { const a = ang * Math.PI / 180, x2 = x - Math.cos(a) * len, y2 = y - Math.sin(a) * len; return `<path d="M${x2} ${y2} L${x} ${y}" stroke="#FF8A3A" stroke-width="34" opacity="0.35" filter="url(#blur14)" stroke-linecap="round"/><path d="M${x2} ${y2} L${x} ${y}" stroke="#FFC46B" stroke-width="9" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="13" fill="#FFF3D6"/><circle cx="${x}" cy="${y}" r="40" fill="#FF7A2B" opacity="0.5" filter="url(#blur14)"/>`; };
const embers = (n, seed = 5) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = r() * 1920, y = 120 + r() * 900, z = 3 + r() * 7; s += `<circle cx="${x}" cy="${y}" r="${z * 2.6}" fill="#FF7A2B" opacity="0.35" filter="url(#blur14)"/><circle cx="${x}" cy="${y}" r="${z * 0.6}" fill="#FFD9A0"/>`; } return s; };
const alertScreen = (x, y, w, h, o = {}) => `<g transform="translate(${x},${y})">
  <rect x="-60" y="-60" width="${w + 120}" height="${h + 120}" fill="#FF3B30" opacity="0.45" filter="url(#blur30)"/>
  <rect x="-22" y="-22" width="${w + 44}" height="${h + 44}" rx="14" fill="#0A0814"/>
  <rect x="0" y="0" width="${w}" height="${h}" rx="6" fill="url(#alertScr)"/>
  ${worldMap(20, 70, w - 40, h - 120, '#FFB3A8', 'none')}
  <path d="M${w * 0.25} ${h * 0.1} L${w * 0.42} ${h * 0.45} L${w * 0.34} ${h * 0.55} L${w * 0.55} ${h * 0.95}" stroke="#FFF1D6" stroke-width="7" fill="none" stroke-linejoin="bevel"/>
  <rect x="0" y="0" width="${w}" height="64" fill="#0A0814" opacity="0.55"/>
  <path d="M34 50 L56 12 L78 50Z" fill="${PAL.mustard}" stroke="#0A0814" stroke-width="4" stroke-linejoin="round"/><text x="56" y="45" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="28" fill="#0A0814">!</text>
  ${T(w / 2 + 40, 45, o.title || 'EMERGENCY ALERT', 31, '#FFF1D6', { ls: 4 })}
  ${[...Array(9)].map((_, i) => `<rect x="0" y="${70 + i * ((h - 70) / 9)}" width="${w}" height="3" fill="#000" opacity="0.18"/>`).join('')}
  <rect x="0" y="${h - 56}" width="${w}" height="56" fill="#0A0814" opacity="0.6"/>${T(w - 24, h - 14, o.ticker || 'T-09:00:00', 34, PAL.mustard, { ls: 4, anchor: 'end', mono: true, weight: 700 })}
</g>`;
const sweatSet = (pts) => pts.map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 q22 36 0 54 q-22 -18 0 -54Z" fill="#9EE6FF" stroke="#0A0814" stroke-width="6" stroke-linejoin="round"/><path d="M-4 22 q-4 10 2 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('');
const countdownBadge = (x, y, label, t = 0.42) => `<g transform="translate(${x},${y})">
  ${g(marker({ state: 'panic', icon: 'clock', t }), 'translate(0,10) scale(2.5)')}
  <rect x="90" y="-62" width="${label.length * 46 + 70}" height="120" rx="60" fill="#FF3B30" opacity="0.55" filter="url(#blur14)"/>
  <rect x="90" y="-56" width="${label.length * 46 + 70}" height="108" rx="54" fill="#E0202E" stroke="#0A0814" stroke-width="10"/>
  <rect x="104" y="-46" width="${label.length * 46 + 42}" height="34" rx="17" fill="#fff" opacity="0.18"/>
  ${T(90 + (label.length * 46 + 70) / 2, 26, label, 78, '#FFFFFF', { stroke: '#0A0814', sw: 8, ls: 3 })}
</g>`;
