export const MONTHS_PER_YEAR = 12;
export const DAYS_PER_MONTH = 30;
export const TICKS_PER_DAY = 24000;
export const TICKS_PER_MONTH = TICKS_PER_DAY * DAYS_PER_MONTH;
export const MAX_WAR_HISTORY = 20;

const FACTION_DEFAULTS = {
  human: {
    power: 50, population: 120, food: 100, morale: 60,
    territories: ["central_plains", "sunfield_village", "stonewatch"]
  },
  vampire: {
    power: 50, population: 90, food: 100, morale: 60,
    territories: ["shadow_forest", "nightfall_keep", "crimson_hollow"]
  }
};

export function createInitialWorldState(seed = "world") {
  return {
    schemaVersion: 2,
    seed,
    calendar: { year: 1, month: 1, day: 1, ticksIntoDay: 0, ticksIntoMonth: 0 },
    factions: structuredClone(FACTION_DEFAULTS),
    history: []
  };
}

export function normalizeWorldState(input, seed = "world") {
  const base = createInitialWorldState(seed);
  if (!input || typeof input !== "object") return base;
  const output = {
    ...base,
    ...input,
    calendar: { ...base.calendar, ...(input.calendar ?? {}) },
    factions: { ...base.factions },
    history: Array.isArray(input.history) ? input.history.slice(-MAX_WAR_HISTORY) : []
  };
  for (const id of Object.keys(FACTION_DEFAULTS)) {
    const old = input.factions?.[id] ?? {};
    output.factions[id] = {
      ...base.factions[id],
      ...old,
      territories: Array.isArray(old.territories)
        ? [...old.territories]
        : [...base.factions[id].territories]
    };
  }
  output.schemaVersion = 2;
  return output;
}

export function advanceCalendar(state, ticks = 1) {
  if (!Number.isSafeInteger(ticks) || ticks < 0) {
    throw new TypeError("ticks must be a non-negative safe integer");
  }
  const next = structuredClone(state);
  next.calendar.ticksIntoMonth += ticks;
  next.calendar.ticksIntoDay += ticks;
  while (next.calendar.ticksIntoDay >= TICKS_PER_DAY) {
    next.calendar.ticksIntoDay -= TICKS_PER_DAY;
    next.calendar.day += 1;
    if (next.calendar.day > DAYS_PER_MONTH) next.calendar.day = 1;
  }
  while (next.calendar.ticksIntoMonth >= TICKS_PER_MONTH) {
    next.calendar.ticksIntoMonth -= TICKS_PER_MONTH;
    next.calendar.month += 1;
    if (next.calendar.month > MONTHS_PER_YEAR) {
      next.calendar.month = 1;
      next.calendar.year += 1;
    }
  }
  return next;
}

export function simulateMonthlyGrowth(state) {
  const next = structuredClone(state);
  for (const faction of Object.values(next.factions)) {
    const consumption = Math.max(1, Math.ceil(faction.population / 80));
    faction.food = Math.max(0, faction.food - consumption);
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
  return next;
}

export function resolveJuneWar(state) {
  const next = structuredClone(state);
  const score = faction => faction.power + faction.morale * 0.25 +
    faction.population * 0.02 + faction.territories.length * 5;
  const humanScore = score(next.factions.human);
  const vampireScore = score(next.factions.vampire);
  const winner = humanScore === vampireScore
    ? (next.calendar.year % 2 ? "human" : "vampire")
    : (humanScore > vampireScore ? "human" : "vampire");
  const loser = winner === "human" ? "vampire" : "human";
  const winningFaction = next.factions[winner];
  const losingFaction = next.factions[loser];
  const transferred = losingFaction.territories.length > 1
    ? losingFaction.territories.pop()
    : null;

  if (transferred) winningFaction.territories.push(transferred);
  winningFaction.morale = Math.min(100, winningFaction.morale + 8);
  losingFaction.morale = Math.max(10, losingFaction.morale - 5);
  winningFaction.power = Math.min(100, winningFaction.power + 4);
  losingFaction.power = Math.max(10, losingFaction.power - 3);

  next.history.push({
    year: next.calendar.year,
    month: 6,
    winner,
    loser,
    territoryTransferred: transferred,
    surrender: true,
    losingFactionContinues: true
  });
  next.history = next.history.slice(-MAX_WAR_HISTORY);
  return next;
}
