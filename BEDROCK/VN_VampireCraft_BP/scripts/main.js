import { world, system } from "@minecraft/server";

const STATE_KEY = "vnvampirecraft:world_state";
const TICKS_PER_MONTH = 24000;
const SAVE_INTERVAL = 100;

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
});
