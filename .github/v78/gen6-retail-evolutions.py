"""Generate Gen VI base-species evolution routes from retail and species references."""
import csv
import json
import struct
import sys
from pathlib import Path

pkhex, species_csv = map(Path, sys.argv[1:3])
resources = pkhex / 'PKHeX.Core/Resources'
raw = (resources / 'byte/evolve/evos_g6.pkl').read_bytes()
item_names = (resources / 'text/items/text_Items_en.txt').read_text(encoding='utf-8-sig').splitlines()
move_names = (resources / 'text/other/en/text_Moves_en.txt').read_text(encoding='utf-8-sig').splitlines()
species_names = (resources / 'text/other/en/text_Species_en.txt').read_text(encoding='utf-8-sig').splitlines()
assert raw[:2] == b'g6'
count = struct.unpack_from('<H', raw, 2)[0]
offsets = struct.unpack_from(f'<{count + 1}H', raw, 4)


def requirement(kind, argument, target, level):
    if target == 678:
        return 'Level 25. The form follows Espurr’s sex.'
    if target == 706:
        return 'Level 50 or higher during rain in the overworld.'
    if kind in (1, 2, 3):
        period = {1: '', 2: ' during the day', 3: ' at night'}[kind]
        return 'Level up with high friendship' + period + '.'
    if kind in (4, 14):
        return f'Level {level}.'
    if kind == 5:
        return 'Trade.'
    if kind == 6:
        return f'Trade while holding a {item_names[argument]}.'
    if kind == 7:
        return 'Trade Karrablast and Shelmet for each other.'
    if kind in (8, 17, 18):
        who = {8: '', 17: ' on a male', 18: ' on a female'}[kind]
        return f'Use a {item_names[argument]}{who}.'
    if kind in (9, 10, 11):
        compare = {9: 'higher than', 10: 'equal to', 11: 'lower than'}[kind]
        return f'Level {level} with Attack {compare} Defense.'
    if kind in (12, 13):
        return f'Level {level}. The result is determined by Wurmple’s hidden value.'
    if kind == 15:
        return f'When Nincada evolves at Level {level}, leave a free party slot and carry a regular Poké Ball.'
    if kind == 16:
        return 'Level up with Beauty at least 170.'
    if kind in (19, 20):
        period = 'during the day' if kind == 19 else 'at night'
        return f'Level up {period} while holding a {item_names[argument]}.'
    if kind == 21:
        return f'Level up while knowing {move_names[argument]}.'
    if kind == 22:
        return f'Level up with {species_names[argument]} in the party.'
    if kind in (23, 24):
        sex = 'Male' if kind == 23 else 'Female'
        return f'{sex} Pokémon at Level {level}.'
    if kind in (25, 26, 27):
        return {25: 'magnetic-field', 26: 'moss-rock', 27: 'ice-rock'}[kind]
    if kind == 28:
        return f'Level {level} or higher while holding the Nintendo 3DS upside down.'
    if kind == 29:
        return 'Level up while knowing a Fairy-type move and with at least two hearts of Pokémon-Amie affection.'
    if kind == 30 and target == 675:
        return f'Level {level} or higher with another Dark-type Pokémon in the party.'
    if kind in (32, 33):
        return f'Level {level} or higher ' + ('during the day.' if kind == 32 else 'at night.')
    raise ValueError((kind, argument, target, level))


routes = {}
for parent, (start, end) in enumerate(zip(offsets, offsets[1:])):
    if not 1 <= parent <= 721:
        continue
    for kind, arg, target, form, level in struct.iter_unpack('<BxHHBB', raw[start:end]):
        assert 1 <= target <= 721
        record = routes.setdefault(target, [parent, []])
        assert record[0] == parent
        text = requirement(kind, arg, target, level)
        if text not in record[1]:
            record[1].append(text)

with species_csv.open() as source:
    expected = {(int(row['evolves_from_species_id']), int(row['id'])) for row in csv.DictReader(source)
                if row['evolves_from_species_id'] and int(row['id']) <= 721}
assert {(parent, target) for target, (parent, _) in routes.items()} == expected
print(json.dumps(dict(sorted(routes.items())), ensure_ascii=False, separators=(',', ':')))
