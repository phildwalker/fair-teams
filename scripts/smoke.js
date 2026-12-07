// Logic end-to-end check (SPEC 12.2). Imports only src/lib/ (plus the seeded
// generator). Prints PASS or the first failure; exits non-zero on failure.
import { buildTeams, ratingGap } from '../src/lib/teams.js';
import { makeQR } from '../src/lib/qr.js';
import { createFakeSignupService } from '../src/lib/signup/fake.js';
import { importSignups } from '../src/lib/roster.js';
import { DEMO_PLAYERS, DEMO_RULES } from '../src/lib/demo-roster.js';
import { mulberry32 } from '../tests/helpers/rng.js';

function check(cond, message) {
  if (!cond) throw new Error(message);
}

function maxGenderDev(teams) {
  const all = teams.flat();
  let worst = 0;
  for (const g of ['F', 'M', 'O']) {
    const share = all.filter((p) => p.gender === g).length / all.length;
    for (const t of teams) worst = Math.max(worst, Math.abs(t.filter((p) => p.gender === g).length - t.length * share));
  }
  return worst;
}

async function main() {
  const stats = { maxGap: 0, maxDevOn: 0, maxDevOff: 0 };
  const expectedCount = { 4: 4, 5: 3, 7: 2 };
  for (const perTeam of [4, 5, 7]) {
    for (const balance of [true, false]) {
      for (let seed = 1; seed <= 30; seed++) {
        const players = DEMO_PLAYERS.map((p) => ({ ...p }));
        const res = buildTeams(players, perTeam, DEMO_RULES, balance, mulberry32(seed));
        const label = `perTeam ${perTeam}, gender ${balance ? 'on' : 'off'}, seed ${seed}`;
        check(res, `${label}: no result`);
        const sizes = res.teams.map((t) => t.length);
        check(res.teams.length === expectedCount[perTeam], `${label}: ${res.teams.length} teams`);
        check(Math.max(...sizes) - Math.min(...sizes) <= 1, `${label}: sizes ${sizes}`);
        check(sizes.reduce((a, b) => a + b, 0) === 14, `${label}: lost players`);
        check(res.broken.length === 0, `${label}: ${res.broken.length} broken rules`);
        const gap = ratingGap(res.teams);
        check(gap <= 0.5, `${label}: rating gap ${gap.toFixed(2)}`);
        stats.maxGap = Math.max(stats.maxGap, gap);
        if (perTeam === 5) {
          const dev = maxGenderDev(res.teams);
          if (balance) {
            check(dev <= 1.0, `${label}: gender deviation ${dev.toFixed(2)}`);
            stats.maxDevOn = Math.max(stats.maxDevOn, dev);
          } else stats.maxDevOff = Math.max(stats.maxDevOff, dev);
        }
      }
    }
  }
  check(stats.maxDevOff >= 1.5, `gender off never reached 1.5 (max ${stats.maxDevOff.toFixed(2)})`);

  // Join QR for a sample URL. The .invalid domain is never requested.
  const qr = makeQR('https://example.invalid/join?code=ABCDE');
  const finder = (r0, c0) => {
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 7; c++) {
        const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        if (qr[r0 + r][c0 + c] !== (ring !== 2)) return false;
      }
    return true;
  };
  const s = qr.length;
  check(finder(0, 0) && finder(0, s - 7) && finder(s - 7, 0), 'QR finder patterns');
  check(s === 29, `QR size for 39-byte URL is ${s}, expected 29`);

  // Fake sign-up round trip: 3 sign-ups, 1 duplicate of the roster.
  let now = 1_700_000_000_000;
  const svc = createFakeSignupService({ clock: () => now, random: mulberry32(42) });
  const { code } = await svc.createSession();
  for (const [name, rating] of [
    ['Zed', 3],
    ['ada', 4],
    ['Quin', 2],
  ]) {
    now += 1000;
    await svc.submitSignup({ code, name, gender: '', rating });
  }
  let latest = null;
  const unsub = svc.watchSignups(code, (l) => (latest = l));
  await new Promise((r) => setTimeout(r, 0));
  check(latest?.length === 3, `expected 3 sign-ups, got ${latest?.length}`);
  const imp = importSignups(DEMO_PLAYERS, 17, latest);
  check(imp.added === 2 && imp.skipped === 1, `import added ${imp.added}, skipped ${imp.skipped}`);
  for (const id of imp.handledIds) await svc.removeSignup(code, id);
  check(latest.length === 0, 'sign-ups not removed after import');
  await svc.closeSession(code);
  let rejected = null;
  try {
    await svc.submitSignup({ code, name: 'Late', gender: '', rating: 3 });
  } catch (e) {
    rejected = e.code;
  }
  check(rejected === 'NO_SESSION', 'closed session accepted a sign-up');
  unsub();

  console.log(
    `max rating gap ${stats.maxGap.toFixed(2)}, max gender deviation on ${stats.maxDevOn.toFixed(2)} / off ${stats.maxDevOff.toFixed(2)}`,
  );
  console.log('PASS');
}

main().catch((e) => {
  console.error(`FAIL: ${e.message}`);
  process.exit(1);
});
