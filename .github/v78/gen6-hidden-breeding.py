"""Generate verified female Hidden Ability breeding origins from native Gen VI source tables."""
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[2]
database = root / 'db74'
code = (root / 'acquisition-v77.js').read_text()
names = json.loads((database / 'index.json').read_text())['species']
ids = {name: int(i) for i, name in names.items() if int(i) <= 721}
parents = json.loads((database / 'gen6-evolutions.json').read_text())
assets = Path(sys.argv[1]) / 'PKHeX.Core/Resources'
abilities = (assets / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()

# Split families and regional/form transitions still need separate origin evidence.
special_offspring = {29, 32, 313, 314, 422}
incenses = {298: 'Sea Incense', 360: 'Lax Incense', 406: 'Rose Incense',
            433: 'Pure Incense', 438: 'Rock Incense', 439: 'Odd Incense',
            440: 'Luck Incense', 446: 'Full Incense', 458: 'Wave Incense'}
def table(name):
    body = re.search(r'const '+name+r'=\{(.*?)\n \};', code, re.S)[1]
    return json.loads('{' + body.rstrip().rstrip(',') + '}')

def base(species):
    while str(species) in parents:
        species = parents[str(species)][0]
    return species

def key(name):
    return re.sub('[^a-z0-9]+', '-', name.lower()).strip('-')

def records(game, tag, size, native):
    personal = (assets / ('byte/personal/personal_'+tag)).read_bytes()
    def trait(id):
        return personal[id*size:(id+1)*size]
    result = {}
    for donor, (ability, *_) in sorted(native.items()):
        donor_id = ids.get(donor)
        if not donor_id:
            continue
        child = base(donor_id)
        if child in special_offspring or child == donor_id or names[str(child)] in native:
            continue
        gender, group_a, group_b, slot1, slot2, slot3 = (trait(donor_id)[offset] for offset in (0x12, 0x16, 0x17, 0x18, 0x19, 0x1a))
        if {group_a, group_b} & {13, 15}:
            continue
        child_slots = trait(child)[0x18:0x1b]
        if slot3 in (0, slot1, slot2) or key(abilities[slot3]) != ability:
            continue
        if child_slots[2] == 0 or child_slots[2] in child_slots[:2]:
            continue
        route = [key(abilities[child_slots[2]]), donor, ability]
        incense = incenses.get(child)
        ditto = gender in (0, 255)
        if incense or ditto:
            route.append({'ditto': ditto, **({'incense': incense} if incense else {})})
        prior = result.get(names[str(child)])
        if not prior or (len(prior) == 4 and prior[3]['ditto'] and not ditto):
            result[names[str(child)]] = route
    print(game, len(result), file=sys.stderr)
    return dict(sorted(result.items()))

safari, hordes, oras = map(table, ('kalosSafariHidden', 'kalosHordeHidden', 'orasReviewedWildHidden'))
result = {}
for edition, game in enumerate(('X','Y','Omega Ruby','Alpha Sapphire')):
    if edition < 2:
        native = {**safari, **{name: row for name, row in hordes.items() if row[edition+1]}}
        result[game] = records(game, 'xy', 0x40, native)
    else:
        native = {name: row for name, row in oras.items() if row[edition-1]}
        result[game] = records(game, 'ao', 0x50, native)
if '--check' in sys.argv[2:]:
    def entries(pairs):
        return {name: json.loads(row) for name, row in pairs}
    shipped = re.search(r'const gen6HiddenBreeding=\{(.*?)\n \};', code, re.S)[1]
    edition_rows = re.findall(r'^  "([^"]+)":\{(.*?)^  \},', shipped, re.M | re.S)
    actual = {edition: entries(re.findall(r'^   "([^"]+)":(\[.*\]),$', rows, re.M))
              for edition, rows in edition_rows}
    assert actual == result, 'Shipped Hidden Ability breeding table differs from regenerated evidence'
else:
    print(json.dumps(result, ensure_ascii=False, indent=1))
