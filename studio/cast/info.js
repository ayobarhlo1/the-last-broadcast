/* Character bible data for the sheets. Keep in sync with studio/BIBLE.md */
const INFO = {
  you: {
    heroScale:1.18, no:'01', accent:'#FF5A4F', tag:'The audience. Every story is told to him.',
    heroPose:'phone', heroExpr:'awkward', height:'18 · 5\'9"',
    palette:[['Beanie','#FF5A4F'],['Hoodie','#F3E9D2'],['Joggers','#2E2B6B'],['Skin','#A8673F'],['Hair','#24160F'],['Sole','#FF5A4F']],
    notes:[
      ['WHO','18. Smart, kind, overthinks everything. Brave in his head, awkward out loud. Has loved Amara since he was eight and has told nobody (everybody knows).'],
      ['ON SCREEN','Never speaks. The narrator talks TO him ("you"). He acts with his face, the beanie and his hands.'],
      ['TELL','The beanie tilts with his mood: back when he\'s confident, pulled down over his eyes when he\'s embarrassed.'],
      ['GAG','Rehearses a line in his head (thought bubble), then says something completely different.'],
    ],
    rules:['Coral beanie on in EVERY shot (even in bed).','Coral hoodie strings: the only coral on him besides the beanie.','Never drawn cool. Lovable, never smooth.'],
  },
  amara: {
    heroScale:1.08, headLift:12, no:'02', accent:'#14B8A6', tag:'The girl next door. Always one step ahead of you.',
    heroPose:'hips', heroExpr:'smug', height:'18 · 5\'6"',
    palette:[['Cardigan','#B8A1EC'],['Headband','#14B8A6'],['Jeans','#7FA7DA'],['Hoops','#F2B705'],['Skin','#6E3F27'],['Hair','#160D0A']],
    notes:[
      ['WHO','18. Lives next door; your window faces hers. Confident, quick, teasing, top of the class. Hides how soft she is behind jokes.'],
      ['VOICE','Warm, playful, never mean. Speaks in short lines. The narrator quotes her; she rarely gets a full voiced speech, so when she does, it lands.'],
      ['TELL','Headphones round her neck. She pulls them OFF when she really wants to listen to you.'],
      ['GAG','Raises one eyebrow (smug) and lets you dig your own hole.'],
    ],
    rules:['Teal headband and gold hoops always on.','The hair puff is her silhouette. Never flatten it.','She is never a prize. She has her own goals every episode.'],
  },
  tobi: {
    heroScale:1.08, no:'03', accent:'#F2B705', tag:'Your best friend. 100% confidence, 0% success.',
    heroPose:'point', heroExpr:'smug', height:'18 · 6\'1"',
    palette:[['Varsity','#F2B705'],['Sleeves','#FFF4DC'],['Bucket','#3F8F5A'],['High-tops','#E8413C'],['Skin','#85502F'],['Jeans','#26243A']],
    notes:[
      ['WHO','18. Loyal, loud, dramatic, a self-declared "love expert" who has never been on a date. Would take a bullet for you; would also make you bleed by accident.'],
      ['ROLE','Runs the "Expert Advice" chapter every episode. His plan always backfires, and that drives Act 2.'],
      ['TELL','Pushes his glasses up with one finger right before a terrible idea.'],
      ['GAG','Celebrates too early. Freeze-frame + record scratch.'],
    ],
    rules:['Bucket hat + round glasses = his silhouette.','His advice is never actually cruel. Wrong, not toxic.','Tallest of the cast. Keep the height gap in two-shots.'],
  },
  kemi: {
    heroScale:1.2, no:'04', accent:'#FF6FAE', tag:"Amara's best friend. Knows everything first.",
    heroPose:'phone', heroExpr:'smug', height:'18 · 5\'3"',
    palette:[['Top','#FF6FAE'],['Cargos','#5B4E8C'],['Beads','#F2B705'],['Skin','#C18556'],['Braids','#2B1A12'],['Sole','#FF6FAE']],
    notes:[
      ['WHO','18. Protective of Amara, terrifyingly observant, runs the school gossip network from her phone. Secretly rooting for you; she\'ll never admit it.'],
      ['ROLE','The gatekeeper. She tests YOU, and she spills the twist that turns an episode.'],
      ['TELL','Phone always in hand. Typing sound = trouble incoming.'],
      ['GAG','Appears silently in the background of shots she shouldn\'t be in.'],
    ],
    rules:['Box braids with gold beads always visible.','Never a villain. Sharp, never cruel.','The pink is hers alone: no other character wears it.'],
  },
  mum: {
    heroScale:1.08, headLift:10, no:'05', accent:'#0E8F6E', tag:'The boss of the house. Loves Amara more than you.',
    heroPose:'hips', heroExpr:'angry', height:'5\'5" (feels 7ft)',
    palette:[['Wrapper','#0E8F6E'],['Pattern','#F2B705'],['Slippers','#C9A227'],['Skin','#7B4A2D'],['Ink','#1E1B3A'],['Accent','#FFF4DC']],
    notes:[
      ['WHO','Your mum. Strict, dramatic, hilarious, a fantastic cook. Has been planning your wedding to Amara for ten years.'],
      ['ROLE','The obstacle AND the secret ally. Walks in at the worst possible moment.'],
      ['TELL','Hands on hips = you are in trouble. Arms open = Amara just walked in.'],
      ['GAG','Every scene she enters: "Have you eaten?" She asks Amara first.'],
    ],
    rules:['Headwrap always on, pattern always gold-on-emerald.','Her anger is comic, never frightening.','She gets ONE tender moment per episode, max.'],
  },
  biscuit: {
    no:'06', accent:'#F29A3E', tag:'The family cat. Judges you. Silently. Always.',
    heroPose:'idle', heroExpr:'neutral', height:'',
    palette:[['Fur','#F29A3E'],['Stripes','#BD7830'],['Belly','#FFF1DC'],['Nose','#E86A7A'],['Ink','#1E1B3A']],
    notes:[
      ['WHO','Orange tabby. Belongs to the house, loyal to Amara. Has seen every embarrassing thing you have ever done.'],
      ['ROLE','The reaction cutaway. After your most awkward beat, cut to Biscuit\'s half-lidded stare and a 1-second silence.'],
      ['TELL','Default face is unimpressed. Biscuit smiling means something has gone very right.'],
      ['GAG','Always sitting exactly where you need to be: your chair, your laptop, the last slice of pizza.'],
    ],
    rules:['Half-lidded eyes are the default. Never cutesy.','Max 3 cutaways per episode or it stops being funny.','Biscuit never talks.'],
  },
};
