// ─────────────────────────────────────────────
// Archwire — Button Component
// Figma node: 10597-24046
//
// PROPS
//   type      "Primary (Contained)" | "Linear" | "Text" |
//             "Destructive" | "Destructive (Linear)" | "Destructive (Text)"
//   size      "Small" | "Default" | "Large"
//   state     "Default" | "Hover" | "Pressed" | "Focus" | "Disabled"
//   label     string
//   leftIcon  ReactNode (optional)
//   rightIcon ReactNode (optional)
//   onClick   function
//
// RULES
//   • One Primary (Contained) button per page max
//   • Border radius is always 2px — no exceptions
//   • Label is always UPPERCASE Roboto Medium, lineHeight 14px
//   • Destructive = irreversible actions only (delete, remove, cancel payment)
//   • Small size = table/data grid cells only
//   • Disabled must have cursor:not-allowed + pointerEvents:none
// ─────────────────────────────────────────────

import { colors, fontVariation } from '../tokens';

// ── Size specs ────────────────────────────────
const SIZE = {
  Small:   { height: 30, px: 8,  py: 12, fontSize: 12, iconSize: 18, innerGap: 2 },
  Default: { height: 38, px: 12, py: 12, fontSize: 14, iconSize: 20, innerGap: 4 },
  Large:   { height: 46, px: 16, py: 12, fontSize: 16, iconSize: 24, innerGap: 4 },
};

// ── Visual styles per type × state ───────────
const STYLES = {
  'Primary (Contained)': {
    Default:  { bg: colors.primaryMain,     color: colors.textOnPrimary, border: 'none' },
    Hover:    { bg: colors.primaryHover,    color: colors.textOnPrimary, border: 'none' },
    Pressed:  { bg: colors.primaryPressed,  color: colors.textOnPrimary, border: 'none' },
    Focus:    { bg: colors.primaryFocused,  color: colors.textOnPrimary, border: 'none' },
    Disabled: { bg: colors.primaryDisabled, color: colors.textOnPrimary, border: 'none' },
  },
  'Linear': {
    Default:  { bg: 'transparent', color: colors.primaryMain,    border: `1px solid ${colors.primaryMain}` },
    Hover:    { bg: 'transparent', color: colors.primaryHover,   border: `1px solid ${colors.primaryHover}` },
    Pressed:  { bg: 'transparent', color: colors.primaryPressed, border: `1px solid ${colors.primaryPressed}` },
    Focus:    { bg: 'transparent', color: colors.primaryFocused, border: `1px solid ${colors.primaryFocused}` },
    Disabled: { bg: 'transparent', color: colors.disabled,       border: `1px solid ${colors.disabled}` },
  },
  'Text': {
    Default:  { bg: 'transparent', color: colors.primaryMain,    border: 'none' },
    Hover:    { bg: 'transparent', color: colors.primaryHover,   border: 'none' },
    Pressed:  { bg: 'transparent', color: colors.primaryPressed, border: 'none' },
    Focus:    { bg: 'transparent', color: colors.primaryFocused, border: 'none' },
    Disabled: { bg: 'transparent', color: colors.disabled,       border: 'none' },
  },
  'Destructive': {
    Default:  { bg: colors.errorMain, color: colors.textOnPrimary, border: 'none' },
    Hover:    { bg: colors.errorDark, color: colors.textOnPrimary, border: 'none' },
    Pressed:  { bg: colors.errorDark, color: colors.textOnPrimary, border: 'none' },
    Focus:    { bg: colors.errorMain, color: colors.textOnPrimary, border: 'none' },
    Disabled: { bg: colors.disabledBg, color: colors.disabled,     border: 'none' },
  },
  'Destructive (Linear)': {
    Default:  { bg: 'transparent', color: colors.errorMain, border: `1px solid ${colors.errorMain}` },
    Hover:    { bg: 'transparent', color: colors.errorDark, border: `1px solid ${colors.errorDark}` },
    Pressed:  { bg: 'transparent', color: colors.errorDark, border: `1px solid ${colors.errorDark}` },
    Focus:    { bg: 'transparent', color: colors.errorMain, border: `1px solid ${colors.errorMain}` },
    Disabled: { bg: 'transparent', color: colors.disabled,  border: `1px solid ${colors.disabled}` },
  },
  'Destructive (Text)': {
    Default:  { bg: 'transparent', color: colors.errorMain, border: 'none' },
    Hover:    { bg: 'transparent', color: colors.errorDark, border: 'none' },
    Pressed:  { bg: 'transparent', color: colors.errorDark, border: 'none' },
    Focus:    { bg: 'transparent', color: colors.errorMain, border: 'none' },
    Disabled: { bg: 'transparent', color: colors.disabled,  border: 'none' },
  },
};

export default function Button({
  label     = 'Button',
  type      = 'Primary (Contained)',
  size      = 'Default',
  state     = 'Default',
  leftIcon,
  rightIcon,
  onClick,
  style     = {},
}) {
  const sz         = SIZE[size] ?? SIZE.Default;
  const typeStyles = STYLES[type] ?? STYLES['Primary (Contained)'];
  const visual     = typeStyles[state] ?? typeStyles.Default;
  const isDisabled = state === 'Disabled';

  return (
    <button
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      style={{
        display:        'inline-flex',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            sz.innerGap,
        height:         sz.height,
        padding:        `${sz.py}px ${sz.px}px`,
        borderRadius:   2,
        border:         visual.border,
        background:     visual.bg,
        cursor:         isDisabled ? 'not-allowed' : 'pointer',
        pointerEvents:  isDisabled ? 'none' : 'auto',
        outline:        'none',
        ...style,
      }}
    >
      {leftIcon && (
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0,
                       width: sz.iconSize, height: sz.iconSize }}>
          {leftIcon}
        </span>
      )}
      <span style={{
        fontFamily:  "'Roboto', sans-serif",
        fontWeight:  500,
        fontSize:    sz.fontSize,
        lineHeight:  '14px',
        textTransform: 'uppercase',
        color:       visual.color,
        whiteSpace:  'nowrap',
        padding:     `0 ${sz.innerGap / 2}px`,
        ...fontVariation,
      }}>
        {label}
      </span>
      {rightIcon && (
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0,
                       width: sz.iconSize, height: sz.iconSize }}>
          {rightIcon}
        </span>
      )}
    </button>
  );
}

// ── Examples ──────────────────────────────────
// <Button label="Save" />
// <Button label="Save" size="Large" />
// <Button label="Save" state="Disabled" />
// <Button label="Export" type="Linear" />
// <Button label="Learn More" type="Text" />
// <Button label="Delete Record" type="Destructive" />
// <Button label="Remove" type="Destructive (Linear)" size="Small" />
// <Button label="Cancel" type="Destructive (Text)" />
// <Button label="Add Item" leftIcon={<PlusIcon />} />
