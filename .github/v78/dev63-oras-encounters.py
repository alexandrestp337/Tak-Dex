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
INCLUDE_EXISTING = '--include-existing' in sys.argv[3:]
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
PACK_INDEX = json.loads((ROOT / 'index.json').read_text())
INDEX = PACK_INDEX['pokemon']
BASE_SPECIES = {name: int(pokemon) for pokemon, name in PACK_INDEX['species'].items()}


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


NAMED_AREAS = {
    'Battle_Resort': ('battle-resort', 'Battle Resort', {'Pokémon': ''}),
    'Ever_Grande_City': ('ever-grande-city', 'Ever Grande City', {'Generation_VI': ''}),
    'Petalburg_City': ('petalburg-city', 'Petalburg City', {'Generation_VI': ''}),
    'Sea_Mauville': ('sea-mauville', 'Sea Mauville', {'Outside_2': 'outside', 'Inside_2': 'inside'}),
    'Fiery_Path': ('fiery-path', 'Fiery Path', {'Generation_VI': ''}),
    'Hoenn_Route_117': ('hoenn-route-117', 'Route 117', {'Generation_VI': ''}),
    'Sootopolis_City': ('sootopolis-city', 'Sootopolis City', {'Generation_VI': ''}),
    'Mt._Pyre': ('mt-pyre', 'Mt. Pyre', {
        'Interior_3': 'interior-1f-4f', 'Exterior_3': 'outside', 'Summit_3': 'summit'}),
    'Sky_Pillar': ('sky-pillar', 'Sky Pillar', {'Generation_VI': 'interior-1f-5f'}),
    'Team_Magma_Hideout': ('team-magma-hideout', 'Team Magma Hideout', {'Generation_VI': ''}),
    'Team_Aqua_Hideout': ('team-aqua-hideout', 'Team Aqua Hideout', {'Generation_VI': ''}),
    'Sealed_Chamber': ('sealed-chamber', 'Sealed Chamber', {'Generation_VI': ''}),
    'Hoenn_Route_112': ('hoenn-route-112', 'Route 112', {'North_section': 'north', 'South_section': 'south'}),
    **{f'Hoenn_Route_{route}': (f'hoenn-route-{route}', f'Route {route}', {'Generation_VI': ''})
       for route in [105, 106, 107, 108, 109, 122, *range(124, 135)]},
    'Hoenn_Safari_Zone': ('hoenn-safari-zone', 'Safari Zone', {
        f'Area_{number}_2': f'area-{number}' for number in range(1, 5)}),
    'Victory_Road_(Hoenn)': ('hoenn-victory-road', 'Victory Road', {
        'Entrance,_1F,_and_B1F': 'entrance-1f-and-b1f', '2F': '2f'}),
    'Shoal_Cave': ('shoal-cave', 'Shoal Cave', {
        'High_tide_2': 'high-tide', 'Low_tide_2': 'low-tide', 'Ice_room_2': 'ice-room'}),
    'Granite_Cave': ('granite-cave', 'Granite Cave', {
        '1F_2': '1f', 'B1F_2': 'b1f', 'B2F_2': 'b2f'}),
    'Meteor_Falls': ('meteor-falls', 'Meteor Falls', {
        '1F_1R_2': '', '1F_2R_&_B1F_1R_2': 'rear-caverns', 'B1F_2R_2': 'backsmall-room'}),
    'Cave_of_Origin': ('cave-of-origin', 'Cave of Origin', {'Generation_VI': ''}),
    'Seafloor_Cavern': ('seafloor-cavern', 'Seafloor Cavern', {
        'Entrance': 'entrance', 'Room_1,_room_2,_and_room_4': 'rooms-1-2-and-4',
        'Room_5_and_room_6': 'rooms-5-and-6', 'Room_3,_room_7,_room_8,_and_room_9': 'rooms-3-7-8-and-9'}),
}
NAMED_METHODS = {'Cave': ('walk', (0,)), 'Grass': ('walk', (0, 1)),
                '1F-4F': ('walk', (0,)), '1F-5F': ('walk', (0,)),
                'Long grass': ('long-grass', (0, 1)), 'Horde Encounter': ('horde', (7,)),
                'Surfing': ('surf', (0, 2)), 'FishingOld Rod': ('old-rod', (0, 3)),
                'FishingGood Rod': ('good-rod', (0, 4)),
                'FishingSuper Rod': ('super-rod', (0, 5)), 'Rock Smash': ('rock-smash', (6,))}


def named_candidates():
    """Named Gen VI rooms and methods from the reviewed location articles."""
    from lxml import html as parser

    areas = dict(NAMED_AREAS)
    mirage_files = sorted(HTML.glob('Mirage_*(*.html'))
    assert len(mirage_files) == 32
    for file in mirage_files:
        category, spot = file.stem.split('_(', 1)
        label = category.replace('_', ' ')
        place = category.lower().replace('mirage_', 'mirage-spot-')
        areas[file.stem] = (place, label, {'Pokémon': spot.removesuffix(')').lower().replace('_', '-')})
    for file, (place, label, rooms) in areas.items():
        article = parser.parse(HTML / (file + '.html'))
        for heading, room in rooms.items():
            oras_only = file in ('Battle_Resort', 'Sea_Mauville') or place.startswith('mirage-spot-')
            region, = article.xpath('//*[@id=$id]/..', id='Pokémon' if oras_only else 'Generation_VI')
            anchor, = article.xpath('//*[@id=$heading]/..', heading=heading)
            if anchor != region:
                assert anchor in list(region.itersiblings())
            table, = anchor.xpath('following-sibling::table[1]')
            hidden = False
            for row in table.xpath('./tr|./tbody/tr'):
                cells = row.xpath('./td')
                if len(cells) != 4:
                    title = ' '.join(row.text_content().split())
                    if title:
                        hidden = 'exclusively as hidden pokémon' in title.lower()
                    continue
                titles = cells[0].xpath('.//a[contains(@title,"(Pokémon)")]/@title')
                if not titles:
                    continue
                species = re.sub(r'[^a-z0-9]+', '-', titles[0].removesuffix(' (Pokémon)').lower()).strip('-')
                species = {'frillish': 'frillish-male'}.get(species, species)
                method_name = ' '.join(cells[1].text_content().split())
                if method_name in ('Gift', 'Dive'):
                    continue
                if file == 'Fiery_Path' and (species, method_name) != ('koffing', 'Cave'):
                    continue
                if file == 'Hoenn_Route_117' and species not in ('volbeat', 'illumise'):
                    continue
                method, codes = NAMED_METHODS[method_name]
                if hidden:
                    assert method in ('walk', 'surf')
                    method = 'dexnav'
                # Route tables already have a separate surface cohort. Only add the missing Frillish record here.
                if re.match(r'hoenn-route-(10[5-9]|122|12[4-9]|13[0-4])$', place) and species != 'frillish-male':
                    continue
                levels = [int(level) for level in re.findall(r'\d+', cells[2].text_content())]
                editions = {cell.text_content().strip() for cell in row.xpath('./th')
                            if cell.text_content().strip() in ('OR', 'AS')
                            and '#FFF' not in cell.get('style', '').upper()}
                assert editions and levels
                yield BASE_SPECIES.get(species) or INDEX[species], place, label, room, method, codes, min(levels), max(levels), editions


def soaring_candidates():
    from lxml import html as parser

    source = PKHEX / 'PKHeX.Core/Legality/Encounters/Data/Gen6/Encounters6AO.cs'
    block = source.read_text().split('// Soaring in the Sky', 1)[1].split('BaseCosplay with', 1)[0]
    retail = {int(species): int(level) for species, level in
              re.findall(r'Species = (\d+), Level = (\d+), Location = 348', block)}
    assert len(retail) == 7
    article = parser.parse(HTML / 'Soaring_in_the_sky.html')
    observed = {}
    for row in article.xpath('//tr'):
        fields = [' '.join(cell.text_content().split()) for cell in row.xpath('./td|./th')]
        if len(fields) == 6 and fields[1:4] == ['OR', 'AS', 'Flocks']:
            observed[BASE_SPECIES[fields[0].lower()]] = int(fields[4])
    assert observed == retail
    return retail.items()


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
            if not INCLUDE_EXISTING and any(k[0] == subarea and k[1] == method and not (len(k) > 4 and k[4])
                   for k in pack['entries'].get(str(pokemon), [])):
                continue
            key = (subarea, method)
            before = output[pokemon].get(key, (low, high))
            output[pokemon][key] = min(before[0], low), max(before[1], high)
    for pokemon, base, label, room, method, codes, low, high, editions in named_candidates():
        if edition not in editions or pokemon not in members:
            continue
        # Each edition visits only its own Lilycove hideout, even when the legality tables contain both.
        other_hideout = 'team-aqua-hideout' if edition == 'OR' else 'team-magma-hideout'
        if base == other_hideout:
            continue
        actual = set().union(*(known[(label, code, pokemon)] for code in codes))
        if (base, room, pokemon, method) == ('mirage-spot-forest', 'west-of-route-105', 75, 'rock-smash'):
            # This is the only named Mirage Forest with a Graveler Rock Smash table.
            # The retail table has five slots: 33, 34, 35, 36, 36.
            assert actual == {33, 34, 35, 36}
            low, high = min(actual), max(actual)
        if not {low, high} <= actual:
            print('Unmatched named-area row:', edition, base, room, pokemon, method, low, high, file=sys.stderr)
            continue
        place = base + ' · ' + room if room else base
        # The distinct Snorunt horde cohort identifies the legacy B3F as the Ice Room.
        bundled = 'shoal-cave · b3f' if place == 'shoal-cave · ice-room' and method == 'horde' else place
        if base == 'hoenn-safari-zone' and method == 'horde':
            legacy_areas = {'area-1': 'se', 'area-2': 'sw', 'area-3': 'nwmach-bike-area', 'area-4': 'neacro-bike-area'}
            bundled = base + ' · ' + legacy_areas[room]
        if base == 'hoenn-victory-road' and method == 'horde':
            bundled = base + ' · 1f'
        if not INCLUDE_EXISTING and not base.startswith('mirage-spot-') and [bundled, method, low, high, []] in pack['entries'].get(str(pokemon), []):
            continue
        output[pokemon].setdefault((place, method), (low, high))
    for pokemon, level in soaring_candidates():
        assert pokemon in members
        output[pokemon][('soaring-in-the-sky', 'soaring')] = level, level
    return {str(pokemon): [[place, method, low, high, []] for (place, method), (low, high) in sorted(rows.items())]
            for pokemon, rows in sorted(output.items())}


result = {game: additions(game, edition) for game, edition in [('Omega Ruby', 'OR'), ('Alpha Sapphire', 'AS')]}
print(json.dumps(result, ensure_ascii=False, separators=(',', ':')))
for game, rows in result.items():
    print(game, len(rows), sum(map(len, rows.values())), file=sys.stderr)
