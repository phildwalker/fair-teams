import { useLayoutEffect, useRef, useState } from 'react';
import { colors } from '../tokens.js';
import StatusMessage from './StatusMessage.jsx';

// Archwire Alert. States: error (solid icon), warning (outlined icon), info, success.
// Title required; optional explainer (children) and one action.
// The Alert never renders narrower than 400px: when its container is narrower,
// the same content renders as a StatusMessage instead (SPEC 10.4.1).

const MIN_WIDTH = 400;

const ErrorSolid = () => (
  <svg className="alert__icon" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill={colors.errorMain} />
    <rect x="10.9" y="6" width="2.2" height="8" rx="1.1" fill={colors.textOnPrimary} />
    <circle cx="12" cy="17.2" r="1.3" fill={colors.textOnPrimary} />
  </svg>
);
const WarningOutline = () => (
  <svg className="alert__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2.8 22 20.5H2L12 2.8Z" stroke={colors.textPrimary} strokeWidth="2" strokeLinejoin="round" />
    <rect x="11" y="9" width="2" height="6" rx="1" fill={colors.textPrimary} />
    <circle cx="12" cy="17.6" r="1.1" fill={colors.textPrimary} />
  </svg>
);
const InfoIcon = () => (
  <svg className="alert__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke={colors.primaryMain} strokeWidth="2" />
    <rect x="11" y="10" width="2" height="7" rx="1" fill={colors.primaryMain} />
    <circle cx="12" cy="7" r="1.2" fill={colors.primaryMain} />
  </svg>
);
const SuccessIcon = () => (
  <svg className="alert__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" stroke={colors.successDark} strokeWidth="2" />
    <path d="M7 12.5l3.2 3.2L17 9" stroke={colors.successDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICONS = { error: ErrorSolid, warning: WarningOutline, info: InfoIcon, success: SuccessIcon };
const FALLBACK_STATE = { error: 'error', warning: 'warning', info: 'info', success: 'done' };
const PREFIX = { error: 'Error: ', warning: 'Warning: ', info: '', success: '' };

function useContainerWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

export default function Alert({ state = 'info', title, children, action, live = false }) {
  const [ref, width] = useContainerWidth();
  const Icon = ICONS[state] ?? InfoIcon;
  const role = live ? (state === 'error' ? 'alert' : 'status') : undefined;
  const wide = width !== null && width >= MIN_WIDTH;

  return (
    <div ref={ref} className="alert-wrap">
      {wide ? (
        <div className={`alert alert--${state}`} role={role}>
          <div className="alert__body">
            <div className="alert__head">
              <Icon />
              <p className="alert__title">
                {PREFIX[state] && <span className="visually-hidden">{PREFIX[state]}</span>}
                {title}
              </p>
            </div>
            {children && <div className="alert__text">{children}</div>}
          </div>
          {action && <div className="alert__actions">{action}</div>}
        </div>
      ) : (
        <StatusMessage state={FALLBACK_STATE[state]} label={title} caption={children} action={action} live={live} />
      )}
    </div>
  );
}
