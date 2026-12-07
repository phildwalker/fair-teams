import { cloneElement, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

// Archwire Tooltip. primary800 background, white body2, padding 4px 12px,
// radius 4px, no arrow, max width 320px, optional bullets.
// Shows on hover and focus; tap toggles (mobile); outside tap and Escape dismiss.
// Preferred position with auto-flip, clamped inside the viewport.
// `children` must be a single focusable element (use InfoTip for an icon trigger).

const GAP = 6;
const PAD = 8;

function place(trigger, tip, preferred) {
  const t = trigger.getBoundingClientRect();
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const spots = {
    top: { top: t.top - h - GAP, left: t.left + t.width / 2 - w / 2 },
    bottom: { top: t.bottom + GAP, left: t.left + t.width / 2 - w / 2 },
    left: { top: t.top + t.height / 2 - h / 2, left: t.left - w - GAP },
    right: { top: t.top + t.height / 2 - h / 2, left: t.right + GAP },
  };
  const fits = (k) => {
    const s = spots[k];
    if (k === 'top') return s.top >= PAD;
    if (k === 'bottom') return s.top + h <= vh - PAD;
    if (k === 'left') return s.left >= PAD;
    return s.left + w <= vw - PAD;
  };
  const order = {
    top: ['top', 'bottom', 'right', 'left'],
    bottom: ['bottom', 'top', 'right', 'left'],
    left: ['left', 'right', 'top', 'bottom'],
    right: ['right', 'left', 'top', 'bottom'],
  }[preferred] ?? ['top', 'bottom', 'right', 'left'];
  const chosen = order.find(fits) ?? preferred;
  const s = spots[chosen];
  return {
    top: Math.min(Math.max(PAD, s.top), Math.max(PAD, vh - h - PAD)),
    left: Math.min(Math.max(PAD, s.left), Math.max(PAD, vw - w - PAD)),
  };
}

export default function Tooltip({ content, bullets, position = 'top', children }) {
  const id = useId();
  const wrapRef = useRef(null);
  const tipRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);

  const show = useCallback(() => setOpen(true), []);
  const hide = useCallback(() => {
    setOpen(false);
    setPos(null);
  }, []);

  useLayoutEffect(() => {
    if (open && wrapRef.current && tipRef.current) {
      const trigger = wrapRef.current.firstElementChild ?? wrapRef.current;
      setPos(place(trigger, tipRef.current, position));
    }
  }, [open, position, content]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) hide();
    };
    const key = (e) => {
      if (e.key === 'Escape') hide();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [open, hide]);

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        'aria-describedby': open ? id : undefined,
        onClick: (e) => {
          children.props.onClick?.(e);
          setOpen(true);
        },
      })
    : children;

  return (
    <span
      ref={wrapRef}
      className="tt-wrap"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {trigger}
      {open && (
        <span
          ref={tipRef}
          id={id}
          role="tooltip"
          className="tt"
          style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0, visibility: 'hidden' }}
        >
          {content}
          {bullets?.length > 0 && (
            <ul>
              {bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </span>
      )}
    </span>
  );
}

// A small focusable "i" icon trigger for a Tooltip.
export function InfoTip({ label, content, bullets, position }) {
  return (
    <Tooltip content={content} bullets={bullets} position={position}>
      <button type="button" className="tt__trigger" aria-label={label}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.5" />
          <rect x="9.2" y="8.5" width="1.6" height="5.5" rx="0.8" fill="currentColor" />
          <circle cx="10" cy="6" r="1" fill="currentColor" />
        </svg>
      </button>
    </Tooltip>
  );
}
