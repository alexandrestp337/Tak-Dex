"""Verify example Mythical distributions against edition-restricted Gen VI cards."""
import json
import struct
import sys
from pathlib import Path

repository = Path(__file__).resolve().parents[2]
names = json.loads((repository / 'db74/index.json').read_text())['species']
source = Path(sys.argv[1]) / 'PKHeX.Core/Resources/legality/mgdb/wc6full.pkl'
full = source.read_bytes()
assert len(full) % 0x310 == 0
species_levels = {
    151: 100, 251: 100, 385: 100, 490: 100, 491: 100, 492: 100, 493: 100,
    494: 100, 647: 100, 648: 100, 649: 100, 719: 50, 720: 50, 721: 70,
}
for species, level in species_levels.items():
    cards = []
    for offset in range(0, len(full), 0x310):
        card_start = offset + 0x208
        card = full[card_start:offset + 0x310]
        mask = full[offset]
        if card[0x51] != 0 or struct.unpack_from('<H', card, 0x82)[0] != species or card[0xD0] != level:
            continue
        if mask and mask & 0xF == mask:
            cards.append((struct.unpack_from('<H', card)[0], mask))
    assert all(any(mask & bit for _, mask in cards) for bit in (1, 2, 4, 8)), (species, level, cards)
    print(names[str(species)], level, sorted(set(cards)))
