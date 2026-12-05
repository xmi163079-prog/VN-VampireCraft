import fs from "node:fs";
import assert from "node:assert/strict";

const root = "BEDROCK/VN_VampireCraft_BP";
const roles = [
  ["human_guard", "human", "guard"],
  ["human_farmer", "human", "farmer"],
  ["human_merchant", "human", "merchant"],
  ["vampire_scout", "vampire", "scout"],
  ["vampire_warrior", "vampire", "warrior"],
  ["vampire_noble", "vampire", "noble"],
];

const main = fs.readFileSync(root + "/scripts/main.js", "utf8");
const manifest = JSON.parse(fs.readFileSync(root + "/manifest.json", "utf8"));
assert.equal(manifest.dependencies.find(x => x.module_name === "@minecraft/server")?.version, "1.13.0");

for (const [name, faction, role] of roles) {
  const path = root + "/entities/" + name + ".json";
  const entity = JSON.parse(fs.readFileSync(path, "utf8"))["minecraft:entity"];
  assert.equal(entity.description.identifier, "vnvc:" + name, name + ": identifier");
  const interactions = entity.components?.["minecraft:interact"]?.interactions;
  assert.ok(Array.isArray(interactions) && interactions.length > 0, name + ": interaction prompt missing");
  assert.equal(interactions[0].interact_text, "Nói chuyện", name + ": touch prompt text");
  assert.ok(main.includes('"vnvc_role_' + role + '"'), name + ": script role handler missing");
  assert.ok(main.includes('typeId: "vnvc:' + name + '"'), name + ": spawn mapping missing");
}

assert.ok(main.includes("world.afterEvents.playerInteractWithEntity.subscribe"), "entity interaction event missing");
assert.ok(main.includes('countItem(inventory, "minecraft:emerald") < 5'), "merchant emerald check missing");
assert.ok(main.includes('giveItem(player, "minecraft:bread", 1)'), "bread reward missing");
assert.ok(main.includes("const leftover = container.addItem(new ItemStack(typeId, amount));"), "inventory overflow handling missing");
assert.ok(main.includes('player.setDynamicProperty("vnvc:diplomacy", score)'), "diplomacy persistence missing");

console.log("Bedrock NPC checks passed: 6 entity definitions, touch prompts, role mappings, interaction event, trade and diplomacy.");
