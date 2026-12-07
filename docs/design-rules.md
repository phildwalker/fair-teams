# Archwire — OrthoFi Design Rules
**For AI-assisted React prototyping. Figma file: `JxNc2JEKz5fWfhz5km3tNw`**

---

## QUICK REFERENCE

| Thing | Rule |
|---|---|
| Font | Roboto variable font — always set `fontVariationSettings: "'wdth' 100"` |
| Base text | 16px / Regular 400 |
| Primary | `#0074b3` |
| Primary Dark | `#205892` |
| Secondary | `#01a299` (teal) |
| Tertiary | `#a8339f` (purple) |
| Error | `#af1c05` |
| Warning | `#ffc107` |
| Success | `#59d382` |
| Page bg | `#ffffff` |
| Surface bg | `#f3f3f3` |
| Body text | `#242424` |
| Spacing unit | `8px` (scale: 4, 8, 16, 24, 40, 48, 92) |
| Border radius | `2px` buttons · `4px 4px 0 0` inputs · `8px` alerts · `24px` cards |

---

## 1. COLOR RULES

1. **Never hardcode hex values** in components — always import from `tokens.js`.
2. **Primary** (`#0074b3`) = interactive focus, CTAs, links, active state accents.
3. **Primary Dark** (`#205892`) = section headers, elevated primary surfaces, hover states.
4. **Error** (`#af1c05`) = all error states consistently — border, label, icon, assistive text.
5. **Disabled** states must use `colors.disabled` + `colors.disabledBg` — never just reduce opacity on an active token.
6. **Text on dark/primary backgrounds** = `#ffffff` (`colors.textOnPrimary`).
7. **Text on light/neutral backgrounds** = `#242424` (`colors.textPrimary`).
8. Button colors on alerts are always **Primary-Main blue** regardless of alert state.

---

## 2. TYPOGRAPHY RULES

1. Always apply `fontVariationSettings: "'wdth' 100"` to every Roboto text node.
2. **Button text** is always uppercase + `fontWeight: 500` + `lineHeight: '14px'`.
3. **Overline** always has `letterSpacing: '1.5px'` + uppercase — never omit.
4. **Subtitles** are always uppercase.
5. **Links** = `#0074b3` + underline. No other color for links.
6. Only use these font weights: `300` (Light), `400` (Regular), `500` (Medium), `700` (Bold).
7. Never mix weights within the same semantic style.

---

## 3. SPACING RULES

1. Use the spacing token scale from `tokens.js` — no arbitrary values.
2. Inner component padding: `12px` (inputs) or `16px` (cards/containers).
3. Section-level padding: `48px` (`spacing.xxl`).
4. Gaps between form elements: `40px` (`spacing.xl`).
5. Micro gaps (icon insets, label-to-content): `4px` (`spacing.xs`).

---

## 4. COMPONENT RULES

### Buttons
- **One Primary (Contained) button per page** — it is the single highest-priority action.
- Border radius is always `2px` — not `4px`, not `8px`, not rounded-full.
- Destructive buttons are for **irreversible actions only** (delete, remove, cancel payment).
- Small size is for use **inside table cells / data grids only**.
- Disabled buttons must have `cursor: not-allowed` and `pointerEvents: none`.

### Text Fields
- Border is **bottom only** — Material Design underline pattern, never full border box.
- Inactive/disabled state uses **dashed** border, never solid.
- Floating label: `16px` in resting state → `12px` when activated/focused.
- Label color always matches the state accent (neutral / primary / error).

### Alerts
- The **left accent border is required** — it is the primary accessible state indicator, never remove it.
- Title is always required. Explainer text, buttons, and dismiss are optional.
- **Minimum width is `400px`** — never render narrower.
- One action max per alert — primary + dismiss pattern only, never two primary buttons.
- Error icons are filled/solid; Warning icons are outlined — never swap them.

### Tooltips
- Background is always `#182857` (primary800) — never any other color.
- Text is always white `body2` (14px Regular) — never change size or color.
- Padding is always `4px 12px` (top/bottom, left/right) — never change.
- Corner radius is always `4px`. No arrow or caret — never add one.
- Max width is `320px` — content wraps, never truncates.
- Supports optional `bullets` array rendered as a `<ul>` below main content.
- Shows on **hover** (desktop) and **click/tap** (mobile). Click outside dismisses.
- Preferred position: `"top" | "bottom" | "left" | "right"` — auto-flips if it would overflow the viewport.
- Wraps any trigger element as `children` — never hardcode a specific trigger.

### Status Messages
- Inline component — not a banner or block-level element.
- Icon container is always `24×24px`; inner SVG form is always `20×20px`.
- Gap between icon and label is always `8px`. Label always uses `body1`.
- **Loading** → animated arc spinner, `#03dac5` (secondary300) — must always animate, never static.
- **Warning** → filled triangle + `!`, `#ffc107` (warningMain).
- **Error** → circle outline + `!`, `#af1c05` (errorMain).
- **Done** → filled circle + `✓`, `#1e7155` (successDark).
- Never swap icon colors between states.
- Label copy is always required — never render without a message.

### Button Groups
- Unselected: white bg, `#a3a3a3` (neutral300) border, `#242424` text, `h6` typography.
- Selected: `#01a299` (secondaryMain) fill, white text, `h6` typography — never use primaryMain.
- Height is always `38px`.
- Border radius by position: Left End `4px 0 0 4px` · Middle `0` · Right End `0 4px 4px 0`.
- Buttons share a **single continuous outer border** — never double borders between items.
- Optional label sits `8px` above the group, always caption typography, always `#797979` (neutral500).
- No disabled state on button groups.

### Radio Buttons
- Outer hit area is `24×24px`; outer circle is `20×20px` with `border-radius: 50%` and `2px` border.
- Inner dot is `10×10px`, `border-radius: 50%`, solid fill — only rendered when selected.
- White background on the outer circle creates the visual gap between border and dot.
- **Unselected enabled** → `#595959` border, no dot.
- **Selected enabled** → `#0074b3` border + `#0074b3` dot.
- **Disabled** → replace blue with `#9acbe2` (primaryDisabled); replace dark border with `#d3d3d3` (neutral200).
- Label gap is always `8px`. Label always uses `body1` from tokens.
- Only one radio in a group can be selected at a time — manage with a shared state value.
- Disabled must have `cursor: not-allowed` and `pointerEvents: none`.
- Never change `border-radius: 50%` or the `10×10px` inner dot size.

### Checkboxes
- Outer hit area is `24×24px`; inner rectangle is `20×20px` with `border-radius: 4px`.
- **Default enabled** → `#595959` border, no fill.
- **Selected enabled** → `#0074b3` fill, white checkmark.
- **Indeterminate enabled** → `#0074b3` border, white dash — no fill.
- **Disabled** → replace blue with `#9acbe2` (primaryDisabled); replace dark border with `#d3d3d3` (neutral200).
- Label gap is always `8px`. Label always uses `body1` from tokens — never a custom size.
- Disabled must have `cursor: not-allowed` and `pointerEvents: none`.
- Never change the `4px` border-radius on the inner rectangle.

### Logo
- Default: always use `Full Lockup / Default Colors` on white or light backgrounds.
- On dark backgrounds: use `Full Lockup / White` or `O / White`.
- Never recolor, stretch, rotate, or apply drop shadows to the logo.
- Never use `Name Only` as the primary logo — only when the `O` icon is already present nearby.
- The `®` mark is part of the asset — never add or remove it separately.
- Minimum size: `O` mark never below 40px; Full Lockup never below 160px wide.

---

## 5. COMPONENT CHECKLIST

Before shipping any component:

- [ ] All colors imported from `tokens.js` — no hardcoded hex
- [ ] Roboto loaded with `fontVariationSettings: "'wdth' 100"` on all text
- [ ] Correct font weight used (300 / 400 / 500 / 700 only)
- [ ] Spacing from token scale only
- [ ] Disabled state: dashed border + `colors.disabled` + `colors.disabledBg`
- [ ] Error state: `#af1c05` consistently across border, label, cursor, icon, assistive text
- [ ] Focus state: `#0074b3` consistently
- [ ] Icons are exactly the right size for the component context
- [ ] Border radius matches intent (2px buttons · 4px inputs · 8px alerts · 24px cards)
- [ ] Button text is uppercase + weight 500 + lineHeight 14px

---

## 6. FILE REFERENCE

| Page | Node ID | Contents |
|---|---|---|
| Cover | `1967-32212` | Brand, logo, gradient |
| Logo Variations | `1945-31824` | All 9 logo variants |
| Text Styles | `1957-33053` | Full typography scale |
| Color | `10587-36` | Full color palette |
| TextField Component | `9959-2482` | Form input, all 7 states |
| Button Component | `10597-24046` | All 6 types × 3 sizes × 6 states |
| Alerts | `10595-22301` | All 5 alert states |
| Checkbox | `452-48` | 3 states × enabled/disabled |
| Radio Button | — | 2 states × enabled/disabled |
| Button Group | — | selected/unselected × left/middle/right positions |
| Status Message | — | Loading, Warning, Error, Done |
| Tooltip | — | 4 positions, hover + click, optional bullets |

---

## 7. PROJECT FILE STRUCTURE

```
src/
├── tokens.js                 ← import colors, typography, spacing, radius
├── design-rules.md           ← this file
└── components/
    ├── Logo.jsx
    ├── Button.jsx
    ├── TextField.jsx
    └── Alert.jsx
```
