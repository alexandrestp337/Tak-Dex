"""Match Gen VI article parties to edition-specific reference exports and retail move tables."""
import json
import re
import struct
import unicodedata
from collections import defaultdict
from pathlib import Path


def name_key(value):
    text = unicodedata.normalize('NFKD', value.replace('♀', ' female ').replace('♂', ' male '))
    text = text.encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', text).strip('-')


def load_export(folder, pattern):
    file, = folder.glob(pattern)
    assignment = file.read_text().split(' = ', 2)[2].strip().removesuffix(';')
    return json.loads(assignment)['trainers']


def reference_party_key(trainer, ordered=False):
    members = [(row['speciesId'], row['level']) for row in trainer['party']]
    return tuple(members if ordered else sorted(members))


def index_parties(trainers):
    by_party = defaultdict(list)
    for trainer in trainers:
        if trainer['party']:
            by_party[(name_key(trainer['fullDisplayName']), reference_party_key(trainer))].append(trainer)
    return by_party


class TrainerReferences:
    """Keep only fields that agree across the two edition exports and retail reference tables."""

    patterns = {
        'X': ('pokemon_x_europe*', 'xy', 0x40),
        'Y': ('pokemon_y_europe*', 'xy', 0x40),
        'Omega Ruby': ('pokemon_omega_ruby_europe*', 'ao', 0x50),
        'Alpha Sapphire': ('pokemon_alpha_sapphire_europe*', 'ao', 0x50),
    }

    def __init__(self, export_folder, pkhex, db):
        indexes = json.loads((db / 'index.json').read_text())
        self.moves = indexes['moves']
        self.species = {}
        for chunk in [*range(12), 156, 157]:
            rows = json.loads((db / f'p{chunk}.json').read_text())
            self.species.update({row[0]: row[1] for row in rows.values()})
        self.species.update({'pyroar-female': 668, 'pumpkaboo': 710, 'gourgeist': 711})
        resources = Path(pkhex) / 'PKHeX.Core/Resources'
        self.abilities = (resources / 'text/other/en/text_Abilities_en.txt').read_text(encoding='utf-8-sig').splitlines()
        self.references = {}
        self.personal = {}
        self.learnsets = {}
        for game, (pattern, tag, size) in self.patterns.items():
            self.references[game] = index_parties(load_export(Path(export_folder), pattern))
            if tag in self.learnsets:
                continue
            self.personal[tag] = ((resources / f'byte/personal/personal_{tag}').read_bytes(), size)
            data = (resources / f'byte/levelup/lvlmove_{tag}.pkl').read_bytes()
            count, = struct.unpack_from('<H', data, 2)
            offsets = struct.unpack_from(f'<{count + 1}H', data, 4)
            self.learnsets[tag] = [self.decode_learnset(data[start:end]) for start, end in zip(offsets, offsets[1:])]

    @staticmethod
    def decode_learnset(entry):
        count = len(entry) // 3
        moves = struct.unpack_from(f'<{count}H', entry)
        return list(zip(moves, entry[count * 2:]))

    def personal_index(self, tag, species, form):
        table, size = self.personal[tag]
        base, = struct.unpack_from('<H', table, species * size + 0x1C)
        return base + form - 1 if form > 0 and base else species

    def at_level(self, tag, index, level):
        moves = []
        for move, learned in self.learnsets[tag][index]:
            if 0 < learned <= level:
                if move in moves:
                    moves.remove(move)
                moves = (moves + [move])[-4:]
        return moves

    def battle_fields(self, game, mon):
        _, tag, size = self.patterns[game]
        index = self.personal_index(tag, mon['speciesId'], mon['formId'])
        table, _ = self.personal[tag]
        ids = mon['movesetIds']
        source = mon['movesSource']
        if source != 'explicit' and ids != self.at_level(tag, index, mon['level']):
            ids = []
        moves = [self.moves[str(move)] for move in ids if str(move) in self.moves]
        abilities = table[index * size + 0x18:index * size + 0x1B]
        choice = mon['abilityChoice']
        chosen = abilities[choice - 1] if choice in (1, 2, 3) else (abilities[0] if abilities[0] == abilities[1] else 0)
        exact = chosen and mon['abilityIds'] == [chosen]
        ability = name_key(self.abilities[chosen]) if exact else ''
        return ability, moves

    @staticmethod
    def resolved_form(name, mon):
        if name in ('pumpkaboo', 'gourgeist'):
            form = ('average', 'small', 'large', 'super')[mon['formId']]
            return name + '-' + form
        return name

    def verified_fields(self, game, party, trainer):
        names_by_slot = defaultdict(list)
        for row in party:
            names_by_slot[(self.species[row[0]], row[1])].append(row)
        team = []
        for mon in trainer['party']:
            name, level, _, item, _ = names_by_slot[(mon['speciesId'], mon['level'])].pop(0)
            if name == 'pyroar-female' and mon['sex'] != 'Female':
                return None
            if name_key(mon['heldItem']) != item:
                return None
            ability, moves = self.battle_fields(game, mon)
            row = [self.resolved_form(name, mon), level, ability, item, moves]
            if name == 'pyroar-female':
                row.append(668)
            team.append(row)
        return team

    def verify(self, names, party, games):
        # Location articles establish the battle placement. The exports match a
        # trainer only when the same name and all species/levels agree.
        key = tuple(sorted((self.species[row[0]], row[1]) for row in party))
        order = tuple((self.species[row[0]], row[1]) for row in party)
        teams = []
        for game in games:
            matches = {trainer['trainerId']: trainer for name in names
                       for trainer in self.references[game].get((name_key(name), key), [])}
            if len(matches) > 1:
                ordered = {i: trainer for i, trainer in matches.items()
                           if reference_party_key(trainer, ordered=True) == order}
                matches = ordered or matches
            fields = [self.verified_fields(game, party, trainer) for trainer in matches.values()]
            if not fields or not fields[0] or any(team != fields[0] for team in fields):
                return None
            teams.append(fields[0])
        return teams[0] if all(team == teams[0] for team in teams) else None
