// ─────────────────────────────────────────────
// Archwire — Radio Button Component
// Figma node: (radio buttons page)
//
// PROPS
//   selected   boolean (default false)
//   disabled   boolean (default false)
//   label      string (optional)
//   onChange   function (optional)
//
// STRUCTURE
//   • Outer hit area:   24×24px
//   • Outer circle:     20×20px, border-radius 50%, border 2px
//   • Inner dot:        10×10px, border-radius 50%, solid fill
//                       only rendered when selected
//   • White bg on outer circle creates the gap between border and dot
//   • Label gap:        8px, Body 1 (16px Regular Roboto)
//
// STATES
//   Selected   enabled  → border #0074b3, inner dot #0074b3
//   Selected   disabled → border #9acbe2, inner dot #9acbe2
//   Unselected enabled  → border #595959, no inner dot
//   Unselected disabled → border #d3d3d3, no inner dot
//
// RULES
//   • Outer circle is always border-radius 50% — never change
//   • Inner dot is always 10×10px — never scale it
//   • Disabled must have cursor:not-allowed + pointerEvents:none
//   • Label always uses body1 from tokens — never custom font sizes
//   • Gap between circle and label is always 8px
// ─────────────────────────────────────────────

import { colors, typography, fontVariation } from '../tokens';

// ── Visual config ─────────────────────────────
const getVisual = (selected, disabled) => {
  if (selected) {
    return {
      borderColor: disabled ? colors.primaryDisabled : colors.primaryMain,
      dotColor:    disabled ? colors.primaryDisabled : colors.primaryMain,
    };
  }
  return {
    borderColor: disabled ? colors.neutral200 : colors.neutral600,
    dotColor:    null,
  };
};

// ── Component ─────────────────────────────────
export default function Radio({
  selected  = false,
  disabled  = false,
  label,
  onChange,
  style     = {},
}) {
  const visual = getVisual(selected, disabled);

  const handleClick = () => {
    if (!disabled && onChange) onChange();
  };

  return (
    <div
      onClick={handleClick}
      style={{
        display:      'inline-flex',
        alignItems:   'center',
        gap:           8,
        cursor:        disabled ? 'not-allowed' : 'pointer',
        pointerEvents: disabled ? 'none' : 'auto',
        userSelect:   'none',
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
        {/* ── 20×20 outer circle ── */}
        <div style={{
          width:          20,
          height:         20,
          borderRadius:   '50%',
          border:         `2px solid ${visual.borderColor}`,
          background:     colors.surfacePage,
          boxSizing:      'border-box',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
        }}>
          {/* ── 10×10 inner dot (Selected only) ── */}
          {selected && (
            <div style={{
              width:        10,
              height:       10,
              borderRadius: '50%',
              background:   visual.dotColor,
              flexShrink:   0,
            }} />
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
// <Radio selected={true} />
// <Radio selected={false} />
//
// <Radio selected={true}  disabled />
// <Radio selected={false} disabled />
//
// <Radio selected={true}  label="Option A" onChange={handleChange} />
// <Radio selected={false} label="Option B" onChange={handleChange} />
// <Radio selected={false} label="Disabled option" disabled />
//
// ── Radio group pattern ───────────────────────
// const [selected, setSelected] = useState('a');
// <>
//   <Radio selected={selected === 'a'} label="Option A" onChange={() => setSelected('a')} />
//   <Radio selected={selected === 'b'} label="Option B" onChange={() => setSelected('b')} />
//   <Radio selected={selected === 'c'} label="Option C" onChange={() => setSelected('c')} />
// </>
