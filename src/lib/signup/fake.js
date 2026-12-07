// In-memory sign-up service with the same behaviour as the real one: same
// errors, same 7-day expiry, watchSignups fires on every change.
//
// Optional `storage` (getItem/setItem) and `subscribe(onExternalChange)` let
// demo mode share state between tabs of one browser. Without them, state is
// in memory only (tests).
import { makeCode } from '../ids.js';
import { signupError, validateSignup, sortSignups, ttlMs } from './service.js';

const KEY = 'ft:v1:demoSignup';

export function createFakeSignupService({ clock = () => Date.now(), random = Math.random, storage, subscribe } = {}) {
  let memory = { sessions: {} };
  let seq = 0;
  const watchers = new Set();

  const load = () => {
    if (!storage) return memory;
    try {
      const raw = storage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed.sessions === 'object' ? parsed : { sessions: {} };
    } catch {
      return { sessions: {} };
    }
  };
  const save = (db) => {
    // Drop expired sessions and sign-ups (stands in for the Firestore TTL policy).
    const now = clock();
    for (const [code, s] of Object.entries(db.sessions)) {
      if (s.expiresAt <= now) delete db.sessions[code];
      else s.signups = s.signups.filter((x) => x.expiresAt > now);
    }
    if (storage) {
      try {
        storage.setItem(KEY, JSON.stringify(db));
      } catch {
        // Ignore: demo mode only.
      }
    } else memory = db;
    notify();
  };
  const notify = () => {
    for (const w of watchers) w();
  };
  if (subscribe) subscribe(notify);

  const tick = () => Promise.resolve();

  return {
    kind: 'demo',

    async createSession() {
      await tick();
      const db = load();
      const now = clock();
      let code;
      for (let i = 0; i < 5; i++) {
        const c = makeCode(random);
        if (!db.sessions[c]) {
          code = c;
          break;
        }
      }
      if (!code) throw signupError('NETWORK', "Couldn't create a sign-up code. Try again.");
      db.sessions[code] = { open: true, createdAt: now, expiresAt: now + ttlMs, signups: [] };
      save(db);
      return { code, createdAt: now, expiresAt: now + ttlMs };
    },

    async closeSession(code) {
      await tick();
      const db = load();
      if (db.sessions[code]) {
        db.sessions[code].open = false;
        save(db);
      }
    },

    watchSignups(code, onChange) {
      let last = '';
      const emit = () => {
        const s = load().sessions[code];
        const now = clock();
        const list = s ? sortSignups(s.signups.filter((x) => x.expiresAt > now)) : [];
        const sig = JSON.stringify(list);
        if (sig === last) return;
        last = sig;
        onChange(list);
      };
      const watcher = () => emit();
      watchers.add(watcher);
      queueMicrotask(emit);
      return () => watchers.delete(watcher);
    },

    async removeSignup(code, id) {
      await tick();
      const db = load();
      const s = db.sessions[code];
      if (!s) return;
      s.signups = s.signups.filter((x) => x.id !== id);
      save(db);
    },

    async submitSignup(input) {
      const clean = validateSignup(input);
      await tick();
      const db = load();
      const s = db.sessions[clean.code];
      const now = clock();
      if (!s || !s.open || s.expiresAt <= now) throw signupError('NO_SESSION');
      seq += 1;
      s.signups.push({
        id: `${now.toString(36)}-${seq}-${Math.floor(random() * 1e9).toString(36)}`,
        name: clean.name,
        gender: clean.gender,
        rating: clean.rating,
        createdAt: now,
        expiresAt: now + ttlMs,
      });
      save(db);
    },
  };
}
