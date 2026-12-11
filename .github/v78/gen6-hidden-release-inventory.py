"""Compare the published Gen VI Hidden Ability release inventory to retail base slots."""
from collections import defaultdict
import gzip
import json
from pathlib import Path
import re
import sys
import unicodedata

from lxml import html

source = Path(sys.argv[1])
assets = Path(sys.argv[2]) / 'PKHeX.Core/Resources'
root = Path(__file__).resolve().parents[2]
species = json.loads((root / 'db74/index.json').read_text())['species']
abilities = (assets / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()


def key(value):
    value = unicodedata.normalize('NFKD', value).lower().replace("'", '')
    return re.sub(r'[^a-z0-9]+', '-', value).strip('-')


document = html.fromstring(gzip.decompress(source.read_bytes()) if source.suffix == '.gz' else source.read_bytes())
published = defaultdict(list)
for table in document.xpath('//table'):
    rows = table.xpath('./tr | ./tbody/tr')
    if not rows or ' '.join(rows[0].text_content().split()) != '# Pokémon Method of obtaining Ability 1 Ability 2 Hidden':
        continue
    for row in rows[1:]:
        cells = [' '.join(c.text_content().split()) for c in row.xpath('./td')]
        if len(cells) == 7 and cells[0].isdigit():
            published[int(cells[0])].append((key(cells[-1]), cells[3]))
assert len(published) > 600

result = {}
for tag, width in [('xy', 0x40), ('ao', 0x50)]:
    personal = (assets / ('byte/personal/personal_'+tag)).read_bytes()
    eligible = {}
    for id in range(1, 722):
        first, second, hidden = personal[id*width+0x18:id*width+0x1b]
        if hidden not in (0, first, second):
            eligible[id] = key(abilities[hidden])
    released = {id: [method for ability, method in published[id] if ability == hidden]
                for id, hidden in eligible.items()}
    released = {id: rows for id, rows in released.items() if rows}
    result[tag] = {
        'catalogWithDistinctBaseSlot': len(eligible),
        'publishedReleaseMatches': len(released),
        'withoutMatchingPublishedRelease': [species[str(id)] for id in eligible if id not in released],
        'transportOnlyMethodRows': [species[str(id)] for id, methods in released.items()
                                    if all(method == 'Poké Transporter' for method in methods)],
    }
print(json.dumps(result, ensure_ascii=False, indent=2))
