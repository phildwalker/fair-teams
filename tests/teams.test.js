import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTeams, score, violated, conflictWith, shuffle, teamStats, ratingGap } from '../src/lib/teams.js';
import { mulberry32 } from './helpers/rng.js';
import { DEMO_PLAYERS, DEMO_RULES } from './helpers/demo-roster.js';

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
const players = () => DEMO_PLAYERS.map((p) => ({ ...p }));

function maxGenderDev(teams) {
  const all = teams.flat();
  let worst = 0;
  for (const g of ['F', 'M', 'O']) {
    const share = all.filter((p) => p.gender === g).length / all.length;
    for (const t of teams) {
      const c = t.filter((p) => p.gender === g).length;
      worst = Math.max(worst, Math.abs(c - t.length * share));
    }
  }
  return worst;
}

test('per team 5: 3 teams, sizes differ by at most 1, rating gap <= 0.5', () => {
  for (const balance of [false, true]) {
    for (const seed of SEEDS) {
      const { teams } = buildTeams(players(), 5, [], balance, mulberry32(seed));
      assert.equal(teams.length, 3);
      const sizes = teams.map((t) => t.length).sort((a, b) => b - a);
      assert.deepEqual(sizes, [5, 5, 4]);
      assert.ok(ratingGap(teams) <= 0.5, `seed ${seed} gap ${ratingGap(teams)}`);
    }
  }
});

test('gender balance on keeps every team within 1.0 of its share', () => {
  for (const seed of SEEDS) {
    const { teams } = buildTeams(players(), 5, [], true, mulberry32(seed));
    assert.ok(maxGenderDev(teams) <= 1.0, `seed ${seed} dev ${maxGenderDev(teams)}`);
  }
});

test('gender balance off reaches 1.5 or more on at least one seed', () => {
  const worst = Math.max(...SEEDS.map((s) => maxGenderDev(buildTeams(players(), 5, [], false, mulberry32(s)).teams)));
  assert.ok(worst >= 1.5, `worst ${worst}`);
});

test('demo rules hold with gender balance on', () => {
  for (const seed of SEEDS) {
    const { teams, broken } = buildTeams(players(), 5, DEMO_RULES, true, mulberry32(seed));
    assert.equal(broken.length, 0, `seed ${seed}`);
    const teamOf = new Map();
    teams.forEach((t, i) => t.forEach((p) => teamOf.set(p.id, i)));
    assert.notEqual(teamOf.get(1), teamOf.get(2));
    assert.equal(teamOf.get(3), teamOf.get(4));
  }
});

test('team counts for per team 4 and 7', () => {
  assert.equal(buildTeams(players(), 4, [], false, mulberry32(1)).teams.length, 4);
  const seven = buildTeams(players(), 7, [], false, mulberry32(1)).teams;
  assert.deepEqual(seven.map((t) => t.length), [7, 7]);
});

test('same seed yields identical teams', () => {
  const a = buildTeams(players(), 5, DEMO_RULES, true, mulberry32(7));
  const b = buildTeams(players(), 5, DEMO_RULES, true, mulberry32(7));
  assert.deepEqual(
    a.teams.map((t) => t.map((p) => p.id)),
    b.teams.map((t) => t.map((p) => p.id)),
  );
});

test('infeasible together chain returns broken rules without throwing', () => {
  const rules = [1, 2, 3, 4, 5].map((i) => ({ id: 100 + i, a: i, b: i + 1, type: 'together' }));
  const res = buildTeams(players(), 3, rules, false, mulberry32(3));
  assert.ok(res);
  assert.ok(res.broken.length >= 1);
});

test('fewer than 2 players returns null', () => {
  assert.equal(buildTeams([], 5, [], false), null);
  assert.equal(buildTeams([DEMO_PLAYERS[0]], 5, [], false), null);
});

test('does not mutate input players', () => {
  const p = players();
  const snapshot = JSON.stringify(p);
  buildTeams(p, 5, DEMO_RULES, true, mulberry32(2));
  assert.equal(JSON.stringify(p), snapshot);
});

test('40 players finish in under 1500 ms', () => {
  const random = mulberry32(99);
  const big = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    name: `P${i + 1}`,
    gender: ['F', 'M', 'O', ''][i % 4],
    rating: 1 + Math.floor(random() * 5),
  }));
  const t0 = performance.now();
  buildTeams(big, 5, [{ id: 999, a: 1, b: 2, type: 'apart' }], true, mulberry32(5));
  const ms = performance.now() - t0;
  assert.ok(ms < 1500, `${ms} ms`);
});

test('score, violated, shuffle basics', () => {
  const [a, b, c, d] = players();
  const teams = [
    [a, b],
    [c, d],
  ];
  const teamOf = new Map([
    [1, 0],
    [2, 0],
    [3, 1],
    [4, 1],
  ]);
  assert.equal(violated({ a: 1, b: 2, type: 'apart' }, teamOf), true);
  assert.equal(violated({ a: 1, b: 3, type: 'together' }, teamOf), true);
  assert.equal(violated({ a: 3, b: 4, type: 'together' }, teamOf), false);
  const s0 = score(teams, [], false);
  const s1 = score(teams, [{ id: 1, a: 1, b: 2, type: 'apart' }], false);
  assert.equal(s1 - s0, 1000);
  const arr = [1, 2, 3, 4, 5];
  const sh = shuffle(arr, mulberry32(1));
  assert.deepEqual([...sh].sort(), arr);
  assert.deepEqual(arr, [1, 2, 3, 4, 5]);
  assert.equal(teamStats([a, b]).avg, 4.5);
});

test('conflictWith detects together chains across an apart rule', () => {
  const rules = [
    { id: 1, a: 1, b: 3, type: 'together' },
    { id: 2, a: 1, b: 2, type: 'apart' },
  ];
  assert.match(conflictWith(rules, { id: 3, a: 3, b: 2, type: 'together' }, DEMO_PLAYERS), /Ada and Ben/);
  assert.equal(conflictWith(rules, { id: 3, a: 4, b: 5, type: 'together' }), null);
  assert.ok(conflictWith([{ id: 1, a: 1, b: 2, type: 'together' }], { id: 2, a: 2, b: 1, type: 'apart' }));
});
