"""Cross-match machine numbers and move identifiers before adding location references."""
import html
import json
import re
import sys
from pathlib import Path

sources = Path(sys.argv[1])
root = Path(__file__).resolve().parents[2]
machines = json.loads((root / 'db74/machines.json').read_text())
groups = ('ruby-sapphire', 'firered-leafgreen', 'diamond-pearl', 'heartgold-soulsilver',
          'sun-moon', 'ultra-sun-ultra-moon', 'sword-shield',
          'brilliant-diamond-and-shining-pearl', 'scarlet-violet')
hm_groups = set(groups[:4])


def clean(value):
    value = re.sub(r'<br\s*/?>', ' · ', value, flags=re.I)
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', value)).split()).strip(' ·')


def machine_rows(source):
    for table in re.findall(r'<table\b[^>]*>(.*?)</table>', source, re.S):
        header = list(map(clean, re.findall(r'<th\b[^>]*>(.*?)</th>', table, re.S)))
        if len(header) < 8 or header[0] not in ('TM', 'TR') or header[-1] != 'Location':
            continue
        for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', table, re.S):
            fields = re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.S)
            if len(fields) != 8:
                continue
            move = re.search(r'href="/move/([a-z0-9-]+)"', fields[1])
            item = clean(fields[0])
            if move and item.isdigit():
                yield header[0].lower() + f'{int(item):02}', move[1], clean(fields[-1])


def hm_rows(source, group):
    section = re.search(r'<ol class="hm-list">(.*?)</ol>', source, re.S)
    assert section, group
    for i, li in enumerate(re.findall(r'<li>(.*?)</li>', section[1], re.S), 1):
        move = re.search(r'href="/move/([a-z0-9-]+)"', li)
        assert move, (group, i)
        detail = clean(li[li.find('</a>') + 4:]).lstrip(': ·')
        versions = {'ruby-sapphire': ('R/S:', 'Em:'), 'diamond-pearl': ('D/P:', 'Plat:')}.get(group)
        if versions and detail.startswith(versions[0]):
            detail = detail.split(versions[1], 1)[0].removeprefix(versions[0]).strip(' ·')
        yield f'hm{i:02}', move[1], detail


def paldea_dlc(source):
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', source, re.S):
        number = re.search(r'alt="TM(\d{3}) - ', row)
        if not number or not 172 <= int(number[1]) <= 229:
            continue
        fields = re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.S)
        if len(fields) != 11:
            continue
        move = re.sub(r'[^a-z0-9]+', '-', clean(fields[0]).lower())
        place = clean(re.sub(r'<sup\b[^>]*>.*?</sup>', '', fields[7], flags=re.S))
        lp, materials = clean(fields[8]), clean(fields[9])
        expansion = 'The Teal Mask' if int(number[1]) <= 201 else 'The Indigo Disk'
        if place and re.fullmatch(r'[\d,]+', lp) and materials:
            yield 'tm' + number[1], move, f'{place} · {expansion} · Craft: {lp} LP, {materials}'


locations, references = {}, {}
for group in groups:
    slug = group.replace('-and-', '-')
    references[group] = f'https://pokemondb.net/{slug}/tms'
    expected = {row['item']: row['move'] for row in machines[group]}
    rows = list(machine_rows((sources / f'{slug}-tms.html').read_text()))
    if group in hm_groups:
        rows += list(hm_rows((sources / f'{slug}-hms.html').read_text(), group))
    if group == 'scarlet-violet':
        rows = [row for row in rows if row[2]] + list(paldea_dlc((sources / 'scarlet-violet-dlc.html').read_text()))
    verified = {}
    for item, move, label in rows:
        if expected.get(item) != move or not label or label in ('—', 'N/A', 'None'):
            print(group, item, move, 'unverified', file=sys.stderr)
            continue
        if group == 'ruby-sapphire':
            label = re.sub(r'\s*\([^()]*in Emerald[^()]*\)', '', label)
            label = label.replace('defeat Wallace/Juan', 'defeat Wallace')
        verified[item] = label
    locations[group] = verified
    print(group, len(verified), len(expected), file=sys.stderr)
output = {'locations': locations, 'references': references}
print('/* DEV7.1 · Versioned machine locations. Rebuild with .github/v78/dev71-machine-locations.py. */')
print('window.takDexMachineLocationsV71='+json.dumps(output, ensure_ascii=False, separators=(',', ':'))+';')
