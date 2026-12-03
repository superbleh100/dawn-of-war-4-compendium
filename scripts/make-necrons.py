# Builds data/necrons.json from the Necron tooltip readings (Bob's 2 recordings, patch 1.0.3).
# N1 = Necrons-Units.mp4 (units late in a match, after research), N2 = Necrons-Buildings-Upgrades.mp4 (from the start of a match).
# Necrons pay with one resource (a green ring icon). Its name was not shown, so costs go under "resource".
import json

FILES = {'N1': 'Necrons-Units.mp4', 'N2': 'Necrons-Buildings-Upgrades.mp4'}

def S(val, src, conf='FACT'):
    code, t = src.split(' ')
    return {'value': val, 'patch': '1.0.3', 'source': [{'video': FILES[code], 'time': t, 'method': 'in-game tooltip'}], 'confidence': conf}

def stats(hp, models, arm, ap, src, inv=None):
    s = {'hp': S(hp, src), 'models': S(models, src), 'armour': S(arm, src), 'armour_penetration': S(ap, src)}
    if inv: s['invulnerable_save_pct'] = S(inv, src)
    return s

def cost(r=None, t=None, src=''):
    c = {}
    if r is not None: c['resource'] = S(r, src)
    if t is not None: c['time_s'] = S(t, src)
    return c

def dmg(l, h, ve, st, src):
    k = lambda a: S({'min': a[0], 'max': a[1]}, src)
    return {'light': k(l), 'heavy': k(h), 'vehicle': k(ve), 'structure': k(st)}

def wg(id, name, default, d=None, swap=None, note=''):
    w = {'id': id, 'name': name, 'kind': 'equipment', 'default': default, 'swap_cost': swap or {}, 'note': note}
    if d: w['damage'] = d
    return w

U = []
def unit(id, name, role, built_at, about, src_about, c=None, upkeep=None, base=None, after=None, wargear=(), abilities=(), passives=(), built_inferred=False):
    u = {'id': id, 'name': name, 'role': role, 'built_at': built_at, 'cost': c or {}}
    if upkeep: u['supply_per_min'] = S(upkeep[0], upkeep[1])
    if base: u['stats_base'] = base
    if after: u['stats_after_all_research'] = after
    u['wargear'] = list(wargear)
    u['text'] = {'about': about, 'src': src_about, 'abilities': list(abilities), 'passives': list(passives)}
    if built_inferred: u['built_inferred'] = True
    U.append(u)

ab = lambda n, a, s: {'name': n, 'about': a, 'src': s}
mob = lambda n, a, c, s: {'name': n, 'about': a, 'cost': c, 'src': s}
TC = 'tomb-citadel'

unit('chronomancer', 'Chronomancer', 'Commander', TC, 'The Necron Commander. Bends time: fights at range and slows or disrupts enemy units. 40% invulnerable save.', 'N1 0:01',
     cost(45, 29.8, 'N2 2:04'), (4, 'N2 2:04'), after=stats(2000, 1, 6, 7, 'N1 0:01', 40),
     wargear=[wg('chronomancer-default', 'Default weapons', True, dmg((83, 117), (109, 117), (85, 109), (60, 82), 'N1 0:02'))],
     abilities=[ab('Channel Aeonstave', 'Damages a target enemy and slows it down. Aeonstave attacks ignore the invulnerable save.', 'N1 0:11'),
                ab('Metalodermal Tesla Weave', 'A burst of lightning around the Commander. Area damage. Costs 15, 20 s.', 'N1 0:13'),
                ab('Chronometron', 'Freezes time around the Commander: blocks ranged attacks coming in and slows every unit except the Commander and its attached unit. Costs 20, 20 s.', 'N1 0:15'),
                ab('Dimensional Sanctum', 'Teleports to a target spot in range. Costs 15, 20 s.', 'N1 0:17'),
                ab('Canoptek Vault Protocols', 'Brings a Canoptek unit to a target spot. Its Veterancy decides which unit. Costs 30, 25 s.', 'N1 0:19')],
     passives=[mob('Photonic Transubjector', 'When it would be knocked out, the Commander becomes invulnerable for a time and regains HP faster.', '10, 30 s', 'N1 0:14'),
               mob('Autodivinator', 'More Command Point gain, and a better invulnerable save for the Commander and its attached unit.', '15, 20 s', 'N1 0:16'),
               mob('Cynosure of Eradication', 'Units deal more damage while they stand on the Power Matrix.', '15, 20 s', 'N1 0:20')])
unit('necron-warriors', 'Necron Warriors', 'All-Purpose Infantry', TC, 'Slow, steady line infantry. Good at long range against every target.', 'N1 1:57',
     cost(12, 14.9, 'N2 2:04'), (1, 'N2 2:04'), base=stats(2100, 10, 4, 5, 'N2 2:11'), after=stats(2100, 10, 4, 5, 'N1 1:57'),
     wargear=[wg('warriors-default', 'Default weapons', True, dmg((90, 100), (70, 90), (40, 70), (40, 70), 'N1 1:58')),
              wg('gauss-reapers', 'Gauss Reapers', False, dmg((100, 110), (90, 100), (70, 90), (60, 70), 'N1 2:05'), cost(7, 5, 'N1 2:05'), 'The whole unit gets weapons with more damage and more AP')],
     passives=[mob('Undying Legions I', 'Adds 5 more members. Needs Tomb Citadel II.', '4, 10 s', 'N1 2:06'),
               mob('Undying Legions II', 'Adds 5 more members. Needs Tomb Citadel III.', '4, 10 s', 'N1 3:12')])
unit('immortals', 'Immortals', 'All-Purpose Infantry', TC, 'Tougher, faster infantry. Good at range against every target. Needs Tomb Citadel II.', 'N1 2:41',
     cost(20, 14.9, 'N2 1:04'), (2, 'N2 1:04'), after=stats(2000, 5, 4, 6, 'N1 2:41'),
     wargear=[wg('immortals-default', 'Default weapons', True, dmg((95, 105), (85, 90), (55, 85), (40, 65), 'N1 2:42')),
              wg('tesla-carbines', 'Tesla Carbines', False, dmg((110, 135), (55, 95), (15, 55), (10, 40), 'N1 2:45'), cost(8, 15, 'N1 2:45'), 'The whole unit gets weapons that are very good against infantry and weak against vehicles')],
     passives=[mob('Undying Legions I', 'Adds 2 more members. Needs Tomb Citadel III.', '5, 10 s', 'N1 2:47')])
unit('deathmarks', 'Deathmarks', 'Sniper Infantry', TC, 'Snipers. Very good against infantry at long range, and they can teleport.', 'N1 2:31',
     after=stats(1000, 5, 3, 5, 'N1 2:31'),
     wargear=[wg('deathmarks-default', 'Default weapons', True, dmg((215, 225), (175, 210), (50, 80), (45, 85), 'N1 2:32'))],
     abilities=[ab('Translocation', 'Teleports to a target spot in range.', 'N1 2:34')], built_inferred=True)
unit('lychguards', 'Lychguards', 'Elite Infantry', TC, 'Tough elite melee infantry, good against every target. Needs Tomb Citadel III.', 'N2 2:08',
     cost(50, 24.8, 'N2 2:08'), (6, 'N2 2:08'), after=stats(2750, 5, 6, 4, 'N1 2:50'),
     wargear=[wg('lychguards-default', 'Default weapons', True, dmg((200, 200), (140, 200), (60, 100), (45, 100), 'N1 2:52'))],
     passives=[mob('Undying Legions I', 'Adds 2 more members. Needs Tomb Citadel III.', '5, 10 s', 'N1 2:56')])
unit('triarch-stalker', 'Triarch Stalker', 'All-Purpose Walker', TC, 'A fast walker, good against every target. Its heat ray switches between a wide short-range beam and a focused medium-range beam.', 'N1 0:50',
     after=stats(3000, 1, 6, 8, 'N1 0:50'),
     wargear=[wg('heat-ray', 'Heat Ray (Dispersed)', True, dmg((50, 210), (45, 234), (34, 213), (56, 134), 'N1 0:54'), note='Good against infantry at short range. Switch to Focused for armour at medium range'),
              wg('twin-heavy-gauss-cannon', 'Twin Heavy Gauss Cannon', False, dmg((84, 135), (140, 191), (136, 136), (86, 86), 'N1 0:56'), cost(15, 15, 'N1 0:56'), 'Very good against armour, low rate of fire')],
     abilities=[ab('Switch Weapon Profile', 'Switches the heat ray between Dispersed (very good against infantry, short range) and Focused (good against armour, medium range).', 'N1 1:00')], built_inferred=True)
unit('monolith', 'Monolith', 'Super-Heavy Construct', TC, 'A huge flying fortress. Very tough, very good at range, and a point where Reserve units can deploy. Needs Tomb Citadel IV.', 'N1 0:42',
     cost(120, 44.7, 'N2 3:17'), (12, 'N2 3:17'), after=stats(7000, 1, 10, 10, 'N1 0:42'),
     wargear=[wg('monolith-default', 'Default weapons', True, dmg((35, 63), (63, 104), (131, 131), (92, 92), 'N1 0:44'))],
     abilities=[ab('Translocation', 'Teleports to a target spot in range.', 'N1 0:46')])
unit('ctan-shard-of-the-void-dragon', "C'tan Shard of the Void Dragon", 'Flying Monster', TC, 'A flying god-shard. Very good against every target, especially vehicles, and it flies over most obstacles. Build limit 1. Needs Tomb Citadel IV.', 'N2 2:09',
     cost(150, 39.8, 'N2 2:09'), (15, 'N2 2:09'), after=stats(10000, 1, 6, 10, 'N1 0:26'),
     wargear=[wg('ctan-default', 'Default weapons', True, dmg((218, 334), (267, 375), (417, 538), (166, 208), 'N1 0:29'))],
     abilities=[ab('Spear of the Void Dragon', 'Fires a bolt at a target enemy. Heavy area damage.', 'N1 0:33'),
                ab('Hyperphasic Recall', 'Becomes invulnerable and cannot move for a time, then goes back to the Reserve. It can then deploy anywhere you can see.', 'N1 0:35'),
                ab('Matter Absorption', 'Cannot move. Damages all vehicles in range and regains HP from the damage it deals.', 'N1 0:36')])
unit('canoptek-scarabs', 'Canoptek Scarabs', 'Light Constructs', 'canoptek-foundry', 'Very fast, cheap melee swarms with low HP.', 'N1 3:00',
     cost(6, 9.9, 'N2 3:22'), (1, 'N2 3:22'), base=stats(1050, 3, 1, 1, 'N2 2:15'), after=stats(1050, 3, 3, 1, 'N1 3:00'),
     wargear=[wg('scarabs-default', 'Default weapons', True, dmg((24, 30), (12, 18), (3, 12), (3, 15), 'N1 3:01'))],
     passives=[mob('Undying Legions I', 'Adds 1 more member. Needs Tomb Citadel II.', '2, 10 s', 'N1 3:04')])
unit('canoptek-spyder', 'Canoptek Spyder', 'Utility Construct', 'canoptek-foundry', 'A builder construct. It can turn itself into a Tomb Pylon and is fair in melee, but has low HP.', 'N1 1:46',
     cost(25, 24.8, 'N2 3:27'), (3, 'N2 3:27'), after=stats(1500, 1, 6, 3, 'N1 1:46'),
     wargear=[wg('spyder-default', 'Default weapons', True, dmg((129, 129), (72, 110), (17, 37), (13, 39), 'N1 1:47')),
              wg('combat-protocols', 'Combat Protocols', False, dmg((155, 158), (87, 132), (34, 52), (18, 55), 'N1 1:49'), cost(10, 20, 'N1 1:49'), 'Gives the Spyder a ranged attack')],
     abilities=[ab('Swarm Fabrication', 'Makes a Canoptek Scarabs unit next to the Spyder. Costs 15, 25 s.', 'N1 1:51'),
                ab('Construct Tomb Pylon', 'Builds a Tomb Pylon at a target spot. The Spyder is used up.', 'N1 1:52')])
unit('canoptek-wraiths', 'Canoptek Wraiths', 'Melee Constructs', 'canoptek-foundry', 'Melee constructs that phase through obstacles. Good against every target. 40% invulnerable save. Needs Tomb Citadel II.', 'N2 1:20',
     cost(55, 29.8, 'N2 1:20'), (6, 'N2 1:20'), after=stats(2400, 3, 8, 7, 'N1 2:13', 40),
     wargear=[wg('wraiths-default', 'Default weapons', True, dmg((171, 171), (171, 171), (147, 171), (75, 87), 'N1 2:14')),
              wg('transdimensional-beamer', 'Transdimensional Beamer', False, dmg((194, 236), (199, 238), (182, 257), (95, 142), 'N1 2:22'), cost(7, 5, 'N1 2:22'), 'One member gets a ranged weapon, good against heavy armour'),
              wg('particle-caster', 'Particle Caster', False, dmg((211, 220), (207, 219), (178, 228), (102, 127), 'N1 2:25'), cost(3, 5, 'N1 2:25'), 'One member gets a ranged weapon, good against light armour')],
     abilities=[ab('Hyperphasing', 'Becomes invulnerable and moves to a target spot in range, through obstacles.', 'N1 2:20')],
     passives=[mob('Undying Legions I', 'Adds 1 more member. Needs Tomb Citadel III.', '15, 10 s', 'N1 2:27')])
unit('canoptek-doomstalker', 'Canoptek Doomstalker', 'Anti-Armour Construct', 'canoptek-foundry', 'A slow, long-range gun walker that is very good against vehicles. Needs Tomb Citadel IV.', 'N2 3:33',
     cost(110, 39.8, 'N2 3:33'), (8, 'N2 3:33'), after=stats(4000, 1, 10, 9, 'N1 1:08'),
     wargear=[wg('doomstalker-default', 'Default weapons', True, dmg((75, 163), (112, 170), (202, 202), (99, 99), 'N1 1:10'))])
unit('skorpekh-destroyers', 'Skorpekh Destroyers', 'Melee Infantry', 'destroyer-crypt', 'Fast, very strong melee infantry, good against every target.', 'N1 1:32',
     cost(40, 39.8, 'N2 3:13'), (4, 'N2 3:13'), after=stats(2550, 3, 5, 6, 'N1 1:32'),
     wargear=[wg('skorpekh-default', 'Default weapons', True, dmg((129, 129), (129, 129), (90, 129), (48, 66), 'N1 1:33')),
              wg('hyperphase-reap-blade', 'Hyperphase Reap-Blade', False, dmg((109, 113), (121, 162), (122, 148), (58, 70), 'N1 1:37'), cost(4, 15, 'N1 1:37'), 'One member gets a blade with more melee damage')],
     passives=[mob('Undying Legions I', 'Adds 1 more member. Needs Tomb Citadel III or IV.', '8, 15 s', 'N1 1:38'),
               mob('Undying Legions II', 'Adds 2 more members. Needs Tomb Citadel IV.', '14, 15 s', 'N1 1:40')])
unit('lokhust-heavy-destroyer', 'Lokhust Heavy Destroyer', 'Elite Infantry', 'destroyer-crypt', 'A slow, long-range heavy gunner, good against every target. Needs Tomb Citadel III.', 'N2 3:13',
     cost(60, 39.8, 'N2 3:13'), (6, 'N2 3:13'), after=stats(2000, 1, 7, 9, 'N1 1:14'),
     wargear=[wg('enmitic-exterminator', 'Enmitic Exterminator', True, dmg((65, 137), (85, 123), (65, 78), (42, 46), 'N1 1:15'), note='Very good against light armour, good against heavy armour, high rate of fire'),
              wg('gauss-destructor', 'Gauss Destructor', False, dmg((35, 45), (42, 148), (288, 291), (202, 206), 'N1 1:24'), cost(20, 10, 'N1 1:24'), 'Very good against vehicles, low rate of fire')])

B = []
def bld(id, name, group, about, src, c=None, hp=None, arm=None, hpsrc='', up=None, upg=None):
    b = {'id': id, 'name': name, 'role': group, 'cost': c or {}, 'text': {'group': group, 'about': about, 'src': src}}
    if hp: b['stats_base'] = {'hp': S(hp, hpsrc), 'armour': S(arm, hpsrc)}
    if upg: b['stats_upgraded'] = {'hp': S(upg[0], upg[2]), 'armour': S(upg[1], upg[2])}
    if up: b['text']['upgrade'] = up
    B.append(b)
bld(TC, 'Tomb Citadel', 'Headquarters', 'Your headquarters. It makes most units, and units that enter it can deploy again. Upgrade it three times (II, III, IV) to unlock more. HP and Armour rise with each level: 8 000 / 7, 10 500 / 8, 13 000 / 9, 16 000 / 10. Build limit 1.', 'N2 0:02',
    None, 8000, 7, 'N2 0:49',
    up={'name': 'Tomb Citadel II, III and IV', 'cost': 'II: 15, 20 s · III: 55, 20 s · IV: 80, 20 s', 'unlocks': 'more units, buildings and research, and more HP each time; level IV makes 2 units at once', 'src': 'N2 1:13'},
    upg=(16000, 10, 'N2 3:16'))
bld('canoptek-foundry', 'Canoptek Foundry', 'Production', 'Makes Canoptek units, with research for them. Spreads the Power Matrix. Must be built on the Power Matrix.', 'N2 0:06', cost(20, None, 'N2 2:18'), 2500, 5, 'N2 1:17')
bld('destroyer-crypt', 'Destroyer Crypt', 'Production', 'Makes Destroyer units, with research for them. Spreads the Power Matrix. Must be built on the Power Matrix. Needs Tomb Citadel II.', 'N2 2:24', cost(15, None, 'N2 2:24'), 3500, 6, 'N2 3:06')
bld('resurrection-gallery', 'Resurrection Gallery', 'Utility', 'Brings back a unit type you choose when you lose one, one unit at a time. Must be built on the Power Matrix.', 'N2 0:10', cost(25, None, 'N2 0:10'), 2500, 5, 'N2 1:27')
bld('convergence-of-dominion', 'Convergence of Dominion', 'Utility', 'A cheap building that spreads the Power Matrix. Must be built on the Power Matrix. Low HP.', 'N2 2:17', cost(7, None, 'N2 2:17'))
bld('tomb-pylon', 'Tomb Pylon', 'Utility', 'Made by a Canoptek Spyder. A point where Reserve units can deploy, and it spreads the Power Matrix.', 'N1 3:14', None, 2500, 7, 'N1 3:14')
bld('sentry-pylon', 'Sentry Pylon', 'Defence', 'A gun tower, good against every target. Can be built anywhere you can see, and can teleport. Needs Tomb Citadel II.', 'N2 0:12', cost(50, None, 'N2 0:12'))
bld('gauss-pylon', 'Gauss Pylon', 'Defence', 'A heavy gun tower, very good against every target. Spreads the Power Matrix. Must be built on the Power Matrix. Needs Tomb Citadel III.', 'N2 2:28', cost(120, None, 'N2 2:28'))

R = []
def res(id, name, building, t, tsrc, effect, needs=''):
    R.append({'id': id, 'name': name, 'building': building, 'time_s': S(t, tsrc), 'text': {'effect': effect, 'needs': needs, 'src': tsrc}})
res('engrammatic-imprinting', 'Engrammatic Imprinting', TC, 120, 'N2 0:51', '+25% damage for Necron Warriors.')
res('relentless-expansion', 'Relentless Expansion', TC, 150, 'N2 2:01', '+50% range that the Power Matrix can spread from buildings.', 'Tomb Citadel II')
res('superior-necrodermis', 'Superior Necrodermis', TC, 150, 'N2 2:01', '-25% area damage taken by all units.', 'Tomb Citadel II')
res('nanoassembly-protocols', 'Nanoassembly Protocols', 'canoptek-foundry', 150, 'N2 1:23', '+2 Armour for units from Canoptek Foundries.', 'Tomb Citadel II')
res('unyielding-armaments', 'Unyielding Armaments', 'canoptek-foundry', 150, 'N2 1:24', 'Faster HP regain out of combat for Canoptek Spyder, Triarch Stalker, Canoptek Doomstalker and Monolith.', 'Tomb Citadel II')
res('accelerated-wakening', 'Accelerated Wakening', 'canoptek-foundry', 150, 'N2 1:25', '-25% production time for units from Canoptek Foundries.', 'Tomb Citadel II')
res('rapid-reanimation', 'Rapid Reanimation', 'resurrection-gallery', 180, 'N2 1:29', '+60% resurrection speed bonus at Resurrection Galleries when you lose a unit of the type being resurrected.', 'Tomb Citadel II')
res('undying-legions', 'Undying Legions', 'resurrection-gallery', 180, 'N2 1:30', 'All resurrected and new units start at Veterancy 1, except the Monolith and the C\'tan Shard.', 'Tomb Citadel II')
res('relentless-onslaught', 'Relentless Onslaught', 'destroyer-crypt', 180, 'N2 3:07', 'Faster HP regain in melee for Skorpekh Destroyers and Lokhust Heavy Destroyers.', 'Tomb Citadel II')
res('oblivions-call', "Oblivion's Call", 'destroyer-crypt', 180, 'N2 3:09', '-25% production time for units from Destroyer Crypts.', 'Tomb Citadel II')

INF = ['chronomancer', 'necron-warriors', 'immortals', 'deathmarks', 'lychguards', 'canoptek-scarabs', 'canoptek-spyder', 'canoptek-wraiths', 'skorpekh-destroyers', 'lokhust-heavy-destroyer']
ALL = [u['id'] for u in U]
faction = {
    'id': 'necrons', 'name': 'Necrons', 'adj': 'Necron', 'start': None,
    'about': 'An army of undying machines. Necrons pay for everything with one resource, Dominion, build on a spreading Power Matrix, bring lost units back at Resurrection Galleries, and unlock units by upgrading the Tomb Citadel.',
    'currency': 'Dominion',
    'commanders': [{'id': 'chronomancer', 'name': 'Chronomancer', 'recorded': True}],
    'stratagems': [
        {'key': 'F1', 'name': 'Remastered Efficiency', 'about': 'For a time, buildings are made faster and Resurrection Galleries bring units back faster. Costs 6 Command Points.', 'time': 200, 'src': 'N1 0:05'},
        {'key': 'F2', 'name': 'Translocation Science', 'about': 'Teleports any of your units in range to a target spot. Costs 5 Command Points.', 'time': 240, 'src': 'N1 0:06'},
        {'key': 'F3', 'name': 'Gravity Pulse', 'about': 'A gravity pulse at a target area. Heavy area damage over time to everything in range. Costs 9 Command Points.', 'time': 200, 'src': 'N1 0:08'},
    ],
    'stratagem_note': 'With the Chronomancer. Time is the hourglass value in the tooltip. Command Points come from combat, from taking and holding Resource Points, and from making units and buildings (N2 4:23).',
    'not_recorded_units': ['other Commanders', 'cost of Deathmarks and Triarch Stalker'],
    'not_recorded_buildings': ['HP and Armour of Convergence of Dominion, Sentry Pylon and Gauss Pylon', 'the fourth research at the Tomb Citadel'],
    'stats_note': 'Most Necron unit stats were read late in a match, after research. For Necron Warriors and Canoptek Scarabs we also saw the base value. Costs are in Dominion (D), the one Necron resource. Production times are as shown in game.',
    'star_note': 'needs a Tomb Citadel level first',
    'infantry': INF,
    'needs': {},
    'applies': {
        'engrammatic-imprinting': ['necron-warriors'],
        'superior-necrodermis': ALL,
        'nanoassembly-protocols': ['canoptek-scarabs', 'canoptek-spyder', 'canoptek-wraiths', 'canoptek-doomstalker'],
        'unyielding-armaments': ['canoptek-spyder', 'triarch-stalker', 'canoptek-doomstalker', 'monolith'],
        'accelerated-wakening': ['canoptek-scarabs', 'canoptek-spyder', 'canoptek-wraiths', 'canoptek-doomstalker'],
        'undying-legions': [x for x in ALL if x not in ('monolith', 'ctan-shard-of-the-void-dragon')],
        'relentless-onslaught': ['skorpekh-destroyers', 'lokhust-heavy-destroyer'],
        'oblivions-call': ['skorpekh-destroyers', 'lokhust-heavy-destroyer'],
    },
    'hp_research': {},
}
out = {'schema_version': 1, 'faction': faction, 'patch': '1.0.3', 'units': U, 'buildings': B, 'research': R}
json.dump(out, open('data/necrons.json', 'w'), indent=1, ensure_ascii=False)
print(len(U), len(B), len(R))
