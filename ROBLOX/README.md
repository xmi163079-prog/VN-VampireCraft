# VN VampireCraft — Roblox Edition (Prototype)

This is a separate Roblox experience implementation. It does not replace or modify the Minecraft Bedrock or Java projects.

## Design parity
- Two autonomous factions: Humans and Vampires. Players do not choose a faction.
- NPCs are created from original block-style Parts and use Roblox Humanoids.
- NPCs wander and look around in this first milestone.
- A shared Luau simulation tracks population, food, morale, power, territory, calendar and June War history.
- The June War is currently an abstract simulation result, not a live battlefield.

## Source layout
- `default.project.json`: Rojo project mapping.
- `src/ReplicatedStorage/VNVCShared/Config.lua`: tunable game constants and NPC roster.
- `src/ReplicatedStorage/VNVCShared/WorldState.lua`: platform-neutral faction/calendar simulation.
- `src/ServerScriptService/VNVCServer.server.lua`: server bootstrap and periodic simulation.
- `src/ServerScriptService/VNVCNpcService.lua`: original block-style NPC creation and simple roaming.

## Open in Roblox Studio
Roblox Studio is required to create, run and publish the Roblox experience; it is a desktop application, not an Android Studio app. The source files can be edited on Android, but final Studio testing/publishing needs access to a supported desktop environment.

Recommended workflow:
1. Open Roblox Studio and create a new Baseplate experience.
2. Install/use Rojo on a desktop environment and serve this project folder.
3. Connect the Rojo Studio plugin and sync `default.project.json`.
4. Press Play and inspect the server Output for the VNVC initialization message.
5. Test NPC spawning and DataStore behavior in a published test experience with API access enabled.

Do not copy Minecraft source code, textures, sounds, or proprietary assets into this project. The Roblox NPC geometry is generated from original Parts.
