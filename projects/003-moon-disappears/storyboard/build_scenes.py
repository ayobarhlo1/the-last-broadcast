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
scenes = []
# ================================================================ S01 HOOK (0–~18 s)
scenes.append({'id': 'S01', 'dir': 'S01-coldopen', 'title': 'Hook: the Moon vanishes in the first 3 seconds', 'lights': 'night_cool', 'shots': [
    stage('SH010', 'L01', 'ECU', 'Hook: the full Moon fills the frame and vanishes on "vanish".',
          SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonVanish', 60, 0), scr('hookDim')], C('dolly_in', 0.3, 0.1), fstop=8,
          development='The Moon vanishes', sfx=[['L01@9', 'impact', 0.6]], board='L01@5'),
    stage('SH020', 'L02', 'MS', 'React: a rooftop party freezes, faces up at the empty sky.',
          SET('rooftop', ROOF_DARK) + [ch('partyLook', 12, 0.45)], C('orbit_right', 10, 0.2), lights='dark', fstop=4, transition_in=WHIP('energy: the world reacts'), development='Flash-forward montage'),
    stage('SH030', 'L02@4', 'WS', 'React: on the avenue, drivers out of their cars, staring up.',
          SET('city', CITYDARK, skip=('near',)) + [ch('driversHook', 16, 0.45)], C('push_in', 0.22, 0.3), lights='dark', fstop=5.6),
    flat('SH040', 'L02@8', 'EWS', 'Emphasise "forever": Earth alone, a dotted ring where the Moon was.', 'spaceGone'),
    stage('SH050', 'L03', 'WS', 'Promise 1: a rumour empties the beach (stampede).',
          SET('beach', {**DARK, 'tide': 0.6}) + [ch('stampede', 14, 0.45)], C('track_left', 0.2, 0.45), fstop=5.6, transition_in=WHIP('rapid flash-forward')),
    stage('SH060', 'L04', 'MACRO', 'Promise 2: hatchlings crawl toward the city.',
          SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far', 'sea', 'sand')) + [ch('hookTurtles', 9, 0.45)], C('track_left', 0.16, 0.2), fstop=1.8, focus=[{'t': 0, 'layer': 'hookTurtles'}]),
    stage('SH070', 'L05', 'CU', 'Promise 3: a little girl with a question nobody can answer.',
          SET('home', {'ls': {'light': 0.0, 'lamps': 1}, 'tv': False}, only=('room',)) + [ch('hookKid', 7, 0.15)], C('dolly_in', 0.2, 0.06), lights='studio', fstop=2, focus=[{'t': 0, 'layer': 'hookKid'}]),
    {'id': 'SH080', 'from': 'M1', 'type': 'card', 'size': 'CARD', 'purpose': 'Title.', 'development': 'Title card',
     'card': {'comp': 'TitleCard', 'props': {'lines': ['WHAT IF THE MOON', 'DISAPPEARED TONIGHT?'], 'kicker': 'No. 03'}}, 'transition_in': tr('dip', 'title break after the hook'), 'sfx': [[0, 'braam', 0.6]]},
]})
# ================================================================ S02 8:52 PM
scenes.append({'id': 'S02', 'dir': 'S02-before', 'title': '8:52 PM: eight minutes left', 'lights': 'night_cool', 'shots': [
    stage('SH010', 'L07', 'EWS', 'Establish: the city by the sea under the full Moon; the observer cranes down into it.',
          SET('seafront', {**MOONLIT, **CUTPOWER}) + [ch('strollWide', 14, 0.35), scr('stamp852v3')], C('crane_down', 0.22, 0.08), fstop=5.6, development='8:52 PM', transition_in=tr('dip', 'out of the title')),
    stage('SH020', 'L08', 'WS', 'Inform: a power cut; the Moon lights the avenue.', SET('city', CITYMOON) + [ch('streetPeople', 16, 0.4)], C('track_right', 0.2, 0.15), fstop=5.6, development='The avenue'),
    stage('SH030', 'L09', 'MS', 'Establish Rosa frying fritters by moonlight.',
          SET('seafront', {**MOONLIT, **CUTPOWER}, skip=('stall',)) + [ch('rosaFry', 13.5, 0.35), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**MOONLIT, **CUTPOWER}}],
          C('dolly_in', 0.22, 0.12), focus=[{'t': 0, 'layer': 'rosaFry'}], fstop=2.8, development='Rosa'),
    stage('SH040', 'L10', 'FS', 'Comedy: her daughter sneaks away behind her back.',
          SET('seafront', {**MOONLIT, **CUTPOWER}, skip=('stall',)) + [ch('rosaBack', 13.5, 0.35), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**MOONLIT, **CUTPOWER, 'stallX': 1560, 'stallS': 0.95}}, ch('daughterSneak', 12, 0.35)],
          C('track_left', 0.18, 0.12), focus=[{'t': 0, 'layer': 'daughterSneak'}], fstop=4),
    stage('SH050', 'L10@6', 'CU', 'Punchline: she is not doing homework (gaming, grinning).',
          SET('seafront', {**MOONLIT, **CUTPOWER}, only=('sky', 'skyline', 'water')) + [ch('daughterGame', 9, 0.35)], C('push_in', 0.15, 0.1), fstop=2, focus=[{'t': 0, 'layer': 'daughterGame'}]),
    stage('SH060', 'L11', 'OTS', 'New angle: over Tomas\'s shoulder to the moonlit sea and his jetty.',
          SET('beach', {**MOONLIT, 'jetty': True, 'boats': True, 'tide': 0.85}) + [ch('tomasOTS', 6, 0.4)], C('push_in', 0.16, 0.1), fstop=4, focus=[{'t': 0, 'layer': 'sea'}], development='Tomas and the jetty'),
    flat('SH070', 'L11@7', 'INSERT', 'Inform: the tide post, water high, right on time.', 'tideHigh', development='Tide post'),
    stage('SH080', 'L11@10', 'MCU', 'React: Tomas, proud: forty years, never late.',
          SET('beach', {**MOONLIT, 'tide': 0.85}, only=('sky', 'far', 'sea')) + [ch('tomasMCU', 12, 0.35)], C('dolly_in', 0.18, 0.1), focus=[{'t': 0, 'layer': 'tomasMCU'}], fstop=2.4),
    stage('SH090', 'L12', 'FS', 'Establish Maya\'s turtle patrol sweeping the sand.', SET('beach', {**MOONLIT, 'tide': 0.85}) + [ch('mayaPatrol', 14, 0.35)], C('track_right', 0.22, 0.15), focus=[{'t': 0, 'layer': 'mayaPatrol'}], fstop=4, development='Maya'),
    stage('SH100', 'L13', 'WS', 'New location: a rooftop birthday party dancing toward cake.', SET('rooftop', ROOF_NIGHT) + [ch('party', 12, 0.35)], C('crane_down', 0.2, 0.15), fstop=4, development='The rooftop party', board='L13@5'),
    stage('SH110', 'L14', 'MS', 'Reveal: at the bus stop, scrolling a phone… is you.',
          SET('city', CITYMOON, skip=('near',)) + [{'name': 'stop', 'draw': 'busStopProp', 'depth': 16, 'update': 'static', 'lit': 0.3}, ch('busCrowd', 16, 0.4), ch('youPhone', 12, 0.35)],
          C('dolly_in', 0.24, 0.12), focus=[{'t': 0, 'layer': 'busCrowd'}, {'t': 'L14@5', 'layer': 'youPhone'}], fstop=2.4, development='YOU', reveal='rack focus to YOU'),
    stage('SH120', 'L15', 'CU', 'Nobody looks up: the Moon above bowed heads and glowing phones.',
          SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonUp', 60, 0, 'slow'), ch('lookDown', 6, 0.4)], C('crane_up', 0.16, 0.08, target='lookDown'), focus=[{'t': 0, 'layer': 'moonUp'}], fstop=4),
    flat('SH130', 'L15@5', 'EWS', 'Scale: from space, the Moon circling Earth as it has for 4.5 billion years.', 'spaceBoth', development='Earth and Moon from space'),
]})
# ================================================================ S03 9:00 PM
scenes.append({'id': 'S03', 'dir': 'S03-gone', 'title': '9:00 PM: gone', 'lights': 'night_cool', 'shots': [
    flat('SH010', 'L16', 'INSERT', 'Countdown: the phone clock at 8:59.', 'lock', sfx=[['L17', 'tick', 0.6]]),
    stage('SH020', 'L17', 'ECU', 'Hold on the Moon for the last time.', SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonECU9', 60, 0)], C('push_in', 0.12, 0.05), fstop=8),
    flat('SH030', 'L18', 'EWS', 'From space, the last seconds: Earth and its Moon.', 'spaceLast', development='From space'),
    stage('SH040', 'L18@4', 'WS', 'The event: the Moon over the skyline goes out on "gone".',
          SET('seafront', {'ls': {'light': 0.04, 'lamps': 0.55, 'moon': 0, 'stars': 0.5}, **CUTPOWER}, skip=('stall',)) + [ch('moonGone', 89, 0, 'full'), ch('glitter', 29, 0, 'full'), scr('moonWash')],
          C('static', None, 0.05), fstop=8, development='The Moon vanishes', board='L18@3', sfx=[['L18@6', 'impact', 0.4]]),
    stage('SH050', 'L19', 'MS', 'React: the birthday song stops mid-word; everyone freezes.', SET('rooftop', ROOF_DARK) + [ch('partyStop', 12, 0.45)], C('orbit_left', 10, 0.2), lights='dark', fstop=4),
    stage('SH060', 'L20', 'WS', 'React: a hundred brake lights flare at once.', SET('city', CITYDARK, skip=('near',)) + [ch('brakes', 16, 0.4)], C('dolly_in', 0.25, 0.25), lights='dark', fstop=5.6, development='Brake lights'),
    stage('SH070', 'L21', 'EWS', 'The city goes dark: the silver drains from the seafront.', SET('seafront', {**DARK, **CUTPOWER}) + [ch('strollGone', 14, 0.45), scr('goDark')], C('pull_out', 0.2, 0.08), lights='dark', fstop=8),
    stage('SH080', 'L21@6', 'WS', 'People on the dark street stop and look around.', SET('city', CITYDARK) + [ch('streetStop', 16, 0.45)], C('push_in', 0.18, 0.25), lights='dark', fstop=5.6),
    flat('SH090', 'L22', 'DIAGRAM', 'Inform: a full Moon is ~100× brighter than starlight.', 'lux', development='Brightness'),
    stage('SH100', 'L23', 'CU', 'Rosa squints at her pan in the dark.', SET('seafront', {**DARK, **CUTPOWER}, only=('sky', 'skyline', 'water')) + [ch('rosaDark', 11, 0.5)], C('dolly_in', 0.2, 0.15), lights='dark', focus=[{'t': 0, 'layer': 'rosaDark'}], fstop=2),
    stage('SH110', 'L23@5', 'WS', 'Phone torches click on at the bus stop, one by one.', SET('city', CITYDARK, skip=('near',)) + [ch('torches', 16, 0.45)], C('pull_out', 0.18, 0.12), lights='dark', fstop=5.6, board='L23@10'),
    stage('SH120', 'L24', 'CU', 'And you finally look up.', SET('city', CITYDARK, only=('sky', 'far')) + [ch('youLook', 10, 0.5)], C('dolly_in', 0.2, 0.08), lights='dark', focus=[{'t': 0, 'layer': 'youLook'}], fstop=2),
]})
# ================================================================ S04 9:20 PM
scenes.append({'id': 'S04', 'dir': 'S04-wave', 'title': '9:20 PM: the wave that never comes', 'lights': 'dark', 'shots': [
    flat('SH010', 'L25', 'INSERT', 'The messages pile up.', 'chat', development='The group chat', sfx=[[0.2, 'pop', 0.4], [0.9, 'pop', 0.4], [1.6, 'pop', 0.4]], extra=['stamp920']),
    flat('SH020', 'L26', 'ECU', 'The rumour: TSUNAMI COMING.', 'alert', sfx=[[0.1, 'buzz', 0.6]]),
    stage('SH030', 'L27', 'WS', 'Stampede off the beach.', SET('beach', {**DARK, 'tide': 0.6}) + [ch('runners', 14, 0.45)], C('track_left', 0.24, 0.45), fstop=5.6, transition_in=WHIP('panic'), sfx=[[0, 'crowd', 0.5]], development='Panic'),
    stage('SH040', 'L27@3', 'WS', 'New angle: runners charge straight at the camera.', SET('beach', {**DARK, 'tide': 0.6}, only=('sky', 'far', 'sea', 'sand')) + [ch('toCam', 10, 0.45)], C('pull_out', 0.2, 0.5), fstop=4),
    stage('SH050', 'L28', 'FS', 'Reveal: the beach is empty except for Tomas.', SET('beach', {**DARK, 'tide': 0.6}) + [ch('tomasAlone', 14, 0.45)], C('pull_out', 0.24, 0.08), fstop=5.6, reveal='pull out to the empty beach'),
    stage('SH060', 'L29', 'CU', 'He knows something they don\'t.', SET('beach', {**DARK, 'tide': 0.6}, only=('sky', 'far', 'sea')) + [ch('tomasEyes', 10, 0.5)], C('dolly_in', 0.2, 0.06), focus=[{'t': 0, 'layer': 'tomasEyes'}], fstop=2),
    flat('SH070', 'L30', 'DIAGRAM', 'Inform: the bulge relaxes when the Moon goes.', 'tide', development='Tide diagram'),
    flat('SH080', 'L31', 'INSERT', 'Payoff: no wave, just water sighing down the post.', 'washFeet'),
    flat('SH090', 'L32', 'DIAGRAM', 'Inform: Moon ≈ 2× Sun.', 'pull'),
    flat('SH100', 'L32@12', 'DIAGRAM', 'Inform: the tide shrinks to less than half.', 'gauge'),
]})
# ================================================================ S05 6:00 AM
scenes.append({'id': 'S05', 'dir': 'S05-dawn', 'title': '6:00 AM: the tide that stopped', 'lights': 'day_warm', 'shots': [
    stage('SH010', 'L33', 'EWS', 'Relief: sunrise over the bay.', SET('beach', {**DAWN, 'tide': 0.15, 'dryLine': 880, 'boats': True}) + [scr('stamp600')], C('crane_up', 0.2, 0.06), transition_in=tr('dip', 'night to morning'), fstop=8, development='Dawn', sfx=[[0, 'swell', 0.4]]),
    stage('SH020', 'L34', 'FS', 'Tomas drags his boat to a waterline further away.', SET('beach', {**DAWN, 'tide': 0.15, 'dryLine': 880}) + [ch('tomasPush', 14, 0.15)], C('track_left', 0.18, 0.12), fstop=5.6),
    stage('SH030', 'L35', 'INSERT', "Last night's high-tide line drying in the sun.", SET('beach', {**DAWN, 'tide': 0.05, 'dryLine': 960, 'dryPale': 0.6}, skip=('fg',)), C('dolly_in', 0.22, 0.08), fstop=8, development='Dry tide line'),
    stage('SH040', 'L35@9', 'WS', 'Breathe: a flat sea, Tomas a speck in his boat.', SET('beach', {**DAWN, 'tide': 0.1, 'dryLine': 900, 'dryPale': 0.5}) + [ch('tomasBoat', 26, 0.15)], C('pull_out', 0.12, 0.04), fstop=8),
]})
# ================================================================ S06 NIGHT 3
scenes.append({'id': 'S06', 'dir': 'S06-lost', 'title': 'Night 3: lost in the dark', 'lights': 'dark', 'shots': [
    stage('SH010', 'L36', 'MACRO', 'A nest hatches.', SET('beach', {**MW, 'tide': 0.2}, skip=('fg',)) + [ch('nestHatch', 10, 0.45), scr('stampN3b')], C('dolly_in', 0.2, 0.1), focus=[{'t': 0, 'layer': 'nestHatch'}], fstop=2, transition_in=tr('dip', 'night three'), development='The nest'),
    stage('SH020', 'L37', 'WS', 'Memory: how they always found the moonlit sea.', SET('beach', {**MOONLIT, 'tide': 0.5}) + [ch('toMoonSea', 14, 0.35)], C('crane_up', 0.16, 0.08), lights='night_cool', fstop=5.6, transition_in=tr('dissolve', 'memory'), development='Memory'),
    stage('SH030', 'L37@14', 'CU', 'Moonlight on water.', SET('beach', {**MOONLIT, 'tide': 0.5}, only=('sky', 'far', 'sea')), C('push_in', 0.16, 0.06), lights='night_cool', fstop=8),
    stage('SH040', 'L38', 'WS', 'Reveal: tonight the brightest thing is the city.', SET('beach', {**DARK, 'tide': 0.2, 'cityX1': 1500}) + [ch('toCity', 14, 0.45)], C('pull_out', 0.2, 0.08), transition_in=tr('dissolve', 'back to tonight'), fstop=5.6),
    stage('SH050', 'L39', 'MACRO', 'They turn around and crawl toward the city.', SET('beach', {**DARK, 'tide': 0.2}, only=('sky', 'far', 'sea', 'sand')) + [ch('crawlLow', 9, 0.45)], C('track_left', 0.2, 0.15), focus=[{'t': 0, 'layer': 'crawlLow'}], fstop=2),
    stage('SH060', 'L40', 'FS', 'Maya sprints and scoops them into a bucket.', SET('beach', {**DARK, 'tide': 0.2}) + [ch('mayaRun', 14, 0.45)], C('track_right', 0.24, 0.35), fstop=4, focus=[{'t': 0, 'layer': 'mayaRun'}], board='L40@4'),
    stage('SH070', 'L40@8', 'WS', 'Down to the waves.', SET('beach', {**DARK, 'tide': 0.2}) + [ch('mayaCarry', 14, 0.45)], C('orbit_right', 9, 0.12), fstop=5.6),
    flat('SH080', 'L41', 'EWS', 'All over the world: the night side of the planet.', 'earthNight'),
    stage('SH090', 'L41@4', 'WS', 'Corals waiting to spawn.', [{'name': 'reef', 'draw': 'reef', 'depth': 20, 'update': 'slow', 'lit': 0}, {'name': 'reeffg', 'draw': 'reef', 'depth': 20, 'update': 'static', 'lit': 0}][:1], C('track_right', 0.14, 0.1), fstop=8, development='The reef'),
    stage('SH100', 'L41@9', 'CU', 'A beetle that steers by moonlight.', SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far')) + [ch('beetleDune', 10, 0.45)], C('dolly_in', 0.16, 0.1), fstop=2.8, focus=[{'t': 0, 'layer': 'beetleDune'}]),
    stage('SH110', 'L41@14', 'EWS', 'Maya alone at the black water.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaLonely', 26, 0.45)], C('pull_out', 0.16, 0.05), fstop=8),
]})
# ================================================================ S07 WEEK 1
scenes.append({'id': 'S07', 'dir': 'S07-adjust', 'title': 'Week 1: the city adjusts', 'lights': 'day_warm', 'shots': [
    stage('SH010', 'L42', 'EWS', 'Comic release: bright busy seafront a week later.', SET('seafront', {**DAY, 'fire': 1}) + [ch('strollDay', 14, 0.15), scr('stampW1')], C('crane_down', 0.22, 0.08), transition_in=tr('dip', 'a week passes'), fstop=8, development='Week 1', sfx=[[0, 'swell', 0.35]]),
    stage('SH020', 'L42@10', 'MS', 'Rosa, adjusted, serving.', SET('seafront', {**DAY, 'fire': 1}, skip=('stall',)) + [ch('rosaServe', 13.5, 0.15), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**DAY, 'fire': 1}}], C('dolly_in', 0.18, 0.1), fstop=5.6, focus=[{'t': 0, 'layer': 'rosaServe'}]),
    stage('SH030', 'L43', 'MS', 'Her rechargeable lamp and a queue at night.', SET('seafront', {**DARK, 'fire': 1, 'stallLamp': 1}, skip=('stall',)) + [ch('rosaLamp', 13.5, 0.4), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**DARK, 'fire': 1, 'stallLamp': 1}}], C('track_left', 0.16, 0.1), lights='dark', fstop=4, development="Rosa's lamp"),
    stage('SH040', 'L44', 'WS', 'The ring-light "new Moon" in the fig tree, one dollar.', SET('park', {'ls': {'light': 0.08, 'lamps': 0.6, 'stars': 0.8}, 'picnic': False}, skip=('near', 'wall')) + [ch('ringTree', 12, 0, 'slow'), ch('queue', 16, 0.4), ch('daughterSell', 16, 0.4)], C('pull_out', 0.18, 0.12), lights='dark', fstop=5.6, development='Ring-light Moon'),
    stage('SH050', 'L44@11', 'CU', 'She takes the dollar, very pleased with herself.', SET('park', {'ls': {'light': 0.08, 'lamps': 0.6, 'stars': 0.8}, 'picnic': False}, only=('sky', 'far', 'treeline')) + [ch('ringTree', 30, 0, 'slow'), ch('daughterCU', 10, 0.4)], C('push_in', 0.18, 0.12), lights='dark', fstop=2.4, focus=[{'t': 0, 'layer': 'daughterCU'}]),
    stage('SH060', 'L45', 'MS', 'Mr. Hale, never scared of werewolves, frying pan raised.', SET('city', {'ls': {'light': 0.02, 'lamps': 0.45, 'stars': 1}}, skip=('near',)) + [ch('halePan', 13, 0.4)], C('dolly_in', 0.2, 0.15), lights='dark', fstop=2.8, focus=[{'t': 0, 'layer': 'halePan'}], development='Hale and the pan', sfx=[['L45+2.2', 'whoosh', 0.3]]),
    flat('SH070', 'L46', 'INSERT', '#BringBackTheMoon trending.', 'trend'),
]})
# ================================================================ S08 DAY 29
DUSK = {'lightState': {'light': 0.32, 'warmth': 1, 'stars': 0.15}}
scenes.append({'id': 'S08', 'dir': 'S08-month', 'title': 'Day 29: nothing to find', 'lights': 'dusk', 'shots': [
    stage('SH010', 'L47', 'FS', 'Mr. Idris climbs to his roof at sunset.', SET('rooftop', DUSK) + [ch('idrisClimb', 12, 0.25), scr('stampD29')], C('crane_up', 0.18, 0.08), transition_in=tr('dip', 'a month passes'), fstop=5.6, development='Day 29', board='L47@8'),
    stage('SH020', 'L47@13', 'MCU', 'He shades his eyes and scans for the crescent.', SET('rooftop', DUSK, skip=('fg',)) + [ch('idrisScan', 10, 0.25)], C('dolly_in', 0.18, 0.1), fstop=2.8, focus=[{'t': 0, 'layer': 'idrisScan'}]),
    stage('SH030', 'L48', 'EWS', 'Across the city, rooftops of people looking too.', SET('rooftop', DUSK) + [ch('roofWatchers', 12, 0.25)], C('pull_out', 0.2, 0.06), fstop=8),
    flat('SH040', 'L49', 'INSERT', 'Four festivals set by the Moon.', 'cal', development='The festivals'),
    stage('SH050', 'L50', 'OTS', 'Over his shoulder: the empty sunset sky.', SET('rooftop', DUSK, only=('sky', 'mid')) + [ch('idrisBack', 6, 0.25)], C('push_in', 0.12, 0.05), fstop=4, focus=[{'t': 0, 'layer': 'mid'}]),
]})
# ================================================================ S09 YEARS LATER
HOME_NIGHT = {'ls': {'light': 0.0, 'lamps': 1}, 'tv': False}
scenes.append({'id': 'S09', 'dir': 'S09-years', 'title': 'Years later: what is a Moon?', 'lights': 'studio', 'shots': [
    flat('SH010', 'L51', 'EWS', 'Years pass in a blur of days and nights.', 'timelapse', transition_in=tr('dissolve', 'years pass'), development='Years later', extra=['stampYL']),
    stage('SH020', 'L52', 'WS', 'Grandma and the children around the lamp.', SET('home', HOME_NIGHT) + [ch('storyKids', 9, 0.15)], C('push_in', 0.16, 0.08), fstop=4, development='Grandma'),
    stage('SH030', 'L52@9', 'MS', 'The rabbit on the Moon, as a hand shadow.', SET('home', HOME_NIGHT, only=('room',)) + [ch('shadowRabbit', 8, 0.15)], C('track_left', 0.14, 0.08), fstop=4),
    stage('SH040', 'L53', 'MS', 'The youngest frowns and raises a hand.', SET('home', HOME_NIGHT, only=('room',)) + [ch('kidRaise', 8, 0.15)], C('dolly_in', 0.18, 0.08), fstop=2.8, focus=[{'t': 0, 'layer': 'kidRaise'}]),
    stage('SH050', 'L54', 'CU', '"Grandma… what\'s a Moon?"', SET('home', HOME_NIGHT, only=('room',)) + [ch('kidCU', 7, 0.15)], C('dolly_in', 0.14, 0.05), fstop=2, focus=[{'t': 0, 'layer': 'kidCU'}]),
    stage('SH060', 'L55', 'CU', 'Grandma has no answer.', SET('home', HOME_NIGHT, only=('room',)) + [ch('granCU', 7, 0.15)], C('push_in', 0.12, 0.04), fstop=2, focus=[{'t': 0, 'layer': 'granCU'}]),
]})
# ================================================================ S10 LONG CLOCK
scenes.append({'id': 'S10', 'dir': 'S10-clock', 'title': 'Millions of years: the long clock', 'lights': 'neutral', 'shots': [
    flat('SH010', 'L56', 'EWS', 'Earth alone in space.', 'earthOut', transition_in=tr('dip', 'the long clock'), development='The long clock', extra=['stampMY']),
    flat('SH020', 'L57', 'DIAGRAM', 'The Moon as a brake on our spin.', 'spin'),
    flat('SH025', 'L57@9', 'DIAGRAM', 'Each day +1.8 ms per century.', 'spinCount'),
    flat('SH030', 'L58', 'DIAGRAM', 'Myth bust: days stop growing.', 'myth', development='Myth bust'),
    flat('SH040', 'L59', 'EWS', 'The biggest change is the slowest.', 'earthIn'),
    flat('SH050', 'L60', 'DIAGRAM', 'The tilt gives us seasons.', 'tilt'),
    flat('SH060', 'L61', 'DIAGRAM', 'Alone, the axis drifts.', 'drift'),
    stage('SH070', 'L61@9', 'WS', 'Monsoons, winters, harvests sweep through the park.', SET('park', {'ls': {'light': 0.8, 'lamps': 0}, 'picnic': False}) + [ch('parkPeople', 16, 0.15), scr('weather')], C('pull_out', 0.16, 0.06), lights='day_warm', fstop=8, development='Seasons shift'),
]})
# ================================================================ S11 FINAL
scenes.append({'id': 'S11', 'dir': 'S11-final', 'title': 'Tonight: the last turtle', 'lights': 'dark', 'shots': [
    stage('SH010', 'L62', 'WS', 'Maya and the last turtle.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaHold', 14, 0.45)], C('dolly_in', 0.2, 0.08), transition_in=tr('dip', 'back to tonight'), fstop=4, focus=[{'t': 0, 'layer': 'mayaHold'}], development='Finale'),
    stage('SH020', 'L63', 'FS', 'A red torch, a few steps, the water.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaWalk', 14, 0.45)], C('track_right', 0.2, 0.1), fstop=4, focus=[{'t': 0, 'layer': 'mayaWalk'}]),
    stage('SH030', 'L64', 'EWS', 'Crane up to the Milky Way blazing.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaTiny', 14, 0.45)], C('crane_up', 0.28, 0.04), fstop=8, development='The Milky Way', reveal='crane up into the sky'),
    stage('SH040', 'L65', 'CU', 'Maya looks up in awe.', SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far')) + [ch('mayaUp', 10, 0.45)], C('dolly_in', 0.14, 0.05), fstop=2, focus=[{'t': 0, 'layer': 'mayaUp'}]),
    stage('SH050', 'L66', 'EWS', 'One tiny figure under all those stars.', SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaTiny', 14, 0.45)], C('pull_out', 0.24, 0.03), fstop=8),
    flat('SH060', 'L67', 'EWS', 'Pull back to Earth alone: everything else.', 'earthFinal', development='Final image'),
    flat('SH070', 'L68', 'EWS', 'What would you miss most?', 'endBoard', transition_in=tr('dissolve', 'final image to the question')),
    flat('SH080', 'L68@8', 'EWS', 'End screen: No. 02 and subscribe.', 'endScreen', development='End screen'),
]})

for sc in scenes:
    d = os.path.join(P, 'scenes', sc['dir']); os.makedirs(d, exist_ok=True)
    body = {'id': sc['id'], 'title': sc['title'], 'purpose': sc['title'], 'lights': sc['lights'], 'atmos': {'haze': 0.003},
            'overlays': {'captions': True, 'hud': False}, 'shots': sc['shots']}
    json.dump(body, open(os.path.join(d, 'scene.json'), 'w'), indent=1, ensure_ascii=False)
print('wrote', len(scenes), 'scenes,', sum(len(s['shots']) for s in scenes), 'shots')
