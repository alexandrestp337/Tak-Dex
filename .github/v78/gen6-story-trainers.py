"""Generate the reviewed Gen VI story single-battle presets."""
import json
import re
import sys
from pathlib import Path

from lxml import html

reference = Path(sys.argv[1])
index = json.loads((Path(__file__).resolve().parents[2] / 'db74/index.json').read_text())
moves = set(index['moves'].values())


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


def elements(node, prefix):
    return node.xpath(f'.//div[contains(concat(" ", @class, " "), " {prefix} ")]')


def parties(trainer, place, game=None):
    document = html.parse(reference / (trainer + '.html'))
    found = []
    for party in elements(document, 'partybox'):
        location = elements(party, 'partylocation')
        if len(location) != 1 or location[0].text_content().strip() != place:
            continue
        editions = elements(party, 'partygame')
        if game and (len(editions) != 1 or editions[0].text_content().strip() != game):
            continue
        rows = []
        for title in elements(party, 'PKMNnamebox'):
            parent = title.xpath('ancestor::div[contains(concat(" ", @class, " "), " PKMNbox ")][1]')[0]
            title_text = ' '.join(title.text_content().split())
            level = int(re.search(r'Lv\.\s*(\d+)', title_text)[1])
            name = slug(title.xpath('./b/a')[0].text_content())
            ability = slug(elements(parent, 'PKMNability')[0].text_content())
            held = slug(elements(parent, 'PKMNheld')[0].text_content())
            attacks = [slug(move.text_content()) for move in elements(parent, 'PKMNmovename') if move.text_content().strip()]
            assert name in index['pokemon'] and ability and 1 <= len(attacks) <= 4 and set(attacks) <= moves, (name, ability, attacks)
            rows.append([name, level, ability, '' if held == 'none' else held, attacks])
        found.append(rows)
    return found


result = {}
starter_keys = {'froakie': 'Chespin', 'greninja': 'Chespin', 'chespin': 'Fennekin',
                'chesnaught': 'Fennekin', 'fennekin': 'Froakie', 'delphox': 'Froakie'}
for location in ('Aquacorde Town', 'Route 19'):
    variants = parties('Shauna', location)
    assert len(variants) == 3
    for team in variants:
        starter = starter_keys[team[-1][0]]
        result[f'Shauna · {location} · {starter} starter'] = team
for trainer, locations in {
    'Tierno': ('Route 5', 'Route 19'),
    'Trevor': ('Route 19',),
    'Aliana': ('Kalos Power Plant', 'Lysandre Labs'),
    'Bryony': ('Lysandre Labs',),
    'Celosia': ('Lysandre Labs',),
    'Mable': ('Frost Cavern', 'Lysandre Labs'),
    'Xerosic': ('Lysandre Labs',),
}.items():
    for location in locations:
        team, = parties(trainer, location)
        result[f'{trainer} · {location}'] = team

assert len(result) == 16
version_rows = {}
for game, trainer in [('Omega Ruby', 'Tabitha'), ('Alpha Sapphire', 'Shelly')]:
    version_rows[game] = {}
    for location in ('Mt. Chimney', 'Weather Institute'):
        team, = parties(trainer, location, game)
        version_rows[game][f'{trainer} · {location}'] = team
print(json.dumps({'Kalos': result, **version_rows}, ensure_ascii=False, indent=2))
