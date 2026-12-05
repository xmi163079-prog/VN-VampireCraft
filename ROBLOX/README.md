# VN VampireCraft — Roblox Edition (Prototype 0.2)

A separate Roblox experience. It does not replace or modify the Minecraft Bedrock or Java projects.

## Included
- An original generated block-style map with a Human settlement, Vampire settlement and neutral central plaza.
- Three original block-style buildings in each settlement.
- Three NPCs for each faction, spawned near their own settlement.
- Role routines: Human guards patrol the settlement, farmers run a harvest cycle, merchants operate a market route; Vampire scouts patrol the perimeter, warriors guard the stronghold and nobles move between council points.
- NPC nameplates show role names; server attributes record work status and simple counters (harvests, trade visits, patrols and scans).
- Proximity interactions: talk to faction NPCs, receive a small food item from farmers, and exchange 5 in-game coins for 1 food at merchants.
- Neutral plaza diplomacy prompt records a player diplomacy score; this is a peaceful interaction prototype, not a combat system.
- Player interaction feedback is stored in server-set player attributes (`VNVCMessage`, `VNVCMessageUpdated`); coins and food appear in `leaderstats`.
- Pathfinding movement has a timeout for failed MoveTo operations.
- Persistent world-state DataStore adapter and shared calendar/faction simulation.
- Abstract June War result; not yet a live battlefield.

## Source layout
- `default.project.json`: Rojo mapping.
- `src/ReplicatedStorage/VNVCShared`: shared Luau config and simulation.
- `src/ServerScriptService/VNVCWorldBuilder.lua`: generated map.
- `src/ServerScriptService/VNVCNpcService.lua`: NPC rig creation, nameplates and role routines.
- `src/ServerScriptService/VNVCInteractionService.lua`: server-side NPC prompts, simple trading and neutral-plaza diplomacy.
- `src/ServerScriptService/VNVCServer.server.lua`: server startup, simulation and persistence.

## Studio setup and limitations
Roblox Studio is required to run and publish this experience and is a desktop application. Source can be edited on Android, but actual Studio play-testing and publishing require a supported desktop environment. Use Rojo to sync this folder into a new Baseplate experience.

DataStore access must be enabled in a published test experience. The current DataStore adapter is intended for a single-server prototype; multi-server conflict handling is not implemented.

This source has not yet been tested in Roblox Studio. Do not treat it as a finished or published game. All map parts and NPC geometry are original Roblox Parts; do not copy Minecraft source code or proprietary Minecraft assets.
