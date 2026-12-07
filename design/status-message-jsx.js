// ─────────────────────────────────────────────
// Archwire — StatusMessage Component
//
// PROPS
//   state    "Loading" | "Warning" | "Error" | "Done"
//   label    string — the message copy
//
// STRUCTURE
//   • Outer icon container: 24×24px
//   • Inner SVG form:       20×20px
//   • Icon ↔ label gap:     8px
//   • Label:                body1 (16px Regular), #242424
//
// STATES
//   Loading  → animated arc spinner, #03dac5 (secondary300)
//   Warning  → filled triangle + !, #ffc107 (warningMain)
//   Error    → circle outline + !, #af1c05 (errorMain)
//   Done     → filled circle + ✓,  #1e7155 (successDark)
//
// RULES
//   • Spinner must animate — never show it as a static icon
//   • Label copy is always required
//   • Never swap icon colors between states
//   • Icon container is always 24×24px; inner SVG always 20×20px
//   • Label always uses body1 — never custom font sizes
// ─────────────────────────────────────────────

import { colors, typography, fontVariation } from '../tokens';

// ── Spinner keyframes (injected once) ─────────
const SPINNER_STYLE = `
  @keyframes archwire-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  .archwire-spinner {
    animation: archwire-spin 0.9s linear infinite;
    transform-origin: center;
  }
`;

let styleInjected = false;
const injectSpinnerStyle = () => {
  if (styleInjected || typeof document === 'undefined') return;
  const tag = document.createElement('style');
  tag.textContent = SPINNER_STYLE;
  document.head.appendChild(tag);
  styleInjected = true;
};

// ── Icons (20×20 SVG inner forms) ────────────
const SpinnerIcon = () => {
  injectSpinnerStyle();
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none"
         xmlns="http://www.w3.org/2000/svg"
         className="archwire-spinner">
      <circle
        cx="10" cy="10" r="8"
        stroke="#03dac5"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="34 16"
      />
    </svg>
  );
};

const WarningIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none"
       xmlns="http://www.w3.org/2000/svg">
    {/* Filled triangle */}
    <path d="M9.134 2.5a1 1 0 0 1 1.732 0l7.794 13.5A1 1 0 0 1 17.794 17.5H2.206a1 1 0 0 1-.866-1.5L9.134 2.5Z"
          fill={colors.warningMain} />
    {/* Exclamation stem */}
    <rect x="9.25" y="7.5" width="1.5" height="5" rx="0.75" fill="white" />
    {/* Exclamation dot */}
    <circle cx="10" cy="14.25" r="0.85" fill="white" />
  </svg>
);

const ErrorIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none"
       xmlns="http://www.w3.org/2000/svg">
    {/* Circle outline */}
    <circle cx="10" cy="10" r="8.5" stroke={colors.errorMain} strokeWidth="2" />
    {/* Exclamation stem */}
    <rect x="9.25" y="5.5" width="1.5" height="6" rx="0.75" fill={colors.errorMain} />
    {/* Exclamation dot */}
    <circle cx="10" cy="13.75" r="0.85" fill={colors.errorMain} />
  </svg>
);

const DoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none"
       xmlns="http://www.w3.org/2000/svg">
    {/* Filled circle */}
    <circle cx="10" cy="10" r="10" fill={colors.successDark} />
    {/* Checkmark */}
    <path d="M5.5 10.5L8.5 13.5L14.5 7"
          stroke="white" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ── Icon map ──────────────────────────────────
const ICONS = {
  Loading:  <SpinnerIcon />,
  Warning:  <WarningIcon />,
  Error:    <ErrorIcon />,
  Done:     <DoneIcon />,
};

// ── Component ─────────────────────────────────
export default function StatusMessage({
  state = 'Loading',
  label = '',
  style = {},
}) {
  const icon = ICONS[state] ?? ICONS.Loading;

  return (
    <div style={{
      display:    'inline-flex',
      alignItems: 'center',
      gap:         8,
      ...style,
    }}>
      {/* ── 24×24 icon container ── */}
      <div style={{
        width:          24,
        height:         24,
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        flexShrink:     0,
      }}>
        {icon}
      </div>

      {/* ── Label ── */}
      <span style={{
        ...typography.body1,
        ...fontVariation,
        color: colors.textPrimary,
      }}>
        {label}
      </span>
    </div>
  );
}

// ── Examples ──────────────────────────────────
// <StatusMessage state="Loading"  label="Loading Message" />
// <StatusMessage state="Warning"  label="Warning Message" />
// <StatusMessage state="Error"    label="Error Message"   />
// <StatusMessage state="Done"     label="Done Message"    />
//
// With custom copy:
// <StatusMessage state="Loading"  label="Saving your changes..." />
// <StatusMessage state="Error"    label="Failed to save. Please try again." />
// <StatusMessage state="Done"     label="Payment submitted successfully." />
// <StatusMessage state="Warning"  label="Your session will expire in 5 minutes." />
