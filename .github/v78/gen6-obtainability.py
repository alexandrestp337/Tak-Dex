"""Cross-check documented 3DS transfer and version exclusivity against native families."""
import json
import re
import sys
from pathlib import Path

db = Path(__file__).resolve().parents[2] / 'db74'
sources, pkhex = map(Path, sys.argv[1:])
personal = pkhex / 'PKHeX.Core/Resources/byte/personal'
evolutions = {int(child): parent for child, (parent, _) in json.loads((db / 'gen6-evolutions.json').read_text()).items()}
additions = json.loads((db / 'oras-encounter-additions.json').read_text())
base_species = set(range(1, 722))
# The Serebii exclusives lists include Mega stones and Shellos/Gastrodon color forms.
form_only = {6, 150, 422, 423}
fossils = {138, 140, 142, 345, 347, 408, 410, 564, 566}
# The native trades/gifts below are documented independently of the wild pack.
fixed_trades = {83, 208, 280, 625}  # Farfetch'd, Steelix, Ralts, Bisharp.
fixed_hoenn = {222, 296, 300}
choice_fossils = {
    'X': {138, 140}, 'Y': {345, 347},
    'Omega Ruby': {138, 408, 564}, 'Alpha Sapphire': {140, 410, 566},
}


def read_area(file):
    return file.read_text(encoding='latin1').split('<main>', 1)[1].split('</main>', 1)[0]


def species_links(content):
    return {int(n) for n in re.findall(r'href="/pokedex-xy/(\d{3})\.shtml"', content)}


def family_start(species):
    while species in evolutions:
        species = evolutions[species]
    return species


def attainable(origins, personal_data, size):
    reached = set(origins)
    while True:
        more = {child for child, parent in evolutions.items() if parent in reached}
        for species in reached:
            breeding_groups = personal_data[species * size + 0x16:species * size + 0x18]
            if 13 not in breeding_groups and 15 not in breeding_groups:
                # Catching any breedable stage in its line provides the first stage,
                # with Ditto, an incense or a compatible parent as required.
                more.add(family_start(species))
                if species in {29, 32, 33, 34}:
                    more.update({29, 32})
                if species in {313, 314}:
                    more.update({313, 314})
        if more <= reached:
            return reached
        reached |= more


print(' const gen6TransferPairs={')
version_only = {}
for catalog, versions, retail_name, width in [
    ('xy', ('X', 'Y'), 'xy', 0x40),
    ('omegarubyalphasapphire', ('Omega Ruby', 'Alpha Sapphire'), 'ao', 0x50),
]:
    missing = species_links(read_area(sources / f'serebii-unobtainable-{catalog}.html'))
    data = (personal / f'personal_{retail_name}').read_bytes()
    main = read_area(sources / f'exclusives-{catalog}.html')
    opposite = [species_links(part) - form_only
                for part in re.split(r'<p><a name="(?:x|y|or|as)">', main)[1:]]
    assert len(opposite) == 2
    assert len(missing) == (125 if catalog == 'xy' else 242)
    for index, game in enumerate(versions):
        raw = json.loads((db / f'e-{game.lower().replace(" ", "-")}.json').read_text())
        rows = {int(n) for n, row in raw['entries'].items() if row}
        rows.update(map(int, additions.get(game, {})))
        rows |= fossils - choice_fossils[game]
        rows |= fixed_trades if catalog == 'xy' else fixed_hoenn
        local = attainable(rows & base_species, data, width)
        contrary = missing & local
        assert not contrary, (game, contrary)
        trade = opposite[1-index] - local
        version_only[game] = trade
        event_and_phione = {151, 251, 385, 489, 490, 491, 492, 493, 494, 647, 648, 649, 719, 720, 721}
        unknown = base_species - local - missing - trade - event_and_phione
        names = {i: name for i, name, *_ in raw['mons']}
        print(f'{game}: {len(local)} edition origins, {len(missing)} pair exclusions, '
              f'{len(trade)} opposite edition, {len(unknown)} unresolved', file=sys.stderr)
        if unknown:
            print('  unresolved: ' + ', '.join(names[n] for n in sorted(unknown)), file=sys.stderr)
    print(f'  {retail_name}:new Set({json.dumps(sorted(missing), separators=(",", ":"))}),')
print(' };')
print(' const gen6OppositeEdition={')
for game, ids in version_only.items():
    print(f'  {json.dumps(game)}:new Set({json.dumps(sorted(ids), separators=(",", ":"))}),')
print(' };')
