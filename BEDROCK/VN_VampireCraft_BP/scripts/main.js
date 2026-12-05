import { world, system, ItemStack } from "@minecraft/server";

const STATE_KEY = "vnvampirecraft:world_state";
const TICKS_PER_DAY = 24000;
const TICKS_PER_MONTH = TICKS_PER_DAY * 30;
const SAVE_INTERVAL = 200;
const MAX_HISTORY = 20;

function initialState() {
  return {
    schemaVersion: 2,
    calendar: { year: 1, month: 1, day: 1, ticksIntoDay: 0, ticksIntoMonth: 0 },
    factions: {
      human: { power: 50, population: 120, food: 100, morale: 60, territories: ["central_plains", "sunfield_village", "stonewatch"] },
      vampire: { power: 50, population: 90, food: 100, morale: 60, territories: ["shadow_forest", "nightfall_keep", "crimson_hollow"] }
    },
    history: []
  };
}
function normalizeState(value) {
  const base = initialState();
  if (!value || typeof value !== "object") return base;
  const result = { ...base, ...value, calendar: { ...base.calendar, ...(value.calendar || {}) } };
  for (const id of ["human", "vampire"]) {
    const old = value.factions?.[id] || {};
    result.factions[id] = { ...base.factions[id], ...old, territories: Array.isArray(old.territories) ? old.territories : base.factions[id].territories };
  }
  result.history = Array.isArray(value.history) ? value.history.slice(-MAX_HISTORY) : [];
  result.schemaVersion = 2;
  return result;
}
function loadState() {
  try {
    const raw = world.getDynamicProperty(STATE_KEY);
    if (typeof raw === "string" && raw.length) return normalizeState(JSON.parse(raw));
  } catch (error) { console.warn("[VN VampireCraft] State load failed: " + error); }
  return initialState();
}
let state = loadState();
let dirty = true;
function saveState() {
  try { world.setDynamicProperty(STATE_KEY, JSON.stringify(state)); dirty = false; }
  catch (error) { console.warn("[VN VampireCraft] State save failed: " + error); }
}
function announce(message) { for (const player of world.getAllPlayers()) player.sendMessage(message); }
function growFactions() {
  for (const faction of Object.values(state.factions)) {
    const use = Math.max(1, Math.ceil(faction.population / 80));
    faction.food = Math.max(0, faction.food - use);
    if (faction.food > 20) {
      faction.population = Math.min(9999, faction.population + Math.ceil(faction.population * 0.01));
      faction.morale = Math.min(100, faction.morale + 1);
    } else {
      faction.population = Math.max(10, faction.population - Math.ceil(faction.population * 0.02));
      faction.morale = Math.max(10, faction.morale - 2);
    }
    faction.food = Math.min(9999, faction.food + Math.max(2, faction.territories.length * 3));
    faction.power = Math.max(10, Math.min(100, Math.round(faction.power * 0.8 + faction.morale * 0.1 + faction.territories.length * 2)));
  }
  dirty = true;
}
function resolveJuneWar() {
  const human = state.factions.human, vampire = state.factions.vampire;
  const score = f => f.power + f.morale * 0.25 + f.population * 0.02 + f.territories.length * 5;
  const h = score(human), v = score(vampire);
  const winnerId = h === v ? (state.calendar.year % 2 ? "human" : "vampire") : (h > v ? "human" : "vampire");
  const loserId = winnerId === "human" ? "vampire" : "human";
  const winner = state.factions[winnerId], loser = state.factions[loserId];
  const territory = loser.territories.length > 1 ? loser.territories.pop() : null;
  if (territory) winner.territories.push(territory);
  winner.morale = Math.min(100, winner.morale + 8);
  loser.morale = Math.max(10, loser.morale - 5);
  winner.power = Math.min(100, winner.power + 4);
  loser.power = Math.max(10, loser.power - 3);
  state.history.push({ year: state.calendar.year, month: 6, winner: winnerId, loser: loserId, territoryTransferred: territory, surrender: true, losingFactionContinues: true });
  state.history = state.history.slice(-MAX_HISTORY);
  dirty = true;
  announce(`§6[VN VampireCraft] Đại Chiến Tháng 6 năm ${state.calendar.year} kết thúc. Phe thắng: ${winnerId === "human" ? "Con Người" : "Ma Cà Rồng"}.`);
  announce(territory ? `§eLãnh thổ chuyển giao: ${territory}. Phe thua vẫn tiếp tục tồn tại.` : "§eHai phe giữ nguyên lãnh thổ cốt lõi. Phe thua vẫn tiếp tục tồn tại.");
}
function advanceMonth() {
  state.calendar.month += 1;
  if (state.calendar.month > 12) { state.calendar.month = 1; state.calendar.year += 1; }
  if (state.calendar.month === 6) resolveJuneWar(); else growFactions();
  dirty = true;
}
const NPC_ROLES = {
  human: {
    guard: { typeId: "vnvc:human_guard", label: "Lính Canh Con Người" },
    farmer: { typeId: "vnvc:human_farmer", label: "Nông Dân Con Người" },
    merchant: { typeId: "vnvc:human_merchant", label: "Thương Nhân Con Người" }
  },
  vampire: {
    scout: { typeId: "vnvc:vampire_scout", label: "Trinh Sát Ma Cà Rồng" },
    warrior: { typeId: "vnvc:vampire_warrior", label: "Chiến Binh Ma Cà Rồng" },
    noble: { typeId: "vnvc:vampire_noble", label: "Quý Tộc Ma Cà Rồng" }
  }
};
function spawnNpcAt(dimension, faction, role, location) {
  const definition = NPC_ROLES[faction]?.[role];
  if (!definition) return null;
  const entity = dimension.spawnEntity(definition.typeId, location);
  entity.addTag(faction === "human" ? "vnvc_human" : "vnvc_vampire");
  entity.addTag("vnvc_npc");
  entity.addTag("vnvc_role_" + role);
  entity.nameTag = (faction === "human" ? "§a" : "§5") + definition.label;
  return entity;
}
function spawnFactionNpc(player, faction, role = null) {
  const selected = role || (faction === "human" ? "guard" : "scout");
  const direction = player.getViewDirection();
  const location = { x: player.location.x + direction.x * 2, y: player.location.y, z: player.location.z + direction.z * 2 };
  const entity = spawnNpcAt(player.dimension, faction, selected, location);
  if (!entity) { player.sendMessage("§cVai trò NPC không hợp lệ. Dùng !vnvc help."); return; }
  player.sendMessage("§aĐã tạo: " + NPC_ROLES[faction][selected].label + ".");
}
function buildCamp(player, faction) {
  const direction = player.getViewDirection();
  const center = { x: Math.floor(player.location.x + direction.x * 12), y: Math.floor(player.location.y), z: Math.floor(player.location.z + direction.z * 12) };
  const dimension = player.dimension;
  const palette = faction === "human"
    ? { floor: "minecraft:oak_planks", wall: "minecraft:oak_log", roof: "minecraft:green_wool", banner: "minecraft:lime_wool" }
    : { floor: "minecraft:deepslate_tiles", wall: "minecraft:deepslate_bricks", roof: "minecraft:purple_wool", banner: "minecraft:magenta_wool" };
  const block = (x, y, z, type) => {
    const target = dimension.getBlock({ x, y, z });
    if (target) target.setType(type);
  };
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) block(center.x+x,center.y-1,center.z+z,palette.floor);
  for (let x = -3; x <= 3; x++) for (let y = 0; y <= 3; y++) {
    block(center.x+x,center.y+y,center.z-3,palette.wall);
    block(center.x+x,center.y+y,center.z+3,palette.wall);
  }
  for (let z = -2; z <= 2; z++) for (let y = 0; y <= 3; y++) {
    block(center.x-3,center.y+y,center.z+z,palette.wall);
    block(center.x+3,center.y+y,center.z+z,palette.wall);
  }
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) block(center.x+x,center.y+4,center.z+z,palette.roof);
  block(center.x,center.y+2,center.z+3,"minecraft:air");
  block(center.x,center.y+1,center.z+3,"minecraft:air");
  block(center.x,center.y+3,center.z,palette.banner);
  const roles = faction === "human" ? ["guard","farmer","merchant"] : ["scout","warrior","noble"];
  for (let i = 0; i < roles.length; i++) spawnNpcAt(dimension,faction,roles[i],{x:center.x+(i-1)*2,y:center.y,z:center.z-1});
  player.sendMessage("§aĐã dựng tiền đồn " + (faction === "human" ? "Con Người" : "Ma Cà Rồng") + " và tạo 3 NPC. Kiểm tra khu vực phía trước.");
}

const interactionCooldown = new Map();
function playerInventory(player) {
  const component = player.getComponent("minecraft:inventory");
  return component?.container || null;
}
function countItem(container, typeId) {
  let total = 0;
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    if (item?.typeId === typeId) total += item.amount;
  }
  return total;
}
function removeItems(container, typeId, amount) {
  let remaining = amount;
  for (let i = 0; i < container.size && remaining > 0; i++) {
    const item = container.getItem(i);
    if (!item || item.typeId !== typeId) continue;
    const take = Math.min(item.amount, remaining);
    if (take === item.amount) container.setItem(i, undefined);
    else { item.amount -= take; container.setItem(i, item); }
    remaining -= take;
  }
  return remaining === 0;
}
function giveItem(player, typeId, amount) {
  const container = playerInventory(player);
  if (!container) { player.sendMessage("§cKhông thể truy cập túi đồ."); return false; }
  const leftover = container.addItem(new ItemStack(typeId, amount));
  if (leftover) { player.sendMessage("§cTúi đồ đã đầy."); return false; }
  return true;
}
function interactWithNpc(player, entity) {
  if (!entity.hasTag("vnvc_npc")) return;
  const key = player.id + ":" + entity.id;
  const now = system.currentTick;
  if (now - (interactionCooldown.get(key) ?? -1000) < 40) return;
  interactionCooldown.set(key, now);
  const inventory = playerInventory(player);
  if (!inventory) { player.sendMessage("§cKhông thể đọc túi đồ của bạn."); return; }

  if (entity.hasTag("vnvc_role_merchant")) {
    if (countItem(inventory, "minecraft:emerald") < 5) {
      player.sendMessage("§eThương nhân: Cần 5 ngọc lục bảo để đổi 1 bánh mì.");
      return;
    }
    if (!removeItems(inventory, "minecraft:emerald", 5)) return;
    if (!giveItem(player, "minecraft:bread", 1)) {
      inventory.addItem(new ItemStack("minecraft:emerald", 5));
      return;
    }
    player.sendMessage("§aGiao dịch thành công: -5 ngọc lục bảo, +1 bánh mì.");
  } else if (entity.hasTag("vnvc_role_farmer")) {
    if (giveItem(player, "minecraft:bread", 1)) player.sendMessage("§aNông dân tặng bạn 1 bánh mì.");
  } else if (entity.hasTag("vnvc_role_guard")) {
    player.sendMessage("§aLính canh: Khu định cư Con Người đang được bảo vệ.");
  } else if (entity.hasTag("vnvc_role_scout")) {
    player.sendMessage("§5Trinh sát: Khu vực lãnh địa đã được ghi nhận.");
  } else if (entity.hasTag("vnvc_role_warrior")) {
    player.sendMessage("§5Chiến binh: Thành trì Ma Cà Rồng đang được canh phòng.");
  } else if (entity.hasTag("vnvc_role_noble")) {
    const score = (player.getDynamicProperty("vnvc:diplomacy") ?? 0) + 1;
    player.setDynamicProperty("vnvc:diplomacy", score);
    player.sendMessage("§dQuý tộc: Cảm ơn vì đã chọn đối thoại. Điểm ngoại giao: " + score);
  } else {
    player.sendMessage("§7NPC: Xin chào!");
  }
}

function showStatus(player) {
  const h=state.factions.human,v=state.factions.vampire,c=state.calendar;
  player.sendMessage(`§a[Con Người] Sức mạnh ${h.power} | Dân số ${h.population} | Lương thực ${h.food} | Tinh thần ${h.morale} | Lãnh thổ: ${h.territories.join(", ")}`);
  player.sendMessage(`§5[Ma Cà Rồng] Sức mạnh ${v.power} | Dân số ${v.population} | Lương thực ${v.food} | Tinh thần ${v.morale} | Lãnh thổ: ${v.territories.join(", ")}`);
  player.sendMessage(`§eLịch thế giới: năm ${c.year}, tháng ${c.month}, ngày ${c.day}. Lịch sử: ${state.history.length}.`);
}
function showHistory(player) {
  if (!state.history.length) { player.sendMessage("§7Chưa có Đại Chiến Tháng 6 nào được ghi lại."); return; }
  player.sendMessage("§6=== LỊCH SỬ ĐẠI CHIẾN ===");
  for (const record of state.history.slice(-5).reverse()) {
    const winner=record.winner==="human"?"Con Người":"Ma Cà Rồng", loser=record.loser==="human"?"Con Người":"Ma Cà Rồng";
    player.sendMessage(`§eNăm ${record.year}: ${winner} thắng ${loser}; lãnh thổ: ${record.territoryTransferred || "không chuyển giao"}.`);
  }
}
function showHelp(player) {
  player.sendMessage("§6=== VN VampireCraft ===");
  player.sendMessage("§e!vnvc human [guard|farmer|merchant] §7- tạo một NPC Con Người");
  player.sendMessage("§e!vnvc vampire [scout|warrior|noble] §7- tạo một NPC Ma Cà Rồng");
  player.sendMessage("§e!vnvc camp human §7- dựng tiền đồn Người và 3 NPC");
  player.sendMessage("§e!vnvc camp vampire §7- dựng tiền đồn Ma Cà Rồng và 3 NPC");
  player.sendMessage("§e!vnvc status | history | help");
}
function handleCommand(player, raw) {
  const parts=raw.trim().toLowerCase().split(/\s+/);
  if (parts[0]!=="!vnvc") return false;
  try {
    switch(parts[1]||"help") {
      case "human": spawnFactionNpc(player,"human",parts[2]||"guard"); break;
      case "vampire": spawnFactionNpc(player,"vampire",parts[2]||"scout"); break;
      case "camp":
        if (parts[2]==="human"||parts[2]==="vampire") buildCamp(player,parts[2]);
        else player.sendMessage("§cDùng !vnvc camp human hoặc !vnvc camp vampire.");
        break;
      case "status": showStatus(player); break;
      case "history": showHistory(player); break;
      default: showHelp(player); break;
    }
  } catch(error) {
    player.sendMessage("§cLệnh VNVC gặp lỗi: "+error);
    console.warn("[VN VampireCraft] Command error: "+error);
  }
  return true;
}
world.beforeEvents.chatSend.subscribe(event => {
  if (!event.message.trim().toLowerCase().startsWith("!vnvc")) return;
  event.cancel = true;
  const player=event.sender,message=event.message;
  system.run(() => handleCommand(player,message));
});
system.runInterval(() => {
  state.calendar.ticksIntoMonth += 1;
  if (state.calendar.ticksIntoMonth >= TICKS_PER_MONTH) {
    state.calendar.ticksIntoMonth -= TICKS_PER_MONTH;
    advanceMonth();
  }
  state.calendar.ticksIntoDay += 1;
  if (state.calendar.ticksIntoDay >= TICKS_PER_DAY) {
    state.calendar.ticksIntoDay = 0;
    state.calendar.day += 1;
    if (state.calendar.day > 30) state.calendar.day = 1;
  }
  if (dirty && system.currentTick % SAVE_INTERVAL === 0) saveState();
},1);

// VIRUS ma cà rồng: ba lần bị thực thể ma cà rồng đánh sẽ hoàn tất chuyển hóa.
const infectionHits = new Map();
const npcInfectionHits = new Map();
world.afterEvents.entityHurt.subscribe((event) => {
  const target = event.hurtEntity;
  const attacker = event.damageSource?.damagingEntity;
  if (!target || !attacker || !attacker.hasTag?.("vnvc_vampire")) return;
  const isPlayer = target.typeId === "minecraft:player";
  const isHumanNpc = target.hasTag?.("vnvc_human") && target.hasTag?.("vnvc_npc");
  if (!isPlayer && !isHumanNpc) return;
  const counters = isPlayer ? infectionHits : npcInfectionHits;
  const id = target.id;
  const hits = (counters.get(id) ?? 0) + 1;
  counters.set(id, hits);
  if (hits < 3) {
    if (isPlayer) target.sendMessage(`§5[VIRUS ma cà rồng] Mức phơi nhiễm: ${hits}/3.`);
    return;
  }
  counters.delete(id);
  if (isPlayer) {
    target.setDynamicProperty("vnvc:faction", "vampire");
    target.setDynamicProperty("vnvc:infection", 100);
    target.nameTag = "§5" + target.name;
    target.sendMessage("§5[VIRUS ma cà rồng] Chuyển hóa hoàn tất. Bạn đã gia nhập phe Ma Cà Rồng.");
    target.sendMessage("§7Dùng !vnvc status để xem tình hình hai phe.");
  } else {
    try {
      const loc = target.location;
      const dim = target.dimension;
      spawnNpcAt(dim, "vampire", "scout", loc);
      target.remove();
      announce("§5[VIRUS ma cà rồng] Một NPC Con Người đã chuyển hóa thành Ma Cà Rồng.");
    } catch (error) {
      console.warn("[VN VampireCraft] NPC conversion failed: " + error);
    }
  }
});
world.afterEvents.worldInitialize.subscribe(() => {
  saveState();
  console.warn("[VN VampireCraft] World simulation v2 initialized.");
});
world.afterEvents.playerInteractWithEntity.subscribe(event => {
  try { interactWithNpc(event.player, event.target); }
  catch (error) { event.player.sendMessage("§cTương tác NPC gặp lỗi: " + error); console.warn("[VN VampireCraft] NPC interaction error: " + error); }
});
world.afterEvents.playerSpawn.subscribe(event => {
  if (!event.initialSpawn) return;
  const c=state.calendar;
  event.player.sendMessage(`§5[VN VampireCraft] Thế giới năm ${c.year}, tháng ${c.month}, ngày ${c.day}.`);
  event.player.sendMessage("§7Gõ !vnvc help. Dựng tiền đồn: !vnvc camp human hoặc !vnvc camp vampire.");
});
