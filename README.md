# Tak-Dex

**Plan · Train · Battle**

[Open Tak-Dex](https://alexandrestp337.github.io/Tak-Dex/)

Tak-Dex is a free, unofficial Pokémon team builder, battle calculator and playthrough companion. It combines generation-specific reference data, team planning and interactive maps in a mobile-friendly Web app.

**Web build:** **V14.1-WEB STABLE**, shown under More → About Tak-Dex. [Web release notes](.github/v78/WEB-016-R2.md)

## Find your way around

| Open | What you can do |
| --- | --- |
| Team | Build and save six-Pokémon teams, update party details, import/export team JSON, and import supported Generation V saves and decrypted Generation VI main files. Open Team Planner from your team to plan moves and evolutions, check acquisition requirements, and review type, HM and League coverage. |
| Battle | Compare matchups in Single or Double Battle. Check type effectiveness, STAB, move scores and tactical warnings. |
| Pokédex | Look up species, abilities, base stats, evolutions, learnsets and encounters. |
| More → 6v6 Battle Planner | Use a saved team or custom roster against trainer presets or saved opponents. Review damage, turn order and attack rankings with configurable opponent and battle stats. |
| More → Move Checker | Search moves by name or browse by type, TM or HM. Check game-specific stats, acquisition, machine locations and compatibility for current Pokémon and eligible evolutions. |
| More → Pokémon Comparison | Compare two Pokémon and their evolution branches. |
| More → Interactive Maps | Browse Emerald, Platinum, Black, White, Black 2 and White 2. Search indexed Pokémon, locations, items, machines, tutors and services. |
| More → Offline Data | Manage downloaded game reference and artwork packs. The app shell and optional packs are stored separately. |

The game selector spans 34 editions from Red and Blue through Scarlet and Violet. Trainer, encounter and acquisition coverage varies by edition. Battle damage and forecasts are estimates. See the in-app More → About Tak-Dex → Database Coverage for details.

## Local development

Tak-Dex uses HTML, CSS and JavaScript. From the root of the branch or exact release you intend to inspect, serve the complete checkout locally. There is no application build step.

```sh
python3 -m http.server 18776 --bind 127.0.0.1
```

Open `http://127.0.0.1:18776/` instead of opening `index.html` as a local file. Service-worker testing needs localhost or HTTPS. Use a dedicated branch for changes and the [local regression guide](.github/REGRESSION.md) for maintained test commands, prerequisites and coverage. Android is released separately.

## Storage, feedback and privacy

Teams, plans, preferences and downloaded packs stay in browser storage. Linked or imported save files are read locally. Export team JSON before changing devices or clearing browser data, which can remove teams, plans and downloads. Some reference data and artwork can be requested from external sources when they are not available locally.

More → Send feedback requires a configured public Formspree form ID in `feedback-config.js`. When configured, pressing **Send** sends the category, message, optional reply email and app version to the delivery service. Keep credentials and sensitive information out of feedback and repository files.

## Sources, licenses and credits

- [PokéAPI](https://pokeapi.co/) supplies core Pokémon, move, machine, encounter and artwork data. See the [bundled PokéAPI license](db74/LICENSE-PokeAPI.md).
- [Pokémon Database](https://pokemondb.net/), [Bulbapedia](https://bulbapedia.bulbagarden.net/) and [Serebii](https://www.serebii.net/) are references for mechanics, trainers, moves and locations.
- [MewMaps](https://www.mewmaps.org/) supplies the original Unova map artwork for Black, White, Black 2 and White 2. The supplied Gen II–IV and Gen VI originals retain the MewMaps mark. The Gen I stitched originals were supplied by the owner. See the [artwork provenance record](.github/v78/GEN1-6-MAP-INTEGRATION.md).
- Pokémon and associated names, images and trademarks belong to their respective owners. Tak-Dex is an unofficial fan project independent of Nintendo, Game Freak and The Pokémon Company.

**Developed by WHOASP**
