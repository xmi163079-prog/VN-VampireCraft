# NPC development roadmap

## Prototype roles now registered
| Identifier | Faction | Role | Current behavior |
|---|---|---|---|
| `vnvc:human_guard` | Human | Guard | Wander, look around |
| `vnvc:human_farmer` | Human | Farmer | Wander, look around |
| `vnvc:human_merchant` | Human | Merchant | Wander, look around |
| `vnvc:vampire_scout` | Vampire | Scout | Wander, look around |
| `vnvc:vampire_warrior` | Vampire | Warrior | Wander, look around |
| `vnvc:vampire_noble` | Vampire | Noble | Wander, look around |

All six use block-style geometry. Human and Vampire client entities map to original faction pixel textures.

## Spawn commands
- `!vnvc human guard`
- `!vnvc human farmer`
- `!vnvc human merchant`
- `!vnvc vampire scout`
- `!vnvc vampire warrior`
- `!vnvc vampire noble`

## Next stages
1. Add job-specific interactions: farmer resource contribution, merchant safe trade interface, guard settlement patrol.
2. Add faction-friendly/hostile target rules with explicit faction tags and safe test controls.
3. Add schedule states and home/work anchors.
4. Add leader, king and general roles.
5. Connect NPC groups to settlement population and annual war simulation.
6. Test entity persistence, chunk unload/reload, pathfinding and performance in a copied world.

Do not describe an NPC as having a job, trade, patrol, combat or schedule until that behavior is implemented and tested.
