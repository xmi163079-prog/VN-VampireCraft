# VN VampireCraft — Java Edition (Fabric)

This folder now contains the first Fabric adapter scaffold for **Minecraft Java Edition 26.3**.

## Toolchain
- Minecraft: 26.3
- Fabric Loader: 0.20.1
- Fabric API: 0.167.0+26.3
- Fabric Loom: 1.19-SNAPSHOT
- Gradle: 9.8.2
- Java: 25

Versions are pinned in `gradle.properties` and `gradle/wrapper/gradle-wrapper.properties`. Check the official Fabric Develop page before changing versions.

## Current milestone
- Gradle project and Fabric metadata are present.
- `vn.vampirecraft.fabric.VNVampireCraft` is the Java mod entrypoint.
- The existing platform-neutral Java world model remains under `src/main/java/vn/vampirecraft/core`.
- GitHub Actions builds this adapter to verify dependency resolution and compilation.

## Not implemented yet
This is a starter adapter, not a complete playable mod. It does not yet register custom entities, persist faction data in Minecraft worlds, or implement NPC jobs, schedules, dialogue, settlements, or the June War in-world. Those features will be added incrementally using supported Fabric APIs.

## Compatibility and safety
The adapter targets Java Edition 26.3 only for this milestone. Do not load it into other game versions. Back up worlds before testing mods. The project contains original code and does not include proprietary Minecraft source code or assets.

Official references:
- https://fabricmc.net/develop/
- https://docs.fabricmc.net/
- https://github.com/FabricMC/fabric-example-mod
