# Roadmap — VN VampireCraft

## 0.7.0-dev — shared simulation foundation
- [x] Shared world-state schema v2.
- [x] Legacy schema normalization/migration.
- [x] Calendar model: 12 months, 30 days per month.
- [x] Monthly faction population, food, morale and power simulation.
- [x] June War result, surrender record and non-elimination rule.
- [x] Node test suite for shared core.
- [x] GitHub Actions workflow for core tests and syntax/JSON checks.
- [ ] Run the workflow and resolve any failures.
- [ ] Verify behavior in a copied Bedrock test world.

## 0.8.0-dev — Bedrock NPC gameplay
- [ ] Validate custom entity JSON against the exact Minecraft Bedrock release.
- [ ] Replace temporary vanilla texture references with original faction textures.
- [ ] Add worker, trader, farmer, guard and scout variants.
- [ ] Add safe NPC interaction and dialogue.
- [ ] Add settlement roles and non-combat daily schedules.
- [ ] Persist NPC role and faction metadata across reloads.

## 0.9.0-dev — world simulation
- [ ] Territory ownership data and settlement records.
- [ ] Faction diplomacy and surrender conditions.
- [ ] In-world event notifications for annual June War.
- [ ] Performance limits and configurable simulation speed.
- [ ] Migration and backup tests on existing worlds.

## 1.0.0 — release candidate
- [ ] Complete Bedrock add-on packaging (.mcaddon).
- [ ] Full import, save/reload, existing-world and new-world test matrix.
- [ ] Original textures, icons, documentation and changelog.
- [ ] No release until all critical tests pass.

## Java Edition track
- [ ] Pin a supported Minecraft + NeoForge version.
- [ ] Create Gradle project and mod metadata.
- [ ] Implement Java adapter for shared faction/calendar rules.
- [ ] Add Java entities and client render assets.
- [ ] Build and test distributable JAR.
- [ ] Keep Java and Bedrock adapters separate; do not claim cross-edition binary compatibility.

## Release policy
This repository extends Minecraft through documented modding interfaces. It does not include proprietary Minecraft source code or assets. No feature is considered complete until its relevant automated and in-game tests pass.
