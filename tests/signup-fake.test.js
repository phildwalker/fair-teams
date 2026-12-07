import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeSignupService } from '../src/lib/signup/fake.js';
import { importSignups } from '../src/lib/roster.js';
import { DAY_MS } from '../src/lib/config.js';
import { mulberry32 } from './helpers/rng.js';
import { DEMO_PLAYERS } from './helpers/demo-roster.js';

const setup = () => {
  let now = 1_700_000_000_000;
  const svc = createFakeSignupService({ clock: () => now, random: mulberry32(1) });
  return { svc, advance: (ms) => (now += ms) };
};
const flush = () => new Promise((r) => setTimeout(r, 0));

test('create, submit, watch fires on every change, remove', async () => {
  const { svc, advance } = setup();
  const { code, expiresAt, createdAt } = await svc.createSession();
  assert.match(code, /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/);
  assert.equal(expiresAt - createdAt, 7 * DAY_MS);
  const seen = [];
  const unsub = svc.watchSignups(code, (list) => seen.push(list));
  await flush();
  assert.deepEqual(seen.at(-1), []);
  await svc.submitSignup({ code: code.toLowerCase(), name: '  Ada ', gender: 'F', rating: 4 });
  advance(10);
  await svc.submitSignup({ code, name: 'Ben', gender: '', rating: 2 });
  assert.equal(seen.length, 3);
  const list = seen.at(-1);
  assert.deepEqual(
    list.map((s) => s.name),
    ['Ada', 'Ben'],
  );
  assert.deepEqual(Object.keys(list[0]).sort(), ['createdAt', 'expiresAt', 'gender', 'id', 'name', 'rating']);
  assert.ok(list[0].expiresAt - list[0].createdAt <= 7 * DAY_MS);
  await svc.removeSignup(code, list[0].id);
  assert.equal(seen.length, 4);
  assert.deepEqual(
    seen.at(-1).map((s) => s.name),
    ['Ben'],
  );
  unsub();
  await svc.submitSignup({ code, name: 'Cal', gender: 'M', rating: 3 });
  assert.equal(seen.length, 4);
});

test('closed session rejects with NO_SESSION', async () => {
  const { svc } = setup();
  const { code } = await svc.createSession();
  await svc.closeSession(code);
  await assert.rejects(svc.submitSignup({ code, name: 'Ada', gender: 'F', rating: 3 }), { code: 'NO_SESSION' });
  await assert.rejects(svc.submitSignup({ code: 'ZZZZZ', name: 'Ada', gender: 'F', rating: 3 }), {
    code: 'NO_SESSION',
  });
});

test('expired session rejects', async () => {
  const { svc, advance } = setup();
  const { code } = await svc.createSession();
  advance(7 * DAY_MS + 1);
  await assert.rejects(svc.submitSignup({ code, name: 'Ada', gender: 'F', rating: 3 }), { code: 'NO_SESSION' });
});

test('invalid input rejects with INVALID', async () => {
  const { svc } = setup();
  const { code } = await svc.createSession();
  const bad = [
    { code, name: '   ', gender: 'F', rating: 3 },
    { code, name: 'x'.repeat(41), gender: 'F', rating: 3 },
    { code, name: 'Ada', gender: 'Q', rating: 3 },
    { code, name: 'Ada', gender: 'F', rating: 6 },
    { code: 'A!', name: 'Ada', gender: 'F', rating: 3 },
  ];
  for (const input of bad) await assert.rejects(svc.submitSignup(input), { code: 'INVALID' });
});

test('import dedupe skips matches and still removes them', async () => {
  const { svc } = setup();
  const { code } = await svc.createSession();
  for (const [name, rating] of [
    ['Ada', 5],
    ['Zed', 2],
    ['zed', 3],
    ['Quin', 4],
  ]) {
    await svc.submitSignup({ code, name, gender: '', rating });
  }
  let latest = [];
  svc.watchSignups(code, (l) => (latest = l));
  await flush();
  const res = importSignups(DEMO_PLAYERS, 17, latest);
  assert.equal(res.added, 2);
  assert.equal(res.skipped, 2);
  assert.equal(res.handledIds.length, 4);
  assert.ok(res.players.slice(14).every((p) => p.selfRated === true));
  for (const id of res.handledIds) await svc.removeSignup(code, id);
  await flush();
  assert.deepEqual(latest, []);
});
