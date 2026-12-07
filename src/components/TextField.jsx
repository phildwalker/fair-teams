import { useId } from 'react';

// Archwire TextField: bottom border only, floating label, assistive text.
// `as` may be 'input' (default), 'textarea', or 'select' (pass <option> children).
export default function TextField({
  label,
  value,
  onChange,
  as = 'input',
  error,
  helper,
  disabled = false,
  uppercase = false,
  className = '',
  children,
  id: idProp,
  ...rest
}) {
  const autoId = useId();
  const id = idProp ?? `tf-${autoId}`;
  const helpId = `${id}-help`;
  const hasValue = value !== undefined && value !== null && String(value) !== '';
  const float = as === 'select' || hasValue;
  const help = error || helper;
  const classes = [
    'tf',
    float && 'tf--float',
    error && 'tf--error',
    disabled && 'tf--disabled',
    uppercase && 'tf--upper',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const Tag = as;
  return (
    <div className={classes}>
      <div className="tf__box">
        <label className="tf__label" htmlFor={id}>
          {label}
        </label>
        <Tag
          id={id}
          className="tf__input"
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={help ? helpId : undefined}
          {...rest}
        >
          {as === 'select' ? children : undefined}
        </Tag>
        {as === 'select' && (
          <svg className="tf__chevron" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        )}
      </div>
      {help && (
        <div id={helpId} className="tf__help">
          {help}
        </div>
      )}
    </div>
  );
}
