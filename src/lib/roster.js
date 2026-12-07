import { limits, GENDERS } from './config.js';

// Split on commas and newlines, trim, drop blanks, cap length.
export function parseNames(text) {
  return String(text ?? '')
    .split(/[,\n\r]+/)
    .map((s) => s.trim().slice(0, limits.nameMax).trim())
    .filter(Boolean);
}

export function sameName(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// Add names that share one rating and gender. Returns the new state and counts.
export function addPlayers(players, nextId, names, rating, gender) {
  const room = Math.max(0, limits.players - players.length);
  const accepted = names.slice(0, room);
  const added = accepted.map((name, i) => ({ id: nextId + i, name, gender, rating }));
  return {
    players: [...players, ...added],
    nextId: nextId + added.length,
    added: added.length,
    overLimit: names.length - accepted.length,
  };
}

// Import sign-ups. Case-insensitive name matches against the roster (and
// earlier sign-ups in the same batch) are skipped. Every handled sign-up id
// is returned in `handledIds` so its server document can be deleted.
export function importSignups(players, nextId, signups) {
  const out = [...players];
  let id = nextId;
  let added = 0;
  let skipped = 0;
  const handledIds = [];
  for (const s of signups) {
    handledIds.push(s.id);
    const name = String(s.name ?? '').trim().slice(0, limits.nameMax);
    if (!name || out.some((p) => sameName(p.name, name)) || out.length >= limits.players) {
      skipped++;
      continue;
    }
    out.push({
      id: id++,
      name,
      gender: GENDERS.includes(s.gender) ? s.gender : '',
      rating: clampRating(s.rating),
      selfRated: true,
    });
    added++;
  }
  return { players: out, nextId: id, added, skipped, handledIds };
}

export function clampRating(r) {
  const n = Math.round(Number(r));
  if (!Number.isFinite(n)) return 3;
  return Math.min(5, Math.max(1, n));
}

export function importMessage(added, skipped) {
  const a = `Added ${added} ${added === 1 ? 'player' : 'players'}`;
  if (!skipped) return `${a}.`;
  return `${a}. Skipped ${skipped} already on the roster.`;
}
