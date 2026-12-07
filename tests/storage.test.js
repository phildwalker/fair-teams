import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, memoryStorage, KEYS, emptyDraft } from '../src/lib/storage.js';
import { demoRoster } from './helpers/demo-roster.js';

const draft = () => ({ ...demoRoster(), perTeam: 5, balanceGender: true });

test('autosave round trip', () => {
  const store = createStore(memoryStorage());
  const d = draft();
  assert.equal(store.saveDraft(d), true);
  const back = store.loadDraft();
  assert.deepEqual(back.players, d.players);
  assert.deepEqual(back.rules, d.rules);
  assert.equal(back.perTeam, 5);
  assert.equal(back.balanceGender, true);
  assert.equal(back.nextId, 17);
  store.clearDraft();
  assert.deepEqual(store.loadDraft(), emptyDraft());
});

test('corrupt JSON returns defaults', () => {
  const store = createStore(memoryStorage({ [KEYS.draft]: '{not json', [KEYS.rosters]: '[[[' }));
  assert.deepEqual(store.loadDraft(), emptyDraft());
  assert.deepEqual(store.listRosters(), []);
});

test('unknown gender loads as empty and bad perTeam loads as 5', () => {
  const raw = { players: [{ id: 1, name: 'Ada', gender: 'X', rating: 4 }], rules: [], perTeam: 99, nextId: 2 };
  const store = createStore(memoryStorage({ [KEYS.draft]: JSON.stringify(raw) }));
  const d = store.loadDraft();
  assert.equal(d.players[0].gender, '');
  assert.equal(d.perTeam, 5);
});

test('saving under an existing slug replaces it', () => {
  const store = createStore(memoryStorage());
  assert.deepEqual(store.saveRoster('Tuesday Group', draft()), { ok: true, replaced: false, key: 'tuesday-group' });
  const second = { ...draft(), perTeam: 7 };
  assert.equal(store.saveRoster('tuesday  group', second).replaced, true);
  const list = store.listRosters();
  assert.equal(list.length, 1);
  assert.equal(list[0].perTeam, 7);
  assert.equal(store.loadRoster('tuesday-group').players.length, 14);
  assert.equal(store.deleteRoster('tuesday-group'), true);
  assert.equal(store.listRosters().length, 0);
});

test('50-roster cap', () => {
  const store = createStore(memoryStorage());
  for (let i = 0; i < 50; i++) assert.equal(store.saveRoster(`Roster ${i}`, draft()).ok, true);
  const res = store.saveRoster('One more', draft());
  assert.equal(res.ok, false);
  assert.match(res.error, /50/);
  assert.equal(store.saveRoster('Roster 3', draft()).ok, true);
});

test('failing setItem does not throw', () => {
  const broken = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('nope');
    },
  };
  const store = createStore(broken);
  assert.equal(store.saveDraft(draft()), false);
  assert.equal(store.saveRoster('X', draft()).ok, false);
  assert.equal(store.clearDraft(), false);
});

test('session survives reload and is discarded when expired', () => {
  const store = createStore(memoryStorage());
  store.saveSession({ code: 'ABCDE', createdAt: 1000, expiresAt: 5000 });
  assert.equal(store.loadSession(2000).code, 'ABCDE');
  assert.equal(store.loadSession(6000), null);
  assert.equal(store.loadSession(2000), null);
});
