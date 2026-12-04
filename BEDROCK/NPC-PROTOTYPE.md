# Bedrock NPC prototype — 0.6.0-dev

The Bedrock pack now contains two original custom entity identifiers and block-style humanoid geometry files.

## Custom NPCs
- `vnvc:human_guard` — Human-faction guard prototype.
- `vnvc:vampire_scout` — Vampire-faction scout prototype.

Both entities have basic health, walking navigation, player-looking and random wandering behavior. They are peaceful prototypes at this stage. Faction combat, jobs, schedules, settlement logic, leaders and June War participation are not implemented.

## Spawn commands
In a Bedrock world with both packs enabled, use:
- `/summon vnvc:human_guard`
- `/summon vnvc:vampire_scout`

The in-pack chat commands `!vnvc human` and `!vnvc vampire` now request these custom entity IDs.

## Visual status
The geometry and entity definitions are original VN VampireCraft files. The client definitions currently point to a temporary vanilla villager texture; original faction clothing and pixel textures are still pending. This is not the finished visual design.

## Validation status
All newly added JSON files were parsed successfully as valid JSON, and the chat-spawn script was read back from GitHub with both custom IDs present. Minecraft runtime loading and in-world behavior have **not** been tested. Treat the summon commands as test steps, not a guarantee that the entities already load in-game. Back up a world before testing add-ons.
