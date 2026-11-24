/* =====================================================================
   Background crowd palette (director's note, Checkpoint 5 revision)
   Extras must never compete with the five main characters:
   - muted, desaturated mid-value clothing (no coral, mustard or teal: those belong to YOU/VALE, HALE and PIP)
   - no extras built on the HALE body (round glasses + moustache) or the PIP body (two buns): those features ARE the cast
   - VALE-body extras keep a different hair colour and a muted blazer; YOU-body extras never wear a beanie (rig rule)
   Overrides the shared PEOPLE pool for this production only (the engine file is unchanged). Pool indices stay valid.
   ===================================================================== */
(function () {
  const M = { slate: '#7A8296', sage: '#8E9B8A', rose: '#A88E8A', taupe: '#9C9180', plum: '#7E7391', denim: '#6F8299', khaki: '#A3A18A', stone: '#B0A79A', grey: '#8A8F99', navy: '#5F6676' };
  const lo = ['#4A4E5C', '#5A5560', '#3E4452', '#55505A'];
  const POOL = [
    ['YOU',  { hoodie: M.slate, jeans: lo[0], skin: SKIN.e, hairStyle: 'afro', hair: HAIR[0] }],
    ['VALE', { mic: false, blazer: M.sage, shirt: '#DCD6CA', trousers: lo[1], skin: SKIN.a, hair: HAIR[4] }],
    ['YOU',  { hoodie: M.taupe, jeans: lo[2], skin: SKIN.a, hairStyle: 'short', hair: HAIR[3] }],
    ['YOU',  { hoodie: M.grey, jeans: lo[0], skin: SKIN.d, hairStyle: 'short', hair: '#D8D2C6' }],            // older man (was a HALE body)
    ['VALE', { mic: false, blazer: M.plum, shirt: '#DCD6CA', trousers: lo[2], skin: SKIN.c, hair: HAIR[2] }],
    ['YOU',  { hoodie: M.khaki, jeans: lo[3], skin: SKIN.a, hairStyle: 'short', hair: HAIR[4] }],            // was a PIP body
    ['YOU',  { hoodie: M.sage, jeans: lo[0], skin: SKIN.c, hairStyle: 'bun', hair: HAIR[1] }],
    ['VALE', { mic: false, blazer: M.stone, shirt: '#E6E1D6', trousers: lo[3], skin: SKIN.e, hair: HAIR[3] }],
    ['YOU',  { hoodie: M.rose, jeans: lo[2], skin: SKIN.b, hairStyle: 'long', hair: HAIR[2] }],
    ['YOU',  { hoodie: M.navy, jeans: lo[1], skin: SKIN.b, hairStyle: 'short', hair: '#CFC8BA' }],            // older (was a HALE body)
    ['YOU',  { hoodie: M.denim, jeans: lo[0], skin: SKIN.e, hairStyle: 'afro', hair: HAIR[0] }],             // was a PIP body
    ['YOU',  { hoodie: M.denim, jeans: lo[3], skin: SKIN.d, hairStyle: 'short', hair: HAIR[0] }],
    ['VALE', { mic: false, blazer: M.grey, shirt: '#E6E1D6', trousers: lo[0], skin: SKIN.b, hair: HAIR[5] }],
    ['YOU',  { hoodie: M.stone, jeans: lo[2], skin: SKIN.e, hairStyle: 'short', hair: HAIR[0] }],
  ];
  POOL.forEach((e, i) => { PEOPLE[i] = e; });
})();
