# VN VampireCraft 0.7.0-dev

Minecraft add-on/mod project for **Bedrock and Java**, designed to extend rather than replace vanilla Minecraft.

## Project structure
- `CORE/`: shared world-state and faction rules.
- `BEDROCK/`: Behavior Pack + Resource Pack using the official Bedrock Script API.
- `JAVA/`: Java domain model; a complete NeoForge mod and distributable JAR remain future work.
- `DOCUMENTATION/`: roadmap, NPC plan and test plan.

## Bedrock prototype features
- Persistent world calendar with 12 months and 30 in-game days per month.
- Two autonomous factions: Humans and Vampires.
- Monthly faction simulation: population, food, morale and power.
- Three starting territories per faction.
- Annual June War abstractly resolves from faction strength and morale.
- Winner may receive one territory; losing faction retains its capital and continues to exist.
- Last 20 war records are retained in world state.
- Two custom entity IDs: `vnvc:human_guard` and `vnvc:vampire_scout`.

## Commands
- `!vnvc human` — spawn the Human guard prototype.
- `!vnvc vampire` — spawn the Vampire scout prototype.
- `!vnvc status` — show calendar, population, food, morale, power and territories.
- `!vnvc history` — show the five latest June War records.
- `!vnvc help` — show commands.

## Important limitations
This is still a development prototype, not a finished playable mod. NPC roles beyond guard/scout, jobs, schedules, settlement building, diplomacy, real-time in-world battles, special abilities, transformation, original faction textures, and the Java game integration are not complete. The June War is an abstract simulation and does not create an in-world battle. The script has been committed but has **not** been tested in a running Minecraft world. API compatibility, dynamic-property persistence, entity loading, and gameplay behavior must be verified in a copied test world before normal use.

## Safe test procedure
1. Back up the target world.
2. Import and enable both packs in a separate copied test world.
3. Confirm that both custom entity identifiers load.
4. Run `!vnvc help`, spawn both NPC prototypes, then check `!vnvc status`.
5. Advance a test world long enough to check day/month progression and save/reload persistence.
6. Check the June War history and verify that neither faction is eliminated.
7. Review the Content Log for Script API or entity JSON errors.

## Compatibility and licensing
Bedrock and Java use different extension systems; this repository does not merge them into one universal mod format. Use official APIs and sample projects. Do not copy or redistribute proprietary Minecraft source code or assets. Keep the vanilla game and original worlds intact; test add-ons on copies.
