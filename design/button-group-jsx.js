// ─────────────────────────────────────────────
// Archwire — ButtonGroup Component
// Figma reference: button groups
//
// PROPS (ButtonGroup)
//   options    array of { value: string, label: string }
//   value      string — the currently selected value
//   onChange   function(value) — called on selection
//   label      string (optional) — caption above the group
//
// STRUCTURE
//   • Optional caption label, 8px gap above button row
//   • Buttons share a single continuous border — no double borders
//   • Each button: 38px tall, h6 typography
//   • Left End:  border-radius 4px 0 0 4px
//   • Middle:    border-radius 0
//   • Right End: border-radius 0 4px 4px 0
//
// STATES (per button)
//   Unselected → white bg, #a3a3a3 border, #242424 text
//   Selected   → #01a299 (secondaryMain) bg, no border, white text
//
// RULES
//   • No disabled state on button groups
//   • Label always uses caption typography + #797979 (neutral500)
//   • Label spacing is always 8px from the button group
//   • Never change the shared-border pattern (borderRight none on non-last)
//   • Selected item always uses secondaryMain — never primaryMain
//   • h6 typography for all button labels (Medium 500, 16px)
// ─────────────────────────────────────────────

import { colors, typography, fontVariation } from '../tokens';

// ── Per-button position → border radius ───────
const getRadius = (index, total) => {
  if (total === 1)             return '4px';
  if (index === 0)             return '4px 0 0 4px';
  if (index === total - 1)     return '0 4px 4px 0';
  return '0';
};

// ── Single button inside the group ───────────
function GroupButton({ label, selected, isLast, borderRadius, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex:           1,
        height:         38,
        padding:        '0 16px',
        borderRadius,
        background:     selected ? colors.secondaryMain : colors.surfacePage,
        // Shared border: all sides, but right border removed on non-last
        // to prevent double borders between adjacent buttons
        borderTop:      selected ? 'none' : `1px solid ${colors.neutral300}`,
        borderBottom:   selected ? 'none' : `1px solid ${colors.neutral300}`,
        borderLeft:     selected ? 'none' : `1px solid ${colors.neutral300}`,
        borderRight:    selected || isLast
                          ? (selected ? 'none' : `1px solid ${colors.neutral300}`)
                          : 'none',
        cursor:         'pointer',
        outline:        'none',
        whiteSpace:     'nowrap',
        // Compensate for missing border so height stays consistent
        boxSizing:      'border-box',
      }}
    >
      <span style={{
        ...typography.h6,
        ...fontVariation,
        color: selected ? '#ffffff' : colors.textPrimary,
      }}>
        {label}
      </span>
    </button>
  );
}

// ── ButtonGroup ───────────────────────────────
export default function ButtonGroup({
  options  = [],
  value,
  onChange,
  label,
  style    = {},
}) {
  const total = options.length;

  return (
    <div style={{
      display:       'inline-flex',
      flexDirection: 'column',
      gap:            8,
      ...style,
    }}>
      {/* ── Optional caption label ── */}
      {label && (
        <span style={{
          ...typography.caption,
          ...fontVariation,
          color: colors.neutral500,
        }}>
          {label}
        </span>
      )}

      {/* ── Button row ── */}
      <div style={{
        display:  'inline-flex',
        flexDirection: 'row',
        // Outer border wraps the whole group
        border:   `1px solid ${colors.neutral300}`,
        borderRadius: 4,
        overflow: 'hidden',
      }}>
        {options.map((opt, i) => (
          <GroupButton
            key={opt.value}
            label={opt.label}
            selected={opt.value === value}
            isLast={i === total - 1}
            borderRadius={getRadius(i, total)}
            onClick={() => onChange?.(opt.value)}
          />
        ))}
      </div>
    </div>
  );
}

// ── Examples ──────────────────────────────────
// Basic usage:
// const [view, setView] = useState('month');
// <ButtonGroup
//   value={view}
//   onChange={setView}
//   options={[
//     { value: 'day',   label: 'Day'   },
//     { value: 'week',  label: 'Week'  },
//     { value: 'month', label: 'Month' },
//   ]}
// />
//
// With label:
// <ButtonGroup
//   label="View"
//   value={view}
//   onChange={setView}
//   options={[
//     { value: 'list', label: 'List' },
//     { value: 'grid', label: 'Grid' },
//   ]}
// />
//
// Single button (edge case — full 4px radius on all corners):
// <ButtonGroup
//   value="only"
//   onChange={setValue}
//   options={[{ value: 'only', label: 'Only Option' }]}
// />
