# DEV6.3 · Gen VI evidence and database checkpoints

Baseline `ea98698831039c748b97e6f3205e4bb9cdfaca47` ([DEV6.2](DEV6.2.md)). Branch `v78-database-development`, [draft PR #7](https://github.com/alexandrestp337/Tak-Dex/pull/7). Production baseline remains `0db535bd8b3c3945052489f75997e1d4987669d9`. The executor does not expose live allowance usage.

## Checkpoint 1 · X/Y first League challenge

Both versions now expose all four Elite Four members plus Diantha, up from 0 to 5 first-challenge presets and 22 party slots per version. The existing opponent editor loads the verified levels, attacks, abilities and held items. Malva's Pyroar is recorded as female and references the shared species stat block (668). The current sprite provider uses shared species artwork. Diantha's Gourgeist uses Average Size and Wikstrom's Aegislash uses Shield Forme at entry. Mega Stones are held items; no automatic Mega or Stance Change simulation was added.

Preserved unknowns on the two unresolved conflicting fields. Drasna's Noivern lists the three moves common to both references (Air Slash, Dragon Pulse, Flamethrower); the fourth is disputed between Super Fang and Boomburst. Diantha's pre-Mega Gardevoir ability remains unset because the sources disagree about Trace versus Synchronize. The Gardevoirite is recorded. [Bulbapedia Drasna](https://bulbapedia.bulbagarden.net/wiki/Drasna) · [Bulbapedia Diantha](https://bulbapedia.bulbagarden.net/wiki/Diantha) · [Serebii X/Y League](https://www.serebii.net/xy/elitefour.shtml) · [PokémonDB X/Y level and roster cross-check](https://pokemondb.net/x-y/gymleaders-elitefour)

Verified roster selectors for X and Y, Malva's level 63 female Pyroar with Hyper Voice and Rivalry, the hydrated Fire/Normal species record, and the three undisputed Noivern attacks in Chromium. The previous X/Y machine, encounter, and offline smoke tests also passed at 360 and 412 CSS px across both themes. The shell metadata test passed. Sources accessed November 28, 2026.
