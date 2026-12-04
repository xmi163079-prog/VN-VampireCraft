# VN VampireCraft 0.6.0-dev

Minecraft add-on/mod project for **Bedrock and Java**, designed to extend rather than replace vanilla Minecraft.

## Architecture
- `CORE/`: shared world-state and faction rules.
- `BEDROCK/`: Behavior Pack + Resource Pack using the official Bedrock Script API.
- `JAVA/`: Java domain model; NeoForge integration and a buildable JAR are future work.
- `DOCUMENTATION/`: roadmap, NPC plan and test plan.

## Current prototype
The Bedrock prototype persists a world calendar, Human/Vampire faction scores, and a record of the annual June War. It includes two custom NPC prototypes: `vnvc:human_guard` and `vnvc:vampire_scout`. They have original block-style geometry definitions and basic peaceful wandering behavior. The Resource Pack currently uses a temporary vanilla villager texture; original faction textures are not finished.

## Commands
- `!vnvc human` — spawn the custom Human guard prototype.
- `!vnvc vampire` — spawn the custom Vampire scout prototype.
- `!vnvc status` — show calendar, faction scores and territories.
- `!vnvc help` — show commands.
- `/summon vnvc:human_guard` and `/summon vnvc:vampire_scout` — direct Bedrock summon test commands.

## Important limitations
This is an early development scaffold, not a complete playable mod. NPC jobs, schedules, faction relationships, original textures, special powers, transformation mechanics, and a finished Java mod/JAR are not implemented. The June War is currently an abstract world-state simulation, not a full in-world event. JSON syntax was checked, but Minecraft runtime compatibility and in-world behavior have not been tested. Back up worlds before enabling experimental packs.

## Bedrock installation
Import the Behavior Pack and Resource Pack into a **copied test world**. Keep experimental features and API versions aligned with the installed Minecraft version.

## Licensing
Use official APIs and sample projects. Do not copy or redistribute proprietary Minecraft source code or assets.
