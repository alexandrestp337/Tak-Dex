"""Build reviewed ORAS route additions from location tables, checked against PKHeX."""
import html
import json
import re
import struct
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / 'db74'
HTML, PKHEX = map(Path, sys.argv[1:3])
RESOURCES = PKHEX / 'PKHeX.Core/Resources'
METHODS = {'Walking': ('walk', (0, 1)), 'Surfing': ('surf', (0, 2)),
           'Old Rod': ('old-rod', (0, 3)), 'Good Rod': ('good-rod', (0, 4)),
           'Super Rod': ('super-rod', (0, 5)), 'Rock Smash': ('rock-smash', (6,))}
AREAS = {
    **{f'hoenn-route-{route}': {'': ''} for route in (101, 102, 103, 106, 108, 109, 110)},
    'hoenn-route-104': {'Area 1': 'north-oras', 'Area 2': 'south-oras'},
    'hoenn-route-105': {'Outside': ''},
    'hoenn-route-107': {'Main': '', 'Underwater': 'underwater'},
    'hoenn-route-111': {'Desert': 'desert', 'South': 'south'},
    'hoenn-route-113': {'': ''}, 'hoenn-route-114': {'': ''},
    'hoenn-route-115': {'': ''},
    'hoenn-route-116': {'': ''}, 'hoenn-route-117': {'': ''},
    'hoenn-route-118': {'': ''},
    'hoenn-route-119': {'Main': '', 'Weather Institute': 'weather-institute'},
    'hoenn-route-120': {'East': 'east', 'West': 'west'},
    'hoenn-route-121': {'': ''}, 'hoenn-route-122': {'': ''}, 'hoenn-route-123': {'': ''},
    **{f'hoenn-route-{route}': {'': '', 'Main': '', 'Underwater': 'underwater'} for route in range(124, 135)},
    'hoenn-petalburg-woods': {'': ''}, 'hoenn-rusturf-tunnel': {'': ''},
    'hoenn-fiery-path': {'': ''}, 'hoenn-jagged-pass': {'': ''},
    'hoenn-scorched-slab': {'1F': '1f', 'B1F': 'b1f', 'B2F': 'b2f', 'B3F': 'b3f'},
    'hoenn-new-mauville': {'Main': ''},
    'hoenn-mossdeep-city': {'Main': ''},
    **{f'hoenn-{place}': {'': ''} for place in ('dewford-town', 'slateport-city', 'lilycove-city', 'pacifidlog-town')}
}
INDEX = json.loads((ROOT / 'index.json').read_text())['pokemon']


def clean(value):
    return ' '.join(html.unescape(re.sub('<[^>]*>', '', value)).split())


def check_slots(edition):
    raw = (RESOURCES / f'legality/wild/Gen6/encounter_{edition.lower()}.pkl').read_bytes()
    names = (RESOURCES / 'text/locations/gen6/text_xy_00000_en.txt').read_text(encoding='utf-8-sig').splitlines()
    header = struct.unpack_from('<H', raw, 2)[0]
    offsets = struct.unpack_from(f'<{header + 1}I', raw, 4)
    slots = defaultdict(set)
    for start, end in zip(offsets, offsets[1:]):
        location, method = struct.unpack_from('<HB', raw, start)
        for species, low, high in struct.iter_unpack('<HBB', raw[start + 4:end]):
            slots[(names[location], method, species & 1023)].update(range(low, high + 1))
    return slots


def candidates(file, area_names):
    source = file.read_text()
    for region in re.split(r'<h2\b', source)[1:]:
        title = clean(region.split('</h2>', 1)[0].partition('>')[2])
        if not title.startswith('Generation 6'):
            continue
        area = title.removeprefix('Generation 6').removeprefix(' - ')
        if area not in area_names:
            continue
        for table in re.split(r'<h3\b', region)[1:]:
            title = clean(table.split('</h3>', 1)[0].partition('>')[2])
            if title not in METHODS:
                continue
            base_method, codes = METHODS[title]
            status = ''
            for item in re.findall(r'<tr\b[^>]*>(.*?)</tr>', table, re.S):
                mode = re.search(r'class="cell-loc-status">([^<]+)', item)
                if mode:
                    status = mode[1]
                    continue
                if status not in ('', 'DexNav', 'Tall grass'):
                    continue
                method = {'DexNav': 'dexnav', 'Tall grass': 'tall-grass'}.get(status, base_method)
                fields = re.findall(r'<td\b([^>]*)>(.*?)</td>', item, re.S)
                name = re.search(r'href="/pokedex/([^"]+)"', item)
                if not name or not fields:
                    continue
                # Exclude annotated, form-linked, or non-ORAS rows from this cohort.
                if clean(fields[-1][1]):
                    continue
                levels = re.fullmatch(r'(\d+)(?:\s*[-–]\s*(\d+))?', clean(fields[-2][1]))
                editions = set(re.findall(r'cell-loc-game-(OR|AS)6', item))
                if not levels or not editions or name[1] not in INDEX:
                    continue
                yield INDEX[name[1]], area_names[area], method, codes, int(levels[1]), int(levels[2] or levels[1]), editions


def additions(game, edition):
    known = check_slots(edition)
    pack = json.loads((ROOT / ('e-' + game.lower().replace(' ', '-') + '.json')).read_text())
    members = {row[0] for row in pack['mons']}
    output = defaultdict(dict)
    for slug, areas in AREAS.items():
        place = slug if slug.startswith('hoenn-route-') else slug.removeprefix('hoenn-')
        label = place.removeprefix('hoenn-').replace('-', ' ').title()
        for pokemon, part, method, codes, low, high, editions in candidates(HTML / ('db-' + slug + '.html'), areas):
            if edition not in editions or pokemon not in members:
                continue
            if part == 'underwater':
                if method != 'walk':
                    continue
                method = 'seaweed'
            if re.fullmatch(r'hoenn-route-(105|107|108|122|12[4-9]|13[0-4])', place) and method == 'walk':
                continue
            actual = set().union(*(known[(label, code, pokemon)] for code in codes))
            if not {low, high} <= actual:
                continue
            subarea = place + ' · ' + part if part else place
            if any(k[0] == subarea and k[1] == method and not (len(k) > 4 and k[4])
                   for k in pack['entries'].get(str(pokemon), [])):
                continue
            key = (subarea, method)
            before = output[pokemon].get(key, (low, high))
            output[pokemon][key] = min(before[0], low), max(before[1], high)
    return {str(pokemon): [[place, method, low, high, []] for (place, method), (low, high) in sorted(rows.items())]
            for pokemon, rows in sorted(output.items())}


result = {game: additions(game, edition) for game, edition in [('Omega Ruby', 'OR'), ('Alpha Sapphire', 'AS')]}
print(json.dumps(result, ensure_ascii=False, separators=(',', ':')))
for game, rows in result.items():
    print(game, len(rows), sum(map(len, rows.values())), file=sys.stderr)
