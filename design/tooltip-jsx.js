// ─────────────────────────────────────────────
// Archwire — Tooltip Component
//
// PROPS
//   content     string — main tooltip text (required)
//   bullets     string[] (optional) — bullet point list
//   position    "top" | "bottom" | "left" | "right" (default "top")
//               Auto-flips if preferred position clips the viewport.
//   children    ReactNode — the trigger element
//
// STRUCTURE
//   • Wrapper div (position: relative) contains trigger + tooltip
//   • Tooltip: max-width 320px, bg #182857, white body2 text
//   • Padding: 4px top/bottom, 12px left/right
//   • Border radius: 4px
//   • No arrow/caret
//
// BEHAVIOR
//   • Shows on hover (desktop) + click/tap (mobile)
//   • Click outside dismisses
//   • Auto-flips position if tooltip would overflow viewport
//
// RULES
//   • Background is always primary800 (#182857) — never use other colors
//   • Text is always white body2 — never change size or color
//   • Max width is always 320px — content wraps, never truncates
//   • No arrow/caret — never add one
//   • Padding is always 4px 12px — never change
// ─────────────────────────────────────────────

import { useState, useRef, useEffect, useCallback } from 'react';
import { colors, typography, fontVariation } from '../tokens';

// ── Constants ─────────────────────────────────
const BG           = colors.primary800 ?? '#182857';
const VIEWPORT_PAD = 8; // min px from viewport edge

// ── Position calculator ───────────────────────
// Returns { top, left } absolute offset from trigger,
// falling back if preferred position clips the viewport.
const calcPosition = (triggerEl, tooltipEl, preferred) => {
  if (!triggerEl || !tooltipEl) return { top: 0, left: 0, resolved: preferred };

  const tRect = triggerEl.getBoundingClientRect();
  const ttW   = tooltipEl.offsetWidth;
  const ttH   = tooltipEl.offsetHeight;
  const vW    = window.innerWidth;
  const vH    = window.innerHeight;
  const GAP   = 6;

  const positions = {
    top:    { top: -(ttH + GAP),                   left: (tRect.width - ttW) / 2  },
    bottom: { top: tRect.height + GAP,              left: (tRect.width - ttW) / 2  },
    left:   { top: (tRect.height - ttH) / 2,        left: -(ttW + GAP)             },
    right:  { top: (tRect.height - ttH) / 2,        left: tRect.width + GAP        },
  };

  // Check if a position fits in viewport
  const fits = (pos, key) => {
    const absTop  = tRect.top  + pos.top;
    const absLeft = tRect.left + pos.left;
    if (key === 'top'    && absTop  < VIEWPORT_PAD)        return false;
    if (key === 'bottom' && absTop  + ttH > vH - VIEWPORT_PAD) return false;
    if (key === 'left'   && absLeft < VIEWPORT_PAD)        return false;
    if (key === 'right'  && absLeft + ttW > vW - VIEWPORT_PAD) return false;
    return true;
  };

  // Fallback order per preferred position
  const fallbacks = {
    top:    ['top', 'bottom', 'left', 'right'],
    bottom: ['bottom', 'top', 'left', 'right'],
    left:   ['left', 'right', 'top', 'bottom'],
    right:  ['right', 'left', 'top', 'bottom'],
  };

  const resolved = (fallbacks[preferred] ?? fallbacks.top)
    .find(p => fits(positions[p], p)) ?? preferred;

  return { ...positions[resolved], resolved };
};

// ── Component ─────────────────────────────────
export default function Tooltip({
  content,
  bullets,
  position = 'top',
  children,
  style    = {},
}) {
  const [visible,  setVisible]  = useState(false);
  const [pos,      setPos]      = useState({ top: 0, left: 0 });
  const wrapperRef = useRef(null);
  const tooltipRef = useRef(null);

  const updatePosition = useCallback(() => {
    const { top, left } = calcPosition(
      wrapperRef.current,
      tooltipRef.current,
      position,
    );
    setPos({ top, left });
  }, [position]);

  // Recalculate on show
  useEffect(() => {
    if (visible) updatePosition();
  }, [visible, updatePosition]);

  // Click outside to dismiss
  useEffect(() => {
    if (!visible) return;
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setVisible(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [visible]);

  const show = () => setVisible(true);
  const hide = () => setVisible(false);
  const toggle = () => setVisible(v => !v);

  return (
    <div
      ref={wrapperRef}
      style={{ position: 'relative', display: 'inline-block', ...style }}
      // Hover (desktop)
      onMouseEnter={show}
      onMouseLeave={hide}
      // Click/tap (mobile)
      onClick={toggle}
    >
      {/* ── Trigger ── */}
      {children}

      {/* ── Tooltip bubble ── */}
      {visible && (
        <div
          ref={tooltipRef}
          style={{
            position:   'absolute',
            top:         pos.top,
            left:        pos.left,
            zIndex:      9999,
            maxWidth:    320,
            background:  BG,
            borderRadius: 4,
            padding:     '4px 12px',
            boxSizing:   'border-box',
            pointerEvents: 'none',
          }}
        >
          {/* Main text */}
          {content && (
            <p style={{
              ...typography.body2,
              ...fontVariation,
              color:  '#ffffff',
              margin: bullets?.length ? '0 0 4px 0' : 0,
            }}>
              {content}
            </p>
          )}

          {/* Bullet list */}
          {bullets?.length > 0 && (
            <ul style={{
              margin:     '0',
              paddingLeft: 16,
              display:    'flex',
              flexDirection: 'column',
              gap:         2,
            }}>
              {bullets.map((b, i) => (
                <li key={i} style={{
                  ...typography.body2,
                  ...fontVariation,
                  color: '#ffffff',
                }}>
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// ── Examples ──────────────────────────────────
// Basic:
// <Tooltip content="This field is required.">
//   <InfoIcon />
// </Tooltip>
//
// With bullets:
// <Tooltip
//   content="Password must include:"
//   bullets={['At least 8 characters', 'One uppercase letter', 'One number']}
// >
//   <span>Hover me</span>
// </Tooltip>
//
// Positioned:
// <Tooltip content="Edit this record" position="right">
//   <Button label="Edit" type="Linear" />
// </Tooltip>
//
// Multiline, no bullets:
// <Tooltip
//   content="But the main purpose is to add context to the sections shown on this page."
//   position="bottom"
// >
//   <HelpIcon />
// </Tooltip>
