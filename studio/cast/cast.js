/* =====================================================================
   THE LAST BROADCAST · STORIES — cast rig v2
   Illustrated 2D characters for compositing over cinematic 3D sets.
   ~4-head proportions, big glossy eyes with lids, sculpted hair, real
   hands, layered fashion outfits, strong emotional range.

   STUDIO.draw(id, {view, expr, pose, look:[x,y]})
     view : 'front' | 'q' (3/4 facing screen-right) | 'qL' (3/4 facing left)
     expr : neutral happy laugh flustered shocked sad smug awkward angry
            lovestruck sleepy crying determined
     pose : idle wave phone hips point shrug cross heart think
   Ground point = (0,0). Pure functions -> SVG strings.
   ===================================================================== */
(function(root){
const INK = '#1C1730';
const OW = 4.5;
let _id = 0; const uid = p => `${p}${++_id}`;
const R = Math.PI/180;

function shade(hex, k){
  if(!hex || hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1),16), r=n>>16, g=(n>>8)&255, b=n&255;
  const f = v => Math.max(0, Math.min(255, Math.round(k>1 ? v + (255-v)*(k-1) : v*k)));
  return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1);
}
const f1 = v => (+v).toFixed(1);
const ell = (cx,cy,rx,ry) => `M${f1(cx-rx)} ${f1(cy)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx*2)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx*2)} 0Z`;
const line = (d, w=OW, c=INK, extra='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x,y,r,c=INK,op=1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" opacity="${op}"/>`;

/* Smooth curve through points (Catmull-Rom -> cubic) */
function cr(P, closed=false, start=true){
  let d = start ? `M${f1(P[0][0])} ${f1(P[0][1])}` : `L${f1(P[0][0])} ${f1(P[0][1])}`;
  const n = P.length;
  for(let i=0;i<(closed?n:n-1);i++){
    const p0 = P[(i-1+n)%n], p1 = P[i], p2 = P[(i+1)%n], p3 = P[(i+2)%n];
    const a = closed||i>0 ? p0 : p1, b = closed||i<n-2 ? p3 : p2;
    d += `C${f1(p1[0]+(p2[0]-a[0])/6)} ${f1(p1[1]+(p2[1]-a[1])/6)} ${f1(p2[0]-(b[0]-p1[0])/6)} ${f1(p2[1]-(b[1]-p1[1])/6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
/* Tapered limb outline through joints P with widths W, rounded end */
function limbD(P, W, capStart=false){
  const n = P.length, Lp = [], Rp = [];
  for(let i=0;i<n;i++){
    const a = P[Math.max(0,i-1)], b = P[Math.min(n-1,i+1)];
    let tx = b[0]-a[0], ty = b[1]-a[1]; const l = Math.hypot(tx,ty)||1; tx/=l; ty/=l;
    Lp.push([P[i][0]-ty*W[i]/2, P[i][1]+tx*W[i]/2]);
    Rp.push([P[i][0]+ty*W[i]/2, P[i][1]-tx*W[i]/2]);
  }
  const e = P[n-1], p = P[n-2]; let tx = e[0]-p[0], ty = e[1]-p[1]; const l = Math.hypot(tx,ty)||1; tx/=l; ty/=l;
  const tip = [e[0]+tx*W[n-1]*0.5, e[1]+ty*W[n-1]*0.5];
  let d = cr(Lp);
  d += `Q${f1(tip[0]+ty*W[n-1]*0.5)} ${f1(tip[1]-tx*W[n-1]*0.5)} ${f1(tip[0])} ${f1(tip[1])}`;
  d += `Q${f1(tip[0]-ty*W[n-1]*0.5)} ${f1(tip[1]+tx*W[n-1]*0.5)} ${f1(Rp[n-1][0])} ${f1(Rp[n-1][1])}`;
  d += cr(Rp.slice().reverse(), false, false).replace(/^L[^C]*/, m=>m);
  return d + 'Z';
}
/* Filled part: cel shadow crescent (lower-right), optional highlight, detail, outline */
function part(d, fill, o={}){
  const sh = o.shade || shade(fill, .8), id = uid('c');
  const dx = o.dx ?? -11, dy = o.dy ?? -8;
  const hl = o.hl === false ? '' : `<path d="${d}" fill="#fff" opacity="${o.hlo ?? .14}" transform="translate(${-dx*0.55},${-dy*0.55})" clip-path="url(#${id}h)"/>`;
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath>
    <clipPath id="${id}h"><path d="${d}" transform="translate(${dx*0.9},${dy*0.9})"/></clipPath></defs>
  <path d="${d}" fill="${sh}"/>
  <g clip-path="url(#${id})"><path d="${d}" fill="${fill}" transform="translate(${dx},${dy})"/>${o.extra||''}</g>
  ${o.hl===false?'':''}
  <path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.sw ?? OW}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

/* ------------------------------------------------------------------ */
/*  PATTERNS                                                           */
/* ------------------------------------------------------------------ */
function patterns(){
  return `<defs>
  <pattern id="ankara" width="56" height="56" patternTransform="scale(.62)" patternUnits="userSpaceOnUse">
    <rect width="56" height="56" fill="#0E8F6E"/>
    <circle cx="28" cy="28" r="15" fill="#F2B705"/><circle cx="28" cy="28" r="9" fill="#0B6E55"/><circle cx="28" cy="28" r="4" fill="#FF5A4F"/>
    <path d="M0 0l10 10M56 0l-10 10M0 56l10 -10M56 56l-10 -10" stroke="#F2B705" stroke-width="5"/>
    <circle cx="0" cy="28" r="5" fill="#FFF4DC"/><circle cx="56" cy="28" r="5" fill="#FFF4DC"/><circle cx="28" cy="0" r="5" fill="#FFF4DC"/><circle cx="28" cy="56" r="5" fill="#FFF4DC"/>
  </pattern>
  <pattern id="ankaraD" width="56" height="56" patternTransform="scale(.62)" patternUnits="userSpaceOnUse">
    <rect width="56" height="56" fill="#0A6B53"/>
    <circle cx="28" cy="28" r="15" fill="#C99405"/><circle cx="28" cy="28" r="9" fill="#08523F"/><circle cx="28" cy="28" r="4" fill="#C9473E"/>
    <path d="M0 0l10 10M56 0l-10 10M0 56l10 -10M56 56l-10 -10" stroke="#C99405" stroke-width="5"/>
  </pattern>
  <pattern id="gele" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <rect width="40" height="40" fill="#F2B705"/><path d="M0 20h40" stroke="#0E8F6E" stroke-width="7"/><circle cx="20" cy="20" r="5" fill="#FFF4DC"/>
  </pattern>
  <pattern id="knit" width="10" height="12" patternUnits="userSpaceOnUse">
    <path d="M0 0l5 6l5 -6M0 6l5 6l5 -6" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1.6"/>
  </pattern>
  <pattern id="quilt" width="200" height="34" patternUnits="userSpaceOnUse">
    <path d="M0 33h200" stroke="#000" stroke-opacity=".16" stroke-width="3"/>
  </pattern>
  <pattern id="denim" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 0v6" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>
  </pattern>
  <linearGradient id="irisG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B0" stop-opacity=".38"/></linearGradient>
  </defs>`;
}

/* ------------------------------------------------------------------ */
/*  CAST                                                               */
/* ------------------------------------------------------------------ */
const CAST = {
  noah: { name:'NOAH', role:'The Lead', h:1.0, build:1.0, sex:'m',
    skin:'#A8673F', hair:'#1E120C', iris:'#A0602C', lip:null,
    outfit:'noah' },
  mia: { name:'MIA', role:'The Girl Next Door', h:0.97, build:0.9, sex:'f',
    skin:'#6E3F27', hair:'#150C09', iris:'#C27A34', lip:'#8E3B46',
    outfit:'mia' },
  kojo: { name:'KOJO', role:'The Best Friend', h:1.09, build:0.94, sex:'m',
    skin:'#85502F', hair:'#160E0A', iris:'#8E5A2E', lip:null,
    outfit:'kojo' },
  kemi: { name:'KEMI', role:"Mia's Best Friend", h:0.93, build:0.88, sex:'f',
    skin:'#C18556', hair:'#2A1810', iris:'#B5743A', lip:'#B4475E',
    outfit:'kemi' },
  mum: { name:'MUM', role:'The Boss of the House', h:0.98, build:1.16, sex:'f',
    skin:'#7B4A2D', hair:'#1A110C', iris:'#96602F', lip:'#7E2F38',
    outfit:'mum' },
  biscuit: { name:'BISCUIT', role:'The Cat Who Judges' },
};

/* outfit colour tables */
const FIT = {
  noah:   { top:'#F3E9D2', strings:'#FF5A4F', jacket:'#C47A3E', collar:'#FBF3E2', pants:'#2B2B3D', shoe:'#FFFFFF', sole:'#F1ECE4', accent:'#FF5A4F', hat:'#FF5A4F', chain:'#D9DCE6' },
  mia: { top:'#FFFDF6', jacket:'#B9A2EC', pants:'#7FA7DA', shoe:'#FFFDF6', sole:'#F0E9F7', accent:'#14B8A6', scarf:'#14B8A6', gold:'#F2B705', bag:'#14B8A6' },
  kojo:  { top:'#1E1B2C', jacket:'#F2B705', sleeve:'#FFF4DC', trim:'#2F7A4A', pants:'#2C3350', shoe:'#E8413C', sole:'#FFFDF6', hat:'#3F8F5A', gold:'#F2B705' },
  kemi:  { top:'#FFFDF6', jacket:'#FF6FAE', pants:'#8E7CC3', shoe:'#FFFDF6', sole:'#FFD1E6', accent:'#FF6FAE', gold:'#F2B705', shades:'#1C1730' },
  mum:   { top:'url(#ankara)', topS:'url(#ankaraD)', skirt:'url(#ankara)', skirtS:'url(#ankaraD)', shoe:'#D4A62A', sole:'#8A6A12', gold:'#F2B705', beads:'#E8413C' },
};

/* ------------------------------------------------------------------ */
/*  EXPRESSIONS                                                        */
/*  u = upper lid (0 open..1 closed), l = lower lid raise, ps = pupil   */
/* ------------------------------------------------------------------ */
const EXPR = {
  neutral:   {eye:'open', u:.05, l:0,   ps:1,   brow:[0,0],     mouth:'soft'},
  happy:     {eye:'open', u:.02, l:.32, ps:1.05,brow:[-5,-3],   mouth:'grin', blush:1},
  laugh:     {eye:'arc',                        brow:[-9,-6],   mouth:'laugh', blush:1, tearJoy:1},
  flustered: {eye:'open', u:.1,  l:.25, ps:.9,  brow:[6,10],    mouth:'wobble', blush:3, sweat:1, look:[.8,.3]},
  shocked:   {eye:'tiny',                       brow:[-16,-12], mouth:'shock', lines:1},
  sad:       {eye:'open', u:.32, l:.05, ps:1.15,brow:[12,-2],   mouth:'frown', gloss:1, gloom:1, look:[0,.5]},
  smug:      {eye:'open', u:.5,  l:.18, ps:.95, brow:[-2,-14],  mouth:'smirk', sparkle:1, look:[-.5,0]},
  awkward:   {eye:'open', u:.12, l:.1,  ps:.8,  brow:[5,8],     mouth:'nervous', sweat:2, look:[.9,0]},
  angry:     {eye:'open', u:.4,  l:.12, ps:.85, brow:[18,14],   mouth:'gritted', vein:1},
  lovestruck:{eye:'star', u:.08, l:.28,         brow:[-6,-4],   mouth:'grin', blush:2, hearts:1},
  sleepy:    {eye:'closed',                     brow:[2,2],     mouth:'soft', zz:1},
  crying:    {eye:'cry',                        brow:[16,10],   mouth:'wail', tears:1},
  determined:{eye:'open', u:.28, l:.15, ps:.9,  brow:[12,10],   mouth:'set', shine:1},
};

/* ------------------------------------------------------------------ */
/*  HEAD + FACE                                                        */
/* ------------------------------------------------------------------ */
function headD(cx, cy, t){
  const k = t*14, wN = 64, wF = 64*(1-t*0.12);
  // near side = left when facing right
  return `M${cx-wN} ${cy-6}C${cx-wN} ${cy-70} ${cx-38} ${cy-86} ${cx+k*0.4} ${cy-86}`+
    `C${cx+40} ${cy-86} ${cx+wF} ${cy-70} ${cx+wF} ${cy-6}`+
    `C${cx+wF} ${cy+38} ${cx+46+k} ${cy+70} ${cx+16+k} ${cy+84}`+
    `Q${cx+k*1.1} ${cy+92} ${cx-16+k} ${cy+84}`+
    `C${cx-46+k*0.4} ${cy+70} ${cx-wN} ${cy+40} ${cx-wN} ${cy-6}Z`;
}

function eye(c, e, x, y, s, side, look, isFar){
  const out = [];
  const EW = 20*s, EH = 23;
  const lx = (look[0]||0)*6*s, ly = (look[1]||0)*5;
  const fem = c.sex === 'f';
  const wingDir = side;
  if((e.blink||0) >= 0.8 && (e.eye==='open'||e.eye==='tiny'||e.eye==='star')){
    out.push(line(`M${x-EW} ${y+2}Q${x} ${y+9} ${x+EW} ${y+2}`, fem?6.5:5.5));
    if(fem) out.push(line(`M${x+EW*wingDir} ${y+2}l${7*wingDir} 2`, 4));
    return out.join('');
  } // -1 left eye (wing to left), +1 right eye
  if(e.eye === 'arc'){
    out.push(line(`M${x-EW} ${y+4}Q${x} ${y-22} ${x+EW} ${y+4}`, 6));
    if(fem) out.push(line(`M${x+EW*wingDir} ${y+3}l${7*wingDir} -4`, 4));
    return out.join('');
  }
  if(e.eye === 'closed'){
    out.push(line(`M${x-EW} ${y}Q${x} ${y+12} ${x+EW} ${y}`, 5.5));
    if(fem) out.push(line(`M${x+EW*wingDir} ${y}l${7*wingDir} 3`, 4));
    return out.join('');
  }
  if(e.eye === 'cry'){
    out.push(line(`M${x-EW} ${y+2}Q${x} ${y-10} ${x+EW} ${y+2}`, 6));
    out.push(`<path d="M${x-EW*0.8} ${y+6}Q${x} ${y+16} ${x+EW*0.8} ${y+6}" fill="#9BE0FF" stroke="${INK}" stroke-width="3"/>`);
    return out.join('');
  }
  let u = Math.max(e.u ?? .1, (e.blink||0)*0.95), l = e.l ?? 0, ps = e.ps ?? 1;
  let ew = EW, eh = EH, ir = 15.5*Math.min(1,s+0.1), pr = 7.5;
  if(e.eye === 'tiny'){ ew = EW*1.12; eh = EH*1.22; ir = 7; pr = 3.4; u = 0; l = 0; }
  const topY = y - eh*(1 - 2*u), botY = y + eh*(1 - 1.6*l);
  const ap = `M${f1(x-ew)} ${f1(y)}Q${f1(x)} ${f1(2*topY - y)} ${f1(x+ew)} ${f1(y)}Q${f1(x)} ${f1(2*botY - y)} ${f1(x-ew)} ${f1(y)}Z`;
  const id = uid('e');
  out.push(`<defs><clipPath id="${id}"><path d="${ap}"/></clipPath></defs>`);
  out.push(`<path d="${ap}" fill="#FFFFFF"/>`);
  out.push(`<g clip-path="url(#${id})">`);
  out.push(`<path d="M${x-ew} ${topY-6}H${x+ew}V${topY+7}H${x-ew}Z" fill="#000" opacity=".05"/>`); // lid shadow
  const ix = x + lx, iy = y + ly + 1;
  if(e.eye === 'star'){
    out.push(`<ellipse cx="${ix}" cy="${iy}" rx="${ir*0.92*s+1}" ry="${ir+1}" fill="${c.iris}"/>`);
    out.push(`<ellipse cx="${ix}" cy="${iy}" rx="${ir*0.92*s+1}" ry="${ir+1}" fill="url(#irisG)"/>`);
    out.push(`<path transform="translate(${ix},${iy}) scale(${0.95*s+0.05},1)" d="M0 -10Q2 -2 10 0Q2 2 0 10Q-2 2 -10 0Q-2 -2 0 -10Z" fill="#FFF"/>`);
    out.push(`<path transform="translate(${ix+6},${iy-8}) scale(.6)" d="M0 -6c2 -6 10 -4 8 2c-1 4 -8 8 -8 8s-7 -4 -8 -8c-2 -6 6 -8 8 -2Z" fill="#FF8FAB"/>`);
  } else {
    out.push(`<ellipse cx="${ix}" cy="${iy}" rx="${ir*0.92*s+0.5}" ry="${ir}" fill="${c.iris}"/>`);
    out.push(`<ellipse cx="${ix}" cy="${iy}" rx="${ir*0.92*s+0.5}" ry="${ir}" fill="url(#irisG)" stroke="${shade(c.iris,.45)}" stroke-width="2.4"/>`);
    out.push(`<ellipse cx="${ix}" cy="${iy}" rx="${pr*ps*s}" ry="${pr*ps}" fill="#0B0710"/>`);
    out.push(`<ellipse cx="${ix}" cy="${iy+ir*0.5}" rx="${ir*0.62*s}" ry="${ir*0.3}" fill="${shade(c.iris,1.6)}" opacity=".55"/>`);
    out.push(dot(ix-5*s, iy-6, e.eye==='tiny'?2.2:5.6, '#fff'));
    out.push(dot(ix+4.5*s, iy+4.5, e.eye==='tiny'?1.1:2.6, '#fff'));
    if(e.gloss){ out.push(`<path d="M${x-ew} ${y+eh*0.45}Q${x} ${y+eh*0.25} ${x+ew} ${y+eh*0.45}V${y+eh}H${x-ew}Z" fill="#9BE0FF" opacity=".55"/>`); out.push(dot(ix+5*s, iy-1, 2.5,'#fff')); }
  }
  out.push(`</g>`);
  out.push(`<path d="${ap}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".7"/>`);
  // lash line (top), lower line
  out.push(line(`M${f1(x-ew-1)} ${f1(y+1)}Q${f1(x)} ${f1(2*topY - y - 1)} ${f1(x+ew+1)} ${f1(y+1)}`, fem?6.5:5.5));
  if(fem){
    out.push(line(`M${f1(x+ew*wingDir)} ${f1(y-1)}l${f1(8*wingDir)} -6`, 4.5));
    out.push(line(`M${f1(x+ew*0.55*wingDir)} ${f1(topY+eh*0.12)}l${f1(5*wingDir)} -7`, 3.5));
  }
  { const d = botY - y; out.push(line(`M${f1(x-ew*0.55)} ${f1(y+0.7*d)}Q${f1(x)} ${f1(y+1.3*d)} ${f1(x+ew*0.55)} ${f1(y+0.7*d)}`, 2.4, INK, 'opacity=".5"')); }
  return out.join('');
}

function brow(c, x, y, s, side, raise, isOuterRight){
  // raise: [inner, outer] in px (+ = lower/angrier inner)
  const [ri, ro] = raise;
  const inner = [x - side*16*s, y + ri*0.7], outer = [x + side*20*s, y - ro*0.45 - 4];
  const mid = [(inner[0]+outer[0])/2, Math.min(inner[1], outer[1]) - 7];
  const th = c.sex==='f' ? 5.5 : 8;
  return `<path d="M${f1(inner[0])} ${f1(inner[1])}Q${f1(mid[0])} ${f1(mid[1]-th*0.5)} ${f1(outer[0])} ${f1(outer[1])}Q${f1(mid[0])} ${f1(mid[1]+th)} ${f1(inner[0])} ${f1(inner[1]+th)}Z" fill="${shade(c.hair,1.15)}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
}

function mouth(c, type, mx, my, t, amt=0, base='soft'){
  const out = [], lip = c.lip, dark = '#5E1A2A', tongue = '#FF7C8F';
  if(type==='talk'){
    const smile = ['grin','soft','smirk','set'].includes(base) ? 1 : base==='frown' ? -1 : 0;
    const w = 12 + amt*6, d = 5 + amt*22, cu = smile*5;
    const P = `M${mx-w} ${my-2-cu*0.4}Q${mx} ${my+2+cu*0.3} ${mx+w} ${my-2-cu*0.4}Q${mx+w*0.8} ${my+d} ${mx} ${my+d+1}Q${mx-w*0.8} ${my+d} ${mx-w} ${my-2-cu*0.4}Z`;
    const id = uid('m');
    out.push(`<defs><clipPath id="${id}"><path d="${P}"/></clipPath></defs><path d="${P}" fill="${dark}"/>`);
    out.push(`<g clip-path="url(#${id})"><path d="M${mx-w} ${my-10}H${mx+w}V${my+3}H${mx-w}Z" fill="#fff"/><ellipse cx="${mx+2}" cy="${my+d+2}" rx="${w*0.6}" ry="${Math.max(3,d*0.4)}" fill="${tongue}"/></g>`);
    out.push(`<path d="${P}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`);
    if(lip) out.push(`<path d="M${mx-w*0.6} ${my+d*0.9}Q${mx} ${my+d+4} ${mx+w*0.6} ${my+d*0.9}" fill="none" stroke="${lip}" stroke-width="3.5" stroke-linecap="round"/>`);
    return out.join('');
  }
  const lipLine = lip ? `stroke="${INK}"` : `stroke="${INK}"`;
  switch(type){
    case 'smileC':
      out.push(line(`M${mx-17} ${my-3}Q${mx} ${my+13} ${mx+17} ${my-3}`, 5));
      out.push(line(`M${mx-19} ${my-6}l4 4M${mx+19} ${my-6}l-4 4`, 3));
      if(lip) out.push(`<path d="M${mx-10} ${my+6}Q${mx} ${my+12} ${mx+10} ${my+6}" fill="none" stroke="${lip}" stroke-width="3.5" stroke-linecap="round"/>`);
      break;
    case 'shockC':
      out.push(`<ellipse cx="${mx}" cy="${my+4}" rx="7" ry="5" fill="none" stroke="${INK}" stroke-width="4.5"/>`);
      break;
    case 'tightC':
      out.push(line(`M${mx-15} ${my+3}Q${mx-7} ${my-1} ${mx} ${my+3}T${mx+15} ${my+1}`, 4.5));
      out.push(line(`M${mx+15} ${my+1}l3 -4`, 3));
      break;
    case 'soft':
      out.push(line(`M${mx-11} ${my}Q${mx} ${my+7} ${mx+11} ${my-1}`, 4.5));
      if(lip) out.push(`<path d="M${mx-8} ${my+4}Q${mx} ${my+10} ${mx+8} ${my+4}" fill="none" stroke="${lip}" stroke-width="4" stroke-linecap="round"/>`);
      break;
    case 'grin': case 'laugh': {
      const w = type==='laugh'?24:18, d = type==='laugh'?34:22;
      const P = `M${mx-w} ${my-4}Q${mx} ${my+2} ${mx+w} ${my-4}Q${mx+w*0.7} ${my+d} ${mx} ${my+d}Q${mx-w*0.7} ${my+d} ${mx-w} ${my-4}Z`;
      const id = uid('m');
      out.push(`<defs><clipPath id="${id}"><path d="${P}"/></clipPath></defs><path d="${P}" fill="${dark}"/>`);
      out.push(`<g clip-path="url(#${id})"><path d="M${mx-w} ${my-12}H${mx+w}V${my+5}H${mx-w}Z" fill="#fff"/><ellipse cx="${mx+3}" cy="${my+d}" rx="${w*0.6}" ry="${d*0.42}" fill="${tongue}"/></g>`);
      out.push(`<path d="${P}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`);
      if(lip) out.push(`<path d="M${mx-w*0.6} ${my+d*0.92}Q${mx} ${my+d+5} ${mx+w*0.6} ${my+d*0.92}" fill="none" stroke="${lip}" stroke-width="4" stroke-linecap="round"/>`);
      out.push(line(`M${mx-w-3} ${my-7}l4 4M${mx+w+3} ${my-7}l-4 4`, 3));
      break; }
    case 'shock': {
      const P = `M${mx-13} ${my-2}Q${mx} ${my-10} ${mx+13} ${my-2}Q${mx+15} ${my+30} ${mx} ${my+32}Q${mx-15} ${my+30} ${mx-13} ${my-2}Z`;
      const id = uid('m');
      out.push(`<defs><clipPath id="${id}"><path d="${P}"/></clipPath></defs><path d="${P}" fill="${dark}"/><g clip-path="url(#${id})"><rect x="${mx-14}" y="${my-10}" width="28" height="11" fill="#fff"/><ellipse cx="${mx}" cy="${my+30}" rx="9" ry="7" fill="${tongue}"/></g><path d="${P}" fill="none" stroke="${INK}" stroke-width="4.5"/>`);
      break; }
    case 'frown':
      out.push(line(`M${mx-12} ${my+7}Q${mx} ${my-4} ${mx+12} ${my+7}`, 4.5));
      out.push(line(`M${mx-5} ${my+12}q5 -2 10 0`, 2.5, INK, 'opacity=".5"'));
      break;
    case 'smirk':
      out.push(line(`M${mx-10} ${my+3}Q${mx+4} ${my+7} ${mx+14} ${my-5}`, 4.5));
      out.push(line(`M${mx+14} ${my-5}l3 -2`, 3));
      if(lip) out.push(`<path d="M${mx-4} ${my+7}Q${mx+4} ${my+9} ${mx+9} ${my+3}" fill="none" stroke="${lip}" stroke-width="3.5" stroke-linecap="round"/>`);
      break;
    case 'wobble':
      out.push(`<path d="M${mx-15} ${my+2}q3.75 -6 7.5 0t7.5 0t7.5 0t7.5 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`);
      break;
    case 'nervous': {
      const P = `M${mx-18} ${my-2}Q${mx} ${my+2} ${mx+18} ${my-4}Q${mx+16} ${my+12} ${mx} ${my+12}Q${mx-16} ${my+12} ${mx-18} ${my-2}Z`;
      out.push(`<path d="${P}" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`);
      out.push(line(`M${mx-16} ${my+4}H${mx+16}`, 2.5));
      for(let i=-2;i<=2;i++) out.push(line(`M${mx+i*6} ${my-1}v12`, 2, INK, 'opacity=".6"'));
      break; }
    case 'gritted': {
      const P = `M${mx-17} ${my-6}H${mx+17}Q${mx+19} ${my+12} ${mx+12} ${my+13}H${mx-12}Q${mx-19} ${my+12} ${mx-17} ${my-6}Z`;
      out.push(`<path d="${P}" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`);
      out.push(line(`M${mx-17} ${my+3}H${mx+17}`, 2.5));
      for(let i=-2;i<=2;i++) out.push(line(`M${mx+i*6.5} ${my-5}v17`, 2));
      break; }
    case 'wail': {
      const P = `M${mx-20} ${my+16}Q${mx-14} ${my-8} ${mx} ${my-8}Q${mx+14} ${my-8} ${mx+20} ${my+16}Q${mx} ${my+22} ${mx-20} ${my+16}Z`;
      const id = uid('m');
      out.push(`<defs><clipPath id="${id}"><path d="${P}"/></clipPath></defs><path d="${P}" fill="${dark}"/><g clip-path="url(#${id})"><ellipse cx="${mx}" cy="${my+20}" rx="12" ry="7" fill="${tongue}"/><rect x="${mx-20}" y="${my-10}" width="40" height="7" fill="#fff"/></g><path d="${P}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`);
      break; }
    case 'set':
      out.push(line(`M${mx-12} ${my+2}Q${mx} ${my+5} ${mx+12} ${my-1}`, 5));
      out.push(line(`M${mx+12} ${my-1}l3 -3`, 3));
      break;
  }
  return out.join('');
}

function face(c, ex, cx, cy, t, lookIn, fo={}){
  const e = {...(EXPR[ex] || EXPR.neutral), blink: fo.blink||0};
  const look = lookIn || e.look || [0,0];
  const out = [];
  const fx = cx + t*26;
  const sp = 31*(1 - t*0.12);
  const eyeY = cy + 4;
  const xs = [fx - sp + t*3, fx + sp + t*3];
  const sc = [t>0 ? 1 : 1 - Math.abs(t)*0.22, t>0 ? 1 - t*0.22 : 1];
  // blush (under everything)
  if(e.blush){
    const o = e.blush>=2 ? .8 : .5;
    xs.forEach((x,i)=>{ const bx = x + (i?8:-8)*sc[i];
      out.push(`<ellipse cx="${bx}" cy="${eyeY+30}" rx="${17*sc[i]}" ry="9" fill="#FF6B86" opacity="${o}" filter="url(#blurS)"/>`);
      if(e.blush>=2) for(let k=0;k<3;k++) out.push(line(`M${bx-9*sc[i]+k*8*sc[i]+3} ${eyeY+24}l-5 11`, 2.6, '#D9365A'));
    });
    if(e.blush>=3) out.push(`<path d="M${fx-60} ${eyeY+14}Q${fx} ${eyeY+6} ${fx+60} ${eyeY+14}L${fx+60} ${eyeY+44}Q${fx} ${eyeY+52} ${fx-60} ${eyeY+44}Z" fill="#FF6B86" opacity=".28" filter="url(#blurS)"/>`);
  }
  // gloom lines on forehead
  if(e.gloom) for(let i=0;i<5;i++) out.push(line(`M${fx-30+i*15} ${cy-74}v${18+(i%2)*10}`, 3, '#5D6BC8', 'opacity=".55"'));
  xs.forEach((x,i)=> out.push(eye(c, e, x, eyeY, sc[i], i?1:-1, look, (t>0 && i===1)||(t<0&&i===0))));
  xs.forEach((x,i)=> out.push(brow(c, x, eyeY-34, sc[i], i?1:-1, e.brow||[0,0])));
  // nose
  const nx = fx + t*14, ny = cy + 24;
  out.push(t ? line(`M${nx-1} ${ny-10}q${8*Math.sign(t)} 8 ${-1*Math.sign(t)} 12`, 3.2, shade(c.skin,.55))
             : line(`M${nx-4} ${ny}q4 3 8 0`, 3.2, shade(c.skin,.55)));
  const tk = fo.talk || 0;
  const CLOSED = {grin:'smileC', laugh:'smileC', shock:'shockC', nervous:'tightC', gritted:'set', wail:'frown'};
  if(tk > 0.06) out.push(mouth(c, 'talk', fx + t*8, cy + 50, t, tk, e.mouth));
  else out.push(mouth(c, fo.open ? e.mouth : (CLOSED[e.mouth] || e.mouth), fx + t*8, cy + 50, t));
  // extras
  if(e.sweat){ const sx = fx + (t>=0?66:-66), sy = cy - 30;
    out.push(`<path d="M${sx} ${sy}q-13 20 0 25q13 -5 0 -25Z" fill="#8FDCFF" stroke="${INK}" stroke-width="3"/><path d="M${sx-3} ${sy+12}q-1 5 2 7" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
    if(e.sweat>1) out.push(`<path d="M${sx+12} ${sy+34}q-8 12 0 15q8 -3 0 -15Z" fill="#8FDCFF" stroke="${INK}" stroke-width="2.5"/>`);
  }
  if(e.tears){ xs.forEach((x,i)=> out.push(`<path d="M${x-10} ${eyeY+8}Q${x-14} ${eyeY+50} ${x-6} ${eyeY+82}L${x+6} ${eyeY+82}Q${x+4} ${eyeY+46} ${x+10} ${eyeY+8}Z" fill="#8FDCFF" opacity=".85" stroke="${INK}" stroke-width="2.5"/>`)); }
  if(e.tearJoy){ xs.forEach((x,i)=> out.push(`<path d="M${x+(i?20:-20)} ${eyeY-2}q-6 10 0 13q6 -3 0 -13Z" fill="#8FDCFF" stroke="${INK}" stroke-width="2.5"/>`)); }
  if(e.vein){ const vx = fx + 34, vy = cy - 58; out.push(`<g transform="translate(${vx},${vy})"><path d="M-10 -2q4 -8 8 -2M2 -10q8 4 2 8M10 2q-4 8 -8 2M-2 10q-8 -4 -2 -8" fill="none" stroke="#E5283E" stroke-width="4.5" stroke-linecap="round"/></g>`); }
  if(e.lines) for(let i=0;i<5;i++){ const a = -150 + i*30; out.push(line(`M${cx+Math.cos(a*R)*100} ${cy-20+Math.sin(a*R)*100}l${Math.cos(a*R)*18} ${Math.sin(a*R)*18}`, 4.5)); }
  if(e.hearts) [[-88,-60,1],[86,-74,.8],[96,-20,.6]].forEach(([x,y,s])=> out.push(`<path transform="translate(${cx+x},${cy+y}) scale(${s*1.4})" d="M0 6C-12 -2 -9 -13 0 -7C9 -13 12 -2 0 6Z" fill="#FF5A78" stroke="${INK}" stroke-width="2.5"/>`));
  if(e.sparkle) out.push(`<path transform="translate(${cx+80},${cy-70}) scale(1.2)" d="M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12Z" fill="#FFE27A" stroke="${INK}" stroke-width="2.5"/>`);
  if(e.shine) out.push(`<path transform="translate(${cx-82},${cy-66})" d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" fill="#FFE27A" stroke="${INK}" stroke-width="2.5"/>`);
  if(e.zz) out.push(`<text x="${cx+70}" y="${cy-60}" font-family="Nunito" font-weight="900" font-size="34" fill="#BFC6FF" stroke="${INK}" stroke-width="5" paint-order="stroke">z<tspan font-size="24" dy="-14">z</tspan></text>`);
  return out.join('');
}

/* ------------------------------------------------------------------ */
/*  HANDS                                                              */
/* ------------------------------------------------------------------ */
function hand(c, x, y, ang, type='relax', flip=1){
  const sk = c.skin, s = [];
  // local: wrist at 0,0 pointing +y
  const palm = `M-12 -2Q-15 14 -13 26Q-12 36 -2 37Q10 37 12 27Q14 12 11 -2Z`;
  if(type==='open'){
    [[-12,-28],[-5,-34],[3,-33],[10,-27]].forEach(([fx,ang2],i)=>{
      s.push(part(limbD([[fx*0.6,24],[fx*0.95, 24+19]],[8.5,7.5]), sk, {sw:3.4, dx:-2,dy:-2, hl:false}));
    });
    s.push(part(palm, sk, {sw:3.6, dx:-3, dy:-3, hl:false}));
    s.push(part(limbD([[ -10*flip, 12],[-24*flip, 22]],[9,8]), sk, {sw:3.4, dx:-2,dy:-2, hl:false}));
  } else if(type==='point'){
    s.push(part(`M-13 -2Q-16 14 -13 24Q-10 32 0 32Q11 32 13 22Q14 10 11 -2Z`, sk, {sw:3.6, dx:-3,dy:-3, hl:false}));
    s.push(part(limbD([[4,22],[5,52]],[9,8]), sk, {sw:3.4, dx:-2,dy:-2, hl:false}));
    s.push(line(`M-9 26q4 4 8 0`,2.4, shade(sk,.6)));
    s.push(part(limbD([[-9*flip,10],[-17*flip,20]],[9,8]), sk, {sw:3.4, dx:-2,dy:-2, hl:false}));
  } else if(type==='fist'){
    s.push(part(`M-14 -2Q-17 16 -13 26Q-8 34 2 33Q13 32 14 21Q15 8 12 -2Z`, sk, {sw:3.6, dx:-3,dy:-3, hl:false}));
    s.push(line(`M-11 21q5 4 10 2q5 3 10 -1`, 2.6, shade(sk,.6)));
  } else {
    s.push(part(palm, sk, {sw:3.6, dx:-3, dy:-3, hl:false}));
    s.push(line(`M-6 27v9M1 28v9M7 26v8`, 2.4, shade(sk,.6)));
    s.push(part(limbD([[-11*flip,8],[-15*flip,24]],[8.5,7.5]), sk, {sw:3.4, dx:-2,dy:-2, hl:false}));
  }
  return `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})">${s.join('')}</g>`;
}

/* ------------------------------------------------------------------ */
/*  POSES: per arm [shoulder deg, elbow deg, hand type, hand twist]   */
/*  angles measured from straight down; + = away from body             */
/* ------------------------------------------------------------------ */
const POSE = {
  idle:  {L:[14,-12,'relax'],  R:[14,-12,'relax']},
  wave:  {L:[14,-12,'relax'],    R:[140,30,'open']},
  phone: {L:[14,-118,'fist'],  R:[14,-12,'relax']},
  hips:  {L:[36,-80,'fist'],   R:[36,-80,'fist']},
  point: {L:[14,-12,'relax'],    R:[82,6,'point']},
  shrug: {L:[26,96,'open'],    R:[26,96,'open']},
  cross: {L:[18,-128,'fist'],  R:[22,-122,'fist']},
  heart: {L:[12,-140,'fist'],  R:[14,-136,'fist']},
  think: {L:[16,-120,'fist'],  R:[20,-150,'point']},
  face:  {L:[20,-160,'open'],  R:[20,-160,'open']},
  hold:  {L:[14,-122,'fist'],  R:[14,-122,'fist']},
  lap:   {L:[12,-78,'relax'],  R:[18,-70,'relax']},
};

/* ------------------------------------------------------------------ */
/*  BODY GEOMETRY                                                      */
/* ------------------------------------------------------------------ */
const ADULT = 1.2;   // body length vs head: young-adult proportions
function geo(c, t){
  const h = c.h*ADULT, b = c.build*1.05, n = 1 - t*0.16;
  return {
    h, b, t, ox: t*10,
    headCY: -470*h - 118, neckT: -470*h - 40, neckB: -470*h,
    shY: -470*h, shW: 72*b*n, chY: -420*h, waY: -330*h, waW: 52*b*n, hipY: -282*h, hipW: 60*b*n,
    crY: -262*h, knY: -150*h, anY: -40,
    legX: 26*b*n,
  };
}
function torsoD(G, y0, y1, w0, wm, w1, ym, ox=G.ox){
  return `M${f1(ox-w0+14)} ${f1(y0)}Q${f1(ox-w0-6)} ${f1(y0+2)} ${f1(ox-w0-4)} ${f1(y0+34)}`+
    `Q${f1(ox-wm-4)} ${f1(ym)} ${f1(ox-w1)} ${f1(y1-10)}Q${f1(ox-w1)} ${f1(y1)} ${f1(ox-w1+12)} ${f1(y1)}`+
    `H${f1(ox+w1-12)}Q${f1(ox+w1)} ${f1(y1)} ${f1(ox+w1)} ${f1(y1-10)}`+
    `Q${f1(ox+wm+4)} ${f1(ym)} ${f1(ox+w0+4)} ${f1(y0+34)}Q${f1(ox+w0+6)} ${f1(y0+2)} ${f1(ox+w0-14)} ${f1(y0)}Z`;
}

/* ARM: returns svg; sleeve colours from outfit */
function arm(c, G, side, pose, view){
  const P = (POSE[pose]||POSE.idle)[side];
  const dir = side==='L' ? -1 : 1;
  const sx = G.ox + dir*(G.shW - 12), sy = G.shY + 14;
  const L1 = 112*G.h, L2 = 102*G.h;
  const a1 = P[0]*R, a2 = (P[0]+P[1])*R;
  const ex = sx + dir*Math.sin(a1)*L1, ey = sy + Math.cos(a1)*L1;
  const wx = ex + dir*Math.sin(a2)*L2, wy = ey + Math.cos(a2)*L2;
  const handAng = -dir*(P[0]+P[1]) ;
  const F = FIT[c.outfit], s = [];
  const b = G.b;
  let sleeve, sleeveS, cuff = null, forearmSkin = false, wide = false;
  switch(c.outfit){
    case 'noah':   sleeve = F.jacket; cuff = F.top; break;
    case 'mia': sleeve = F.jacket; forearmSkin = true; break;
    case 'kojo':  sleeve = F.sleeve; cuff = F.trim; break;
    case 'kemi':  sleeve = F.jacket; cuff = F.top; break;
    case 'mum':   sleeve = 'url(#ankara)'; sleeveS = 'url(#ankaraD)'; wide = true; break;
  }
  if(c.outfit==='kemi'){ // puffy sleeves
    s.push(part(limbD([[sx,sy],[ex,ey],[wx,wy]],[50*b,44*b,38*b]), sleeve, {extra:`<rect x="-400" y="-900" width="800" height="900" fill="url(#quilt)"/>`}));
  } else if(wide){
    const mx = (ex+wx)/2, my = (ey+wy)/2;
    s.push(part(limbD([[sx,sy],[ex,ey],[mx,my]],[44*b,46*b,64*b]), sleeve, {shade:sleeveS}));
    s.push(part(limbD([[mx,my],[wx,wy]],[20*b,18*b]), c.skin));
  } else if(forearmSkin){
    const mx = ex + (wx-ex)*0.32, my = ey + (wy-ey)*0.32;
    s.push(part(limbD([[ex,ey],[wx,wy]],[25*b,21*b]), c.skin));
    s.push(part(limbD([[sx,sy],[ex,ey],[mx,my]],[44*b,40*b,38*b]), sleeve));
    s.push(line(`M${ex-14} ${ey+4}q8 8 18 2`, 2.5, shade(sleeve,.65)));
  } else {
    s.push(part(limbD([[sx,sy],[ex,ey],[wx,wy]],[40*b,34*b,30*b]), sleeve, {extra: c.outfit==='noah'?`<rect x="-600" y="-900" width="1200" height="1000" fill="url(#knit)" opacity=".0"/>`:''}));
    s.push(line(`M${f1(ex - dir*6)} ${f1(ey-8)}q${dir*6} 10 ${dir*-4} 18`, 2.5, shade(sleeve,.62)));
  }
  if(cuff){
    const cx2 = ex + (wx-ex)*0.9, cy2 = ey + (wy-ey)*0.9;
    s.push(part(limbD([[cx2,cy2],[wx,wy]],[30*b,28*b]), cuff, {sw:3.6, dx:-3, dy:-3, hl:false}));
  }
  s.push(hand(c, wx, wy, handAng, P[2], dir));
  if(pose==='phone' && side==='L'){
    s.push(`<g transform="translate(${f1(wx+dir*4)},${f1(wy-22)}) rotate(${-dir*8})"><rect x="-13" y="-30" width="28" height="50" rx="7" fill="${c.outfit==='kemi'?'#FF6FAE':'#2A2840'}" stroke="${INK}" stroke-width="4"/><rect x="-9" y="-25" width="20" height="38" rx="3" fill="#8FD3FF" opacity=".9"/></g>`);
  }
  return s.join('');
}

const SEAT = 222;    // bench height in rig units (~0.45 m)
function legsSit(c, G, view, drop){
  const F = FIT[c.outfit], s = [], b = G.b;
  const wide = c.outfit==='mia', cargo = c.outfit==='kemi' || c.outfit==='noah';
  const hipY = -SEAT;
  const W = wide ? [52*b,50*b,62*b] : [46*b,38*b,30*b];
  const feet = [];
  [1,-1].forEach(d=>{                       // far leg first
    const hip = [G.ox + d*12, hipY + 4];
    const knee = [G.ox + 150*G.h*0.92 + d*8, hipY + 10 - (d>0?8:0)];
    const ank = [knee[0] + 10, wide ? -24 : G.anY];
    const P = [hip, knee, ank];
    s.push(part(limbD(P, W), d>0 ? shade(F.pants,.86) : F.pants, {extra:`<rect x="-500" y="-800" width="1000" height="800" fill="url(#denim)"/>`}));
    s.push(line(`M${knee[0]-26} ${knee[1]-14}q14 4 22 18`, 2.4, shade(F.pants,.6)));
    if(cargo && d<0){ const px = (hip[0]+knee[0])/2; s.push(part(`M${px-18} ${hipY+4}h34v26q0 6 -6 6h-22q-6 0 -6 -6Z`, shade(F.pants,1.08), {sw:3.4, dx:-3, dy:-3, hl:false})); }
    feet.push([ank[0], d]);
  });
  s.push(part(`M${G.ox-G.hipW} ${G.waY+drop+4}H${G.ox+G.hipW}Q${G.ox+G.hipW+30} ${hipY-10} ${G.ox+G.hipW+40} ${hipY+30}H${G.ox-G.hipW+6}Q${G.ox-G.hipW-6} ${hipY+10} ${G.ox-G.hipW} ${G.waY+drop+4}Z`, F.pants, {extra:`<rect x="-500" y="-800" width="1000" height="800" fill="url(#denim)"/>`}));
  feet.forEach(([x, d])=>{
    const hi = c.outfit==='kojo' ? 20 : 0, plat = c.outfit==='mia' ? 8 : 0;
    s.push(part(`M${x-34} 0Q${x-36} ${-14-plat} ${x-24} ${-14-plat}H${x+44}Q${x+52} ${-14-plat} ${x+48} 0Z`, F.sole, {sw:4, dx:-3, dy:-3, hl:false}));
    s.push(part(`M${x-30} ${-2-plat}Q${x-34} ${-34-hi} ${x-14} ${-40-hi}H${x+4}Q${x+16} ${-30} ${x+40} ${-22}Q${x+48} ${-14} ${x+44} ${-2-plat}Z`, d>0 ? shade(F.shoe,.9) : F.shoe,
      {extra: (F.accent? `<path d="M${x-22} ${-14-plat}Q${x} ${-30-plat} ${x+30} ${-18-plat}" fill="none" stroke="${F.accent}" stroke-width="6" stroke-linecap="round"/>`:'')}));
  });
  return s.join('');
}
function legs(c, G, view){
  const F = FIT[c.outfit], s = [], t = G.t, b = G.b;
  if(c.outfit==='mum'){
    // wrapper skirt to ankles + slippers
    [-1,1].forEach(d=>{ const x = G.ox + d*G.legX*0.9 + t*16;
      s.push(part(`M${x-24} -2Q${x-26} -26 ${x-6} -28H${x+16}Q${x+34} -24 ${x+32} -2Z`, F.shoe, {sw:4}));
    });
    const sk = `M${G.ox-G.waW-4} ${G.waY}Q${G.ox-G.hipW-26} ${G.hipY+40} ${G.ox-G.hipW-30} -26Q${G.ox} -16 ${G.ox+G.hipW+30} -26Q${G.ox+G.hipW+26} ${G.hipY+40} ${G.ox+G.waW+4} ${G.waY}Z`;
    s.push(part(sk, F.skirt, {shade:F.skirtS, extra: line(`M${G.ox+G.waW-6} ${G.waY+10}Q${G.ox+20} ${G.hipY+90} ${G.ox+36} -24`, 4, '#0A5A45')}));
    return s.join('');
  }
  const wide = c.outfit==='mia', baggy = c.outfit==='kojo', cargo = c.outfit==='kemi' || c.outfit==='noah';
  [-1,1].forEach(d=>{
    const x0 = G.ox + d*G.legX, x1 = x0 + d*(wide?10:4) + t*6;
    const kx = (x0+x1)/2 + (baggy?d*3:0);
    const W = wide ? [46*b,48*b,64*b] : baggy ? [44*b,42*b,40*b] : [40*b,32*b,28*b];
    const yA = wide ? -22 : G.anY;
    const P = [[x0, G.hipY-6],[kx, G.knY],[x1, yA]];
    s.push(part(limbD(P, W), F.pants, {extra:`<rect x="-500" y="-800" width="1000" height="800" fill="url(#denim)"/>`}));
    // seams / folds
    s.push(line(`M${kx-d*8} ${G.knY-30}q${-d*6} 14 ${d*2} 26`, 2.4, shade(F.pants,.6)));
    if(cargo){ const py = G.knY - 40; s.push(part(`M${x0+d*12-14} ${py}h28v40q0 6 -6 6h-16q-6 0 -6 -6Z`, shade(F.pants,1.08), {sw:3.4, dx:-3, dy:-3, hl:false, extra: line(`M${x0+d*12-14} ${py+10}h28`,2.4,shade(F.pants,.6))})); }
    if(baggy) s.push(part(limbD([[x1, yA-30],[x1, yA+4]],[44*b,44*b]), shade(F.pants,1.12), {sw:3.6,dx:-3,dy:-3,hl:false}));
  });
  // pelvis / waistband
  s.push(part(`M${G.ox-G.hipW} ${G.waY+4}H${G.ox+G.hipW}L${G.ox+G.hipW+2} ${G.crY+8}Q${G.ox} ${G.crY+24} ${G.ox-G.hipW-2} ${G.crY+8}Z`, F.pants, {extra:`<rect x="-500" y="-800" width="1000" height="800" fill="url(#denim)"/>`}));
  // shoes
  [-1,1].forEach(d=>{
    const x = G.ox + d*G.legX + d*(wide?10:4) + t*14;
    const hi = c.outfit==='kojo' ? 20 : 0, plat = c.outfit==='mia' ? 8 : 0;
    const toe = view==='front' ? 0 : 1;
    const S = toe
      ? `M${x-30} ${-2-plat}Q${x-34} ${-34-hi} ${x-14} ${-40-hi}H${x+4}Q${x+16} ${-30} ${x+40} ${-22}Q${x+48} ${-14} ${x+44} ${-2-plat}Z`
      : `M${x-27} ${-2-plat}Q${x-31} ${-34-hi} ${x-12} ${-40-hi}H${x+12}Q${x+31} ${-34-hi} ${x+27} ${-2-plat}Z`;
    s.push(part(`M${x-34} 0Q${x-36} ${-14-plat} ${x-24} ${-14-plat}H${x+(toe?44:24)}Q${x+(toe?52:36)} ${-14-plat} ${x+(toe?48:34)} 0Z`, F.sole, {sw:4, dx:-3, dy:-3, hl:false}));
    s.push(part(S, F.shoe, {extra: (F.accent? `<path d="M${x-22} ${-14-plat}Q${x} ${-30-plat} ${x+30} ${-18-plat}" fill="none" stroke="${F.accent}" stroke-width="6" stroke-linecap="round"/>`:'') + line(`M${x-10} ${-36-hi}l12 5m-14 4l12 5`, 2.6, shade(F.shoe,.55))}));
  });
  return s.join('');
}

/* ------------------------------------------------------------------ */
/*  TORSO + OUTFITS                                                    */
/* ------------------------------------------------------------------ */
function torso(c, G, view){
  const F = FIT[c.outfit], s = [], t = G.t, ox = G.ox;
  const cxm = ox + t*20; // front centre line in 3/4
  const base = (pad=0, y1=G.hipY+10) => torsoD(G, G.shY-4, y1, G.shW+pad, G.waW+pad, G.hipW+pad*0.8, G.waY);
  // neck
  s.push(part(`M${cxm-20} ${G.neckT}L${cxm-22} ${G.neckB+10}H${cxm+22}L${cxm+20} ${G.neckT}Z`, c.skin, {shade:shade(c.skin,.72), sw:4}));
  switch(c.outfit){
  case 'noah': {
    // hoodie (inner) — hem shows below jacket
    s.push(part(base(0, G.hipY+18), F.top, {extra:`<rect x="-500" y="-900" width="1000" height="900" fill="url(#knit)"/>`}));
    s.push(part(`M${ox-G.hipW+2} ${G.hipY-8}H${ox+G.hipW-2}V${G.hipY+18}H${ox-G.hipW+2}Z`, shade(F.top,.92), {sw:4, hl:false}));
    // trucker jacket, cropped at waist, open
    const jy = G.waY + 30;
    s.push(part(torsoD(G, G.shY-6, jy, G.shW+5, G.waW+7, G.waW+10, G.waY-30), F.jacket, {extra:
      `<rect x="${ox-G.shW-10}" y="${jy-20}" width="${G.shW*2+20}" height="20" fill="${shade(F.jacket,.82)}"/>`+
      line(`M${ox-G.shW+6} ${G.chY-6}h${G.shW-14}M${cxm+12} ${G.chY-6}h${G.shW-18}`, 3, shade(F.jacket,.6))}));
    // opening showing hoodie
    s.push(part(`M${cxm-26} ${G.shY-4}L${cxm-20} ${jy+2}H${cxm+20}L${cxm+26} ${G.shY-4}Z`, F.top, {sw:4, extra:`<rect x="-500" y="-900" width="1000" height="900" fill="url(#knit)"/>`}));
    // chest pockets with flaps + buttons
    [[-1],[1]].forEach(([d])=>{ const px = cxm + d*48 - (d>0?t*16:0);
      s.push(part(`M${px-18} ${G.chY-2}h36v30q0 4 -4 4h-28q-4 0 -4 -4Z`, shade(F.jacket,1.06), {sw:3.4, dx:-2, dy:-2, hl:false}));
      s.push(part(`M${px-20} ${G.chY-6}h40l-4 14h-32Z`, shade(F.jacket,.92), {sw:3.4, dx:-2, dy:-2, hl:false}));
      s.push(dot(px, G.chY+4, 3.5, '#E7D3B8')); });
    // hood bunched + strings
    s.push(part(`M${cxm-46} ${G.shY-14}Q${cxm} ${G.shY+30} ${cxm+46} ${G.shY-14}Q${cxm+56} ${G.shY+4} ${cxm+30} ${G.shY+20}Q${cxm} ${G.shY+36} ${cxm-30} ${G.shY+20}Q${cxm-56} ${G.shY+4} ${cxm-46} ${G.shY-14}Z`, shade(F.top,.95), {sw:4}));
    s.push(line(`M${cxm-12} ${G.shY+22}q-4 30 -2 58M${cxm+12} ${G.shY+22}q4 30 2 52`, 5, F.strings));
    s.push(dot(cxm-14, G.shY+82, 5.5, F.strings)+dot(cxm+14, G.shY+76, 5.5, F.strings));
    // sherpa collar
    [-1,1].forEach(d=> s.push(part(`M${cxm+d*30} ${G.shY-10}Q${cxm+d*62} ${G.shY-20} ${cxm+d*78} ${G.shY+6}Q${cxm+d*58} ${G.shY+30} ${cxm+d*34} ${G.shY+40}Q${cxm+d*42} ${G.shY+12} ${cxm+d*30} ${G.shY-10}Z`, F.collar, {sw:4, extra: dot(cxm+d*50, G.shY+8, 3,'#E2D6BE')+dot(cxm+d*60,G.shY+18,3,'#E2D6BE')+dot(cxm+d*44,G.shY+24,3,'#E2D6BE')})));
    // chain
    s.push(`<path d="M${cxm-24} ${G.shY+14}Q${cxm} ${G.shY+58} ${cxm+24} ${G.shY+14}" fill="none" stroke="${INK}" stroke-width="6"/><path d="M${cxm-24} ${G.shY+14}Q${cxm} ${G.shY+58} ${cxm+24} ${G.shY+14}" fill="none" stroke="${F.chain}" stroke-width="3" stroke-dasharray="4 2"/>`);
    break; }
  case 'mia': {
    // fitted ribbed top
    s.push(part(base(-6, G.waY+40), F.top, {extra: Array.from({length:12},(_,i)=>line(`M${ox-60+i*11} ${G.shY}v200`,1.5,'#000','opacity=".06"')).join('')}));
    // oversized blazer: open, long, strong shoulders
    const by = G.hipY + 40;
    s.push(part(torsoD(G, G.shY-8, by, G.shW+14, G.waW+16, G.hipW+18, G.waY), F.jacket, {extra: line(`M${ox-G.shW+10} ${G.hipY-10}h30M${ox+G.shW-40} ${G.hipY-10}h30`,3,shade(F.jacket,.6))}));
    // opening
    s.push(part(`M${cxm-30} ${G.shY-6}L${cxm-24} ${G.waY+30}L${cxm-36} ${by+2}H${cxm+36}L${cxm+24} ${G.waY+30}L${cxm+30} ${G.shY-6}Z`, F.top, {sw:4}));
    // waist band of jeans showing
    s.push(part(`M${cxm-26} ${G.waY+30}H${cxm+26}L${cxm+34} ${by+2}H${cxm-34}Z`, F.pants, {sw:3.6, hl:false, extra:`<rect x="-500" y="-800" width="1000" height="800" fill="url(#denim)"/>`}));
    // lapels
    [-1,1].forEach(d=> s.push(part(`M${cxm+d*30} ${G.shY-8}L${cxm+d*52} ${G.shY+12}L${cxm+d*40} ${G.shY+28}L${cxm+d*50} ${G.shY+40}L${cxm+d*25} ${G.waY+20}Z`, shade(F.jacket,.9), {sw:3.8})));
    s.push(dot(cxm-46, G.waY+10, 5, '#F2E8FF')+line(`M${cxm-46} ${G.waY+10}m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0`,3));
    // necklace
    s.push(`<path d="M${cxm-18} ${G.shY-2}Q${cxm} ${G.shY+30} ${cxm+18} ${G.shY-2}" fill="none" stroke="${F.gold}" stroke-width="3"/>`+dot(cxm, G.shY+18, 5, F.gold));
    // crossbody strap + bag
    s.push(`<path d="M${ox-G.shW+6} ${G.shY+2}L${ox+G.hipW+8} ${G.hipY-8}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${ox-G.shW+6} ${G.shY+2}L${ox+G.hipW+8} ${G.hipY-8}" stroke="${F.bag}" stroke-width="5" stroke-linecap="round"/>`);
    s.push(part(`M${ox+G.hipW-22} ${G.hipY-18}h52q6 0 6 6v34q0 6 -6 6h-52q-6 0 -6 -6v-34q0 -6 6 -6Z`, F.bag, {sw:4, extra: line(`M${ox+G.hipW-28} ${G.hipY-2}h64`,3,shade(F.bag,.6))+dot(ox+G.hipW+4, G.hipY+2, 4, F.gold)}));
    break; }
  case 'kojo': {
    s.push(part(base(0), F.top));
    const jy = G.hipY + 6;
    s.push(part(torsoD(G, G.shY-6, jy, G.shW+6, G.waW+10, G.hipW+6, G.waY), F.jacket, {extra:
      `<rect x="${ox-G.hipW-10}" y="${jy-24}" width="${G.hipW*2+20}" height="24" fill="${F.trim}"/>`+
      line(`M${ox-G.hipW-10} ${jy-16}h${G.hipW*2+20}M${ox-G.hipW-10} ${jy-8}h${G.hipW*2+20}`,3,'#FFF4DC')}));
    s.push(part(`M${cxm-24} ${G.shY-4}L${cxm-20} ${jy-24}H${cxm+20}L${cxm+24} ${G.shY-4}Z`, F.top, {sw:4}));
    // snaps
    [0,1,2,3].forEach(i=> s.push(dot(cxm+26, G.shY+30+i*42, 4.5, '#FFF4DC')+`<circle cx="${cxm+26}" cy="${G.shY+30+i*42}" r="4.5" fill="none" stroke="${INK}" stroke-width="2.5"/>`));
    // star patch
    s.push(`<path transform="translate(${cxm-44},${G.chY+16}) scale(1.5)" d="M0 -14L4 -4L15 -4L6 3L9 14L0 7L-9 14L-6 3L-15 -4L-4 -4Z" fill="#FFF4DC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path transform="translate(${cxm-44},${G.chY+16}) scale(.85)" d="M0 -14L4 -4L15 -4L6 3L9 14L0 7L-9 14L-6 3L-15 -4L-4 -4Z" fill="${F.trim}"/>`);
    // ribbed collar
    s.push(part(`M${cxm-40} ${G.shY-12}Q${cxm} ${G.shY+26} ${cxm+40} ${G.shY-12}L${cxm+32} ${G.shY+4}Q${cxm} ${G.shY+38} ${cxm-32} ${G.shY+4}Z`, F.trim, {sw:4, extra: line(`M${cxm-36} ${G.shY-4}Q${cxm} ${G.shY+30} ${cxm+36} ${G.shY-4}`,2.5,'#FFF4DC')}));
    // chain
    s.push(`<path d="M${cxm-22} ${G.shY+6}Q${cxm} ${G.shY+70} ${cxm+22} ${G.shY+6}" fill="none" stroke="${INK}" stroke-width="7"/><path d="M${cxm-22} ${G.shY+6}Q${cxm} ${G.shY+70} ${cxm+22} ${G.shY+6}" fill="none" stroke="${F.gold}" stroke-width="4"/>`+dot(cxm, G.shY+40, 7, F.gold)+`<circle cx="${cxm}" cy="${G.shY+40}" r="7" fill="none" stroke="${INK}" stroke-width="2.5"/>`);
    break; }
  case 'kemi': {
    s.push(part(base(-8, G.waY+16), F.top));
    // bare midriff
    s.push(part(`M${ox-G.waW+2} ${G.waY+10}H${ox+G.waW-2}L${ox+G.hipW-2} ${G.hipY-4}H${ox-G.hipW+2}Z`, c.skin, {sw:4}));
    // cropped puffer
    const jy = G.waY - 6;
    s.push(part(torsoD(G, G.shY-10, jy, G.shW+16, G.waW+22, G.waW+22, G.chY+20), F.jacket, {extra:`<rect x="-500" y="-900" width="1000" height="900" fill="url(#quilt)"/>`}));
    s.push(part(`M${cxm-22} ${G.shY-4}L${cxm-16} ${jy}H${cxm+16}L${cxm+22} ${G.shY-4}Z`, F.top, {sw:4}));
    s.push(part(`M${cxm-44} ${G.shY-16}Q${cxm} ${G.shY+10} ${cxm+44} ${G.shY-16}L${cxm+46} ${G.shY+8}Q${cxm} ${G.shY+30} ${cxm-46} ${G.shY+8}Z`, shade(F.jacket,1.08), {sw:4}));
    s.push(line(`M${cxm+20} ${G.shY+10}V${jy}`, 3, shade(F.jacket,.6)));
    // belly chain
    s.push(`<path d="M${ox-G.waW-2} ${G.hipY-14}Q${ox} ${G.hipY+2} ${ox+G.waW+2} ${G.hipY-14}" fill="none" stroke="${F.gold}" stroke-width="3" stroke-dasharray="3 3"/>`);
    break; }
  case 'mum': {
    // buba blouse: loose, to hips, wide neck
    s.push(part(torsoD(G, G.shY-6, G.hipY+30, G.shW+8, G.waW+20, G.hipW+26, G.waY), F.top, {shade:F.topS}));
    s.push(part(`M${cxm-34} ${G.shY-6}Q${cxm} ${G.shY+34} ${cxm+34} ${G.shY-6}Z`, c.skin, {sw:4, shade:shade(c.skin,.75)}));
    // coral bead necklace
    for(let i=0;i<11;i++){ const a = (200 + i*14)*R; const bx = cxm + Math.cos(a)*-34, by = G.shY + 2 + Math.sin(a)*-34 + 0; }
    const bead = (x,y,r)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${F.beads}" stroke="${INK}" stroke-width="2.5"/>`;
    for(let i=0;i<9;i++){ const u2 = i/8; const bx = cxm - 34 + u2*68, by = G.shY + Math.sin(u2*Math.PI)*34 + 2; s.push(bead(bx,by,6)); }
    for(let i=0;i<7;i++){ const u2 = i/6; const bx = cxm - 26 + u2*52, by = G.shY + Math.sin(u2*Math.PI)*50 + 12; s.push(bead(bx,by,5)); }
    // waist tie of wrapper
    s.push(part(`M${ox-G.waW-14} ${G.hipY+18}Q${ox} ${G.hipY+30} ${ox+G.waW+14} ${G.hipY+18}L${ox+G.waW+16} ${G.hipY+38}Q${ox} ${G.hipY+50} ${ox-G.waW-16} ${G.hipY+38}Z`, '#0A5A45', {sw:4}));
    break; }
  }
  return s.join('');
}

/* ------------------------------------------------------------------ */
/*  HAIR / HEADWEAR                                                    */
/* ------------------------------------------------------------------ */
function cloud(px, py, rx, ry, n, amp, rot=0){
  const P = [];
  for(let i=0;i<n;i++){
    const a = Math.PI*2*i/n + rot, a2 = Math.PI*2*(i+0.5)/n + rot;
    P.push([px+Math.cos(a)*rx, py+Math.sin(a)*ry]);
    P.push([px+Math.cos(a2)*(rx+amp), py+Math.sin(a2)*(ry+amp)]);
  }
  return cr(P, true);
}
function hairBack(c, cx, cy, t){
  const H = c.hair, hl = shade(c.hair, 1.35);
  if(c.outfit==='mia'){
    const px = cx - t*20, py = cy - 116;
    let curls = '';
    for(let i=0;i<26;i++){ const a = i*2.39, r = 18 + (i*7)%60; const x = px + Math.cos(a)*r*1.2, y = py + Math.sin(a)*r*0.85;
      curls += `<path d="M${f1(x-7)} ${f1(y+2)}q7 -10 14 0" fill="none" stroke="${i%3?'#3B2A24':'#5A4038'}" stroke-width="3" stroke-linecap="round"/>`; }
    return part(cloud(px, py, 98, 76, 15, 11), H, {shade:shade(H,.7), hlo:.08, extra: curls});
  }
  if(c.outfit==='kemi'){
    let s = '';
    for(let i=0;i<9;i++){
      const x = cx - 74 + i*18.5 - t*16, len = 230 + (i%3)*20;
      const d = limbD([[x, cy-30],[x + (i-4)*4, cy+len*0.5],[x + (i-4)*6, cy+len]],[17,15,13]);
      s += part(d, H, {shade:shade(H,.8), dx:-3, dy:-2, sw:3.5, extra: Array.from({length:14},(_,k)=>line(`M${x-8} ${cy+k*24}l14 10`,2,'#000','opacity=".25"')).join('')});
      s += `<rect x="${x + (i-4)*6 - 7}" y="${cy+len-10}" width="14" height="12" rx="3" fill="#F2B705" stroke="${INK}" stroke-width="3"/>`;
    }
    return s;
  }
  if(c.outfit==='mum'){
    return '';
  }
  return '';
}

function hairFront(c, cx, cy, t){
  const H = c.hair, F = FIT[c.outfit], hl = shade(H, 1.4), out = [];
  const fx = cx + t*20;
  if(c.outfit==='noah'){
    // curls under beanie
    const curls = [[-60,-36,15],[-40,-48,16],[-16,-54,16],[10,-54,16],[34,-50,15],[56,-38,14],[-70,-12,13],[70,-14,13],[-66,8,11]];
    curls.forEach(([x,y,r])=> out.push(part(ell(cx+x+t*12, cy+y, r, r*0.9), H, {shade:shade(H,.8), dx:-3, dy:-3, sw:3.6, extra:`<path d="M${cx+x+t*12-6} ${cy+y-2}q5 -6 10 0" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round"/>`})));
    if(c.noHat){ out.push(part(cloud(cx+t*8, cy-58, 70, 34, 10, 9), H, {shade:shade(H,.8), sw:4})); }
    else {
    // slouchy beanie
    const tilt = -6 + t*4;
    const bd = `M${cx-84} ${cy-38}Q${cx-92} ${cy-150} ${cx+6} ${cy-152}Q${cx+64} ${cy-152} ${cx+88} ${cy-104}Q${cx+100} ${cy-74} ${cx+84} ${cy-38}Z`;
    let ribs=''; for(let i=-5;i<=5;i++) ribs += line(`M${cx+i*16} ${cy-40}Q${cx+i*14} ${cy-96} ${cx+i*9} ${cy-146}`, 2.4, shade(F.hat,.72));
    out.push(`<g transform="translate(${cx},${cy-34}) scale(.84) translate(${-cx},${-(cy-34)}) rotate(${tilt} ${cx} ${cy-70})">${part(bd, F.hat, {extra:ribs})}
      ${part(`M${cx-90} ${cy-62}h180q8 0 8 9v20q0 9 -9 9h-178q-9 0 -9 -9v-20q0 -9 8 -9Z`, shade(F.hat,.94), {extra: Array.from({length:14},(_,i)=>line(`M${cx-82+i*12.6} ${cy-58}v22`,2.4,shade(F.hat,.7))).join('')})}
      <g transform="translate(${cx+30+t*22},${cy-56})"><rect x="0" y="0" width="34" height="18" rx="4" fill="#1C1730"/><path d="M8 13l5 -8l5 6l3 -3l5 5" fill="none" stroke="#FF5A4F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g></g>`);
    }
  }
  if(c.outfit==='mia'){
    // hairline + edges
    out.push(part(`M${cx-68} ${cy+4}Q${cx-74} ${cy-74} ${fx} ${cy-84}Q${cx+74} ${cy-76} ${cx+68} ${cy+4}Q${cx+60} ${cy-44} ${fx+6} ${cy-56}Q${cx-56} ${cy-48} ${cx-68} ${cy+4}Z`, H, {shade:shade(H,.9), sw:4}));
    out.push(line(`M${fx-30} ${cy-54}q6 -6 12 0q6 6 12 0`, 2.5, '#3A2620'));
    // curly tendrils at temples
    [[-64,1],[66,-1]].forEach(([x,d])=> out.push(`<path d="M${cx+x} ${cy-30}c${-d*10} 10 ${d*8} 18 ${-d*2} 28c${-d*10} 10 ${d*8} 18 ${-d*2} 28" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${cx+x} ${cy-30}c${-d*10} 10 ${d*8} 18 ${-d*2} 28c${-d*10} 10 ${d*8} 18 ${-d*2} 28" fill="none" stroke="${H}" stroke-width="5" stroke-linecap="round"/>`));
    // silk scarf band with bow
    out.push(part(`M${cx-74} ${cy-44}Q${fx} ${cy-108} ${cx+74} ${cy-46}L${cx+70} ${cy-26}Q${fx} ${cy-88} ${cx-70} ${cy-24}Z`, F.scarf, {extra: line(`M${cx-60} ${cy-38}Q${fx} ${cy-92} ${cx+60} ${cy-40}`,2.5,shade(F.scarf,1.4))}));
    const bx = cx + 74 - t*20, by = cy - 46;
    out.push(part(`M${bx} ${by}q30 -30 44 -6q-14 22 -44 6Z`, F.scarf, {sw:4}));
    out.push(part(`M${bx} ${by}q-22 -32 -40 -14q8 24 40 14Z`, F.scarf, {sw:4}));
    out.push(part(`M${bx} ${by}q16 16 12 34l-12 -2q2 -16 0 -30Z`, shade(F.scarf,.9), {sw:4}));
    out.push(part(ell(bx, by, 8, 7), shade(F.scarf,.85), {sw:4, hl:false}));
  }
  if(c.outfit==='kojo'){
    out.push(part(`M${cx-66} ${cy+6}Q${cx-72} ${cy-56} ${cx-58} ${cy-66}H${cx+58}Q${cx+72} ${cy-56} ${cx+66} ${cy+6}Q${cx+60} ${cy-26} ${cx+52} ${cy-40}H${cx-52}Q${cx-60} ${cy-26} ${cx-66} ${cy+6}Z`, H, {shade:shade(H,.8), sw:4}));
    // bucket hat
    if(!c.noHat){
    out.push(part(`M${cx-118} ${cy-40}Q${cx} ${cy-82} ${cx+118} ${cy-40}Q${cx+126} ${cy-16} ${cx+104} ${cy-14}Q${cx} ${cy-44} ${cx-104} ${cy-14}Q${cx-126} ${cy-16} ${cx-118} ${cy-40}Z`, shade(F.hat,.92), {extra: line(`M${cx-100} ${cy-28}Q${cx} ${cy-60} ${cx+100} ${cy-28}`,2,'#fff','stroke-dasharray="5 5" opacity=".5"')}));
    out.push(part(`M${cx-76} ${cy-46}Q${cx-76} ${cy-136} ${cx} ${cy-138}Q${cx+76} ${cy-136} ${cx+76} ${cy-46}Q${cx} ${cy-64} ${cx-76} ${cy-46}Z`, F.hat, {extra: line(`M${cx-74} ${cy-66}Q${cx} ${cy-84} ${cx+74} ${cy-66}`, 4, shade(F.hat,.62))+line(`M${cx-72} ${cy-80}Q${cx} ${cy-98} ${cx+72} ${cy-80}`,2,'#fff','stroke-dasharray="5 5" opacity=".45"')}));
    { const hat = out.splice(-2).join(''); out.push(`<g transform="translate(${cx},${cy-30}) scale(.9) translate(${-cx},${-(cy-30)})">${hat}</g>`); }
    }
  }
  if(c.outfit==='kemi'){
    // centre-part hairline with braids framing face
    out.push(part(`M${cx-72} ${cy+30}Q${cx-80} ${cy-82} ${fx+4} ${cy-86}Q${cx+80} ${cy-80} ${cx+72} ${cy+30}Q${cx+66} ${cy-40} ${fx+6} ${cy-58}Q${cx-60} ${cy-42} ${cx-72} ${cy+30}Z`, H, {shade:shade(H,.85), sw:4, extra: Array.from({length:8},(_,i)=>line(`M${cx-60+i*16} ${cy-80}Q${cx-62+i*17} ${cy-40} ${cx-64+i*18} ${cy+20}`,2.4,'#000','opacity=".3"')).join('')}));
    out.push(line(`M${fx+4} ${cy-86}L${fx+6} ${cy-58}`, 3, shade(c.skin,.9)));
    [[-72,-1],[70,1]].forEach(([x,d])=>{
      for(let k=0;k<2;k++){ const xx = cx + x + k*d*-12 - t*8;
        out.push(part(limbD([[xx, cy-10],[xx+d*6, cy+90],[xx+d*4, cy+190]],[15,14,12]), H, {shade:shade(H,.8), dx:-2, dy:-2, sw:3.5, extra: Array.from({length:9},(_,j)=>line(`M${xx-7} ${cy+j*22}l12 9`,2,'#000','opacity=".28"')).join('')}));
        out.push(`<rect x="${xx+d*4-7}" y="${cy+184}" width="14" height="12" rx="3" fill="#F2B705" stroke="${INK}" stroke-width="3"/>`);
      }
    });
    // sunglasses pushed up on head
    out.push(`<g transform="translate(${fx},${cy-64}) scale(.9)"><path d="M-62 0h124" stroke="${INK}" stroke-width="5"/>${[-30,30].map(x=>`<path d="M${x-26} -6h52q2 20 -16 24h-20q-18 -4 -16 -24Z" fill="${F.shades}" stroke="${INK}" stroke-width="4"/><path d="M${x-18} -2l10 0" stroke="#FF6FAE" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`);
  }
  if(c.outfit==='mum'){
    // sculpted gele: pleated fan crown + wrapped band
    const px = cx - t*10;
    let pleatsD = ''; const N = 9;
    const pts = [];
    for(let k=0;k<=N;k++){ const a = (200 + k*(140/N))*R; pts.push([px + Math.cos(a)*150, cy - 70 + Math.sin(a)*120]); }
    const fan = `M${px-70} ${cy-50}` + pts.map((q,k)=>{ if(!k) return `L${f1(q[0])} ${f1(q[1])}`; const pr = pts[k-1]; const mx=(pr[0]+q[0])/2, my=(pr[1]+q[1])/2; const nx = mx + (mx-px)*0.08, ny = my + (my-(cy-70))*0.08; return `Q${f1(nx)} ${f1(ny)} ${f1(q[0])} ${f1(q[1])}`; }).join('') + `L${px+70} ${cy-50}Z`;
    pts.forEach((q,k)=>{ if(k && k<N) pleatsD += line(`M${px} ${cy-60}L${f1(q[0])} ${f1(q[1])}`, 3, '#A07A0A'); });
    out.push(part(fan, 'url(#gele)', {shade:'#C99405', extra: pleatsD}));
    out.push(part(`M${cx-78} ${cy-4}Q${cx-86} ${cy-94} ${px} ${cy-98}Q${cx+86} ${cy-94} ${cx+78} ${cy-4}Q${cx+66} ${cy-52} ${px} ${cy-58}Q${cx-66} ${cy-52} ${cx-78} ${cy-4}Z`, 'url(#gele)', {shade:'#C99405', extra: line(`M${cx-74} ${cy-40}Q${px} ${cy-96} ${cx+74} ${cy-42}`,3,'#A07A0A')+line(`M${cx-70} ${cy-62}Q${px} ${cy-108} ${cx+70} ${cy-64}`,3,'#A07A0A')}));
    out.push(part(`M${px+46} ${cy-78}q34 -14 50 8q-20 22 -50 8Z`, 'url(#gele)', {shade:'#C99405', sw:4}));
    { const g = out.splice(-3).join(''); out.push(`<g transform="translate(${cx},${cy-40}) scale(.86) translate(${-cx},${-(cy-40)})">${g}</g>`); }
  }
  return out.join('');
}

function earrings(c, cx, cy, t, view){
  const F = FIT[c.outfit]; if(!F.gold || c.outfit==='kojo') return '';
  const xs = view==='front' ? [cx-64, cx+64] : [cx-60];
  return xs.map(x => c.outfit==='mum'
    ? `<path d="M${x} ${cy+16}v10" stroke="${INK}" stroke-width="3"/><path d="M${x-8} ${cy+26}h16l-8 22Z" fill="${F.gold}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
    : `<circle cx="${x}" cy="${cy+34}" r="15" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="${x}" cy="${cy+34}" r="15" fill="none" stroke="${F.gold}" stroke-width="4.5"/>`).join('');
}

/* ------------------------------------------------------------------ */
/*  DRAW                                                               */
/* ------------------------------------------------------------------ */
function draw(id, o={}){
  if(id==='biscuit') return patterns() + biscuit(o);
  const c = {...CAST[id]};
  if(o.skin) c.skin = o.skin; if(o.hair) c.hair = o.hair; if(o.iris) c.iris = o.iris; if(o.noHat) c.noHat = true;
  const fitBak = FIT[c.outfit]; if(o.fit) FIT[c.outfit] = {...fitBak, ...o.fit};
  try { return drawInner(c, o); } finally { FIT[c.outfit] = fitBak; }
}
function drawInner(c, o){
  let view = o.view || 'q', flip = false;
  if(view==='qL'){ view='q'; flip=true; }
  const t = view==='q' ? 0.5 : 0;
  const G = geo(c, t);
  const pose = o.pose || 'idle', ex = o.expr || 'neutral';
  const hx = G.ox + t*16, hy = G.headCY;
  const p = [];
  p.push(patterns());
  p.push(`<defs><filter id="blurS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>`);
  p.push(`<ellipse cx="${G.ox}" cy="4" rx="${110*G.b}" ry="16" fill="#000" opacity=".22"/>`);
  const sit = !!o.sit && c.outfit !== 'mum' && view === 'q';
  const drop = sit ? (-G.hipY - SEAT) : 0;
  const HS = 1.46, pivY = G.neckT + 6, hT = `translate(${hx},${pivY + (o.headDY||0)}) rotate(${o.headRot||0}) scale(${HS}) translate(${-hx},${-pivY})`;
  if(sit) p.push(legsSit(c, G, view, drop));
  p.push(`<g transform="translate(0,${drop})">`);
  p.push(`<g transform="${hT}">${hairBack(c, hx, hy, t)}</g>`);
  if(view==='q') p.push(arm(c, G, 'R', pose, view));
  if(!sit) p.push(legs(c, G, view));
  p.push(torso(c, G, view));
  p.push(arm(c, G, 'L', pose, view));
  if(view!=='q') p.push(arm(c, G, 'R', pose, view));
  const hp = [];
  // ears
  const ear = x => part(`M${x} ${hy-14}q${x<hx?-18:18} -4 ${x<hx?-16:16} 20q${x<hx?2:-2} 16 ${x<hx?14:-14} 10Z`, c.skin, {sw:4, dx:-2, dy:-2, hl:false});
  if(view==='q') hp.push(ear(hx-60)); else { hp.push(ear(hx-62)); hp.push(ear(hx+62)); }
  hp.push(part(headD(hx, hy, t), c.skin, {dx:-12, dy:-8, shade:shade(c.skin,.8), hlo:.1}));
  // cheek warmth
  hp.push(`<ellipse cx="${hx+t*26-40}" cy="${hy+34}" rx="20" ry="11" fill="#FF7A6A" opacity=".16"/><ellipse cx="${hx+t*26+40}" cy="${hy+34}" rx="18" ry="10" fill="#FF7A6A" opacity=".14"/>`);
  hp.push(earrings(c, hx, hy, t, view));
  hp.push(face(c, ex, hx, hy, t, o.look, {blink:o.blink, talk:o.talk, open:o.mouthOpen}));
  if(c.outfit==='kojo'){ // round glasses
    const fx = hx + t*26, sp = 29*(1-t*0.12);
    [fx-sp+t*3, fx+sp+t*3].forEach((x,i)=> hp.push(`<circle cx="${x}" cy="${hy+2}" r="${24*(i&&t?0.86:1)}" fill="#BFE6FF" fill-opacity=".14" stroke="${INK}" stroke-width="7"/><circle cx="${x}" cy="${hy+2}" r="${24*(i&&t?0.86:1)}" fill="none" stroke="${FIT.kojo.gold}" stroke-width="3"/><path d="M${x-12} ${hy-10}l8 -6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`));
    hp.push(line(`M${fx-sp+t*3+22} ${hy}q${sp-22} -8 ${2*sp-44} 0`, 4));
  }
  hp.push(hairFront(c, hx, hy, t));
  p.push(`<g transform="${hT}">${hp.join('')}</g>`);
  p.push(`</g>`);
  const br = 1 + (o.breath||0)*0.012;
  const body = `<g transform="scale(${2-br},${br})">${p.join('')}</g>`;
  return flip ? `<g transform="scale(-1,1)">${body}</g>` : body;
}

/* ------------------------------------------------------------------ */
/*  BISCUIT v2 — fluffy orange tabby, huge expressive eyes             */
/* ------------------------------------------------------------------ */
function biscuit(o={}){
  const ex = o.expr || 'neutral', flip = o.view==='qL';
  const C = '#F29A3E', CS = '#D77C26', BEL = '#FFF1DC';
  const s = [];
  s.push(`<defs><filter id="blurS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>`);
  s.push(`<ellipse cx="0" cy="4" rx="110" ry="15" fill="#000" opacity=".22"/>`);
  s.push(part(limbD([[60,-30],[130,-50],[132,-130],[104,-170]],[30,28,26,24]), C, {shade:CS, extra: [0,1,2].map(i=>line(`M${100+i*10} ${-60-i*34}l18 -6`,6,CS)).join('')}));
  const body = `M-86 -4Q-104 -110 -24 -140Q66 -150 86 -70Q98 -18 76 -4Z`;
  s.push(part(body, C, {shade:CS, extra: [0,1,2,3].map(i=>line(`M${-6+i*22} -146q10 22 -2 40`,7,CS)).join('') + `<path d="M-64 -6Q-66 -70 -26 -82Q6 -70 2 -6Z" fill="${BEL}"/>`}));
  s.push(part(ell(-48,-8,22,12), BEL, {sw:4, hl:false})); s.push(part(ell(-4,-8,22,12), BEL, {sw:4, hl:false}));
  const hx = -26, hy = -186;
  s.push(part(`M${hx-62} ${hy-30}L${hx-56} ${hy-108}L${hx-14} ${hy-70}Z`, C, {shade:CS, extra:`<path d="M${hx-52} ${hy-48}L${hx-50} ${hy-90}L${hx-28} ${hy-70}Z" fill="#FFB5A8"/>`}));
  s.push(part(`M${hx+58} ${hy-34}L${hx+60} ${hy-112}L${hx+14} ${hy-72}Z`, C, {shade:CS, extra:`<path d="M${hx+48} ${hy-50}L${hx+52} ${hy-92}L${hx+28} ${hy-72}Z" fill="#FFB5A8"/>`}));
  // fluffy head with cheek tufts
  const head = `M${hx-74} ${hy-6}Q${hx-80} ${hy-82} ${hx} ${hy-84}Q${hx+80} ${hy-82} ${hx+74} ${hy-6}L${hx+92} ${hy+8}L${hx+72} ${hy+20}L${hx+84} ${hy+36}Q${hx+40} ${hy+62} ${hx} ${hy+62}Q${hx-40} ${hy+62} ${hx-84} ${hy+36}L${hx-72} ${hy+20}L${hx-92} ${hy+8}Z`;
  s.push(part(head, C, {shade:CS, extra: `<path d="M${hx-36} ${hy+22}Q${hx} ${hy-4} ${hx+36} ${hy+22}Q${hx+30} ${hy+58} ${hx} ${hy+58}Q${hx-30} ${hy+58} ${hx-36} ${hy+22}Z" fill="${BEL}"/>` + line(`M${hx-14} ${hy-80}l4 20M${hx} ${hy-82}v22M${hx+14} ${hy-80}l-4 20`,6,CS)}));
  const map = {neutral:'catNeutral', smug:'catNeutral'};
  const e = ex==='neutral' ? {eye:'open', u:.52, l:.1, ps:.7, brow:[4,-4], mouth:'soft'} : (EXPR[ex] || EXPR.neutral);
  const cc = {sex:'m', iris:'#5BAE3C', hair:'#B86A22', skin:C, lip:null};
  const out = [];
  const xs = [hx-30, hx+30];
  if(e.blush) xs.forEach(x=> out.push(`<ellipse cx="${x}" cy="${hy+20}" rx="15" ry="8" fill="#FF6B86" opacity=".6" filter="url(#blurS)"/>`));
  xs.forEach((x,i)=> out.push(eye(cc, {...e, gloss: e.gloss}, x, hy-6, 1.15, i?1:-1, e.look||[0,0])));
  if(e.sweat) out.push(`<path d="M${hx+70} ${hy-40}q-13 20 0 25q13 -5 0 -25Z" fill="#8FDCFF" stroke="${INK}" stroke-width="3"/>`);
  if(e.tears) xs.forEach(x=> out.push(`<path d="M${x-8} ${hy+6}Q${x-10} ${hy+40} ${x-4} ${hy+60}L${x+6} ${hy+60}Q${x+4} ${hy+36} ${x+8} ${hy+6}Z" fill="#8FDCFF" opacity=".85" stroke="${INK}" stroke-width="2.5"/>`));
  if(e.hearts) out.push(`<path transform="translate(${hx+80},${hy-70}) scale(1.6)" d="M0 6C-12 -2 -9 -13 0 -7C9 -13 12 -2 0 6Z" fill="#FF5A78" stroke="${INK}" stroke-width="2.5"/>`);
  if(e.vein) out.push(`<g transform="translate(${hx+40},${hy-56})"><path d="M-10 -2q4 -8 8 -2M2 -10q8 4 2 8M10 2q-4 8 -8 2M-2 10q-8 -4 -2 -8" fill="none" stroke="#E5283E" stroke-width="4.5" stroke-linecap="round"/></g>`);
  if(e.zz) out.push(`<text x="${hx+60}" y="${hy-70}" font-family="Nunito" font-weight="900" font-size="34" fill="#BFC6FF" stroke="${INK}" stroke-width="5" paint-order="stroke">z<tspan font-size="24" dy="-14">z</tspan></text>`);
  s.push(out.join(''));
  s.push(`<path d="M${hx-8} ${hy+18}h16l-8 9Z" fill="#E86A7A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  const m = e.mouth;
  if(m==='grin'||m==='laugh'||m==='shock'||m==='wail') s.push(mouth(cc, m, hx, hy+32, 0));
  else if(m==='gritted'||m==='nervous') s.push(mouth(cc, m, hx, hy+34, 0));
  else s.push(line(`M${hx-14} ${hy+30}q7 8 14 0q7 8 14 0`, 3.6));
  s.push(line(`M${hx-34} ${hy+24}h-44M${hx-34} ${hy+32}l-40 10M${hx+34} ${hy+24}h44M${hx+34} ${hy+32}l40 10`, 2.6));
  const g = s.join('');
  return flip ? `<g transform="scale(-1,1)">${g}</g>` : g;
}

root.STUDIO = { CAST, EXPR, POSE, FIT, draw, INK, shade };
})(typeof window!=='undefined' ? window : globalThis);
