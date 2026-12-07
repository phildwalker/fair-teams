// ─────────────────────────────────────────────
// Archwire — Checkbox Component
// Figma node: 452-48
//
// PROPS
//   state      "Default" | "Selected" | "Indeterminate"
//   disabled   boolean (default false)
//   label      string (optional)
//   onChange   function (optional)
//
// STRUCTURE
//   • Outer hit area:     24×24px
//   • Inner rectangle:   20×20px, border-radius 4px
//   • Checkmark / dash:  inline SVG, white stroke
//   • Label gap:         8px, Body 1 (16px Regular Roboto)
//
// STATES
//   Default       enabled  → border #595959, no fill
//   Default       disabled → border #d3d3d3, no fill
//   Selected      enabled  → fill #0074b3, white checkmark
//   Selected      disabled → fill #9acbe2, white checkmark
//   Indeterminate enabled  → border #0074b3, white dash
//   Indeterminate disabled → border #9acbe2, white dash
//
// RULES
//   • Never change border-radius from 4px
//   • Disabled must have cursor:not-allowed + pointerEvents:none
//   • Label always uses body1 from tokens — never custom font sizes
//   • Gap between box and label is always 8px
// ─────────────────────────────────────────────

import { colors, typography, fontVariation } from '../tokens';

// ── Visual config per state × disabled ───────
const getVisual = (state, disabled) => {
  if (state === 'Selected') {
    return {
      bg:          disabled ? colors.primaryDisabled : colors.primaryMain,
      border:      'none',
      iconColor:   '#ffffff',
    };
  }
  if (state === 'Indeterminate') {
    return {
      bg:          'transparent',
      border:      `2px solid ${disabled ? colors.primaryDisabled : colors.primaryMain}`,
      iconColor:   disabled ? colors.primaryDisabled : colors.primaryMain,
    };
  }
  // Default / Unselected
  return {
    bg:          'transparent',
    border:      `2px solid ${disabled ? colors.neutral200 : colors.neutral600}`,
    iconColor:   null,
  };
};

// ── Icons ─────────────────────────────────────
const CheckIcon = ({ color }) => (
  <svg width="12" height="10" viewBox="0 0 12 10" fill="none"
       xmlns="http://www.w3.org/2000/svg">
    <path d="M1 5L4.5 8.5L11 1.5"
          stroke={color} strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const DashIcon = ({ color }) => (
  <svg width="10" height="2" viewBox="0 0 10 2" fill="none"
       xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1H9"
          stroke={color} strokeWidth="2"
          strokeLinecap="round" />
  </svg>
);

// ── Component ─────────────────────────────────
export default function Checkbox({
  state    = 'Default',
  disabled = false,
  label,
  onChange,
  style    = {},
}) {
  const visual = getVisual(state, disabled);

  const handleClick = () => {
    if (!disabled && onChange) onChange();
  };

  return (
    <div
      onClick={handleClick}
      style={{
        display:     'inline-flex',
        alignItems:  'center',
        gap:          8,
        cursor:       disabled ? 'not-allowed' : 'pointer',
        pointerEvents: disabled ? 'none' : 'auto',
        userSelect:  'none',
        ...style,
      }}
    >
      {/* ── 24×24 outer hit area ── */}
      <div style={{
        width:          24,
        height:         24,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        flexShrink:     0,
      }}>
        {/* ── 20×20 inner rectangle ── */}
        <div style={{
          width:          20,
          height:         20,
          borderRadius:   4,
          background:     visual.bg,
          border:         visual.border,
          boxSizing:      'border-box',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
        }}>
          {state === 'Selected' && (
            <CheckIcon color={visual.iconColor} />
          )}
          {state === 'Indeterminate' && (
            <DashIcon color={visual.iconColor} />
          )}
        </div>
      </div>

      {/* ── Optional label ── */}
      {label && (
        <span style={{
          ...typography.body1,
          ...fontVariation,
          color: disabled ? colors.disabled : colors.textPrimary,
        }}>
          {label}
        </span>
      )}
    </div>
  );
}

// ── Examples ──────────────────────────────────
// <Checkbox state="Default" />
// <Checkbox state="Selected" />
// <Checkbox state="Indeterminate" />
//
// <Checkbox state="Default"       disabled />
// <Checkbox state="Selected"      disabled />
// <Checkbox state="Indeterminate" disabled />
//
// <Checkbox state="Default"  label="I agree to the terms" onChange={handleChange} />
// <Checkbox state="Selected" label="Send me updates"      onChange={handleChange} />
// <Checkbox state="Default"  label="Disabled option"      disabled />
