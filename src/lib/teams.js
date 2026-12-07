// Team building. Pure functions; randomness is injected.
//
// Rebuilt from SPEC.md Sections 5.1 to 5.3 (reference/team-maker.jsx was not
// provided). Same algorithm as described there: 80 attempts, alternating a
// greedy deal and a random deal, each followed by a pairwise-swap hill climb.
// The climb uses an incremental (delta) score so large rosters stay fast; the
// final comparison between attempts uses the full `score`.

import { search } from './config.js';

const SCORED_GENDERS = ['F', 'M', 'O'];

export function shuffle(arr, random = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function teamCountFor(n, perTeam) {
  return Math.max(2, Math.round(n / Math.max(1, perTeam)));
}

// Sizes, largest first. Used by checks and the UI.
export function teamSizes(n, perTeam) {
  const count = teamCountFor(n, perTeam);
  const base = Math.floor(n / count);
  const extra = n % count;
  return Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0));
}

// Map of player id -> team index.
function teamIndexMap(teams) {
  const m = new Map();
  teams.forEach((t, i) => t.forEach((p) => m.set(p.id, i)));
  return m;
}

// Is this rule broken by the given placement? Rules naming a player who is not
// placed are ignored.
export function violated(rule, teamOf) {
  const ta = teamOf.get(rule.a);
  const tb = teamOf.get(rule.b);
  if (ta === undefined || tb === undefined) return false;
  return rule.type === 'apart' ? ta === tb : ta !== tb;
}

// Full score, lower is better (Section 5.3).
export function score(teams, rules, balanceGender) {
  const all = teams.flat();
  const n = all.length;
  if (!n) return 0;
  const overall = all.reduce((s, p) => s + p.rating, 0) / n;
  let ratingTerm = 0;
  for (const t of teams) {
    if (!t.length) continue;
    const avg = t.reduce((s, p) => s + p.rating, 0) / t.length;
    ratingTerm += (avg - overall) ** 2;
  }
  let genderTerm = 0;
  if (balanceGender) {
    const shares = {};
    for (const g of SCORED_GENDERS) shares[g] = all.filter((p) => p.gender === g).length / n;
    for (const t of teams) {
      for (const g of SCORED_GENDERS) {
        const count = t.filter((p) => p.gender === g).length;
        genderTerm += (count - t.length * shares[g]) ** 2;
      }
    }
    genderTerm *= search.genderWeight;
  }
  const teamOf = teamIndexMap(teams);
  const broken = rules.filter((r) => violated(r, teamOf)).length;
  return ratingTerm + genderTerm + search.rulePenalty * broken;
}

// Returns a message when `together` rules would chain two players that an
// `apart` rule separates, else null. `players` is optional and only used for
// names in the message.
export function conflictWith(rules, newRule, players = []) {
  const all = [...rules, newRule];
  const parent = new Map();
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x);
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r);
    while (parent.get(x) !== r) {
      const next = parent.get(x);
      parent.set(x, r);
      x = next;
    }
    return r;
  };
  for (const r of all) if (r.type === 'together') parent.set(find(r.a), find(r.b));
  const nameOf = (id) => players.find((p) => p.id === id)?.name ?? `Player ${id}`;
  for (const r of all) {
    if (r.type === 'apart' && find(r.a) === find(r.b)) {
      return `${nameOf(r.a)} and ${nameOf(r.b)} are kept apart, but keep-together rules link them. Remove one of those rules first.`;
    }
  }
  return null;
}

// ---- search ---------------------------------------------------------------

function makeSizes(n, count, random) {
  const base = Math.floor(n / count);
  const extra = n % count;
  const order = shuffle(
    Array.from({ length: count }, (_, i) => i),
    random,
  );
  const sizes = new Array(count).fill(base);
  for (let i = 0; i < extra; i++) sizes[order[i]] += 1;
  return sizes;
}

// Greedy: strongest first, to the lowest-average team with room.
function greedyDeal(players, sizes, random) {
  const order = players
    .map((p, i) => ({ i, key: p.rating + random() * 1e-3 }))
    .sort((x, y) => y.key - x.key)
    .map((x) => x.i);
  const teamOf = new Array(players.length);
  const sums = new Array(sizes.length).fill(0);
  const counts = new Array(sizes.length).fill(0);
  for (const i of order) {
    let best = -1;
    let bestKey = Infinity;
    for (let t = 0; t < sizes.length; t++) {
      if (counts[t] >= sizes[t]) continue;
      const avg = counts[t] ? sums[t] / counts[t] : 0;
      const key = avg + random() * 1e-6;
      if (key < bestKey) {
        bestKey = key;
        best = t;
      }
    }
    teamOf[i] = best;
    sums[best] += players[i].rating;
    counts[best] += 1;
  }
  return teamOf;
}

function randomDeal(players, sizes, random) {
  const order = shuffle(
    players.map((_, i) => i),
    random,
  );
  const teamOf = new Array(players.length);
  let k = 0;
  sizes.forEach((size, t) => {
    for (let s = 0; s < size; s++) teamOf[order[k++]] = t;
  });
  return teamOf;
}

// Hill climb on a placement (array of team index per player), in place.
function climb(ctx, teamOf) {
  const { players, sizes, rules, rulesOf, balanceGender, overall, shares } = ctx;
  const T = sizes.length;
  const n = players.length;
  const sums = new Array(T).fill(0);
  const gc = Array.from({ length: T }, () => ({ F: 0, M: 0, O: 0 }));
  for (let i = 0; i < n; i++) {
    sums[teamOf[i]] += players[i].rating;
    const g = players[i].gender;
    if (g in gc[0]) gc[teamOf[i]][g] += 1;
  }
  const rTerm = (t, sum) => (sum / sizes[t] - overall) ** 2;
  const gTerm = (t, g, c) => (c - sizes[t] * shares[g]) ** 2;
  const ruleBroken = (r) => (r.type === 'apart' ? teamOf[r.ia] === teamOf[r.ib] : teamOf[r.ia] !== teamOf[r.ib]);

  const swapDelta = (p, q) => {
    const tp = teamOf[p];
    const tq = teamOf[q];
    const rp = players[p].rating;
    const rq = players[q].rating;
    let d = 0;
    if (rp !== rq) {
      d += rTerm(tp, sums[tp] - rp + rq) - rTerm(tp, sums[tp]);
      d += rTerm(tq, sums[tq] - rq + rp) - rTerm(tq, sums[tq]);
    }
    if (balanceGender) {
      const gp = players[p].gender;
      const gq = players[q].gender;
      if (gp !== gq) {
        let gd = 0;
        for (const [t, out, inn] of [
          [tp, gp, gq],
          [tq, gq, gp],
        ]) {
          if (out in gc[t]) gd += gTerm(t, out, gc[t][out] - 1) - gTerm(t, out, gc[t][out]);
          if (inn in gc[t]) gd += gTerm(t, inn, gc[t][inn] + 1) - gTerm(t, inn, gc[t][inn]);
        }
        d += search.genderWeight * gd;
      }
    }
    const touched = rulesOf[p].length || rulesOf[q].length;
    if (touched) {
      const set = new Set([...rulesOf[p], ...rulesOf[q]]);
      let before = 0;
      for (const ri of set) if (ruleBroken(rules[ri])) before++;
      teamOf[p] = tq;
      teamOf[q] = tp;
      let after = 0;
      for (const ri of set) if (ruleBroken(rules[ri])) after++;
      teamOf[p] = tp;
      teamOf[q] = tq;
      d += search.rulePenalty * (after - before);
    }
    return d;
  };

  const applySwap = (p, q) => {
    const tp = teamOf[p];
    const tq = teamOf[q];
    sums[tp] += players[q].rating - players[p].rating;
    sums[tq] += players[p].rating - players[q].rating;
    const gp = players[p].gender;
    const gq = players[q].gender;
    if (gp in gc[tp]) gc[tp][gp] -= 1;
    if (gq in gc[tp]) gc[tp][gq] += 1;
    if (gq in gc[tq]) gc[tq][gq] -= 1;
    if (gp in gc[tq]) gc[tq][gp] += 1;
    teamOf[p] = tq;
    teamOf[q] = tp;
  };

  for (let pass = 0; pass < search.climbPasses; pass++) {
    let improved = false;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (teamOf[p] === teamOf[q]) continue;
        if (swapDelta(p, q) < -1e-9) {
          applySwap(p, q);
          improved = true;
        }
      }
    }
    if (!improved) break;
  }
  return teamOf;
}

function toTeams(players, teamOf, count) {
  const teams = Array.from({ length: count }, () => []);
  teamOf.forEach((t, i) => teams[t].push(players[i]));
  return teams;
}

// buildTeams(players, perTeam, rules, balanceGender, random) ->
//   { teams: Player[][], broken: Rule[] } or null when fewer than 2 players.
export function buildTeams(players, perTeam, rules = [], balanceGender = false, random = Math.random) {
  if (!Array.isArray(players) || players.length < 2) return null;
  const list = [...players];
  const n = list.length;
  const count = Math.min(n, teamCountFor(n, perTeam));
  const overall = list.reduce((s, p) => s + p.rating, 0) / n;
  const shares = {};
  for (const g of SCORED_GENDERS) shares[g] = list.filter((p) => p.gender === g).length / n;

  const indexOf = new Map(list.map((p, i) => [p.id, i]));
  const usable = rules
    .filter((r) => indexOf.has(r.a) && indexOf.has(r.b) && r.a !== r.b)
    .map((r) => ({ ...r, ia: indexOf.get(r.a), ib: indexOf.get(r.b) }));
  const rulesOf = list.map(() => []);
  usable.forEach((r, ri) => {
    rulesOf[r.ia].push(ri);
    rulesOf[r.ib].push(ri);
  });

  let best = null;
  let bestScore = Infinity;
  for (let attempt = 0; attempt < search.attempts; attempt++) {
    const sizes = makeSizes(n, count, random);
    const start = attempt % 2 === 0 ? greedyDeal(list, sizes, random) : randomDeal(list, sizes, random);
    const ctx = { players: list, sizes, rules: usable, rulesOf, balanceGender, overall, shares };
    const placed = climb(ctx, start);
    const teams = toTeams(list, placed, count);
    const s = score(teams, rules, balanceGender);
    if (s < bestScore - 1e-12) {
      bestScore = s;
      best = teams;
    }
  }
  const teamOf = teamIndexMap(best);
  const broken = rules.filter((r) => violated(r, teamOf));
  return { teams: best, broken };
}

// Summary numbers for display and tests.
export function teamStats(team) {
  const size = team.length;
  const avg = size ? team.reduce((s, p) => s + p.rating, 0) / size : 0;
  const genders = { F: 0, M: 0, O: 0 };
  for (const p of team) if (p.gender in genders) genders[p.gender] += 1;
  return { size, avg, genders };
}

export function ratingGap(teams) {
  const avgs = teams.map((t) => teamStats(t).avg);
  return Math.max(...avgs) - Math.min(...avgs);
}
