// ─────────────────────────────────────────────
// Archwire — Alert / Callout / Inline Notification
// Figma node: 10595-22301
//
// PROPS
//   state              "Error" | "Warning" | "Info" | "Success" | "Tip"
//   title              string (required)
//   explainerText      string (optional)
//   primaryButtonLabel string (optional)
//   onPrimaryClick     function (optional)
//   onDismiss          function (optional)
//
// RULES
//   • Title is always required
//   • Left accent border is required — never remove it
//   • Buttons always use Primary-Main blue (#0074b3) regardless of state
//   • Minimum width: 400px
//   • One action max — primary + dismiss only, never two primaries
//   • Error icons are filled/solid; Warning icons are outlined
//   • Asset URLs expire after 7 days — host on your own CDN for production
// ─────────────────────────────────────────────

import { colors, typography, fontVariation } from '../tokens';

// ── Icon assets (Figma CDN) ───────────────────
const ICONS = {
  Error:   'https://www.figma.com/api/mcp/asset/50403f2f-4ccf-4695-a751-db10389b133d',
  Warning: 'https://www.figma.com/api/mcp/asset/c8b1013b-2f19-4c32-abc1-fbf813d7cf5b',
  Info:    'https://www.figma.com/api/mcp/asset/dc646c0f-e567-4b4a-95e0-39136aadb8c3',
  Success: 'https://www.figma.com/api/mcp/asset/823d5697-a924-4c95-a152-ed7fcc9e19ac',
  Tip:     'https://www.figma.com/api/mcp/asset/a5133783-c042-420a-a7a3-26c57810a538',
};

// ── Accent color per state ────────────────────
const ACCENT = {
  Error:   colors.errorMain,    // #af1c05
  Warning: colors.warningMain,  // #ffc107
  Info:    colors.primaryMain,  // #0074b3
  Success: colors.successMain,  // #59d382
  Tip:     colors.tertiary400,  // #b65baf
};

export default function Alert({
  state              = 'Error',
  title              = 'Title of Callout',
  explainerText,
  primaryButtonLabel,
  onPrimaryClick,
  onDismiss,
  style              = {},
}) {
  const accent = ACCENT[state] ?? ACCENT.Error;
  const icon   = ICONS[state]  ?? ICONS.Error;
  const hasActions = primaryButtonLabel || onDismiss;

  return (
    <div style={{
      display:       'flex',
      gap:           16,
      alignItems:    'flex-start',
      justifyContent:'flex-end',
      minWidth:       400,
      width:          662,
      padding:       '16px 16px 16px 32px',
      borderRadius:   8,
      background:     colors.surfacePage,
      border:        `2px solid ${accent}`,
      borderLeft:    `16px solid ${accent}`,
      boxSizing:     'border-box',
      ...style,
    }}>

      {/* ── Alert body ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>

        {/* Icon + Title row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, overflow: 'hidden' }}>
          <img src={icon} alt={state} width={24} height={24} style={{ flexShrink: 0 }} />
          <p style={{
            ...typography.h5,
            ...fontVariation,
            color:        colors.textPrimary,
            margin:       0,
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}>
            {title}
          </p>
        </div>

        {/* Explainer text — indented 40px to align under title (not icon) */}
        {explainerText && (
          <div style={{ paddingLeft: 40 }}>
            <p style={{
              ...typography.body2,
              ...fontVariation,
              color:  colors.textPrimary,
              margin: 0,
            }}>
              {explainerText}
            </p>
          </div>
        )}
      </div>

      {/* ── Action buttons ── */}
      {hasActions && (
        <div style={{
          display:       'flex',
          flexDirection: 'column',
          alignItems:    'flex-end',
          gap:            4,
          flexShrink:     0,
        }}>
          {primaryButtonLabel && (
            <button onClick={onPrimaryClick} style={{
              ...typography.btnSm,
              ...fontVariation,
              color:        colors.primaryMain,
              background:   'transparent',
              border:       `1px solid ${colors.primaryMain}`,
              borderRadius:  2,
              padding:      '8px 16px',
              cursor:       'pointer',
            }}>
              {primaryButtonLabel.toUpperCase()}
            </button>
          )}
          {onDismiss && (
            <button onClick={onDismiss} style={{
              ...typography.btnSm,
              ...fontVariation,
              color:       colors.primaryMain,
              background:  'transparent',
              border:      'none',
              padding:     '8px 16px',
              cursor:      'pointer',
            }}>
              DISMISS
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Examples ──────────────────────────────────
// <Alert state="Error"   title="Payment failed"
//        explainerText="Your card was declined." onDismiss={fn} />
//
// <Alert state="Warning" title="Session expiring"
//        primaryButtonLabel="Renew" onPrimaryClick={fn} onDismiss={fn} />
//
// <Alert state="Info"    title="New feature available"
//        explainerText="Check out what's new in this release." />
//
// <Alert state="Success" title="Profile saved" />
//
// <Alert state="Tip"     title="Pro tip"
//        explainerText="Shift+Click to bulk-select records." />
