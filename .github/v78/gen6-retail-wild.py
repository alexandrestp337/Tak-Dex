"""Compare shipped Gen VI species/location pairs with pinned PKHeX wild slots."""
import json
import re
import struct
import sys
import unicodedata
from pathlib import Path

root = Path(__file__).resolve().parents[2] / 'db74'
resources = Path(sys.argv[1]) / 'PKHeX.Core/Resources'
names = (resources / 'text/locations/gen6/text_xy_00000_en.txt').read_text(encoding='utf-8-sig').splitlines()
supplements = json.loads((root / 'oras-encounter-additions.json').read_text())
editions = {'X': 'x', 'Y': 'y', 'Omega Ruby': 'or', 'Alpha Sapphire': 'as'}
stationary_methods = {'gift', 'gift-egg', 'static', 'devon-scope'}


def normalized(place):
    place = unicodedata.normalize('NFKD', place).encode('ascii', 'ignore').decode().lower().replace("'", '')
    place = re.sub(r'[^a-z0-9]+', '-', place).strip('-')
    place = re.sub(r'^(hoenn|kalos)-', '', place)
    if place.startswith('mirage-spot-'):
        place = place.replace('mirage-spot-', 'mirage-', 1)
    return {'route-111-desert': 'route-111', 'berry-fields': 'route-7'}.get(place, place)


def retail_pairs(edition):
    raw = (resources / f'legality/wild/Gen6/encounter_{edition}.pkl').read_bytes()
    count, = struct.unpack_from('<H', raw, 2)
    offsets = struct.unpack_from(f'<{count + 1}I', raw, 4)
    pairs = {}
    for start, end in zip(offsets, offsets[1:]):
        location, method = struct.unpack_from('<HB', raw, start)
        for encoded, low, high in struct.iter_unpack('<HBB', raw[start + 4:end]):
            species = encoded & 0x3FF
            place = normalized(names[location])
            other_hideout = {'or': 'team-aqua-hideout', 'as': 'team-magma-hideout'}.get(edition)
            if species and place != other_hideout:
                key = (species, place)
                pairs.setdefault(key, set()).add((method, low, high))
    return pairs


report = {}
for game, edition in editions.items():
    pack = json.loads((root / f"e-{game.lower().replace(' ', '-')}.json").read_text())
    species = {pokemon: name for pokemon, name, *_ in pack['mons']}
    retail = retail_pairs(edition)
    local = set()
    matched_endpoints = set()
    mismatched_endpoints = set()
    superseded_endpoints = set()
    other_methods = set()
    overlay = supplements.get(game, {})
    for data in (pack['entries'], overlay):
        for pokemon, rows in data.items():
            for place, method, low, high, *_ in rows:
                if method not in stationary_methods:
                    key = (int(pokemon), normalized(place.split(' · ')[0]))
                    local.add(key)
                    if key not in retail or low < 1:
                        continue
                    # The pinned reference groups grass, fishing and other
                    # methods into Standard. Keep Horde and Rock Smash distinct.
                    codes = {7} if method == 'horde' else {0, 1, 2, 3, 4, 5}
                    if method == 'rock-smash' and edition in ('or', 'as'):
                        codes = {6}
                    levels = {level for code, start, end in retail[key] if code in codes
                              for level in range(start, end + 1)}
                    label = (species.get(key[0], pokemon), place, method, low, high)
                    if not levels:
                        other_methods.add(label)
                    elif low in levels and high in levels:
                        matched_endpoints.add(label)
                    else:
                        retail_levels = (*label, tuple(sorted(levels)))
                        default_replaced = data is pack['entries'] and any(
                            new_place.startswith('mirage-spot-') and new_place.split(' · ')[0] == place.split(' · ')[0]
                            and new_method == method for new_place, new_method, *_ in overlay.get(pokemon, []))
                        (superseded_endpoints if default_replaced else mismatched_endpoints).add(retail_levels)
    missing = {}
    for (pokemon, place), slots in sorted(retail.items()):
        if (pokemon, place) not in local:
            missing.setdefault(place, {})[species.get(pokemon, str(pokemon))] = sorted(slots)
    report[game] = {'retailPairs': len(retail), 'representedPairs': len(retail.keys() & local),
                    'retailSpecies': len({pokemon for pokemon, _ in retail}),
                    'representedSpecies': len({pokemon for pokemon, _ in retail.keys() & local}),
                    'missingPairsByLocation': dict(sorted(missing.items())),
                    'localRawGroupsWithBothLevelEndpointsSupported': len(matched_endpoints),
                    'unsupportedLevelEndpoints': sorted(mismatched_endpoints),
                    'supersededLevelEndpoints': sorted(superseded_endpoints),
                    'localGroupsWithoutComparableMethod': sorted(other_methods)}
print(json.dumps(report, indent=2))
