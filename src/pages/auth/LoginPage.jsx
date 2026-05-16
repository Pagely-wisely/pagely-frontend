import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ loginId: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
      const accessToken = data?.accessToken ?? data?.data?.accessToken;
      if (!accessToken) throw new Error('토큰을 받지 못했습니다.');
      login(accessToken);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: theme.colors.bg }}>
      {/* Left panel */}
      <div style={{
        width: '45%', background: theme.colors.bgDark,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '64px 48px',
      }}>
        <div style={{ maxWidth: '320px', width: '100%' }}>
          <p style={{ fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold, color: '#fff', marginBottom: '16px', letterSpacing: '-0.02em' }}>
            Pagely
          </p>
          <p style={{ fontSize: theme.font.size.md, color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, marginBottom: '48px' }}>
            독서 모임과 함께<br />더 나은 독서 습관을<br />만들어보세요.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[
              { icon: '📚', text: '다양한 독서 모임 참여' },
              { icon: '🛍️', text: '중고 도서 사고팔기' },
              { icon: '🤖', text: 'AI 맞춤 도서 추천' },
            ].map(({ icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '22px' }}>{icon}</span>
                <span style={{ fontSize: theme.font.size.base, color: 'rgba(255,255,255,0.8)', fontWeight: theme.font.weight.medium }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 32px',
      }}>
        <div style={{ width: '100%', maxWidth: '380px' }}>
          <p style={{ fontSize: theme.font.size.sm, color: theme.colors.accent, fontWeight: theme.font.weight.semibold, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
            Welcome back
          </p>
          <h1 style={{ fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, marginBottom: '8px', letterSpacing: '-0.02em' }}>
            로그인
          </h1>
          <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginBottom: '36px' }}>
            계속하려면 로그인하세요
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>아이디</label>
              <input name="loginId" value={form.loginId} onChange={handleChange}
                placeholder="아이디를 입력하세요" required autoComplete="username"
                style={inputStyle(false)} />
            </div>
            <div>
              <label style={labelStyle}>비밀번호</label>
              <input name="password" type="password" value={form.password} onChange={handleChange}
                placeholder="비밀번호를 입력하세요" required autoComplete="current-password"
                style={inputStyle(false)} />
            </div>

            {error && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: theme.radius.md, padding: '10px 14px', color: '#DC2626', fontSize: theme.font.size.sm }}>
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading} style={{ marginTop: '4px' }}>
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>
            계정이 없으신가요?{' '}
            <span onClick={() => navigate('/signup')}
              style={{ color: theme.colors.primary, cursor: 'pointer', fontWeight: theme.font.weight.semibold }}>
              회원가입
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: theme.font.size.sm,
  fontWeight: theme.font.weight.semibold,
  color: theme.colors.textSecondary,
  marginBottom: '8px',
};

const inputStyle = (hasError) => ({
  width: '100%', padding: '11px 14px',
  fontSize: theme.font.size.base,
  border: `1.5px solid ${hasError ? '#DC2626' : theme.colors.border}`,
  borderRadius: theme.radius.md,
  boxSizing: 'border-box', outline: 'none',
  color: theme.colors.textPrimary,
  background: theme.colors.surface,
  transition: 'border-color 0.15s',
});
