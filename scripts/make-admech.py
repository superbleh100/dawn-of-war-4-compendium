# Builds data/adeptus-mechanicus.json from the Ad Mech tooltip readings (Bob's 2 recordings, patch 1.0.3).
# A1 = Ad-Mech-Units.mp4 (late match, research done, Network Strength X), A2 = Ad-Mech-Buildings-Upgrades.mp4 (from the start).
# Ad Mech costs drop as Network Strength rises, so each cost notes the Network Strength (NS) it was read at.
import json

FILES = {'A1': 'Ad-Mech-Units.mp4', 'A2': 'Ad-Mech-Buildings-Upgrades.mp4'}

def S(val, src, conf='FACT'):
    code, t = src.split(' ')
    return {'value': val, 'patch': '1.0.3', 'source': [{'video': FILES[code], 'time': t, 'method': 'in-game tooltip'}], 'confidence': conf}

def stats(hp, models, arm, ap, src, inv=None):
    s = {'hp': S(hp, src), 'models': S(models, src), 'armour': S(arm, src), 'armour_penetration': S(ap, src)}
    if inv: s['invulnerable_save_pct'] = S(inv, src)
    return s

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
FS, ALT, CULT, ARM = 'dominus-forgeshrine', 'war-cohort-altar', 'omnissian-cult', 'war-cohort-armoury'
NS9 = ' Cost read at Network Strength IX, with its discount.'
NS8 = ' Cost read at Network Strength VIII, with its discount.'

unit('skitarii-marshal', 'Skitarii Marshal', 'Commander', FS, 'The Ad Mech Commander. A frontline leader who comes with Skitarii guards (3 members) and makes nearby units stronger.', 'A2 0:32',
     cost(370, 30, 30, 'A2 0:32'), (30, 'A2 0:32'), after=stats(1970, 3, 4, 5, 'A1 0:01', 20),
     wargear=[wg('marshal-default', 'Radium Serpenta / Control Stave', True, dmg((28, 38), (21, 32), (17, 25), (12, 23), 'A1 0:08')),
              wg('taser-goad', 'Taser Goad / Phosphor Blast Pistol', False, dmg((45, 58), (33, 46), (24, 36), (17, 31), 'A1 0:11'), cost(100, None, 15, 'A1 0:11'), 'More damage than the default, good against infantry'),
              wg('arc-rifle', 'Arc Rifle', False, dmg((73, 106), (49, 80), (25, 53), (18, 56), 'A1 0:12'), cost(120, 20, 15, 'A1 0:12'), 'Good at range against most targets, high rate of fire')],
     abilities=[ab('Control Edict', 'For a time, a target unit gets more Armour, a faster rate of fire and more AP.', 'A1 0:14')],
     passives=[mob('Battlefield Processing Cortex', 'More XP gain and less damage taken for the attached unit.', '100 R, 15 s', 'A1 0:16'),
               mob('Directed Binharic Entanglement', 'More AP for the Commander and its attached unit.', '90 R, 15 P, 15 s', 'A1 0:17'),
               mob('Multi-Tasking Cortex', 'More charges of Control Edict.', '130 R, 5 P, 15 s', 'A1 0:18'),
               mob('Hardened Commander', 'Adds 2 more members.', '150 R, 15 s', 'A1 0:19'),
               mob('Cantic Thrallnet', 'Units near the Commander deal more damage and take less.', '80 R, 10 P, 15 s', 'A1 0:20')])
unit('cybernetica-datasmith', 'Cybernetica Datasmith', 'Utility Infantry', FS, 'The builder. It makes buildings, repairs vehicles and buildings, and can join a Kastelan Robot Maniple. Also made at the Omnissian Cult.', 'A2 0:09',
     cost(90, None, 10, 'A2 0:09'), (7, 'A2 0:09'), base=stats(500, 1, 3, 6, 'A2 0:39', 15), after=stats(500, 1, 3, 6, 'A1 2:24', 15),
     wargear=[wg('datasmith-default', 'Default weapons', True, dmg((40, 40), (34, 40), (22, 34), (16, 28), 'A1 2:25')),
              wg('doctrina-wafer-exchange', 'Doctrina Wafer Exchange', False, dmg((40, 60), (54, 60), (42, 54), (26, 38), 'A1 2:30'), cost(60, None, 20, 'A1 2:30'), 'Switches the combat protocol of a Kastelan Robot Maniple it is attached to')],
     abilities=[ab('Repair', 'Repairs a vehicle or building over time. Not while retreating or in melee.', 'A1 2:25')])
unit('skitarii-rangers', 'Skitarii Rangers', 'All-Purpose Infantry', ALT, 'Slow line infantry that shoots at long range. Good against infantry.' + NS9, 'A2 3:14',
     cost(55, None, 10, 'A2 3:24'), (15, 'A2 3:24'), after=stats(1100, 10, 2, 1, 'A1 2:14', 15),
     wargear=[wg('rangers-default', 'Default weapons', True, dmg((60, 80), (30, 50), (10, 30), (10, 40), 'A1 2:15')),
              wg('transuranic-arquebus', 'Transuranic Arquebus', False, dmg((72, 82), (33, 54), (21, 42), (13, 44), 'A1 2:17'), cost(20, 1, 5, 'A1 2:17'), 'One member gets a long-range gun, good against vehicles. Needs Network Strength 4')],
     passives=[mob('Force Augmentation I', 'Adds 5 more members. Needs the research Battle Maniple Mobilisation.', '70 R, 10 s', 'A1 2:20')])
unit('skitarii-vanguards', 'Skitarii Vanguards', 'Light Infantry', ALT, 'Fast infantry for short range. Their attacks lower the target\'s Armour.' + NS9, 'A2 3:25',
     cost(55, None, 10, 'A2 3:25'), (15, 'A2 3:25'), after=stats(1100, 10, 2, 1, 'A1 2:05', 15),
     wargear=[wg('vanguards-default', 'Default weapons', True, dmg((60, 70), (30, 50), (10, 30), (10, 40), 'A1 2:06')),
              wg('plasma-caliver', 'Plasma Caliver', False, dmg((69, 75), (33, 55), (15, 35), (13, 43), 'A1 2:08'), cost(20, 2, 5, 'A1 2:08'), 'One member gets a gun with more damage, good against all targets. Needs Network Strength 4')],
     passives=[mob('Force Augmentation I', 'Adds 5 more members. Needs the research Battle Maniple Mobilisation.', '70 R, 10 s', 'A1 2:11')])
unit('sicarian-ruststalkers', 'Sicarian Ruststalkers', 'Melee Infantry', ALT, 'Very fast melee hunters. They stay hidden until they attack, capture or come near an enemy.', 'A1 1:59',
     after=stats(1000, 5, 4, 6, 'A1 1:59', 5),
     wargear=[wg('ruststalkers-default', 'Default weapons', True, dmg((230, 230), (230, 230), (165, 230), (85, 115), 'A1 1:59'))],
     abilities=[ab('Stealth', 'Hidden from enemies until it attacks, captures or moves inside an enemy\'s detection range. Takes less ranged damage when seen.', 'A1 2:01')],
     passives=[mob('Force Augmentation I', 'Adds 2 more members. Needs the research Sicarian Cohort Expansion.', '50 R, 5 P, 15 s', 'A1 2:02')], built_inferred=True)
unit('ironstrider-ballistarius', 'Ironstrider Ballistarius', 'Anti-Infantry Walker', ALT, 'A fast walker that shoots at long range. Good against infantry.', 'A1 1:32',
     after=stats(2000, 1, 7, 7, 'A1 1:33', 15),
     wargear=[wg('twin-cognis-autocannon', 'Twin Cognis Autocannon', True, dmg((113, 113), (113, 113), (73, 85), (51, 60), 'A1 1:33'), note='Good against infantry, high rate of fire, weak against vehicles'),
              wg('twin-cognis-lascannon', 'Twin Cognis Lascannon', False, dmg((48, 95), (95, 95), (142, 142), (67, 67), 'A1 1:40'), cost(80, 15, 15, 'A1 1:40'), 'Good against armour, low rate of fire, weak against infantry')], built_inferred=True)
unit('corpuscarii-electro-priests', 'Corpuscarii Electro-priests', 'All-Purpose Infantry', CULT, 'Short-range infantry with area damage. Their attacks lower the target\'s Armour. Needs Network Strength 4.', 'A2 3:49',
     cost(138, 11, 25, 'A2 3:49'), (21, 'A2 3:49'), after=stats(1500, 5, 5, 7, 'A1 1:25', 15),
     wargear=[wg('electro-priests-default', 'Default weapons', True, dmg((90, 95), (80, 85), (65, 80), (45, 65), 'A1 1:26'))],
     passives=[mob('Force Augmentation I', 'Adds 2 more members. Needs the research Electromartyrs.', '70 R, 5 P, 15 s', 'A1 1:29'),
               mob('Force Augmentation II', 'Adds 3 more members. Needs the research Sanctified Electromartyrs.', '90 R, 10 P, 15 s', 'A1 1:30')])
unit('kastelan-robot-maniple', 'Kastelan Robot Maniple', 'Elite Constructs', CULT, 'Two big battle robots. Very tough and very good against infantry, but they cannot fight in melee. A Datasmith can join them.', 'A1 1:12',
     after=stats(2200, 2, 7, 7, 'A1 1:12', 15),
     wargear=[wg('incendine-combustor', 'Incendine Combustor', True, dmg((394, 720), (234, 394), (76, 96), (66, 94), 'A1 1:13'), note='Very good against infantry, area damage'),
              wg('heavy-phosphor-blaster', 'Heavy Phosphor Blaster', False, dmg((348, 695), (250, 425), (102, 141), (80, 113), 'A1 1:17'), cost(60, 5, 15, 'A1 1:17'), 'One member gets a longer-range gun, very good against vehicles'),
              wg('protector-protocol', 'Protector Protocol', False, dmg((444, 775), (299, 469), (116, 151), (76, 114), 'A1 1:20'), note='The robots cannot move but deal much more ranged damage. Aegis Protocol is the normal, mobile mode')],
     passives=[mob('Force Augmentation I', 'Adds 1 more member. Needs the research Maniple Expansion.', '90 R, 5 P, 10 s', 'A1 1:22'),
               mob('Force Augmentation II', 'Adds 1 more member. Needs the research Greater Maniple Expansion.', '90 R, 5 P, 10 s', 'A1 1:23')], built_inferred=True)
unit('kataphron-breachers', 'Kataphron Breachers', 'Anti-Armour Infantry', CULT, 'Tough tracked cyborgs. Very strong at short range and good against every target.', 'A1 1:42',
     after=stats(1800, 3, 4, 3, 'A1 1:42', 10),
     wargear=[wg('breachers-default', 'Default weapons', True, dmg((102, 111), (54, 87), (24, 60), (18, 63), 'A1 1:42')),
              wg('torsion-cannon', 'Torsion Cannon / Hydraulic Claw', False, dmg((113, 141), (83, 125), (43, 87), (32, 89), 'A1 1:46'), cost(25, None, 5, 'A1 1:46'), 'One member gets more damage and more range')],
     passives=[mob('Force Augmentation I', 'Adds 1 more member. Needs the research Battle Servitor Production.', '70 R, 10 s', 'A1 1:48')], built_inferred=True)
unit('kataphron-destroyers', 'Kataphron Destroyers', 'All-Purpose Infantry', CULT, 'Tough tracked cyborgs with heavy guns. Good at range against every target.', 'A1 1:51',
     after=stats(1800, 3, 3, 4, 'A1 1:51', 10),
     wargear=[wg('destroyers-default', 'Default weapons', True, dmg((63, 72), (33, 54), (12, 33), (9, 21), 'A1 1:51')),
              wg('cognis-flamers', 'Cognis Flamers', False, dmg((132, 246), (51, 111), (12, 36), (6, 27), 'A1 1:55'), cost(20, None, 5, 'A1 1:55'), 'The unit gets flamers: very good against light armour, ignores cover and hits units in buildings'),
              wg('plasma-culverins', 'Plasma Culverins', False, dmg((132, 135), (123, 129), (84, 123), (60, 90), 'A1 1:56'), cost(20, None, 5, 'A1 1:56'), 'The unit gets guns good against heavy armour and vehicles')],
     passives=[mob('Force Augmentation I', 'Adds 1 more member. Needs the research Battle Servitor Production.', '70 R, 10 s', 'A1 1:56')], built_inferred=True)
unit('onager-dunecrawler', 'Onager Dunecrawler', 'Anti-Infantry Walker', ARM, 'A walker that shoots at range and is good against infantry. It cannot fight in melee.' + NS8, 'A2 3:09',
     cost(440, 48, 40, 'A2 3:09'), (38, 'A2 3:09'), after=stats(3200, 1, 8, 8, 'A1 0:49', 20),
     wargear=[wg('eradication-beamer', 'Eradication Beamer', True, dmg((45, 156), (25, 184), (112, 122), (44, 44), 'A1 0:50'), note='Good against infantry, high rate of fire, weak against vehicles'),
              wg('daedalus-missile-launcher', 'Daedalus Missile Launcher', False, dmg((95, 148), (59, 85), (45, 78), (45, 54), 'A1 0:53'), cost(40, 5, 20, 'A1 0:53'), 'Good against all targets, area damage, long range'),
              wg('neutron-laser', 'Neutron Laser', False, dmg((23, 65), (65, 129), (247, 247), (173, 173), 'A1 0:54'), cost(40, 15, 20, 'A1 0:54'), 'Good against vehicles, low rate of fire, weak against infantry')])
unit('skorpius-disintegrator', 'Skorpius Disintegrator', 'Vehicle', ARM, 'A tough tank that fights at range and can fire a missile salvo. Needs Network Strength 7.' + NS8, 'A2 3:10',
     cost(496, 88, 40, 'A2 3:10'), (53, 'A2 3:10'), after=stats(4200, 1, 9, 8, 'A1 0:34'),
     wargear=[wg('ferrumite-cannon', 'Ferrumite Cannon', True, dmg((76, 157), (98, 166), (120, 120), (82, 82), 'A1 0:34'), note='Good against vehicles, high rate of fire, long range'),
              wg('belleros-energy-cannon', 'Belleros Energy Cannon', False, dmg((93, 193), (109, 161), (101, 101), (69, 69), 'A1 0:42'), cost(30, 20, 25, 'A1 0:42'), 'Good against infantry, area damage, low rate of fire')],
     abilities=[ab('Disruptor Missile Salvo', 'Fires missiles at a target enemy. Area damage.', 'A1 0:44')])
unit('knight-castellan', 'Knight Castellan', 'Super-Heavy Walker', 'drop-keep', 'A giant war walker. Very tough and very good against every target at range. It comes from a Drop Keep or the Cog-Bound Alliance stratagem.', 'A1 0:22',
     after=stats(7000, 1, 10, 10, 'A1 0:22', 15),
     wargear=[wg('castellan-default', 'Default weapons', True, dmg((223, 467), (296, 356), (255, 255), (179, 179), 'A1 0:26'))],
     abilities=[ab('Supercharge Plasma Decimator', 'A supercharged shot at a target enemy. Area damage.', 'A1 0:23'),
                ab('Shieldbreaker Missiles', 'Fires missiles at a target enemy for heavy damage.', 'A1 0:25')])

B = []
def bld(id, name, group, about, src, c=None, hp=None, arm=None, hpsrc=''):
    b = {'id': id, 'name': name, 'role': group, 'cost': c or {}, 'text': {'group': group, 'about': about, 'src': src}}
    if hp: b['stats_base'] = {'hp': S(hp, hpsrc), 'armour': S(arm, hpsrc)}
    B.append(b)
bld(FS, 'Dominus Forgeshrine', 'Headquarters', 'Your headquarters. Makes the Commander and Datasmiths, and starts a Noosphere Network around it.', 'A2 0:01', cost(400, None, None, 'A2 0:44'), 8000, 8, 'A2 0:01')
bld(ALT, 'War Cohort Altar', 'Production', 'Makes Skitarii units, with research for them. Makes the Noosphere Network stronger.', 'A2 0:46', cost(85, None, None, 'A2 0:46'), 2500, 3, 'A2 2:45')
bld(CULT, 'Omnissian Cult', 'Production', 'Makes Cult Mechanicus units (Datasmiths, Electro-priests, Kastelans, Kataphrons), with research for them. Makes the Noosphere Network stronger.', 'A2 1:05', cost(120, 10, None, 'A2 1:05'), 2500, 6, 'A2 2:25')
bld(ARM, 'War Cohort Armoury', 'Production', 'Makes vehicles, with research for them. Makes the Noosphere Network stronger. Needs Network Strength 5.', 'A2 0:51', cost(275, 25, None, 'A2 0:51'), 5000, 8, 'A2 3:04')
bld('cogitator-relay', 'Cogitator Relay', 'Utility', 'A cheap building that makes the Noosphere Network reach further and makes it stronger. Low HP.', 'A2 0:50', cost(50, None, None, 'A2 0:50'))
bld('cognis-weapon-platform', 'Cognis Weapon Platform', 'Defence', 'A gun platform with a high rate of fire, good against light armour. Its weapon can be swapped. Makes the Noosphere Network stronger.', 'A2 0:52', cost(200, 20, None, 'A2 0:52'), 1800, 5, 'A2 4:00')
bld('emanatus-field-generator', 'Emanatus Field Generator', 'Defence', 'Cover: units inside take less ranged damage, and it soaks up melee damage. Makes the Noosphere Network stronger.', 'A2 1:28', cost(45, 10, None, 'A2 1:28'))
bld('void-shield-generator', 'Void Shield Generator', 'Defence', 'A shield that stops all ranged attacks until its Shield Strength runs out. Makes the Noosphere Network stronger. Needs Network Strength 9.', 'A2 4:21', cost(425, 75, None, 'A2 4:21'))
bld('drop-keep', 'Drop Keep', 'Defence', 'Drops from orbit anywhere you can see, deals area damage as it lands, then sends out a Knight Castellan. Needs Network Strength 9.', 'A2 4:23', cost(1000, 380, None, 'A2 4:23'), 5000, 10, 'A1 0:00')

R = []
def res(id, name, building, t, tsrc, effect, needs=''):
    R.append({'id': id, 'name': name, 'building': building, 'time_s': S(t, tsrc), 'text': {'effect': effect, 'needs': needs, 'src': tsrc}})
res('battle-codifier-i', 'Battle Codifier I', FS, 120, 'A2 0:25', 'Datasmiths can be made quickly and for free while you have 2 or fewer.')
res('battle-codifier-ii', 'Battle Codifier II', FS, 120, 'A2 2:51', 'Datasmiths can be made quickly and for free while you have 4 or fewer. Costs 68 R and 20 P (read at a discount).', 'Network Strength 2')
res('optimised-fabrication', 'Optimised Fabrication', FS, 120, 'A2 0:05', 'Cheaper Cogitator Relays (-50%) and cheaper Cognis Weapon Platforms, Emanatus Field Generators and Void Shield Generators (-25%).', 'Network Strength 2')
res('autosermon-of-deployment', 'Autosermon of Deployment', FS, 180, 'A2 0:07', '-20% Requisition upkeep for all units.', 'Network Strength 4')
res('repair-protocols', 'Repair Protocols', FS, 180, 'A2 0:08', 'Faster HP regain for all buildings, except the Sensorium, Thermic Plasma Regulator, Emanatus Field Generator and Void Shield Generator.', 'Network Strength 6')
res('scriptural-prognosis', 'Scriptural Prognosis', FS, 90, 'A2 2:53', '+75% Auger Vision range.')
res('inloaded-lethality', 'Inloaded Lethality', ALT, 90, 'A2 3:15', '+10% damage for units from War Cohort Altars and War Cohort Armouries.', 'Network Strength 2')
res('battle-maniple-mobilisation', 'Battle Maniple Mobilisation', ALT, 120, 'A2 3:16', 'Unlocks Force Augmentation I for Skitarii Rangers and Skitarii Vanguards.', 'Network Strength 2')
res('sicarian-cohort-expansion', 'Sicarian Cohort Expansion', ALT, 120, 'A2 3:18', 'Unlocks Force Augmentation I for Sicarian Ruststalkers.', 'Network Strength 4')
res('bulwark-imperative', 'Bulwark Imperative', ALT, 180, 'A2 3:19', '+25% damage for all units in cover or in buildings.', 'Network Strength 4')
res('hardened-machine-spirit', 'Hardened Machine Spirit', ALT, 180, 'A2 3:21', '+30% maximum HP for Ironstrider Ballistarii.', 'Network Strength 6')
res('autosavant-spirits', 'Autosavant Spirits', ARM, 150, 'A2 3:04', 'Faster HP regain out of combat for all vehicles.', 'Network Strength 6')
res('auto-divinatory-targeting', 'Auto-Divinatory Targeting', ARM, 150, 'A2 3:07', '+15% damage for Onager Dunecrawlers and Skorpius Disintegrators.', 'Network Strength 6')
res('canticles-of-battle', 'Canticles of Battle', CULT, 90, 'A2 3:38', '+10% damage for units from Omnissian Cults.', 'Network Strength 2')
res('enhanced-bionics', 'Enhanced Bionics', CULT, 180, 'A2 3:42', 'New Datasmiths start at Veterancy 3; other Omnissian Cult units start at Veterancy 1.', 'Network Strength 4')
res('maniple-expansion', 'Maniple Expansion', CULT, 120, 'A2 3:43', 'Unlocks Force Augmentation I for Kastelan Robot Maniples.', 'Network Strength 6')

INF = ['skitarii-marshal', 'cybernetica-datasmith', 'skitarii-rangers', 'skitarii-vanguards', 'sicarian-ruststalkers', 'corpuscarii-electro-priests', 'kataphron-breachers', 'kataphron-destroyers', 'kastelan-robot-maniple']
ALL = [u['id'] for u in U]
faction = {
    'id': 'adeptus-mechanicus', 'name': 'Adeptus Mechanicus', 'adj': 'Ad Mech', 'start': None,
    'about': 'Tech-priests and their cyborg soldiers. Every building makes the Noosphere Network stronger. Higher Network Strength unlocks units and research, makes units cheaper, and adds damage (+15% at Network Strength X).',
    'commanders': [{'id': 'skitarii-marshal', 'name': 'Skitarii Marshal', 'recorded': True}],
    'stratagems': [
        {'key': 'F1', 'name': 'Rapid Fortification Assembly', 'about': 'Drops a Cognis Weapon Platform and a Kataphron Breachers unit at a target spot. Costs 6 Command Points.', 'time': 240, 'src': 'A1 0:59'},
        {'key': 'F2', 'name': 'Shroudpsalm', 'about': 'For a time, units near a target spot take less damage. Costs 3 Command Points. Its full time was not shown.', 'time': '—', 'src': 'A1 1:01'},
        {'key': 'F3', 'name': 'Rad-Bombardment', 'about': 'Bombards and irradiates a target area: area damage over time. Costs 9 Command Points.', 'time': 360, 'src': 'A1 1:02'},
        {'key': 'F4', 'name': 'Cog-Bound Alliance', 'about': 'Drops a Knight Castellan at a target spot, with area damage as it lands. Needs Network Strength 9. Costs 22 Command Points.', 'time': 300, 'src': 'A1 1:03'},
    ],
    'stratagem_note': 'With the Skitarii Marshal. Time is the hourglass value in the tooltip.',
    'not_recorded_units': ['other Commanders', 'build cost of Ruststalkers, Ironstrider, Kastelans and Kataphrons', 'base stats of most units'],
    'not_recorded_buildings': ['HP and Armour of the Cogitator Relay, Emanatus Field Generator and Void Shield Generator', 'research Electromartyrs, Sanctified Electromartyrs, Greater Maniple Expansion and Battle Servitor Production'],
    'stats_note': 'Most Ad Mech unit stats were read late in a match, at Network Strength X, after research. Many costs were read at a high Network Strength, so they include a discount; each unit page says which.',
    'star_note': 'needs a Network Strength level first',
    'infantry': INF,
    'needs': {},
    'applies': {
        'battle-codifier-i': ['cybernetica-datasmith'], 'battle-codifier-ii': ['cybernetica-datasmith'],
        'autosermon-of-deployment': '*',
        'inloaded-lethality': ['skitarii-rangers', 'skitarii-vanguards', 'sicarian-ruststalkers', 'ironstrider-ballistarius', 'onager-dunecrawler', 'skorpius-disintegrator'],
        'battle-maniple-mobilisation': ['skitarii-rangers', 'skitarii-vanguards'],
        'sicarian-cohort-expansion': ['sicarian-ruststalkers'],
        'bulwark-imperative': '*',
        'hardened-machine-spirit': ['ironstrider-ballistarius'],
        'autosavant-spirits': ['ironstrider-ballistarius', 'onager-dunecrawler', 'skorpius-disintegrator', 'knight-castellan'],
        'auto-divinatory-targeting': ['onager-dunecrawler', 'skorpius-disintegrator'],
        'canticles-of-battle': ['cybernetica-datasmith', 'corpuscarii-electro-priests', 'kastelan-robot-maniple', 'kataphron-breachers', 'kataphron-destroyers'],
        'enhanced-bionics': ['cybernetica-datasmith', 'corpuscarii-electro-priests', 'kastelan-robot-maniple', 'kataphron-breachers', 'kataphron-destroyers'],
        'maniple-expansion': ['kastelan-robot-maniple'],
    },
    'hp_research': {'hardened-machine-spirit': [0, 30]},
}
out = {'schema_version': 1, 'faction': faction, 'patch': '1.0.3', 'units': U, 'buildings': B, 'research': R}
json.dump(out, open('data/adeptus-mechanicus.json', 'w'), indent=1, ensure_ascii=False)
print(len(U), len(B), len(R))
