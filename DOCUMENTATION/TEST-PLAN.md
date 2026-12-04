# Test plan

## Automated checks
1. Run `cd CORE && npm test`.
2. Run `node --check BEDROCK/VN_VampireCraft_BP/scripts/main.js`.
3. Parse every repository JSON file.
4. Confirm GitHub Actions completes successfully on the commit.

## Shared-core cases
- Initial state contains both factions and at least one territory each.
- Schema v1 migrates to schema v2 without losing existing faction territories.
- Calendar advances days, months and years correctly.
- Invalid tick values are rejected.
- Monthly growth keeps population, food, morale and power within bounds.
- June War transfers no more than one territory and never eliminates a faction.
- War history retains at most 20 recent records.

## Bedrock runtime checks
1. Back up the target world and use a copied test world.
2. Enable both packs on the exact supported Minecraft version.
3. Confirm custom entity identifiers load without Content Log errors.
4. Run `!vnvc help`, `!vnvc human`, `!vnvc vampire`, `!vnvc status`, and `!vnvc history`.
5. Save, exit, reopen, and verify state persistence.
6. Advance a controlled test world across a month boundary and a June boundary.
7. Confirm the losing faction remains present and retains its capital.
8. Confirm vanilla blocks, items, mobs and world data remain intact.
9. Check entity counts and script performance over an extended session.

## Java runtime checks
Java is not release-ready until a version-pinned NeoForge Gradle project exists. Then verify:
- Gradle build and test tasks.
- Mod loading on the declared Minecraft/NeoForge versions.
- Entity registration and client rendering.
- Save/reload behavior and existing-world compatibility.

## Current validation status
The test files and CI workflow have been committed. A committed workflow is not proof that it passed: check the repository's Actions tab for the actual run result. Minecraft in-world checks remain outstanding.
