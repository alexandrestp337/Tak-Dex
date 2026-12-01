"""Emit Kalos Horde Hidden Ability examples using matching retail encounter slots."""
import json
import re
import struct
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

repo = Path(__file__).resolve().parents[2] / 'db74'
resources = Path(sys.argv[1]) / 'PKHeX.Core/Resources'
personal = (resources / 'byte/personal/personal_xy').read_bytes()
abilities = (resources / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()
locations = (resources / 'text/locations/gen6/text_xy_00000_en.txt').read_text(encoding='utf-8-sig').splitlines()
assert len(personal) % 0x40 == 0 and len(personal) // 0x40 >= 722


def slug(value):
    value = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', value.lower().replace("'", '')).strip('-')


def horde_slots(edition):
    raw = (resources / f'legality/wild/Gen6/encounter_{edition}.pkl').read_bytes()
    count, = struct.unpack_from('<H', raw, 2)
    offsets = struct.unpack_from(f'<{count + 1}I', raw, 4)
    slots = defaultdict(set)
    for start, end in zip(offsets, offsets[1:]):
        location, method = struct.unpack_from('<HB', raw, start)
        if method == 7:
            key = slug(locations[location])
            for pokemon, low, high in struct.iter_unpack('<HBB', raw[start + 4:end]):
                slots[(key, pokemon)].update(range(low, high + 1))
    return slots


result = {}
for edition, game in enumerate(('x', 'y'), 1):
    available = horde_slots(game)
    pack = json.loads((repo / f'e-{game}.json').read_text())
    for pokemon, name, *_ in pack['mons']:
        if pokemon > 721:
            continue
        first, second, hidden = personal[pokemon * 0x40 + 0x18:pokemon * 0x40 + 0x1B]
        if not hidden or hidden in (first, second):
            continue
        places = set()
        for place, method, low, high, conditions in pack['entries'].get(str(pokemon), []):
            base = place.split(' · ')[0].removeprefix('kalos-')
            if method == 'horde' and not conditions and {low, high} <= available[(base, pokemon)]:
                places.add(base)
        if places:
            result.setdefault(name, [slug(abilities[hidden]), None, None])[edition] = min(places)

print(' const kalosHordeHidden={')
for name, record in sorted(result.items()):
    print(f'  {json.dumps(name)}:{json.dumps(record, ensure_ascii=False, separators=(",", ":"))},')
print(' };')
for edition, game in enumerate(('X', 'Y'), 1):
    print(game, sum(row[edition] is not None for row in result.values()), file=sys.stderr)
