# Emberfall — Roguelike Deckbuilder

![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-game/rank.svg)
![make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-game/reward.svg)

Built for the [make.fun bounty "Make the best roguelike deckbuilder game"](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

Climb a branching map through **3 acts**, build your deck card by card, and slay the Ember Heart.

## Features

- **3 character classes** — Ember Knight, Venom Rogue, Ash Pyromancer, each with its own starting deck and relic
- **Branching node map** per act: fights, elites, events, rest sites, shops, and a boss
- **Turn-based card combat**: 3 Energy, 5-card hands, draw/discard/exhaust piles, Block, enemy **intents**
- **Status effects**: Poison, Weak, Vulnerable, Strength, Dexterity, powers
- **40 cards** (attacks, skills, powers; common/uncommon/rare) with upgrades, **12 relics**, **6 potions**
- **12 enemy types, 3 elites, 3 bosses with phase 2** move sets
- Card rewards (choose 1 of 3), gold economy, shops with card removal, rest-site healing/smithing, 6 story events
- Difficulty scaling across acts, win/lose run summary with score
- Keyboard + mouse: 1–9 select, arrows target, Enter play, E end turn, D deck, H help

## Play

Static files, no build step, no network: serve `game/` with any static server
(`node serve.ts`, then http://localhost:8080) or open `game/index.html` in Chrome.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.

MIT licensed. A [make.fun](https://make.fun) entry.
