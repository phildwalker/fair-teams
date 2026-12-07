import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeChecks } from '../src/lib/checks.js';
import { DEMO_PLAYERS } from './helpers/demo-roster.js';

const codes = (list) => list.map((i) => i.code);
const players = () => DEMO_PLAYERS.map((p) => ({ ...p }));

test('TOO_FEW_PLAYERS blocks with 0 or 1 players', () => {
  assert.deepEqual(codes(computeChecks({ players: [] }).blocking), ['TOO_FEW_PLAYERS']);
  assert.deepEqual(codes(computeChecks({ players: [players()[0]] }).blocking), ['TOO_FEW_PLAYERS']);
  assert.deepEqual(computeChecks({ players: players(), perTeam: 7 }).blocking, []);
});

test('SELF_RATED warns when any player is self-rated', () => {
  const p = players();
  p[0].selfRated = true;
  assert.ok(codes(computeChecks({ players: p, perTeam: 7 }).warnings).includes('SELF_RATED'));
  assert.ok(!codes(computeChecks({ players: players(), perTeam: 7 }).warnings).includes('SELF_RATED'));
});

test('GENDER_NOT_SET when balancing with too little gender data', () => {
  const none = players().map((x) => ({ ...x, gender: '' }));
  assert.ok(codes(computeChecks({ players: none, perTeam: 7, balanceGender: true }).warnings).includes('GENDER_NOT_SET'));
  const one = players().map((x) => ({ ...x, gender: 'M' }));
  assert.ok(codes(computeChecks({ players: one, perTeam: 7, balanceGender: true }).warnings).includes('GENDER_NOT_SET'));
  assert.ok(!codes(computeChecks({ players: players(), perTeam: 7, balanceGender: true }).warnings).includes('GENDER_NOT_SET'));
  assert.ok(!codes(computeChecks({ players: none, perTeam: 7, balanceGender: false }).warnings).includes('GENDER_NOT_SET'));
});

test('DUPLICATE_NAMES is case-insensitive', () => {
  const p = players();
  p[1].name = 'ada';
  const w = computeChecks({ players: p, perTeam: 7 }).warnings.find((i) => i.code === 'DUPLICATE_NAMES');
  assert.ok(w);
  assert.match(w.message, /Ada/);
});

test('TOGETHER_TOO_BIG names the group and team sizes', () => {
  const rules = [1, 2, 3, 4, 5].map((i) => ({ id: 100 + i, a: i, b: i + 1, type: 'together' }));
  const w = computeChecks({ players: players(), rules, perTeam: 3 }).warnings.find((i) => i.code === 'TOGETHER_TOO_BIG');
  assert.ok(w);
  assert.equal(w.message, 'Keep-together rules link 6 players, but the largest team has 3.');
  assert.match(w.fix, /Remove a rule or raise players per team/);
});

test('UNEVEN_SIZES names the sizes', () => {
  const w = computeChecks({ players: players(), perTeam: 5 }).warnings.find((i) => i.code === 'UNEVEN_SIZES');
  assert.equal(w.message, 'Teams will have 5, 5, and 4 players.');
  assert.ok(!codes(computeChecks({ players: players(), perTeam: 7 }).warnings).includes('UNEVEN_SIZES'));
  const two = computeChecks({ players: players().slice(0, 13), perTeam: 7 }).warnings.find((i) => i.code === 'UNEVEN_SIZES');
  assert.equal(two.message, 'Teams will have 7 and 6 players.');
});

test('every issue has code, message and fix', () => {
  const p = players();
  p[0].selfRated = true;
  p[1].name = 'Ada';
  const { warnings, blocking } = computeChecks({ players: p, perTeam: 5 });
  for (const i of [...warnings, ...blocking]) {
    assert.equal(typeof i.code, 'string');
    assert.ok(i.message);
    assert.ok(i.fix);
  }
});
