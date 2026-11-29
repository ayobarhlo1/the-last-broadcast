/* =====================================================================
   STORY STUDIO — cast builder v1
   Flat 2D cut-out characters (thick ink outline, one cel-shade tone,
   big round heads, no nose, dot eyes) designed to sit on top of warm
   3D-rendered sets. Pure functions returning SVG strings.

   draw(id, {view, expr, pose, look})
     view : 'front' | 'q' (3/4, facing screen-right) | 'qL' | 'back'
     expr : see EXPR below
     pose : 'idle' | 'wave' | 'phone' | 'shrug' | 'hips' | 'point'
   Ground point = (0,0). Characters face screen-right in 'q'.
   ===================================================================== */
(function(root){
const INK = '#1E1B3A';
const W = 5;                       // outline width
let _id = 0; const uid = p => `${p}${++_id}`;

function shade(hex, k){
  const n = parseInt(hex.slice(1),16), r=n>>16, g=(n>>8)&255, b=n&255;
  const f = v => Math.max(0, Math.min(255, Math.round(v*k)));
  return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1);
}
const ell = (cx,cy,rx,ry) => `M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0Z`;

/* Filled part with a crescent cel shadow on the lower-right, then outline. */
function part(d, fill, opt={}){
  const s = opt.shade || shade(fill, .82), id = uid('c');
  const dx = opt.dx ?? -12, dy = opt.dy ?? -7;
  const sw = opt.sw ?? W;
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
  <path d="${d}" fill="${s}"/>
  <g clip-path="url(#${id})"><path d="${d}" fill="${fill}" transform="translate(${dx},${dy})"/>${opt.extra||''}</g>
  <path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
/* Tube limb: outlined thick stroke. */
function tube(d, w, fill, sh){
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+W*2}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${sh||shade(fill,.82)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${fill}" stroke-width="${w*0.62}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-3,-2)"/>`;
}
const line = (d, w=W, c=INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x,y,r,c=INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

/* ------------------------------------------------------------------ */
/*  CAST                                                               */
/* ------------------------------------------------------------------ */
const CAST = {
  you: {
    name:'YOU', role:'The Lead', h:1.0, build:1.0,
    skin:'#A8673F', hair:'#24160F', eyes:INK, lashes:false, brows:'thick',
    hat:{type:'beanie', c:'#FF5A4F'}, hairStyle:'curlsUnderBeanie',
    top:{type:'hoodie', c:'#F3E9D2', strings:'#FF5A4F', pocket:true},
    legs:{type:'joggers', c:'#2E2B6B'}, shoes:{c:'#FFFFFF', sole:'#FF5A4F'},
  },
  amara: {
    name:'AMARA', role:'The Girl Next Door', h:0.97, build:0.92,
    skin:'#6E3F27', hair:'#160D0A', eyes:INK, lashes:true, brows:'soft',
    hairStyle:'puff', band:'#14B8A6', earrings:'#F2B705',
    top:{type:'cardigan', c:'#B8A1EC', under:'#FFFDF6'},
    legs:{type:'wide', c:'#7FA7DA'}, shoes:{c:'#FFFDF6', sole:'#14B8A6'},
    headphones:'#14B8A6',
  },
  tobi: {
    name:'TOBI', role:'The Best Friend', h:1.1, build:0.9,
    skin:'#85502F', hair:'#1A110C', eyes:INK, lashes:false, brows:'thick',
    hat:{type:'bucket', c:'#3F8F5A'}, hairStyle:'fade', glasses:true,
    top:{type:'varsity', c:'#F2B705', sleeve:'#FFF4DC', letter:'W'},
    legs:{type:'jeans', c:'#26243A'}, shoes:{c:'#E8413C', sole:'#FFFDF6', high:true},
  },
  kemi: {
    name:'KEMI', role:"Amara's Best Friend", h:0.92, build:0.9,
    skin:'#C18556', hair:'#2B1A12', eyes:INK, lashes:true, brows:'arched',
    hairStyle:'braids', beads:'#F2B705', earrings:'#F2B705',
    top:{type:'crop', c:'#FF6FAE'},
    legs:{type:'cargo', c:'#5B4E8C'}, shoes:{c:'#FFFDF6', sole:'#FF6FAE'},
  },
  mum: {
    name:'MUM', role:'The Boss of the House', h:1.0, build:1.12,
    skin:'#7B4A2D', hair:'#1A110C', eyes:INK, lashes:true, brows:'arched',
    hairStyle:'wrap', wrap:'#0E8F6E', wrap2:'#F2B705',
    top:{type:'dress', c:'#0E8F6E', pat:'#F2B705'},
    legs:{type:'skin'}, shoes:{c:'#C9A227', sole:'#8A6A12', slipper:true},
  },
};

/* ------------------------------------------------------------------ */
/*  EXPRESSIONS                                                        */
/* ------------------------------------------------------------------ */
const EXPR = {
  neutral:   {eyes:'dot',   brow:0,   mouth:'small'},
  happy:     {eyes:'dot',   brow:-3,  mouth:'open', blush:1},
  laugh:     {eyes:'arc',   brow:-6,  mouth:'big', blush:1},
  flustered: {eyes:'squeeze', brow:4, mouth:'wobble', blush:2, sweat:1},
  shocked:   {eyes:'wide',  brow:-12, mouth:'o'},
  sad:       {eyes:'down',  brow:8,   mouth:'frown', tear:1},
  smug:      {eyes:'half',  brow:-2,  mouth:'smirk', browOne:1},
  awkward:   {eyes:'dot',   brow:3,   mouth:'flat', sweat:1, look:.6},
  angry:     {eyes:'dot',   brow:12,  mouth:'teeth', vein:1},
  lovestruck:{eyes:'sparkle', brow:-4, mouth:'open', blush:2},
  sleepy:    {eyes:'closed', brow:2,  mouth:'small'},
  crying:    {eyes:'closed', brow:10, mouth:'wail', tear:2},
};

function face(c, ex, cx, cy, t, look){
  const e = EXPR[ex] || EXPR.neutral;
  look = (look ?? 0) + (e.look||0);
  const sp = 27, far = 1 - Math.abs(t)*0.22;
  const fx = cx + t*24;
  const exs = [fx - sp + t*5, fx + sp + t*5];
  const ey = cy + 4, out = [];
  const lx = look*4;
  const ws = [t>0 ? 1 : far, t>0 ? far : 1];
  /* blush first (under eyes) */
  if(e.blush){
    const o = e.blush>1 ? .75 : .45;
    out.push(`<ellipse cx="${exs[0]-6}" cy="${ey+26}" rx="${15*ws[0]}" ry="8" fill="#FF7A8A" opacity="${o}"/>`);
    out.push(`<ellipse cx="${exs[1]+6}" cy="${ey+26}" rx="${15*ws[1]}" ry="8" fill="#FF7A8A" opacity="${o}"/>`);
    if(e.blush>1) [0,1].forEach(i=>{ for(let k=0;k<3;k++){ const x=exs[i]+(i?6:-6)-8+k*8; out.push(line(`M${x+3} ${ey+20}l-5 11`,2.5,'#E0485E')); } });
  }
  exs.forEach((x,i)=>{
    const s = ws[i], X = x + lx;
    switch(e.eyes){
      case 'dot': case 'down': {
        const dy = e.eyes==='down' ? 4 : 0;
        out.push(`<ellipse cx="${X}" cy="${ey+dy}" rx="${10*s}" ry="14" fill="${c.eyes}"/>`);
        out.push(dot(X-3.5*s, ey-5+dy, 3.8, '#fff'));
        if(c.lashes) out.push(line(`M${X+(i?6:-6)*s} ${ey-9+dy}l${(i?7:-7)*s} -5`,3.5));
        break; }
      case 'wide':
        out.push(`<ellipse cx="${X}" cy="${ey-2}" rx="${13*s}" ry="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`);
        out.push(dot(X, ey-1, 4.2));
        break;
      case 'half':
        out.push(`<ellipse cx="${X}" cy="${ey+2}" rx="${8.5*s}" ry="10" fill="${c.eyes}"/>`);
        out.push(`<path d="M${X-12*s} ${ey-3}h${24*s}v-12h${-24*s}Z" fill="${c.skin}"/>`);
        out.push(line(`M${X-11*s} ${ey-2}h${22*s}`,4));
        if(c.lashes) out.push(line(`M${X+(i?10:-10)*s} ${ey-2}l${(i?6:-6)*s} -4`,3.5));
        break;
      case 'arc':
        out.push(line(`M${X-10*s} ${ey+3}q${10*s} -16 ${20*s} 0`,4.5));
        break;
      case 'closed':
        out.push(line(`M${X-10*s} ${ey}q${10*s} 10 ${20*s} 0`,4.5));
        if(c.lashes) out.push(line(`M${X+(i?9:-9)*s} ${ey+1}l${(i?6:-6)*s} 3`,3.5));
        break;
      case 'squeeze':
        out.push(line(i ? `M${X+9*s} ${ey-7}l${-14*s} 7l${14*s} 7` : `M${X-9*s} ${ey-7}l${14*s} 7l${-14*s} 7`,4.5));
        break;
      case 'sparkle': {
        out.push(`<ellipse cx="${X}" cy="${ey}" rx="${10*s}" ry="13" fill="${c.eyes}"/>`);
        out.push(`<path d="M${X-2} ${ey-9}l2 5l5 1.5l-5 1.5l-2 5l-2 -5l-5 -1.5l5 -1.5Z" fill="#fff"/>`);
        out.push(dot(X+4*s, ey+6, 2,'#fff'));
        break; }
    }
    /* brows */
    const bw = c.brows==='thick' ? 6 : c.brows==='arched' ? 4 : 4;
    const by = ey - 24, inner = i ? -1 : 1;
    let tilt = e.brow; if(e.browOne && i===1) tilt -= 9;
    const x0 = X - 10*s, x1 = X + 10*s;
    const yIn = by + tilt*0.6, yOut = by - tilt*0.35;
    const [ya, yb] = i ? [yIn, yOut] : [yOut, yIn];
    out.push(line(c.brows==='arched'
      ? `M${x0} ${ya}Q${X} ${Math.min(ya,yb)-7} ${x1} ${yb}`
      : `M${x0} ${ya}Q${X} ${(ya+yb)/2-4} ${x1} ${yb}`, bw));
  });
  /* mouth */
  const mx = fx + t*6, my = cy + 40;
  const M = {
    small: line(`M${mx-8} ${my}q8 6 16 0`,4),
    open:  `<path d="M${mx-13} ${my-3}q13 22 26 0Z" fill="#7A2335" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${mx-6} ${my+6}q6 -4 12 0q-6 5 -12 0Z" fill="#FF8C9B"/>`,
    big:   `<path d="M${mx-18} ${my-6}q18 34 36 0Z" fill="#7A2335" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${mx-9} ${my+8}q9 -6 18 0q-9 7 -18 0Z" fill="#FF8C9B"/>`,
    wobble: line(`M${mx-14} ${my+2}q3.5 -6 7 0t7 0t7 0t7 0`,4),
    o:     `<ellipse cx="${mx}" cy="${my+3}" rx="8" ry="11" fill="#7A2335" stroke="${INK}" stroke-width="4"/>`,
    frown: line(`M${mx-10} ${my+5}q10 -9 20 0`,4),
    smirk: line(`M${mx-10} ${my+2}q12 4 20 -6`,4),
    flat:  line(`M${mx-9} ${my+2}h18`,4),
    teeth: `<path d="M${mx-15} ${my-4}h30q-2 13 -15 13q-13 0 -15 -13Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${line(`M${mx-14} ${my+2}h28`,2.5)}`,
    wail:  `<path d="M${mx-14} ${my+12}q14 -30 28 0Z" fill="#7A2335" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  };
  out.push(M[e.mouth] || M.small);
  if(e.sweat) out.push(`<path d="M${fx+62} ${cy-34}q-11 16 0 20q11 -4 0 -20Z" fill="#7CD3F7" stroke="${INK}" stroke-width="3"/>`);
  if(e.tear){
    out.push(`<path d="M${exs[0]-2} ${ey+12}q-6 18 0 22q6 -4 0 -22Z" fill="#7CD3F7" stroke="${INK}" stroke-width="2.5"/>`);
    if(e.tear>1) out.push(`<path d="M${exs[1]+2} ${ey+12}q-6 22 0 28q6 -6 0 -28Z" fill="#7CD3F7" stroke="${INK}" stroke-width="2.5"/>`);
  }
  if(e.vein) out.push(line(`M${fx+48} ${cy-58}l8 8m0 -8l-8 8m-6 -2l4 -4`,4,'#E8413C'));
  return out.join('');
}

/* ------------------------------------------------------------------ */
/*  POSES — [shoulder angle, elbow bend] per arm, degrees from down    */
/* ------------------------------------------------------------------ */
const POSE = {
  idle:  {L:[10,-6],  R:[10,-6]},
  wave:  {L:[10,-6],  R:[150,40]},
  phone: {L:[18,-110],R:[12,-8]},
  shrug: {L:[55,-95], R:[55,-95]},
  hips:  {L:[26,-66],R:[26,-66]},
  point: {L:[10,-6],  R:[85,4]},
  hold:  {L:[22,-80], R:[22,-80]},
};
function arm(c, side, sx, sy, pose, sleeveC, sleeveS){
  const [a, b] = (POSE[pose]||POSE.idle)[side];
  const dir = side==='L' ? -1 : 1;
  const L1 = 68*c.h, L2 = 62*c.h;
  const r1 = a*Math.PI/180, r2 = (a+b)*Math.PI/180;
  const ex = sx + dir*Math.sin(r1)*L1, ey = sy + Math.cos(r1)*L1;
  const hx = ex + dir*Math.sin(r2)*L2, hy = ey + Math.cos(r2)*L2;
  const sleeve = c.top.type==='crop' || c.top.type==='dress' && false;
  let s = tube(`M${sx} ${sy}L${ex} ${ey}L${hx} ${hy}`, 30*c.build, sleeveC, sleeveS);
  s += `<circle cx="${hx}" cy="${hy}" r="${15.5*c.build}" fill="${c.skin}" stroke="${INK}" stroke-width="${W}"/>`;
  s += `<path d="M${hx-6*dir} ${hy+4}q${-4*dir} 6 ${2*dir} 9" fill="none" stroke="${shade(c.skin,.8)}" stroke-width="4" stroke-linecap="round"/>`;
  if(pose==='phone' && side==='L') s += `<rect x="${hx-6}" y="${hy-34}" width="22" height="38" rx="5" fill="#2B2A40" stroke="${INK}" stroke-width="4" transform="rotate(${dir*-10} ${hx} ${hy})"/>`;
  return s;
}

/* ------------------------------------------------------------------ */
/*  HAIR + HATS (back layer, front layer)                              */
/* ------------------------------------------------------------------ */
function hairBack(c, cx, cy, t, view){
  const hs = c.hairStyle, H = c.hair;
  if(hs==='braids'){
    let s=''; const n = 7;
    for(let i=0;i<n;i++){
      const x = cx - 70 + i*(140/(n-1)) - t*14, len = 230 + (i%2)*25;
      s += tube(`M${x} ${cy-20}Q${x + (x<cx?-18:18)} ${cy+len*0.5} ${x + (x<cx?-6:6)} ${cy+len}`, 16, H, shade(H,1.6));
      s += `<circle cx="${x + (x<cx?-6:6)}" cy="${cy+len+10}" r="7" fill="${c.beads}" stroke="${INK}" stroke-width="3.5"/>`;
    }
    return s;
  }
  if(hs==='puff'){
    const px = cx - t*22, py = cy - 96;
    let d = '';
    const bumps = 11, R = 76;
    for(let i=0;i<=bumps;i++){
      const a = Math.PI*2*i/bumps, rr = R + (i%2?8:0);
      const x = px + Math.cos(a)*rr, y = py + Math.sin(a)*rr*0.86;
      d += (i? 'L':'M') + x.toFixed(1)+' '+y.toFixed(1);
    }
    d = smoothPath(px, py, R, 0.86, 12, 9);
    return part(d, H, {shade: shade(H,1.0), extra: puffTexture(px,py,R)}) ;
  }
  if(hs==='wrap'){
    const px = cx - t*16, py = cy - 98;
    return part(smoothPath(px, py, 92, 0.62, 9, 6), c.wrap, {extra: wrapPattern(px,py,c.wrap2)});
  }
  return '';
}
function smoothPath(px, py, R, sy, n, amp){
  // cloud-like closed path: n bumps
  let d = '';
  for(let i=0;i<n;i++){
    const a0 = Math.PI*2*i/n, a1 = Math.PI*2*(i+1)/n, am = (a0+a1)/2;
    const p0 = [px+Math.cos(a0)*R, py+Math.sin(a0)*R*sy];
    const p1 = [px+Math.cos(a1)*R, py+Math.sin(a1)*R*sy];
    const pc = [px+Math.cos(am)*(R+amp*2.2), py+Math.sin(am)*(R+amp*2.2)*sy];
    d += (i ? '' : `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`) + `Q${pc[0].toFixed(1)} ${pc[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
  }
  return d + 'Z';
}
function puffTexture(px,py,R){
  let s=''; const pts=[[-30,-20],[18,-38],[34,6],[-8,18],[-44,10],[8,-8]];
  pts.forEach(([x,y])=> s += line(`M${px+x} ${py+y}q6 -6 12 0`,3,'#3A2A22'));
  return s;
}
function wrapPattern(px,py,c2){
  let s='';
  for(let i=-3;i<=3;i++) for(let j=-1;j<=1;j++){
    const x = px+i*26+(j%2)*13, y = py+j*22;
    s += `<path d="M${x} ${y-7}l7 7l-7 7l-7 -7Z" fill="${c2}" opacity=".9"/>`;
  }
  return s + line(`M${px-80} ${py+30}Q${px} ${py+5} ${px+80} ${py+30}`,3.5,shade(c2,.7));
}

function hairFront(c, cx, cy, t, view){
  const H = c.hair, hs = c.hairStyle, out = [];
  const back = view==='back';
  if(hs==='curlsUnderBeanie'){
    // curls poking out at sides & fringe
    const curls = [[-86,-20,13],[-80,-4,12],[-90,-34,11],[84,-20,13],[78,-4,12],[88,-34,11]];
    curls.forEach(([x,y,r])=> out.push(part(ell(cx+x - t*10, cy+y, r, r*0.95), shade(H,1.6), {shade:H, dx:-4, dy:-3, sw:4})));
    if(!back){
      const fx = cx + t*22;
      out.push(part(`M${fx-46} ${cy-46}q10 30 26 8q6 26 24 6q8 24 26 2q6 18 16 6l4 -26Z`, H, {shade:shade(H,1.5), dx:-4, dy:-3, sw:4}));
    }
  }
  if(hs==='fade'){
    out.push(part(`M${cx-74} ${cy-10}q-4 -30 8 -46h132q12 16 8 46q-10 -12 -20 -16h-108q-10 4 -20 16Z`, H, {shade:shade(H,1.6), sw:4}));
  }
  if(hs==='puff' && !back){
    const fx = cx + t*18;
    out.push(part(`M${cx-76} ${cy-4}Q${cx-74} ${cy-66} ${fx} ${cy-72}Q${cx+74} ${cy-66} ${cx+76} ${cy-4}Q${cx+66} ${cy-46} ${fx} ${cy-50}Q${cx-66} ${cy-46} ${cx-76} ${cy-4}Z`, H, {shade:shade(H,1.5), sw:4}));
    out.push(tube(`M${cx-70} ${cy-38}Q${fx} ${cy-84} ${cx+70} ${cy-38}`, 12, c.band));
  }
  if(hs==='braids' && !back){
    const fx = cx + t*18 + 10;
    out.push(part(`M${cx-78} ${cy+30}Q${cx-84} ${cy-78} ${fx} ${cy-80}Q${cx+84} ${cy-74} ${cx+78} ${cy+30}Q${cx+70} ${cy-40} ${fx} ${cy-52}Q${cx-60} ${cy-44} ${cx-78} ${cy+30}Z`, H, {shade:shade(H,1.5), sw:4}));
    out.push(line(`M${fx} ${cy-80}Q${fx-4} ${cy-66} ${fx} ${cy-52}`,3,'#5A4032'));
    // two front braids
    [[-70,1],[68,-1]].forEach(([x])=>{
      out.push(tube(`M${cx+x-t*8} ${cy+10}Q${cx+x*1.12-t*8} ${cy+70} ${cx+x*1.05-t*8} ${cy+120}`, 14, H, shade(H,1.6)));
      out.push(`<circle cx="${cx+x*1.05-t*8}" cy="${cy+130}" r="7" fill="${c.beads}" stroke="${INK}" stroke-width="3.5"/>`);
    });
  }
  if(back && hs==='puff') out.push(part(ell(cx, cy-10, 76, 74), shade(H,1.9), {shade:H, extra: puffTexture(cx,cy-10,60)}));
  if(back && hs==='fade') out.push(part(ell(cx, cy-14, 78, 70), shade(H,1.7), {shade:H}));
  if(back && hs==='braids'){ out.push(part(ell(cx, cy-14, 80, 74), shade(H,1.5), {shade:H, extra: Array.from({length:7},(_,i)=>line(`M${cx-60+i*20} ${cy-80}Q${cx-64+i*21} ${cy-30} ${cx-62+i*20} ${cy+40}`,3,'#5A4032')).join('')})); }

  /* hats */
  const hat = c.hat;
  if(hat && hat.type==='beanie'){
    const tilt = -7 + t*3;
    const d = `M${cx-80} ${cy-26}Q${cx-86} ${cy-128} ${cx} ${cy-132}Q${cx+86} ${cy-128} ${cx+80} ${cy-26}Z`;
    let ribs = '';
    for(let i=-4;i<=4;i++) ribs += line(`M${cx+i*17} ${cy-30}Q${cx+i*15} ${cy-80} ${cx+i*8} ${cy-122}`,2.5,shade(hat.c,.75));
    out.push(`<g transform="rotate(${tilt} ${cx} ${cy-60})">${part(d, hat.c, {extra:ribs})}
      ${part(`M${cx-86} ${cy-46}h172q6 0 6 8v20q0 8 -8 8h-168q-8 0 -8 -8v-20q0 -8 6 -8Z`, shade(hat.c,.93), {extra: Array.from({length:12},(_,i)=>line(`M${cx-76+i*14} ${cy-42}v18`,2.5,shade(hat.c,.7))).join('')})}
      ${back ? '' : `<rect x="${cx+28+t*20}" y="${cy-41}" width="26" height="14" rx="3" fill="#FFF4DC" stroke="${INK}" stroke-width="3"/>`}</g>`);
  }
  if(hat && hat.type==='bucket'){
    out.push(part(`M${cx-112} ${cy-36}Q${cx} ${cy-70} ${cx+112} ${cy-36}Q${cx+118} ${cy-18} ${cx+100} ${cy-16}Q${cx} ${cy-40} ${cx-100} ${cy-16}Q${cx-118} ${cy-18} ${cx-112} ${cy-36}Z`, shade(hat.c,.9)));
    out.push(part(`M${cx-72} ${cy-40}Q${cx-70} ${cy-120} ${cx} ${cy-122}Q${cx+70} ${cy-120} ${cx+72} ${cy-40}Q${cx} ${cy-56} ${cx-72} ${cy-40}Z`, hat.c,
      {extra: line(`M${cx-70} ${cy-58}Q${cx} ${cy-74} ${cx+70} ${cy-58}`,4,shade(hat.c,.65))}));
  }
  if(hs==='wrap'){
    const px = cx - t*10;
    out.push(part(`M${cx-80} ${cy-12}Q${cx-90} ${cy-92} ${px} ${cy-96}Q${cx+90} ${cy-92} ${cx+80} ${cy-12}Q${cx} ${cy-58} ${cx-80} ${cy-12}Z`, c.wrap, {extra: wrapPattern(px, cy-58, c.wrap2)}));
    out.push(part(`M${px+30} ${cy-110}q30 -46 64 -18q-10 30 -46 30Z`, shade(c.wrap,1.1)));
    out.push(part(`M${px+24} ${cy-106}q-40 -44 -70 -10q16 26 50 22Z`, shade(c.wrap,1.1)));
  }
  return out.join('');
}

/* ------------------------------------------------------------------ */
/*  BODY                                                               */
/* ------------------------------------------------------------------ */
function torso(c, view, t, top){
  const b = c.build, h = c.h;
  const yS = -380*h, yH = -196*h;          // shoulder, hem
  const sw = 64*b*(1-Math.abs(t)*0.12), hw = 70*b*(1-Math.abs(t)*0.1);
  const ox = t*6;
  const T = top, out = [];
  if(T.type==='dress'){
    const d = `M${ox-sw} ${yS+14}Q${ox-sw-4} ${yS-8} ${ox-sw+26} ${yS-10}H${ox+sw-26}Q${ox+sw+4} ${yS-8} ${ox+sw} ${yS+14}L${ox+hw+30} ${-70*h}Q${ox} ${-58*h} ${ox-hw-30} ${-70*h}Z`;
    let pat=''; for(let i=-4;i<=4;i++) for(let j=0;j<8;j++){ const x=ox+i*26+(j%2)*13, y=yS+20+j*36; pat+=`<path d="M${x} ${y-8}l8 8l-8 8l-8 -8Z" fill="${T.pat}" opacity=".85"/>`; }
    out.push(part(d, T.c, {extra:pat}));
    if(view!=='back') out.push(line(`M${ox-22} ${yS-6}Q${ox} ${yS+18} ${ox+22} ${yS-6}`,4));
    return out.join('');
  }
  const base = `M${ox-sw} ${yS+12}Q${ox-sw-4} ${yS-10} ${ox-sw+28} ${yS-12}H${ox+sw-28}Q${ox+sw+4} ${yS-10} ${ox+sw} ${yS+12}L${ox+hw} ${yH-12}Q${ox+hw} ${yH+4} ${ox+hw-14} ${yH+4}H${ox-hw+14}Q${ox-hw} ${yH+4} ${ox-hw} ${yH-12}Z`;
  if(T.type==='crop'){
    const yc = yH - 34*h;
    out.push(part(`M${ox-hw+16} ${yc}L${ox-hw+20} ${yH}H${ox+hw-20}L${ox+hw-16} ${yc}Z`, c.skin));
    out.push(part(`M${ox-sw} ${yS+12}Q${ox-sw-4} ${yS-10} ${ox-sw+28} ${yS-12}H${ox+sw-28}Q${ox+sw+4} ${yS-10} ${ox+sw} ${yS+12}L${ox+hw-4} ${yc}Q${ox+hw-4} ${yc+16} ${ox+hw-18} ${yc+16}H${ox-hw+18}Q${ox-hw+4} ${yc+16} ${ox-hw+4} ${yc}Z`, T.c,
      {extra: view==='back'?'':`<path transform="translate(${ox+t*10},${yS+70}) scale(1.3)" d="M0 8C-14 -2 -10 -14 0 -7C10 -14 14 -2 0 8Z" fill="#FFF4DC" stroke="${INK}" stroke-width="3"/>`}));
    return out.join('');
  }
  if(T.type==='cardigan'){
    out.push(part(base, T.c, {extra: Array.from({length:8},(_,i)=>line(`M${ox-hw+8} ${yS+30+i*22}h${hw*2-16}`,2,shade(T.c,.88))).join('')}));
    if(view!=='back'){
      const cx = ox + t*14;
      out.push(part(`M${cx-24} ${yS-10}L${cx+24} ${yS-10}L${cx+18} ${yH+4}H${cx-18}Z`, T.under));
      out.push(line(`M${cx-24} ${yS-10}L${cx-16} ${yH+4}M${cx+24} ${yS-10}L${cx+16} ${yH+4}`,4));
      [0,1,2].forEach(i=> out.push(`<circle cx="${cx-30}" cy="${yS+40+i*44}" r="5" fill="#FFF4DC" stroke="${INK}" stroke-width="3"/>`));
      if(c.headphones) out.push(tube(`M${ox-50} ${yS-6}Q${ox} ${yS+36} ${ox+50} ${yS-6}`, 10, c.headphones)+
        part(ell(ox-52, yS-4, 15, 18), c.headphones)+part(ell(ox+52, yS-4, 15, 18), c.headphones));
    }
    return out.join('');
  }
  if(T.type==='varsity'){
    out.push(part(base, T.c, {extra: `<rect x="${ox-hw}" y="${yH-22}" width="${hw*2}" height="22" fill="${shade(T.c,.7)}"/>${Array.from({length:3},(_,i)=>line(`M${ox-hw} ${yH-18+i*7}h${hw*2}`,2,'#FFF4DC')).join('')}`}));
    if(view!=='back'){
      const cx = ox + t*12;
      out.push(line(`M${cx} ${yS-8}V${yH+2}`,4));
      [0,1,2,3].forEach(i=>out.push(`<circle cx="${cx+8}" cy="${yS+36+i*38}" r="4.5" fill="#FFF4DC" stroke="${INK}" stroke-width="2.5"/>`));
      out.push(`<text x="${cx-30}" y="${yS+76}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="40" fill="#FFF4DC" stroke="${INK}" stroke-width="4" paint-order="stroke">${T.letter}</text>`);
      out.push(part(`M${cx-34} ${yS-14}Q${cx} ${yS+14} ${cx+34} ${yS-14}L${cx+30} ${yS-2}Q${cx} ${yS+26} ${cx-30} ${yS-2}Z`, shade(T.c,.7)));
    }
    return out.join('');
  }
  /* hoodie */
  out.push(part(base, T.c, {extra: `<rect x="${ox-hw}" y="${yH-20}" width="${hw*2}" height="24" fill="${shade(T.c,.9)}"/>${line(`M${ox-hw+4} ${yH-20}h${hw*2-8}`,3,shade(T.c,.72))}`}));
  if(view==='back'){
    out.push(part(`M${ox-46} ${yS-14}Q${ox} ${yS-40} ${ox+46} ${yS-14}Q${ox+40} ${yS+60} ${ox} ${yS+70}Q${ox-40} ${yS+60} ${ox-46} ${yS-14}Z`, shade(T.c,.95)));
  } else {
    const cx = ox + t*16;
    out.push(part(`M${cx-50} ${yS-14}Q${cx} ${yS+36} ${cx+50} ${yS-14}L${cx+40} ${yS-4}Q${cx} ${yS+20} ${cx-40} ${yS-4}Z`, shade(T.c,.9)));
    out.push(line(`M${cx-14} ${yS+10}l-3 52M${cx+14} ${yS+10}l3 52`,5,T.strings||INK));
    out.push(dot(cx-17, yS+64, 5, T.strings||INK)+dot(cx+17, yS+64, 5, T.strings||INK));
    if(T.pocket) out.push(part(`M${cx-48} ${yH-30}L${cx-38} ${yH-92}H${cx+38}L${cx+48} ${yH-30}Z`, shade(T.c,.95), {dx:-6,dy:-4,sw:4}));
  }
  return out.join('');
}

function legs(c, view, t){
  const h = c.h, b = c.build;
  const yT = -206*h, yF = -24;
  const gap = 26*b, ox = t*6;
  const L = c.legs, S = c.shoes, out = [];
  const lc = L.type==='skin' ? c.skin : L.c;
  const w = L.type==='wide' ? 42 : L.type==='cargo' ? 36 : 32;
  [-1,1].forEach(s=>{
    const x = ox + s*gap;
    out.push(tube(`M${x} ${yT}L${x + s*4} ${yF}`, w*b, lc));
    if(L.type==='cargo') out.push(part(`M${x+s*6-12} ${yT+70}h24v34h-24Z`, shade(lc,.9), {sw:3.5, dx:-4,dy:-3}));
    if(L.type==='joggers') out.push(part(`M${x+s*4-17} ${yF-22}h34v14h-34Z`, shade(lc,.85), {sw:4,dx:-3,dy:-2}));
  });
  /* shoes */
  [-1,1].forEach(s=>{
    const x = ox + s*gap + s*4 + t*14;
    if(S.slipper){
      out.push(part(`M${x-24} ${-4}Q${x-26} ${-20} ${x-8} ${-22}H${x+14}Q${x+30} ${-20} ${x+30} ${-4}Z`, S.c));
      return;
    }
    const hi = S.high ? 16 : 0;
    out.push(part(`M${x-26} ${-2}Q${x-30} ${-30-hi} ${x-12} ${-34-hi}H${x+6}Q${x+18} ${-24} ${x+34} ${-16}Q${x+40} ${-8} ${x+36} ${-2}Z`, S.c,
      {extra: `<rect x="${x-34}" y="${-12}" width="80" height="12" fill="${S.sole}"/>${line(`M${x-8} ${-26-hi/2}l10 4m-12 4l10 4`,3,shade(S.c,.6))}`}));
  });
  return out.join('');
}

/* ------------------------------------------------------------------ */
/*  DRAW                                                               */
/* ------------------------------------------------------------------ */
function draw(id, o={}){
  const c = CAST[id];
  if(id==='biscuit') return biscuit(o);
  let view = o.view || 'q', flip = false;
  if(view==='qL'){ view='q'; flip=true; }
  const t = view==='q' ? 0.55 : 0;
  const back = view==='back';
  const ex = o.expr || 'neutral', pose = back ? 'idle' : (o.pose || 'idle');
  const h = c.h;
  const headCX = t*10, headCY = -380*h - 74;
  const yS = -372*h;
  const sw = 64*c.build*(1-Math.abs(t)*0.12);
  const top = c.top, sleeveC = top.type==='varsity' ? top.sleeve : top.type==='crop' ? c.skin : top.c;
  const parts = [];
  parts.push(`<ellipse cx="0" cy="2" rx="${95*c.build}" ry="14" fill="#000" opacity=".18"/>`);
  const HS = 1.2, hT = `translate(${headCX},${-380*h+6}) scale(${HS}) translate(${-headCX},${380*h-6})`;
  parts.push(`<g transform="${hT}">${hairBack(c, headCX, headCY, t, view)}</g>`);
  const hp = [];
  // far arm (behind torso in 3/4)
  const armL = arm(c,'L', t*6 - sw + 8, yS, pose, sleeveC);
  const armR = arm(c,'R', t*6 + sw - 8, yS, pose, sleeveC);
  if(view==='q') parts.push(armR);
  parts.push(legs(c, view, t));
  parts.push(torso(c, view, t, top));
  if(c.top.type==='dress') { /* sleeves */ }
  parts.push(armL);
  if(view!=='q') parts.push(armR);
  // head
  const ear = (x)=> part(ell(x, headCY+8, 13, 17), c.skin, {dx:-3,dy:-2,sw:4});
  if(!back){
    if(view==='q') hp.push(ear(headCX - 74));
    else { hp.push(ear(headCX-76)); hp.push(ear(headCX+76)); }
  }
  hp.push(part(`M${headCX-80} ${headCY}Q${headCX-80} ${headCY-84} ${headCX} ${headCY-84}Q${headCX+80} ${headCY-84} ${headCX+80} ${headCY}Q${headCX+78} ${headCY+78} ${headCX} ${headCY+80}Q${headCX-78} ${headCY+78} ${headCX-80} ${headCY}Z`, c.skin, {dx:-10, dy:-6}));
  if(c.earrings && !back){
    const ex1 = view==='q' ? [headCX-72] : [headCX-76, headCX+76];
    ex1.forEach(x=> hp.push(`<circle cx="${x}" cy="${headCY+36}" r="11" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="${x}" cy="${headCY+36}" r="11" fill="none" stroke="${c.earrings}" stroke-width="4"/>`));
  }
  if(!back) hp.push(face(c, ex, headCX, headCY, t, o.look));
  if(c.glasses && !back){
    const fx = headCX + t*24;
    [fx-27+t*5, fx+27+t*5].forEach((x,i)=> hp.push(`<circle cx="${x}" cy="${headCY+4}" r="${21*(i&&t?0.85:1)}" fill="#fff" fill-opacity=".18" stroke="${INK}" stroke-width="5"/>`));
    hp.push(line(`M${fx-6+t*5} ${headCY+2}h12`,4));
  }
  hp.push(hairFront(c, headCX, headCY, t, view));
  parts.push(`<g transform="${hT}">${hp.join('')}</g>`);
  const body = parts.join('');
  return flip ? `<g transform="scale(-1,1)">${body}</g>` : body;
}

/* ------------------------------------------------------------------ */
/*  BISCUIT — the cat (recurring gag: always judging you)              */
/* ------------------------------------------------------------------ */
CAST.biscuit = {name:'BISCUIT', role:'The Cat Who Judges', c:'#F29A3E', belly:'#FFF1DC', eyes:INK, skin:'#F29A3E'};
function biscuit(o={}){
  const C = CAST.biscuit, ex = o.expr || 'neutral', view = o.view || 'q';
  const flip = view==='qL';
  const back = view==='back';
  const s = [];
  s.push(`<ellipse cx="0" cy="2" rx="90" ry="12" fill="#000" opacity=".18"/>`);
  // tail
  s.push(tube(`M50 -30Q120 -40 110 -110Q104 -150 80 -150`, 26, C.c));
  // body (loaf)
  const body = `M-78 -4Q-92 -96 -20 -118Q60 -128 76 -60Q86 -14 66 -4Z`;
  let stripes = ''; for(let i=0;i<4;i++) stripes += line(`M${-10+i*20} -122q8 18 -2 34`,6,shade(C.c,.78));
  s.push(part(body, C.c, {extra: stripes + (back?'':`<path d="M-58 -6Q-60 -60 -24 -70Q4 -60 0 -6Z" fill="${C.belly}"/>`)}));
  // paws
  if(!back){ s.push(part(ell(-44,-6,18,10), C.belly, {sw:4})); s.push(part(ell(-6,-6,18,10), C.belly, {sw:4})); }
  // head
  const hx = back ? 0 : -30, hy = -150;
  s.push(part(`M${hx-40} ${hy-46}L${hx-30} ${hy-92}L${hx-6} ${hy-62}Z`, C.c, {sw:4.5}));
  s.push(part(`M${hx+36} ${hy-50}L${hx+38} ${hy-96}L${hx+8} ${hy-64}Z`, C.c, {sw:4.5}));
  s.push(part(ell(hx, hy-14, 64, 54), C.c, {extra: back?'':`<path d="M${hx-30} ${hy+14}Q${hx} ${hy-14} ${hx+30} ${hy+14}Q${hx} ${hy+40} ${hx-30} ${hy+14}Z" fill="${C.belly}"/>`+line(`M${hx-10} ${hy-62}l4 16m10 -18l0 16m10 -14l-4 14`,5,shade(C.c,.78))}));
  if(!back){
    const E = EXPR[ex] || EXPR.neutral;
    // Biscuit's default is unimpressed: half-lidded
    const eyes = ex==='neutral' ? 'half' : E.eyes;
    const cc = {...C, lashes:false, brows:'soft', skin:C.c};
    const ff = face(cc, ex==='neutral'?'smug':ex, hx, hy-20, 0, 0);
    s.push(ff.replace(/<path d="M[^"]*" fill="none" stroke="#1E1B3A" stroke-width="4"[^>]*\/>$/,''));
    s.push(`<path d="M${hx-6} ${hy+6}h12l-6 7Z" fill="#E86A7A" stroke="${INK}" stroke-width="2.5"/>`);
    s.push(line(`M${hx-26} ${hy+10}h-34M${hx-26} ${hy+18}l-30 8M${hx+26} ${hy+10}h34M${hx+26} ${hy+18}l30 8`,2.5));
  }
  const g = s.join('');
  return flip ? `<g transform="scale(-1,1)">${g}</g>` : g;
}

root.STUDIO = { CAST, EXPR, POSE, draw, INK, shade };
})(typeof window!=='undefined' ? window : globalThis);
