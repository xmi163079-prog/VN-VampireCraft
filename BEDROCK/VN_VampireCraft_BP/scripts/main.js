import { world, system } from "@minecraft/server";

const STATE_KEY = "vnvampirecraft:world_state";
const TICKS_PER_DAY = 24000;
const DAYS_PER_MONTH = 30;
const TICKS_PER_MONTH = TICKS_PER_DAY * DAYS_PER_MONTH;
const SAVE_INTERVAL = 200;
const MAX_HISTORY = 20;

function initialState() {
  return {
    schemaVersion: 2,
    calendar: { year: 1, month: 1, day: 1, ticksIntoDay: 0, ticksIntoMonth: 0 },
    factions: {
      human: {
        power: 50, population: 120, food: 100, morale: 60,
        territories: ["central_plains", "sunfield_village", "stonewatch"]
      },
      vampire: {
        power: 50, population: 90, food: 100, morale: 60,
        territories: ["shadow_forest", "nightfall_keep", "crimson_hollow"]
      }
    },
    history: []
  };
}

function normalizeState(value) {
  const base = initialState();
  if (!value || typeof value !== "object") return base;
  const result = { ...base, ...value, calendar: { ...base.calendar, ...(value.calendar || {}) } };
  for (const factionId of ["human", "vampire"]) {
    const oldFaction = value.factions?.[factionId] || {};
    result.factions[factionId] = {
      ...base.factions[factionId],
      ...oldFaction,
      territories: Array.isArray(oldFaction.territories)
        ? oldFaction.territories
        : base.factions[factionId].territories
    };
  }
  result.history = Array.isArray(value.history) ? value.history.slice(-MAX_HISTORY) : [];
  result.schemaVersion = 2;
  return result;
}

function loadState() {
  try {
    const raw = world.getDynamicProperty(STATE_KEY);
    if (typeof raw === "string" && raw.length) return normalizeState(JSON.parse(raw));
  } catch (error) {
    console.warn("[VN VampireCraft] State load failed: " + error);
  }
  return initialState();
}

let state = loadState();
let dirty = true;

function saveState() {
  try {
    world.setDynamicProperty(STATE_KEY, JSON.stringify(state));
    dirty = false;
  } catch (error) {
    console.warn("[VN VampireCraft] State save failed: " + error);
  }
}

function announce(message) {
  for (const player of world.getAllPlayers()) player.sendMessage(message);
}

function growFactions() {
  for (const faction of Object.values(state.factions)) {
    const foodUse = Math.max(1, Math.ceil(faction.population / 80));
    faction.food = Math.max(0, faction.food - foodUse);
    if (faction.food > 20) {
      faction.population = Math.min(9999, faction.population + Math.ceil(faction.population * 0.01));
      faction.morale = Math.min(100, faction.morale + 1);
    } else {
      faction.population = Math.max(10, faction.population - Math.ceil(faction.population * 0.02));
      faction.morale = Math.max(10, faction.morale - 2);
    }
    faction.food = Math.min(9999, faction.food + Math.max(2, faction.territories.length * 3));
    faction.power = Math.max(10, Math.min(100, Math.round(
      faction.power * 0.8 + faction.morale * 0.1 + faction.territories.length * 2
    )));
  }
  dirty = true;
}

function resolveJuneWar() {
  const human = state.factions.human;
  const vampire = state.factions.vampire;
  const score = faction => faction.power + faction.morale * 0.25 +
    faction.population * 0.02 + faction.territories.length * 5;
  const h = score(human);
  const v = score(vampire);
  const winnerId = h === v
    ? (state.calendar.year % 2 ? "human" : "vampire")
    : (h > v ? "human" : "vampire");
  const loserId = winnerId === "human" ? "vampire" : "human";
  const winner = state.factions[winnerId];
  const loser = state.factions[loserId];

  // Each faction keeps its capital; a losing faction is never removed.
  const territory = loser.territories.length > 1 ? loser.territories.pop() : null;
  if (territory) winner.territories.push(territory);
  winner.morale = Math.min(100, winner.morale + 8);
  loser.morale = Math.max(10, loser.morale - 5);
  winner.power = Math.min(100, winner.power + 4);
  loser.power = Math.max(10, loser.power - 3);

  state.history.push({
    year: state.calendar.year,
    month: 6,
    winner: winnerId,
    loser: loserId,
    territoryTransferred: territory,
    surrender: true,
    losingFactionContinues: true
  });
  state.history = state.history.slice(-MAX_HISTORY);
  dirty = true;
  announce(`§6[VN VampireCraft] Đại Chiến Tháng 6 năm ${state.calendar.year} kết thúc. Phe thắng: ${winnerId === "human" ? "Con Người" : "Ma Cà Rồng"}.`);
  announce(territory
    ? `§eLãnh thổ chuyển giao: ${territory}. Phe thua vẫn tiếp tục tồn tại.`
    : "§eHai phe giữ nguyên lãnh thổ cốt lõi. Phe thua vẫn tiếp tục tồn tại.");
}

function advanceMonth() {
  state.calendar.month += 1;
  if (state.calendar.month > 12) {
    state.calendar.month = 1;
    state.calendar.year += 1;
  }
  if (state.calendar.month === 6) resolveJuneWar();
  else growFactions();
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

function spawnFactionNpc(player, faction, role = null) {
  const roles = NPC_ROLES[faction];
  const selectedRole = role || (faction === "human" ? "guard" : "scout");
  const definition = roles?.[selectedRole];
  if (!definition) {
    player.sendMessage("§cVai trò NPC không hợp lệ. Dùng !vnvc help.");
    return;
  }
  const direction = player.getViewDirection();
  const location = {
    x: player.location.x + direction.x * 2,
    y: player.location.y,
    z: player.location.z + direction.z * 2
  };
  const entity = player.dimension.spawnEntity(definition.typeId, location);
  entity.addTag(faction === "human" ? "vnvc_human" : "vnvc_vampire");
  entity.addTag("vnvc_npc");
  entity.addTag("vnvc_role_" + selectedRole);
  entity.nameTag = faction === "human" ? "§a" + definition.label : "§5" + definition.label;
  player.sendMessage("§aĐã tạo: " + definition.label + ".");
}

function showStatus(player) {
  const h = state.factions.human;
  const v = state.factions.vampire;
  player.sendMessage(`§a[Con Người] Sức mạnh ${h.power} | Dân số ${h.population} | Lương thực ${h.food} | Tinh thần ${h.morale} | Lãnh thổ: ${h.territories.join(", ")}`);
  player.sendMessage(`§5[Ma Cà Rồng] Sức mạnh ${v.power} | Dân số ${v.population} | Lương thực ${v.food} | Tinh thần ${v.morale} | Lãnh thổ: ${v.territories.join(", ")}`);
  const c = state.calendar;
  player.sendMessage(`§eLịch thế giới: năm ${c.year}, tháng ${c.month}, ngày ${c.day}.`);
  player.sendMessage(`§7Lịch sử Đại Chiến được lưu: ${state.history.length} bản ghi gần nhất.`);
}

function showHistory(player) {
  if (!state.history.length) {
    player.sendMessage("§7Chưa có Đại Chiến Tháng 6 nào được ghi lại.");
    return;
  }
  player.sendMessage("§6=== LỊCH SỬ ĐẠI CHIẾN ===");
  for (const record of state.history.slice(-5).reverse()) {
    const winner = record.winner === "human" ? "Con Người" : "Ma Cà Rồng";
    const loser = record.loser === "human" ? "Con Người" : "Ma Cà Rồng";
    player.sendMessage(`§eNăm ${record.year}: ${winner} thắng ${loser}; lãnh thổ: ${record.territoryTransferred || "không chuyển giao"}.`);
  }
}

function showHelp(player) {
  player.sendMessage("§6=== VN VampireCraft ===");
  player.sendMessage("§e!vnvc human [guard|farmer|merchant] §7- tạo NPC Con Người");
  player.sendMessage("§e!vnvc vampire [scout|warrior|noble] §7- tạo NPC Ma Cà Rồng");
  player.sendMessage("§e!vnvc status §7- xem dân số, tài nguyên, tinh thần và lãnh thổ");
  player.sendMessage("§e!vnvc history §7- xem 5 Đại Chiến gần nhất");
  player.sendMessage("§e!vnvc help §7- xem trợ giúp");
}

function handleCommand(player, rawMessage) {
  const parts = rawMessage.trim().toLowerCase().split(/\s+/);
  if (parts[0] !== "!vnvc") return false;
  try {
    switch (parts[1] || "help") {
      case "human": spawnFactionNpc(player, "human", parts[2] || "guard"); break;
      case "vampire": spawnFactionNpc(player, "vampire", parts[2] || "scout"); break;
      case "status": showStatus(player); break;
      case "history": showHistory(player); break;
      default: showHelp(player); break;
    }
  } catch (error) {
    player.sendMessage("§cLệnh VNVC gặp lỗi: " + error);
    console.warn("[VN VampireCraft] Command error: " + error);
  }
  return true;
}

world.beforeEvents.chatSend.subscribe(event => {
  if (!event.message.trim().toLowerCase().startsWith("!vnvc")) return;
  event.cancel = true;
  const player = event.sender;
  const message = event.message;
  system.run(() => handleCommand(player, message));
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
    if (state.calendar.day > DAYS_PER_MONTH) state.calendar.day = 1;
  }
  if (dirty && system.currentTick % SAVE_INTERVAL === 0) saveState();
}, 1);

world.afterEvents.worldInitialize.subscribe(() => {
  saveState();
  console.warn("[VN VampireCraft] World simulation v2 initialized.");
});

world.afterEvents.playerSpawn.subscribe(event => {
  if (!event.initialSpawn) return;
  const c = state.calendar;
  event.player.sendMessage(`§5[VN VampireCraft] Thế giới năm ${c.year}, tháng ${c.month}, ngày ${c.day}.`);
  event.player.sendMessage("§7Gõ !vnvc help để xem lệnh.");
});
