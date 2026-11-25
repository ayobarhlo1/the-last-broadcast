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

scenes = []
# ---------------------------------------------------------------- S01 cold open
scenes.append({'id': 'S01', 'dir': 'S01-coldopen', 'title': 'Cold open: the turtle that crawls the wrong way', 'lights': 'dark', 'shots': [
    stage('SH010', 'L01', 'EWS', 'Establish the hook: a dark beach three nights from now, a nest of hatchlings, the city glowing on the left.',
          SET('beach', {**MW, 'tide': 0.2}) + [ch('hatchWide', 14, 0.4), scr('stampN3')], {'move': 'crane_down', 'amount': 0.12, 'handheld': 0.12},
          development='Cold open: night 3 on the beach under the Milky Way', board='L01@8', focus=[{'t': 0, 'layer': 'hatchWide'}], fstop=4),
    stage('SH020', 'L02', 'MACRO', 'Emphasise: one hatchling crawling away from the sea, toward the city lights.',
          SET('beach', {**MW, 'tide': 0.2}, skip=('fg',)) + [ch('hatchMacro', 9, 0.45)], {'move': 'track_left', 'amount': 0.1, 'handheld': 0.2},
          focus=[{'t': 0, 'layer': 'hatchMacro'}], fstop=1.8, board='L02@4'),
    stage('SH030', 'L03', 'CU', 'React: the hatchling, small and lost, city bokeh behind it.',
          SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far', 'sea', 'sand')) + [ch('hatchCU', 9, 0.45)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.15},
          focus=[{'t': 0, 'layer': 'hatchCU'}], fstop=1.6),
    stage('SH040', 'L04', 'WS', 'Connect: rewind to tonight, the full Moon over the seafront, people strolling, nobody knows.',
          SET('seafront', {**MOONLIT, **CUTPOWER}) + [ch('stroll', 14, 0.35), scr('stampTonight')], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.1},
          transition_in=tr('dissolve', 'time jumps back from night 3 to tonight'), development='Tonight: the full Moon over the city', lights='night_cool', fstop=5.6),
    stage('SH050', 'L05', 'ECU', 'Emphasise: the full Moon itself, the subject of the film, held before the title.',
          SET('beach', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonECU', 60, 0, 'slow')], {'move': 'dolly_in', 'amount': 0.12, 'handheld': 0.08}, fstop=8, lights='night_cool'),
    {'id': 'SH060', 'from': 'M1', 'type': 'card', 'size': 'CARD', 'purpose': 'Title: the question.', 'development': 'Title card',
     'card': {'comp': 'TitleCard', 'props': {'lines': ['WHAT IF THE MOON', 'DISAPPEARED TONIGHT?'], 'kicker': 'THE LAST BROADCAST · No. 03'}}, 'transition_in': tr('dip', 'title break after the hook'), 'sfx': [[0, 'braam', 0.6]]},
]})
# ---------------------------------------------------------------- S02 8:52 PM
scenes.append({'id': 'S02', 'dir': 'S02-before', 'title': '8:52 PM: the city under a full Moon', 'lights': 'night_cool', 'shots': [
    stage('SH010', 'L06', 'EWS', 'Establish the city by the sea under a full Moon; the observer drifts down into it.',
          SET('seafront', {**MOONLIT, **CUTPOWER}) + [ch('strollWide', 14, 0.35), scr('stamp852')], {'move': 'crane_down', 'amount': 0.12, 'handheld': 0.1},
          development='8:52 PM: the seafront, moonlit', fstop=5.6, board='L06@6', transition_in=tr('dip', 'out of the title into the story')),
    stage('SH020', 'L07', 'WS', 'Inform: a power cut has knocked out half the street; the Moon lights it. People carry on.',
          SET('city', {'ls': {'light': 0.05, 'lamps': 0.25, 'stars': 0.4, 'moon': {'x': 1500, 'y': 160, 'r': 50, 'lit': 1}}}) + [ch('streetPeople', 16, 0.4)], {'move': 'track_right', 'amount': 0.1, 'handheld': 0.15},
          development='The downtown street in a power cut', fstop=5.6),
    stage('SH030', 'L08', 'MS', 'Establish Rosa at work: frying fritters by moonlight at her seafront stall.',
          SET('seafront', {**MOONLIT, **CUTPOWER}, skip=('stall',)) + [ch('rosaFry', 13.5, 0.35), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**MOONLIT, **CUTPOWER}}],
          {'move': 'push_in', 'amount': 0.12, 'handheld': 0.12}, focus=[{'t': 0, 'layer': 'rosaFry'}], fstop=2.8, development='Rosa and her stall', board='L08@6'),
    stage('SH040', 'L09', 'FS', 'Comedy beat: her daughter sneaks away from homework behind her back.',
          SET('seafront', {**MOONLIT, **CUTPOWER}, skip=('stall',)) + [ch('rosaBack', 13.5, 0.35), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**MOONLIT, **CUTPOWER, 'stallX': 1560, 'stallS': 0.95}}, ch('daughterSneak', 12, 0.35)],
          {'move': 'track_left', 'amount': 0.1, 'handheld': 0.12}, focus=[{'t': 0, 'layer': 'daughterSneak'}], fstop=4, development="Rosa's daughter"),
    stage('SH050', 'L10', 'WS', 'Establish Tomas, an old fisherman on his jetty, reading the water.',
          SET('beach', {**MOONLIT, 'jetty': True, 'boats': True, 'tide': 0.85}) + [ch('tomasJetty', 14, 0.35)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.1},
          fstop=5.6, development='Tomas and the jetty', board='L10@6'),
    stage('SH060', 'L10@11', 'MCU', 'React: Tomas checks his old watch and nods, the tide is high, right on time.',
          SET('beach', {**MOONLIT, 'tide': 0.85}, only=('sky', 'far', 'sea')) + [ch('tomasMCU', 12, 0.35)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.12}, focus=[{'t': 0, 'layer': 'tomasMCU'}], fstop=2.4),
    stage('SH070', 'L11', 'FS', 'Establish Maya and the turtle patrol walking the sand with red torches.',
          SET('beach', {**MOONLIT, 'tide': 0.85}) + [ch('mayaPatrol', 14, 0.35)], {'move': 'track_right', 'amount': 0.12, 'handheld': 0.15},
          focus=[{'t': 0, 'layer': 'mayaPatrol'}], fstop=4, development='Maya and the turtle patrol'),
    stage('SH080', 'L12', 'MS', 'Reveal: in the crowd at a downtown bus stop, scrolling a phone… is you.',
          SET('city', {'ls': {'light': 0.05, 'lamps': 0.3, 'stars': 0.4, 'moon': {'x': 1500, 'y': 160, 'r': 50, 'lit': 1}}}, skip=('near',)) + [{'name': 'stop', 'draw': 'busStopProp', 'depth': 16, 'update': 'static', 'lit': 0.3}, ch('busCrowd', 16, 0.4), ch('youPhone', 12, 0.35)],
          {'move': 'push_in', 'amount': 0.14, 'handheld': 0.12}, focus=[{'t': 0, 'layer': 'busCrowd'}, {'t': 'L12@6', 'layer': 'youPhone'}], fstop=2.4, development='YOU', reveal='rack focus from the crowd to YOU'),
    stage('SH090', 'L13', 'EWS', 'Pay off the setup: millions of people, nobody looks up; pull out over the whole seafront.',
          SET('seafront', {**MOONLIT, **CUTPOWER}) + [ch('strollWide', 14, 0.35)], {'move': 'pull_out', 'amount': 0.12, 'handheld': 0.08}, fstop=8),
    stage('SH100', 'L14', 'CU', 'Breathe: the Moon above bowed heads and glowing phones; it has always been there.',
          SET('seafront', {**MOONLIT, 'moonAt': False}, only=('sky',), upd={'sky': 'static'}) + [ch('moonUp', 60, 0, 'slow'), ch('lookDown', 6, 0.4)], {'move': 'crane_up', 'amount': 0.08, 'handheld': 0.08},
          focus=[{'t': 0, 'layer': 'moonUp'}], fstop=4, board='L14@6'),
]})
# ---------------------------------------------------------------- S03 9:00 PM
scenes.append({'id': 'S03', 'dir': 'S03-gone', 'title': '9:00 PM: gone', 'lights': 'night_cool', 'shots': [
    flat('SH010', 'L15', 'INSERT', 'Emphasise the moment: a phone clock flips from 8:59 to 9:00.', 'lock', development='9:00 PM', sfx=[['L15', 'tick', 0.6]]),
    stage('SH020', 'L16', 'WS', 'Reveal the event: the Moon over the skyline simply goes out on "gone". No flash, no sound.',
          SET('seafront', {'ls': {'light': 0.04, 'lamps': 0.55, 'moon': 0, 'stars': 0.5}, **CUTPOWER}, skip=('stall',)) + [ch('moonGone', 89, 0, 'full'), ch('glitter', 29, 0, 'full'), scr('moonWash')],
          {'move': 'static', 'handheld': 0.05}, fstop=8, development='The Moon vanishes', board='L16@3', sfx=[['L16@6', 'impact', 0.35]]),
    stage('SH030', 'L17', 'EWS', 'React (the city): the silver light drains out of the seafront.',
          SET('seafront', {**DARK, **CUTPOWER}) + [ch('strollGone', 14, 0.45), scr('goDark')], {'move': 'pull_out', 'amount': 0.1, 'handheld': 0.08}, lights='dark', fstop=8, development='New light state: moonless dark'),
    stage('SH040', 'L18', 'WS', 'React (people): on the dark street, everyone stops and looks around.',
          SET('city', {'ls': {'light': 0.02, 'lamps': 0.25, 'stars': 1}}) + [ch('streetStop', 16, 0.45)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.2}, lights='dark', fstop=5.6),
    flat('SH050', 'L19', 'DIAGRAM', 'Inform: full Moon ≈ 0.25 lux vs starlight ≈ 0.002 lux.', 'lux', development='Brightness diagram'),
    stage('SH060', 'L20', 'CU', 'React: Rosa squints at her pan, lit only by the blue gas flame.',
          SET('seafront', {**DARK, **CUTPOWER}, only=('sky', 'skyline', 'water')) + [ch('rosaDark', 11, 0.5)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.15}, lights='dark',
          focus=[{'t': 0, 'layer': 'rosaDark'}], fstop=2),
    stage('SH070', 'L21', 'WS', 'Reveal: at the bus stop a hundred phone torches click on, one after another.',
          SET('city', {'ls': {'light': 0.02, 'lamps': 0.2, 'stars': 1}}, skip=('near',)) + [ch('torches', 16, 0.45)], {'move': 'pull_out', 'amount': 0.1, 'handheld': 0.12}, lights='dark', fstop=5.6, board='L21@8'),
    stage('SH080', 'L22', 'CU', 'React: and you finally look up.',
          SET('city', {'ls': {'light': 0.02, 'lamps': 0.2, 'stars': 1}}, only=('sky', 'far')) + [ch('youLook', 10, 0.5)], {'move': 'push_in', 'amount': 0.12, 'handheld': 0.1}, lights='dark',
          focus=[{'t': 0, 'layer': 'youLook'}], fstop=2, board='L22@3'),
]})
# ---------------------------------------------------------------- S04 9:20 PM
scenes.append({'id': 'S04', 'dir': 'S04-wave', 'title': '9:20 PM: the wave that never comes', 'lights': 'dark', 'shots': [
    flat('SH010', 'L23', 'INSERT', 'Inform: the messages start piling up.', 'chat', development='The group chat', sfx=[[0.2, 'pop', 0.4], [0.9, 'pop', 0.4], [1.6, 'pop', 0.4]], extra=['stamp920']),
    flat('SH020', 'L24', 'ECU', 'Emphasise: the rumour: TSUNAMI COMING.', 'alert', sfx=[[0.1, 'buzz', 0.6]]),
    stage('SH030', 'L25', 'WS', 'Inform: the beach empties, people run with their torches.',
          SET('beach', {**DARK, 'tide': 0.6}) + [ch('runners', 14, 0.45)], {'move': 'track_left', 'amount': 0.14, 'handheld': 0.35}, fstop=5.6, development='Panic on the beach', sfx=[[0, 'crowd', 0.5]]),
    stage('SH040', 'L26', 'FS', 'React: Tomas does not run. He stands at the water and watches.',
          SET('beach', {**DARK, 'tide': 0.6}) + [ch('tomasStand', 14, 0.45)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.1}, focus=[{'t': 0, 'layer': 'tomasStand'}], fstop=4, board='L26@8'),
    stage('SH050', 'L27', 'CU', 'Open the question: here is the strange part (Tomas narrows his eyes).',
          SET('beach', {**DARK, 'tide': 0.6}, only=('sky', 'far', 'sea')) + [ch('tomasEyes', 10, 0.5)], {'move': 'dolly_in', 'amount': 0.1, 'handheld': 0.08}, focus=[{'t': 0, 'layer': 'tomasEyes'}], fstop=2),
    stage('SH060', 'L28', 'WS', 'Answer (myth bust): no wave comes; the sea just laps.',
          SET('beach', {**DARK, 'tide': 0.5}), {'move': 'static', 'handheld': 0.05}, fstop=8, development='The calm sea', reveal='the empty, calm water'),
    flat('SH070', 'L29', 'DIAGRAM', 'Inform: the Moon pulled the ocean into a bulge; take it away and the ocean relaxes.', 'tide', development='Tide diagram'),
    flat('SH080', 'L30', 'DIAGRAM', 'Inform: the Moon pulls about twice as hard as the Sun.', 'pull'),
    stage('SH090', 'L31', 'WS', 'Cut back to the human: Tomas watching the small tide lap at his feet.',
          SET('beach', {**DARK, 'tide': 0.3, 'jetty': True}) + [ch('tomasWatch', 14, 0.45)], {'move': 'track_right', 'amount': 0.06, 'handheld': 0.1}, fstop=5.6),
    flat('SH100', 'L31@11', 'DIAGRAM', 'Inform: on most coasts the tide shrinks to less than half.', 'gauge'),
]})
# ---------------------------------------------------------------- S05 6:00 AM
scenes.append({'id': 'S05', 'dir': 'S05-dawn', 'title': '6:00 AM: the tide that stopped', 'lights': 'day_warm', 'shots': [
    stage('SH010', 'L32', 'EWS', 'Establish relief: the Sun comes up over the bay, as it always does.',
          SET('beach', {**DAWN, 'tide': 0.15, 'dryLine': 880, 'boats': True}) + [scr('stamp600')], {'move': 'crane_up', 'amount': 0.12, 'handheld': 0.06},
          transition_in=tr('dip', 'night to morning'), fstop=8, development='Dawn: the first sunrise without a Moon', sfx=[[0, 'swell', 0.4]]),
    stage('SH020', 'L33', 'FS', 'Inform: Tomas pushes his boat out at the usual time, toward water that is further away.',
          SET('beach', {**DAWN, 'tide': 0.15, 'dryLine': 880}) + [ch('tomasPush', 14, 0.15)], {'move': 'track_left', 'amount': 0.1, 'handheld': 0.12}, fstop=5.6, board='L33@6'),
    stage('SH030', 'L34', 'INSERT', "Emphasise: last night's high-tide line drying in the sun, the sea far below it.",
          SET('beach', {**DAWN, 'tide': 0.05, 'dryLine': 960, 'dryPale': 0.6}, skip=('fg',)), {'move': 'push_in', 'amount': 0.12, 'handheld': 0.08}, fstop=8, development='The dry tide line'),
    stage('SH040', 'L35', 'WS', 'Breathe: a flat, barely moving sea; Tomas a speck in his boat.',
          SET('beach', {**DAWN, 'tide': 0.1, 'dryLine': 900, 'dryPale': 0.5}) + [ch('tomasBoat', 26, 0.15)], {'move': 'static', 'handheld': 0.04}, fstop=8),
]})
# ---------------------------------------------------------------- S06 NIGHT 3
scenes.append({'id': 'S06', 'dir': 'S06-lost', 'title': 'Night 3: lost in the dark', 'lights': 'dark', 'shots': [
    stage('SH010', 'L36', 'MACRO', 'Establish: a nest hatches in the dark sand.',
          SET('beach', {**MW, 'tide': 0.2}, skip=('fg',)) + [ch('nestHatch', 10, 0.45), scr('stampN3b')], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.1},
          focus=[{'t': 0, 'layer': 'nestHatch'}], fstop=2, transition_in=tr('dip', 'jump to night three'), development='The nest hatches', board='L36@6'),
    stage('SH020', 'L37', 'WS', 'Inform: for millions of years hatchlings crawled toward the brightest horizon, the moonlit sea.',
          SET('beach', {**MOONLIT, 'tide': 0.5}) + [ch('toMoonSea', 14, 0.35)], {'move': 'crane_up', 'amount': 0.08, 'handheld': 0.08},
          lights='night_cool', fstop=5.6, transition_in=tr('dissolve', 'memory: how it always was'), development='Memory: the moonlit way to the sea'),
    stage('SH030', 'L38', 'CU', 'Emphasise: moonlight on the water, the path they followed.',
          SET('beach', {**MOONLIT, 'tide': 0.5}, only=('sky', 'far', 'sea')), {'move': 'push_in', 'amount': 0.1, 'handheld': 0.06}, lights='night_cool', fstop=8),
    stage('SH040', 'L39', 'WS', 'Reveal: tonight the sea is black; the brightest thing is the city.',
          SET('beach', {**DARK, 'tide': 0.2, 'cityX1': 1500}) + [ch('toCity', 14, 0.45)], {'move': 'pull_out', 'amount': 0.1, 'handheld': 0.08},
          transition_in=tr('dissolve', 'back from memory to tonight'), fstop=5.6, reveal='the glowing city on the horizon'),
    stage('SH050', 'L40', 'CU', 'React: the hatchlings turn around and crawl toward the city.',
          SET('beach', {**DARK, 'tide': 0.2}, only=('sky', 'far', 'sea')) + [ch('crawlLow', 9, 0.45)], {'move': 'track_left', 'amount': 0.1, 'handheld': 0.15}, focus=[{'t': 0, 'layer': 'crawlLow'}], fstop=2),
    stage('SH060', 'L41', 'FS', 'Pay off Maya: she runs in and scoops them into a bucket.',
          SET('beach', {**DARK, 'tide': 0.2}) + [ch('mayaRun', 14, 0.45)], {'move': 'track_right', 'amount': 0.14, 'handheld': 0.3}, fstop=4, focus=[{'t': 0, 'layer': 'mayaRun'}], board='L41@6'),
    stage('SH070', 'L41@11', 'WS', 'Pay off: she carries them to the waves; one slips into the water.',
          SET('beach', {**DARK, 'tide': 0.2}) + [ch('mayaCarry', 14, 0.45)], {'move': 'track_right', 'amount': 0.06, 'handheld': 0.12}, fstop=5.6),
    flat('SH080', 'L42', 'EWS', 'Connect: all over the world, the night side of the planet.', 'earthNight', development='The whole planet'),
    stage('SH090', 'L43', 'WS', 'Inform: corals that spawn after a full Moon, waiting.', [{'name': 'reef', 'draw': 'reef', 'depth': 20, 'update': 'slow', 'lit': 0}], {'move': 'track_right', 'amount': 0.08, 'handheld': 0.1}, fstop=8, development='The reef'),
    stage('SH100', 'L43@7', 'CU', 'Inform: a beetle that steers by moonlight, lost on a dune.',
          SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far')) + [ch('beetleDune', 10, 0.45)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.1}, fstop=2.8, focus=[{'t': 0, 'layer': 'beetleDune'}]),
    stage('SH110', 'L44', 'EWS', 'Breathe: Maya alone at the black water with her empty bucket.',
          SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaLonely', 26, 0.45)], {'move': 'pull_out', 'amount': 0.1, 'handheld': 0.05}, fstop=8),
]})
# ---------------------------------------------------------------- S07 WEEK 1
scenes.append({'id': 'S07', 'dir': 'S07-adjust', 'title': 'Week 1: the city adjusts', 'lights': 'day_warm', 'shots': [
    stage('SH010', 'L45', 'EWS', 'Establish the comic release: a bright, busy seafront a week later.',
          SET('seafront', {**DAY, 'fire': 1}) + [ch('strollDay', 14, 0.15), scr('stampW1')], {'move': 'crane_down', 'amount': 0.12, 'handheld': 0.08},
          transition_in=tr('dip', 'a week passes'), fstop=8, development='Week 1: daylight, life goes on', sfx=[[0, 'swell', 0.35]]),
    stage('SH020', 'L46', 'MS', 'React: Rosa, adjusted, serving a happy customer.',
          SET('seafront', {**DAY, 'fire': 1}, skip=('stall',)) + [ch('rosaServe', 13.5, 0.15), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**DAY, 'fire': 1}}],
          {'move': 'push_in', 'amount': 0.1, 'handheld': 0.1}, fstop=5.6, focus=[{'t': 0, 'layer': 'rosaServe'}]),
    stage('SH030', 'L47', 'MS', 'Inform: at night, her new rechargeable lamp lights the stall; there is a queue.',
          SET('seafront', {**DARK, 'fire': 1, 'stallLamp': 1}, skip=('stall',)) + [ch('rosaLamp', 13.5, 0.4), {'name': 'stall', 'env': 'seafront.stall', 'depth': 13, 'update': 'slow', 'lit': 0, 'opts': {**DARK, 'fire': 1, 'stallLamp': 1}}],
          {'move': 'track_left', 'amount': 0.08, 'handheld': 0.1}, lights='dark', fstop=4, development="Rosa's lamp"),
    stage('SH040', 'L48', 'WS', 'Comedy: her daughter has hung a ring light in the old fig tree: the new Moon, one dollar.',
          SET('park', {'ls': {'light': 0.08, 'lamps': 0.6, 'stars': 0.8}, 'picnic': False}) + [ch('ringTree', 12, 0, 'slow'), ch('queue', 16, 0.4), ch('daughterSell', 16, 0.4)], {'move': 'pull_out', 'amount': 0.1, 'handheld': 0.12},
          lights='dark', fstop=5.6, development='The ring-light Moon', board='L48@6'),
    stage('SH050', 'L48@12', 'CU', 'Pay off the gag: she takes the dollar, very pleased with herself.',
          SET('park', {'ls': {'light': 0.08, 'lamps': 0.6, 'stars': 0.8}, 'picnic': False}, only=('sky', 'far', 'treeline')) + [ch('ringTree', 30, 0, 'slow'), ch('daughterCU', 10, 0.4)],
          {'move': 'push_in', 'amount': 0.1, 'handheld': 0.12}, lights='dark', fstop=2.4, focus=[{'t': 0, 'layer': 'daughterCU'}]),
    stage('SH060', 'L49', 'MS', 'Comedy: Mr. Hale insists he was never afraid of werewolves, then glances over his shoulder.',
          SET('city', {'ls': {'light': 0.02, 'lamps': 0.45, 'stars': 1}}, skip=('near',)) + [ch('hale', 13, 0.4)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.12}, lights='dark', fstop=2.8, focus=[{'t': 0, 'layer': 'hale'}], sfx=[['L49+1.6', 'whoosh', 0.3]]),
    flat('SH070', 'L50', 'INSERT', 'Inform: #BringBackTheMoon trending for a week.', 'trend'),
]})
# ---------------------------------------------------------------- S08 DAY 29
DUSK = {'lightState': {'light': 0.32, 'warmth': 1, 'stars': 0.15}}
scenes.append({'id': 'S08', 'dir': 'S08-month', 'title': 'Day 29: no new month', 'lights': 'dusk', 'shots': [
    stage('SH010', 'L51', 'FS', 'Establish Mr. Idris climbing to his rooftop at sunset, as every month.',
          SET('rooftop', DUSK) + [ch('idrisClimb', 12, 0.25), scr('stampD29')], {'move': 'crane_up', 'amount': 0.1, 'handheld': 0.08},
          transition_in=tr('dip', 'a month passes'), fstop=5.6, development='Day 29: the rooftop at sunset', board='L51@8'),
    stage('SH020', 'L52', 'MCU', 'React: he shades his eyes and scans the western sky for the crescent.',
          SET('rooftop', DUSK, skip=('fg',)) + [ch('idrisScan', 10, 0.25)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.1}, fstop=2.8, focus=[{'t': 0, 'layer': 'idrisScan'}]),
    stage('SH030', 'L53', 'EWS', 'Connect: across the city, people on rooftops looking for it too.',
          SET('rooftop', DUSK) + [ch('roofWatchers', 12, 0.25)], {'move': 'pull_out', 'amount': 0.12, 'handheld': 0.06}, fstop=8),
    flat('SH040', 'L531', 'INSERT', 'Inform: four festivals set by the Moon, each lighting in turn.', 'cal', development='The festivals'),
    stage('SH050', 'L54', 'WS', 'Breathe: the empty sunset sky.', SET('rooftop', DUSK, only=('sky',)), {'move': 'static', 'handheld': 0.04}, fstop=8),
    flat('SH060', 'L55', 'INSERT', 'Inform: MOON → MONTH.', 'month'),
]})
# ---------------------------------------------------------------- S09 YEARS LATER
HOME_NIGHT = {'ls': {'light': 0.0, 'lamps': 1}, 'tv': False}
scenes.append({'id': 'S09', 'dir': 'S09-years', 'title': 'Years later: what is a Moon?', 'lights': 'night_cool', 'shots': [
    flat('SH010', 'L56', 'EWS', 'Time passes: the city cycles through days and nights, no Moon in any of them.', 'timelapse', transition_in=tr('dissolve', 'years pass'), development='Years later', extra=['stampYL']),
    stage('SH020', 'L57', 'WS', "Establish: Rosa's mother gathers the children around the lamp, the way she always has.",
          SET('home', HOME_NIGHT) + [ch('storyKids', 9, 0.15)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.08}, fstop=4, lights='studio', development='Grandma and the children', board='L57@6'),
    stage('SH030', 'L58', 'MS', 'Inform/emotion: the story of the rabbit on the Moon, as a hand shadow on the wall.',
          SET('home', HOME_NIGHT, only=('room',)) + [ch('shadowRabbit', 8, 0.15)], {'move': 'track_left', 'amount': 0.06, 'handheld': 0.08}, fstop=4, lights='studio'),
    stage('SH040', 'L59', 'MS', 'Turn: the youngest, born after that night, raises a hand.',
          SET('home', HOME_NIGHT, only=('room',)) + [ch('kidRaise', 8, 0.15)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.08}, fstop=2.8, lights='studio', focus=[{'t': 0, 'layer': 'kidRaise'}]),
    stage('SH050', 'L60', 'CU', 'The question: "Grandma… what\'s a Moon?"',
          SET('home', HOME_NIGHT, only=('room',)) + [ch('kidCU', 7, 0.15)], {'move': 'dolly_in', 'amount': 0.08, 'handheld': 0.06}, fstop=2, lights='studio', focus=[{'t': 0, 'layer': 'kidCU'}], board='L60@3'),
    stage('SH060', 'L61', 'CU', 'React: Grandma has no answer; a sad smile. The emotional heart of the film.',
          SET('home', HOME_NIGHT, only=('room',)) + [ch('granCU', 7, 0.15)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.05}, fstop=2, lights='studio', focus=[{'t': 0, 'layer': 'granCU'}]),
]})
# ---------------------------------------------------------------- S10 the long clock
scenes.append({'id': 'S10', 'dir': 'S10-clock', 'title': 'Millions of years: the long clock', 'lights': 'neutral', 'shots': [
    flat('SH010', 'L62', 'EWS', 'Establish the long view: Earth alone in space, a dotted ring where the Moon was.', 'earthOut', transition_in=tr('dip', 'the long clock begins'), development='Earth alone', extra=['stampMY']),
    flat('SH020', 'L63', 'DIAGRAM', 'Inform: the Moon has been braking our spin.', 'spin'),
    flat('SH030', 'L64', 'DIAGRAM', 'Inform: each day ~1.8 ms longer per century.', 'spinCount'),
    flat('SH040', 'L65', 'DIAGRAM', 'Myth bust: days do not get shorter; they stop growing.', 'myth', development='Myth bust 2'),
    flat('SH050', 'L66', 'EWS', 'Open: the biggest change is the slowest (push toward Earth).', 'earthIn'),
    flat('SH060', 'L67', 'DIAGRAM', 'Inform: the tilt (23.4°) gives us seasons; the Moon holds it steady.', 'tilt', development='Tilt diagram'),
    flat('SH070', 'L68', 'DIAGRAM', 'Reveal: alone, the axis drifts.', 'drift'),
    stage('SH080', 'L69', 'WS', 'Cut back to people: a park where the seasons could change.',
          SET('park', {'ls': {'light': 1, 'lamps': 0}, 'picnic': True}) + [ch('parkPeople', 16, 0.15)], {'move': 'track_right', 'amount': 0.08, 'handheld': 0.08}, lights='day_warm', fstop=8, development='Back to people: the park'),
    stage('SH090', 'L70', 'WS', 'Emphasise: monsoon, winter, harvest, rewritten (weather sweeps through the park).',
          SET('park', {'ls': {'light': 0.8, 'lamps': 0}, 'picnic': False}) + [ch('parkPeople', 16, 0.15), scr('weather')], {'move': 'pull_out', 'amount': 0.08, 'handheld': 0.06}, lights='day_warm', fstop=8, development='The seasons shift'),
]})
# ---------------------------------------------------------------- S11 final
scenes.append({'id': 'S11', 'dir': 'S11-final', 'title': 'Tonight: the last turtle', 'lights': 'dark', 'shots': [
    stage('SH010', 'L71', 'WS', 'Establish the finale: tonight, Maya on the beach holding the last turtle.',
          SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaHold', 14, 0.45)], {'move': 'push_in', 'amount': 0.1, 'handheld': 0.08}, transition_in=tr('dip', 'back to tonight for the ending'), fstop=4, focus=[{'t': 0, 'layer': 'mayaHold'}], board='L71@6', development='The finale on the beach'),
    stage('SH020', 'L72', 'FS', 'Pay off: she switches on a red torch and walks the turtle to the water.',
          SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaWalk', 14, 0.45)], {'move': 'track_right', 'amount': 0.12, 'handheld': 0.1}, fstop=4, focus=[{'t': 0, 'layer': 'mayaWalk'}]),
    stage('SH030', 'L73', 'EWS', 'Reveal: crane up to the Milky Way blazing over the dark city.',
          SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaTiny', 14, 0.45)], {'move': 'crane_up', 'amount': 0.16, 'handheld': 0.04}, fstop=8, development='The Milky Way', reveal='crane up into the sky', board='L73@6'),
    stage('SH040', 'L74', 'CU', 'React: Maya looks up at the sky, the red torch glow on her face.',
          SET('beach', {**MW, 'tide': 0.2}, only=('sky', 'far')) + [ch('mayaUp', 10, 0.45)], {'move': 'push_in', 'amount': 0.08, 'handheld': 0.05}, fstop=2, focus=[{'t': 0, 'layer': 'mayaUp'}]),
    stage('SH050', 'L75', 'EWS', 'Breathe: one tiny figure under all those stars.',
          SET('beach', {**MW, 'tide': 0.2}) + [ch('mayaTiny', 14, 0.45)], {'move': 'pull_out', 'amount': 0.14, 'handheld': 0.03}, fstop=8),
    flat('SH060', 'L76', 'EWS', 'Pay off the film: pull back to Earth alone in space: everything else.', 'earthFinal', development='Final image: Earth alone'),
    flat('SH070', 'L77', 'EWS', 'Ask the viewer: what would you miss most?', 'endBoard', transition_in=tr('dissolve', 'from the final image to the question')),
    flat('SH080', 'L78', 'EWS', 'End screen: the companion film (the Sun) and subscribe; clean space for YouTube end-screen elements.', 'endScreen', development='End screen'),
]})

for sc in scenes:
    d = os.path.join(P, 'scenes', sc['dir']); os.makedirs(d, exist_ok=True)
    body = {'id': sc['id'], 'title': sc['title'], 'purpose': sc['title'], 'lights': sc['lights'], 'atmos': {'haze': 0.003},
            'overlays': {'captions': True, 'hud': False}, 'shots': sc['shots']}
    json.dump(body, open(os.path.join(d, 'scene.json'), 'w'), indent=1, ensure_ascii=False)
print('wrote', len(scenes), 'scenes,', sum(len(s['shots']) for s in scenes), 'shots')
