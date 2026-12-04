# VN VampireCraft 0.5.1-dev

Minecraft add-on/mod project for **Bedrock and Java**, designed to extend rather than replace vanilla Minecraft.

## Architecture
- `CORE/`: shared world-state and faction rules.
- `BEDROCK/`: Behavior Pack + Resource Pack using the official Bedrock Script API.
- `JAVA/`: Java domain model; NeoForge integration and a buildable JAR are future work.
- `DOCUMENTATION/`: roadmap, NPC plan and test plan.

## Current prototype
The Bedrock prototype persists a world calendar, Human/Vampire faction scores, and a record of the annual June War. It includes chat commands to spawn temporary faction NPC stand-ins and inspect faction status. Human NPCs currently use vanilla villagers; Vampire NPCs use vanilla wandering traders. The losing faction remains in the world after the abstract June War.

## Commands
- `!vnvc human` — spawn a Human-faction villager prototype.
- `!vnvc vampire` — spawn a Vampire-faction envoy prototype.
- `!vnvc status` — show calendar, faction scores and territories.
- `!vnvc help` — show commands.

## Important limitations
This is an early development scaffold, not a complete playable mod. Custom vampire/human models, textures, NPC roles and AI, items, powers, transformation mechanics, and a finished Java mod/JAR are not implemented. Compatibility and existing-world behavior must be tested in-game. Back up worlds before enabling experimental packs.

## Bedrock installation
Import the Behavior Pack and Resource Pack into a **copied test world**. Keep experimental features and API versions aligned with the installed Minecraft version.

## Licensing
Use official APIs and sample projects. Do not copy or redistribute proprietary Minecraft source code or assets.
