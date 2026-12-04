import test from "node:test";
import assert from "node:assert/strict";
import {
  TICKS_PER_DAY,
  TICKS_PER_MONTH,
  createInitialWorldState,
  normalizeWorldState,
  advanceCalendar,
  simulateMonthlyGrowth,
  resolveJuneWar
} from "../src/world-state.js";

test("initial world contains both persistent factions", () => {
  const state = createInitialWorldState("test-world");
  assert.equal(state.schemaVersion, 2);
  assert.equal(state.seed, "test-world");
  assert.ok(state.factions.human.territories.length >= 1);
  assert.ok(state.factions.vampire.territories.length >= 1);
});

test("legacy schema is normalized without losing territory data", () => {
  const legacy = {
    schemaVersion: 1,
    calendar: { year: 3, month: 4, ticksIntoMonth: 50 },
    factions: {
      human: { power: 70, territories: ["old_human_land"] },
      vampire: { power: 40, territories: ["old_vampire_land"] }
    },
    history: []
  };
  const migrated = normalizeWorldState(legacy);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.calendar.year, 3);
  assert.deepEqual(migrated.factions.human.territories, ["old_human_land"]);
  assert.deepEqual(migrated.factions.vampire.territories, ["old_vampire_land"]);
});

test("calendar advances days and months consistently", () => {
  const state = createInitialWorldState();
  const afterDay = advanceCalendar(state, TICKS_PER_DAY);
  assert.equal(afterDay.calendar.day, 2);
  assert.equal(afterDay.calendar.month, 1);

  const afterMonth = advanceCalendar(state, TICKS_PER_MONTH);
  assert.equal(afterMonth.calendar.month, 2);
  assert.equal(afterMonth.calendar.day, 1);
});

test("calendar rejects invalid tick counts", () => {
  const state = createInitialWorldState();
  assert.throws(() => advanceCalendar(state, -1), TypeError);
  assert.throws(() => advanceCalendar(state, 1.5), TypeError);
});

test("monthly growth keeps faction values within configured bounds", () => {
  const next = simulateMonthlyGrowth(createInitialWorldState());
  for (const faction of Object.values(next.factions)) {
    assert.ok(faction.population >= 10 && faction.population <= 9999);
    assert.ok(faction.food >= 0 && faction.food <= 9999);
    assert.ok(faction.morale >= 10 && faction.morale <= 100);
    assert.ok(faction.power >= 10 && faction.power <= 100);
  }
});

test("June War transfers at most one territory and never eliminates a faction", () => {
  const state = createInitialWorldState();
  const before = state.factions.human.territories.length +
    state.factions.vampire.territories.length;
  const next = resolveJuneWar(state);
  assert.equal(next.history.length, 1);
  assert.equal(next.history[0].month, 6);
  assert.equal(next.history[0].surrender, true);
  assert.equal(next.history[0].losingFactionContinues, true);
  assert.ok(next.factions.human.territories.length >= 1);
  assert.ok(next.factions.vampire.territories.length >= 1);
  assert.equal(
    next.factions.human.territories.length + next.factions.vampire.territories.length,
    before
  );
});

test("war history is capped at the newest twenty records", () => {
  const state = createInitialWorldState();
  state.history = Array.from({ length: 25 }, (_, i) => ({ year: i + 1 }));
  const next = normalizeWorldState(state);
  assert.equal(next.history.length, 20);
  assert.equal(next.history[0].year, 6);
});
