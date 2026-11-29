"""Generate Gen VI Hidden Ability inheritance from retail slots and verified evolution conditions."""
import json
import re
import sys
from pathlib import Path

db = Path(__file__).resolve().parents[2] / 'db74'
resources = Path(sys.argv[1]) / 'PKHeX.Core/Resources'
abilities = (resources / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()
routes = json.loads((db / 'gen6-evolutions.json').read_text())
lookup = {}
for chunk in range(12):
    lookup.update(json.loads((db / f'p{chunk}.json').read_text()))


def hidden_slots(tag, width):
    data = (resources / f'byte/personal/personal_{tag}').read_bytes()
    assert len(data) % width == 0 and len(data) >= 722 * width
    result = {}
    for pokemon in range(1, 722):
        one, two, hidden = data[pokemon * width + 0x18:pokemon * width + 0x1B]
        if hidden and hidden not in (one, two):
            result[pokemon] = re.sub(r'[^a-z0-9]+', '-', abilities[hidden].lower().replace("'", '')).strip('-')
    return result


xy, oras = hidden_slots('xy', 0x40), hidden_slots('ao', 0x50)
reviewed = {}
for child_id, (parent, conditions) in routes.items():
    child = int(child_id)
    level = re.fullmatch(r'Level (\d+)\.', conditions[0]) if len(conditions) == 1 else None
    if child not in xy or parent not in xy or xy[child] != oras.get(child) or xy[parent] != oras.get(parent):
        continue
    requirement = int(level[1]) if level else conditions
    reviewed[lookup[child_id][0]] = [xy[child], lookup[str(parent)][0], xy[parent], requirement]

print(' const gen6HiddenEvolutionParents={')
for name, record in sorted(reviewed.items()):
    print('  ' + json.dumps(name) + ':' + json.dumps(record, separators=(',', ':')) + ',')
print(' };')
print(f'{len(reviewed)} edition-checked evolution links', file=sys.stderr)
