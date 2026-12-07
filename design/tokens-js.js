// ─────────────────────────────────────────────
// Archwire — OrthoFi Design System Tokens
// Single source of truth. Import into all components.
// Figma file: JxNc2JEKz5fWfhz5km3tNw
// ─────────────────────────────────────────────

// ── COLORS ───────────────────────────────────
export const colors = {
  // Primary (Blue)
  primary900:         '#071c43',
  primary800:         '#182857',
  primary700:         '#1e3a6d',
  primaryDark:        '#205892',   // 600 — headers, elevated surfaces
  primaryMain:        '#0074b3',   // 500 — CTAs, links, focus rings
  primary400:         '#1694ce',
  primaryLight:       '#89c5e9',   // 300
  primary200:         '#e5f1f8',
  primary100:         '#e5f1f8',
  primary050:         '#f2f8fb',
  primaryDisabled:    '#9acbe2',

  // Secondary (Teal)
  secondaryDark:      '#005457',
  secondary800:       '#017374',
  secondary600:       '#019592',
  secondaryMain:      '#01a299',
  secondary300:       '#03dac5',
  secondaryLight:     '#70efde',
  secondary100:       '#c8fff4',
  secondary050:       '#e3fff9',

  // Tertiary (Purple)
  tertiary900:        '#561451',
  tertiary800:        '#6a1d64',
  tertiaryDark:       '#7e2678',
  tertiary600:        '#922e8b',
  tertiaryMain:       '#a8339f',
  tertiary400:        '#b65baf',
  tertiaryLight:      '#c67fc1',
  tertiary200:        '#d6a3d2',
  tertiary100:        '#fcd9f9',
  tertiary050:        '#fae9f9',

  // Neutral (Grey)
  neutral900:         '#242424',
  neutral700:         '#454343',
  neutral600:         '#595959',   // borders, secondary text
  neutral500:         '#797979',   // caption, placeholder
  neutral400:         '#848484',
  neutral300:         '#a3a3a3',
  neutral200:         '#d3d3d3',
  neutral100:         '#e7e7e7',
  neutralLight:       '#f3f3f3',   // input / surface background

  // Semantic — Error
  errorDark:          '#881200',
  errorMain:          '#af1c05',
  errorLight:         '#ffe3de',

  // Semantic — Warning
  warningDark:        '#e5a601',
  warningMain:        '#ffc107',
  warningLight:       '#fff3d3',

  // Semantic — Success
  successDark:        '#1e7155',
  successMain:        '#59d382',
  successLight:       '#cdf7d7',

  // Surface & Background
  surfacePage:        '#ffffff',
  surfaceDefault:     '#f3f3f3',

  // Text
  textPrimary:        '#242424',
  textSecondary:      '#595959',
  textCaption:        '#797979',
  textOnPrimary:      '#ffffff',   // text on filled/dark backgrounds

  // Interactive States
  primaryHover:       '#205892',
  primaryPressed:     '#1e3a6d',
  primaryFocused:     '#1694ce',
  disabled:           'rgba(29, 27, 32, 0.40)',
  disabledBg:         'rgba(29, 27, 32, 0.04)',
  selected:           'rgba(231, 231, 231, 0.60)',
};

// ── TYPOGRAPHY ────────────────────────────────
// Always pair with fontVariation below.
export const typography = {
  h1:       { fontFamily: "'Roboto', sans-serif", fontWeight: 300, fontSize: 32, lineHeight: 1 },
  h2:       { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 24, lineHeight: 1 },
  h3:       { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 20, lineHeight: 1 },
  h4:       { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 18, lineHeight: 1 },
  h5:       { fontFamily: "'Roboto', sans-serif", fontWeight: 700, fontSize: 16, lineHeight: 1 },
  h6:       { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 16, lineHeight: 1 },
  subtitle1:{ fontFamily: "'Roboto', sans-serif", fontWeight: 400, fontSize: 20, lineHeight: 1, textTransform: 'uppercase' },
  subtitle2:{ fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 20, lineHeight: 1, textTransform: 'uppercase' },
  body1:    { fontFamily: "'Roboto', sans-serif", fontWeight: 400, fontSize: 16, lineHeight: 1 },
  body2:    { fontFamily: "'Roboto', sans-serif", fontWeight: 400, fontSize: 14, lineHeight: 1 },
  btnLg:    { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 16, lineHeight: '14px', textTransform: 'uppercase' },
  btnMd:    { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 14, lineHeight: '14px', textTransform: 'uppercase' },
  btnSm:    { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 12, lineHeight: '14px', textTransform: 'uppercase' },
  link:     { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 16, lineHeight: 1, color: '#0074b3', textDecoration: 'underline' },
  caption:  { fontFamily: "'Roboto', sans-serif", fontWeight: 400, fontSize: 12, lineHeight: 1 },
  overline: { fontFamily: "'Roboto', sans-serif", fontWeight: 500, fontSize: 10, lineHeight: '16px', letterSpacing: '1.5px', textTransform: 'uppercase' },
};

// Required on every Roboto text node (variable font).
export const fontVariation = { fontVariationSettings: "'wdth' 100" };

// ── SPACING ───────────────────────────────────
// Base unit: 8px. Use these values only — no arbitrary numbers.
export const spacing = {
  xs:   4,   // micro gaps, icon insets
  sm:   8,   // tight gaps
  md:   16,  // standard padding, assistive text
  lg:   24,  // card border radius, section gaps
  xl:   40,  // between form sections
  xxl:  48,  // page padding, large layout gaps
  xxxl: 92,  // type specimen gaps
};

// ── BORDER RADIUS ─────────────────────────────
export const radius = {
  none:    0,
  input:   '4px 4px 0 0',  // text fields — top corners only
  button:  2,              // all button types
  card:    24,             // cards, panels, section headers
  alert:   8,              // alert / callout containers
};

// ── BRAND GRADIENT ────────────────────────────
// Use on hero/cover backgrounds only.
export const brandGradient =
  'linear-gradient(241.5deg, #014787 16.4%, rgba(1,75,142,0) 76.5%), ' +
  'linear-gradient(90deg, #002f6c 0%, #002f6c 100%)';
