"""Emit Hoenn DexNav Hidden Ability examples from reviewed encounters and retail personal data."""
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
# This cohort covers independently checked outdoor land tables. Surf, cave,
# fishing, and horde-only search rules require separate location review.
outdoor_places = {'petalburg-woods'}
games = ('Omega Ruby', 'Alpha Sapphire')
result = {}

for edition, game in enumerate(games, 1):
    pack = json.loads((repo / f"e-{game.lower().replace(' ', '-')}.json").read_text())
    for pokemon_id, name, *_ in pack['mons']:
        if pokemon_id > 721:
            continue
        first, second, hidden = personal[pokemon_id * 0x50 + 0x18:pokemon_id * 0x50 + 0x1B]
        if not hidden or hidden in (first, second):
            continue
        rows = encounters[game].get(str(pokemon_id), [])
        land = sorted(place for place, method, *_ in rows
                      if method in ('walk', 'tall-grass')
                      and (re.fullmatch(r'hoenn-route-\d{3}(?: · (?:north|south)-oras)?', place)
                           or place in outdoor_places))
        additional = sorted(place for place, method, *_ in rows if method == 'dexnav')
        if not land and not additional:
            continue
        ability = re.sub(r'[^a-z0-9]+', '-', abilities[hidden].lower().replace("'", '')).strip('-')
        example = [land[0], 'land'] if land else [additional[0], 'additional']
        result.setdefault(name, [ability, None, None])[edition] = example

print(' const orasReviewedDexNavHidden={')
for name, record in sorted(result.items()):
    print(f'  {json.dumps(name)}:{json.dumps(record, ensure_ascii=False, separators=(",", ":"))},')
print(' };')
for edition, game in enumerate(games, 1):
    print(game, sum(row[edition] is not None for row in result.values()), file=sys.stderr)
