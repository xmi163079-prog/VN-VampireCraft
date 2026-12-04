import { world, system } from "@minecraft/server";

const STATE_KEY = "vnvampirecraft:world_state";
const TICKS_PER_MONTH = 24000;
const SAVE_INTERVAL = 100;
const NPC_TAGS = ["vnvc_human", "vnvc_vampire"];

function initialState() {
  return {
    schemaVersion: 1,
    calendar: { year: 1, month: 1, ticksIntoMonth: 0 },
    factions: {
      human: { power: 50, territories: ["central_plains"] },
      vampire: { power: 50, territories: ["shadow_forest"] }
    },
    history: []
  };
}

function loadState() {
  try {
    const raw = world.getDynamicProperty(STATE_KEY);
    if (typeof raw === "string" && raw.length) return JSON.parse(raw);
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

function resolveJuneWar() {
  const human = state.factions.human;
  const vampire = state.factions.vampire;
  const h = human.power + human.territories.length * 5;
  const v = vampire.power + vampire.territories.length * 5;
  const winner = h === v
    ? (state.calendar.year % 2 ? "human" : "vampire")
    : (h > v ? "human" : "vampire");
  const loser = winner === "human" ? "vampire" : "human";
  const lost = state.factions[loser].territories;
  const territory = lost.length ? lost.pop() : null;
  if (territory) state.factions[winner].territories.push(territory);

  state.history.push({
    year: state.calendar.year,
    month: 6,
    winner,
    loser,
    territoryTransferred: territory,
    surrender: true,
    losingFactionContinues: true
  });
  state.factions[winner].power = Math.min(100, state.factions[winner].power + 3);
  state.factions[loser].power = Math.max(10, state.factions[loser].power - 2);
  dirty = true;

  for (const player of world.getAllPlayers()) {
    player.sendMessage(
      `§6[VN VampireCraft] Đại Chiến Tháng 6 năm ${state.calendar.year} đã kết thúc. Phe thắng: ${winner === "human" ? "Con Người" : "Ma Cà Rồng"}.`
    );
  }
}

function advanceMonth() {
  state.calendar.month += 1;
  if (state.calendar.month > 12) {
    state.calendar.month = 1;
    state.calendar.year += 1;
  }
  if (state.calendar.month === 6) resolveJuneWar();
  dirty = true;
}

function spawnFactionNpc(player, faction) {
  const direction = player.getViewDirection();
  const location = {
    x: player.location.x + direction.x * 2,
    y: player.location.y,
    z: player.location.z + direction.z * 2
  };
  const dimension = player.dimension;
  // These are temporary vanilla-entity stand-ins, not final custom vampire/human models.
  const isHuman = faction === "human";
  const typeId = isHuman ? "minecraft:villager_v2" : "minecraft:wandering_trader";
  const entity = dimension.spawnEntity(typeId, location);
  entity.addTag(isHuman ? "vnvc_human" : "vnvc_vampire");
  entity.addTag("vnvc_npc_prototype");
  entity.nameTag = isHuman ? "§aDân cư Con Người" : "§5Sứ giả Ma Cà Rồng";
  player.sendMessage(
    isHuman
      ? "§aĐã tạo NPC Con Người thử nghiệm. Mô hình hiện dùng dân làng vanilla."
      : "§5Đã tạo NPC phe Ma Cà Rồng thử nghiệm. Mô hình hiện dùng thương nhân lang thang vanilla."
  );
}

function showStatus(player) {
  const human = state.factions.human;
  const vampire = state.factions.vampire;
  player.sendMessage(`§a[Con Người] Sức mạnh: ${human.power}; lãnh thổ: ${human.territories.join(", ")}`);
  player.sendMessage(`§5[Ma Cà Rồng] Sức mạnh: ${vampire.power}; lãnh thổ: ${vampire.territories.join(", ")}`);
  player.sendMessage(`§eLịch thế giới: năm ${state.calendar.year}, tháng ${state.calendar.month}.`);
  player.sendMessage(`§7Lịch sử Đại Chiến: ${state.history.length} bản ghi.`);
}

function handleCommand(player, rawMessage) {
  const parts = rawMessage.trim().toLowerCase().split(/\s+/);
  if (parts[0] !== "!vnvc") return false;
  const command = parts[1] || "help";
  try {
    if (command === "human") spawnFactionNpc(player, "human");
    else if (command === "vampire") spawnFactionNpc(player, "vampire");
    else if (command === "status") showStatus(player);
    else {
      player.sendMessage("§6VN VampireCraft commands:");
      player.sendMessage("§e!vnvc human §7- tạo NPC Con Người thử nghiệm");
      player.sendMessage("§e!vnvc vampire §7- tạo NPC phe Ma Cà Rồng thử nghiệm");
      player.sendMessage("§e!vnvc status §7- xem trạng thái hai phe và lịch thế giới");
    }
  } catch (error) {
    player.sendMessage("§cKhông thể thực hiện lệnh VNVC: " + error);
    console.warn("[VN VampireCraft] Command error: " + error);
  }
  return true;
}

world.beforeEvents.chatSend.subscribe((event) => {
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
  if (dirty && system.currentTick % SAVE_INTERVAL === 0) saveState();
}, 1);

world.afterEvents.worldInitialize.subscribe(() => {
  saveState();
  console.warn("[VN VampireCraft] World simulation prototype initialized.");
});

world.afterEvents.playerSpawn.subscribe((event) => {
  if (!event.initialSpawn) return;
  const c = state.calendar;
  event.player.sendMessage(
    `§5[VN VampireCraft] Thế giới năm ${c.year}, tháng ${c.month}. Hai phe đang phát triển lãnh thổ.`
  );
  event.player.sendMessage("§7Gõ !vnvc help để xem lệnh tạo NPC thử nghiệm.");
});
