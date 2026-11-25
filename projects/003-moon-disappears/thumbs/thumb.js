/* No. 03 thumbnails — layout roughs (rig). A = honest (sea low below the old high-water line). B = dramatic (sea pulling away). */
function voidMoon(x, y, r, glow = 1) {
  return `<defs><radialGradient id="vg${x}"><stop offset="0.55" stop-color="#9FB2FF" stop-opacity="${0.0}"/><stop offset="0.62" stop-color="#C9D6FF" stop-opacity="${0.55 * glow}"/><stop offset="1" stop-color="#7F8CFF" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="url(#vg${x})"/><circle cx="${x}" cy="${y}" r="${r}" fill="#020108"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#E9E4FF" stroke-width="5" opacity="${0.8 * glow}"/>`;
}
function thumbText(l1, l2, x = 90, y = 250) { return txt(x, y, l1, 150, PAL.cream, { stroke: PAL.ink, sw: 22, ls: 2 }) + txt(x, y + 160, l2, 150, PAL.mustard, { stroke: PAL.ink, sw: 22, ls: 2 }); }
const THUMBS = {
  thumb_A_honest: () => {
    const o = { t: 2, ls: { light: 0.03, lamps: 0.7, moon: 0, stars: 1, milky: 0.7 }, tide: 0.0, dryLine: 900, cityX0: 600, cityX1: 2400 };
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs>`;
    s += ENV.beach.layers.sky(o) + voidMoon(1350, 260, 170) + ENV.beach.layers.far(o) + ENV.beach.layers.sea(o) + ENV.beach.layers.sand(o);
    s += `<path d="M-900 900 C -200 890, 500 912, 1100 896 C 1700 884, 2300 906, 2820 894" stroke="#F3E9D2" stroke-width="6" stroke-dasharray="26 18" fill="none" opacity="0.8"/>` + txt(1180, 1050, 'YESTERDAY’S HIGH TIDE ↑', 34, PAL.cream, { anchor: 'middle', ls: 3, stroke: PAL.ink, sw: 8 });
    s += crowd([[1420, 1000, 0.8, 1, { pose: 'phone', look: [0.2, -0.8] }], [1560, 1010, 0.75, 6, { pose: 'pointing', look: [0.1, -0.9] }], [1700, 1000, 0.8, 3, { pose: 'phone', look: [-0.2, -0.8] }]]).replace(/x="1/g,'x="1');
    [1480, 1760].forEach(x => s += torchBeam(x + 70, 700, -80, 420, 0.9));
    s += place(480, 1180, 2.25, YOU({ t: 0, pose: 'handsOnHead', expression: 'terrified', look: [0.7, -0.8], marker: false, rimLightColor: '#BFD0FF' })) + thumbText('NO MOON', 'TONIGHT', 900, 640);
    return s + '</svg>'; },
  thumb_B_dramatic: () => {
    const o = { t: 2, ls: { light: 0.03, lamps: 0.8, moon: 0, stars: 1, milky: 0.4 }, tide: -1.6, dryLine: 820, cityX0: -900, cityX1: 2800 };
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs>`;
    s += ENV.beach.layers.sky(o) + voidMoon(960, 250, 220, 1.4) + ENV.beach.layers.far(o) + ENV.beach.layers.sea(o) + ENV.beach.layers.sand(o);
    s += `<rect x="-900" y="600" width="3720" height="200" fill="#1E2552"/>` + Array.from({ length: 18 }, (_, i) => `<ellipse cx="${-200 + i * 140}" cy="${650 + (i % 4) * 35}" rx="${40 + (i % 3) * 30}" ry="8" fill="#5FA8C8" opacity="0.5"/>`).join('');
    s += `<path d="M-900 600 C -200 590, 600 610, 1300 596 C 1900 586, 2400 604, 2820 596" stroke="#FFFFFF" stroke-width="8" opacity="0.7" fill="none"/>`;
    s += beachBoat(1550, 830, 0.8, MOON03.L(o), 0).replace('translate(1550,', 'rotate(10,1550,830) translate(1550,');
    s += crowd([[1200, 1020, 0.9, 1, { pose: 'phone', look: [-0.3, -0.8] }], [1380, 1030, 0.85, 3, { pose: 'pointing', look: [-0.5, -0.8] }], [1560, 1020, 0.9, 6, { pose: 'phone', look: [-0.6, -0.8] }]]);
    s += place(470, 1190, 2.25, YOU({ t: 0, pose: 'handsOnHead', expression: 'terrified', look: [0.9, -0.6], marker: false, rimLightColor: '#BFD0FF' })) + thumbText('THE MOON', 'IS GONE', 860, 560);
    return s + '</svg>'; },
  ref_you: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs><rect width="1920" height="1080" fill="#E9E1CF"/>` +
    place(600, 1000, 2.2, YOU({ t: 0, pose: 'handsOnHead', expression: 'terrified', look: [0.6, -0.6], marker: false })) + place(1350, 1000, 2.2, YOU({ t: 0, expression: 'neutral', marker: false })) + '</svg>',
};
