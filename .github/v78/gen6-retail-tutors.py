"""Compare Gen VI tutor locations and BP costs against two reference pages."""
import json
import re
import subprocess
import sys
from pathlib import Path

from lxml import html


def cells(row):
    return [' '.join(cell.text_content().split()) for cell in row.xpath('./td')]


def slug(move):
    return re.sub(r'[^a-z0-9]+', '-', move.lower()).strip('-')


def records(table, battle_resort=False):
    output = []
    for row in table.xpath('.//tr'):
        record = cells(row)
        if len(record) != 4:
            continue
        move, _, _, value = record
        if battle_resort:
            match = re.fullmatch(r'(\d+)\s*BP', value)
            if match:
                output.append([slug(move), 'Battle Resort', match[1] + ' BP'])
        elif value != 'Location':
            output.append([slug(move), value, 'Free'])
    return output


sources = Path(sys.argv[1])
tutors = html.parse(sources / 'Move_Tutor.html')
siblings = tutors.xpath('//*[@id="Generation_VI"]/parent::*/following-sibling::*')
tables = []
for sibling in siblings:
    if sibling.tag == 'h2':
        break
    if sibling.tag == 'table':
        tables.append(sibling)
kalos, hoenn, resort = tables
resort_rows = records(resort, battle_resort=True)
alternate = html.parse(sources / 'serebii-oras-tutors.html')
prices = []
for row in alternate.xpath('//tr'):
    fields = cells(row)
    if len(fields) == 8 and re.fullmatch(r'\d+ BP', fields[-1]):
        prices.append([slug(fields[0]), 'Battle Resort', fields[-1]])
assert len(resort_rows) == 60 and sorted(resort_rows) == sorted(prices)

runtime = Path(__file__).resolve().parents[2] / 'tutor-locations.js'
read_runtime = """
const assembly=process.argv[1];
global.window={};
require(assembly);
const tutors=window.takDexTutorV73;
const games=JSON.parse(process.argv[2]);
const result=Object.fromEntries(Object.entries(games).map(([game,places])=>[game,{
 count:tutors.inventory(game),
 rows:places.flatMap(place=>tutors.at(game,place).map(row=>[row.move,row.place,row.cost]))
}]));
console.log(JSON.stringify(result));
"""
expected = {'X': records(kalos), 'Y': records(kalos),
            'Omega Ruby': records(hoenn) + resort_rows,
            'Alpha Sapphire': records(hoenn) + resort_rows}
places = {game: sorted({row[1] for row in rows}) for game, rows in expected.items()}
actual = json.loads(subprocess.check_output(
    ['node', '-e', read_runtime, str(runtime), json.dumps(places)], text=True))
for game, expected_rows in expected.items():
    assert actual[game]['count'] == len(expected_rows)
    assert sorted(actual[game]['rows']) == sorted(expected_rows), game
    print(f'{game}: {len(expected_rows)} tutor records match places and costs')
