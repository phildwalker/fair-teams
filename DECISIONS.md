# Decisions

Choices made while building from `SPEC.md` (rule 1.7: decide, record, continue).

## Inputs that were missing or different

- **`reference/team-maker.jsx` was not provided.** The team-building logic (`src/lib/teams.js`) and the QR encoder (`src/lib/qr.js`) were rebuilt from SPEC Sections 5 and 6 instead of ported. The QR encoder reproduces the Appendix D golden matrix for `"HELLO"` exactly (penalty-based mask selection picks mask 4) and matches the whole Section 6 size table. It has not been decoded with a phone scanner or OpenCV in this build.
- **Design files were in `design/`, not `docs/`.** `design/design-rules-md.md` was copied to `docs/design-rules.md`; the originals are untouched.
- **A `design/tokens-js.js` exists**, although SPEC 10.1 says it doesn't. Section 1 says the spec wins, so `src/tokens.js` uses the 10.1 values. Notable differences in the design file: `disabled`/`disabledBg` are translucent rgba values (spec: `#a3a3a3` / `#f3f3f3`), and its typography scale is different (for example h5 16px bold; spec h5 24px regular). `neutral600: #595959` is in that file, so it is not really invented.
- **The design component files load icons from Figma CDN URLs.** Rule 1.4 forbids remote images, so Alert and StatusMessage icons are inline SVGs drawn to match (error solid, warning outlined).

## Invented design tokens (all marked `// not in design-rules.md` in `src/tokens.js`)

- `colors.neutral600` `#595959`, `colors.disabled` `#a3a3a3`, `colors.disabledBg` `#f3f3f3`.
- Typography sizes for h4, h5, h6, subtitle1, subtitle2, caption, overline (Material defaults), and button letter spacing `1.25px`.
- Button heights: small 30, medium 36, large 42 px.
- Not tokens, but also invented: the "n new" badge uses `tertiaryMain` fill with white text; the "self-rated" marker uses `tertiaryMain` text. Neither is in the rules.

## SPEC 10.4 decisions (as specified)

1. **Alert min width 400px vs 360px phones:** `Alert` measures its container (ResizeObserver) and renders a `StatusMessage` (title as label, explainer as caption) below 400px. It never shrinks.
2. **Missing tokens:** values from 10.1, listed above.
3. **Spinner vs reduced motion:** the spinner always animates, per the design rule. No `prefers-reduced-motion` override.
4. **One Contained button per page:** Organizer "Make teams"/"Reshuffle teams"; Join "Sign me up". Everything else is outlined, text, or destructive.
5. **Button groups have no disabled state:** on Join they stay enabled during submit; the request uses the values captured when it started.
6. **No logo:** text title only.
7. **Team accents:** cycle primaryMain, secondaryMain, tertiaryMain, primaryDark, successDark, neutral500; every card also says "Team N".
8. **Dense lists:** 40px between form controls; table and list rows use 8px and 16px.
9. **Warning contrast:** `warningMain` is used only for icons and borders. The `!` inside the warning triangle is `textPrimary`, not white as in the design file, because white on `#ffc107` has poor contrast.

## Other decisions

- **StatusMessage has an extra `info` state** (blue circle "i"). It is only used as the narrow fallback for info Alerts, because the four design states have no neutral option and showing "done" or "warning" for info text would be misleading.
- **Sign-ups are watched while a session exists, not only while the panel is open.** The spec asks for both "unsubscribe when the panel closes" and an "n new" badge on the closed panel; the badge can't work without the listener, so the badge won.
- **Session states:** "Close sign-up" keeps the session locally as `closed` so remaining sign-ups can still be imported (the table in Section 2 lists "Close sign-up" under both `none` and `closed`). "Start sign-up" from the closed state creates a fresh session.
- **Demo mode works across tabs.** The fake service accepts an optional `storage` and `subscribe`; in the browser it uses `localStorage` and the `storage` event so acceptance criterion 6 (another tab of the same browser) works. Its copy says "stay in this browser" rather than "this browser tab", since a second tab is how you try it. Tests use the pure in-memory mode.
- **Hill climbing uses a delta score** (only the two teams and the rules touching the swapped players are re-scored). The algorithm is the same as Section 5.2; the full `score()` still picks the best attempt. 40 players take well under the 1.5s budget.
- **Greedy deal tiebreak:** sort key `rating + random() * 0.001`, team choice `average + random() * 1e-6`, empty teams count as average 0.
- **Reshuffle prefers a different split:** if a new run returns the same partition as the one on screen, it retries up to 8 times.
- **Stale teams:** teams stay on screen after roster or setting changes, with a warning to reshuffle, rather than disappearing.
- **Roster editor also edits the name** (the spec lists only the two button groups), because the `DUPLICATE_NAMES` fix says to edit a name.
- **Firebase `expiresAt` is stamped 1 hour under 7 days**, because the rules require `expiresAt <= request.time + 7d` and client clocks can run ahead of the server.
- **Join submit times out after 15s** and reports `NETWORK`; Firestore writes otherwise wait silently while offline. A write that lands after the timeout could create a duplicate, which the organizer can dismiss.
- **`ft:v1:joinLink`:** when `VITE_PUBLIC_JOIN_URL` isn't set, the sign-up panel shows a "Join page address" field (saved under this key). Blank means `location.origin + '/join'`. This helps when phones reach the dev machine at a LAN address.
- **Routing** is a tiny `history.pushState` helper (`src/nav.js`); no router package.
- **The demo roster lives in `src/lib/demo-roster.js`** so the button and tests share one table; `tests/helpers/demo-roster.js` re-exports it.
- **Font:** `@fontsource-variable/roboto/wdth.css` is imported, which includes the `wdth` axis, so `font-variation-settings: 'wdth' 100` takes effect.
- **QR colors** use the CSS keywords `black` and `white` (not tokens), per Section 6.
- **Privacy page** uses its own inline styles with literal colors, because it is static HTML outside the React app and token CSS.
- **`npm test`** runs `node --test "tests/*.test.js"` (glob quoted so it works on Windows shells). A `tests/tokens.test.js` checks that `styles.css` matches `tokens.js`, that no hex color appears in components or pages, and that `src/` has no external URLs.
- **Gallery** is lazy-loaded behind `import.meta.env.DEV` and is not in the production bundle.

## Requested dependencies

None. Everything was built with the Section 1.3 packages.
