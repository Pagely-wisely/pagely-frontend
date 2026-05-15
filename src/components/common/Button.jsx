import { useState } from 'react';
import { theme } from '../../styles/theme';

const sizeStyles = {
  sm: { fontSize: theme.font.size.sm, padding: '7px 14px', borderRadius: theme.radius.sm },
  md: { fontSize: theme.font.size.base, padding: '10px 22px', borderRadius: theme.radius.md },
  lg: { fontSize: theme.font.size.md, padding: '13px 32px', borderRadius: theme.radius.md },
};

const variantStyles = {
  primary: (hovered) => ({
    background: hovered ? theme.colors.primaryHover : theme.colors.primary,
    color: theme.colors.textOnDark,
    border: `1.5px solid ${hovered ? theme.colors.primaryHover : theme.colors.primary}`,
  }),
  outline: (hovered) => ({
    background: hovered ? theme.colors.primary : 'transparent',
    color: hovered ? theme.colors.textOnDark : theme.colors.primary,
    border: `1.5px solid ${theme.colors.primary}`,
  }),
  secondary: (hovered) => ({
    background: hovered ? theme.colors.borderLight : theme.colors.surface,
    color: theme.colors.textPrimary,
    border: `1.5px solid ${theme.colors.border}`,
  }),
  ghost: (hovered) => ({
    background: hovered ? theme.colors.primaryMuted : 'transparent',
    color: theme.colors.primary,
    border: '1.5px solid transparent',
  }),
  danger: (hovered) => ({
    background: hovered ? '#b91c1c' : '#DC2626',
    color: theme.colors.textOnDark,
    border: '1.5px solid transparent',
  }),
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  fullWidth = false,
  style,
  type = 'button',
  ...props
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        fontWeight: theme.font.weight.semibold,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        transition: 'all 0.18s ease',
        whiteSpace: 'nowrap',
        width: fullWidth ? '100%' : 'auto',
        ...sizeStyles[size],
        ...(variantStyles[variant] ?? variantStyles.primary)(disabled ? false : hovered),
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
}
