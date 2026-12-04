# VN VampireCraft 0.7.0-dev

Minecraft add-on/mod project for **Bedrock and Java**, designed to extend rather than replace vanilla Minecraft.

## Project structure
- `CORE/`: shared world-state rules and automated Node tests.
- `BEDROCK/`: Behavior Pack + Resource Pack using the official Bedrock Script API.
- `JAVA/`: Java domain model; a complete NeoForge mod and distributable JAR remain future work.
- `DOCUMENTATION/`: roadmap, NPC plan and test plan.
- `.github/workflows/`: automated repository validation.

## Current prototype
- Persistent world calendar: 12 months, 30 days per month.
- Human and Vampire factions with population, food, morale, power and territories.
- Monthly faction simulation and abstract annual June War.
- The winner may receive one territory; the losing faction retains its capital and continues.
- Latest 20 war records are retained.
- Bedrock custom entity prototypes: `vnvc:human_guard` and `vnvc:vampire_scout`.

## Bedrock commands
- `!vnvc human` — spawn the Human guard prototype.
- `!vnvc vampire` — spawn the Vampire scout prototype.
- `!vnvc status` — show calendar and faction statistics.
- `!vnvc history` — show recent June War records.
- `!vnvc help` — show commands.

## Automated validation
From the repository root:
```sh
cd CORE
npm test
cd ..
node --check BEDROCK/VN_VampireCraft_BP/scripts/main.js
```
GitHub Actions also checks core tests, JavaScript syntax and JSON parsing on pushes and pull requests.

## Not yet complete
This is a development prototype, not a finished playable mod. Original faction textures, full NPC roles and schedules, settlement construction, in-world war events, vampire abilities, transformation progression, final .mcaddon packaging, and Java NeoForge integration are not complete. The June War is currently a simulation result, not a live battle. Automated CI must pass and the add-on must be tested in a copied Minecraft world before release.

## Safety and compatibility
Back up existing worlds and test on a copy. Bedrock and Java have separate extension formats and adapters. Use official APIs and original assets; do not redistribute proprietary Minecraft source code or assets.
