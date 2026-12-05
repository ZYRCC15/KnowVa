// Standard reusable button component
import React from 'react';

// Reusable styled button supporting primary, outline, light, and danger variants.
const Button = ({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}) => <button type={type} disabled={disabled} onClick={onClick} className={`btn ${variant} ${className}`} {...rest}>
  {children}
</button>;
export default Button;
