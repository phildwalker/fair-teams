import { useId, useRef } from 'react';

// Archwire ButtonGroup as an ARIA radiogroup with roving focus and arrow keys.
// options: [{ value, label, ariaLabel? }]. No disabled state (design rule).
export default function ButtonGroup({ label, options, value, onChange, compact = false, className = '' }) {
  const labelId = useId();
  const refs = useRef([]);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const move = (index) => {
    const n = options.length;
    const i = (index + n) % n;
    onChange(options[i].value);
    refs.current[i]?.focus();
  };

  const onKeyDown = (e, i) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      move(i + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(i - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      move(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      move(options.length - 1);
    }
  };

  return (
    <div className={`bg ${className}`.trim()}>
      {label && (
        <span className="bg__label" id={labelId}>
          {label}
        </span>
      )}
      <div className="bg__row" role="radiogroup" aria-labelledby={label ? labelId : undefined}>
        {options.map((o, i) => {
          const checked = o.value === value;
          return (
            <button
              key={String(o.value)}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={o.ariaLabel}
              tabIndex={i === selectedIndex ? 0 : -1}
              className={`bg__btn${compact ? ' bg__btn--compact' : ''}`}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
