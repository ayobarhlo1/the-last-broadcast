"""No. 03 — writes every scenes/S*/scene.json from one compact shot list (source of truth for the edit).
Run: python3 storyboard/build_scenes.py  (then tools/plan.py)."""
import json, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SETS = {
    'beach':    [('sky', 90, 'slow'), ('far', 45, 'static'), ('sea', 26, 'slow'), ('sand', 14, 'slow'), ('fg', 5, 'static')],
    'seafront': [('sky', 90, 'slow'), ('skyline', 60, 'static'), ('water', 30, 'slow'), ('promenade', 14, 'static'), ('stall', 13, 'slow'), ('fg', 5, 'static')],
    'city':     [('sky', 90, 'slow'), ('far', 55, 'static'), ('mid', 16, 'static'), ('near', 10, 'static'), ('fg', 4.5, 'static')],
    'park':     [('sky', 90, 'slow'), ('far', 55, 'static'), ('treeline', 30, 'static'), ('lawn', 16, 'static'), ('near', 9, 'static'), ('wall', 5, 'static')],
    'home':     [('window', 30, 'static'), ('room', 9, 'static'), ('fg', 4, 'static')],
    'rooftop':  [('sky', 70, 'slow'), ('mid', 12, 'static'), ('fg', 5, 'static')],
}
def SET(env, opts=None, skip=(), only=None, upd=None):
    out = []
    for name, d, u in SETS[env]:
        if name in skip or (only and name not in only): continue
        out.append({'name': name, 'env': f'{env}.{name}', 'depth': d, 'update': (upd or {}).get(name, u), 'lit': 0, 'opts': opts or {}})
    return out
def ch(name, depth, lit=0.35, upd='full'): return {'name': name, 'draw': name, 'depth': depth, 'lit': lit, 'update': upd}
def scr(name): return {'name': name, 'draw': name, 'screen': True}
def flat(id, frm, size, purpose, draw, **k): return {'id': id, 'from': frm, 'type': 'flat', 'size': size, 'purpose': purpose, 'layers': [scr(draw)] + [scr(x) for x in k.pop('extra', [])], **k}
GROUND = {'sand', 'promenade', 'mid', 'lawn', 'room'}
def stage(id, frm, size, purpose, layers, cam, **k):
    if 'target' not in cam and not k.get('focus'):
        chars = [l['name'] for l in layers if l.get('draw') and not l.get('screen')]
        grounds = [l['name'] for l in layers if l['name'] in GROUND]
        cam = {**cam, 'target': (chars or grounds or [layers[-1]['name']])[0]}
    return {'id': id, 'from': frm, 'type': 'stage', 'size': size, 'purpose': purpose, 'layers': layers, 'camera': cam, **k}
CUT = None
def tr(t, m): return {'type': t, 'motivation': m}

# light states (opts.ls for the MOON03 sets; CITY.L for city/park/home/rooftop)
MOONLIT = {'ls': {'light': 0.04, 'lamps': 0.55, 'moon': 1, 'stars': 0.5}}
DARK = {'ls': {'light': 0.02, 'lamps': 0.6, 'moon': 0, 'stars': 1, 'milky': 0.5}}
MW = {'ls': {'light': 0.02, 'lamps': 0.4, 'moon': 0, 'stars': 1, 'milky': 1}}
DAWN = {'ls': {'light': 0.55, 'lamps': 0.1, 'moon': 0, 'warm': 1}, 'sunX': 560}
DAY = {'ls': {'light': 1, 'lamps': 0, 'moon': 0}}
CUTPOWER = {'powerCut': True, 'fire': 1}

# ---- v3 camera vocabulary: bigger, motivated, varied ----
def C(move, amount=None, hh=0.15, **k):
    d = {'move': move, 'handheld': hh}
    if amount is not None: d['amount'] = amount
    d.update(k); return d
WHIP = lambda m: tr('whip', m)
CITYMOON = {'ls': {'light': 0.05, 'lamps': 0.3, 'stars': 0.4, 'moon': {'x': 1500, 'y': 160, 'r': 50, 'lit': 1}}}
CITYDARK = {'ls': {'light': 0.02, 'lamps': 0.25, 'stars': 1}}
ROOF_NIGHT = {'lightState': {'light': 0.06, 'warmth': 0.2, 'stars': 0.6, 'moon': {'x': 1500, 'y': 170, 'r': 46, 'lit': 1}}}
ROOF_DARK = {'lightState': {'light': 0.03, 'warmth': 0.1, 'stars': 1}}
# ===================== v4: the v3 picture mapped onto the director's RECORDED narration (v2 script) =====================
HOME_NIGHT = {'ls': {'light': 0.0, 'lamps': 1}, 'tv': False}
DUSK = {'lightState': {'light': 0.32, 'warmth': 1, 'stars': 0.15}}
STALL = lambda o: {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': o}
scenes = []
scenes.append({'id': 'S01', 'dir': 'S01-coldopen', 'title': 'Hook: the Moon blinks out before the first word', 'lights': 'night_cool', 'shots': [
    stage('SH005', 'L01-1.4', 'ECU', 'Hook frame 1: the full Moon fills the screen and blinks out with a boom.',
          SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonFlash', 60, 0), scr('flashDim')], C('dolly_in', 0.3, 0.1), fstop=8,
          development='The Moon blinks out', sfx=[['L01-0.5', 'impact', 0.7]]),
    stage('SH010', 'L01', 'MACRO', 'Hook: three nights later, hatchlings crawling the wrong way.',
          SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far', 'sea', 'sand')) + [ch('hookTurtles', 9, 0.45), scr('stampN3')], C('track_left', 0.18, 0.2), fstop=1.8, focus=[{'t': 0, 'layer': 'hookTurtles'}], development='Night 3, the hatchlings'),
    stage('SH020', 'L02', 'EWS', 'Away from the sea, toward the glowing city.', SET('beach', {**MW, 'tide': 0.2}) + [ch('hatchWide', 14, 0.4)], C('crane_down', 0.2, 0.12), fstop=4, focus=[{'t': 0, 'layer': 'hatchWide'}]),
    stage('SH030', 'L03', 'CU', 'The hatchling, small and lost, city bokeh behind.', SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far', 'sea', 'sand')) + [ch('hatchCU', 9, 0.45)], C('dolly_in', 0.2, 0.15), focus=[{'t': 0, 'layer': 'hatchCU'}], fstop=1.6),
    stage('SH040', 'L04', 'WS', 'Rewind to tonight: the full Moon over the seafront, strollers.', SET('seafront', {**MOONLIT, **CUTPOWER}) + [ch('stroll', 14, 0.35), scr('stampTonight')], C('push_in', 0.18, 0.1),
          transition_in=tr('dissolve', 'time jumps back to tonight'), fstop=5.6, development='Tonight'),
    stage('SH050', 'L05', 'ECU', 'The promise: the Moon is going to disappear (it does, on the word).',
          SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonVanish5', 60, 0), scr('vanishDim5')], C('dolly_in', 0.25, 0.08), fstop=8, sfx=[['L05@5', 'impact', 0.5]]),
    {'id': 'SH060', 'from': 'M1', 'type': 'card', 'size': 'CARD', 'purpose': 'Title.', 'development': 'Title card',
     'card': {'comp': 'TitleCard', 'props': {'lines': ['WHAT IF THE MOON', 'DISAPPEARED TONIGHT?'], 'kicker': 'No. 03'}}, 'transition_in': tr('dip', 'title break'), 'sfx': [[0, 'braam', 0.6]]},
]})
scenes.append({'id': 'S02', 'dir': 'S02-before', 'title': '8:52 PM: the city under a full Moon', 'lights': 'night_cool', 'shots': [
    stage('SH010', 'L06', 'EWS', 'The city by the sea, moonlit; crane down into it.', SET('seafront', {**MOONLIT, **CUTPOWER}) + [ch('strollWide', 14, 0.35), scr('stamp852')], C('crane_down', 0.22, 0.08), fstop=5.6, development='8:52 PM', transition_in=tr('dip', 'out of the title')),
    stage('SH020', 'L07', 'WS', 'A power cut on the avenue; people carry on.', SET('city', CITYMOON) + [ch('streetPeople', 16, 0.4)], C('track_right', 0.2, 0.15), fstop=5.6, development='The avenue'),
    stage('SH030', 'L07@11', 'WS', 'So the Moon does the work: a rooftop birthday party dancing under it.', SET('rooftop', ROOF_NIGHT) + [ch('party', 12, 0.35)], C('crane_down', 0.2, 0.15), fstop=4, development='The rooftop party'),
    stage('SH040', 'L08', 'MS', 'Rosa fries fritters by moonlight.', SET('seafront', {**MOONLIT, **CUTPOWER}, skip=('stall',)) + [ch('rosaFry', 13.5, 0.35), STALL({**MOONLIT, **CUTPOWER})], C('dolly_in', 0.22, 0.12), focus=[{'t': 0, 'layer': 'rosaFry'}], fstop=2.8, development='Rosa'),
    stage('SH050', 'L09', 'FS', 'Her son sneaks away from homework behind her back.', SET('seafront', {**MOONLIT, **CUTPOWER}, skip=('stall',)) + [ch('rosaBack', 13.5, 0.35), STALL({**MOONLIT, **CUTPOWER, 'stallX': 1560, 'stallS': 0.95}), ch('daughterSneak', 12, 0.35)],
          C('track_left', 0.18, 0.12), focus=[{'t': 0, 'layer': 'daughterSneak'}], fstop=4),
    stage('SH060', 'L09@8', 'CU', 'Punchline: he is not (gaming, grinning).', SET('seafront', {**MOONLIT, **CUTPOWER}, only=('sky', 'skyline', 'water')) + [ch('daughterGame', 9, 0.35)], C('push_in', 0.15, 0.1), fstop=2, focus=[{'t': 0, 'layer': 'daughterGame'}]),
    stage('SH070', 'L10', 'OTS', "Past Tomas to the moonlit sea and his jetty.", SET('beach', {**MOONLIT, 'jetty': True, 'boats': True, 'tide': 0.85}) + [ch('tomasOTS', 6, 0.4)], C('track_right', 0.05, 0.08), fstop=4, focus=[{'t': 0, 'layer': 'sea'}], development='Tomas'),
    flat('SH080', 'L10@11', 'INSERT', 'The tide post: high, right on time.', 'tideHigh'),
    stage('SH090', 'L11', 'FS', "Maya's turtle patrol sweeping the sand.", SET('beach', {**MOONLIT, 'tide': 0.85}) + [ch('mayaPatrol', 14, 0.35)], C('track_right', 0.22, 0.15), focus=[{'t': 0, 'layer': 'mayaPatrol'}], fstop=4, development='Maya'),
    stage('SH100', 'L12', 'MS', 'At the bus stop, scrolling a phone… is you.', SET('city', CITYMOON, skip=('near',)) + [{'name': 'stop', 'draw': 'busStopProp', 'depth': 16, 'update': 'static', 'lit': 0.3}, ch('busCrowd', 16, 0.4), ch('youPhone', 12, 0.35)],
          C('dolly_in', 0.24, 0.12), focus=[{'t': 0, 'layer': 'busCrowd'}, {'t': 'L12@6', 'layer': 'youPhone'}], fstop=2.4, development='YOU', reveal='rack focus to YOU'),
    stage('SH110', 'L13', 'CU', 'Nobody looks up: the Moon over bowed heads.', SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonUp', 60, 0, 'slow'), ch('lookDown', 6, 0.4)], C('crane_up', 0.16, 0.08, target='lookDown'), fstop=4),
    flat('SH120', 'L14', 'EWS', 'From space: the Moon circling Earth, every night for 4.5 billion years.', 'spaceBoth', development='Earth and Moon'),
]})
scenes.append({'id': 'S03', 'dir': 'S03-gone', 'title': '9:00 PM: gone', 'lights': 'night_cool', 'shots': [
    flat('SH010', 'L15', 'INSERT', 'Nine o’clock: the phone flips 8:59 → 9:00.', 'lock', sfx=[['L15+0.3', 'tick', 0.6]]),
    flat('SH020', 'L16', 'EWS', 'From space, the last seconds.', 'spaceLast'),
    stage('SH030', 'L16@4', 'WS', 'The event: the Moon over the skyline goes out on "gone".', SET('seafront', {'ls': {'light': 0.04, 'lamps': 0.55, 'moon': 0, 'stars': 0.5}, **CUTPOWER}, skip=('stall',)) + [ch('moonGone', 89, 0, 'full'), ch('glitter', 29, 0, 'full'), scr('moonWash')],
          C('static', None, 0.05), fstop=8, development='The Moon vanishes', sfx=[['L16@6', 'impact', 0.45]]),
    stage('SH040', 'L17', 'EWS', 'And the city goes dark.', SET('seafront', {**DARK, **CUTPOWER}) + [ch('strollGone', 14, 0.45), scr('goDark')], C('pull_out', 0.2, 0.08), lights='dark', fstop=8, development='Moonless dark'),
    stage('SH050', 'L18', 'MS', 'Not power-cut dark: the party freezes mid-song.', SET('rooftop', ROOF_DARK) + [ch('partyStop', 12, 0.45)], C('orbit_left', 10, 0.2), lights='dark', fstop=4),
    stage('SH060', 'L18@5', 'WS', 'Except this time it never comes back: a hundred brake lights flare on the avenue.', SET('city', CITYDARK, skip=('near',)) + [ch('brakes', 16, 0.4)], C('dolly_in', 0.25, 0.25), lights='dark', fstop=5.6, development='Brake lights'),
    flat('SH080', 'L19', 'DIAGRAM', 'Full Moon ≈ 0.25 lux; starlight ≈ 0.002 lux.', 'lux', development='Brightness'),
    stage('SH090', 'L20', 'CU', 'Rosa can no longer see her oil.', SET('seafront', {**DARK, **CUTPOWER}, only=('sky', 'skyline', 'water')) + [ch('rosaDark', 11, 0.5)], C('dolly_in', 0.2, 0.15), lights='dark', focus=[{'t': 0, 'layer': 'rosaDark'}], fstop=2),
    stage('SH100', 'L21', 'WS', 'Phone torches click on, one by one.', SET('city', CITYDARK, skip=('near',)) + [ch('torches', 16, 0.45)], C('pull_out', 0.18, 0.12), lights='dark', fstop=5.6),
    stage('SH110', 'L22', 'CU', 'And you finally look up.', SET('city', CITYDARK, only=('sky', 'far')) + [ch('youLook', 10, 0.5)], C('dolly_in', 0.2, 0.08), lights='dark', focus=[{'t': 0, 'layer': 'youLook'}], fstop=2),
]})
scenes.append({'id': 'S04', 'dir': 'S04-wave', 'title': '9:20 PM: the wave that never comes', 'lights': 'dark', 'shots': [
    flat('SH010', 'L23', 'INSERT', 'The messages pile up.', 'chat', development='The group chat', sfx=[[0.2, 'pop', 0.4], [0.9, 'pop', 0.4], [1.6, 'pop', 0.4]], extra=['stamp920']),
    flat('SH020', 'L24', 'ECU', 'TSUNAMI COMING.', 'alert', sfx=[[0.1, 'buzz', 0.6]]),
    stage('SH030', 'L24@2', 'WS', 'Leave the beach: the stampede.', SET('beach', {**DARK, 'tide': 0.6}) + [ch('runners', 14, 0.45)], C('track_left', 0.24, 0.45), fstop=5.6, transition_in=WHIP('panic'), sfx=[[0, 'crowd', 0.5]], development='Panic'),
    stage('SH040', 'L25', 'WS', 'Runners charge straight at the camera.', SET('beach', {**DARK, 'tide': 0.6}, only=('sky', 'far', 'sea', 'sand')) + [ch('toCam', 10, 0.45)], C('pull_out', 0.2, 0.5), fstop=4),
    stage('SH050', 'L26', 'FS', 'But Tomas does not run: the empty beach, one man.', SET('beach', {**DARK, 'tide': 0.6}) + [ch('tomasAlone', 14, 0.45)], C('pull_out', 0.24, 0.08), fstop=5.6, reveal='pull out to the empty beach'),
    stage('SH060', 'L26@4', 'FS', 'Forty years reading this water; he just watches.', SET('beach', {**DARK, 'tide': 0.6}) + [ch('tomasStand', 14, 0.45)], C('push_in', 0.18, 0.1), focus=[{'t': 0, 'layer': 'tomasStand'}], fstop=4),
    stage('SH070', 'L27', 'CU', "Here's the strange part.", SET('beach', {**DARK, 'tide': 0.6}, only=('sky', 'far', 'sea')) + [ch('tomasEyes', 10, 0.5)], C('dolly_in', 0.2, 0.06), focus=[{'t': 0, 'layer': 'tomasEyes'}], fstop=2),
    flat('SH080', 'L28', 'INSERT', 'No wave comes: water sighing down the post.', 'washFeet', development='The calm sea'),
    flat('SH090', 'L29', 'DIAGRAM', 'The bulge relaxes when the Moon goes.', 'tide', development='Tide diagram'),
    flat('SH100', 'L30', 'DIAGRAM', 'Moon ≈ 2× Sun.', 'pull'),
    stage('SH110', 'L31', 'WS', 'Tomas watches the small tide.', SET('beach', {**DARK, 'tide': 0.3, 'jetty': True}) + [ch('tomasWatch', 14, 0.45)], C('track_right', 0.14, 0.1), fstop=5.6),
    flat('SH120', 'L31@11', 'DIAGRAM', 'Less than half.', 'gauge'),
]})
scenes.append({'id': 'S05', 'dir': 'S05-dawn', 'title': '6:00 AM: the tide that stopped', 'lights': 'day_warm', 'shots': [
    stage('SH010', 'L32', 'EWS', 'Sunrise over the bay.', SET('beach', {**DAWN, 'tide': 0.15, 'dryLine': 880, 'boats': True}) + [scr('stamp600')], C('crane_up', 0.2, 0.06), transition_in=tr('dip', 'night to morning'), fstop=8, development='Dawn', sfx=[[0, 'swell', 0.4]]),
    stage('SH020', 'L33', 'FS', 'Tomas pushes his boat to a waterline further away.', SET('beach', {**DAWN, 'tide': 0.15, 'dryLine': 880}) + [ch('tomasPush', 14, 0.15)], C('track_left', 0.18, 0.12), fstop=5.6),
    stage('SH030', 'L34', 'INSERT', "Last night's high-tide line drying.", SET('beach', {**DAWN, 'tide': 0.05, 'dryLine': 960, 'dryPale': 0.6}, skip=('fg',)), C('dolly_in', 0.22, 0.08), fstop=8, development='Dry tide line'),
    stage('SH040', 'L35', 'WS', 'A sea that barely breathes; Tomas a speck.', SET('beach', {**DAWN, 'tide': 0.1, 'dryLine': 900, 'dryPale': 0.5}) + [ch('tomasBoat', 26, 0.15)], C('pull_out', 0.12, 0.04), fstop=8),
]})
scenes.append({'id': 'S06', 'dir': 'S06-lost', 'title': 'Night 3: lost in the dark', 'lights': 'dark', 'shots': [
    stage('SH010', 'L36', 'MACRO', 'A nest hatches.', SET('beach', {**MW, 'tide': 0.2}, skip=('fg',)) + [ch('nestHatch', 10, 0.45), scr('stampN3b')], C('dolly_in', 0.2, 0.1), focus=[{'t': 0, 'layer': 'nestHatch'}], fstop=2, transition_in=tr('dip', 'night three'), development='The nest'),
    stage('SH020', 'L37', 'WS', 'Memory: the moonlit way to the sea.', SET('beach', {**MOONLIT, 'tide': 0.5}) + [ch('toMoonSea', 14, 0.35)], C('crane_up', 0.16, 0.08), lights='night_cool', fstop=5.6, transition_in=tr('dissolve', 'memory'), development='Memory'),
    stage('SH030', 'L38', 'CU', 'Moonlight on the water.', SET('beach', {**MOONLIT, 'tide': 0.5}, only=('sky', 'far', 'sea')), C('push_in', 0.16, 0.06), lights='night_cool', fstop=8),
    stage('SH040', 'L39', 'WS', 'Tonight the brightest thing is the city.', SET('beach', {**DARK, 'tide': 0.2, 'cityX1': 1500}) + [ch('toCity', 14, 0.45)], C('pull_out', 0.2, 0.08), transition_in=tr('dissolve', 'back to tonight'), fstop=5.6),
    stage('SH050', 'L40', 'MACRO', 'So they turn around.', SET('beach', {**DARK, 'tide': 0.2}, only=('sky', 'far', 'sea', 'sand')) + [ch('crawlLow', 9, 0.45)], C('track_left', 0.2, 0.15), focus=[{'t': 0, 'layer': 'crawlLow'}], fstop=2),
    stage('SH060', 'L41', 'FS', 'Maya runs and scoops them up.', SET('beach', {**DARK, 'tide': 0.2}) + [ch('mayaRun', 14, 0.45)], C('track_right', 0.24, 0.35), fstop=4, focus=[{'t': 0, 'layer': 'mayaRun'}]),
    stage('SH070', 'L41@11', 'WS', 'And carries them to the waves.', SET('beach', {**DARK, 'tide': 0.2}) + [ch('mayaCarry', 14, 0.45)], C('orbit_right', 9, 0.12), fstop=5.6),
    flat('SH080', 'L42', 'EWS', 'All over the world.', 'earthNight'),
    stage('SH090', 'L43', 'WS', 'Corals that spawn after a full Moon.', [{'name': 'reef', 'draw': 'reef', 'depth': 20, 'update': 'slow', 'lit': 0}], C('track_right', 0.14, 0.1), fstop=8, development='The reef'),
    stage('SH100', 'L43@7', 'CU', 'Beetles that steer by moonlight.', SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far')) + [ch('beetleDune', 10, 0.45)], C('dolly_in', 0.16, 0.1), fstop=2.8, focus=[{'t': 0, 'layer': 'beetleDune'}]),
    stage('SH110', 'L44', 'EWS', 'Maya alone at the black water.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaLonely', 26, 0.45)], C('pull_out', 0.16, 0.05), fstop=8),
]})
scenes.append({'id': 'S07', 'dir': 'S07-adjust', 'title': 'Week 1: the city adjusts', 'lights': 'day_warm', 'shots': [
    stage('SH010', 'L45', 'EWS', 'A bright, busy seafront a week later.', SET('seafront', {**DAY, 'fire': 1}) + [ch('strollDay', 14, 0.15), scr('stampW1')], C('crane_down', 0.22, 0.08), transition_in=tr('dip', 'a week passes'), fstop=8, development='Week 1', sfx=[[0, 'swell', 0.35]]),
    stage('SH020', 'L46', 'MS', "It's adjusted: Rosa serving, all smiles.", SET('seafront', {**DAY, 'fire': 1}, skip=('stall',)) + [ch('rosaServe', 13.5, 0.15), STALL({**DAY, 'fire': 1})], C('dolly_in', 0.18, 0.1), fstop=5.6, focus=[{'t': 0, 'layer': 'rosaServe'}]),
    stage('SH030', 'L47', 'MS', 'Her rechargeable lamp and a queue at night.', SET('seafront', {**DARK, 'fire': 1, 'stallLamp': 1}, skip=('stall',)) + [ch('rosaLamp', 13.5, 0.4), STALL({**DARK, 'fire': 1, 'stallLamp': 1})], C('track_left', 0.16, 0.1), lights='dark', fstop=4, development="Rosa's lamp"),
    stage('SH040', 'L48', 'WS', 'The ring-light "new Moon" in the fig tree.', SET('park', {'ls': {'light': 0.08, 'lamps': 0.6, 'stars': 0.8}, 'picnic': False}, skip=('near', 'wall')) + [ch('ringTree', 12, 0, 'slow'), ch('queue', 16, 0.4), ch('daughterSell', 16, 0.4)], C('pull_out', 0.18, 0.12), lights='dark', fstop=5.6, development='Ring-light Moon'),
    stage('SH050', 'L48@12', 'CU', 'He takes the dollar, very pleased with himself.', SET('park', {'ls': {'light': 0.08, 'lamps': 0.6, 'stars': 0.8}, 'picnic': False}, only=('sky', 'far', 'treeline')) + [ch('ringTree', 30, 0, 'slow'), ch('daughterCU', 10, 0.4)], C('push_in', 0.18, 0.12), lights='dark', fstop=2.4, focus=[{'t': 0, 'layer': 'daughterCU'}]),
    stage('SH060', 'L49', 'MS', 'Mr. Hale, never afraid of werewolves, frying pan raised.', SET('city', {'ls': {'light': 0.02, 'lamps': 0.45, 'stars': 1}}, skip=('near',)) + [ch('halePan', 13, 0.4)], C('dolly_in', 0.2, 0.15), lights='dark', fstop=2.8, focus=[{'t': 0, 'layer': 'halePan'}], development='Hale', sfx=[['L49+2.2', 'whoosh', 0.3]]),
    flat('SH070', 'L50', 'INSERT', '#BringBackTheMoon trending.', 'trend'),
]})
scenes.append({'id': 'S08', 'dir': 'S08-month', 'title': 'Day 29: no new month', 'lights': 'dusk', 'shots': [
    stage('SH010', 'L51', 'FS', 'Mr. Idris climbs to his roof at sunset.', SET('rooftop', DUSK) + [ch('idrisClimb', 12, 0.25), scr('stampD29')], C('crane_up', 0.18, 0.08), transition_in=tr('dip', 'a month passes'), fstop=5.6, development='Day 29'),
    stage('SH020', 'L52', 'MCU', 'He shades his eyes, looking for the crescent.', SET('rooftop', DUSK, skip=('fg',)) + [ch('idrisScan', 10, 0.25)], C('dolly_in', 0.18, 0.1), fstop=2.8, focus=[{'t': 0, 'layer': 'idrisScan'}]),
    stage('SH030', 'L53', 'EWS', 'Across the city, rooftops of people looking too.', SET('rooftop', DUSK) + [ch('roofWatchers', 12, 0.25)], C('pull_out', 0.2, 0.06), fstop=8),
    flat('SH040', 'L531', 'INSERT', 'Four festivals set by the Moon.', 'cal', development='Festivals'),
    stage('SH050', 'L54', 'OTS', 'Over his shoulder: the empty sky.', SET('rooftop', DUSK, only=('sky', 'mid')) + [ch('idrisBack', 6, 0.25)], C('push_in', 0.12, 0.05), fstop=4, focus=[{'t': 0, 'layer': 'mid'}]),
    flat('SH060', 'L55', 'INSERT', 'MOON → MONTH.', 'month'),
]})
scenes.append({'id': 'S09', 'dir': 'S09-years', 'title': 'Years later: what is a Moon?', 'lights': 'studio', 'shots': [
    flat('SH010', 'L56', 'EWS', 'Years pass.', 'timelapse', transition_in=tr('dissolve', 'years pass'), development='Years later', extra=['stampYL']),
    stage('SH020', 'L57', 'WS', 'Grandma gathers the children.', SET('home', HOME_NIGHT) + [ch('storyKids', 9, 0.15)], C('push_in', 0.16, 0.08), fstop=4, development='Grandma'),
    stage('SH030', 'L58', 'MS', 'The rabbit on the Moon, as a hand shadow.', SET('home', HOME_NIGHT, only=('room',)) + [ch('shadowRabbit', 8, 0.15)], C('track_left', 0.14, 0.08), fstop=4),
    stage('SH040', 'L59', 'MS', 'The youngest stops her.', SET('home', HOME_NIGHT, only=('room',)) + [ch('kidRaise', 8, 0.15)], C('dolly_in', 0.18, 0.08), fstop=2.8, focus=[{'t': 0, 'layer': 'kidRaise'}]),
    stage('SH050', 'L60', 'CU', '"Grandma… what\'s a Moon?"', SET('home', HOME_NIGHT, only=('room',)) + [ch('kidCU', 7, 0.15)], C('dolly_in', 0.14, 0.05), fstop=2, focus=[{'t': 0, 'layer': 'kidCU'}]),
    stage('SH060', 'L61', 'CU', 'Grandma has no answer.', SET('home', HOME_NIGHT, only=('room',)) + [ch('granCU', 7, 0.15)], C('push_in', 0.12, 0.04), fstop=2, focus=[{'t': 0, 'layer': 'granCU'}]),
]})
scenes.append({'id': 'S10', 'dir': 'S10-clock', 'title': 'Millions of years: the long clock', 'lights': 'neutral', 'shots': [
    flat('SH010', 'L62', 'EWS', 'Earth alone in space.', 'earthOut', transition_in=tr('dip', 'the long clock'), development='The long clock', extra=['stampMY']),
    flat('SH020', 'L63', 'DIAGRAM', 'The brake on our spin.', 'spin'),
    flat('SH030', 'L64', 'DIAGRAM', '+1.8 ms per century.', 'spinCount'),
    flat('SH040', 'L65', 'DIAGRAM', 'Myth bust.', 'myth', development='Myth bust'),
    flat('SH050', 'L66', 'EWS', 'The biggest change is the slowest.', 'earthIn'),
    flat('SH060', 'L67', 'DIAGRAM', 'The tilt gives us seasons.', 'tilt'),
    flat('SH070', 'L68', 'DIAGRAM', 'Alone, the axis drifts.', 'drift'),
    stage('SH080', 'L69', 'WS', 'A park where the seasons could change.', SET('park', {'ls': {'light': 1, 'lamps': 0}, 'picnic': True}) + [ch('parkPeople', 16, 0.15)], C('track_right', 0.14, 0.08), lights='day_warm', fstop=8, development='The park'),
    stage('SH090', 'L70', 'WS', 'Monsoons, winters, harvests sweep through.', SET('park', {'ls': {'light': 0.8, 'lamps': 0}, 'picnic': False}) + [ch('parkPeople', 16, 0.15), scr('weather')], C('pull_out', 0.16, 0.06), lights='day_warm', fstop=8),
]})
scenes.append({'id': 'S11', 'dir': 'S11-final', 'title': 'Tonight: the last turtle', 'lights': 'dark', 'shots': [
    stage('SH010', 'L71', 'WS', 'Maya and the last turtle.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaHold', 14, 0.45)], C('dolly_in', 0.2, 0.08), transition_in=tr('dip', 'back to tonight'), fstop=4, focus=[{'t': 0, 'layer': 'mayaHold'}], development='Finale'),
    stage('SH020', 'L72', 'FS', 'The red torch; she walks it to the water.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaWalk', 14, 0.45)], C('track_right', 0.2, 0.1), fstop=4, focus=[{'t': 0, 'layer': 'mayaWalk'}]),
    stage('SH030', 'L73', 'EWS', 'Crane up to the Milky Way blazing.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaTiny', 14, 0.45)], C('crane_up', 0.28, 0.04), fstop=8, development='Milky Way', reveal='crane up'),
    stage('SH040', 'L74', 'CU', 'Maya looks up in awe.', SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far')) + [ch('mayaUp', 10, 0.45)], C('dolly_in', 0.14, 0.05), fstop=2, focus=[{'t': 0, 'layer': 'mayaUp'}]),
    stage('SH050', 'L75', 'EWS', 'One tiny figure under all those stars.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaTiny', 14, 0.45)], C('pull_out', 0.24, 0.03), fstop=8),
    flat('SH060', 'L76', 'EWS', 'Earth alone: everything else.', 'earthFinal', development='Final image'),
    flat('SH070', 'L77', 'EWS', 'What would you miss most?', 'endBoard', transition_in=tr('dissolve', 'to the question')),
    flat('SH080', 'L78', 'EWS', 'End screen: No. 02 + subscribe.', 'endScreen', development='End screen'),
]})
for sc in scenes:
    d = os.path.join(P, 'scenes', sc['dir']); os.makedirs(d, exist_ok=True)
    body = {'id': sc['id'], 'title': sc['title'], 'purpose': sc['title'], 'lights': sc['lights'], 'atmos': {'haze': 0.003},
            'overlays': {'captions': True, 'hud': False}, 'shots': sc['shots']}
    json.dump(body, open(os.path.join(d, 'scene.json'), 'w'), indent=1, ensure_ascii=False)
print('wrote', len(scenes), 'scenes,', sum(len(s['shots']) for s in scenes), 'shots')
