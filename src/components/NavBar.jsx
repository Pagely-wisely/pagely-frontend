import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { theme } from '../styles/theme';

const NAV_LINKS = [
  { label: '모임 찾기', path: '/meetings' },
  { label: '도서 추천', path: '/books' },
  { label: '중고 도서', path: '/market' },
  { label: '커뮤니티', path: '/community' },
];

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 200,
        background: theme.colors.surface,
        borderBottom: `1px solid ${theme.colors.border}`,
        boxShadow: theme.shadow.sm,
      }}
    >
      <div
        style={{
          maxWidth: theme.spacing.container,
          margin: '0 auto',
          padding: '0 32px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          gap: '40px',
        }}
      >
        {/* Logo */}
        <span
          onClick={() => navigate('/')}
          style={{
            fontSize: '22px',
            fontWeight: theme.font.weight.bold,
            color: theme.colors.primary,
            cursor: 'pointer',
            letterSpacing: '-0.5px',
            flexShrink: 0,
          }}
        >
          Pagely
        </span>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1 }}>
          {NAV_LINKS.map(({ label, path }) => {
            const active = location.pathname === path;
            return (
              <NavLink
                key={path}
                label={label}
                active={active}
                onClick={() => navigate(path)}
              />
            );
          })}
        </div>

        {/* Right area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          {/* Search icon */}
          <IconBtn onClick={() => {}}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
          </IconBtn>

          {/* Bell icon */}
          <IconBtn onClick={() => {}}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </IconBtn>

          {/* Profile */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: theme.colors.primary,
                color: theme.colors.textOnDark,
                border: 'none',
                cursor: 'pointer',
                fontSize: theme.font.size.sm,
                fontWeight: theme.font.weight.semibold,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {user?.id?.slice(0, 1).toUpperCase() ?? 'U'}
            </button>

            {profileOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '44px',
                  right: 0,
                  background: theme.colors.surface,
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: theme.radius.md,
                  boxShadow: theme.shadow.lg,
                  minWidth: '160px',
                  overflow: 'hidden',
                  zIndex: 300,
                }}
              >
                <div
                  style={{
                    padding: '12px 16px',
                    borderBottom: `1px solid ${theme.colors.border}`,
                    fontSize: theme.font.size.sm,
                    color: theme.colors.textMuted,
                  }}
                >
                  {user?.role && <span style={{ color: theme.colors.accent, marginRight: '4px' }}>[{user.role}]</span>}
                  {user?.id?.slice(0, 8)}...
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '12px 16px',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    fontSize: theme.font.size.sm,
                    color: '#DC2626',
                    cursor: 'pointer',
                    fontWeight: theme.font.weight.medium,
                  }}
                >
                  로그아웃
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ label, active, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        border: 'none',
        padding: '6px 14px',
        borderRadius: theme.radius.sm,
        fontSize: theme.font.size.base,
        fontWeight: active ? theme.font.weight.semibold : theme.font.weight.medium,
        color: active ? theme.colors.primary : hovered ? theme.colors.primary : theme.colors.textSecondary,
        cursor: 'pointer',
        background: active ? theme.colors.primaryMuted : hovered ? theme.colors.primaryMuted : 'transparent',
        transition: 'all 0.15s ease',
      }}
    >
      {label}
    </button>
  );
}

function IconBtn({ children, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? theme.colors.primaryMuted : 'none',
        border: 'none',
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color: theme.colors.textSecondary,
        transition: 'all 0.15s ease',
      }}
    >
      {children}
    </button>
  );
}
