/* Episode 01 preview — camera setups (one 3D plate each) + background extras */
const CAMS = {
  A:  { set:'cafeteria', pos:[0.3,1.62,6.6], look:[0.2,1.05,0.6], fov:40, blur:1.4 },     // establishing wide
  B:  { set:'cafeteria', pos:[0,1.28,4.0],  look:[0,1.12,1.0],  fov:34, blur:2.6 },     // two-shot at the table
  C:  { set:'cafeteria', pos:[-0.15,1.22,3.0], look:[-0.48,1.3,1.1], fov:30, blur:6 }, // Mia close-up
  D:  { set:'cafeteria', pos:[0.2,1.22,3.0], look:[0.48,1.3,1.1], fov:30, blur:6 },    // Noah close-up
  E:  { set:'cafeteria', pos:[1.2,1.5,0.4], look:[-0.6,1.0,-6], fov:46, blur:1.6 },     // reverse: the room
};
// background classmates, drawn with the cast rig, recoloured, placed INSIDE the 3D room
const EXTRAS = [
  ['noah', {noHat:true, skin:'#E0A47A', hair:'#3A2418', fit:{jacket:'#3E6FB0', top:'#FFFFFF', pants:'#2E2B3D'}, expr:'laugh'},  [-4.9,-0.2,-4.32]],
  ['mia',  {skin:'#B87A50', fit:{jacket:'#F2B705', scarf:'#E8413C', bag:'#E8413C'}, expr:'happy', view:'qL'},                  [-3.9,-0.2,-4.32]],
  ['kemi', {skin:'#F6D2B4', hair:'#6B4423', fit:{jacket:'#4C9A6A', pants:'#2E2B3D'}, expr:'smug'},                               [0.5,-0.2,-4.32]],
  ['kojo', {noHat:true, skin:'#4E2E1C', fit:{jacket:'#5B4E8C', sleeve:'#FFFFFF'}, expr:'laugh', view:'qL'},                      [4.0,-0.2,-4.32]],
  ['noah', {noHat:true, skin:'#7A4A2C', hair:'#160E0A', fit:{jacket:'#E86A4F', top:'#2B2B3D', pants:'#7FA7DA'}, expr:'happy'},   [-0.6,-0.2,-1.52]],
  ['mia',  {skin:'#F0C8A8', hair:'#8A5A30', fit:{jacket:'#8FD3C9', scarf:'#FF6FAE'}, expr:'neutral', view:'qL'},                  [4.9,-0.2,-1.52]],
  ['kemi', {skin:'#8A5232', fit:{jacket:'#F29A3E'}, expr:'laugh', view:'qL'},                                                     [-4.0,-0.2,-1.52]],
  ['kojo', {noHat:true, skin:'#C68A5C', fit:{jacket:'#E8413C', sleeve:'#222'}, expr:'neutral'},                                  [-4.6,-0.2,1.18]],
  ['noah', {noHat:true, skin:'#F6D2B4', hair:'#B8742E', fit:{jacket:'#2F8F86', top:'#FFF', pants:'#333'}, expr:'smug', view:'qL'},[4.8,-0.2,1.18]],
];
