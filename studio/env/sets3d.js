/* =====================================================================
   STORY STUDIO — 3D sets (three.js r160 UMD)
   Soft "toy-real" interiors and exteriors: rounded forms, warm practical
   lights, ACES tone mapping, soft shadows, light fog. Characters are NOT
   in here: they're flat 2D cut-outs composited on top (frame.html).
   Each set: build(scene) -> { cam:{pos,look,fov}, bg }
   ===================================================================== */
(function(root){
const T = THREE;

/* ---------- helpers ---------- */
function rbox(w,h,d,r=0.04){
  r = Math.min(r, w/2-0.001, h/2-0.001, d/2-0.001);
  const s = new T.Shape(), x=-w/2+r, y=-h/2+r, W=w-2*r, H=h-2*r;
  s.moveTo(x, y-r); s.lineTo(x+W, y-r); s.quadraticCurveTo(x+W+r, y-r, x+W+r, y);
  s.lineTo(x+W+r, y+H); s.quadraticCurveTo(x+W+r, y+H+r, x+W, y+H+r);
  s.lineTo(x, y+H+r); s.quadraticCurveTo(x-r, y+H+r, x-r, y+H);
  s.lineTo(x-r, y); s.quadraticCurveTo(x-r, y-r, x, y-r);
  const g = new T.ExtrudeGeometry(s, {depth: Math.max(0.001,d-2*r), bevelEnabled:true, bevelThickness:r, bevelSize:r*0.98, bevelSegments:4, curveSegments:6});
  g.translate(0,0,-(d-2*r)/2);
  g.computeVertexNormals();
  return g;
}
const M = (color, rough=0.8, extra={}) => new T.MeshStandardMaterial({color, roughness:rough, metalness:0, ...extra});
const E = (color, intensity=1) => new T.MeshStandardMaterial({color:0x000000, emissive:color, emissiveIntensity:intensity});
function mesh(geo, mat, x=0,y=0,z=0, parent){
  const m = new T.Mesh(geo, mat); m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true;
  if(parent) parent.add(m); return m;
}
function box(scene, w,h,d, color, x,y,z, r=0.03, rough=0.8){ return mesh(rbox(w,h,d,r), typeof color==='object'?color:M(color,rough), x,y,z, scene); }
function canvasTex(w,h,fn, repeat){
  const c = document.createElement('canvas'); c.width=w; c.height=h; const g = c.getContext('2d'); fn(g,w,h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  if(repeat){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 8; return t;
}
function skyTex(stops){
  return canvasTex(16, 512, (g,w,h)=>{ const gr = g.createLinearGradient(0,0,0,h); stops.forEach(([o,c])=>gr.addColorStop(o,c)); g.fillStyle=gr; g.fillRect(0,0,w,h); });
}
function woodTex(base='#B9784A', line='#8E5532'){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle=base; g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){ const y=i*64; g.fillStyle = i%2? 'rgba(255,255,255,.05)':'rgba(0,0,0,.05)'; g.fillRect(0,y,w,64);
      g.fillStyle=line; g.fillRect(0,y,w,3); const off=(i*137)%w; g.fillRect(off,y,3,64); }
    for(let k=0;k<200;k++){ g.fillStyle='rgba(60,30,10,.06)'; g.fillRect(Math.random()*w, Math.random()*h, 40+Math.random()*80, 1.5); }
  }, [3,3]);
}
function brickTex(){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#E9DCC6'; g.fillRect(0,0,w,h);
    const bw=64, bh=28;
    for(let r=0;r<h/bh;r++) for(let c=-1;c<w/bw+1;c++){
      const x=c*bw+(r%2)*bw/2, y=r*bh; const v = 0.9+Math.random()*0.15;
      g.fillStyle=`rgb(${Math.round(176*v)},${Math.round(72*v)},${Math.round(58*v)})`; g.fillRect(x+3,y+3,bw-6,bh-6);
    }
  }, [4,3]);
}
function grassTex(){
  return canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#6DA94A'; g.fillRect(0,0,w,h);
    for(let i=0;i<5000;i++){ const v=Math.random(); g.fillStyle = v>.5?'rgba(140,200,90,.35)':'rgba(40,100,40,.25)'; g.fillRect(Math.random()*w, Math.random()*h, 2, 5); }
  }, [12,12]);
}
function lamp(scene, x,y,z, color=0xFFB866, intensity=6, dist=8, shade=0xF3E1C0){
  const L = new T.PointLight(color, intensity, dist, 1.6); L.position.set(x,y,z); L.castShadow = true;
  L.shadow.mapSize.set(512,512); L.shadow.bias = -0.004; scene.add(L);
  return L;
}
function tree(scene, x, z, s=1, leaf='#4E9A45'){
  mesh(new T.CylinderGeometry(0.12*s,0.18*s,1.6*s,10), M('#6B4A32'), x, 0.8*s, z, scene);
  const blobs = [[0,2.1,0,1],[0.6,1.8,0.2,.75],[-0.6,1.85,-0.1,.8],[0.1,2.6,0.1,.75],[0,1.9,0.55,.7]];
  blobs.forEach(([bx,by,bz,r],i)=> mesh(new T.IcosahedronGeometry(r*s,2), M(i%2?leaf:shadeHex(leaf,1.12),0.9,{flatShading:true}), x+bx*s, by*s, z+bz*s, scene));
}
function bush(scene,x,z,s=1,c='#4C8F3E'){ mesh(new T.IcosahedronGeometry(0.45*s,2), M(c,0.9,{flatShading:true}), x, 0.3*s, z, scene); }
function shadeHex(hex,k){ const c = new T.Color(hex); c.multiplyScalar(k); return '#'+c.getHexString(); }
function windowGlow(scene, w,h, x,y,z, color=0xFFC774, ry=0, frame='#FFFDF6', intensity=1.4, curtains, noGlass){
  const g = new T.Group(); g.position.set(x,y,z); g.rotation.y = ry; scene.add(g);
  if(!noGlass) mesh(new T.PlaneGeometry(w,h), E(color, intensity), 0,0,0, g);
  const f = 0.07;
  [[w+f*2,f,0,h/2],[w+f*2,f,0,-h/2],[f,h,-w/2,0],[f,h,w/2,0],[w,f*0.6,0,0],[f*0.6,h,0,0]].forEach(([ww,hh,xx,yy])=> mesh(rbox(ww,hh,0.08,0.02), M(frame,0.6), xx,yy,0.04, g));
  if(curtains) [-1,1].forEach(s=> mesh(rbox(w*0.22,h*1.05,0.05,0.02), M(curtains,0.9), s*(w/2-w*0.08), 0, 0.08, g));
  return g;
}

/* ------------------------------------------------------------------ */
/*  SET 1 — YOUR BEDROOM (night)                                       */
/* ------------------------------------------------------------------ */
function bedroom(scene){
  scene.background = new T.Color('#1B1E3A');
  const W=6.4, D=5.2, H=3.0;
  const floor = mesh(new T.PlaneGeometry(W,D), M('#fff',0.7,{map:woodTex('#B07448','#87512F')}), 0,0,0, scene); floor.rotation.x=-Math.PI/2; floor.castShadow=false;
  const wallM = M('#8FA88F',0.95), wallM2 = M('#87A087',0.95);
  const back = mesh(new T.PlaneGeometry(W,H), wallM, 0,H/2,-D/2, scene);
  const left = mesh(new T.PlaneGeometry(D,H), wallM2, -W/2,H/2,0, scene); left.rotation.y = Math.PI/2;
  const right = mesh(new T.PlaneGeometry(D,H), wallM2, W/2,H/2,0, scene); right.rotation.y = -Math.PI/2;
  const ceil = mesh(new T.PlaneGeometry(W,D), M('#C9C3B4',0.95), 0,H,0, scene); ceil.rotation.x = Math.PI/2;
  // wainscot
  box(scene, W, 0.9, 0.04, '#E8E1D0', 0,0.45,-D/2+0.02, 0.01);
  box(scene, 0.04, 0.9, D, '#E2DACA', -W/2+0.02,0.45,0, 0.01);
  box(scene, W, 0.06, 0.08, '#F4EEE2', 0,0.92,-D/2+0.05, 0.02);
  // window w/ night + Amara's window across the gap
  const winX = 0.5;
  const out = canvasTex(512,384,(g,w,h)=>{
    const gr = g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#1A2150'); gr.addColorStop(1,'#3B3F7A'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    for(let i=0;i<70;i++){ g.fillStyle='rgba(255,255,255,'+(.3+Math.random()*.6)+')'; g.fillRect(Math.random()*w, Math.random()*h*0.5, 2,2); }
    g.fillStyle='#2A2440'; g.fillRect(40,150,380,260);          // neighbour house wall
    g.fillStyle='#3A2F55'; g.beginPath(); g.moveTo(20,155); g.lineTo(230,60); g.lineTo(440,155); g.fill();
    g.fillStyle='#FFC86E'; g.fillRect(150,200,150,120);         // HER window (lit)
    g.fillStyle='#FFE3A8'; g.fillRect(160,210,62,100); g.fillRect(232,210,58,100);
    g.fillStyle='rgba(185,160,236,.9)'; g.fillRect(150,200,24,120); g.fillRect(276,200,24,120); // lilac curtains
  });
  mesh(new T.PlaneGeometry(2.0,1.5), new T.MeshBasicMaterial({map:out}), winX,1.75,-D/2+0.01, scene);
  windowGlow(scene, 2.0,1.5, winX,1.75,-D/2+0.02, 0x000000, 0, '#F7F2E8', 0, null, true);
  box(scene, 2.3, 0.08, 0.28, '#F7F2E8', winX,0.98,-D/2+0.14, 0.02);
  // moonlight through window
  const moon = new T.DirectionalLight(0x6F7DFF, 1.5); moon.position.set(winX+1, 4, -6); moon.target.position.set(0,0,0); moon.castShadow=true;
  moon.shadow.mapSize.set(2048,2048); Object.assign(moon.shadow.camera,{left:-5,right:5,top:5,bottom:-5}); scene.add(moon); scene.add(moon.target);
  // bed (left) — coral blanket
  box(scene, 2.0, 0.35, 2.4, '#7A5236', -2.0,0.25,-1.2, 0.05);
  box(scene, 1.9, 0.28, 2.3, '#F4EFE6', -2.0,0.55,-1.2, 0.1, 0.95);
  box(scene, 1.96, 0.18, 1.5, '#E5574D', -2.0,0.72,-0.75, 0.08, 0.95);
  box(scene, 2.0, 1.1, 0.12, '#7A5236', -2.0,0.75,-2.4, 0.04);
  box(scene, 0.8, 0.22, 0.45, '#FFFDF6', -2.45,0.78,-2.05, 0.1, 0.95);
  box(scene, 0.8, 0.22, 0.45, '#FFE3C8', -1.55,0.78,-2.05, 0.1, 0.95);
  // clothes pile on floor (he's a teenager)
  [['#2E2B6B',-0.9,0.4],['#F3E9D2',-0.7,0.7],['#3F8F5A',-1.1,0.8],['#E5574D',-0.6,0.3]].forEach(([c,x,z],i)=> mesh(new T.SphereGeometry(0.28,12,8), M(c,0.95), x, 0.08+i*0.03, z, scene).scale.set(1.3,0.35,1));
  // desk (right) + lamp + laptop glow
  box(scene, 1.8, 0.07, 0.8, '#D9B48A', 2.2,0.78,-2.1, 0.02, 0.6);
  [[-0.82,-0.32],[0.82,-0.32],[-0.82,0.32],[0.82,0.32]].forEach(([x,z])=> box(scene,0.06,0.78,0.06,'#3A2F2A',2.2+x,0.39,-2.1+z,0.02));
  box(scene, 0.6, 0.03, 0.4, '#3B3A4A', 2.0,0.83,-2.0, 0.01);
  const scr = mesh(rbox(0.6,0.4,0.03,0.01), E(0x9FD4FF,1.6), 2.0,1.04,-2.2, scene); scr.rotation.x = -0.25;
  lamp(scene, 2.0,1.1,-1.8, 0x9FD4FF, 1.2, 3);
  mesh(new T.CylinderGeometry(0.02,0.02,0.5,8), M('#2B2A40'), 2.75,1.06,-2.25, scene);
  mesh(new T.ConeGeometry(0.2,0.25,20,1,true), M('#FF5A4F',0.6,{side:T.DoubleSide}), 2.75,1.35,-2.2, scene);
  lamp(scene, 2.75,1.25,-2.15, 0xFFA040, 9, 6);
  box(scene, 0.55, 0.06, 0.55, '#2E2B6B', 1.9,0.48,-1.4, 0.03); // chair seat
  box(scene, 0.55, 0.6, 0.06, '#2E2B6B', 1.9,0.8,-1.15, 0.03);
  // shelf + books
  box(scene, 1.4, 0.05, 0.28, '#D9B48A', 2.3,2.0,-D/2+0.15, 0.01);
  ['#FF5A4F','#14B8A6','#F2B705','#5B4E8C','#F3E9D2','#3F8F5A','#E86A7A'].forEach((c,i)=> box(scene,0.12,0.3+((i*37)%10)/50,0.22,c,1.75+i*0.15,2.2,-D/2+0.15,0.015));
  // posters
  const poster = (c1,c2,x,y,w,h)=>{ const t=canvasTex(256,360,(g,W2,H2)=>{ g.fillStyle=c1; g.fillRect(0,0,W2,H2); g.fillStyle=c2; g.beginPath(); g.arc(W2/2,H2*0.42,W2*0.3,0,7); g.fill(); g.fillRect(30,H2*0.78,W2-60,14); g.fillRect(60,H2*0.86,W2-120,10); }); mesh(new T.PlaneGeometry(w,h), M('#fff',0.8,{map:t}), x,y,-D/2+0.015, scene); };
  poster('#27245C','#FF5A4F',-1.3,2.05,0.6,0.85); poster('#F2B705','#1E1B3A',-0.65,2.2,0.45,0.6);
  // string lights along back wall
  for(let i=0;i<22;i++){ const x=-W/2+0.2+i*(W-0.4)/21, y=2.75-Math.sin(i/21*Math.PI*3)*0.06-0.04*Math.sin(i);
    mesh(new T.SphereGeometry(0.035,8,6), E(i%3?0xFFD27A:0xFF9E7A, 3), x,y,-D/2+0.06, scene); }
  [-2,0,2].forEach(x=> lamp(scene, x,2.6,-D/2+0.4, 0xFFC47A, 1.4, 3.5));
  // rug + plant
  const rug = mesh(new T.CylinderGeometry(1.1,1.1,0.02,40), M('#2E3A7A',0.95), 0.2,0.01,0.2, scene);
  mesh(new T.TorusGeometry(0.95,0.03,6,40), M('#F3E9D2',0.9), 0.2,0.025,0.2, scene).rotation.x = Math.PI/2;
  mesh(new T.CylinderGeometry(0.16,0.12,0.35,16), M('#E86A4F',0.7), -0.4,0.18+0.0,-D/2+0.35, scene);
  for(let i=0;i<6;i++){ const l=mesh(new T.SphereGeometry(0.16,8,6), M('#4E9A45',0.8,{flatShading:true}), -0.4+Math.cos(i)*0.12, 0.5+i*0.06, -D/2+0.35+Math.sin(i)*0.1, scene); l.scale.set(1,1.6,0.5); l.rotation.z = Math.cos(i*2)*0.6; }
  scene.add(new T.HemisphereLight(0x7A84D0, 0x2A1E22, 0.32));
  scene.fog = new T.Fog('#1E1B3C', 6, 15);
  return { cam:{pos:[0.4,1.55,3.6], look:[0,1.2,-1.6], fov:42}, exposure:1.05 };
}

/* ------------------------------------------------------------------ */
/*  SET 2 — THE TWO HOUSES (dusk exterior, establishing)               */
/* ------------------------------------------------------------------ */
function houses(scene){
  scene.background = skyTex([[0,'#1C2260'],[0.4,'#4A3E8E'],[0.7,'#C2709A'],[0.88,'#FF9E7A'],[1,'#FFC58E']]);
  const g = mesh(new T.PlaneGeometry(80,80), M('#fff',1,{map:grassTex()}), 0,0,0, scene); g.rotation.x=-Math.PI/2;
  // road + sidewalk
  const road = mesh(new T.PlaneGeometry(80,4), M('#4A4858',0.9), 0,0.01,5.5, scene); road.rotation.x=-Math.PI/2;
  for(let i=-10;i<10;i++){ const l=mesh(new T.PlaneGeometry(1.2,0.12), M('#F3E9D2',0.8), i*3,0.02,5.5, scene); l.rotation.x=-Math.PI/2; }
  box(scene, 80, 0.12, 1.6, '#D8D2C8', 0,0.06,2.9, 0.02);
  function house(x, wall, roof, door, lit, curtain){
    const hg = new T.Group(); hg.position.x = x; scene.add(hg);
    mesh(rbox(5.2,3.6,4.2,0.06), M(wall,0.85), 0,1.8,-2.6, hg);
    // siding lines
    for(let i=0;i<10;i++) mesh(new T.BoxGeometry(5.22,0.025,0.02), M(shadeHex(wall,0.85)), 0,0.3+i*0.34,-0.49, hg);
    const rs = new T.Shape(); rs.moveTo(-3,0); rs.lineTo(0,1.9); rs.lineTo(3,0); rs.lineTo(-3,0);
    const rg = new T.ExtrudeGeometry(rs,{depth:4.8,bevelEnabled:false}); rg.translate(0,0,-2.4);
    mesh(rg, M(roof,0.75,{flatShading:true}), 0,3.6,-2.6, hg);
    mesh(rbox(0.5,1.2,0.5,0.03), M('#8E4A3A'), 1.6,4.6,-3.0, hg); // chimney
    // porch
    box(hg, 3.0, 0.25, 1.2, '#E8E1D0', 0,0.12,0.0, 0.03);
    box(hg, 3.2, 0.12, 1.4, roof, 0,2.4,0.0, 0.03);
    [-1.4,1.4].forEach(px=> box(hg, 0.14,2.2,0.14,'#FFFDF6', px,1.3,0.55, 0.03));
    box(hg, 0.95,1.75,0.1, door, 0,1.1,-0.47, 0.04);
    mesh(new T.SphereGeometry(0.05,8,6), M('#F2B705',0.3,{metalness:.6}), 0.32,1.05,-0.4, hg);
    windowGlow(hg, 0.9,0.9, -1.6,1.4,-0.46, lit[0]?0xFFC774:0x3A3F6A, 0, '#FFFDF6', lit[0]?1.6:0.6, curtain);
    windowGlow(hg, 0.9,0.9, 1.6,1.4,-0.46, lit[1]?0xFFC774:0x3A3F6A, 0, '#FFFDF6', lit[1]?1.6:0.6, curtain);
    windowGlow(hg, 1.0,0.9, -1.3,2.95,-0.46, lit[2]?0xFFC774:0x3A3F6A, 0, '#FFFDF6', lit[2]?1.8:0.6, curtain);
    windowGlow(hg, 1.0,0.9, 1.3,2.95,-0.46, lit[3]?0xFFC774:0x3A3F6A, 0, '#FFFDF6', lit[3]?1.8:0.6, curtain);
    lamp(hg, 0,2.15,0.2, 0xFFB45C, 5, 6);
    // path
    const p = mesh(new T.PlaneGeometry(1.0,2.4), M('#C9B9A2',0.9), 0,0.015,1.8, hg); p.rotation.x=-Math.PI/2;
    [-2.2,2.2].forEach(bx=> bush(hg, bx, 0.3, 1.1));
    function bush(par,x,z,s){ mesh(new T.IcosahedronGeometry(0.45*s,2), M('#4C8F3E',0.9,{flatShading:true}), x, 0.3*s, z, par); }
    return hg;
  }
  house(-3.4, '#F1D9B5', '#6A4A6E', '#FF5A4F', [1,0,0,1], '#FF5A4F');   // YOUR house (coral door)
  house(3.4, '#BFD8D2', '#3E4A6A', '#14B8A6', [0,1,1,1], '#B8A1EC');    // AMARA's house (teal door)
  // fence between
  for(let i=0;i<9;i++) box(scene, 0.1,0.9,0.06,'#FFFDF6', -0.0, 0.45, 1.4-i*0.55, 0.02);
  box(scene, 0.06,0.08,4.6,'#FFFDF6',0,0.75,-0.8,0.02);
  tree(scene, -8.2, -1.5, 1.4); tree(scene, 8.0, -2.0, 1.6, '#5AA04A'); tree(scene, -9.5,-6,1.8,'#3F7F3A'); tree(scene, 10,-7,1.9,'#3F7F3A');
  // street lamp
  mesh(new T.CylinderGeometry(0.06,0.08,3.6,10), M('#2B2A40',0.5), 6.4,1.8,3.6, scene);
  mesh(new T.SphereGeometry(0.2,12,10), E(0xFFD88A,3), 6.4,3.65,3.6, scene);
  lamp(scene, 6.4,3.5,3.6, 0xFFC27A, 10, 10);
  const sun = new T.DirectionalLight(0xFF9A6A, 1.1); sun.position.set(-14,3.5,6); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-14,right:14,top:10,bottom:-6,far:40}); scene.add(sun);
  scene.add(new T.HemisphereLight(0x8A7ED8, 0x2A3226, 0.55));
  scene.fog = new T.Fog('#7A5A8E', 12, 40);
  return { cam:{pos:[0,1.7,13.5], look:[0,2.0,0], fov:38}, exposure:1.0 };
}

/* ------------------------------------------------------------------ */
/*  SET 3 — LIVING ROOM + KITCHEN (Mum's kingdom, evening)             */
/* ------------------------------------------------------------------ */
function living(scene){
  scene.background = new T.Color('#2A2236');
  const W=8, D=6, H=3.1;
  const f = mesh(new T.PlaneGeometry(W,D), M('#fff',0.6,{map:woodTex('#A9693F','#7E4A2A')}), 0,0,0, scene); f.rotation.x=-Math.PI/2; f.castShadow=false;
  const wall = M('#E9D6BE',0.95);
  mesh(new T.PlaneGeometry(W,H), wall, 0,H/2,-D/2, scene);
  const l = mesh(new T.PlaneGeometry(D,H), M('#E2CDB2',0.95), -W/2,H/2,0, scene); l.rotation.y=Math.PI/2;
  const r = mesh(new T.PlaneGeometry(D,H), M('#E2CDB2',0.95), W/2,H/2,0, scene); r.rotation.y=-Math.PI/2;
  const ceil = mesh(new T.PlaneGeometry(W,D), M('#EFE3D0',0.95), 0,H,0, scene); ceil.rotation.x = Math.PI/2;
  // kitchen at back-right
  box(scene, 3.4, 0.92, 0.65, '#2F5E57', 2.2,0.46,-2.65, 0.03);
  box(scene, 3.5, 0.06, 0.7, '#F4EEE2', 2.2,0.95,-2.62, 0.02, 0.4);
  box(scene, 3.4, 0.7, 0.35, '#2F5E57', 2.2,2.15,-2.8, 0.03);
  box(scene, 1.8, 0.92, 0.9, '#2F5E57', 2.0,0.46,-1.1, 0.03);      // island
  box(scene, 1.9, 0.06, 1.0, '#F4EEE2', 2.0,0.95,-1.1, 0.02, 0.4);
  // pot on stove (jollof is ready)
  mesh(new T.CylinderGeometry(0.22,0.2,0.25,20), M('#C93A30',0.4), 1.4,1.1,-2.6, scene);
  mesh(new T.CylinderGeometry(0.23,0.23,0.03,20), M('#B53229',0.4), 1.4,1.24,-2.6, scene);
  [1.4,2.6].forEach(x=>{ mesh(new T.CylinderGeometry(0.01,0.01,0.8,6), M('#222'), x,2.7,-1.1, scene);
    mesh(new T.SphereGeometry(0.17,16,10,0,Math.PI*2,0,Math.PI/2), M('#F2B705',0.5,{side:T.DoubleSide}), x,2.28,-1.1, scene);
    mesh(new T.SphereGeometry(0.06,8,6), E(0xFFD27A,4), x,2.25,-1.1, scene);
    lamp(scene, x,2.15,-1.1, 0xFFC27A, 4, 5); });
  // window back-left (evening blue)
  windowGlow(scene, 1.8,1.4, -1.6,1.75,-D/2+0.02, 0x4A63B8, 0, '#FFFDF6', 0.9, '#E5574D');
  // sofa (cream) with coral cushions, facing camera-ish
  const sx=-1.4, sz=-0.2;
  box(scene, 2.8, 0.45, 1.0, '#EADBC4', sx,0.32,sz, 0.12, 0.95);
  box(scene, 2.8, 0.75, 0.3, '#E3D2B8', sx,0.75,sz-0.42, 0.14, 0.95);
  [-1.45,1.45].forEach(ax=> box(scene, 0.3,0.6,1.0,'#E3D2B8', sx+ax,0.5,sz, 0.13, 0.95));
  [-0.75,0.0,0.75].forEach(cx=> box(scene, 0.8,0.18,0.8,'#F2E6D3', sx+cx,0.62,sz+0.05, 0.08, 0.95));
  box(scene, 0.5,0.45,0.18,'#FF5A4F', sx-1.0,0.95,sz-0.25, 0.08, 0.95).rotation.z = 0.15;
  box(scene, 0.45,0.42,0.18,'#14B8A6', sx+1.0,0.93,sz-0.25, 0.08, 0.95).rotation.z = -0.12;
  // coffee table + rug
  box(scene, 1.3,0.06,0.7,'#7A5236', sx,0.42,sz+1.2, 0.03, 0.5);
  [[-0.55,-0.25],[0.55,-0.25],[-0.55,0.25],[0.55,0.25]].forEach(([x,z])=> box(scene,0.05,0.4,0.05,'#4A3326',sx+x,0.2,sz+1.2+z,0.02));
  const rug = mesh(rbox(3.2,0.02,2.2,0.01), M('#B5523F',0.95), sx,0.01,sz+0.9, scene);
  box(scene, 0.4,0.04,0.3,'#F3E9D2', sx-0.3,0.47,sz+1.2, 0.01);
  // floor lamp
  mesh(new T.CylinderGeometry(0.02,0.02,1.6,8), M('#2B2A40'), -3.3,0.8,-1.0, scene);
  mesh(new T.CylinderGeometry(0.22,0.3,0.35,20,1,true), M('#F7E6C4',0.8,{side:T.DoubleSide, emissive:0xFFB45C, emissiveIntensity:0.4}), -3.3,1.7,-1.0, scene);
  lamp(scene, -3.3,1.6,-1.0, 0xFFA040, 10, 7);
  // family photos + plant
  [['#F2B705',-2.6,2.1],['#14B8A6',-2.0,2.25],['#FF5A4F',-2.6,1.65]].forEach(([c,x,y])=>{ box(scene,0.42,0.5,0.04,'#3A2A22',x,y,-D/2+0.03,0.01); mesh(new T.PlaneGeometry(0.32,0.4), M(c,0.9), x,y,-D/2+0.06, scene); });
  mesh(new T.CylinderGeometry(0.22,0.18,0.45,16), M('#F3E9D2',0.6), 0.4,0.23,-2.5, scene);
  for(let i=0;i<8;i++){ const lf=mesh(new T.SphereGeometry(0.2,8,6), M('#3F8F3A',0.8,{flatShading:true}), 0.4+Math.cos(i*1.3)*0.2, 0.7+i*0.1, -2.5+Math.sin(i*1.3)*0.15, scene); lf.scale.set(0.6,1.8,0.4); lf.rotation.z = Math.cos(i*2.1)*0.7; }
  scene.add(new T.HemisphereLight(0xFFD6A8, 0x3A2620, 0.42));
  const key = new T.DirectionalLight(0xFFD6A8, 0.5); key.position.set(3,5,4); key.castShadow=true; key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6}); scene.add(key);
  scene.fog = new T.Fog('#3A2E3A', 9, 18);
  return { cam:{pos:[-0.3,1.6,4.6], look:[0,1.0,-1.2], fov:44}, exposure:1.0 };
}

/* ------------------------------------------------------------------ */
/*  SET 4 — WESTBROOK HIGH (front steps, bright day)                   */
/* ------------------------------------------------------------------ */
function school(scene){
  scene.background = skyTex([[0,'#4F8FD8'],[0.55,'#9CC6EC'],[0.85,'#FFD9A8'],[1,'#FFC48A']]);
  const g = mesh(new T.PlaneGeometry(90,90), M('#fff',1,{map:grassTex()}), 0,0,0, scene); g.rotation.x=-Math.PI/2;
  const plaza = mesh(new T.PlaneGeometry(16,9), M('#fff',0.9,{map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#E4DCCB';c.fillRect(0,0,w,h);c.strokeStyle='#CFC5B1';c.lineWidth=3;for(let i=0;i<=w;i+=64){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},[6,4])}), 0,0.01,2.5, scene); plaza.rotation.x=-Math.PI/2;
  const brick = M('#fff',0.9,{map:brickTex()});
  // main facade
  mesh(rbox(20,7,4,0.05), brick, 0,3.5,-4, scene);
  // central portico (cream) + columns
  box(scene, 7.6,7.4,4.4,'#EDE3C9',0,3.7,-3.9,0.05);
  box(scene, 8.2,0.6,1.6,'#F4EEE2',0,6.6,-1.2,0.05);
  for(let i=0;i<4;i++) mesh(new T.CylinderGeometry(0.3,0.34,5.2,20), M('#F7F2E6',0.6), -2.7+i*1.8,3.45,-1.0, scene);
  // steps
  for(let i=0;i<6;i++) box(scene, 9-i*0.3, 0.16, 1.9-i*0.25, '#E9E1D2', 0, 0.08+i*0.16, -0.7-i*0.12, 0.02, 0.9);
  // doors
  [-0.9,0.9].forEach(x=>{ box(scene,1.5,2.6,0.12,'#2F5E57',x,2.25,-1.68,0.04); windowGlow(scene,0.5,1.4,x,2.5,-1.6,0xBFE3FF,0,'#2F5E57',0.6); });
  // windows on brick wings
  for(let s of [-1,1]) for(let c=0;c<3;c++) for(let r=0;r<2;r++) windowGlow(scene,1.2,1.6,s*(5.6+c*2.0),2.2+r*2.6,-1.98,0xCFE8FA,0,'#F4EEE2',0.55);
  // sign
  const sign = canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#2F5E57';c.fillRect(0,0,w,h);c.fillStyle='#F4EEE2';c.font='900 78px Nunito';c.textAlign='center';c.fillText('WESTBROOK HIGH',w/2,92);});
  mesh(new T.PlaneGeometry(5.2,0.65), M('#fff',0.6,{map:sign}), 0,6.6,-0.39, scene);
  // trees + lamps
  tree(scene,-9,1.5,1.5); tree(scene,9.5,1.2,1.6,'#5AA04A'); tree(scene,-14,-1,1.9,'#3F7F3A'); tree(scene,14,-1,1.8,'#3F7F3A');
  [-5.5,5.5].forEach(x=>{ mesh(new T.CylinderGeometry(0.06,0.08,3.4,10), M('#2B2A40',0.5), x,1.7,2.2, scene); mesh(new T.SphereGeometry(0.18,12,8), M('#FFF6DA',0.3), x,3.45,2.2, scene); });
  // bench + bike rack
  box(scene, 2.0,0.08,0.5,'#B07448', -6.5,0.5,3.6, 0.02); [-0.8,0.8].forEach(x=>box(scene,0.08,0.5,0.45,'#2B2A40',-6.5+x,0.25,3.6,0.02));
  // clouds (soft spheres)
  [[-12,14,-30],[6,16,-34],[18,13,-28]].forEach(([x,y,z])=>{ for(let i=0;i<5;i++) mesh(new T.SphereGeometry(1.6+i%2,12,10), M('#FFFFFF',1,{emissive:0xffffff,emissiveIntensity:0.35}), x+i*1.6, y+(i%2)*0.6, z, scene); });
  const sun = new T.DirectionalLight(0xFFC98A, 2.6); sun.position.set(-16,7,9); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-16,right:16,top:12,bottom:-8,far:50}); scene.add(sun);
  scene.add(new T.HemisphereLight(0xBFD8FF, 0x6A5A3A, 0.75));
  scene.fog = new T.Fog('#F2D2B0', 20, 60);
  return { cam:{pos:[0,1.6,13], look:[0,2.6,-1], fov:40}, exposure:1.0 };
}


/* ------------------------------------------------------------------ */
/*  SET 5 — WESTBROOK CAFETERIA (midday, backlit by big windows)       */
/*  Objects tagged userData.fg render on the transparent foreground    */
/*  pass (the hero table in front of Noah & Mia).                      */
/* ------------------------------------------------------------------ */
function cafeteria(scene){
  scene.background = new T.Color('#CFE6F2');
  const W=18, D=16, H=4.2, BZ=-6.5;
  const tiles = canvasTex(512,512,(g,w,h)=>{ const n=8, sz=w/n; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ g.fillStyle=(i+j)%2?'#2F8F86':'#F1E8D4'; g.fillRect(i*sz,j*sz,sz,sz);} g.strokeStyle='rgba(0,0,0,.08)'; for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*sz,0);g.lineTo(i*sz,h);g.stroke();g.beginPath();g.moveTo(0,i*sz);g.lineTo(w,i*sz);g.stroke();} }, [W/4, D/4]);
  const floor = mesh(new T.PlaneGeometry(W,D), M('#fff',0.45,{map:tiles}), 0,0,0, scene); floor.rotation.x=-Math.PI/2; floor.castShadow=false;
  const wall = M('#F3E7CF',0.95);
  mesh(new T.PlaneGeometry(W,H), wall, 0,H/2,BZ, scene);
  const lw = mesh(new T.PlaneGeometry(D,H), M('#EBDDC2',0.95), -W/2,H/2,0, scene); lw.rotation.y=Math.PI/2;
  const rw = mesh(new T.PlaneGeometry(D,H), M('#EBDDC2',0.95), W/2,H/2,0, scene); rw.rotation.y=-Math.PI/2;
  const ceil = mesh(new T.PlaneGeometry(W,D), M('#F6F1E6',0.95), 0,H,0, scene); ceil.rotation.x=Math.PI/2;
  // teal wainscot band
  box(scene, W, 1.0, 0.05, '#2F8F86', 0,0.5,BZ+0.03, 0.01);
  box(scene, 0.05, 1.0, D, '#2F8F86', -W/2+0.03,0.5,0, 0.01);
  box(scene, 0.05, 1.0, D, '#2F8F86', W/2-0.03,0.5,0, 0.01);
  // big daylight windows on the back wall
  for(let i=0;i<5;i++) windowGlow(scene, 2.4, 2.2, -6.4+i*3.2, 2.35, BZ+0.02, 0x9FD2F2, 0, '#FFFDF6', 1.25);
  const sun = new T.DirectionalLight(0xFFF1DA, 2.2); sun.position.set(-4,7,-12); sun.target.position.set(0,0,2); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:40}); scene.add(sun); scene.add(sun.target);
  // pendant lights
  for(let i=-1;i<=1;i++) for(let j=0;j<3;j++){ const x=i*4.2, z=-4+j*3.2;
    mesh(new T.CylinderGeometry(0.01,0.01,0.9,6), M('#333'), x,H-0.45,z, scene);
    mesh(new T.CylinderGeometry(0.18,0.34,0.24,20,1,true), M('#2F8F86',0.5,{side:T.DoubleSide}), x,H-0.95,z, scene);
    mesh(new T.SphereGeometry(0.1,10,8), E(0xFFE2A8,3), x,H-1.02,z, scene);
    lamp(scene, x,H-1.1,z, 0xFFE0B0, 2.2, 6); }
  // serving counter (left)
  box(scene, 0.9, 1.0, 7, '#B8C2C8', -W/2+1.1,0.5,-1.5, 0.04, 0.35);
  box(scene, 1.0, 0.05, 7.1, '#E8EEF2', -W/2+1.1,1.03,-1.5, 0.02, 0.3);
  mesh(new T.BoxGeometry(0.02,0.5,7), new T.MeshStandardMaterial({color:0xDDF2FF, transparent:true, opacity:.35, roughness:.1}), -W/2+1.5,1.35,-1.5, scene);
  ['#E8A23A','#7DB24A','#D9583F','#F2D27A'].forEach((c,i)=> box(scene,0.6,0.08,0.9,c,-W/2+1.1,1.1,-4+i*1.6,0.03,0.6));
  const menu = canvasTex(1024,256,(c,w,h)=>{c.fillStyle='#22313A';c.fillRect(0,0,w,h);c.fillStyle='#FFC93C';c.font='900 96px Nunito';c.textAlign='center';c.fillText('TACO TUESDAY',w/2,150);c.fillStyle='#F3E7CF';c.font='800 44px Nunito';c.fillText('pizza · salad · fruit cups',w/2,215);});
  const mb = mesh(new T.PlaneGeometry(3.6,0.9), M('#fff',0.6,{map:menu}), -W/2+0.06,2.6,-1.5, scene); mb.rotation.y=Math.PI/2;
  // banner (right wall)
  const ban = canvasTex(1024,256,(c,w,h)=>{c.fillStyle='#2F8F86';c.fillRect(0,0,w,h);c.fillStyle='#FFF4DC';c.font='900 120px Nunito';c.textAlign='center';c.fillText('GO WOLVES!',w/2,170);});
  const bn = mesh(new T.PlaneGeometry(4,1), M('#fff',0.7,{map:ban}), W/2-0.06,2.7,-2, scene); bn.rotation.y=-Math.PI/2;
  // tables + benches
  const trayC = ['#E86A4F','#2F8F86','#F2B705','#7A6ADB','#FF6FAE'];
  function table(x, z, fg){
    const g = new T.Group(); g.position.set(x,0,z); scene.add(g);
    const top = mesh(rbox(2.8,0.07,0.95,0.03), M('#F7F4EC',0.4), 0,0.76,0, g);
    [[-1.2,-0.35],[1.2,-0.35],[-1.2,0.35],[1.2,0.35]].forEach(([lx,lz])=> mesh(new T.CylinderGeometry(0.035,0.035,0.74,8), M('#2F8F86',0.5), lx,0.37,lz, g));
    [-0.72,0.72].forEach(bz=>{ mesh(rbox(2.8,0.06,0.34,0.03), M('#2F8F86',0.5), 0,0.45,bz, g); [-1.1,1.1].forEach(lx=>mesh(new T.CylinderGeometry(0.03,0.03,0.44,8), M('#244F4A'), lx,0.22,bz, g)); });
    // trays + food
    for(let k=0;k<3;k++){ const tx=-0.9+k*0.9, tz=(k%2?0.18:-0.18);
      mesh(rbox(0.46,0.025,0.34,0.01), M(trayC[(k+Math.round(x+z))%5],0.5), tx,0.8,tz, g);
      mesh(new T.CylinderGeometry(0.1,0.1,0.03,16), M('#FFFFFF',0.4), tx-0.08,0.83,tz, g);
      mesh(new T.CylinderGeometry(0.035,0.03,0.12,10), M(k%2?'#FF5A4F':'#F2B705',0.4), tx+0.14,0.87,tz-0.08, g); }
    if(fg) g.traverse(m=>{ m.userData.fg = true; });
    return g;
  }
  [-3.6,-0.8].forEach(z=> [-4.4,0,4.4].forEach(x=> table(x,z)));
  table(-4.4,1.9); table(4.4,1.9);
  table(0,1.9,true);          // HERO table: Noah & Mia sit on its far bench (z = 1.18)
  // plants
  [[-7.6,-5.6],[7.6,-5.6]].forEach(([x,z])=>{ mesh(new T.CylinderGeometry(0.28,0.22,0.5,16), M('#E86A4F',0.6), x,0.25,z, scene);
    for(let i=0;i<9;i++){ const lf=mesh(new T.SphereGeometry(0.26,8,6), M('#3F8F3A',0.8,{flatShading:true}), x+Math.cos(i*1.3)*0.25, 0.75+i*0.12, z+Math.sin(i*1.3)*0.18, scene); lf.scale.set(0.6,1.8,0.4); lf.rotation.z=Math.cos(i*2.1)*0.7; } });
  scene.add(new T.HemisphereLight(0xEAF4FF, 0x8A7A60, 1.05));
  scene.fog = new T.Fog('#E4EEF2', 9, 26);
  return { cam:{pos:[0,1.7,7.5], look:[0,1.1,0], fov:42}, exposure:1.0,
    seats:{ mia:[-0.48,0,1.18], noah:[0.48,0,1.18], noahStand:[1.05,0,1.0] } };
}
root.SETS3D = { bedroom, houses, living, school, cafeteria };
})(window);
