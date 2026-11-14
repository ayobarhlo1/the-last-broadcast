/* =====================================================================
   THE LAST BROADCAST — rig v3: MR. HALE, PIP, GUST
   Same props as YOU / VALE: expression, pose, rimLightColor, rimSide,
   look, blink, t, marker. Load after rig.js.
   ===================================================================== */

// shared: an arm whose hand continues along the forearm (+offset deg)
function mkArm(sleeve, skin, w, handScale=1, cuff){
  return (A)=>{ const [sh,el,wr,ht,ho]=A; const ang=angleOf(el,wr)+(ho||0);
    return limb(sh,el,wr,sleeve,w) + (cuff?`<circle cx="${wr[0]}" cy="${wr[1]}" r="${w*0.48}" fill="${cuff}" stroke="${K}" stroke-width="5"/>`:'')
      + hand(ht, wr[0]+Math.cos(ang*Math.PI/180)*8, wr[1]+Math.sin(ang*Math.PI/180)*8, ang, skin, handScale); };
}

/* =====================================================================
   MR. HALE — hunched back, big round glasses, bushy grey brows,
   moustache, mustard cardigan. Head sits low and forward.
   ===================================================================== */
const HALE_STYLE = { skin:SKIN.a, cardigan:PAL.mustard, shirt:'#CFE7E4', trousers:'#55556A', shoe:'#5A3A2A', grey:'#CFC8BA' };
const HALE_POSES = {
  idle:       { head:[18,6,6],  L:[[-52,-190],[-74,-146],[-44,-118],'hip',160,'back'], R:[[54,-184],[66,-140],[60,-98],'rest',0], legs:'bent' },
  pointing:   { head:[12,0,-6], L:[[-52,-190],[-74,-146],[-44,-118],'hip',160,'back'], R:[[54,-184],[112,-198],[166,-214],'point',0], legs:'bent', shaky:true },
  runA:       { head:[18,6,8],  L:[[-52,-190],[-36,-152],[-4,-176],'fist',0], R:[[54,-184],[92,-156],[112,-124],'fist',0], legs:'knock' },
  runB:       { head:[18,6,8],  L:[[-52,-190],[-92,-156],[-112,-124],'fist',0], R:[[54,-184],[36,-152],[4,-176],'fist',0], legs:'knock' },
  carry:      { head:[16,4,4],  L:[[-52,-190],[-60,-140],[-24,-122],'fist',0], R:[[54,-184],[70,-140],[44,-122],'fist',180], legs:'bent' },
  wave:       { head:[14,4,8],  L:[[-52,-190],[-74,-146],[-44,-118],'hip',160,'back'], R:[[54,-184],[104,-226],[118,-290],'open',0], legs:'bent' },
  handsOnHead:{ head:[10,6,0],  L:[[-52,-190],[-134,-222],[-80,-290],'clutch',58], R:[[54,-184],[150,-222],[102,-290],'clutch',-58], legs:'knock' },
};
function HALE(p={}){
  const S={...HALE_STYLE,...(p.style||{})}, F=FACE[p.expression||'neutral'], P=(typeof p.pose==='object'?p.pose:HALE_POSES[p.pose||'idle']);
  const t=p.t||0, br=(p.breathe??Math.sin(t*1.6))*2, look=p.look||[0,0];
  const [hx,hy,hr]=P.head; const arm=mkArm(S.cardigan,S.skin,28,1.0,S.cardigan);
  let body='';
  // legs — slightly bent at the knee, loafers
  const LG={bent:[[-18,-96],[-14,-52],[-22,-12],[18,-96],[22,-50],[26,-12]], knock:[[-18,-96],[-4,-52],[-26,-12],[18,-96],[6,-52],[30,-12]]}[P.legs];
  if(p.walk!=null){ const w=p.walk; LG[2]=[LG[2][0]+Math.sin(w)*18,LG[2][1]]; LG[1]=[LG[1][0]+Math.sin(w)*9,LG[1][1]]; LG[5]=[LG[5][0]-Math.sin(w)*18,LG[5][1]]; LG[4]=[LG[4][0]-Math.sin(w)*9,LG[4][1]]; }
  body+=limb(LG[0],LG[1],LG[2],S.trousers,26)+limb(LG[3],LG[4],LG[5],S.trousers,26);
  const shoe=(x,dir)=>`<path d="M${x-18*dir} 0 C ${x-22*dir} -12, ${x-14*dir} -20, ${x} -20 L${x+16*dir} -18 C ${x+34*dir} -14, ${x+38*dir} -6, ${x+36*dir} 0Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M${x} -16 h${12*dir}" stroke="${K}" stroke-width="3"/>`;
  body+=shoe(LG[2][0],-1)+shoe(LG[5][0],1);
  if(P.L[5]==='back') body+=arm(P.L);   // hand on the small of the back, behind torso
  // torso with the hump rising up behind the head (upper-left)
  const torso=`M-60 -96 C -66 -130, -78 -172, -70 ${-204+br} C -60 ${-240+br}, -22 ${-252+br}, 10 ${-240+br} C 42 ${-232+br}, 62 -214, 64 -188 C 66 -156, 62 -122, 60 -96 Z`;
  body+=`<path d="${torso}" fill="${S.cardigan}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  body+=cel(torso,-18,-6,0.22);
  body+=castShadow(`M-70 -210 C -50 -246, -10 -252, 20 -238 L 20 -200 L-70 -180Z`,0.18,torso); // shade on hump
  body+=`<path d="M-10 -228 L 14 -170 L 38 -226" fill="${S.shirt}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`; // shirt V
  body+=`<path d="M14 -170 V-98" stroke="${K}" stroke-width="4"/>`;
  [-150,-128,-106].forEach(y=>body+=`<circle cx="4" cy="${y}" r="5" fill="${PAL.cream}" stroke="${K}" stroke-width="3"/>`);
  body+=`<path d="M-48 -128 h26 v18 h-26Z M 30 -128 h24 v18 h-24Z" fill="${shadeColor(S.cardigan,0.9)}" stroke="${K}" stroke-width="3.5"/>`; // pockets
  body+=`<path d="M-62 -104 H62" stroke="${K}" stroke-width="3.5" opacity="0.5"/>`;
  // head — bald, low, forward
  const HX=hx, HY=-232+hy;
  let h='';
  const headD=ellipseD(0,0,56,54);
  h+=`<circle cx="-56" cy="6" r="12" fill="${S.skin}" stroke="${K}" stroke-width="5"/><circle cx="56" cy="6" r="12" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
  h+=`<path d="M-58 -16 C -72 -8, -70 14, -60 22 M58 -16 C 72 -8, 70 14, 60 22" stroke="${K}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M-58 -16 C -72 -8, -70 14, -60 22 M58 -16 C 72 -8, 70 14, 60 22" stroke="${S.grey}" stroke-width="8" stroke-linecap="round" fill="none"/>`; // grey side tufts
  h+=`<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>`;
  h+=cel(headD,-16,-6,0.2);
  h+=`<path d="M-30 -40 C -18 -50, 0 -52, 12 -48" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.55"/>`; // scalp shine
  h+=`<path d="M-18 -34 q10 -4 20 0 M-14 -26 q8 -3 14 0" stroke="${K}" stroke-width="2.5" fill="none" opacity="${(p.expression==='shocked'||p.expression==='panicked')?0.55:0.25}" stroke-linecap="round"/>`; // forehead lines
  // eyes (slightly magnified behind lenses)
  const E=F.eye, blink=p.blink||0, shake=(p.expression==='panicked')?Math.sin(t*70)*1.5:0;
  const eo={...E, size:(E.size||1)*1.02, lid:Math.max(E.lid||0,blink), skin:S.skin, look, shake, rx:15, ry:18};
  h+=eye(-26,0,eo)+eye(28,0,eo);
  // big round glasses
  [[-26,0],[28,0]].forEach(([x,y])=>{
    h+=`<circle cx="${x}" cy="${y}" r="25" fill="#BFE8F0" opacity="0.22"/>`;
    h+=`<path d="M${x-16} ${y-14} q6 -8 14 -10" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.8"/>`;
    h+=`<circle cx="${x}" cy="${y}" r="25" fill="none" stroke="${K}" stroke-width="6"/>`; });
  h+=`<path d="M5 -4 q-2 -6 -4 0 M-1 -4 h6" stroke="${K}" stroke-width="5" fill="none"/><path d="M-51 -2 L-58 2 M53 -2 L58 2" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  // nose, moustache, mouth
  h+=`<path d="M0 18 q-10 2 -8 12 q6 4 12 0" fill="${shadeColor(S.skin,0.92)}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
  h+=mouth(F.mouth, 2+look[0]*4, 50, 0.85);
  h+=`<path d="M-30 34 C -20 24, -6 26, 2 32 C 10 26, 24 24, 34 34 C 26 44, 12 42, 2 38 C -8 42, -22 44, -30 34Z" fill="${S.grey}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>`;
  if(F.sweat) h+=sweat(54,-40)+sweat(-62,-20,0.7);
  h+=faceFX(F,[-26,28],0,t);
  // bushy grey brows float above the lenses
  const bb={...F.brow, len:36, w:13, color:S.grey, curve:(F.brow.curve??-6)-2};
  h+=brow(-26,-36,-1,bb)+brow(28,-36,1,bb);
  const jit = P.shaky ? Math.sin(t*40)*2 : 0;
  const head=g(h, `translate(${HX},${HY}) rotate(${hr+(p.nod||0)})`);
  let art = body + head;
  art += (P.L[5]==='back' ? '' : arm(P.L)) + g(arm(P.R), `translate(${jit},${-jit})`);
  let out = alive(withRim(art, p.rimLightColor, p.rimSide||1), p, F);
  out = `<ellipse cx="0" cy="4" rx="80" ry="12" fill="#000" opacity="0.28"/>` + out;
  if(p.marker!==false) out += g(marker({t, ...(p.marker||{})}), `translate(${HX*0.6},${HY-150})`);
  return out;
}

/* =====================================================================
   PIP — small, big head, bouncy. Teal hoodie, two buns, freckles.
   p.bounce: 0..1 (omit to auto-bounce from t). Squash on landing.
   ===================================================================== */
const PIP_STYLE = { skin:SKIN.c, hoodie:PAL.teal, pants:PAL.indigo, hair:'#2A1B14', shoe:PAL.white, lace:PAL.coral };
const PIP_POSES = {
  idle:       { head:[0,0,-4], L:[[-34,-124],[-56,-100],[-64,-74],'rest',0], R:[[34,-124],[56,-100],[64,-74],'rest',0], legs:'apart' },
  pointing:   { head:[4,-2,6], L:[[-34,-124],[-56,-100],[-64,-74],'rest',0], R:[[34,-124],[78,-146],[122,-168],'point',0], legs:'apart' },
  runA:       { head:[2,2,6],  L:[[-34,-124],[-26,-100],[-4,-116],'fist',0], R:[[34,-124],[64,-104],[78,-82],'fist',0], legs:'apart' },
  runB:       { head:[2,2,6],  L:[[-34,-124],[-64,-104],[-78,-82],'fist',0], R:[[34,-124],[26,-100],[4,-116],'fist',0], legs:'apart' },
  wave:       { head:[2,0,-6], L:[[-34,-124],[-56,-100],[-64,-74],'rest',0], R:[[34,-124],[74,-150],[86,-204],'open',0], legs:'apart' },
  handsOnHead:{ head:[0,4,0],  L:[[-34,-124],[-98,-150],[-76,-222],'clutch',72], R:[[34,-124],[98,-150],[76,-222],'clutch',-72], legs:'knock' },
};
function PIP(p={}){
  const S={...PIP_STYLE,...(p.style||{})}, F=FACE[p.expression||'neutral'], P=(typeof p.pose==='object'?p.pose:PIP_POSES[p.pose||'idle']);
  const t=p.t||0, look=p.look||[0,0];
  const b = p.bounce ?? Math.abs(Math.sin(t*5));       // 0 = on ground, 1 = top of hop
  const lift=b*16, sq=(1-b)*0.06;                        // squash when landing
  const [hx,hy,hr]=P.head; const arm=mkArm(S.hoodie,S.skin,22,0.85,S.hoodie);
  let body='';
  const LG={apart:[[-14,-62],[-22,-32],[-22,-10],[14,-62],[22,-32],[24,-10]], knock:[[-14,-62],[-4,-34],[-20,-10],[14,-62],[4,-34],[22,-10]]}[P.legs];
  if(p.walk!=null){ const w=p.walk; LG[2]=[LG[2][0]+Math.sin(w)*18,LG[2][1]]; LG[1]=[LG[1][0]+Math.sin(w)*9,LG[1][1]]; LG[5]=[LG[5][0]-Math.sin(w)*18,LG[5][1]]; LG[4]=[LG[4][0]-Math.sin(w)*9,LG[4][1]]; }
  body+=limb(LG[0],LG[1],LG[2],S.pants,22)+limb(LG[3],LG[4],LG[5],S.pants,22);
  const shoe=(x,dir)=>`<path d="M${x-18*dir} 0 C ${x-22*dir} -14, ${x-10*dir} -22, ${x+4*dir} -20 C ${x+24*dir} -18, ${x+30*dir} -8, ${x+28*dir} 0Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M${x-4*dir} -14 l${8*dir} 4 m${-4*dir} -8 l${8*dir} 4" stroke="${S.lace}" stroke-width="3.5" stroke-linecap="round"/>`;
  body+=shoe(LG[2][0],-1)+shoe(LG[5][0],1);
  body+=arm(P.L);
  const torso=`M-36 -128 C -46 -110, -50 -84, -46 -58 L 46 -58 C 50 -84, 46 -110, 36 -128 C 16 -138, -16 -138, -36 -128Z`;
  body+=`<path d="${torso}" fill="${S.hoodie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  body+=cel(torso,-14,-4,0.22);
  body+=`<path d="M-26 -86 C -26 -66, 26 -66, 26 -86Z" fill="none" stroke="${K}" stroke-width="4"/>`;
  body+=`<path d="M-8 -130 v18 M8 -130 v16" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`;
  body+=`<path d="M-46 -66 H46" stroke="${K}" stroke-width="3.5" opacity="0.5"/>`;
  // head — big relative to body
  const HX=hx, HY=-186+hy;
  let h='';
  const headD=ellipseD(0,0,54,52);
  h+=`<circle cx="-46" cy="-52" r="22" fill="${S.hair}" stroke="${K}" stroke-width="5"/><circle cx="46" cy="-52" r="22" fill="${S.hair}" stroke="${K}" stroke-width="5"/>`; // buns
  h+=`<path d="M-46 -60 q6 -8 14 -6 M38 -66 q6 -4 12 0" stroke="#fff" stroke-width="3.5" opacity="0.25" fill="none" stroke-linecap="round"/>`;
  h+=`<circle cx="-54" cy="6" r="10" fill="${S.skin}" stroke="${K}" stroke-width="5"/><circle cx="54" cy="6" r="10" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
  h+=`<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>`;
  h+=cel(headD,-14,-6,0.2);
  h+=`<path d="M-52 -10 C -54 -54, 54 -54, 52 -10 C 40 -30, 20 -34, 4 -24 C -14 -36, -38 -30, -52 -10Z" fill="${S.hair}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`; // hairline
  h+=castShadow(`M-52 -12 C -38 -28, -14 -32, 4 -20 C 20 -30, 40 -28, 52 -12 L52 -4 C 30 -18, -30 -18, -52 -4Z`,0.25,headD);
  const E=F.eye, blink=p.blink||0, shake=(p.expression==='panicked')?Math.sin(t*70)*1.5:0;
  const eo={...E, size:(E.size||1)*1.12, lid:Math.max((E.lid||0)*0.7,blink), skin:S.skin, look, shake, rx:15, ry:18};
  h+=eye(-20,4,eo)+eye(22,4,eo);
  [[-34,24],[-28,30],[-38,30],[34,24],[30,30],[40,30]].forEach(([x,y])=>h+=`<circle cx="${x}" cy="${y}" r="2.2" fill="${shadeColor(S.skin,0.7)}"/>`); // freckles
  h+=`<ellipse cx="-36" cy="22" rx="10" ry="6" fill="${PAL.coral}" opacity="0.3"/><ellipse cx="38" cy="22" rx="10" ry="6" fill="${PAL.coral}" opacity="0.3"/>`;
  h+=mouth(F.mouth, 2+look[0]*4, 34, 0.8);
  if(F.sweat) h+=sweat(50,-30,0.8);
  h+=faceFX(F,[-20,22],4,t,0.85);
  h+=brow(-20,-22,-1,{...F.brow,len:24,w:8})+brow(22,-22,1,{...F.brow,len:24,w:8});
  const head=g(h, `translate(${HX},${HY}) rotate(${hr+(p.nod||0)})`);
  let art = body + head + arm(P.R);
  let out = alive(withRim(art, p.rimLightColor, p.rimSide||1), p, F);
  out = g(out, `translate(0,${-lift}) scale(${1+sq},${1-sq})`);
  out = `<ellipse cx="0" cy="4" rx="${56-b*14}" ry="${10-b*3}" fill="#000" opacity="${0.28-b*0.1}"/>` + out;
  if(p.marker!==false) out += g(marker({t, ...(p.marker||{})}), `translate(${HX*0.6},${HY-lift-130}) scale(0.85)`);
  return out;
}

/* =====================================================================
   GUST — the windsock. Points at the wrong danger.
   p.angle: sock direction in degrees (0 = right, 90 = hanging limp,
   180 = left). p.flutter: 0..1 wind strength. Face stays upright.
   ===================================================================== */
const GUST_STYLE = { a:PAL.coral, b:PAL.cream, pole:K, cap:PAL.mustard };
function GUST(p={}){
  const S={...GUST_STYLE,...(p.style||{})}, F=FACE[p.expression||'neutral'];
  const t=p.t||0, ang=p.angle??80, fl=p.flutter??0.3, look=p.look||[0,0];
  let art='';
  // pole + base
  art+=`<path d="M-30 0 L-22 -14 L22 -14 L30 0Z" fill="${PAL.indigo}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
  art+=`<rect x="-6" y="-270" width="12" height="258" rx="6" fill="${S.pole}"/>`;
  art+=`<rect x="-2" y="-266" width="3" height="246" fill="#fff" opacity="0.15"/>`;
  // sock: chain of segments, each bending a little with the wind
  const segs=[[0,38,36,32],[38,74,32,27],[74,106,27,22],[106,134,22,17]];
  let chain='';
  for(let i=segs.length-1;i>=0;i--){
    const [x1,x2,h1,h2]=segs[i]; const bend=Math.sin(t*7+i*0.9)*fl*8*(i+1)/2;
    const d=`M${x1} ${-h1} L${x2} ${-h2} L${x2} ${h2} L${x1} ${h1}Z`;
    let seg=`<path d="${d}" fill="${i%2?S.b:S.a}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
    seg+=castShadow(`M${x1} ${h1*0.35} L${x2} ${h2*0.35} L${x2} ${h2} L${x1} ${h1}Z`,0.22);
    chain = g(seg + (chain?g(chain,''):''), i===0?'':`rotate(${bend},${x1},0)`);
    if(i>0) chain=chain; // nested so each segment follows the one before
  }
  // mouth ring
  const ring=`<ellipse cx="0" cy="0" rx="10" ry="38" fill="${shadeColor(S.a,0.75)}" stroke="${K}" stroke-width="5"/><ellipse cx="2" cy="0" rx="5" ry="30" fill="${K}" opacity="0.5"/>`;
  const sock=g(chain+ring, `translate(0,-256) rotate(${ang})`);
  art+=sock;
  art+=`<circle cx="0" cy="-272" r="11" fill="${S.cap}" stroke="${K}" stroke-width="4.5"/>`;
  // face on the first segment, counter-rotated so it always reads upright
  const fx=Math.cos(ang*Math.PI/180)*20, fy=-256+Math.sin(ang*Math.PI/180)*20;
  let f='';
  const E=F.eye, blink=p.blink||0, shake=(p.expression==='panicked')?Math.sin(t*70)*1.5:0;
  const skin=S.a;
  const eo={...E, size:(E.size||1)*0.9, lid:Math.max(E.lid||0,blink), skin, look, shake, rx:13, ry:16};
  f+=eye(-11,-6,eo)+eye(13,-6,eo);
  f+=mouth(F.mouth, 1+look[0]*3, 18, 0.62);
  f+=brow(-11,-28,-1,{...F.brow,len:20,w:7})+brow(13,-28,1,{...F.brow,len:20,w:7});
  if(F.sweat) f+=sweat(28,-30,0.6);
  f+=faceFX(F,[-11,13],-6,t,0.6);
  art+=g(f, `translate(${fx},${fy})`);
  let out = alive(withRim(art, p.rimLightColor, p.rimSide||1), p, F);
  return `<ellipse cx="0" cy="4" rx="42" ry="8" fill="#000" opacity="0.25"/>` + out;
}

const CAST_V3 = { YOU, VALE, HALE, PIP, GUST };
const POSES = { YOU: YOU_POSES, VALE: VALE_POSES, HALE: HALE_POSES, PIP: PIP_POSES };
if(typeof module!=='undefined') module.exports={PAL,SKIN,FACE,marker,MARKER_DEFS,place,...CAST_V3};

/* =====================================================================
   PEOPLE — a pool of varied extras built from all four bodies.
   person(i, props) draws pool entry i (wraps around). Use for crowds,
   neighbours, shoppers, strangers. Never gives anyone a coral beanie.
   ===================================================================== */
const HAIR = ['#1A110C', '#2A1B14', '#5A3A22', '#8A5A2A', '#C9A36A', '#3A2A4A'];
const PEOPLE = [
  ['YOU',  { hoodie: '#6B5CA5', jeans: '#2A2A3A', skin: SKIN.e, hairStyle: 'afro', hair: HAIR[0] }],
  ['VALE', { mic: false, blazer: PAL.teal, shirt: PAL.cream, trousers: '#2A2A3A', skin: SKIN.a, hair: HAIR[4] }],
  ['YOU',  { hoodie: PAL.mustard, jeans: '#3A3577', skin: SKIN.a, hairStyle: 'short', hair: HAIR[3] }],
  ['HALE', { cardigan: '#9ED8D6', trousers: '#4A4A5A', skin: SKIN.d, grey: '#E6E1D6' }],
  ['VALE', { mic: false, blazer: '#6B5CA5', shirt: PAL.white, trousers: PAL.indigo, skin: SKIN.c, hair: HAIR[0] }],
  ['PIP',  { hoodie: PAL.mustard, pants: '#3A3577', skin: SKIN.a, hair: HAIR[4] }],
  ['YOU',  { hoodie: '#9ED8D6', jeans: '#2A2A3A', skin: SKIN.c, hairStyle: 'bun', hair: HAIR[1] }],
  ['VALE', { mic: false, blazer: PAL.mustard, shirt: PAL.white, trousers: '#3A3577', skin: SKIN.e, hair: HAIR[1] }],
  ['YOU',  { hoodie: '#D95D39', jeans: '#2A2A3A', skin: SKIN.b, hairStyle: 'long', hair: HAIR[2] }],
  ['HALE', { cardigan: '#6B5CA5', trousers: '#3A3A4A', skin: SKIN.b, grey: '#CFC8BA' }],
  ['PIP',  { hoodie: '#6B5CA5', pants: '#2A2A3A', skin: SKIN.e, hair: HAIR[0] }],
  ['YOU',  { hoodie: PAL.teal, jeans: '#4A4A5A', skin: SKIN.d, hairStyle: 'short', hair: HAIR[0] }],
  ['VALE', { mic: false, blazer: '#9ED8D6', shirt: PAL.white, trousers: '#2A2A3A', skin: SKIN.b, hair: HAIR[5] }],
  ['YOU',  { hoodie: '#F2EFE6', jeans: '#3A3577', skin: SKIN.e, hairStyle: 'short', hair: HAIR[0] }],
];
function person(i, p = {}) {
  const [rig, style] = PEOPLE[((i % PEOPLE.length) + PEOPLE.length) % PEOPLE.length];
  const fn = { YOU, VALE, HALE, PIP }[rig];
  const props = { seed: i * 1.7, marker: false, ...p, style: { ...style, ...(p.style || {}) } };
  const set = { YOU: YOU_POSES, VALE: VALE_POSES, HALE: HALE_POSES, PIP: PIP_POSES }[rig];
  if (typeof props.pose === 'string' && !set[props.pose]) props.pose = (set.shrug && /present|explain|wave/.test(props.pose)) ? 'shrug' : (set.wave && /present|explain|shrug/.test(props.pose)) ? 'wave' : 'idle';
  if (typeof props.pose === 'object' && rig !== 'YOU') props.pose = 'idle';
  return fn(props);
}
/* crowd(c, specs, o): specs = [[x, y, scale, poolIndex, props], …]; o.depth adds haze and softness for far rows */
function crowd(specs, o = {}) {
  const body = specs.map(([x, y, s, i, p]) => place(x, y, s, person(i, p || {}))).join('');
  if (!o.far) return body;
  return `<g opacity="${o.op ?? 0.88}" filter="url(#dof2)">${body}</g>`;
}
