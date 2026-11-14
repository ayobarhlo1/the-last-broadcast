/* =====================================================================
   THE LAST BROADCAST — character rig v3
   Pure functions that return SVG strings. Every character is drawn in
   local units with the ground point at (0,0); wrap with place().
   Animation: every function takes plain numbers, so tween props (t,
   blink, look, breathe) frame by frame and re-render.
   ===================================================================== */
const PAL = {
  ink:'#17152E', cream:'#F3E9D2', coral:'#FF5A4F', mustard:'#F2B705', teal:'#0FA3A3',
  indigo:'#27245C', deep:'#141236', white:'#FFFDF6', shade:'#1A1440',
  rimCyan:'#5FF3FF', rimRed:'#FF3B30', alert:'#FF9F1C',
};
const SKIN = { a:'#F6D2B4', b:'#E0A47A', c:'#B87A50', d:'#7A4A2C', e:'#4E2E1C' };
let _uid = 0; const uid = p => `${p}${++_uid}`;
const K = PAL.ink;

/* ---------- generic helpers ---------- */
const g = (inner, tf='') => `<g${tf?` transform="${tf}"`:''}>${inner}</g>`;
function place(x, y, s, svg, flip=false){ return g(svg, `translate(${x},${y}) scale(${flip?-s:s},${s})`); }
function shadeColor(hex, k){ // k<1 darker
  const n=parseInt(hex.slice(1),16); const r=n>>16,gg=(n>>8)&255,b=n&255;
  const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));
  return '#'+((1<<24)+(f(r)<<16)+(f(gg)<<8)+f(b)).toString(16).slice(1);
}

/* ---------- RIM LIGHT ----------
   Filter: take the silhouette alpha, subtract a copy shifted toward the
   light, colour the sliver that remains, glow it, lay it over the art. */
function rimFilter(color, dir=1, ink=6, band=5){
  const id = uid('rim'), o1=ink, o2=ink+band;
  return { id, def:`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%">
    <feOffset in="SourceAlpha" dx="${-dir*o1}" dy="${o1*0.45}" result="s1"/>
    <feOffset in="SourceAlpha" dx="${-dir*o2}" dy="${o2*0.45}" result="s2"/>
    <feComposite in="SourceAlpha" in2="s1" operator="out" result="e1"/>
    <feComposite in="SourceAlpha" in2="s2" operator="out" result="e2"/>
    <feComposite in="e2" in2="e1" operator="out" result="band"/>
    <feFlood flood-color="${color}" result="c"/>
    <feComposite in="c" in2="band" operator="in" result="rim"/>
    <feComposite in="c" in2="e1" operator="in" result="edge"/>
    <feGaussianBlur in="edge" stdDeviation="7" result="g1"/>
    <feComponentTransfer in="g1" result="glow"><feFuncA type="linear" slope="0.85"/></feComponentTransfer>
    <feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge>
  </filter>` };
}
function withRim(body, rimLightColor, dir=1){
  if(!rimLightColor) return body;
  const f = rimFilter(rimLightColor, dir);
  return `<defs>${f.def}</defs><g filter="url(#${f.id})">${body}</g>`;
}

/* ---------- CEL SHADING ----------
   crescent(): shadow side of any closed shape = shape minus itself
   shifted toward the light. Clipped to the shape so edges stay crisp. */
function cel(shapeD, dx=14, dy=-6, op=0.22, color=PAL.shade){
  const id = uid('clip');
  return `<defs><clipPath id="${id}"><path d="${shapeD}"/></clipPath></defs>
  <g clip-path="url(#${id})"><path d="M-999 -999 H999 V999 H-999Z ${shapeD}" transform="translate(0,0)" fill="none"/>
  <g transform="translate(${dx},${dy})"><path d="M-2000 -2000 H2000 V2000 H-2000Z" fill="${color}" opacity="${op}" mask="url(#${id}m)"/></g></g>
  <defs><mask id="${id}m"><rect x="-3000" y="-3000" width="6000" height="6000" fill="#fff"/><path d="${shapeD}" fill="#000" transform="translate(${-dx},${-dy})"/></mask></defs>`;
}
function castShadow(d, op=0.25, clipD){ // flat shadow shape, optionally clipped
  if(!clipD) return `<path d="${d}" fill="${PAL.shade}" opacity="${op}"/>`;
  const id=uid('cs'); return `<defs><clipPath id="${id}"><path d="${clipD}"/></clipPath></defs><path d="${d}" fill="${PAL.shade}" opacity="${op}" clip-path="url(#${id})"/>`;
}
const ellipseD = (cx,cy,rx,ry) => `M${cx-rx} ${cy} a${rx} ${ry} 0 1 0 ${rx*2} 0 a${rx} ${ry} 0 1 0 ${-rx*2} 0Z`;

/* ---------- EYES ----------
   o.size, o.lid (0 open → 1 shut), o.lower (0..1 squint), o.pupil (scale),
   o.look [-1..1, -1..1], o.shake (px jitter for panic) */
function eye(cx, cy, o={}){
  const rx=(o.rx||16)*(o.size||1), ry=(o.ry||20)*(o.size||1);
  const id=uid('eye'), lk=o.look||[0,0], pr=7*(o.pupil??1)*(o.size||1);
  const px=cx+lk[0]*(rx-pr-2)+(o.shake||0), py=cy+lk[1]*(ry-pr-2);
  const lid=o.lid||0, low=o.lower||0;
  if(o.happy) return `<path d="M${cx-rx} ${cy+5} Q${cx} ${cy-ry*1.1} ${cx+rx} ${cy+5}" stroke="${K}" stroke-width="6.5" fill="none" stroke-linecap="round"/>`;
  let s=`<defs><clipPath id="${id}"><path d="${ellipseD(cx,cy,rx,ry)}"/></clipPath></defs>`;
  s+=`<path d="${ellipseD(cx,cy,rx,ry)}" fill="${PAL.white}"/>`;
  s+=`<g clip-path="url(#${id})">`;
  s+=`<circle cx="${px}" cy="${py}" r="${pr}" fill="${K}"/>`;
  s+=`<circle cx="${px+pr*0.35}" cy="${py-pr*0.4}" r="${Math.max(1.6,pr*0.32)}" fill="#fff"/>`;
  if(o.sparkle){ const k=pr*0.9; s+=`<path d="M${px-k*0.2} ${py-k*0.9} l${k*0.25} ${k*0.6} l${k*0.6} ${k*0.25} l${-k*0.6} ${k*0.25} l${-k*0.25} ${k*0.6} l${-k*0.25} ${-k*0.6} l${-k*0.6} ${-k*0.25} l${k*0.6} ${-k*0.25}Z" fill="#fff"/><circle cx="${px-pr*0.45}" cy="${py+pr*0.45}" r="${pr*0.18}" fill="#fff"/>`; }
  if(o.wet) s+=`<ellipse cx="${cx}" cy="${cy+ry*0.82}" rx="${rx}" ry="${ry*0.38}" fill="#9EE6FF" opacity="0.55"/><path d="M${cx-rx*0.6} ${cy+ry*0.55} q${rx*0.6} ${-ry*0.12} ${rx*1.2} 0" stroke="#fff" stroke-width="2.5" fill="none" opacity="0.8"/>`;
  // eyelids drawn in skin colour with an ink lash line
  if(lid>0){ const ly=cy-ry+lid*ry*2;
    s+=`<path d="M${cx-rx-2} ${cy-ry-4} H${cx+rx+2} V${ly} Q${cx} ${ly+ry*0.25} ${cx-rx-2} ${ly}Z" fill="${o.skin}"/>`;
    s+=`<path d="M${cx-rx} ${ly} Q${cx} ${ly+ry*0.25} ${cx+rx} ${ly}" stroke="${K}" stroke-width="4" fill="none"/>`; }
  if(low>0){ const ly=cy+ry-low*ry;
    s+=`<path d="M${cx-rx-2} ${cy+ry+4} H${cx+rx+2} V${ly} Q${cx} ${ly-ry*0.2} ${cx-rx-2} ${ly}Z" fill="${o.skin}"/>`;
    s+=`<path d="M${cx-rx} ${ly} Q${cx} ${ly-ry*0.2} ${cx+rx} ${ly}" stroke="${K}" stroke-width="3" fill="none"/>`; }
  s+=`</g><path d="${ellipseD(cx,cy,rx,ry)}" fill="none" stroke="${K}" stroke-width="4"/>`;
  return s;
}
/* ---------- BROWS (thick, floating; can poke past the head) ----------
   angle: + = inner end up (worry), - = inner end down (anger) */
function brow(cx, cy, side, o={}){
  const len=(o.len||30), a=(o.angle||0)*side, lift=(o.lift||0)+(side>0?(o.asym||0):0), curve=o.curve??-6, w=o.w||10;
  const x1=cx-len/2, x2=cx+len/2;
  const d=`M${x1} ${cy-lift} Q${cx} ${cy-lift+curve} ${x2} ${cy-lift}`;
  const col=o.color? `<path d="${d}" stroke="${K}" stroke-width="${w+7}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${o.color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
                   : `<path d="${d}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  return `<g transform="rotate(${a},${cx},${cy-lift})">${col}</g>`;
}
/* ---------- MOUTHS ---------- */
function mouth(type, cx, cy, s=1){
  const T={
    neutral:`<path d="M${cx-10*s} ${cy} q${10*s} ${3*s} ${20*s} -1" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    smirk:`<path d="M${cx-12*s} ${cy+2} q${14*s} ${6*s} ${24*s} -6" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    smile:`<path d="M${cx-16*s} ${cy-4} q${16*s} ${18*s} ${32*s} 0Z" fill="${K}"/><path d="M${cx-11*s} ${cy-2} q${11*s} ${6*s} ${22*s} 0" fill="#fff"/>`,
    shocked:`<ellipse cx="${cx}" cy="${cy+6*s}" rx="${11*s}" ry="${17*s}" fill="${K}"/><ellipse cx="${cx}" cy="${cy+15*s}" rx="${6*s}" ry="${5*s}" fill="${PAL.coral}"/>`,
    panicked:`<path d="M${cx-22*s} ${cy} q${4*s} ${-6*s} ${10*s} -2 q${6*s} ${-4*s} ${12*s} -2 q${6*s} ${-2*s} ${11*s} 0 q${6*s} ${2*s} ${11*s} 4 q${2*s} ${16*s} ${-22*s} ${18*s} q${-24*s} ${-2*s} ${-22*s} ${-18*s}Z" fill="${K}"/>
      <path d="M${cx-16*s} ${cy+2*s} h${32*s} v${6*s} h${-32*s}Z" fill="#fff"/>`,
  };
  T.wail=`<path d="M${cx-20*s} ${cy-4*s} Q${cx} ${cy-14*s} ${cx+20*s} ${cy-4*s} L${cx+14*s} ${cy+24*s} Q${cx} ${cy+30*s} ${cx-14*s} ${cy+24*s}Z" fill="${K}"/><ellipse cx="${cx}" cy="${cy+20*s}" rx="${9*s}" ry="${5*s}" fill="${PAL.coral}"/><path d="M${cx-14*s} ${cy-6*s} h${28*s}" stroke="#fff" stroke-width="${4*s}"/>`;
  T.joy=`<path d="M${cx-24*s} ${cy-6*s} Q${cx} ${cy-2*s} ${cx+24*s} ${cy-6*s} Q${cx+20*s} ${cy+26*s} ${cx} ${cy+26*s} Q${cx-20*s} ${cy+26*s} ${cx-24*s} ${cy-6*s}Z" fill="${K}"/><path d="M${cx-18*s} ${cy-4*s} Q${cx} ${cy}  ${cx+18*s} ${cy-4*s} L${cx+16*s} ${cy+3*s} Q${cx} ${cy+6*s} ${cx-16*s} ${cy+3*s}Z" fill="#fff"/><ellipse cx="${cx}" cy="${cy+18*s}" rx="${10*s}" ry="${6*s}" fill="${PAL.coral}"/>`;
  T.grimace=`<rect x="${cx-20*s}" y="${cy-6*s}" width="${40*s}" height="${16*s}" rx="${6*s}" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M${cx-20*s} ${cy+2*s} h${40*s} M${cx-8*s} ${cy-6*s} v${16*s} M${cx+6*s} ${cy-6*s} v${16*s}" stroke="${K}" stroke-width="2.5"/>`;
  T.frown=`<path d="M${cx-14*s} ${cy+8*s} q${14*s} ${-14*s} ${28*s} 0" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return T[type]||T.neutral;
}
function faceFX(F, ex, ey, t=0, s=1){   // ex: [left eye x, right eye x], ey: eye y
  let o='';
  if(F.blush) o+=`<ellipse cx="${ex[0]-6*s}" cy="${ey+28*s}" rx="${13*s}" ry="${7*s}" fill="${PAL.coral}" opacity="0.4"/><ellipse cx="${ex[1]+6*s}" cy="${ey+28*s}" rx="${13*s}" ry="${7*s}" fill="${PAL.coral}" opacity="0.4"/>`;
  if(F.tears) ex.forEach((x,i)=>{ const p=((t*1.3)+i*0.5)%1;
    o+=`<path d="M${x-5*s} ${ey+18*s} q${-4*s} ${30*s} ${-2*s} ${54*s}" stroke="#9EE6FF" stroke-width="${7*s}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    o+=`<path d="M${x-7*s} ${ey+20*s+p*60*s} q${6*s} ${9*s} 0 ${14*s} q${-6*s} ${-5*s} 0 ${-14*s}Z" fill="#9EE6FF" stroke="${K}" stroke-width="2.5" opacity="${1-p}"/>`; });
  if(F.sparkle) for(let i=0;i<4;i++){ const a=t*1.5+i*1.57, r=(70+10*Math.sin(t*3+i))*s, x=Math.cos(a)*r, y=ey-20*s+Math.sin(a)*r*0.6, k=(0.6+0.4*Math.sin(t*6+i))*8*s;
    o+=`<path d="M${x} ${y-k} L${x+k*0.3} ${y-k*0.3} L${x+k} ${y} L${x+k*0.3} ${y+k*0.3} L${x} ${y+k} L${x-k*0.3} ${y+k*0.3} L${x-k} ${y} L${x-k*0.3} ${y-k*0.3}Z" fill="${PAL.mustard}"/>`; }
  if(F.vein) o+=`<path d="M${ex[1]+10*s} ${ey-46*s} l${8*s} ${-8*s} m${-2*s} ${8*s} l${8*s} ${8*s} m${-14*s} ${-2*s} l${-8*s} ${8*s} m${2*s} ${-8*s} l${-8*s} ${-8*s}" stroke="${PAL.rimRed}" stroke-width="${4.5*s}" stroke-linecap="round"/>`;
  return o;
}
/* Tears, sweat drops and floating sparkles are intentionally NOT used (they read as emoji).
   Emotion = glossy eyes (wet), brows, mouth, posture and camera. */
/* alive(): idle sway, breathing, panic shake and squash/stretch, all about the feet */
function alive(svg, p, F){
  const t=p.t||0, e=p.energy??1, sd=p.seed||0;
  const sway=Math.sin(t*1.05+sd)*1.4*e, br=1+Math.sin(t*2.1+sd)*0.012*e;
  const sh=(F&&F.shake? Math.sin(t*61)*F.shake*1.6 + Math.sin(t*37)*F.shake : 0);
  const [sx,sy]=p.squash||[1,1];
  return `<g transform="translate(${sh},${-(p.hop||0)}) rotate(${sway+(p.lean||0)}) scale(${sx},${sy*br})">${svg}</g>`;
}
/* blend two poses (numbers lerp, names switch at the midpoint) */
function poseMix(a, b, k){
  if(typeof a==='number' && typeof b==='number') return a+(b-a)*k;
  if(Array.isArray(a) && Array.isArray(b)) return a.map((v,i)=>poseMix(v,b[i],k));
  if(a && b && typeof a==='object'){ const o={}; for(const key of new Set([...Object.keys(a),...Object.keys(b)])) o[key]=(key in a && key in b)?poseMix(a[key],b[key],k):(k<0.5?a[key]:b[key]); return o; }
  return k<0.5?a:b;
}
/* keyframed pose: keys=[[t,'pointing'],[t2,'idle'],…]; d = blend time */
function gesture(set, keys, t, d=0.35){
  const P=n=>typeof n==='string'?set[n]:n;
  let cur=P(keys[0][1]);
  for(let i=1;i<keys.length;i++){ const [tk,nm]=keys[i]; if(t<tk) break; const k=Math.min(1,(t-tk)/d); const e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2; cur=poseMix(P(keys[i-1][1]),P(nm),e); }
  return cur;
}
/* running arms: blend runA↔runB with the stride */
function run(set, phase){ return poseMix(set.runA, set.runB, 0.5 + 0.5 * Math.sin(phase)); }
/* conversational body language: cycles through `names` every ~1.4 s (seeded) */
function fidget(set, t, seed = 0, names = ['idle', 'explain', 'present', 'shrug', 'wave', 'pointing']){
  const ok = names.filter(n => set[n]); const per = 1.3 + (seed % 3) * 0.25, k = Math.floor((t + seed) / per);
  const a = ok[(k * 7 + Math.floor(seed)) % ok.length], b = ok[((k + 1) * 7 + Math.floor(seed)) % ok.length];
  const u = ((t + seed) % per) / per, e = u < 0.75 ? 0 : (u - 0.75) / 0.25;
  return poseMix(set[a], set[b], e * e * (3 - 2 * e));
}
/* talking: a small head nod in rhythm with speech */
const nod = (t, amt = 4) => Math.sin(t * 7.3) * amt * (0.6 + 0.4 * Math.sin(t * 1.9));
/* keyframed expression with an automatic blink across each change */
function emotion(keys, t){
  let ex=keys[0][1], blink=0;
  for(const [tk,nm] of keys){ if(t>=tk) ex=nm; const d=Math.abs(t-tk); if(d<0.09) blink=Math.max(blink,1-d/0.09); }
  return { expression:ex, blink };
}
/* squash & stretch "take" starting at t0 */
function take(t, t0, amt=1){
  const u=t-t0; if(u<0||u>0.9) return [1,1];
  if(u<0.08){ const k=u/0.08; return [1+0.08*k*amt, 1-0.1*k*amt]; }
  const k=(u-0.08)/0.82, osc=Math.exp(-k*5)*Math.cos(k*14);
  return [1-0.07*osc*amt, 1+0.1*osc*amt];
}
function sweat(x,y,s=1){ return `<path d="M${x} ${y} q${9*s} ${15*s} 0 ${22*s} q${-9*s} ${-7*s} 0 ${-22*s}Z" fill="#9EE6FF" stroke="${K}" stroke-width="3"/>`; }

/* ---------- FACE PRESETS ---------- */
const FACE = {
  neutral:  { eye:{lid:0.22, lower:0, pupil:1.05, size:1},   brow:{angle:-2, lift:0,  curve:-4}, mouth:'neutral' },
  shocked:  { eye:{lid:0,    pupil:0.55, size:1.22}, brow:{angle:6,  lift:22, curve:-10}, mouth:'shocked' },
  panicked: { eye:{lid:0, lower:0.16, pupil:0.45, size:1.28}, brow:{angle:24, lift:16, curve:-2}, mouth:'panicked' },
  smug:     { eye:{lid:0.45, lower:0.14, pupil:1},           brow:{angle:-8, lift:0, asym:16}, mouth:'smirk' },
  sad:      { eye:{lid:0.38, lower:0.1, pupil:1.05, look:[0,0.3]}, brow:{angle:16, lift:6, curve:-2}, mouth:'neutral' },
  terrified:{ eye:{lid:0, lower:0, pupil:0.32, size:1.38}, brow:{angle:32, lift:24, curve:2}, mouth:'wail', shake:1.4 },
  crying:   { eye:{lid:0.32, lower:0.12, pupil:1.1, wet:true}, brow:{angle:26, lift:8, curve:0}, mouth:'wail' },
  tearsHappy:{ eye:{lid:0.34, lower:0.18, pupil:1.15, wet:true}, brow:{angle:18, lift:10, curve:-4}, mouth:'smile' },   // moved: glossy eyes + small smile
  joyful:   { eye:{happy:true}, brow:{angle:-6, lift:18, curve:-12}, mouth:'joy', blush:true },
  awe:      { eye:{lid:0, pupil:1.4, size:1.22, sparkle:true}, brow:{angle:10, lift:20, curve:-10}, mouth:'o' },
  angry:    { eye:{lid:0.36, lower:0.12, pupil:0.8}, brow:{angle:-30, lift:-6, curve:4}, mouth:'grimace', shake:0.4 },
  heartbroken:{ eye:{lid:0.42, lower:0.1, pupil:1.15, wet:true}, brow:{angle:22, lift:6, curve:0}, mouth:'frown' },
  determined:{ eye:{lid:0.28, pupil:1}, brow:{angle:-16, lift:0, curve:-2}, mouth:'smirk' },
  happy:    { eye:{lid:0.12, lower:0, pupil:1.1}, brow:{angle:-4, lift:12, curve:-10}, mouth:'smile' },
};

/* ---------- HANDS ----------
   Drawn pointing along +x from the wrist; rotate by `ang` degrees. */
function hand(type, x, y, ang, skin, s=1){
  const st=`fill="${skin}" stroke="${K}" stroke-width="4" stroke-linejoin="round"`;
  const H={
    open:`<path d="M-2 -10 C 8 -14, 16 -16, 22 -13 L34 -18 q6 -1 5 5 L25 -6 L38 -8 q6 0 4 6 L25 2 L36 4 q5 2 1 7 L23 9 L30 14 q3 5 -3 6 L14 16 C 4 18, -4 12, -4 4 Z M8 -12 L12 -26 q4 -5 7 0 L18 -12" ${st}/>`,
    point:`<path d="M-4 -10 C 6 -14, 14 -12, 20 -10 L44 -10 q7 0 7 6 q0 6 -7 6 L20 2 C 22 8, 18 14, 10 14 C 2 14, -4 10, -4 2Z" ${st}/><path d="M8 2 q6 2 10 0 M8 8 q6 2 10 0" stroke="${K}" stroke-width="3" fill="none"/>`,
    fist:`<path d="M-4 -12 C 8 -16, 20 -14, 22 -4 C 24 6, 18 14, 6 14 C -2 14, -6 8, -4 -12Z" ${st}/><path d="M8 -8 q8 0 10 4 M8 0 q8 0 10 4 M8 7 q6 0 8 3" stroke="${K}" stroke-width="3" fill="none"/>`,
    clutch:`<path d="M-4 -14 C 6 -18, 18 -18, 26 -12 L30 -2 q2 6 -4 6 L22 -2 L26 8 q1 6 -5 5 L16 2 L18 12 q0 6 -6 4 L6 6 C 0 10, -6 6, -4 -14Z" ${st}/>`,
    rest:`<path d="M-4 -11 C 8 -15, 22 -13, 30 -6 C 36 0, 34 10, 24 12 C 14 14, 4 13, -4 8 Z" ${st}/><path d="M6 -12 C 10 -20, 18 -20, 20 -12" ${st}/><path d="M14 2 q8 0 14 -2" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    hip:`<path d="M-4 -10 C 4 -14, 14 -12, 16 -4 C 18 6, 12 12, 4 12 C -4 12, -6 4, -4 -10Z" ${st}/>`,
  };
  if(type==='pocket') return '';
  return g(H[type]||H.open, `translate(${x},${y}) rotate(${ang}) scale(${s})`);
}
/* ---------- ARTICULATED LIMB (shoulder → elbow → wrist) ---------- */
function limb(a, b, c, color, w, outline=true){
  const d=`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`;
  return (outline?`<path d="${d}" stroke="${K}" stroke-width="${w+9}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`:'')
    + `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
    + `<path d="M${b[0]} ${b[1]} L${c[0]} ${c[1]}" stroke="${PAL.shade}" stroke-width="${w*0.35}" stroke-linecap="round" opacity="0.18" transform="translate(${w*0.22},0)"/>`;
}
const angleOf=(b,c)=>Math.atan2(c[1]-b[1],c[0]-b[0])*180/Math.PI;

/* ---------- STATE MARKER (the floating map pin) ----------
   state: 'calm' | 'alert' | 'panic'. t = seconds, drives pulse & jitter. */
function marker(o={}){
  const state=o.state||'calm', t=o.t||0;
  const baseCol = state==='panic'?PAL.rimRed : state==='alert'?PAL.alert : (o.color||PAL.cream);
  const jx = state==='panic'? Math.sin(t*61)*3+Math.sin(t*37)*2 : 0;
  const jr = state==='panic'? Math.sin(t*53)*5 : 0;
  const bob = Math.sin(t*2.2)*4;
  let s='';
  // pulse rings
  if(state!=='calm'){
    const n=state==='panic'?3:2, speed=state==='panic'?1.6:0.9;
    for(let i=0;i<n;i++){ const p=((t*speed)+i/n)%1;
      s+=`<circle cx="0" cy="-12" r="${28+p*46}" fill="none" stroke="${baseCol}" stroke-width="${5*(1-p)}" opacity="${0.9*(1-p)}"/>`; }
  }
  if(state==='panic') s+=`<circle cx="0" cy="-10" r="44" fill="${baseCol}" opacity="0.28" filter="url(#mglow)"/>`;
  // pin body
  const pin=`M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z`;
  s+=`<path d="${pin}" fill="${baseCol}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
  s+=`<path d="M8 -36 A 28 28 0 0 1 28 -12 C 28 2, 16 16, 6 26 C 14 10, 20 -2, 18 -16 A 22 22 0 0 0 8 -36Z" fill="${PAL.shade}" opacity="0.2"/>`;
  s+=`<circle cx="0" cy="-12" r="16" fill="${PAL.white}" stroke="${K}" stroke-width="3.5"/>`;
  // icons
  const icon = o.icon || (state==='panic'?'hazard':state==='alert'?'bang':'dot');
  const I={
    dot:`<circle cx="0" cy="-12" r="6.5" fill="${o.color&&o.color!==PAL.cream?o.color:K}"/>`,
    bang:`<rect x="-3" y="-24" width="6" height="14" rx="3" fill="${K}"/><circle cx="0" cy="-4" r="3.4" fill="${K}"/>`,
    hazard:`<path d="M0 -25 L12 -2 H-12Z" fill="${PAL.mustard}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><rect x="-1.8" y="-18" width="3.6" height="9" rx="1.8" fill="${K}"/><circle cx="0" cy="-6" r="2" fill="${K}"/>`,
    crack:`<path d="M-3 -26 L3 -15 L-4 -9 L3 2" stroke="${PAL.coral}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`,
    clock:`<path d="M0 -12 V-23 M0 -12 L8 -8" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`,
    q:`<text x="0" y="-3" text-anchor="middle" font-size="24" font-weight="900" fill="${K}" font-family="Inter">?</text>`,
    heart:`<path d="M0 -3 C -13 -12, -9 -25, 0 -19 C 9 -25, 13 -12, 0 -3Z" fill="${PAL.coral}"/>`,
    bubble:`<circle cx="-6" cy="-12" r="3" fill="${K}"/><circle cx="0" cy="-12" r="3" fill="${K}"/><circle cx="6" cy="-12" r="3" fill="${K}"/>`,
  };
  s+=I[icon]||'';
  if(state==='panic') s+=`<path d="M-24 -32 L-14 -22 L-20 -14 L-10 -4" stroke="${K}" stroke-width="7" fill="none" stroke-linejoin="bevel" stroke-linecap="round"/><path d="M-24 -32 L-14 -22 L-20 -14 L-10 -4" stroke="#FFE3C9" stroke-width="3" fill="none" stroke-linejoin="bevel" stroke-linecap="round"/>`; // cracked pin
  if(o.label){ const w=o.label.length*15+32, lc=o.labelColor||(state==='calm'?PAL.cream:baseCol);
    s+=`<rect x="38" y="-34" width="${w}" height="42" rx="21" fill="${K}"/><text x="${38+w/2}" y="-5" text-anchor="middle" font-size="23" font-weight="800" fill="${lc}" letter-spacing="2" font-family="Inter Display">${o.label}</text>`; }
  return g(s, `translate(${jx},${bob}) rotate(${jr})`);
}
const MARKER_DEFS = `<filter id="mglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="10"/></filter>`;

/* =====================================================================
   YOU — oversized slouchy hoodie, tilted beanie, big sneakers.
   props: expression, pose, rimLightColor, rimSide(1 right/-1 left),
          look [x,y], blink (0..1), breathe (-1..1), marker {...}, t
   ===================================================================== */
const YOU_STYLE = { skin:SKIN.b, hoodie:PAL.cream, jeans:'#3A3577', beanie:PAL.coral, shoe:PAL.white, hair:'#2A1B14' };
const YOU_POSES = {
  // each arm: [shoulder, elbow, wrist, handType, handAngleOffset]
  idle:       { head:[4,0,-5],  L:[[-58,-188],[-70,-140],[-34,-128],'pocket'], R:[[58,-188],[70,-140],[34,-128],'pocket'], legs:'slouch' },
  pointing:   { head:[-4,-2,4], L:[[-58,-188],[-74,-138],[-62,-100],'open',0], R:[[58,-188],[118,-206],[176,-236],'point',0], legs:'stance' },
  runA:       { head:[6,4,6],   L:[[-58,-188],[-40,-150],[-6,-176],'fist',0], R:[[58,-188],[96,-160],[118,-128],'fist',0], legs:'stance' },
  runB:       { head:[6,4,6],   L:[[-58,-188],[-96,-160],[-118,-128],'fist',0], R:[[58,-188],[40,-150],[6,-176],'fist',0], legs:'stance' },
  phone:      { head:[6,0,8],   L:[[-58,-188],[-70,-140],[-34,-128],'pocket'], R:[[58,-188],[108,-200],[76,-262],'fist',-150], legs:'slouch' },
  shrug:      { head:[0,0,-6],  L:[[-58,-188],[-108,-160],[-128,-196],'open',-60], R:[[58,-188],[108,-160],[128,-196],'open',-120], legs:'slouch' },
  handsOnHead:{ head:[0,4,0],   L:[[-58,-188],[-142,-238],[-102,-324],'clutch',69], R:[[58,-188],[142,-238],[102,-324],'clutch',-69], legs:'knock' },
};
function YOU(p={}){
  const S={...YOU_STYLE,...(p.style||{})}, F=FACE[p.expression||'neutral'], P=(typeof p.pose==='object'?p.pose:YOU_POSES[p.pose||'idle']);
  const t=p.t||0, br=(p.breathe??Math.sin(t*2))*2, look=p.look||[0,0];
  const [hx,hy,hr]=P.head;
  let back='', body='', front='';
  // --- legs + sneakers
  const LG={ slouch:[[-20,-96],[-24,-14],[22,-96],[26,-14]], stance:[[-20,-96],[-40,-14],[22,-96],[36,-14]], knock:[[-20,-96],[-30,-14],[22,-96],[30,-14]] }[P.legs];
  if(p.walk!=null){ const w=p.walk; LG[1]=[LG[1][0]+Math.sin(w)*20,LG[1][1]]; LG[3]=[LG[3][0]-Math.sin(w)*20,LG[3][1]]; }
  const knee = P.legs==='knock'?[[-6,-52],[6,-52]]:[[LG[0][0]-2,-55],[LG[2][0]+2,-55]];
  body+=limb(LG[0],knee[0],LG[1],S.jeans,30)+limb(LG[2],knee[1],LG[3],S.jeans,30);
  const shoe=(x,dir)=>`<path d="M${x-26*dir} 0 C ${x-30*dir} -14, ${x-20*dir} -24, ${x-6*dir} -24 L${x+10*dir} -24 C ${x+30*dir} -22, ${x+40*dir} -10, ${x+38*dir} 0 Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M${x-26*dir} -5 H${x+38*dir}" stroke="${K}" stroke-width="4"/><path d="M${x-26*dir} 0 H${x+38*dir} v-5 H${x-26*dir}Z" fill="${PAL.coral}"/>`;
  body+=shoe(LG[1][0],-1)+shoe(LG[3][0],1);
  // --- back arm (left)
  const arm=(A)=>{ const [sh,el,wr,ht,ho]=A; const ang=angleOf(el,wr)+(ho||0);
    return limb(sh,el,wr,S.hoodie,34)+`<circle cx="${wr[0]}" cy="${wr[1]}" r="16" fill="${S.hoodie}" stroke="${K}" stroke-width="5"/>`+hand(ht,wr[0]+Math.cos(ang*Math.PI/180)*10,wr[1]+Math.sin(ang*Math.PI/180)*10,ang,S.skin,1.1); };
  // --- hoodie torso (oversized, slouched, wide hem)
  const torso=`M-56 ${-200+br} C -74 -190, -80 -150, -76 -112 C -74 -100, -72 -92, -70 -84 L 70 -84 C 72 -92, 74 -100, 76 -112 C 80 -150, 74 -190, 56 ${-200+br} C 30 ${-214+br}, -30 ${-214+br}, -56 ${-200+br}Z`;
  body+=arm(P.L);
  body+=`<path d="${torso}" fill="${S.hoodie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  body+=cel(torso,-18,-4,0.2);
  body+=`<path d="M-70 -100 H70 L70 -84 H-70Z" fill="${PAL.shade}" opacity="0.14"/><path d="M-72 -100 H72" stroke="${K}" stroke-width="4"/>`; // ribbed hem
  if(p.pose!=='idle') body+=`<path d="M-40 -150 C -38 -116, 38 -116, 40 -150 Z" fill="none" stroke="${K}" stroke-width="4"/>`; // pouch
  else body+=`<path d="M-44 -150 C -44 -112, 44 -112, 44 -150 Z" fill="${shadeColor(S.hoodie,0.92)}" stroke="${K}" stroke-width="4"/>`; // hands in pouch
  body+=`<path d="M-10 -196 v34 M10 -196 v30" stroke="${K}" stroke-width="4" stroke-linecap="round"/><circle cx="-10" cy="-160" r="4" fill="${K}"/><circle cx="10" cy="-164" r="4" fill="${K}"/>`; // drawstrings
  // hood bunched behind neck
  body+=`<path d="M-50 -206 C -54 -236, 54 -236, 50 -206 C 30 -194, -30 -194, -50 -206Z" fill="${shadeColor(S.hoodie,0.9)}" stroke="${K}" stroke-width="5"/>`;
  // --- head group (tilt)
  const HX=hx, HY=-268+hy;
  let h='';
  const headD=ellipseD(0,0,60,57);
  const HS=S.hairStyle, HC=S.hair;
  if(HS==='afro') h+=`<circle cx="0" cy="-26" r="80" fill="${HC}" stroke="${K}" stroke-width="6"/>`;
  if(HS==='long') h+=`<path d="M-66 -20 C -72 -80, 72 -84, 66 -20 L 70 70 C 40 84, -40 84, -70 70 Z" fill="${HC}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  h+=`<circle cx="-60" cy="4" r="12" fill="${S.skin}" stroke="${K}" stroke-width="5"/><circle cx="60" cy="4" r="12" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
  h+=`<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>`;
  h+=cel(headD,-16,-6,0.2);
  if(!HS) h+=castShadow(`M-60 -28 C -20 -10, 20 -10, 60 -28 L60 -60 L-60 -60Z`,0.28,headD); // beanie brim shadow
  h+=castShadow(`M-40 40 C -20 66, 20 66, 40 40 L40 80 L-40 80Z`,0.3); // chin shadow on hood
  h+=`<path d="M-50 -24 C -40 -36, -28 -36, -20 -30" stroke="${S.hair}" stroke-width="8" stroke-linecap="round" fill="none"/>`; // fringe peeking
  // face
  const E=F.eye, blink=p.blink||0, shake=(p.expression==='panicked')?Math.sin(t*70)*1.5:0;
  const eo={...E, lid:Math.max(E.lid||0,blink), skin:S.skin, look, shake};
  h+=eye(-22,2,eo)+eye(24,2,eo);
  h+=`<path d="M${2+look[0]*6} 16 q6 6 -2 10" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  h+=mouth(F.mouth, 2+look[0]*6, 38, 1);
  if(F.sweat) h+=sweat(58,-30)+sweat(-66,-10,0.7);
  h+=faceFX(F,[-22,24],2,t);
  if(HS){ // hair instead of the beanie (extras)
    if(HS!=='afro') h+=`<path d="M-61 -6 C -68 -74, 68 -78, 61 -6 C 46 -34, 20 -38, 4 -30 C -16 -40, -44 -34, -61 -6Z" fill="${HC}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
    else h+=`<path d="M-58 -10 C -50 -40, 50 -40, 58 -10 C 40 -26, -40 -26, -58 -10Z" fill="${HC}"/>`;
    if(HS==='bun') h+=`<circle cx="6" cy="-74" r="22" fill="${HC}" stroke="${K}" stroke-width="5"/>`;
    h+=`<path d="M-34 -52 C -14 -60, 14 -60, 30 -54" stroke="#fff" stroke-width="4" opacity="0.15" fill="none" stroke-linecap="round"/>`;
  } else {
  // beanie, tilted
  const beanie=`M-62 -22 C -70 -100, 66 -108, 62 -30 Z`;
  h+=g(`<path d="${beanie}" fill="${S.beanie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>${cel(beanie,-14,-4,0.22)}
      <path d="M-66 -40 C -20 -56, 30 -56, 66 -44 L 66 -18 C 30 -30, -20 -30, -66 -14 Z" fill="${shadeColor(S.beanie,0.88)}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-40 -44 v24 M-20 -48 v26 M0 -50 v26 M20 -49 v26 M40 -46 v25" stroke="${K}" stroke-width="2.5" opacity="0.35"/>
      <circle cx="12" cy="-96" r="14" fill="${S.beanie}" stroke="${K}" stroke-width="5"/>`, `translate(0,-22) rotate(-9,0,-40)`);
  }
  h+=brow(-22,-26,-1,{...F.brow,len:36,w:11})+brow(24,-26,1,{...F.brow,len:36,w:11});
  const head=g(h, `translate(${HX},${HY}) rotate(${hr+(p.nod||0)})`);
  // --- front arm (right)
  front+=arm(P.R);
  if((p.pose||'idle')==='idle') front+=`<path d="M-46 -150 C -46 -110, 46 -110, 46 -150 Z" fill="${shadeColor(S.hoodie,0.94)}" stroke="${K}" stroke-width="5"/>`+castShadow(`M-46 -150 C -46 -140, 46 -140, 46 -150Z`,0.25);
  let art = body + head + front;
  if(p.pose==='handsOnHead'){ // arms must sit over the head
    art = body + head + arm(P.L) + front; }
  let out = alive(withRim(art, p.rimLightColor, p.rimSide||1), p, F);
  out = `<ellipse cx="0" cy="4" rx="84" ry="13" fill="#000" opacity="0.28"/>` + out;
  if(p.marker!==false) out += g(marker({t, ...(p.marker||{})}), `translate(${HX*0.6},${HY-150})`);
  return out;
}

/* =====================================================================
   VALE — taller, sharp blazer shoulders, angular bob, narrow waist.
   ===================================================================== */
const VALE_STYLE = { skin:SKIN.d, blazer:PAL.coral, shirt:PAL.white, trousers:PAL.indigo, hair:'#1A110C', shoe:K };
const VALE_POSES = {
  idle:       { head:[0,0,3],   L:[[-60,-262],[-92,-200],[-54,-170],'hip',150], R:[[60,-262],[74,-196],[70,-140],'rest',0], legs:'contra' },
  pointing:   { head:[-6,-2,-6],L:[[-60,-262],[-130,-268],[-196,-292],'point',0], R:[[60,-262],[74,-196],[70,-140],'rest',0], legs:'contra' },
  runA:       { head:[0,2,5],   L:[[-60,-262],[-42,-222],[-8,-248],'fist',0], R:[[60,-262],[100,-232],[120,-200],'fist',0], legs:'wide' },
  runB:       { head:[0,2,5],   L:[[-60,-262],[-100,-232],[-120,-200],'fist',0], R:[[60,-262],[42,-222],[8,-248],'fist',0], legs:'wide' },
  present:    { head:[-4,0,-5], L:[[-60,-262],[-92,-200],[-54,-170],'hip',150], R:[[60,-262],[118,-232],[150,-268],'open',-40], legs:'contra' },
  explain:    { head:[0,0,4],   L:[[-60,-262],[-104,-214],[-128,-246],'open',-150], R:[[60,-262],[104,-214],[128,-246],'open',-30], legs:'contra' },
  handsOnHead:{ head:[0,4,0],   L:[[-60,-262],[-140,-318],[-86,-392],'clutch',61], R:[[60,-262],[140,-318],[86,-392],'clutch',-61], legs:'wide' },
};
function VALE(p={}){
  const S={...VALE_STYLE,...(p.style||{})}, F=FACE[p.expression||'neutral'], P=(typeof p.pose==='object'?p.pose:VALE_POSES[p.pose||'idle']);
  const t=p.t||0, br=(p.breathe??Math.sin(t*2))*2, look=p.look||[0,0];
  const [hx,hy,hr]=P.head;
  let body='';
  // legs — long, tapered trousers, pointed shoes
  const LG={contra:[[-18,-150],[-8,-14],[18,-150],[34,-14]], wide:[[-18,-150],[-44,-14],[18,-150],[44,-14]]}[P.legs];
  if(p.walk!=null){ const w=p.walk; LG[1]=[LG[1][0]+Math.sin(w)*22,LG[1][1]]; LG[3]=[LG[3][0]-Math.sin(w)*22,LG[3][1]]; }
  body+=limb(LG[0],[LG[0][0]-4,-80],LG[1],S.trousers,28)+limb(LG[2],[LG[2][0]+6,-80],LG[3],S.trousers,28);
  const shoe=(x,dir)=>`<path d="M${x-14*dir} 0 L${x-14*dir} -18 L${x+8*dir} -18 L${x+40*dir} -2 L${x+40*dir} 0Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
  body+=shoe(LG[1][0],-1)+shoe(LG[3][0],1);
  const arm=(A)=>{ const [sh,el,wr,ht,ho]=A; const ang=angleOf(el,wr)+(ho||0);
    return limb(sh,el,wr,S.blazer,26)+hand(ht,wr[0]+Math.cos(ang*Math.PI/180)*8,wr[1]+Math.sin(ang*Math.PI/180)*8,ang,S.skin,1.0); };
  body+=arm(P.L);
  // blazer: padded square shoulders, nipped waist, flared hem
  const torso=`M-68 ${-268+br} L-58 ${-280+br} L58 ${-280+br} L68 ${-268+br} L58 -220 C 50 -196, 46 -178, 52 -140 L 56 -128 L -56 -128 L -52 -140 C -46 -178, -50 -196, -58 -220 Z`;
  body+=`<path d="${torso}" fill="${S.blazer}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  body+=cel(torso,-16,-4,0.22);
  body+=`<path d="M-18 -280 L0 -214 L18 -280Z" fill="${S.shirt}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`; // shirt V
  body+=`<path d="M-18 -280 L-34 -246 L-14 -238 L0 -214 M18 -280 L34 -246 L14 -238 L0 -214" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`; // lapels
  body+=castShadow(`M-20 -280 L20 -280 L10 -262 L-10 -262Z`,0.3); // collar shadow
  body+=`<path d="M0 -214 V-130" stroke="${K}" stroke-width="4"/><circle cx="8" cy="-176" r="4.5" fill="${K}"/><circle cx="8" cy="-152" r="4.5" fill="${K}"/>`;
  body+=`<path d="M-44 -168 h22" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`; // pocket flap
  // mic clip on lapel (host only)
  if(S.mic!==false) body+=`<path d="M-30 -244 q-6 -8 -2 -16" stroke="${K}" stroke-width="3" fill="none"/><circle cx="-28" cy="-238" r="10" fill="${PAL.mustard}" stroke="${K}" stroke-width="4"/><path d="M-33 -241 h10" stroke="${K}" stroke-width="2" opacity="0.5"/>`;
  // neck
  body+=`<path d="M-11 -312 L-11 -280 L11 -280 L11 -312Z" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`+castShadow(`M-11 -296 L11 -288 L11 -280 L-11 -280Z`,0.3);
  // head (slightly smaller → taller proportions)
  const HX=hx, HY=-358+hy;
  let h='';
  const headD=ellipseD(0,0,50,54);
  // hair back: sharp angular bob
  h+=`<path d="M-62 -12 C -64 -62, -30 -78, 0 -78 C 34 -78, 64 -62, 62 -12 L 66 46 L 40 40 L 40 0 L -40 0 L -40 40 L -66 46 Z" fill="${S.hair}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  h+=`<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>`;
  h+=cel(headD,-14,-6,0.24);
  h+=castShadow(`M-50 -30 L50 -46 L50 -60 L-50 -60Z`,0.3,headD); // fringe shadow
  // face
  const E=F.eye, blink=p.blink||0, shake=(p.expression==='panicked')?Math.sin(t*70)*1.5:0;
  const eo={...E, lid:Math.max(E.lid||0,blink), skin:S.skin, look, shake, rx:14, ry:18};
  h+=eye(-19,4,eo)+eye(21,4,eo);
  // lashes (Vale only): small flick at outer corner
  h+=`<path d="M-33 -6 l-8 -6 M35 -6 l8 -6" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
  h+=mouth(F.mouth, 2+look[0]*5, 32, 0.9);
  if(F.sweat) h+=sweat(50,-34)+sweat(-58,-14,0.7);
  h+=faceFX(F,[-19,21],4,t,0.9);
  // fringe: sharp diagonal cut
  h+=`<path d="M-56 -10 C -60 -60, -20 -74, 6 -72 C 40 -70, 60 -56, 56 -24 L 30 -40 L 10 -26 L -20 -40 Z" fill="${S.hair}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  h+=`<path d="M-30 -58 C -10 -66, 20 -66, 36 -56" stroke="#fff" stroke-width="4" opacity="0.18" fill="none" stroke-linecap="round"/>`;
  h+=brow(-19,-22,-1,{...F.brow,len:28,w:9,curve:(F.brow.curve??-6)-4})+brow(21,-22,1,{...F.brow,len:28,w:9,curve:(F.brow.curve??-6)-4});
  const head=g(h, `translate(${HX},${HY}) rotate(${hr+(p.nod||0)})`);
  const front=arm(P.R);
  let art = p.pose==='handsOnHead' ? body+head+front+arm(P.L) : body+head+front;
  let out = alive(withRim(art, p.rimLightColor, p.rimSide||1), p, F);
  out = `<ellipse cx="0" cy="4" rx="74" ry="12" fill="#000" opacity="0.28"/>` + out;
  if(p.marker!==false) out += g(marker({t, color:PAL.coral, ...(p.marker||{})}), `translate(${HX*0.6},${HY-140})`);
  return out;
}

