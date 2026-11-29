"""Extract sourced single-battle teams from the Gen VI region articles."""
import json
import re
import sys
import unicodedata
from pathlib import Path

from lxml import html


def plain(node):
    return ' '.join(node.text_content().split())


def slug(name):
    name = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


def pokemon(cell, known_species):
    pokemon_links = cell.xpath('.//a[contains(@title, " (Pokémon)")]')
    assert len(pokemon_links) == 1, plain(cell)
    name = slug(plain(pokemon_links[0]))
    text = plain(cell)
    if name in ('pyroar', 'meowstic', 'jellicent'):
        if '♀' in text:
            name += '-female'
        elif '♂' in text:
            name += '-male'
    if name == 'basculin' and 'Striped Form' in text:
        name += '-red-striped' if 'Red-Striped Form' in text else '-blue-striped'
    level = int(re.search(r'Lv\.\s*(\d+)', text)[1])
    assert 1 <= level <= 100
    if name not in known_species:
        return None
    item = plain(cell.xpath('.//td[@colspan="2"]/small')[0])
    return [name, level, '', '' if item == 'No item' else slug(item), []]


def selected_table(document, game, number):
    headings = document.xpath('//*[@id="Trainers"]/parent::*')
    if not headings:
        return None
    heading, = headings
    heading_level = int(heading.tag[1])
    if game == 'Hoenn':
        for node in heading.itersiblings():
            if re.fullmatch(r'h[2-6]', node.tag) and int(node.tag[1]) <= heading_level:
                break
            if node.tag in ('h3', 'h4') and plain(node) == 'Pokémon Omega Ruby and Alpha Sapphire':
                heading = node
                heading_level = int(node.tag[1])
                break
        else:
            raise AssertionError('Missing Hoenn edition heading')
    for node in heading.itersiblings():
        if re.fullmatch(r'h[2-6]', node.tag) and int(node.tag[1]) <= heading_level:
            break
        if node.tag == 'table' and plain(node.xpath('.//tr[1]')[0]).startswith('Trainer Pokémon'):
            return node
    raise AssertionError(f'Missing party table for {game} Route {number}')


def location_records(filename, game, number, known_species):
    document = html.parse(filename)
    table = selected_table(document, game, number)
    if table is None:
        return {}, []
    result = {}
    skipped = []
    section = ''
    requirement = ''
    rows = iter(table.xpath('./tr | ./tbody/tr'))
    for row in rows:
        group = row.xpath('./th[@colspan="2"]')
        if group:
            label = plain(group[0])
            if label:
                section = label.split()[0] if number == 104 and label in ('South section', 'North section') else ''
                requirement = '' if section or label == 'Rematch' else label
            continue
        cols = row.xpath('./td')
        if len(cols) != 2 or not cols[0].get('rowspan'):
            continue
        name = plain(cols[0].xpath('.//td/b[1]')[0])
        team = [pokemon(cols[1], known_species)]
        for _ in range(int(cols[0].get('rowspan')) - 1):
            member, = next(rows).xpath('./td')
            team.append(pokemon(member, known_species))
        if '&' in name or 'Double Battle' in requirement or 'Triple Battle' in requirement:
            skipped.append((name, 'non-singles'))
            continue
        if any(member is None for member in team):
            skipped.append((name, 'unindexed species or form'))
            continue
        note = next((plain(n) for n in cols[0].xpath('.//small') if plain(n).startswith(('After ', 'Requires '))), '')
        conditions = [value for value in [note, requirement] if value]
        if name.startswith('Sky Trainer'):
            conditions.append('Sky Battle · Requires an eligible Pokémon.')
        elif game == 'Hoenn' and number == 103:
            conditions.append('Eastern side · Requires Surf.')
        if name == 'Team Flare Grunt':
            name += ' (' + team[0][0].replace('-', ' ').title() + ')'
        place = f'Route {number}'
        label_place = place + (' ' + section if section else '')
        if number == 104 and section == 'South':
            place = label_place
        if section:
            conditions.append(section + ' section')
        if note.startswith('After '):
            name += ' (' + note[0].lower() + note[1:] + ')'
        key = name + ' · ' + label_place
        assert key not in result, (filename, key)
        result[key] = {'place': place, 'condition': ' · '.join(conditions), 'party': team}
    return result, skipped


repo = Path(__file__).resolve().parents[2]
source = Path(sys.argv[1])
species = json.loads((repo / 'db74/index.json').read_text())['pokemon']
result = {}
for game, route_prefix, numbers in [
    ('Kalos', 'Kalos', range(1, 23)),
    ('Hoenn', 'Hoenn', range(101, 135)),
]:
    region_records = {}
    for number in numbers:
        rows, skipped = location_records(source / f'{route_prefix}_Route_{number}.html', game, number, species)
        print(f'{game} Route {number}: {len(rows)} rosters, omitted {skipped}', file=sys.stderr)
        region_records.update(rows)
    result[game] = region_records

encode = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
print('// Gen VI route battle references. Generated by .github/v78/gen6-route-trainers.py.')
print('window.takDexGen6RouteTrainers={')
for region, records in result.items():
    print(f' {encode(region)}:{{')
    for name, record in records.items():
        print(f'  {encode(name)}:{encode(record)},')
    print(' },')
print('};')
