# Fair Teams: Prototype Spec v1.0

Derived from the working prototype `team-maker.jsx` (single-file artifact, 2026-12-07), which remains the logic reference. Audience: Claude Code, building a local prototype in one pass. React + Vite, a fixed short dependency list, Firebase for sign-up only.

Claude Code: read this whole file first. Section 1 overrides everything else, including your defaults and `docs/design-rules.md`. Where the design rules can't be followed literally, Section 10.4 says what to do instead.

## 0. Before you start (for the human)
1. Put this file in an empty project folder as `SPEC.md`.
2. Put `design-rules.md` (Archwire design rules) at `docs/design-rules.md`.
3. Put the current prototype at `reference/team-maker.jsx`. It is the port source for the team-building logic and the QR encoder (Section 5, Section 6). Read-only.
4. Confirm Node.js 22+ (`node --version`) and npm.
5. Optional, for live sign-up: create a Firebase project, enable **Firestore** (production mode), **Authentication > Anonymous**, and **Hosting**; copy the web app config into `.env.local` (keys in Section 11). Without it the app runs in demo mode (Section 7.6) and everything except real phone sign-up works.
6. Start Claude Code and say: **"Read SPEC.md and build the prototype end to end. Follow the hard rules in Section 1."**

Assumptions made for you (change them in this file before building if they're wrong):
- Players per team means the target team size. Team count is derived from it (Section 5.1).
- The working roster autosaves on the device (the prototype only had named saves).
- Sign-ups are first names only, kept 7 days at most.
- Android means an installable web app (PWA). A Capacitor wrapper and a Google Play listing are deferred (Section 15).

## 1. Hard rules (non-negotiable)
- **1.1 Synthetic data only.** No real player names in seeds, tests, fixtures, comments, screenshots, or docs. Use only the Section 4.3 demo names. The demo roster is loaded only by an explicit "Load demo roster" button and is labelled as demo data.
- **1.2 Minimal, short-lived sign-up data.** A sign-up stores exactly `name`, `gender`, `rating`, `createdAt`, `expiresAt`. `expiresAt` is at most 7 days after `createdAt`. A sign-up is deleted from the server when the organizer adds or dismisses it. No analytics, advertising, crash reporters, or other third-party SDKs. Firebase App, Auth, and Firestore are the only network dependencies.
- **1.3 Fixed dependencies.** `package.json` may contain only: `react`, `react-dom`, `firebase`, `@fontsource-variable/roboto` (dependencies) and `vite`, `@vitejs/plugin-react` (devDependencies). One `npm install` is allowed, for these. No `npx`, no global installs, no other package, no UI kit (no MUI), router, state library, QR library, CSS framework, or TypeScript. If another package seems essential, don't add it: record its name, reason, and install command under "Requested dependencies" in `DECISIONS.md` and build a fallback.
- **1.4 No other network access.** After `npm install`, run no command that fetches from the internet. No CDNs, web fonts, remote images, or external URLs in source or HTML except the Firebase SDK's own endpoints and the project URLs read from env. Do not run `firebase` CLI commands or deploy; the human does that.
- **1.5 Deny by default.** `firestore.rules` (Appendix B) allows no public read of anything. Joiners can only create a sign-up in an open, unexpired session. Never ship `allow read, write: if true`.
- **1.6 Local-first.** Team building, rosters, rules, and autosave work with no network and no Firebase config. Only sign-up needs the network.
- **1.7 Don't stop for ambiguity.** Make the most reasonable choice, record it in `DECISIONS.md`, and continue. The only permitted stop is the Phase 0 Node version check (Section 13).
- **1.8 Design rules apply.** Follow `docs/design-rules.md`. Section 10.4 lists every place it can't be followed literally and the chosen fix. Never hardcode a hex value in a component; import from `src/tokens.js`.
- **1.9 Never rely on color alone.** Every state (selected, error, team identity) also has text or a shape. Visible focus ring (`colors.primaryMain`) on every interactive element. Full keyboard access. Every input has a label.
- **1.10 No secrets in the repo.** `.env.local` is gitignored; `.env.example` lists keys with empty values. The Firebase web config is not a secret, but it still stays out of source.

## 2. Product summary and flow
A coach enters players (first name, optional gender, skill 1 to 5), sets players per team, and gets teams balanced by average skill, optionally balanced by gender ratio, honoring keep-apart and keep-together rules. Players can sign themselves up by scanning a QR code that opens a web page; no app install is needed to sign up. User: a coach on a phone (360 px wide first), also usable on a desktop browser. Two surfaces in one app: the **organizer** page (`/`) and the **join** page (`/join`).

**Organizer flow**
1. Set players per team; optionally tick "Balance gender ratio".
2. Add players by typing names (comma or line separated share one rating and gender), or open the sign-up panel and let players sign up. Imported sign-ups are flagged `selfRated` until reviewed.
3. Optionally add keep-apart / keep-together rules.
4. Tap "Make teams". Tap "Reshuffle teams" for another equally fair split.
5. Optionally save the roster under a name; load it next practice.

**Join flow**
1. Player scans the QR code (or opens the link and types the 5-character code).
2. Enters first name, optional gender, a best-guess skill; taps "Sign me up".
3. Sees confirmation; can sign up another player.

| Session state | Meaning | Set when |
|---|---|---|
| none | No sign-up session | App start, or "Close sign-up" |
| open | Joiners can submit; organizer sees sign-ups live | "Start sign-up" succeeds |
| closed | Joiners are rejected; remaining sign-ups can still be imported | "Close sign-up" |

Whether teams can be made is computed (Section 9, `checks.js`), never stored.

## 3. Tech stack, commands, folder layout
Node.js 22+, ES2022+ modules, React 18 or later with function components and hooks, Vite. `package.json` has `name`, `private: true`, `"type": "module"`, `"engines": { "node": ">=22" }`, `scripts`, and the Section 1.3 dependencies. Plain CSS with custom properties generated from `tokens.js` (see 10.1) plus component CSS files. Pure logic lives in `src/lib/` as plain `.js` with no React and no browser globals, so `node:test` can run it. Time and randomness are injected (`clock`, `random`) so tests are deterministic.

| Command | Shortcut | Purpose |
|---|---|---|
| `vite` | `npm run dev` | Dev server on `127.0.0.1:5173` |
| `vite build` | `npm run build` | Production build to `dist/` |
| `vite preview` | `npm run preview` | Serve `dist/` locally |
| `node --test` | `npm test` | Run `tests/*.test.js` |
| `node scripts/smoke.js` | `npm run smoke` | Logic end-to-end check (Section 12.2) |
| `node scripts/make-icons.js` | `npm run make-icons` | Write PWA icons to `public/icons/` |

```
SPEC.md  README.md  DECISIONS.md  package.json  .gitignore  .env.example
index.html  vite.config.js  firebase.json  firestore.rules  firestore.indexes.json
docs/design-rules.md            human-provided, read-only
reference/team-maker.jsx        human-provided, read-only
public/                         manifest.webmanifest, sw.js, privacy.html, icons/
scripts/                        smoke.js, make-icons.js
src/tokens.js                   colors, typography, spacing, radius (Section 10.1)
src/main.jsx  src/App.jsx       entry and router (Section 10.2)
src/lib/                        teams.js, checks.js, qr.js, storage.js, ids.js, config.js,
                                signup/ service.js (interface docs), firebase.js, fake.js
src/components/                 Button, ButtonGroup, TextField, Checkbox, Radio, Alert,
                                StatusMessage, Tooltip, Card, QRCode (all in Section 10.3)
src/pages/                      Organizer.jsx, Join.jsx, Gallery.jsx (dev only)
tests/                          teams, checks, qr, storage, signup-fake tests,
                                helpers/ (demo-roster.js, rng.js)
```

`.gitignore` includes `node_modules/`, `dist/`, `.env.local`. Files under `src/lib/` never touch `window`, `document`, or `localStorage` directly; `storage.js` takes a storage object as a parameter.

## 4. Domain data
### 4.1 Shapes (plain JSON)
```
Player  { id: number, name: string (1-40 chars), gender: '' | 'F' | 'M' | 'O', rating: 1..5, selfRated?: boolean }
Rule    { id: number, a: playerId, b: playerId, type: 'apart' | 'together' }
Roster  { key: string (slug of name), name: string, players: Player[], rules: Rule[],
          perTeam: number, balanceGender: boolean, savedAt: ISO string }
Draft   { players, rules, perTeam, balanceGender, nextId }      // autosave of the working state
Session { code: string (5 chars), createdAt, expiresAt }          // organizer's local copy
Signup  { id: string, name, gender, rating, createdAt, expiresAt } // server document
```
`gender` values: `F` girl or woman, `M` boy or man, `O` other, empty string not set. Players with no gender set are ignored by gender balancing (Section 5.3). Ratings: 1 newer, 5 strongest.

### 4.2 Identity and limits
Names are trimmed; blank names are dropped; comma and newline both separate names. Max 200 players. Ids are positive integers assigned from `nextId`; never reused within a roster. Duplicate names (case-insensitive) are allowed in the roster but raise a warning (Section 7).

### 4.3 Demo roster (`tests/helpers/demo-roster.js`, also offered by "Load demo roster")
Fourteen synthetic players. All test expectations in Section 5.4 and Section 12 use this table.

| id | name | gender | rating |
|---|---|---|---|
| 1 | Ada | F | 5 |
| 2 | Ben | M | 4 |
| 3 | Cal | M | 4 |
| 4 | Dee | F | 3 |
| 5 | Eli | M | 3 |
| 6 | Fay | F | 3 |
| 7 | Gus | M | 3 |
| 8 | Hal | M | 2 |
| 9 | Ivy | F | 2 |
| 10 | Jay | M | 2 |
| 11 | Kim | F | 1 |
| 12 | Lou | M | 4 |
| 13 | Max | O | 3 |
| 14 | Ned | M | 2 |

Totals: 5 F, 8 M, 1 O; average rating 2.929. Demo rules: `apart` Ada and Ben; `together` Cal and Dee.

## 5. Team building (`src/lib/teams.js`)
Port from `reference/team-maker.jsx`: `buildTeams`, `score`, `violated`, `conflictWith`, and the `shuffle` helper. Keep the algorithm; change only the signature so randomness is injectable: `buildTeams(players, perTeam, rules, balanceGender, random = Math.random)` returns `{ teams: Player[][], broken: Rule[] }`, or `null` when there are fewer than 2 players. `shuffle` must use the injected `random`. Do not mutate the input players.

### 5.1 Team count and sizes
`teamCount = max(2, round(N / perTeam))`. Sizes differ by at most 1: `N mod teamCount` teams get one extra player. Which teams get the extra player is random per attempt. The UI tells the coach when sizes are uneven.

### 5.2 Search
80 attempts. Even attempts start from a greedy deal (strongest first, to the team with the lowest average that still has room, with a tiny random tiebreak); odd attempts start from a random deal. Each attempt then hill-climbs by swapping any two players on different teams while the score improves (stop after 100 passes). Keep the best-scoring attempt. Swaps never change team sizes.

### 5.3 Score (lower is better)
`score = ratingTerm + genderTerm + 1000 × brokenRules`
- `ratingTerm`: sum over teams of `(teamAverage − overallAverage)²`.
- `genderTerm`, only when `balanceGender` is on: `10 ×` sum over teams and over genders F, M, O of `(count − teamSize × genderShare)²`, where `genderShare` is that gender's count divided by all N players. Unset players count in N but have no term, so they fill gaps naturally.
- A `apart` rule is broken when both players share a team; a `together` rule when they don't.

Gender balance therefore outranks rating balance, and rules outrank both. The UI says so next to the checkbox.

`conflictWith(rules, newRule)` returns a message when `together` rules chain two players that an `apart` rule separates (union-find over `together` rules), else `null`.

### 5.4 Expected results (tested; seeds 1 to 30 with the Appendix C generator)
Demo roster, per team 5 (3 teams: 5, 5, 4):
- Sizes differ by at most 1 on every seed; team count 3.
- Rating gap (highest minus lowest team average) is at most 0.5 on every seed (measured max 0.20).
- Gender balance on: for every team and gender, `|count − teamSize × share|` is at most 1.0 on every seed (measured max 0.71). Gender balance off: at least one seed reaches 1.5 or more (measured 2.21).
- With the demo rules and gender balance on: zero broken rules on every seed.
- Per team 4 gives 4 teams; per team 7 gives 2 teams of 7.
- The same seed yields identical teams.
- Infeasible case: a `together` chain of 6 players with per team 3 returns normally with `broken.length >= 1`; it never throws.
- Fewer than 2 players returns `null`.
- Performance: 40 players finish in under 1,500 ms on a laptop (measured about 330 ms).

## 6. QR code (`src/lib/qr.js`)
Move the block between `// ---- QR code encoder` and `// ---- end QR encoder ----` in `reference/team-maker.jsx` into `src/lib/qr.js` unchanged, and `export { makeQR }`. It is a hand-written encoder (byte mode, error correction M, versions 1 to 20) that was verified by decoding 57 generated codes with OpenCV. Do not add a QR library (rule 1.3) and do not "improve" the encoder. `makeQR(text)` returns a square array of booleans (true is dark) and throws `"Text too long for QR code"` past version 20.

Expected sizes (tested): 5 and 14 bytes give 21; 15 gives 25; 100 gives 41; 300 gives 69; 600 gives 93; 2,000 throws. Appendix D has a golden matrix for `"HELLO"`.

`<QRCode text>` (component) renders one SVG: white background, 4-module quiet zone, black modules as a single path, `shapeRendering="crispEdges"`, `role="img"`, an `aria-label`, at most 220 px wide. Never recolor it with design tokens: scanners need black on white. If `makeQR` throws, show an error Status Message instead.

**Join URL.** `joinUrl = JOIN_BASE_URL + '?code=' + code`. `JOIN_BASE_URL` is `VITE_PUBLIC_JOIN_URL` when set; otherwise `location.origin + '/join'` when the origin starts with `http`. It must be absolute and public, because a wrapped app's own origin (for example `capacitor://localhost`) can't be opened by a player's phone. With no usable base, the sign-up panel shows an error Status Message and no QR.

## 7. Sign-up (Firebase)
### 7.1 Service interface (`src/lib/signup/`)
```
createSession()                         -> Promise<{ code, expiresAt }>
closeSession(code)                      -> Promise<void>          // sets open:false
watchSignups(code, onChange, onError)   -> unsubscribe function   // onChange(Signup[]) sorted by createdAt
removeSignup(code, id)                  -> Promise<void>
submitSignup({ code, name, gender, rating }) -> Promise<void>     // rejects with { code: 'NO_SESSION' | 'INVALID' | 'NETWORK' }
```
Two implementations behind it: `firebase.js` (real) and `fake.js` (in-memory, used by tests and demo mode). `App.jsx` picks one; no page imports Firebase directly.

### 7.2 Firestore model
- `sessions/{code}`: `{ ownerUid, createdAt (server time), expiresAt, open }`. `expiresAt` is 7 days after creation.
- `sessions/{code}/signups/{autoId}`: `{ name, gender, rating, createdAt (server time), expiresAt }`. `expiresAt` is at most 7 days after creation.
- Organizers sign in with Firebase **anonymous auth** and own the sessions they create. Clearing browser data loses ownership; say so in the README.
- Session codes: 5 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (no 0, O, 1, I, L).

### 7.3 Creating a session
Generate a code and `setDoc` it. Joiners and other organizers can't read someone else's session, so a collision surfaces as `permission-denied`: treat that as "code taken" and retry with a new code, up to 5 times, then fail with a clear message. Persist `{ code, createdAt, expiresAt }` locally (`ft:v1:session`) so the QR survives a reload; discard it when expired.

### 7.4 Organizer side
While the sign-up panel is open, `watchSignups` (a Firestore `onSnapshot` listener) keeps a "Waiting to be added" list live; unsubscribe when the panel closes or the code changes. "Add" and "Add all" import into the roster, then delete the server documents. Import rules:
- Name match is case-insensitive against the current roster. A match is skipped (and its server document is still deleted). The result message says how many were added and skipped.
- Imported players get `selfRated: true`.
- Changing that player's rating, or "Mark all reviewed", clears the flag.
"Dismiss" deletes the server document and nothing else. "Close sign-up" sets `open: false`. "New code" closes the old session and creates a new one.

### 7.5 Join side
`submitSignup` validates locally first (name 1 to 40 characters after trimming, gender in the set, rating 1 to 5, code 3 to 5 alphanumerics, uppercased with other characters stripped), then writes. Joiners are not signed in and never read anything back. Error copy:
- `NO_SESSION` (rules rejected the write): "That code isn't active. Check it with your coach."
- `INVALID`: the specific field problem.
- `NETWORK`: "Couldn't sign you up. Check your connection and try again."
After success the form clears the name only (so a parent can sign up a sibling with the same skill and gender).

### 7.6 Demo mode
When `VITE_FIREBASE_*` keys are missing in dev, `App.jsx` uses `fake.js` and the sign-up panel shows an info Alert: "Demo mode: sign-ups stay in this browser tab and don't reach other phones." In a production build with missing keys, the sign-up panel shows an error Status Message and the rest of the app still works. `fake.js` must behave like the real service: same errors, same expiry, `watchSignups` fires on every change.

### 7.7 Known limits (state them in the README)
- Anyone who has the QR code or the 5-character code can submit sign-ups, and nothing limits how many. Spam is possible; the organizer dismisses it. Firebase App Check is deferred (Section 15).
- Sign-ups are not visible to other joiners, but the data is only as private as the Firestore rules in Appendix B. They are untested here (no emulator); the human must review and test them before launch.
- Automatic expiry needs a Firestore TTL policy on `expiresAt`, set up in the Firebase console. Until it is set, expired sign-ups stay unless the organizer removes them. Verify the TTL steps in the current Firebase documentation; they were not checked for this spec.

## 8. Persistence (`src/lib/storage.js`)
`createStore(storage)` takes any object with `getItem`, `setItem`, `removeItem` (the browser's `localStorage`, or a fake in tests). Keys, all prefixed `ft:v1:`: `draft`, `rosters` (array of Roster), `session`, `joinLink` (not used if `VITE_PUBLIC_JOIN_URL` is set).
- **Autosave:** write `draft` 500 ms after the last change to players, rules, perTeam, or balanceGender. Restore it on start. "Clear roster" empties the draft.
- **Saved rosters:** slug of the name is the key; saving under an existing slug replaces it and says so. Max 50 saved rosters.
- All reads are wrapped: a corrupt or missing value returns the default, never throws. Unknown gender values load as empty; a `perTeam` outside 1 to 50 loads as 5. Writes that fail (private mode, quota) surface an error Status Message once, not on every keystroke.
- Saved data stays on this device only; the UI says so.

## 9. Checks (`src/lib/checks.js`)
`computeChecks(state)` is a pure function returning `{ blocking: Issue[], warnings: Issue[] }`. An `Issue` has a stable `code`, a plain `message`, and a `fix`. "Make teams" is disabled while `blocking` is non-empty, with the first reason beside it.

Blocking: `TOO_FEW_PLAYERS` (fewer than 2 players).

Warnings (shown, never blocking):
1. `SELF_RATED`: some players are still flagged `selfRated`. Fix: review ratings, or "Mark all reviewed".
2. `GENDER_NOT_SET`: balance gender is on but fewer than 2 players have a gender, or only one gender is present.
3. `DUPLICATE_NAMES`: two players share a name (case-insensitive).
4. `TOGETHER_TOO_BIG`: a connected group of `together` rules is larger than the largest team size. Fix: remove a rule or raise players per team.
5. `UNEVEN_SIZES`: N doesn't divide evenly. Message names the sizes, for example "Teams will have 5, 5, and 4 players."

After building: any `broken` rules produce an error Alert listing each (Section 10.2). Messages say what happened and how to fix it, without apologizing.

## 10. UI
### 10.1 Visual system (Archwire tokens)
`docs/design-rules.md` mentions `src/tokens.js` but does not include it. Create it from the values below, mark every invented value with a `// not in design-rules.md` comment, and list them in `DECISIONS.md`. Components read from this file only; `src/styles.css` declares matching CSS custom properties written out from the same values (a small script or a hand copy checked by a test is fine).

```js
export const colors = {
  primaryMain: '#0074b3', primaryDark: '#205892', primary800: '#182857', primaryDisabled: '#9acbe2',
  secondaryMain: '#01a299', secondary300: '#03dac5', tertiaryMain: '#a8339f',
  errorMain: '#af1c05', warningMain: '#ffc107', successMain: '#59d382', successDark: '#1e7155',
  bgPage: '#ffffff', bgSurface: '#f3f3f3', textPrimary: '#242424', textOnPrimary: '#ffffff',
  neutral200: '#d3d3d3', neutral300: '#a3a3a3', neutral500: '#797979',
  neutral600: '#595959',   // not in design-rules.md: named for the radio/checkbox unselected border
  disabled: '#a3a3a3',     // not in design-rules.md
  disabledBg: '#f3f3f3',   // not in design-rules.md
};
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40, xxl: 48, xxxl: 92 };
export const radius = { button: '2px', input: '4px 4px 0 0', alert: '8px', card: '24px', tooltip: '4px',
  groupLeft: '4px 0 0 4px', groupMiddle: '0', groupRight: '0 4px 4px 0' };
export const typography = {   // sizes for h4, h5, h6, subtitle, caption, overline are Material defaults, not in design-rules.md
  fontFamily: "'Roboto Variable', Roboto, system-ui, sans-serif",
  fontVariationSettings: "'wdth' 100",
  h4: { fontSize: 34, fontWeight: 400, lineHeight: '42px' },
  h5: { fontSize: 24, fontWeight: 400, lineHeight: '32px' },
  h6: { fontSize: 20, fontWeight: 500, lineHeight: '32px', letterSpacing: '0.15px' },
  subtitle1: { fontSize: 16, fontWeight: 500, lineHeight: '24px', letterSpacing: '0.15px', textTransform: 'uppercase' },
  subtitle2: { fontSize: 14, fontWeight: 500, lineHeight: '22px', letterSpacing: '0.1px', textTransform: 'uppercase' },
  body1: { fontSize: 16, fontWeight: 400, lineHeight: '24px' },
  body2: { fontSize: 14, fontWeight: 400, lineHeight: '20px' },
  button: { fontSize: 14, fontWeight: 500, lineHeight: '14px', letterSpacing: '1.25px', textTransform: 'uppercase' },
  caption: { fontSize: 12, fontWeight: 400, lineHeight: '16px', letterSpacing: '0.4px' },
  overline: { fontSize: 12, fontWeight: 400, lineHeight: '16px', letterSpacing: '1.5px', textTransform: 'uppercase' },
};
```
- Font: import `@fontsource-variable/roboto` once in `main.jsx` (bundled, no remote font). Apply `fontVariationSettings: "'wdth' 100"` to every text node through the base stylesheet. If the package's CSS doesn't include a `wdth` axis, keep the setting anyway and note it in `DECISIONS.md`. Use weights 300, 400, 500, 700 only.
- Page background `bgPage`; cards `bgSurface` with `radius.card`, 16 px inner padding, no shadows; body text `textPrimary`; links `primaryMain` with underline and no other link color.
- Spacing only from the scale: page padding 16, section padding 48, gaps between form elements 40, micro gaps 4.
- Team accents (never the only identifier; each card also says "Team N"): cycle `primaryMain`, `secondaryMain`, `tertiaryMain`, `primaryDark`, `successDark`, `neutral500`. Error and warning colors are never used for teams.
- Light theme only. Max content width 720 px, centered.

### 10.2 Pages
**Organizer (`/`)**, single scrolling column, in this order:
1. Title "Fair teams" (`h5`), one line of help text (`body2`), link "Signing up for practice? Enter your code" to `/join`. Empty state: "No players yet" with an outlined "LOAD DEMO ROSTER" button.
2. **Team settings:** "Players per team" with a number stepper made of two outlined buttons ("−", "+", aria-labels "Fewer players per team", "More players per team", range 1 to 50) and the current number between them. Checkbox "Balance gender ratio" with a Tooltip: "Spreads each gender evenly across teams. This takes priority over skill balance. Players with no gender set are left out of the count."
3. **Add players:** TextField "Names" (several separated by commas); ButtonGroup "Skill" 1 to 5 (caption label above); ButtonGroup "Gender" with segments "Not set", "F", "M", "Other"; outlined "ADD".
4. **Sign-up:** outlined "SHOW SIGN-UP QR" (aria-expanded) toggles the panel: "START SIGN-UP" if no session, else the QR (`QRCode`), the code in `h4` with letter spacing, outlined "NEW CODE", outlined "CLOSE SIGN-UP", and the live "Waiting to be added (n)" table with small "ADD" / destructive "DISMISS" buttons and an outlined "ADD ALL". A Tooltip on "Skill" in the table: "Players rate themselves. Review before making teams." An info Alert states what sign-up stores and for how long (Section 7.7). A badge "n new" shows on the toggle while the panel is closed and the session is open.
5. **Roster:** a table (Name, Gender, Skill, actions) with small outlined "EDIT" and destructive "REMOVE". "EDIT" expands an inline editor row with the two ButtonGroups. Self-rated players show the text "self-rated" and a Tooltip. Buttons: outlined "MARK ALL REVIEWED" (only when any are self-rated), destructive "CLEAR ROSTER" (needs a confirm step: the label becomes "CONFIRM CLEAR" for 5 seconds).
6. **Keep apart or together** (only with 2+ players): two selects styled as TextFields (native `<select>`, same underline pattern), Radio group "Apart from" / "Together with", outlined "ADD RULE", error Status Message for `conflictWith`/duplicate problems, then the rules list with destructive small "REMOVE".
7. **Saved rosters:** TextField "Roster name", outlined "SAVE", list with outlined "LOAD" and destructive "DELETE ROSTER". Status Message after each action.
8. **Teams** (after "Make teams"): line "Gap between highest and lowest team average: 0.20" plus the uneven-size note; broken rules as an error Alert (Section 10.3); a card per team: top border 4 px in the team accent, `h6` "Team 1", "5 players · avg 3.00", gender counts ("2 F · 2 M · 1 O") when any gender is set, then players sorted by rating with the number.
9. **Checks** (warnings from Section 9) appear above the sticky bar as Status Messages (warning) or an Alert on wide screens.
10. **Sticky bottom bar:** the page's single Contained button "MAKE TEAMS", which reads "RESHUFFLE TEAMS" once teams exist. Disabled with the blocking reason shown beside it.

**Join (`/join`)**: title "Join practice" (`h5`). Card with TextField "Code from your coach" (prefilled from `?code=`, uppercase, letter-spaced), TextField "Player's first name" (helper: "Parents can sign up their child. First names only."), ButtonGroup "Gender (optional)", ButtonGroup "Skill level" with caption "1 is just starting, 5 is very experienced. A best guess is fine.", the info Alert about visibility (Section 10.3), and the page's single Contained button "SIGN ME UP". Done state: done Status Message "You're signed up, Ada." and outlined "SIGN UP SOMEONE ELSE". A text link "I'm the organizer" returns to `/`. Reads `code` from the URL and does not require the organizer app state.

**Privacy (`/privacy.html`)**: a static page in `public/` with a plain-language draft: what is collected (first name, optional gender, skill rating), why, who sees it (the organizer who owns the session), retention (up to 7 days or until the organizer adds or dismisses it), no tracking, how to ask for deletion (`[contact email]` placeholder). It starts with "Draft: have this reviewed before publishing. This is not legal advice." Link it from the join page footer.

**Gallery (`/gallery`)**, development builds only (`import.meta.env.DEV`): every component in every state, for design review against the rules.

### 10.3 Components (all hand-written, no UI kit)
Each component follows its section of `docs/design-rules.md`. Props are minimal, labels required, and every component reads tokens only.
- **Button:** variants `contained`, `outlined`, `text`, `destructive` (outlined with `errorMain` text and border); sizes `small` (table cells and grids only), `medium`, `large`. Radius `2px`. Text uppercase, weight 500, line height 14px. Disabled uses `colors.disabled` and `colors.disabledBg`, `cursor: not-allowed`, `pointerEvents: none`. Destructive is only for irreversible actions: delete roster, clear roster, remove player, dismiss sign-up. Button heights are not in the rules: small 30, medium 36, large 42 px.
- **TextField:** bottom border only, `radius.input`; floating label 16px at rest, 12px when focused or filled; label and border follow the state (neutral, `primaryMain`, `errorMain`); disabled uses a dashed border; error shows assistive text in `errorMain`. Native `<select>` elements get the same styling.
- **ButtonGroup:** height 38px; unselected white with `neutral300` border and `textPrimary` text; selected `secondaryMain` fill with white text; `h6` typography; one continuous outer border with no doubled borders; radius per position; optional caption label 8px above in `neutral500`; no disabled state. Implemented as a `role="radiogroup"` with `role="radio"` buttons and arrow-key navigation.
- **Checkbox:** 24x24 hit area, 20x20 box, radius 4px; default `neutral600` border; selected `primaryMain` fill with white check; label gap 8px, `body1`; disabled `primaryDisabled` / `neutral200`.
- **Radio:** 24x24 hit area, 20x20 circle with 2px border, 10x10 dot when selected, white inner background, same color states as above; label gap 8px, `body1`.
- **Alert:** left accent border required; title required; optional explainer text and one action; radius 8px; minimum width 400px. States used: error (solid icon), warning (outlined icon), info, success. Warning text uses `textPrimary`, never `warningMain` as text color.
- **StatusMessage:** inline; 24x24 icon container, 20x20 SVG, 8px gap, `body1` label (always present). Loading is an animated arc in `secondary300`; warning filled triangle in `warningMain`; error circle outline in `errorMain`; done filled circle with check in `successDark`. Used for save, load, import, and rule feedback; wrap in `role="status"` (errors use `role="alert"`).
- **Tooltip:** background `primary800`, white `body2`, padding `4px 12px`, radius 4px, no arrow, max width 320px, optional `bullets` array; hover and focus on desktop, tap on mobile, outside tap dismisses; preferred position with auto-flip. Triggers are real focusable elements.
- **Card:** `bgSurface`, `radius.card`, 16px padding.
- **QRCode:** Section 6.
- **Gender and rating display:** gender text is always spelled out in screen-reader labels ("Girl or woman", "Boy or man", "Other", "Not set"); the short F, M, O is visual only.

### 10.4 Where the design rules can't be followed literally
Follow these decisions, and record them in `DECISIONS.md`.
1. **Alert minimum width is 400px, but phones are 360px wide.** Render `Alert` only when its container is at least 400px. Below that, render the same content as a `StatusMessage` (title as the label, explainer as a `caption` line beneath). Never shrink the Alert.
2. **`tokens.js` is missing and several values are undefined** (`disabled`, `disabledBg`, `neutral600`, typography sizes for h4, h5, h6, subtitle, caption, overline, button letter spacing, button heights). Use the values in 10.1 and list each as invented.
3. **The spinner must always animate**, which conflicts with reduced-motion preferences. Follow the design rule (the spinner is short-lived and small) and note the conflict.
4. **One Contained button per page.** Organizer: "MAKE TEAMS" only. Join: "SIGN ME UP" only. Everything else is outlined, text, or destructive.
5. **Button groups have no disabled state.** While a submit is in flight, leave groups enabled and ignore changes made after the request began.
6. **The OrthoFi logo and logo rules don't apply** (this is not an OrthoFi product, and no logo asset was provided). Use the text title only; do not invent a logo.
7. **Team accents** use palette tokens (10.1). The palette has no dedicated sports colors, so identity is always carried by the "Team N" text too.
8. **Dense lists:** the rules say 40px between form elements; follow that between controls. Inside tables and lists, rows use 8px and 16px from the same scale. A compact density mode is deferred.
9. **Warning color contrast:** `warningMain` (#ffc107) fails contrast as text on white. Use it only for icons and borders.

### 10.5 Copy rules
Sentence case for labels, uppercase only where the Button, overline, and subtitle styles require it. Plain verbs, no filler, no arrows on buttons. Errors say what happened and how to fix it, without apologizing. Action names stay consistent: "Make teams", "Reshuffle teams", "Add", "Remove", "Dismiss", "Save", "Load", "Start sign-up", "Close sign-up", "Sign me up". No `innerHTML` with any data; React text nodes only. Mobile first (360 px), usable at 768 px and 1,280 px.

## 11. Configuration
`src/lib/config.js`: `limits` (`nameMax: 40`, `players: 200`, `rosters: 50`, `perTeamMin: 1`, `perTeamMax: 50`), `search` (`attempts: 80`, `climbPasses: 100`, `genderWeight: 10`, `rulePenalty: 1000`), `signup` (`codeAlphabet`, `codeLength: 5`, `ttlDays: 7`), `autosaveMs: 500`.

Env keys (all `VITE_`): `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID`, `PUBLIC_JOIN_URL` (absolute, for example `https://<project>.web.app/join`). `.env.example` lists them empty.

PWA: `manifest.webmanifest` (name "Fair Teams", short name, `start_url` `/`, `display` `standalone`, `background_color` `#ffffff`, `theme_color` `#0074b3`, 192 and 512 px icons). `scripts/make-icons.js` writes solid-color icons with only `node:zlib` (no image library): `colors.primaryMain` square with a simple white shape. `public/sw.js` is hand-written: cache-first for same-origin built assets, network-only for everything else (never cache Firebase traffic). Register it only in production builds. `firebase.json`: Hosting serves `dist/`, rewrites `**` to `/index.html`, and leaves `/privacy.html` and static files alone.

## 12. Testing and acceptance
### 12.1 Unit tests (`node:test` with `node:assert/strict`)
- `teams.test.js`: every Section 5.4 expectation, using `tests/helpers/rng.js` (Appendix C) and the demo roster.
- `checks.test.js`: each blocking and warning code, including `TOGETHER_TOO_BIG` and `UNEVEN_SIZES` messages.
- `qr.test.js`: the golden matrix (Appendix D), the size table in Section 6, the throw past version 20, and the three finder patterns present at the corners.
- `storage.test.js`: autosave round trip with a fake storage object, corrupt JSON returns defaults, unknown gender loads as empty, replace-on-same-slug, 50-roster cap, failing `setItem` doesn't throw.
- `signup-fake.test.js`: create, submit, watch (fires on every change), remove, closed session rejects with `NO_SESSION`, expired session rejects, import dedupe skips and still removes, 7-day expiry stamped.

### 12.2 Smoke script (`scripts/smoke.js`)
Imports only `src/lib/`. With the demo roster and seeded generators it builds teams for per team 4, 5, and 7 with gender balance on and off, checks sizes, rules, and the Section 5.4 bounds, builds the join QR for a sample `https://example.invalid/join?code=ABCDE` URL (the `.invalid` domain is intentional and never requested), checks the matrix size and finder corners, runs a fake sign-up round trip (3 sign-ups, 1 duplicate), and prints `PASS` or the first failure. Exits non-zero on failure.

### 12.3 Acceptance criteria
1. `npm run dev` serves the organizer page; "Load demo roster" fills the 14 players.
2. "Make teams" with per team 5 shows 3 teams (5, 5, 4) and a rating gap line; "Reshuffle teams" changes the split.
3. Ticking "Balance gender ratio" keeps every team within 1 of its expected count per gender (verify with the demo roster).
4. The demo rules hold: Ada and Ben are never on the same team; Cal and Dee always are. Adding a contradicting rule shows the `conflictWith` message and adds nothing.
5. Reloading the page restores the working roster. Saving, loading, and deleting a named roster work.
6. In demo mode, "Start sign-up" shows a QR and code; opening `/join?code=<code>` in another tab of the same browser and submitting makes the organizer list update live; "Add" imports the player flagged "self-rated".
7. With Firebase configured and the human's deployed rules, a phone on another network can scan the QR, sign up, and appear on the organizer page within a few seconds; closing sign-up makes the next submit show "That code isn't active."
8. A 360 px viewport shows no horizontal scroll and no Alert narrower than 400px (the Status Message fallback appears instead).
9. Every interactive element shows a visible focus ring and works with the keyboard; ButtonGroups respond to arrow keys.
10. `npm test`, `npm run smoke`, and `npm run build` pass. `package.json` contains only the Section 1.3 packages. No external URL appears in `src/`, `public/`, or `index.html` other than the `.invalid` sample in the smoke script and the Firebase SDK's own imports.

## 13. Build order
- **Phase 0:** `node --version`. If older than 22, print the version and that 22+ is required, then stop. This is the only stop. Check that `docs/design-rules.md` and `reference/team-maker.jsx` exist (warning only; if the reference is missing, rebuild the logic from Sections 5 and 6 and say so in the final report).
- **Phase 1:** `package.json`, `.gitignore`, `.env.example`, one `npm install`, `vite.config.js`, `index.html`, `src/tokens.js`, base CSS, and the components in 10.3 with the `/gallery` page.
- **Phase 2:** `src/lib/` (`teams.js`, `checks.js`, `qr.js`, `storage.js`, `config.js`, `ids.js`), `tests/helpers/`, and their tests.
- **Phase 3:** `signup/` (`fake.js`, then `firebase.js`), `firestore.rules`, `firebase.json`, `firestore.indexes.json`, and the signup tests.
- **Phase 4:** pages (Organizer, Join), router, `privacy.html`, PWA manifest, service worker, `make-icons.js`.
- **Phase 5:** `scripts/smoke.js`, `README.md`, then run `npm test`, `npm run smoke`, `npm run build`, fixing until all pass.

## 14. When you finish
`README.md` (short): setup, commands, Firebase setup steps for the human (create project, enable Firestore, Anonymous auth, Hosting, paste config, deploy rules and hosting, set the TTL policy), what the demo roster shows, the known limits (Section 7.7), and the data policy (Section 1.1, 1.2).

Final terminal report: what was built; how to run it; deviations and why; every invented design token and each Section 10.4 decision; decisions; requested dependencies; the Firestore rules caveat (written but not run against an emulator); whether the QR encoder was ported unchanged (and the golden test result); anything unfinished; and confirmation (with the check you ran) that `package.json` has only the Section 1.3 packages and nothing references an external URL.

## 15. Deferred to phase 2
- **Android packaging:** a Capacitor wrapper and a Google Play listing. Notes for that phase: `PUBLIC_JOIN_URL` must be absolute; a new personal Play developer account needs a closed test with 12 testers for 14 days before production; a privacy policy URL is required; target the current required API level; check Google's developer verification rules for apps distributed outside Play.
- **Abuse and privacy:** Firebase App Check, per-session sign-up caps, a Content-Security-Policy tuned for Firebase endpoints, parent-or-guardian consent wording reviewed for your region, automated rules tests with the Firebase emulator.
- **Features:** copy or share teams as text; multiple named team splits per roster; cross-device roster sync; player history so teams stay fair over a season; position or "can't play together" weights instead of hard rules; a compact density mode; dark theme.
- **Quality:** React component tests, end-to-end browser tests, TypeScript or JSDoc types, localized copy.

## Appendix A: Value sets
Gender: `''` Not set · `F` Girl or woman · `M` Boy or man · `O` Other. Rule types: `apart`, `together`. Ratings: integers 1 to 5. Session code alphabet: `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, length 5.

## Appendix B: Firestore rules (`firestore.rules`)
Written for this spec and not run against an emulator. Review and test before launch.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function sessionDoc(code) {
      return get(/databases/$(database)/documents/sessions/$(code));
    }

    match /sessions/{code} {
      allow create: if request.auth != null
        && code.matches('[A-Z0-9]{5}')
        && request.resource.data.keys().hasOnly(['ownerUid', 'createdAt', 'expiresAt', 'open'])
        && request.resource.data.ownerUid == request.auth.uid
        && request.resource.data.open == true
        && request.resource.data.createdAt == request.time
        && request.resource.data.expiresAt is timestamp
        && request.resource.data.expiresAt > request.time;
      allow read: if request.auth != null && resource.data.ownerUid == request.auth.uid;
      allow update: if request.auth != null
        && resource.data.ownerUid == request.auth.uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['open']);
      allow delete: if request.auth != null && resource.data.ownerUid == request.auth.uid;

      match /signups/{id} {
        allow create: if sessionDoc(code).data.open == true
          && sessionDoc(code).data.expiresAt > request.time
          && request.resource.data.keys().hasOnly(['name', 'gender', 'rating', 'createdAt', 'expiresAt'])
          && request.resource.data.name is string
          && request.resource.data.name.size() >= 1
          && request.resource.data.name.size() <= 40
          && request.resource.data.gender in ['', 'F', 'M', 'O']
          && request.resource.data.rating is int
          && request.resource.data.rating >= 1
          && request.resource.data.rating <= 5
          && request.resource.data.createdAt == request.time
          && request.resource.data.expiresAt is timestamp
          && request.resource.data.expiresAt <= request.time + duration.value(7, 'd');
        allow read, delete: if request.auth != null
          && sessionDoc(code).data.ownerUid == request.auth.uid;
        allow update: if false;
      }
    }
  }
}
```

## Appendix C: Seeded random generator (`tests/helpers/rng.js`)
```js
export const mulberry32 = (seed) => () => {
  let a = (seed += 0x6d2b79f5) | 0;
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a;
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
};
```
The Section 5.4 measurements came from a generator with the same mixing steps, called as `mulberry32(seed)` once per seed and shared across the whole `buildTeams` call. If your results differ slightly from the measured maxima, the bounds in 5.4 (not the measurements) are the requirement.

## Appendix D: Golden QR matrix for `"HELLO"`
21 x 21, `1` is dark. It was decoded back to `HELLO` with OpenCV when the encoder was verified.
```
111111101101001111111
100000100110101000001
101110100111101011101
101110101001001011101
101110101000101011101
100000101011001000001
111111101010101111111
000000001111100000000
100010111111011111001
000111001011100101111
101100101011001110010
111001000100011010000
001011100100111000110
000000001110111001011
111111101100110001010
100000100001100100010
101110101001001110101
101110100001100001011
101110100111001111000
100000100100011000000
111111101000111110101
```
