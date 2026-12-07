// ─────────────────────────────────────────────
// Archwire — TextField Component
// Figma node: 9959-2482
//
// PROPS
//   label          string
//   value          string
//   onChange       function
//   state          "Resting" | "Focused" | "Activated" | "Error" |
//                  "Error Focused" | "Inactive" | "Inactive Filled"
//   fillColor      "Default" (#f3f3f3 bg) | "White" (#fff bg)
//   size           "Default" (56px) | "Small" (48px)
//   assistiveText  string (optional)
//   errorText      string (optional — shown instead of assistiveText on error)
//   characterCount number (optional)
//   maxLength      number (optional)
//   prefix         string (optional, e.g. "$")
//   suffix         string (optional, e.g. "USD")
//   leadingIcon    ReactNode (optional)
//   trailingIcon   ReactNode (optional)
//
// RULES
//   • Border is bottom-only (Material underline pattern)
//   • Border radius: 4px 4px 0 0 — top corners only, never bottom
//   • Inactive/disabled state uses DASHED border, never solid
//   • Floating label: 16px resting → 12px when activated/focused
//   • Label color always matches the state accent
//   • Cursor is 1px × 17px, color matches active accent
//   • Assistive text sits 4px below input at 12px Caption size
// ─────────────────────────────────────────────

import { colors, typography, fontVariation } from '../tokens';

// ── State → visual config ─────────────────────
const STATE_CONFIG = {
  Resting:        { borderColor: colors.neutral600,  borderStyle: 'solid',  labelSize: 16, labelColor: colors.neutral600,  inputColor: colors.textPrimary,  bg: null,            cursorColor: null },
  Focused:        { borderColor: colors.primaryMain,  borderStyle: 'solid',  labelSize: 12, labelColor: colors.primaryMain,  inputColor: colors.textPrimary,  bg: null,            cursorColor: colors.primaryMain },
  Activated:      { borderColor: colors.neutral600,  borderStyle: 'solid',  labelSize: 12, labelColor: colors.neutral500,  inputColor: colors.textPrimary,  bg: null,            cursorColor: null },
  Error:          { borderColor: colors.errorMain,   borderStyle: 'solid',  labelSize: 16, labelColor: colors.errorMain,   inputColor: colors.textPrimary,  bg: null,            cursorColor: null },
  'Error Focused':{ borderColor: colors.errorMain,   borderStyle: 'solid',  labelSize: 12, labelColor: colors.errorMain,   inputColor: colors.textPrimary,  bg: null,            cursorColor: colors.errorMain },
  Inactive:       { borderColor: colors.disabled,    borderStyle: 'dashed', labelSize: 16, labelColor: colors.disabled,    inputColor: colors.disabled,     bg: colors.disabledBg, cursorColor: null },
  'Inactive Filled':{ borderColor: colors.disabled,  borderStyle: 'dashed', labelSize: 12, labelColor: colors.disabled,    inputColor: colors.disabled,     bg: colors.disabledBg, cursorColor: null },
};

const isFloating   = s => ['Focused', 'Activated', 'Error Focused', 'Inactive Filled'].includes(s);
const isInactive   = s => ['Inactive', 'Inactive Filled'].includes(s);
const isError      = s => ['Error', 'Error Focused'].includes(s);
const showCursor   = s => ['Focused', 'Error Focused'].includes(s);

export default function TextField({
  label          = 'Label',
  value          = '',
  onChange,
  state          = 'Resting',
  fillColor      = 'Default',
  size           = 'Default',
  assistiveText,
  errorText,
  characterCount,
  maxLength,
  prefix,
  suffix,
  leadingIcon,
  trailingIcon,
  style          = {},
}) {
  const cfg    = STATE_CONFIG[state] ?? STATE_CONFIG.Resting;
  const height = size === 'Small' ? 48 : 56;
  const bg     = cfg.bg ?? (fillColor === 'White' ? colors.surfacePage : colors.neutralLight);
  const floats = isFloating(state);
  const inactive = isInactive(state);
  const error    = isError(state);

  // Assistive text below input
  const helperText = error ? errorText : assistiveText;
  const helperColor = error
    ? colors.errorMain
    : state === 'Focused'
      ? colors.primaryMain
      : colors.neutral500;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', ...style }}>

      {/* ── Input container ── */}
      <div style={{
        position:     'relative',
        display:      'flex',
        alignItems:   'center',
        gap:           12,
        height,
        padding:      '16px 12px',
        background:    bg,
        borderRadius: '4px 4px 0 0',
        borderBottom: `1px ${cfg.borderStyle} ${cfg.borderColor}`,
        boxSizing:    'border-box',
        opacity:       inactive ? 0.7 : 1,
      }}>

        {/* Leading icon */}
        {leadingIcon && (
          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0,
                         color: inactive ? colors.disabled : colors.neutral600 }}>
            {leadingIcon}
          </span>
        )}

        {/* Label + input area */}
        <div style={{ flex: 1, position: 'relative', display: 'flex',
                      flexDirection: 'column', justifyContent: 'center' }}>

          {/* Floating / resting label */}
          <span style={{
            ...fontVariation,
            fontFamily:  "'Roboto', sans-serif",
            fontWeight:  400,
            fontSize:    floats ? 12 : cfg.labelSize,
            lineHeight:  1,
            color:       cfg.labelColor,
            position:    floats ? 'absolute' : 'relative',
            top:         floats ? 0 : undefined,
            transition:  'font-size 0.15s, top 0.15s, color 0.15s',
            pointerEvents: 'none',
            whiteSpace:  'nowrap',
            overflow:    'hidden',
            textOverflow:'ellipsis',
          }}>
            {label}
          </span>

          {/* Value row — prefix + text + cursor */}
          {floats && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
              {prefix && (
                <span style={{ ...typography.body1, ...fontVariation,
                               color: colors.textCaption, flexShrink: 0 }}>
                  {prefix}
                </span>
              )}
              <span style={{ ...typography.body1, ...fontVariation,
                             color: cfg.inputColor, flex: 1,
                             overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {value}
              </span>
              {showCursor(state) && (
                <span style={{ display: 'inline-block', width: 1, height: 17,
                               background: cfg.cursorColor, flexShrink: 0 }} />
              )}
              {suffix && (
                <span style={{ ...typography.body1, ...fontVariation,
                               color: colors.textCaption, flexShrink: 0 }}>
                  {suffix}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Trailing icon */}
        {trailingIcon && (
          <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0,
                         color: error ? colors.errorMain : inactive ? colors.disabled : colors.neutral600 }}>
            {trailingIcon}
          </span>
        )}
      </div>

      {/* ── Assistive text row ── */}
      {(helperText || characterCount !== undefined) && (
        <div style={{ display: 'flex', justifyContent: 'space-between',
                      padding: '0 16px', gap: 16 }}>
          {helperText && (
            <span style={{ ...typography.caption, ...fontVariation, color: helperColor }}>
              {helperText}
            </span>
          )}
          {characterCount !== undefined && maxLength !== undefined && (
            <span style={{ ...typography.caption, ...fontVariation,
                           color: colors.neutral500, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
              {characterCount}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ── Examples ──────────────────────────────────
// <TextField label="Email" state="Resting" />
// <TextField label="Email" value="user@example.com" state="Activated" />
// <TextField label="Email" value="user@" state="Error"
//            errorText="Please enter a valid email address." />
// <TextField label="Amount" prefix="$" suffix="USD"
//            value="100" state="Focused" />
// <TextField label="Notes" state="Inactive" />
// <TextField label="Email" fillColor="White" state="Resting" />
// <TextField label="Bio" state="Focused" size="Small"
//            assistiveText="Max 160 characters"
//            characterCount={42} maxLength={160} />
