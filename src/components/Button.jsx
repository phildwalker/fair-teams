// Archwire Button. Variants: contained (one per page), outlined, text,
// destructive (outlined, irreversible actions only). Small size is for table
// cells and grids only.
export default function Button({
  variant = 'outlined',
  size = 'medium',
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  return (
    <button type={type} className={`btn btn--${variant} btn--${size} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
