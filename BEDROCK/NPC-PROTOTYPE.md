# Bedrock NPC prototype

This first NPC milestone uses **existing vanilla entities as temporary stand-ins** so the pack can test faction membership and world integration without copying Minecraft assets.

## Commands (in chat)
- `!vnvc human` — spawns a vanilla villager tagged as a Human-faction prototype.
- `!vnvc vampire` — spawns a wandering trader tagged as a Vampire-faction envoy prototype.
- `!vnvc status` — displays faction scores, territories, world calendar and war-history count.
- `!vnvc help` — displays the commands.

The NPC appears a short distance in front of the player. The commands are intercepted by the behavior-pack script.

## Current limitations
- The Human prototype is visually a vanilla villager.
- The Vampire prototype is visually a vanilla wandering trader; it is **not yet a custom vampire model** and does not have vampire powers.
- No custom combat AI, work schedules, trading rules, relationships, guards, kings or generals are implemented yet.
- The prototype entities are not automatically spawned into old worlds. Players create them with the commands.
- Test in a copy of the world and keep a backup. Compatibility with the exact Minecraft version must be verified in-game.

## Next NPC milestone
Create original block-style entity geometry and textures, then add separate entity definitions and behavior for Human worker/guard and Vampire scout/warrior roles. Keep all vanilla entities intact.
