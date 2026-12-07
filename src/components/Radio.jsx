import { useId } from 'react';

// Archwire Radio, plus a RadioGroup wrapper (fieldset + legend).
export default function Radio({ label, name, value, checked, onChange, disabled = false }) {
  return (
    <label className={`choice${disabled ? ' choice--disabled' : ''}`}>
      <input
        type="radio"
        className="choice__input"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange?.(value)}
      />
      <span className="choice__hit" aria-hidden="true">
        <span className="choice__circle">
          <span className="choice__dot" />
        </span>
      </span>
      <span className="choice__label">{label}</span>
    </label>
  );
}

export function RadioGroup({ legend, options, value, onChange, disabled = false }) {
  const name = useId();
  return (
    <fieldset className="radio-group">
      <legend>{legend}</legend>
      {options.map((o) => (
        <Radio
          key={o.value}
          name={name}
          value={o.value}
          label={o.label}
          checked={value === o.value}
          onChange={onChange}
          disabled={disabled}
        />
      ))}
    </fieldset>
  );
}
