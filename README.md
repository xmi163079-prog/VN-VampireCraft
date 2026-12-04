# VN VampireCraft 0.7.2-dev

Minecraft add-on/mod project for **Bedrock and Java**, designed to extend rather than replace vanilla Minecraft.

## Current Bedrock prototype
- Persistent world calendar: 12 months, 30 days per month.
- Human and Vampire factions with population, food, morale, power and territories.
- Monthly faction simulation and abstract annual June War.
- The winner may receive one territory; the losing faction retains its capital and continues.
- Latest 20 war records are retained.
- Six NPC role IDs: `vnvc:human_guard`, `vnvc:human_farmer`, `vnvc:human_merchant`, `vnvc:vampire_scout`, `vnvc:vampire_warrior`, `vnvc:vampire_noble`.
- Human and Vampire NPCs use original faction pixel textures and shared block-style geometry.
- NPCs currently wander and look around; role-specific work schedules, trading, combat AI and dialogue are not implemented.

## Bedrock commands
- `!vnvc human` or `!vnvc human guard` — Human guard.
- `!vnvc human farmer` — Human farmer.
- `!vnvc human merchant` — Human merchant.
- `!vnvc vampire` or `!vnvc vampire scout` — Vampire scout.
- `!vnvc vampire warrior` — Vampire warrior.
- `!vnvc vampire noble` — Vampire noble.
- `!vnvc status` — show calendar and faction statistics.
- `!vnvc history` — show recent June War records.
- `!vnvc help` — show commands.

## Build and validation
GitHub Actions runs shared-core tests, JavaScript syntax checks, JSON parsing, generates original pixel textures, and packages a development `.mcaddon`. Open Actions, choose the latest successful run, and download `VN-VampireCraft-Bedrock-dev`.

## Not yet complete
This remains a development prototype. NPC jobs, schedules, dialogue, settlement construction, territory placement on the actual map, in-world June War, vampire powers and transformation, and Java NeoForge integration are not complete. The June War is currently a simulation result, not a live battle. Import and test only in a copied Minecraft world before normal use.

## Compatibility
Bedrock and Java have separate modding systems. This repository uses official extension interfaces and original assets; it does not contain proprietary Minecraft source code or assets.
