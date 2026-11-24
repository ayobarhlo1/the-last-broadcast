/* =====================================================================
   ENV.home — Mr. Hale's living room (NEW). The grid keeps working: lamps ON at night (no candles).
   opts.ls: light 0 (night outside) .. 1 (daylight through the window), lamps 0..1, curtains 0 (open) .. 1 (closed)
   opts.tv: true (news on) · opts.therm 0..1 (window thermometer level; edges down in Scene 4)
   Layers (m): window 30 (view to the street) · room 9 (walls, furniture: ground) · fg 4 (armchair edge, plant)
   ===================================================================== */
ENV.home = {
  depths: { window: 30, room: 9, fg: 4 }, ground: 'room',
  layers: {
    /* the street seen through the window: reuses the CITY sky + a few houses, same light state */
    window: o => { const L = CITY.L(o), t = o.t ?? 0;
      return envLayer('city', 'sky', { t, ls: L }) + `<rect x="-900" y="560" width="3720" height="1200" fill="${CITY.c('#B9C8D6', '#100E2A', L)}"/>` + houses(640, CITY.c('#8C93A8', '#13113A', L), L.lamps > 0.1 ? 0.6 : 0, 5) +
        cityLamp(1500, 760, 0.7, L, -1); },
    room: o => { const L = CITY.L(o), t = o.t ?? 0, on = clamp(L.lamps), cur = o.curtains ?? 0;
      // interior colour: daylight value ↔ night value, warmed by the lamps when they are on (lamp-lit, not blue)
      const W = (day, night) => lerpColor(CITY.c(day, night, L), lerpColor(day, '#E9A866', 0.3), 0.72 * on * (1 - L.light));
      const wall = W('#E8D9B8', '#3A2E4A'), stripe = shadeColor(wall, 0.93), floor = W('#9A6A44', '#3A2620');
      let s = `<rect x="-900" y="-700" width="3720" height="1500" fill="${wall}"/>`;
      for (let x = -880; x < 2820; x += 70) s += `<rect x="${x}" y="-700" width="28" height="1500" fill="${stripe}"/>`;
      // window (cut-out: the window layer shows through) + frame + sill + curtains
      s = `<defs><mask id="homeWin"><rect x="-900" y="-700" width="3720" height="2480" fill="#fff"/><rect x="1180" y="190" width="520" height="420" fill="#000"/></mask></defs><g mask="url(#homeWin)">${s}</g>`;
      s += `<rect x="1180" y="190" width="520" height="420" fill="none" stroke="${PAL.ink}" stroke-width="10"/><path d="M1440 190 V610 M1180 400 H1700" stroke="${CITY.c('#F3E9D2', '#6B6790', L)}" stroke-width="10"/>`;
      s += `<rect x="1160" y="610" width="560" height="26" fill="${CITY.c('#F3E9D2', '#6B6790', L)}" stroke="${PAL.ink}" stroke-width="5"/>`;
      const cw = 80 + cur * 180, ccol = W(PAL.teal, '#14514F');
      s += `<path d="M1150 170 h${cw} q-20 240 10 460 h-${cw} Z" fill="${ccol}" stroke="${PAL.ink}" stroke-width="5"/><path d="M1730 170 h-${cw} q20 240 -10 460 h${cw} Z" fill="${ccol}" stroke="${PAL.ink}" stroke-width="5"/><rect x="1130" y="160" width="620" height="16" rx="8" fill="${PAL.ink}"/>`;
      // window thermometer (outside the glass, readable in close-up)
      const th = o.therm ?? 0.6; s += `<rect x="1640" y="250" width="26" height="150" rx="13" fill="#F3F6F5" stroke="${PAL.ink}" stroke-width="4"/><rect x="1647" y="${258 + 120 * (1 - th)}" width="12" height="${120 * th}" rx="6" fill="${PAL.coral}"/><circle cx="1653" cy="392" r="14" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="4"/>`;
      // floor + rug
      s += `<rect x="-900" y="800" width="3720" height="980" fill="${floor}"/><rect x="-900" y="800" width="3720" height="10" fill="#000" opacity="0.2"/>`;
      s += `<ellipse cx="900" cy="960" rx="620" ry="110" fill="${W('#B5654A', '#3A1E2A')}" stroke="${PAL.ink}" stroke-width="5"/><ellipse cx="900" cy="960" rx="520" ry="80" fill="none" stroke="${CITY.c(PAL.mustard, '#5A4A1A', L)}" stroke-width="6" opacity="0.7"/>`;
      // pictures on the wall
      [[180, 260, 150, 110, '#9ED8D6'], [380, 230, 110, 140, '#F2B78A'], [560, 280, 130, 95, '#C9A9D6']].forEach(([x, y, w, h, c]) => s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${W(c, '#2A2650')}" stroke="${PAL.ink}" stroke-width="7"/><path d="M${x + 12} ${y + h - 14} l${w * 0.3} ${-h * 0.4} l${w * 0.2} ${h * 0.2} l${w * 0.3} ${-h * 0.35}" stroke="${PAL.ink}" stroke-width="3" fill="none" opacity="0.4"/>`);
      // TV cabinet + TV with the news (generic graphics only)
      s += `<rect x="760" y="620" width="380" height="180" rx="10" fill="${W('#7A4A2C', '#2A1A14')}" stroke="${PAL.ink}" stroke-width="6"/><rect x="800" y="420" width="300" height="190" rx="12" fill="${PAL.ink}"/>`;
      if (o.tv !== false) { s += `<rect x="812" y="432" width="276" height="166" rx="6" fill="#1E2A6A"/>` + worldMap(830, 450, 240, 110, '#3A4A9A', null) + `<rect x="812" y="560" width="276" height="38" fill="${PAL.coral}"/>` + T(950, 586, 'AGENCIES INVESTIGATING', 15, PAL.cream, { weight: 900, ls: 1 });
        s += `<path d="M812 432 L700 1000 L1200 1000 L1088 432Z" fill="#9ED8F0" opacity="${(0.06 + 0.04 * Math.sin(t * 9)).toFixed(3)}"/>`; }
      // radio on the cabinet
      s += `<rect x="1150" y="560" width="120" height="70" rx="12" fill="${W(PAL.cream, '#4A4670')}" stroke="${PAL.ink}" stroke-width="5"/><circle cx="1185" cy="595" r="20" fill="${PAL.ink}" opacity="0.7"/><path d="M1220 580 h36 M1220 595 h36 M1220 610 h36" stroke="${PAL.ink}" stroke-width="4"/><path d="M1260 560 l20 -50" stroke="${PAL.ink}" stroke-width="4"/>`;
      // sofa (left) + coffee table with teapot and cups
      const sofa = W(PAL.teal, '#0E3F40');
      s += `<path d="M-60 640 h520 q30 0 30 30 v170 h-580 v-170 q0 -30 30 -30Z" fill="${sofa}" stroke="${PAL.ink}" stroke-width="6"/><rect x="-40" y="740" width="540" height="70" rx="20" fill="${shadeColor(sofa, 0.9)}" stroke="${PAL.ink}" stroke-width="5"/>` + cel('M-60 640 h520 q30 0 30 30 v170 h-580 v-170 q0 -30 30 -30Z', 0, 20, 0.15);
      s += `<ellipse cx="700" cy="870" rx="190" ry="40" fill="${W('#9A6A44', '#2A1A14')}" stroke="${PAL.ink}" stroke-width="6"/><path d="M560 880 v70 M840 880 v70" stroke="${PAL.ink}" stroke-width="10"/>`;
      s += `<path d="M640 860 q-6 -50 30 -56 h30 q36 6 30 56Z" fill="${W(PAL.cream, '#4A4670')}" stroke="${PAL.ink}" stroke-width="5"/><path d="M700 820 q34 -4 40 -20" stroke="${PAL.ink}" stroke-width="5" fill="none"/>` +
        [[770, 862], [600, 866]].map(([x, y]) => `<path d="M${x - 16} ${y - 26} h32 l-4 26 h-24Z" fill="${W(PAL.coral, '#4A1E2A')}" stroke="${PAL.ink}" stroke-width="4"/>`).join('') +
        [0, 1].map(i => `<path d="M${660 + i * 20} ${800 - ((t * 20 + i * 8) % 30)} q8 -14 0 -28" stroke="#fff" stroke-width="4" fill="none" opacity="0.5"/>`).join('');
      // floor lamp (right) — the warm key of the night state
      s += `<path d="M1760 800 V420" stroke="${PAL.ink}" stroke-width="10"/><path d="M1700 420 h120 l-20 -90 h-80Z" fill="${on > 0.05 ? lerpColor('#E8D9B8', '#FFE7B0', on) : CITY.c('#E8D9B8', '#6B6790', L)}" stroke="${PAL.ink}" stroke-width="6"/>`;
      if (on > 0.05) s += `<circle cx="1760" cy="400" r="360" fill="url(#bokehG)" opacity="${0.75 * on}"/>` + lightPool(1760, 820, 420, 90, '#FFC96B', 0.5 * on) + lightPool(1000, 500, 1200, 700, '#FFC96B', 0.18 * on);
      if (L.light > 0.3) s += `<path d="M1180 190 L1700 190 L1500 1000 L900 1000Z" fill="#FFF1C4" opacity="${(0.16 * L.light).toFixed(2)}"/>`;   // daylight through the window
      return s; },
    fg: o => { const L = CITY.L(o), d = CITY.c('#3A2E4A', '#07061A', L);
      return `<path d="M-900 1780 L-900 760 C -500 700, -260 740, -200 860 C -160 960, -180 1100, -120 1780Z" fill="${d}"/>`; },
  },
};
