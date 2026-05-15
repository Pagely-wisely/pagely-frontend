import { theme } from '../../styles/theme';

export function Badge({ label, size = 'md', style }) {
  const colors = theme.colors.genre[label] ?? { bg: theme.colors.primaryMuted, text: theme.colors.primary };

  const sizeStyle = size === 'sm'
    ? { fontSize: theme.font.size.xs, padding: '3px 8px' }
    : { fontSize: theme.font.size.sm, padding: '4px 10px' };

  return (
    <span
      style={{
        display: 'inline-block',
        borderRadius: theme.radius.full,
        fontWeight: theme.font.weight.semibold,
        background: colors.bg,
        color: colors.text,
        ...sizeStyle,
        ...style,
      }}
    >
      {label}
    </span>
  );
}
