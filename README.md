# VN VampireCraft 0.5.0-dev

Minecraft add-on/mod project for **Bedrock and Java**, designed to extend rather than replace vanilla Minecraft.

## Architecture
- `CORE/`: shared world-state and faction rules.
- `BEDROCK/`: Behavior Pack + Resource Pack using the official Bedrock Script API.
- `JAVA/`: Java domain model; NeoForge integration and a buildable JAR are future work.
- `DOCUMENTATION/`: roadmap and test plan.

## Current prototype
The Bedrock prototype persists a world calendar, Human/Vampire faction scores, and a record of the annual June War. The losing faction remains in the world; the winner may receive one territory. This is an abstract simulation, not a tactical combat system.

## Important limitations
This is an early development scaffold, not a complete playable mod. It does not yet add vampire NPCs, models, textures, items, powers, transformation mechanics, or a finished Java mod/JAR. Compatibility and existing-world behavior must be tested in-game. Back up worlds before enabling experimental packs.

## Bedrock installation
Import the `.mcaddon` package from the release/artifact when available, then enable both packs in a **copied test world**. Keep experimental features and API versions aligned with the installed Minecraft version.

## Licensing
Use official APIs and sample projects. Do not copy or redistribute proprietary Minecraft source code or assets.
