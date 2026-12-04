# VN VampireCraft 0.9.0-dev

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

## Java Edition prototype
- Fabric adapter targets Minecraft Java Edition 26.3.
- Six original entity IDs are registered: `vn_vampirecraft:human_guard`, `human_farmer`, `human_merchant`, `vampire_scout`, `vampire_warrior`, and `vampire_noble`.
- The six NPC types share an original block-shaped model, faction textures, and peaceful wandering/look-around AI.
- Spawn them with the Java command `/summon vn_vampirecraft:human_guard` (replace the ID with any of the other five).
- The Java side is still an early playable foundation, not a complete faction simulation; jobs, dialogue, persistent faction data, automatic settlement spawning, and the in-world June War remain unimplemented.

## Roblox Edition prototype
- A separate Roblox source project is available in `ROBLOX/`; it does not replace the Minecraft Bedrock/Java implementations.
- The first Roblox prototype includes two simulated factions, a persistent world-state DataStore adapter, six original block-style NPC definitions, and basic NPC roaming.
- June War currently resolves as an abstract yearly simulation, not a live battle.
- Roblox Studio testing and publishing have not yet been performed. See [ROBLOX/README.md](ROBLOX/README.md) for setup.

## Build and validation
GitHub Actions tests the shared core, builds the Fabric adapter, validates Bedrock scripts and JSON, generates original NPC textures, and packages the Bedrock `.mcaddon`. Successful runs publish separate Bedrock and Java artifacts.

## Not yet complete
NPC jobs, schedules, dialogue, settlement construction, territory placement on the actual map, in-world June War, vampire powers and transformation are not complete. The June War is currently a simulation result, not a live battle. Import and test only in a copied Minecraft world before normal use.

## Compatibility
Bedrock and Java have separate modding systems. This repository uses official extension interfaces and original assets; it does not contain proprietary Minecraft source code or assets.
