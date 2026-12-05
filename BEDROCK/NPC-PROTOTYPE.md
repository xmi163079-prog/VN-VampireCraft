# Bedrock NPC prototype — 0.7.3-dev

The Bedrock Behavior Pack contains six original custom NPC types with basic wandering and player-interaction prompts.

## Custom NPCs
- `vnvc:human_guard` — Human-faction guard.
- `vnvc:human_farmer` — Human-faction farmer.
- `vnvc:human_merchant` — Human-faction merchant.
- `vnvc:vampire_scout` — Vampire-faction scout.
- `vnvc:vampire_warrior` — Vampire-faction warrior.
- `vnvc:vampire_noble` — Vampire-faction noble.

All six entities include the Bedrock `minecraft:interact` component and display the touch-screen interaction text “Nói chuyện”. The Script API listens for `world.afterEvents.playerInteractWithEntity`.

## NPC interactions
- Farmer: gives the player 1 bread.
- Merchant: exchanges 5 emeralds for 1 bread.
- Guard, scout and warrior: provide faction/status dialogue.
- Noble: records a player's diplomacy score using a player dynamic property and responds with a peaceful-dialogue message.
- A short per-player/per-NPC cooldown prevents repeated rapid interactions.

## Spawn commands
In a Bedrock world with both packs enabled, use:
- `/summon vnvc:human_guard`
- `/summon vnvc:human_farmer`
- `/summon vnvc:human_merchant`
- `/summon vnvc:vampire_scout`
- `/summon vnvc:vampire_warrior`
- `/summon vnvc:vampire_noble`

In-pack chat commands remain available:
- `!vnvc human [guard|farmer|merchant]`
- `!vnvc vampire [scout|warrior|noble]`
- `!vnvc camp human`
- `!vnvc camp vampire`
- `!vnvc status`, `!vnvc history`, `!vnvc help`

## Visual and validation status
The geometry and entity definitions are original VN VampireCraft files. The client definitions still use a temporary vanilla villager texture; original faction clothing and pixel textures are pending.

The interaction code uses the stable Script API event and inventory interfaces documented by Microsoft. JSON and JavaScript syntax checks should be run in CI; actual Minecraft runtime loading and in-world interactions have not yet been tested. Treat the commands above as test steps, not a guarantee that the entities already load in-game. Back up a world before testing add-ons.
