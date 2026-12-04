export const MONTHS_PER_YEAR = 12;
export const TICKS_PER_MONTH = 24000;

export function createInitialWorldState(seed = "world") {
  return {
    schemaVersion: 1,
    seed,
    calendar: { year: 1, month: 1, ticksIntoMonth: 0 },
    factions: {
      human: { power: 50, territories: ["central_plains"], status: "active" },
      vampire: { power: 50, territories: ["shadow_forest"], status: "active" }
    },
    history: []
  };
}

export function advanceCalendar(state, ticks = 1) {
  const next = structuredClone(state);
  next.calendar.ticksIntoMonth += ticks;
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

export function resolveJuneWar(state) {
  const next = structuredClone(state);
  const human = next.factions.human;
  const vampire = next.factions.vampire;
  const hs = human.power + human.territories.length * 5;
  const vs = vampire.power + vampire.territories.length * 5;
  const winner = hs === vs
    ? (next.calendar.year % 2 ? "human" : "vampire")
    : (hs > vs ? "human" : "vampire");
  const loser = winner === "human" ? "vampire" : "human";
  const transferred = next.factions[loser].territories.pop() ?? null;
  if (transferred) next.factions[winner].territories.push(transferred);
  next.history.push({
    year: next.calendar.year,
    month: 6,
    winner,
    loser,
    result: "territory_transfer_and_surrender",
    territoryTransferred: transferred,
    losingFactionContinues: true,
    totalElimination: false
  });
  next.factions[winner].power = Math.min(100, next.factions[winner].power + 3);
  next.factions[loser].power = Math.max(10, next.factions[loser].power - 2);
  return next;
}
