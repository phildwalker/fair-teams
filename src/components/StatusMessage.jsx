import { colors } from '../tokens.js';

// Archwire StatusMessage. States: loading, warning, error, done, plus info
// (only used as the narrow-screen fallback for an info Alert, SPEC 10.4.1).
// The label is required. Errors use role="alert", everything else role="status".

const SpinnerIcon = () => (
  <svg className="sm__spinner" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="8" stroke={colors.secondary300} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="34 16" />
  </svg>
);

const WarningIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M9.134 2.5a1 1 0 0 1 1.732 0l7.794 13.5A1 1 0 0 1 17.794 17.5H2.206a1 1 0 0 1-.866-1.5L9.134 2.5Z"
      fill={colors.warningMain}
    />
    <rect x="9.25" y="7.5" width="1.5" height="5" rx="0.75" fill={colors.textPrimary} />
    <circle cx="10" cy="14.25" r="0.85" fill={colors.textPrimary} />
  </svg>
);

const ErrorIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="8.5" stroke={colors.errorMain} strokeWidth="2" />
    <rect x="9.25" y="5.5" width="1.5" height="6" rx="0.75" fill={colors.errorMain} />
    <circle cx="10" cy="13.75" r="0.85" fill={colors.errorMain} />
  </svg>
);

const DoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="10" fill={colors.successDark} />
    <path d="M5.5 10.5L8.5 13.5L14.5 7" stroke={colors.textOnPrimary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const InfoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="10" fill={colors.primaryMain} />
    <rect x="9.1" y="8.5" width="1.8" height="6.5" rx="0.9" fill={colors.textOnPrimary} />
    <circle cx="10" cy="5.75" r="1.1" fill={colors.textOnPrimary} />
  </svg>
);

const ICONS = { loading: SpinnerIcon, warning: WarningIcon, error: ErrorIcon, done: DoneIcon, info: InfoIcon };
const PREFIX = { loading: '', warning: 'Warning: ', error: 'Error: ', done: '', info: '' };

export default function StatusMessage({ state = 'done', label, caption, action, live = true, className = '' }) {
  const Icon = ICONS[state] ?? ICONS.done;
  const role = live ? (state === 'error' ? 'alert' : 'status') : undefined;
  return (
    <div className={`sm ${className}`.trim()} role={role}>
      <span className="sm__icon">
        <Icon />
      </span>
      <span className="sm__body">
        <span className="sm__label">
          {PREFIX[state] && <span className="visually-hidden">{PREFIX[state]}</span>}
          {label}
        </span>
        {caption && <span className="sm__caption">{caption}</span>}
        {action && <span className="sm__action">{action}</span>}
      </span>
    </div>
  );
}
