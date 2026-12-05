# VN VampireCraft — Minecraft + Roblox

VN VampireCraft is a cross-platform vampire-fantasy project with separate implementations for Minecraft and Roblox. It extends Minecraft through supported mod/add-on interfaces and keeps the Roblox experience as an independent Luau project.

## Minecraft Bedrock prototype
- Persistent calendar, two factions, monthly growth and annual abstract June War.
- Six original NPC roles with separate Human and Vampire entity definitions.
- Tap/interact with NPCs: farmers give 1 bread; merchants exchange 5 emeralds for 1 bread; guards, scouts and warriors provide dialogue; nobles record a peaceful diplomacy score.
- Bedrock NPC interaction prompts support touch controls and use a short interaction cooldown.
- Chat commands: `!vnvc human [guard|farmer|merchant]`, `!vnvc vampire [scout|warrior|noble]`, `!vnvc camp human`, `!vnvc camp vampire`, `!vnvc status`, `!vnvc history`.
- The new `camp` commands build a small faction outpost in front of the player and spawn the three matching faction NPC roles. This is a compact starter structure, not a full village generator.

## Minecraft Java prototype
- Fabric adapter with six original block-style NPC entities and basic wandering/look-around AI.
- Spawn with `/summon vn_vampirecraft:human_guard` or another registered NPC ID.
- Java faction persistence, settlements, role-specific jobs and live June War battles are not implemented yet.

## Roblox prototype
- Separate source in `ROBLOX/`, built with Luau and original Roblox Parts.
- Generates a Human settlement, a Vampire settlement and a neutral central plaza, with three buildings per faction.
- Spawns three faction NPCs at each settlement with basic pathfinding roaming.
- Includes a shared faction/calendar simulation and DataStore adapter. June War remains an abstract result, not a live battlefield.

## Validation and limitations
GitHub Actions validates the Minecraft shared core, Fabric build, Bedrock scripts/JSON and packaged artifacts. Roblox source still requires Studio validation. No Minecraft proprietary source code or assets are included. Roblox Studio is a desktop application; Android can be used to edit repository files, but not to run Studio.
