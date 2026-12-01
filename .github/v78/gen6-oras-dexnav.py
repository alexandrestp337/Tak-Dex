"""Emit Hoenn wild Hidden Ability examples from reviewed encounters and retail personal data."""
import json
import re
import sys
from pathlib import Path

repo = Path(__file__).resolve().parents[2] / 'db74'
resources = Path(sys.argv[1]) / 'PKHeX.Core/Resources'
personal = (resources / 'byte/personal/personal_ao').read_bytes()
abilities = (resources / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()
assert len(personal) % 0x50 == 0 and len(personal) // 0x50 >= 722
encounters = json.loads(Path(sys.argv[2]).read_text())
# The source distinguishes stationary outdoor, mobile cave and water, and
# active search for fishing-only species. The Ice Room cannot use DexNav.
outdoor_places = {'petalburg-woods'}
mobile_caves = {'granite-cave', 'meteor-falls', 'rusturf-tunnel', 'fiery-path',
                'scorched-slab', 'new-mauville', 'seafloor-cavern', 'hoenn-victory-road', 'shoal-cave'}
rods = {'old-rod', 'good-rod', 'super-rod'}
games = ('Omega Ruby', 'Alpha Sapphire')
result = {}

def wild_example(rows):
    land = sorted(place for place, method, *_ in rows
                  if method in ('walk', 'tall-grass')
                  and (re.fullmatch(r'hoenn-route-\d{3}(?: · (?:north|south)-oras)?', place)
                       or place in outdoor_places))
    if land:
        return [land[0], 'land']
    additional = sorted(place for place, method, *_ in rows if method == 'dexnav')
    if additional:
        return [additional[0], 'additional']
    examples = {}
    for place, method, *_ in rows:
        base = place.split(' · ')[0]
        if method == 'horde':
            kind = 'horde'
        elif method == 'walk' and base in mobile_caves and not place.endswith('ice-room'):
            kind = 'cave'
        elif method == 'surf':
            kind = 'surf'
        elif method in rods:
            kind = 'rod'
        elif base == 'hoenn-safari-zone' and method in ('walk', 'long-grass'):
            kind = 'grass'
        elif re.fullmatch(r'mirage-spot-(cave|forest|island|mountain)', base) and ' · ' in place and method in ('walk', 'tall-grass'):
            kind = 'mirage'
        else:
            continue
        examples.setdefault(kind, []).append((place, method))
    for kind in ('horde', 'cave', 'grass', 'surf', 'rod', 'mirage'):
        if kind in examples:
            place, method = min(examples[kind])
            return [place, kind, method]
    return None


for edition, game in enumerate(games, 1):
    pack = json.loads((repo / f"e-{game.lower().replace(' ', '-')}.json").read_text())
    for pokemon_id, name, *_ in pack['mons']:
        if pokemon_id > 721:
            continue
        first, second, hidden = personal[pokemon_id * 0x50 + 0x18:pokemon_id * 0x50 + 0x1B]
        if not hidden or hidden in (first, second):
            continue
        rows = encounters[game].get(str(pokemon_id), [])
        example = wild_example(rows)
        if not example:
            continue
        ability = re.sub(r'[^a-z0-9]+', '-', abilities[hidden].lower().replace("'", '')).strip('-')
        result.setdefault(name, [ability, None, None])[edition] = example

print(' const orasReviewedWildHidden={')
for name, record in sorted(result.items()):
    print(f'  {json.dumps(name)}:{json.dumps(record, ensure_ascii=False, separators=(",", ":"))},')
print(' };')
for edition, game in enumerate(games, 1):
    print(game, sum(row[edition] is not None for row in result.values()), file=sys.stderr)
