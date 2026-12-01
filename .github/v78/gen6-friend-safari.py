"""Emit the X/Y Hidden Ability acquisition table from reviewed Safari slots and XY personal data."""
import html
import json
import re
import sys
import unicodedata
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
article, pkhex = map(Path, sys.argv[1:3])
resources = pkhex / 'PKHeX.Core/Resources'
personal = (resources / 'byte/personal/personal_xy').read_bytes()
abilities = (resources / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()
assert len(personal) % 0x40 == 0 and len(personal) // 0x40 >= 722


def slug(value):
    value = unicodedata.normalize('NFKD', html.unescape(value)).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', value.lower().replace("'", '')).strip('-')


article_text = article.read_text()
safaris = {}
headings = list(re.finditer(r'id="([A-Za-z]+)-type_Safari"', article_text))
assert len(headings) == 18
for i, heading in enumerate(headings):
    end = headings[i + 1].start() if i + 1 < len(headings) else article_text.index('id="In_other_languages"', heading.end())
    section = article_text[heading.end():end]
    parts = re.split(r'>Slot ([123])\s*<', section)
    assert len(parts) == 7
    for slot, part in zip(parts[1::2], parts[2::2]):
        for name in re.findall(r'title="([^"]+) \(Pokémon\)"', part):
            safaris.setdefault(slug(name), set()).add((heading.group(1).lower(), int(slot)))


def available(version):
    pack = json.loads((repo / f'db74/e-{version}.json').read_text())
    for pokemon_id, name, *_ in pack['mons']:
        if pokemon_id > 721:
            continue
        for place, method, lo, hi, conditions in pack['entries'].get(str(pokemon_id), []):
            if place.startswith('friend-safari · ') and method == 'walk' and lo == hi == 30:
                slot = next((int(c[-1]) for c in conditions if re.fullmatch(r'friend-safari-slot-[123]', c)), None)
                yield pokemon_id, name, place.split(' · ')[1], slot


result = {}
both_editions = set(available('x')) & set(available('y'))
for pokemon_id, name, type_name, slot in sorted(both_editions, key=lambda entry: (entry[1], entry[2], entry[3])):
    if (type_name, slot) not in safaris.get(name, set()):
        continue
    first, second, hidden = personal[pokemon_id * 0x40 + 0x18:pokemon_id * 0x40 + 0x1B]
    if not hidden or hidden in (first, second):
        continue
    result.setdefault(name, [slug(abilities[hidden]), type_name.title(), slot])
print(' const kalosSafariHidden={')
for name, data in result.items():
    print(f'  {json.dumps(name)}:{json.dumps(data, separators=(",", ":"))},')
print(' };')
print(f'{len(result)} X/Y species with a distinct historical Hidden Ability and a matching Safari slot', file=sys.stderr)
