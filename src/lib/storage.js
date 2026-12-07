// Device-local persistence. createStore(storage) takes any object with
// getItem/setItem/removeItem (localStorage in the browser, a fake in tests).
// Reads never throw; writes return true/false instead of throwing.
import { limits, GENDERS } from './config.js';
import { slugify } from './ids.js';
import { clampRating } from './roster.js';

const PREFIX = 'ft:v1:';
export const KEYS = {
  draft: `${PREFIX}draft`,
  rosters: `${PREFIX}rosters`,
  session: `${PREFIX}session`,
  joinLink: `${PREFIX}joinLink`,
};

export const DEFAULT_PER_TEAM = 5;

export function emptyDraft() {
  return { players: [], rules: [], perTeam: DEFAULT_PER_TEAM, balanceGender: false, nextId: 1 };
}

function normalizePlayer(p) {
  if (!p || typeof p !== 'object') return null;
  const id = Number(p.id);
  const name = String(p.name ?? '').trim().slice(0, limits.nameMax);
  if (!Number.isInteger(id) || id < 1 || !name) return null;
  const out = {
    id,
    name,
    gender: GENDERS.includes(p.gender) ? p.gender : '',
    rating: clampRating(p.rating),
  };
  if (p.selfRated === true) out.selfRated = true;
  return out;
}

function normalizePerTeam(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= limits.perTeamMin && n <= limits.perTeamMax ? n : DEFAULT_PER_TEAM;
}

function normalizeCore(raw) {
  const seen = new Set();
  const players = (Array.isArray(raw?.players) ? raw.players : [])
    .map(normalizePlayer)
    .filter((p) => p && !seen.has(p.id) && seen.add(p.id))
    .slice(0, limits.players);
  const ids = new Set(players.map((p) => p.id));
  const rules = (Array.isArray(raw?.rules) ? raw.rules : [])
    .filter(
      (r) =>
        r &&
        Number.isInteger(r.id) &&
        ids.has(r.a) &&
        ids.has(r.b) &&
        r.a !== r.b &&
        (r.type === 'apart' || r.type === 'together'),
    )
    .map((r) => ({ id: r.id, a: r.a, b: r.b, type: r.type }));
  return {
    players,
    rules,
    perTeam: normalizePerTeam(raw?.perTeam),
    balanceGender: raw?.balanceGender === true,
  };
}

// Smallest safe next id for a set of players and rules.
export function safeNextId(players, rules, nextId) {
  const max = Math.max(0, ...players.map((p) => p.id), ...rules.map((r) => r.id));
  const n = Number(nextId);
  return Number.isInteger(n) && n > max ? n : max + 1;
}

export function createStore(storage) {
  const read = (key) => {
    try {
      const raw = storage.getItem(key);
      return raw == null ? undefined : JSON.parse(raw);
    } catch {
      return undefined;
    }
  };
  const write = (key, value) => {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };
  const remove = (key) => {
    try {
      storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  };

  const listRosters = () => {
    const raw = read(KEYS.rosters);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((r) => r && typeof r.name === 'string' && r.name.trim())
      .map((r) => ({
        key: slugify(r.name),
        name: r.name.trim().slice(0, 60),
        savedAt: typeof r.savedAt === 'string' ? r.savedAt : new Date(0).toISOString(),
        ...normalizeCore(r),
      }))
      .slice(0, limits.rosters);
  };

  return {
    loadDraft() {
      const raw = read(KEYS.draft);
      if (!raw || typeof raw !== 'object') return emptyDraft();
      const core = normalizeCore(raw);
      return { ...core, nextId: safeNextId(core.players, core.rules, raw.nextId) };
    },
    saveDraft(draft) {
      return write(KEYS.draft, {
        players: draft.players,
        rules: draft.rules,
        perTeam: draft.perTeam,
        balanceGender: draft.balanceGender,
        nextId: draft.nextId,
      });
    },
    clearDraft() {
      return remove(KEYS.draft);
    },

    listRosters,
    // Returns { ok, replaced, key, error }.
    saveRoster(name, draft, now = new Date()) {
      const clean = String(name ?? '').trim().slice(0, 60);
      if (!clean) return { ok: false, error: 'Enter a roster name.' };
      const key = slugify(clean);
      const list = listRosters();
      const idx = list.findIndex((r) => r.key === key);
      if (idx === -1 && list.length >= limits.rosters) {
        return { ok: false, error: `You can save up to ${limits.rosters} rosters. Delete one first.` };
      }
      const roster = {
        key,
        name: clean,
        players: draft.players,
        rules: draft.rules,
        perTeam: draft.perTeam,
        balanceGender: draft.balanceGender,
        savedAt: now.toISOString(),
      };
      const next = idx === -1 ? [...list, roster] : list.map((r, i) => (i === idx ? roster : r));
      if (!write(KEYS.rosters, next)) {
        return { ok: false, error: "Couldn't save on this device. Storage may be full or turned off." };
      }
      return { ok: true, replaced: idx !== -1, key };
    },
    loadRoster(key) {
      const r = listRosters().find((x) => x.key === key);
      if (!r) return null;
      return { ...r, nextId: safeNextId(r.players, r.rules) };
    },
    deleteRoster(key) {
      const list = listRosters();
      const next = list.filter((r) => r.key !== key);
      if (next.length === list.length) return false;
      return write(KEYS.rosters, next);
    },

    loadSession(nowMs = Date.now()) {
      const s = read(KEYS.session);
      if (!s || typeof s.code !== 'string' || !Number.isFinite(s.expiresAt)) return null;
      if (s.expiresAt <= nowMs) {
        remove(KEYS.session);
        return null;
      }
      return { code: s.code, createdAt: s.createdAt, expiresAt: s.expiresAt };
    },
    saveSession(session) {
      return write(KEYS.session, session);
    },
    clearSession() {
      return remove(KEYS.session);
    },

    loadJoinLink() {
      const v = read(KEYS.joinLink);
      return typeof v === 'string' ? v : '';
    },
    saveJoinLink(url) {
      return write(KEYS.joinLink, url);
    },
  };
}

// In-memory storage with the same interface, for tests and fallbacks.
export function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => {
      data.set(k, String(v));
    },
    removeItem: (k) => {
      data.delete(k);
    },
    _data: data,
  };
}
