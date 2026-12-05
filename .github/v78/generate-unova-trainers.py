"""Normalize pinned public trainer exports. Run with the export directory as argv[1].
Optionally pass the independently extracted guide directory as argv[2].
Stdout is the deployable asset; stderr records all source, selected and excluded counts.
"""
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

SOURCES = {
    'Black': ('black', '87cc3503c07b83845c109a757d319186fa5ca6cffc09d0cfa94657a0d9b8e5b0', 615),
    'White': ('white', '0ac69d0f57be5e826a46f9206152b2b0f269fe19b8883d01074c0476436c17f1', 615),
    'Black 2': ('black', 'ef1ac0b89c207a7e7ddb41f38438ad50f7e82f7dfe426ea7dfb43cfc627727d1', 813),
    'White 2': ('white', '07b4433d1659492077f267f79aea74e2474b35a0d41d7c7c2db92cc91ed3ef90', 813),
}
BW = dict(zip('CHILI CILAN CRESS LENORA BURGH ELESA CLAY SKYLA BRYCEN SHAUNTAL MARSHAL GRIMSLEY CAITLIN GHETSIS ALDER SHAUNTAL_2 MARSHAL_2 GRIMSLEY_2 CAITLIN_2'.split(),
              (11,12,13,21,22,23,24,25,131,228,229,230,231,232,407,563,564,565,566), strict=True))
BW2 = {'GHETSIS': 345, 'Colress (Route 4)': 358, 'Colress (Plasma Frigate)': 344,
       'Colress (P2 Laboratory)': 813}
for key,n,c in zip('CHEREN ROXIE BURGH ELESA CLAY SKYLA DRAYDEN MARLON'.split(),
                   (156,157,154,153,158,155,159,160), range(764,772), strict=True):
    BW2.update({key:n, key+'_C':c})
for key, n, c, rematch, rc in zip('SHAUNTAL GRIMSLEY MARSHAL CAITLIN IRIS'.split(),
        (38,40,39,41,341), range(772,777), (143,145,144,146,536), range(777,782), strict=True):
    BW2.update({key:n,key+'_C':c,key+'_2':rematch,key+'_2_C':rc})

EARLY_BW = {1:'Youngster Jimmy (Route 2)', 2:'Lass Mali (Route 2)', 64:'N (Accumula Town)',
            65:'N (Nacrene City)', 89:'N (Nimbasa City)', 218:'N (Chargestone Cave)'}
EARLY_BW2 = {164:'Youngster Terrell (Route 20)', 165:'Lass Isabel (Route 20)'}
MOVE_NAMES = json.loads(Path('db74/index.json').read_text())['moves']
SPECIES = json.loads(Path('db74/index.json').read_text())['species']
ABILITIES = json.loads(Path('db74/gen5-save-names.json').read_text())['abilities']
ITEMS = json.loads(Path('db74/gen5-save-names.json').read_text())['items']

def nature(trainer, member):
    seed = trainer['trainerId'] + member['speciesId'] + member['difficulty'] + member['level']
    for _ in range(trainer['trainerClassId']):
        seed = (seed * 0x5D588B656C078965 + 0x269EC3) & ((1 << 64) - 1)
    return (seed >> 48) % 25

def compact(trainer, member):
    sid = member['speciesId']
    iv = member['difficulty'] * 31 // 255
    assert list(member['ivs'].values()) == [iv] * 6
    assert 1 <= member['level'] <= 100 and 0 <= member['difficulty'] <= 255
    return [SPECIES[str(sid)], member['formId'], member['level'], iv, nature(trainer,member)]

def addition(trainer, member):
    name, form, level, iv, pid_nature = compact(trainer, member)
    assert form == 0
    ability = member['abilityIds']
    assert member['movesSource'] in ('learnset','explicit')
    assert len(member['movesetIds']) <= 4 and all(1 <= m <= 559 for m in member['movesetIds'])
    return [name,level,iv,pid_nature,
            ITEMS[member['heldItemId']], ABILITIES[ability[0]] if len(ability)==1 else '',
            member['movesSource'], [MOVE_NAMES[str(m)] for m in member['movesetIds']]]

GUIDES = {
    'Black': ('Black','e0ad937ddce05173a82b1c4f3eeed630240d4aa476514c212d29cb57c536c32a'),
    'White': ('White','cb58bc12444dfdd5a42a0eea8d3b9a2fa56d95cba7c6e78d26007d9815f670a8'),
    'Black 2': ('Black2','fb87c92eea9a879f91cd42d433dddfcdc17ddc3c8cd60b2e3b6a2dee73200d41'),
}

def compare_guides(directory, game, ids, by_id):
    guide, sha = GUIDES['Black 2' if game.endswith('2') else game]
    raw = (directory / f'guide-{guide}.kt').read_bytes()
    assert hashlib.sha256(raw).hexdigest() == sha
    rows = raw.decode().split('_BOSSES_RAW:',1)[1].split('"""',2)[1].strip().splitlines()
    slots = 0
    for line in rows:
        key, identity, team = line.split('|')
        assert ids[key] == int(identity)
        for mon, reference in zip(by_id[int(identity)]['party'], team.split(';'), strict=True):
            level, species, item, moves = reference.split()
            assert (mon['level'],mon['speciesId'],mon['heldItemId'],mon['movesetIds']) == (
                int(level),int(species),int(item),[int(move) for move in moves.split(',')])
            slots += 1
    print(f'{game}: {len(rows)} trainer IDs/{slots} slots agree with independent guide tuple and slot order.',
          file=sys.stderr)

def publish(directory, guides=None):
    result = {}
    for game,(color,fingerprint,count) in SOURCES.items():
        sequel = game.endswith('2')
        name = f'pokemon_{color}_version_{"2_" if sequel else ""}usa_europe_ndsi_enhanced.js'
        source = (directory / name).read_bytes()
        assert hashlib.sha256(source).hexdigest() == fingerprint
        rows = json.loads(source.split(b' = ',2)[2].rstrip().removesuffix(b';'))['trainers']
        by_id = {r['trainerId']:r for r in rows}
        assert len(rows) == len(by_id) == count
        bosses = BW2 if sequel else {**BW, 'N':587 if color=='black' else 586,
                    **({'DRAYDEN':133} if color=='black' else {'IRIS':132})}
        if guides is not None:
            compare_guides(guides, game, bosses, by_id)
        additions = dict(EARLY_BW2 if sequel else EARLY_BW)
        # Each group is ordered by the player's starter, as checked against
        # the encounter pages linked in GEN5-002.md. Rematches have separate IDs.
        encounters = {'Hugh': [(161,'first battle'),(166,'second battle')]} if sequel else {
            'Cheren': list(zip((53,287,56,403,90,539,588,591),
                   ('first battle','second battle','third battle','fourth battle',
                    'fifth battle','sixth battle','seventh battle','postgame rematch'),strict=True)),
            'Bianca': list(zip((59,498,507,491,494,594),
                   ('first battle','second battle','third battle','fourth battle',
                    'fifth battle','postgame rematch'),strict=True)),
        }
        for trainer, battles in encounters.items():
            for first, encounter in battles:
                for offset, player in enumerate(('Snivy','Tepig','Oshawott')):
                    additions[first+offset] = f'{trainer} ({encounter} · your starter: {player})'
        teams = {}
        for key, i in bosses.items():
            t = by_id[i]
            assert t['name'].lower().startswith(key.split('_')[0].split(' (')[0].lower())
            teams[key] = [i,[compact(t,p) for p in t['party']]]
        extra = {}
        for i, key in additions.items():
            t = by_id[i]
            extra[key] = [i,[addition(t,p) for p in t['party']]]
        result[game] = [teams,extra]
        members = [p for t in rows for p in t['party']]
        sources = Counter(p['movesSource'] for p in members)
        included = set(bosses.values()) | set(additions)
        selected = sum(len(by_id[i]['party']) for i in included)
        print(f'{game}: {len(rows)} trainer IDs, {len(members)} slots, {dict(sources)}, '
              f'{len(included)} selected IDs/{selected} slots, '
              f'{len(rows)-len(included)} excluded IDs/{len(members)-selected} slots.',file=sys.stderr)
    print('/* Generated by .github/v78/generate-unova-trainers.py. */')
    print('window.takDexUnovaTrainerCatalog='+json.dumps(result,separators=(',',':'),ensure_ascii=False)+';')

if __name__ == '__main__':
    publish(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv)>2 else None)
