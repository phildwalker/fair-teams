// Archwire Checkbox: native input for keyboard and screen readers, custom box.
export default function Checkbox({ label, checked, onChange, disabled = false, describedBy, id }) {
  return (
    <label className={`choice${disabled ? ' choice--disabled' : ''}`}>
      <input
        id={id}
        type="checkbox"
        className="choice__input"
        checked={checked}
        disabled={disabled}
        aria-describedby={describedBy}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span className="choice__hit" aria-hidden="true">
        <span className="choice__box">
          {checked && (
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
              <path d="M1 5L4.5 8.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      </span>
      <span className="choice__label">{label}</span>
    </label>
  );
}
