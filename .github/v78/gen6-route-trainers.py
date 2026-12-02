"""Extract sourced trainer teams from the Gen VI region articles."""
import json
import re
import sys
import unicodedata
from pathlib import Path

from lxml import html
from gen6_trainer_reference import TrainerReferences, name_key

# Both regional exports and Pokéarth agree on these two levels.
LEVEL_CORRECTIONS = {
    ('Hoenn', 109, 'Swimmer ♂ David', 'corphish'): 24,
    ('Hoenn', 133, 'Swimmer ♂ Franklin', 'whiscash'): 38,
}
ITEM_CORRECTIONS = {
    ('Sootopolis Gym', 'Poké Fan Marissa', 'azumarill'): 'oran-berry',
}

def plain(node):
    return ' '.join(node.text_content().split())


def slug(name):
    name = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


def pokemon(cell, known_species):
    pokemon_links = cell.xpath('.//a[contains(@title, " (Pokémon)")]')
    assert len(pokemon_links) == 1, plain(cell)
    name = slug(plain(pokemon_links[0]))
    if name == 'darmanitan':
        name += '-standard'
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
    if name not in known_species and name not in ('pyroar-female', 'pumpkaboo', 'gourgeist'):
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


def location_records(filename, game, number, known_species, references):
    document = html.parse(filename)
    table = selected_table(document, game, number)
    if table is None:
        return {}, []
    return table_records(table, game, f'Route {number}', f'Route {number}', known_species, references, number=number)


def table_records(table, game, map_place, label_place, known_species, references, *, number=None, area='', table_edition=''):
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
        trainer = cols[0].xpath('.//td/b[1]')[0]
        name = plain(trainer)
        version_markers = trainer.xpath('.//sup')
        edition = table_edition
        if version_markers:
            marker, = map(plain, version_markers)
            marked_edition = {'OR': 'Omega Ruby', 'AS': 'Alpha Sapphire'}[marker]
            assert not edition or marked_edition == edition
            edition = marked_edition
            assert name.endswith(marker)
            name = name.removesuffix(marker).strip()
        team = [pokemon(cols[1], known_species)]
        for _ in range(int(cols[0].get('rowspan')) - 1):
            member, = next(rows).xpath('./td')
            team.append(pokemon(member, known_species))
        battle_format = 'Triple' if 'Triple Battle' in requirement else (
            'Double' if '&' in name or 'Double Battle' in requirement else '')
        if any(member is None for member in team):
            skipped.append((name, 'unindexed species or form'))
            continue
        for member in team:
            corrected = LEVEL_CORRECTIONS.get((game, number, name, member[0]))
            if (label_place, name, member[0], member[1]) == (
                    'Sea Mauville', 'Mysterious Sisters Scall & Ion', 'gardevoir', 45):
                corrected = 44
            if corrected:
                member[1] = corrected
            item = ITEM_CORRECTIONS.get((label_place, name, member[0]))
            if item:
                member[3] = item
        note = next((plain(n) for n in cols[0].xpath('.//small') if plain(n).startswith(('After ', 'Requires '))), '')
        conditions = [value for value in [area, note, requirement] if value]
        if battle_format and battle_format + ' Battle' not in requirement:
            conditions.insert(0, battle_format + ' Battle')
        if name.startswith('Sky Trainer'):
            conditions.append('Sky Battle · Requires an eligible Pokémon.')
        elif game == 'Hoenn' and number == 103:
            conditions.append('Eastern side · Requires Surf.')
        if name == 'Team Flare Grunt' and number is not None:
            name += ' (' + team[0][0].replace('-', ' ').title() + ')'
        elif re.fullmatch('Team (Flare|Magma|Aqua) (Grunt|Admin)', name):
            label = ' / '.join(member[0].replace('-', ' ').title() + f' Lv. {member[1]}' for member in team)
            name += f' ({label})'
        if references:
            games = [edition] if edition else ['X', 'Y'] if game == 'Kalos' else ['Omega Ruby', 'Alpha Sapphire']
            names = [name.split(' (')[0], name]
            team = references.verify(names, team, games) or team
        if any(member[0] not in known_species and len(member) < 6 for member in team):
            skipped.append((name, 'unindexed species or form'))
            continue
        place = map_place
        destination = label_place + (' ' + section if section else '')
        if number == 104 and section == 'South':
            place = destination
        if section:
            conditions.append(section + ' section')
        if note.startswith('After '):
            name += ' (' + note[0].lower() + note[1:] + ')'
        key = name + (f' ({edition})' if edition else '') + ' · ' + destination + (' · ' + area if area else '')
        assert key not in result, (label_place, key)
        result[key] = {'place': place, 'condition': ' · '.join(conditions), 'party': team}
        if edition:
            result[key]['edition'] = edition
        if battle_format:
            result[key]['format'] = battle_format
    return result, skipped


def interior_records(filename, game, label, map_place, known_species, references):
    document = html.parse(filename)
    heading, = document.xpath('//*[@id="Trainers"]/parent::*')
    level = int(heading.tag[1])
    active = game == 'Kalos' or label == 'Sea Mauville'
    edition = ''
    area = ''
    site = {}
    skipped = []
    edition_names = {
        'Pokémon X and Y': '',
        'Pokémon Omega Ruby and Alpha Sapphire': '',
        'Pokémon Omega Ruby': 'Omega Ruby',
        'Pokémon Alpha Sapphire': 'Alpha Sapphire',
    }
    for node in heading.itersiblings():
        if re.fullmatch(r'h[2-6]', node.tag):
            if int(node.tag[1]) <= level:
                break
            subtitle = plain(node)
            if subtitle.startswith('Pokémon '):
                active = subtitle in edition_names
                edition = edition_names.get(subtitle, '')
                area = ''
            else:
                area = subtitle
        if active and node.tag == 'table' and plain(node.xpath('.//tr[1]')[0]).startswith('Trainer Pokémon'):
            parties, ignored = table_records(node, game, map_place, label, known_species, references,
                                             area=area, table_edition=edition)
            assert not site.keys() & parties.keys(), (label, site.keys() & parties.keys())
            site.update(parties)
            skipped.extend(ignored)
    return site, skipped


INTERIORS = {
    'Kalos': [
        ('Santalune_Forest', 'Santalune Forest', 'Santalune Forest'),
        ('Connecting_Cave', 'Connecting Cave', 'Connecting Cave'),
        ('Glittering_Cave', 'Glittering Cave', 'Glittering Cave'),
        ('Reflection_Cave', 'Reflection Cave', 'Reflection Cave'),
        ('Azure_Bay', 'Azure Bay', 'Azure Bay'),
        ('Frost_Cavern', 'Frost Cavern', 'Frost Cavern'),
        ('Lost_Hotel', 'Lost Hotel', 'Lost Hotel'),
        ('Kalos_Power_Plant', 'Kalos Power Plant', 'Kalos Power Plant'),
        ('Pok%C3%A9_Ball_Factory', 'Poké Ball Factory', 'Poké Ball Factory'),
        ('Lysandre_Labs', 'Lysandre Labs', 'Lumiose City'),
        ('Team_Flare_Secret_HQ', 'Team Flare Secret HQ', 'Geosenge Town'),
        ('Terminus_Cave', 'Terminus Cave', 'Terminus Cave'),
        ('Victory_Road_(Kalos)', 'Victory Road', 'Victory Road'),
        *((city + '_Gym', city + ' Gym', city + ' Gym') for city in
          ('Santalune', 'Cyllage', 'Shalour', 'Coumarine', 'Lumiose', 'Laverre', 'Anistar', 'Snowbelle')),
    ],
    'Hoenn': [
        ('Petalburg_Woods', 'Petalburg Woods', 'Petalburg Woods'),
        ('Rusturf_Tunnel', 'Rusturf Tunnel', 'Rusturf Tunnel'),
        ('Granite_Cave', 'Granite Cave', 'Granite Cave'),
        ('Mt._Chimney', 'Mt. Chimney', 'Mt. Chimney'),
        ('Jagged_Pass', 'Jagged Pass', 'Jagged Pass'),
        ('Mt._Pyre', 'Mt. Pyre', 'Mt. Pyre'),
        ('Weather_Institute', 'Weather Institute', 'Route 119'),
        ('Team_Magma_Hideout', 'Team Magma Hideout', 'Lilycove Hideout'),
        ('Team_Aqua_Hideout', 'Team Aqua Hideout', 'Lilycove Hideout'),
        ('Seafloor_Cavern', 'Seafloor Cavern', 'Route 128'),
        ('Mossdeep_Space_Center', 'Mossdeep Space Center', 'Mossdeep City'),
        ('Meteor_Falls', 'Meteor Falls', 'Meteor Falls'),
        ('Sea_Mauville', 'Sea Mauville', 'Sea Mauville'),
        ('Victory_Road_(Hoenn)', 'Victory Road', 'Victory Road'),
        *((city + '_Gym', city + ' Gym', city + ' Gym') for city in
          ('Rustboro', 'Dewford', 'Mauville', 'Lavaridge', 'Petalburg', 'Fortree', 'Mossdeep', 'Sootopolis')),
    ],
}


def gabby_ty_records(source, references):
    document = html.parse(source / 'Gabby_and_Ty.html')
    region, = document.xpath('//*[@id="Pokémon_Omega_Ruby_and_Alpha_Sapphire"]/parent::*')
    results = {}
    labels = ('First battle', 'After the Balance Badge', 'After the Feather Badge',
              'After the Mind Badge', 'After the Rain Badge', 'After the Hall of Fame')
    headings = []
    for node in region.itersiblings():
        if node.tag in ('h2', 'h3', 'h4'):
            break
        if node.tag == 'h5':
            headings.append(node)
    assert len(headings) == len(labels)
    name = 'Interviewers Gabby & Ty'
    for index, (heading, label) in enumerate(zip(headings, labels)):
        box, = heading.xpath('following-sibling::div[@class="partycontainer"][1]')
        team = []
        for member in box.xpath('.//div[@class="PKMNcontainer"]'):
            detail, = member.xpath('.//div[contains(@class,"PKMNnamebox")]')
            species = slug(plain(detail.xpath('.//b/a')[0]))
            level = int(re.search(r'Lv\.\s*(\d+)', plain(detail))[1])
            team.append([species, level, '', '', []])
        assert len(team) == 2
        if references:
            team = references.verify([name], team, ['Omega Ruby', 'Alpha Sapphire'])
            assert team and all(mon[4] for mon in team), label
        landmarks = [('Route 111', 'Use Rock Smash after the Dynamo Badge. They stand north of the rocks.')]
        if index:
            landmarks.extend([('Route 118', 'On the east bank. Bring Surf.'),
                              ('Route 120', 'Near the bend where the trail turns south through the long grass.')])
        for place, access in landmarks:
            rotation = 'Give the interview after each battle to move them through Routes 111, 118 and 120.'
            condition = ' · '.join(('Double Battle', label, access, rotation))
            key = name + ' (' + label + ') · ' + place
            results[key] = {'place': place, 'format': 'Double', 'condition': condition, 'party': team}
    return results


def essentia_records(source, references):
    """Match the eight Looker cases/rematch to the independent X and Y exports."""
    document = html.parse(source / 'Emma.html')
    heading, = document.xpath('//*[@id="Pokémon_X_and_Y_3"]/parent::*')
    party_boxes = []
    for node in heading.itersiblings():
        if node.tag in ('h2', 'h3', 'h4'):
            break
        party_boxes.extend(node.xpath('self::div[contains(concat(" ", @class, " "), " partybox ")] | '
                                      './/div[contains(concat(" ", @class, " "), " partybox ")]'))
    assert len(party_boxes) == 8
    names = ('Suspicious Woman', 'Suspicious Child', 'Suspicious Lady', *('Pokémon Trainer Essentia',)*5)
    labels = ('First battle', 'Second battle', 'Third battle', 'Fourth battle',
              'Fifth battle', 'Sixth battle', 'Seventh battle', 'Rematch')
    locations = ('Lumiose City',)*3 + ('Lysandre Labs',)*4 + ('Looker Bureau',)
    result = {}
    for box, name, label, location in zip(party_boxes, names, labels, locations):
        assert plain(box.xpath('preceding::h5[1]')[0]) == label
        assert plain(box.xpath('.//div[contains(@class,"partylocation")]')[0]) == location
        party = []
        for title in box.xpath('.//div[contains(@class,"PKMNnamebox")]'):
            species = slug(plain(title.xpath('./b/a')[0]))
            if species == 'jellicent':
                assert '♂' in plain(title)
                species = 'jellicent-male'
            level = int(re.search(r'Lv\.\s*(\d+)', plain(title))[1])
            held = title.xpath('ancestor::div[contains(concat(" ", @class, " "), " PKMNbox ")][1]'
                               '//div[contains(@class,"PKMNheld")]')
            assert len(held) == 1 and plain(held[0]) == 'None'
            party.append([species, level, '', '', []])
        team = references.verify([name], party, ['X', 'Y'])
        assert team and all(row[2] and row[4] for row in team), (name, location, label)
        ordinal = label.lower()
        note = ('Tuesday, Thursday or Saturday after completing the Looker cases.'
                if label == 'Rematch' else 'Postgame Looker cases · ' + label + '.')
        result[f'Essentia · {location} · {ordinal}'] = {'place': 'Lumiose City',
            'condition': ' · '.join((location, note)) if location != 'Lumiose City' else note, 'party': team}
    return result


def southern_island_records(references):
    """The two opposing trainers have separate retail IDs in the same Multi Battle."""
    records = {}
    for game, admin, grunt, party in [
        ('Omega Ruby', 'Magma Admin Courtney', 'Team Magma Grunt',
         [['camerupt',31,'solid-rock','',[]], ['koffing',29,'levitate','',[]]]),
        ('Alpha Sapphire', 'Aqua Admin Matt', 'Team Aqua Grunt',
         [['sharpedo',31,'rough-skin','',[]], ['grimer',29,'stench','',[]]]),
    ]:
        team = []
        for name, member in zip((admin, grunt), party):
            key = ((references.species[member[0]], member[1]),)
            rows = references.references[game][(name_key(name), key)]
            assert len(rows) == 1 and rows[0]['battleType'] == 1, (game, name)
            verified = references.verify([name], [member], [game])
            assert verified and verified[0][4], (game, name)
            # The location article specifies an ability when the raw slot has no fixed selection.
            assert not verified[0][2] or verified[0][2] == member[2], (game, name)
            verified[0][2] = member[2]
            team.extend(verified)
        records[f'{admin} & {grunt} · Southern Island'] = {
            'place': 'Southern Island', 'edition': game, 'format': 'Multi',
            'condition': 'Multi Battle alongside Steven and his Lv. 35 Metang. Meet Steven east of Route 118 after obtaining Surf.',
            'party': team}
    return records


def scripted_partner_records(references):
    """Map only grouped occurrences established by the location articles."""
    result = {'Kalos': {}, 'Hoenn': {}}
    edition_rows = (
        (('X', 'Y'), 'Team Flare Grunts · Glittering Cave', 'Glittering Cave', (108, 111),
         ('scraggy', 'croagunk'), 'Multi Battle with Calem or Serena against the final two grunts.'),
        (('X', 'Y'), 'Tierno & Trevor · Route 7', 'Route 7', (438, 439),
         ('corphish', 'pikachu', 'flabebe'), 'Multi Battle with Calem or Serena after clearing Snorlax.'),
        (('X', 'Y'), 'Celosia & Bryony · Poké Ball Factory', 'Poké Ball Factory', (348, 350),
         ('manectric', 'liepard'), 'Multi Battle with Calem or Serena during the Team Flare factory raid.'),
        (('X', 'Y'), 'Team Flare Admin & Grunt · Secret HQ · First battle', 'Geosenge Town', (470, 611),
         ('toxicroak', 'liepard'), 'Multi Battle with Calem or Serena in the Team Flare Secret HQ walkway · first battle.'),
        (('X', 'Y'), 'Team Flare Admin & Grunt · Secret HQ · Second battle', 'Geosenge Town', (476, 612),
         ('manectric', 'mightyena'), 'Multi Battle with Calem or Serena in the Team Flare Secret HQ walkway · second battle.'),
        (('X', 'Y'), 'Team Flare Admin & Grunt · Secret HQ · Third battle', 'Geosenge Town', (472, 610),
         ('houndoom', 'scrafty'), 'Multi Battle with Calem or Serena in the Team Flare Secret HQ walkway · third battle.'),
        (('Omega Ruby',), 'Tabitha & Team Magma Grunt · Meteor Falls', 'Meteor Falls', (691, 902),
         ('mightyena', 'numel', 'koffing'), 'Multi Battle with Brendan or May while rescuing Professor Cozmo.'),
        (('Alpha Sapphire',), 'Shelly & Team Aqua Grunt · Meteor Falls', 'Meteor Falls', (688, 903),
         ('mightyena', 'carvanha', 'grimer'), 'Multi Battle with Brendan or May while rescuing Professor Cozmo.'),
        (('Omega Ruby',), 'Courtney & Team Magma Grunt · Mossdeep Space Center', 'Mossdeep City', (698, 901),
         ('camerupt', 'mightyena', 'weezing'), 'Multi Battle with Steven in the Space Center during the Delta Episode.'),
        (('Alpha Sapphire',), 'Matt & Team Aqua Grunt · Mossdeep Space Center', 'Mossdeep City', (687, 905),
         ('sharpedo', 'mightyena', 'muk'), 'Multi Battle with Steven in the Space Center during the Delta Episode.'),
    )
    by_id = {game: {row['trainerId']: row for members in groups.values() for row in members}
             for game, groups in references.references.items()}
    for games, title, place, trainer_ids, species, condition in edition_rows:
        editions = []
        for game in games:
            trainers = [by_id[game][id] for id in trainer_ids]
            assert all(row['battleType'] == 1 for row in trainers), title
            raw = [member for trainer in trainers for member in trainer['party']]
            assert [references.species[name] for name in species] == [m['speciesId'] for m in raw], title
            party = []
            for name, member in zip(species, raw):
                ability, moves = references.battle_fields(game, member)
                assert moves, (title, name)
                party.append([name, member['level'], ability, name_key(member['heldItem']), moves])
            editions.append(party)
        assert all(party == editions[0] for party in editions), title
        region = 'Kalos' if len(games) == 2 else 'Hoenn'
        record = {'place': place, 'format': 'Multi', 'condition': condition, 'party': editions[0]}
        if region == 'Hoenn':
            record['edition'] = games[0]
        result[region][title] = record
    return result


def chateau_records(references):
    """The published fixed leader rematches without a challenge writ."""
    result = {}
    by_id = {game: {row['trainerId']: row for members in references.references[game].values() for row in members}
             for game in ('X', 'Y')}
    cases = [range(254, 262), (*range(262, 269), 279), (272, 273, 274, 275), (277,)]
    for trainer_ids, level, requirement in zip(cases, (40, 50, 55, 60), (
        'Before the Hall of Fame; reach Marquis or Marchioness and defeat this Gym Leader in the story.',
        'After the Hall of Fame; reach Marquis or Marchioness and defeat this Gym Leader in the story.',
        'After defeating this Elite Four member; reach Duke or Duchess.',
        'After defeating Diantha in the League; reach Grand Duke or Grand Duchess.',
    )):
        for id in trainer_ids:
            parties = []
            name = by_id['X'][id]['fullDisplayName']
            for game in ('X', 'Y'):
                row = by_id[game][id]
                assert row['fullDisplayName'] == name and row['battleType'] == 0
                party = []
                for member in row['party']:
                    assert member['level'] == level
                    species = name_key(member['species'])
                    if species == "aegislash":
                        species = "aegislash-shield"
                    if species == 'meowstic-f':
                        species = 'meowstic-female'
                    if species == 'gourgeist':
                        species = ('gourgeist-average', 'gourgeist-small', 'gourgeist-large', 'gourgeist-super')[member['formId']]
                    if species == 'pyroar':
                        assert member['sex'] == 'Female'
                        species = 'pyroar-female'
                    assert references.species[species] == member['speciesId']
                    ability, moves = references.battle_fields(game, member)
                    assert moves, (game, name, species)
                    display = [species, level, ability, name_key(member['heldItem']), moves]
                    if species == 'pyroar-female':
                        display.append(668)
                    party.append(display)
                parties.append(party)
            assert parties[0] == parties[1], name
            condition = ('Battle Chateau · '+requirement +
                         ' Base roster with no challenge writ; writs can change encounter levels.')
            result[f'{name} · Battle Chateau · Lv. {level}'] = {
                'place': 'Route 7', 'condition': condition, 'party': parties[0]}
    assert len(result) == 21
    return result


def chateau_visitors(source, known_species, references):
    """Match ordinary Chateau visitors by rank, name and retail party."""
    result = {}
    document = html.parse(source / 'Battle_Chateau.html')
    ranks = {
        'Barons and Baronesses': ('Baron or Baroness', 14),
        'Viscounts and Viscountesses': ('Viscount or Viscountess', 14),
        'Earls and Countesses': ('Earl or Countess', 14),
        'Marquises and Marchionesses': ('Marquis or Marchioness', 10),
        'Dukes and Duchesses': ('Duke or Duchess', 10),
    }
    for table in document.xpath('//table'):
        rows = table.xpath('./tr | ./tbody/tr')
        if not rows or plain(rows[0]) != 'Trainer Pokémon':
            continue
        headings = table.xpath('preceding::*[self::h3 or self::h4 or self::h5][1]')
        rank_info = ranks.get(plain(headings[0])) if headings else None
        if not rank_info:
            continue
        rank, count = rank_info
        label = ('Battle Chateau · Reach '+rank+' or higher. Visiting trainer; '
                 'base roster with no challenge writ.')
        visitors, skipped = table_records(table, 'Kalos', 'Route 7', 'Battle Chateau',
                                          known_species, references, area=label)
        assert not skipped and len(visitors) == count
        assert all(all(member[4] for member in row['party']) for row in visitors.values())
        assert not result.keys() & visitors.keys()
        result.update(visitors)
    assert len(result) == 62
    return result


repo = Path(__file__).resolve().parents[2]
source = Path(sys.argv[1])
species = json.loads((repo / 'db74/index.json').read_text())['pokemon']
references = TrainerReferences(sys.argv[2], sys.argv[3], repo / 'db74') if len(sys.argv) == 4 else None
result = {}
for game, route_prefix, numbers in [
    ('Kalos', 'Kalos', range(1, 23)),
    ('Hoenn', 'Hoenn', range(101, 135)),
]:
    region_records = {}
    for number in numbers:
        rows, skipped = location_records(source / f'{route_prefix}_Route_{number}.html', game, number, species, references)
        print(f'{game} Route {number}: {len(rows)} rosters, omitted {skipped}', file=sys.stderr)
        region_records.update(rows)
    for filename, place, mapped in INTERIORS[game]:
        rows, skipped = interior_records(source / f'{filename}.html', game, place, mapped, species, references)
        print(f'{game} {place}: {len(rows)} rosters, omitted {skipped}', file=sys.stderr)
        assert not region_records.keys() & rows.keys()
        region_records.update(rows)
    if game == 'Kalos' and references:
        region_records.update(essentia_records(source, references))
        region_records.update(chateau_records(references))
        region_records.update(chateau_visitors(source, species, references))
    if game == 'Hoenn':
        region_records.pop('Interviewers Gabby & Ty · Route 111')
        region_records.update(gabby_ty_records(source, references))
        if references:
            region_records.update(southern_island_records(references))
    result[game] = region_records
if references:
    for name in ('Scraggy', 'Croagunk'):
        result['Kalos'].pop(f'Team Flare Grunt ({name} Lv. 20) · Glittering Cave')
    kalos = result['Kalos']
    walkway = [name for name in kalos if name.endswith(' · Team Flare Secret HQ · Walkway')]
    assert len(walkway) == 6, walkway
    for name in walkway:
        kalos.pop(name)
    for region, records in scripted_partner_records(references).items():
        result[region].update(records)

encode = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':'))
print('// Gen VI route battle references. Generated by .github/v78/gen6-route-trainers.py.')
if references:
    print('// Location articles, pinned PKHeX Gen VI personal data and PokeFeur vanilla exports.')
for registry, has_format in [('takDexGen6RouteTrainers', False), ('takDexGen6MapBattles', True)]:
    print(f'window.{registry}={{')
    for region, records in result.items():
        print(f' {encode(region)}:{{')
        for name, record in records.items():
            if ('format' in record) == has_format:
                print(f'  {encode(name)}:{encode(record)},')
        print(' },')
    print('};')
