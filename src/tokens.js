// Archwire design tokens for Fair Teams (SPEC.md Section 10.1).
// Components read colors, spacing, radius and typography from here only.
// src/styles.css declares matching CSS custom properties; tests/tokens.test.js
// checks the two stay in sync.

export const colors = {
  primaryMain: '#0074b3',
  primaryDark: '#205892',
  primary800: '#182857',
  primaryDisabled: '#9acbe2',
  secondaryMain: '#01a299',
  secondary300: '#03dac5',
  tertiaryMain: '#a8339f',
  errorMain: '#af1c05',
  warningMain: '#ffc107',
  successMain: '#59d382',
  successDark: '#1e7155',
  bgPage: '#ffffff',
  bgSurface: '#f3f3f3',
  textPrimary: '#242424',
  textOnPrimary: '#ffffff',
  neutral200: '#d3d3d3',
  neutral300: '#a3a3a3',
  neutral500: '#797979',
  neutral600: '#595959', // not in design-rules.md: named for the radio/checkbox unselected border
  disabled: '#a3a3a3', // not in design-rules.md
  disabledBg: '#f3f3f3', // not in design-rules.md
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40, xxl: 48, xxxl: 92 };

export const radius = {
  button: '2px',
  input: '4px 4px 0 0',
  alert: '8px',
  card: '24px',
  tooltip: '4px',
  groupLeft: '4px 0 0 4px',
  groupMiddle: '0',
  groupRight: '0 4px 4px 0',
};

// Sizes for h4, h5, h6, subtitle, caption, overline are Material defaults, not in design-rules.md
export const typography = {
  fontFamily: "'Roboto Variable', Roboto, system-ui, sans-serif",
  fontVariationSettings: "'wdth' 100",
  h4: { fontSize: 34, fontWeight: 400, lineHeight: '42px' }, // not in design-rules.md
  h5: { fontSize: 24, fontWeight: 400, lineHeight: '32px' }, // not in design-rules.md
  h6: { fontSize: 20, fontWeight: 500, lineHeight: '32px', letterSpacing: '0.15px' }, // not in design-rules.md
  subtitle1: { fontSize: 16, fontWeight: 500, lineHeight: '24px', letterSpacing: '0.15px', textTransform: 'uppercase' }, // not in design-rules.md
  subtitle2: { fontSize: 14, fontWeight: 500, lineHeight: '22px', letterSpacing: '0.1px', textTransform: 'uppercase' }, // not in design-rules.md
  body1: { fontSize: 16, fontWeight: 400, lineHeight: '24px' },
  body2: { fontSize: 14, fontWeight: 400, lineHeight: '20px' },
  button: { fontSize: 14, fontWeight: 500, lineHeight: '14px', letterSpacing: '1.25px', textTransform: 'uppercase' }, // letterSpacing not in design-rules.md
  caption: { fontSize: 12, fontWeight: 400, lineHeight: '16px', letterSpacing: '0.4px' }, // not in design-rules.md
  overline: { fontSize: 12, fontWeight: 400, lineHeight: '16px', letterSpacing: '1.5px', textTransform: 'uppercase' }, // size not in design-rules.md
};

// Button heights are not in design-rules.md.
export const buttonHeights = { small: 30, medium: 36, large: 42 }; // not in design-rules.md

// Team accents, cycled. Never the only identifier: each card also says "Team N".
export const teamAccents = [
  colors.primaryMain,
  colors.secondaryMain,
  colors.tertiaryMain,
  colors.primaryDark,
  colors.successDark,
  colors.neutral500,
];
