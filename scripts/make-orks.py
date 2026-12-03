# Builds data/orks.json from the Ork tooltip readings (Bob's 2 recordings, patch 1.0.3).
# O1 = Ork-Units-Upgraded.mp4 (units after all research), O2 = Orks-All-Buildings-Upgrades.mp4.
import json

FILES = {'O1': 'Ork-Units-Upgraded.mp4', 'O2': 'Orks-All-Buildings-Upgrades.mp4'}

def S(val, src, conf='FACT'):
    code, t = src.split(' ')
    return {'value': val, 'patch': '1.0.3', 'source': [{'video': FILES[code], 'time': t, 'method': 'in-game tooltip'}], 'confidence': conf}

def stats(hp, models, arm, ap, src):
    return {'hp': S(hp, src), 'models': S(models, src), 'armour': S(arm, src), 'armour_penetration': S(ap, src)}

def cost(r=None, p=None, t=None, src=''):
    c = {}
    if r is not None: c['requisition'] = S(r, src)
    if p is not None: c['power'] = S(p, src)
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

unit('warboss', 'Warboss', 'Commander', 'mega-bossbunka', 'The Ork Commander. A tough brawler that fights well at any range and can teleport back to base.', 'O1 0:00',
     cost(400, 30, 30, 'O2 3:45'), (30, 'O2 3:45'), after=stats(3500, 1, 6, 6, 'O1 2:16'),
     wargear=[wg('warboss-default', 'Default weapons', True, dmg((193, 193), (165, 179), (121, 158), (85, 136), 'O1 2:18')),
              wg('eat-dakka', 'Eat Dakka!', False, dmg((242, 242), (182, 193), (134, 189), (96, 142), 'O1 2:31'), cost(200, 40, 15, 'O1 2:31'), 'Fires a hail of bullets at a target area')],
     abilities=[ab("I'm Outta 'Ere", 'Sets off explosives around the Warboss, then teleports it to a random building you own.', 'O1 2:26')],
     passives=[mob("Kunnin' but Brutal", 'The Warboss and the unit it joins deal more damage to enemies that retreat.', '200 R, 10 P, 15 s', 'O1 2:39')], built_inferred=True)
unit('gretchin', 'Gretchin', 'Utility Infantry', 'mega-bossbunka', 'Small, cheap helpers. They repair, but are weak in a fight.', 'O2 1:06',
     base=stats(600, 10, 1, 1, 'O2 1:06'), built_inferred=True)
unit('mekboy', 'Mekboy', 'Utility Infantry', 'mega-bossbunka', 'A mechanic who repairs vehicles and buildings quickly and fights at short range.', 'O1 1:03',
     cost(100, 10, 15, 'O2 3:14'), (14, 'O2 3:14'), after=stats(1000, 1, 5, 5, 'O1 1:03'),
     wargear=[wg('mekboy-default', 'Default weapons', True, dmg((70, 89), (68, 84), (42, 68), (30, 56), 'O1 1:16'))],
     abilities=[ab('Mekaniak Repair', 'Repairs a vehicle or building over time. Not while retreating or in melee.', 'O1 1:06')], built_inferred=True)
unit('shoota-boyz', 'Shoota Boyz', 'Light Infantry', 'boyz-fort', 'Cheap ranged infantry in large mobs. Good against infantry. Free when Waaagh! is at its maximum.', 'O2 0:23',
     cost(160, None, 15, 'O2 0:23'), (28, 'O2 0:23'), base=stats(1200, 10, 1, 1, 'O2 0:11'), after=stats(1320, 10, 2, 1, 'O1 0:08'),
     wargear=[wg('shoota-default', 'Default weapons', True, dmg((60, 70), (30, 50), (10, 30), (10, 30), 'O1 0:10')),
              wg('big-shoota', 'Big Shoota', False, dmg((66, 76), (35, 57), (14, 35), (13, 35), 'O1 0:17'), cost(30, None, 10, 'O1 0:17'), 'One member gets a heavier gun with a high rate of fire'),
              wg('shoota-boss-nob', 'Boss Nob', False, dmg((103, 133), (70, 102), (33, 65), (22, 60), 'O1 0:19'), cost(10, 5, 10, 'O1 0:19'), 'Adds a leader with more damage and a stikkbomb throw. Needs Veterancy 1')],
     passives=[mob("Mobbin' Up II", 'Adds 4 more members. Needs Veterancy 6.', '50 R, 10 s', 'O1 0:23')])
unit('slugga-boyz', 'Slugga Boyz', 'Melee Infantry', 'boyz-fort', 'Cheap melee infantry in large mobs. Good against infantry. Free when Waaagh! is at its maximum.', 'O2 0:22',
     cost(160, None, 15, 'O2 0:22'), (28, 'O2 0:22'), after=stats(1540, 10, 4, 1, 'O1 0:50'),
     wargear=[wg('slugga-default', 'Default weapons', True, dmg((70, 100), (40, 60), (10, 40), (10, 40), 'O1 0:51')),
              wg('burna', 'Burna', False, dmg((124, 209), (57, 106), (12, 42), (12, 49), 'O1 0:54'), cost(30, None, 10, 'O1 0:54'), 'One member gets a flamer. Ignores cover and hits units in buildings'),
              wg('throw-stikkbomb', 'Throw Stikkbomb', False, dmg((113, 163), (80, 112), (33, 75), (22, 75), 'O1 0:56'), cost(10, 5, 10, 'O1 0:56'), 'Area attack that ignores cover. Needs Veterancy 1')],
     passives=[mob('Boss Nob', 'Adds a leader with more damage and the stikkbomb throw. Needs Veterancy 1.', '10 R, 5 P, 10 s', 'O1 0:55')])
unit('stormboyz', 'Stormboyz', 'Jump Infantry', 'boyz-fort', 'Melee infantry with rocket packs. They can jump over walls and cliffs.', 'O2 0:23',
     cost(210, 5, 15, 'O2 0:23'), (30, 'O2 0:23'), base=stats(2500, 10, 2, 3, 'O2 1:22'), after=stats(2500, 10, 5, 3, 'O1 2:05'),
     wargear=[wg('stormboyz-default', 'Default weapons', True, dmg((110, 110), (60, 90), (40, 60), (30, 60), 'O1 2:06'))],
     abilities=[ab('Rokkit Jump', 'Jumps to a target spot over obstacles and deals damage where it lands.', 'O1 2:07')],
     passives=[mob("Mobbin' Up I", 'Adds 5 more members. Needs Veterancy 3.', '50 R, 10 s', 'O1 2:11')])
unit('flash-gitz', 'Flash Gitz', 'Anti-Armour Infantry', 'boyz-fort', 'Ranged infantry that is very good against vehicles, but weak in melee.', 'O2 0:28',
     cost(250, 25, 20, 'O2 0:28'), (36, 'O2 0:28'), after=stats(2500, 5, 5, 7, 'O1 0:26'),
     wargear=[wg('gitz-default', 'Default weapons', True, dmg((100, 100), (90, 95), (115, 140), (85, 100), 'O1 0:28'))],
     passives=[mob("Mobbin' Up II", 'Adds 3 more members. Needs Veterancy 6.', '250 R, 10 s', 'O1 0:33')])
unit('meganobz', 'Meganobz', 'Elite Infantry', 'boyz-fort', 'Very tough elite infantry in heavy armour. Good at any range against every target.', 'O1 1:18',
     after=stats(4800, 3, 6, 7, 'O1 1:18'),
     wargear=[wg('meganobz-default', 'Default weapons', True, dmg((249, 249), (222, 249), (174, 222), (123, 174), 'O1 1:20')),
              wg('kombi-skorcha', 'Kombi-Skorcha', False, dmg((273, 306), (238, 273), (185, 224), (132, 172), 'O1 1:24'), cost(50, None, 15, 'O1 1:24'), 'Good against infantry. Ignores cover and hits units in buildings'),
              wg('kombi-rokkit', 'Kombi-Rokkit Launcha', False, dmg((260, 273), (244, 270), (208, 259), (130, 174), 'O1 1:28'), cost(60, 3, 15, 'O1 1:28'), 'Good against vehicles. Area damage')],
     passives=[mob("Mobbin' Up I", 'Adds 1 more member. Needs Veterancy 3.', '100 R, 10 P, 10 s', 'O1 1:30')], built_inferred=True)
unit('bomb-squig-horde', 'Bomb Squig Horde', 'Explosive Beasts', 'beast-snagga-hut', 'Fast beasts that explode when they touch the enemy. Area damage.', 'O2 0:51',
     cost(50, 25, 15, 'O2 0:51'), (20, 'O2 0:51'), after=stats(600, 5, 2, 0, 'O1 0:03'),
     wargear=[wg('squig-default', 'Explosion', True, dmg((45, 65), (65, 125), (65, 130), (75, 95), 'O1 0:06'))])
unit('beast-snagga-boyz', 'Beast Snagga Boyz', 'All-Purpose Infantry', 'beast-snagga-hut', 'Tough melee infantry. Good against infantry.', 'O2 0:54',
     cost(150, 15, 15, 'O2 0:54'), (28, 'O2 0:54'), base=stats(3000, 10, 3, 2, 'O2 1:29'), after=stats(3000, 10, 4, 6, 'O1 1:43'),
     wargear=[wg('bsb-default', 'Default weapons', True, dmg((110, 130), (60, 90), (20, 60), (20, 50), 'O1 1:44')),
              wg('thump-gun', 'Thump Gun', False, dmg((138, 177), (110, 148), (58, 113), (46, 87), 'O1 1:48'), cost(20, 5, 10, 'O1 1:48'), 'One member gets a gun that is good against heavy armour and vehicles')],
     passives=[mob("Mobbin' Up II", 'Adds 5 more members. Needs Veterancy 6.', '70 R, 10 s', 'O1 1:51')])
unit('squighog-boyz', 'Squighog Boyz', 'Melee Infantry', 'beast-snagga-hut', 'Fast riders on war beasts. Strong in melee, and they throw explosives.', 'O1 0:38',
     after=stats(1500, 3, 2, 6, 'O1 0:38'),
     wargear=[wg('squighog-default', 'Default weapons', True, dmg((120, 141), (60, 99), (18, 60), (15, 72), 'O1 0:40'))],
     abilities=[ab('Stikka Throw', 'Throws explosives at a target. Area damage.', 'O1 0:46')],
     passives=[mob("Mobbin' Up I", 'Adds 1 more member. Needs Veterancy 3.', '90 R, 5 P, 10 s', 'O1 0:43')], built_inferred=True)
unit('wurrboy', 'Wurrboy', 'Psyker Infantry', 'beast-snagga-hut', 'A psychic Ork. Strong ranged psychic attacks, good against every target.', 'O2 0:57',
     cost(200, 30, 25, 'O2 0:57'), (30, 'O2 0:57'), after=stats(1700, 1, 5, 7, 'O1 1:08'),
     wargear=[wg('wurrboy-default', 'Default attack', True, dmg((89, 119), (89, 109), (55, 76), (43, 76), 'O1 1:10'))],
     abilities=[ab("Bitin' Jawz", 'A psychic attack on a target area.', 'O1 1:09')])
unit('deffkoptas', 'Deffkoptas', 'Flying Infantry', 'scrap-eap', 'Flying raiders that pass over most obstacles. Good against vehicles at range.', 'O1 2:57',
     after=stats(2100, 3, 7, 4, 'O1 2:57'),
     wargear=[wg('koptas-default', 'Default weapons', True, dmg((102, 186), (90, 144), (27, 39), (21, 30), 'O1 2:58'))],
     passives=[mob("Mobbin' Up I", 'Adds 1 more member. Needs Veterancy 3.', '80 R, 5 P, 10 s', 'O1 3:02')], built_inferred=True)
unit('deff-dread', 'Deff Dread', 'All-Purpose Walker', 'scrap-eap', 'A walker that fights at every range and is good against infantry.', 'O1 1:54',
     after=stats(4000, 1, 7, 7, 'O1 1:54'),
     wargear=[wg('dread-default', 'Default weapons', True, dmg((219, 219), (179, 179), (126, 164), (131, 154), 'O1 1:55')),
              wg('rokkit-launchas', 'Rokkit Launchas', False, dmg((156, 187), (189, 202), (125, 176), (73, 85), 'O1 2:00'), cost(50, 20, 20, 'O1 2:00'), 'Good against vehicles. Area damage, low accuracy')],
     passives=[mob('Kustom Mega-Blastas', 'Weapon swap: strong at short range against every target, low accuracy. Damage not shown.', '70 R, 20 s', 'O1 1:57')], built_inferred=True)
unit('gunwagon', 'Gunwagon', 'All-Purpose Vehicle', 'scrap-eap', 'A heavy battle vehicle. Good at range against every target. It repairs itself out of combat.', 'O2 5:29',
     cost(500, 50, 25, 'O2 5:29'), (60, 'O2 5:29'), after=stats(8450, 1, 9, 8, 'O1 1:34'),
     wargear=[wg('gunwagon-default', 'Default weapons', True, dmg((69, 146), (89, 115), (72, 82), (51, 58), 'O1 1:36')),
              wg('zzap-gun', 'Zzap Gun', False, dmg((55, 120), (56, 137), (179, 235), (126, 178), 'O1 1:40'), cost(90, 20, 20, 'O1 1:40'), 'Very good against vehicles, low rate of fire')],
     passives=[mob('Automatic Repairs', 'Regains HP over time out of combat. It cannot reinforce.', 'Always on', 'O1 1:37')], built_inferred=True)
unit('gorkanaut', 'Gorkanaut', 'Super-Heavy Walker', 'mekboy-workshop', 'A giant walker with very high HP. Very strong against every target. You place it from the build menu like a building.', 'O2 0:18',
     cost(1000, 120, None, 'O2 0:18'), after=stats(13000, 1, 10, 9, 'O1 2:45'),
     wargear=[wg('gork-default', 'Default weapons', True, dmg((322, 399), (287, 322), (238, 266), (162, 182), 'O1 2:46'))],
     abilities=[ab('Superfuelled Boiler', 'Charges to a target spot, damaging and knocking down enemies it hits.', 'O1 2:49')], built_inferred=True)

B = []
def bld(id, name, group, about, src, c=None, hp=None, arm=None, hpsrc=''):
    b = {'id': id, 'name': name, 'role': group, 'cost': c or {}, 'text': {'group': group, 'about': about, 'src': src}}
    if hp: b['stats_base'] = {'hp': S(hp, hpsrc), 'armour': S(arm, hpsrc)}
    B.append(b)
bld('mega-bossbunka', 'Mega Bossbunka', 'Headquarters', 'Your headquarters. It makes basic infantry and Commanders and has mounted guns.', 'O2 0:02', cost(300, 20, None, 'O2 0:02'))
bld('boyz-fort', 'Boyz Fort', 'Production', 'Makes your infantry mobs, with research for them. Armed with a Big Shoota.', 'O2 0:01', cost(150, None, None, 'O2 0:01'), 2700, 4, 'O2 0:20')
bld('beast-snagga-hut', 'Beast Snagga Hut', 'Production', 'Makes Beast Snagga units, with research for them. Armed with a Big Shoota.', 'O2 1:07', cost(100, 5, None, 'O2 1:07'), 3000, 4, 'O2 0:50')
bld('scrap-eap', "Scrap 'Eap", 'Production', 'Makes your vehicles. Armed with Big Shootas. Needs Waaagh! to build.', 'O2 0:08', cost(200, 35, None, 'O2 0:08'))
bld('mekboy-workshop', 'Mekboy Workshop', 'Utility', 'Gives research. Armed with Big Shootas and a Kustom Mega-blasta. Needs Waaagh! to build.', 'O2 0:10', cost(150, 35, None, 'O2 0:10'))
bld('waaagh-banner', 'Waaagh! Banner', 'Defence', 'A cheap banner that raises your Waaagh! when built. Armed with a Big Shoota, low HP.', 'O2 1:14', cost(70, None, None, 'O2 1:14'))
bld('cuvva', 'Cuvva', 'Defence', 'Cover that cuts ranged damage to units inside it. Weak to melee and to attacks from the side.', 'O2 0:12', cost(50, None, None, 'O2 0:12'))
bld('mek-gun', 'Mek Gun', 'Defence', 'A tough gun emplacement with area damage, good against every target. Needs Waaagh! to build.', 'O2 1:13', cost(400, 35, None, 'O2 1:13'))
bld('bomb-squig-pen', 'Bomb Squig Pen', 'Defence', 'Sends out Bomb Squigs. Good against vehicles, with a long recharge.', 'O2 2:43', cost(250, 40, None, 'O2 2:43'))

R = []
def res(id, name, building, t, tsrc, effect, needs='', inferred=False):
    r = {'id': id, 'name': name, 'building': building, 'time_s': S(t, tsrc), 'text': {'effect': effect, 'needs': needs, 'src': tsrc}}
    if inferred: r['building_inferred'] = True
    R.append(r)
res('more-dakka', 'More Dakka!', 'boyz-fort', 90, 'O2 0:33', '+25% damage for Shoota Boyz and Flash Gitz.')
res('ded-ard', "Ded 'Ard", 'boyz-fort', 90, 'O2 0:27', '+2 Armour for Slugga Boyz and Stormboyz.')
res('skarboyz', 'Skarboyz', 'boyz-fort', 150, 'O2 0:22', 'New Slugga Boyz and Shoota Boyz start at Veterancy 1.', 'Waaagh!')
res('extra-teef', 'Extra Teef', 'boyz-fort', 150, 'O2 0:36', '-25% production cost for Flash Gitz and Meganobz.', 'Waaagh!')
res('get-stuck-in', 'Get Stuck In!', 'boyz-fort', 150, 'O2 0:39', '-35% production time for units from Boyz Forts.', 'Waaagh!')
res('arder-armour', "'Arder Armour", 'beast-snagga-hut', 90, 'O2 1:00', '+1 Armour for all Ork infantry, except Squighog Boyz, Meganobz and Deffkoptas.')
res('orky-outriderz', 'Orky Outriderz', 'beast-snagga-hut', 90, 'O2 0:58', '+150% capture speed for Squighog Boyz.')
res('monster-hunterz', 'Monster Hunterz', 'beast-snagga-hut', 120, 'O2 1:04', '+4 Armour Penetration for Beast Snagga Boyz and Squighog Boyz.', 'Waaagh!')
res('beast-snagga-teef', 'Beast Snagga Teef', 'beast-snagga-hut', 150, 'O2 0:51', '-25% production cost for units from Beast Snagga Huts.', 'Waaagh!')
res('loadsa-scrap', 'Loadsa Scrap!', 'mekboy-workshop', 90, 'O2 3:21', '-20% build cost for all buildings, except the Gorkanaut.', inferred=True)
res('extra-gubbinz', 'Extra Gubbinz', 'mekboy-workshop', 120, 'O2 3:22', '+2 Armour for Deffkoptas, Deff Dread, Gunwagon and Gorkanaut.', inferred=True)
res('ard-case', "'Ard Case", 'mekboy-workshop', 180, 'O2 3:23', '+30% maximum HP for Gunwagons.', inferred=True)
res('dakka-storm', 'Dakka Storm', 'mekboy-workshop', 120, 'O2 3:28', '+10% damage for all buildings.', inferred=True)
res('da-green-tide', 'Da Green Tide', 'mekboy-workshop', 180, 'O2 3:33', '-15% production time for all units.', inferred=True)

INF = ['warboss', 'gretchin', 'mekboy', 'shoota-boyz', 'slugga-boyz', 'stormboyz', 'flash-gitz', 'meganobz', 'beast-snagga-boyz', 'squighog-boyz', 'wurrboy', 'deffkoptas']
faction = {
    'id': 'orks', 'name': 'Orks', 'adj': 'Ork', 'start': None,
    'about': 'A loud, numerous army. Cheap mobs of Boyz, crude vehicles and huge walkers. Waaagh! builds up as you fight and build; many units, buildings and research need it.',
    'commanders': [{'id': 'warboss', 'name': 'Warboss', 'recorded': True}, {'id': 'beastboss', 'name': 'Beastboss', 'recorded': False}],
    'stratagems': [
        {'key': 'F1', 'name': 'Dakka! Dakka! Dakka!', 'about': 'For a time, units in range deal more ranged damage and gain XP faster.', 'time': 240, 'src': 'O1 2:21'},
        {'key': 'F2', 'name': 'Rok Drop', 'about': 'Drops a rock from orbit on a target area. Area damage, and it brings random Ork units.', 'time': 220, 'src': 'O2 5:03'},
        {'key': 'F3', 'name': 'Bomb Squig Stampede', 'about': 'Releases many Bomb Squigs that you do not control at a target area. Needs Waaagh!.', 'time': 300, 'src': 'O2 3:03'},
        {'key': 'F4', 'name': 'Unleash Da Waaagh!', 'about': 'For a time, all units and buildings attack faster and deal more damage. Stronger near Waaagh! Banners.', 'time': 360, 'src': 'O1 2:24'},
    ],
    'stratagem_note': 'With the Warboss. The F-key order of Rok Drop and Bomb Squig Stampede is our inference. Times are the hourglass value in the tooltip.',
    'not_recorded_units': ['Nob', 'Beastboss', 'Beastboss on Squigosaur', 'Buzzsnap', 'build cost of Gretchin, Meganobz, Squighog Boyz, Deffkoptas and Deff Dread'],
    'not_recorded_buildings': ["Listenin' Shack", 'HP and Armour of most buildings', 'research at the Scrap \'Eap'],
    'stats_note': 'Most Ork units were recorded after all research. Where we also saw the base value, the page shows both.',
    'infantry': INF,
    'needs': {},
    'applies': {
        'more-dakka': ['shoota-boyz', 'flash-gitz'], 'ded-ard': ['slugga-boyz', 'stormboyz'], 'skarboyz': ['slugga-boyz', 'shoota-boyz'],
        'extra-teef': ['flash-gitz', 'meganobz'], 'get-stuck-in': ['shoota-boyz', 'slugga-boyz', 'stormboyz', 'flash-gitz', 'meganobz'],
        'arder-armour': [x for x in INF if x not in ('squighog-boyz', 'meganobz', 'deffkoptas')], 'orky-outriderz': ['squighog-boyz'],
        'monster-hunterz': ['beast-snagga-boyz', 'squighog-boyz'], 'beast-snagga-teef': ['bomb-squig-horde', 'beast-snagga-boyz', 'squighog-boyz', 'wurrboy'],
        'extra-gubbinz': ['deffkoptas', 'deff-dread', 'gunwagon', 'gorkanaut'], 'ard-case': ['gunwagon'], 'da-green-tide': '*',
    },
    'hp_research': {'ard-case': [0, 30]},
}
out = {'schema_version': 1, 'faction': faction, 'patch': '1.0.3', 'units': U, 'buildings': B, 'research': R}
json.dump(out, open('data/orks.json', 'w'), indent=1, ensure_ascii=False)
print(len(U), len(B), len(R))
