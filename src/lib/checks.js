// Pure pre-flight checks. computeChecks(state) -> { blocking, warnings }.
import { teamSizes } from './teams.js';

export function listJoin(items) {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

// Connected groups of players linked by `together` rules (only existing players).
export function togetherGroups(players, rules) {
  const ids = new Set(players.map((p) => p.id));
  const parent = new Map();
  const find = (x) => {
    while (parent.get(x) !== x) x = parent.get(x);
    return x;
  };
  for (const r of rules) {
    if (r.type !== 'together' || !ids.has(r.a) || !ids.has(r.b)) continue;
    if (!parent.has(r.a)) parent.set(r.a, r.a);
    if (!parent.has(r.b)) parent.set(r.b, r.b);
    parent.set(find(r.a), find(r.b));
  }
  const groups = new Map();
  for (const id of parent.keys()) {
    const root = find(id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(id);
  }
  return [...groups.values()];
}

export function computeChecks({ players = [], rules = [], perTeam = 5, balanceGender = false }) {
  const blocking = [];
  const warnings = [];
  const n = players.length;

  if (n < 2) {
    blocking.push({
      code: 'TOO_FEW_PLAYERS',
      message: n === 0 ? 'Add at least 2 players to make teams.' : 'Add at least 1 more player to make teams.',
      fix: 'Add players or load a saved roster.',
    });
  }

  const selfRated = players.filter((p) => p.selfRated).length;
  if (selfRated) {
    warnings.push({
      code: 'SELF_RATED',
      message: `${selfRated} ${selfRated === 1 ? 'player rated themself' : 'players rated themselves'}.`,
      fix: 'Review their skill ratings, or tap "Mark all reviewed".',
    });
  }

  if (balanceGender) {
    const withGender = players.filter((p) => p.gender);
    const kinds = new Set(withGender.map((p) => p.gender));
    if (withGender.length < 2 || kinds.size < 2) {
      warnings.push({
        code: 'GENDER_NOT_SET',
        message: 'Gender balance has little to work with.',
        fix: 'Set a gender for more players, or turn off "Balance gender ratio".',
      });
    }
  }

  const seen = new Map();
  const dups = new Set();
  for (const p of players) {
    const key = p.name.trim().toLowerCase();
    if (seen.has(key)) dups.add(seen.get(key));
    else seen.set(key, p.name.trim());
  }
  if (dups.size) {
    warnings.push({
      code: 'DUPLICATE_NAMES',
      message: `More than one player is named ${listJoin([...dups])}.`,
      fix: 'Edit a name so each player is easy to tell apart.',
    });
  }

  if (n >= 2) {
    const sizes = teamSizes(n, perTeam);
    const largest = Math.max(...sizes);
    const biggest = togetherGroups(players, rules).reduce((m, g) => Math.max(m, g.length), 0);
    if (biggest > largest) {
      warnings.push({
        code: 'TOGETHER_TOO_BIG',
        message: `Keep-together rules link ${biggest} players, but the largest team has ${largest}.`,
        fix: 'Remove a rule or raise players per team.',
      });
    }
    if (n % sizes.length !== 0) {
      warnings.push({
        code: 'UNEVEN_SIZES',
        message: `Teams will have ${listJoin(sizes.map(String))} players.`,
        fix: 'Change players per team, or add or remove a player, for even teams.',
      });
    }
  }

  return { blocking, warnings };
}
