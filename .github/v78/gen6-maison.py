"""Validate the fixed Gen VI Battle Maison parties against independent roster tables."""
import json
import re
import sys
from pathlib import Path

from lxml import html

sources = Path(sys.argv[1])
index = json.loads((Path(__file__).resolve().parents[2] / 'db74/index.json').read_text())
move_ids = set(index['moves'].values())
species_names = index['species']
formats = {'Nita': 'Single', 'Evelyn': 'Double', 'Dana': 'Triple', 'Morgan': 'Rotation'}
# Retail-oriented tables and player recordings corroborate these discrepancies in Pokéarth.
serebii_differences = {
    'primeape': ({'retaliate'}, {'revenge'}, 'scope-lens', 'scope-lens'),
    'regice': (set(), set(), 'zoom-lens', 'scope-lens'),
    'registeel': ({'rock-polish'}, {'lock-on'}, 'kings-rock', 'kings-rock'),
}


def text(node):
    return ' '.join(node.text_content().split())


def slug(word):
    name = re.sub(r'[^a-z0-9]+', '-', word.lower().replace("'", '')).strip('-')
    return {'mega-horn': 'megahorn', 'tail-wind': 'tailwind', 'thunderpunch': 'thunder-punch'}.get(name, name)


def serebii_rows(filename):
    rosters = {}
    for table in html.parse(sources / filename).xpath('//table[@class="trainer"]'):
        heading = next((r for r in table.xpath('./tr | ./tbody/tr') if 'Battle Chatelaine' in text(r)), None)
        if heading is None:
            continue
        trainer = text(heading.xpath('./td')[0]).split()[-1]
        course = 'Super' if (trainer, 'Normal') in rosters else 'Normal'
        roster = {}
        parties = [int(link.get('href').split('/')[-1].split('.')[0])
                   for link in heading.xpath('./td/a[starts-with(@href,"/pokedex-xy/")]')]
        for row in table.xpath('./tr | ./tbody/tr'):
            columns = row.xpath('./td')
            if 'Level 50' in text(row):
                assert text(row).count('Level 50') == len(parties)
            if 'Attacks' in text(row):
                moves = [[slug(move) for move in cell.xpath('./a/text()')] for cell in columns]
            if 'Hold Item' in text(row):
                items = [slug(text(cell).split(':', 1)[1]) for cell in columns]
        assert len(parties) == len(moves) == len(items)
        for pokemon, attacks, item in zip(parties, moves, items):
            roster[pokemon] = (set(attacks), item)
        rosters[(trainer, course)] = roster
    assert len(rosters) == 8
    return rosters


retail = html.parse(sources / 'altissimo-Kalos-maison.html')
xy = serebii_rows('xy-battlemaison.shtml.html')
assert xy == serebii_rows('omegarubyalphasapphire-battlemaison.shtml.html')
print(' const gen6MaisonParties=[')
for trainer, battle_format in formats.items():
    wiki = html.parse(sources / f'{trainer}.html')
    tables = wiki.xpath('//table[./tbody/tr/th[contains(., "EVs")] or ./tr/th[contains(., "EVs")]]')
    assert len(tables) == 2
    for course, wiki_table in zip(('Normal', 'Super'), tables):
        compare, = retail.xpath(f'//caption[text()="Chatelaine {trainer} - {course} Course"]/parent::table')
        retail_rows = [list(map(text, row.xpath('./td')))
                       for row in compare.xpath('./tbody/tr[td[@class]]')]
        roster = []
        wiki_rows = [list(map(text, row.xpath('./td')))
                     for row in wiki_table.xpath('./tbody/tr | ./tr') if len(row.xpath('./td')) == 15]
        assert len(wiki_rows) == len(retail_rows)
        for row, reference in zip(wiki_rows, retail_rows):
            pokemon = int(row[0])
            name = species_names[str(pokemon)]
            item, attacks = slug(row[3]), list(map(slug, row[4:8]))
            nature, evs = slug(row[8]), [int(val) if val != '-' else 0 for val in row[9:]]
            assert len(attacks) == 4 and set(attacks) <= move_ids
            assert slug(row[2]) == slug(reference[1]) and nature == slug(reference[2])
            assert item == slug(reference[3]) and attacks == list(map(slug, reference[4:8]))
            stats = list(map(int, reference[8:]))
            assert len(stats) == 6 and len(evs) == 6 and sum(evs) <= 510
            serebii_moves, serebii_item = xy[trainer, course][pokemon]
            if name in serebii_differences:
                assert (set(attacks) - serebii_moves, serebii_moves - set(attacks),
                        item, serebii_item) == serebii_differences[name]
            else:
                assert set(attacks) == serebii_moves and item == serebii_item, (name, attacks, serebii_moves)
            roster.append({'name': name, 'level': 50, 'item': item, 'moves': attacks,
                           'nature': nature, 'evs': evs, 'stats': stats})
        print('  '+json.dumps([trainer, battle_format, course, roster], separators=(',', ':'))+',')
print(' ];')
