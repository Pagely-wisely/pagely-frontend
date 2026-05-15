import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

export function WidgetSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading | success | fail
  const [errorMsg, setErrorMsg] = useState('');
  const [payment, setPayment] = useState(null);
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const paymentKey = searchParams.get('paymentKey');
    const orderId    = searchParams.get('orderId');
    const amount     = Number(searchParams.get('amount'));

    apiFetch('/api/v1/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({ paymentKey, orderId, amount }),
    })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body?.error?.message || body?.message || `HTTP ${res.status}`);
        setPayment(body.data ?? body);
        setStatus('success');
      })
      .catch((e) => { setErrorMsg(e.message); setStatus('fail'); });
  }, []);

  if (status === 'loading') return <LoadingScreen />;
  if (status === 'fail')    return <FailScreen message={errorMsg} onBack={() => window.history.back()} />;
  return <SuccessScreen payment={payment} searchParams={searchParams} onHome={() => navigate('/')} onOrders={() => navigate('/orders')} />;
}

// ── Screens ────────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <PageShell>
      <div style={{ textAlign: 'center' }}>
        <Spinner />
        <p style={{ fontSize: theme.font.size.lg, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginTop: '24px' }}>
          결제 처리 중...
        </p>
        <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginTop: '8px' }}>
          잠시만 기다려 주세요.
        </p>
      </div>
    </PageShell>
  );
}

function FailScreen({ message, onBack }) {
  return (
    <PageShell>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '8px' }}>❌</div>
        <h2 style={{ fontSize: theme.font.size.xl, fontWeight: theme.font.weight.bold, color: '#DC2626', marginBottom: '12px' }}>
          결제에 실패했어요
        </h2>
        <p
          style={{
            fontSize: theme.font.size.sm, color: theme.colors.textMuted,
            marginBottom: '32px', wordBreak: 'break-all',
            background: theme.colors.bg, borderRadius: theme.radius.md,
            padding: '12px 16px', lineHeight: 1.6,
          }}
        >
          {message}
        </p>
        <Button variant="primary" size="lg" fullWidth onClick={onBack}>
          돌아가기
        </Button>
      </div>
    </PageShell>
  );
}

function SuccessScreen({ payment, searchParams, onHome, onOrders }) {
  const amount   = payment?.amount   ?? searchParams.get('amount');
  const orderId  = payment?.orderId  ?? searchParams.get('orderId');
  const method   = payment?.method   ?? '-';
  const status   = payment?.status   ?? '-';

  return (
    <PageShell>
      <div style={{ textAlign: 'center' }}>
        {/* Icon */}
        <div
          style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: theme.colors.primaryMuted,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: '36px',
          }}
        >
          ✅
        </div>

        <h2
          style={{
            fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold,
            color: theme.colors.textPrimary, marginBottom: '8px', letterSpacing: '-0.02em',
          }}
        >
          결제가 완료됐어요
        </h2>
        <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginBottom: '32px' }}>
          구매해 주셔서 감사합니다
        </p>

        {/* Payment detail */}
        <div
          style={{
            background: theme.colors.bg,
            borderRadius: theme.radius.lg,
            padding: '20px 24px',
            marginBottom: '28px',
            textAlign: 'left',
          }}
        >
          {[
            { label: '결제 금액', value: amount != null ? `${Number(amount).toLocaleString()}원` : '-' },
            { label: '주문 번호', value: orderId ?? '-' },
            { label: '결제 수단', value: method },
            { label: '결제 상태', value: status },
          ].map(({ label, value }) => (
            <div
              key={label}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0',
                borderBottom: `1px solid ${theme.colors.border}`,
              }}
            >
              <span style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted, fontWeight: theme.font.weight.medium }}>
                {label}
              </span>
              <span
                style={{
                  fontSize: theme.font.size.sm, color: theme.colors.textPrimary,
                  fontWeight: label === '결제 금액' ? theme.font.weight.bold : theme.font.weight.regular,
                  maxWidth: '60%', textAlign: 'right', wordBreak: 'break-all',
                }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Button variant="primary" size="lg" fullWidth onClick={onOrders}>
            주문 내역 확인
          </Button>
          <Button variant="ghost" size="lg" fullWidth onClick={onHome}>
            홈으로 돌아가기
          </Button>
        </div>
      </div>
    </PageShell>
  );
}

// ── Shared ─────────────────────────────────────────────────────────────────
function PageShell({ children }) {
  return (
    <div
      style={{
        background: theme.colors.bg, minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '32px',
      }}
    >
      <div
        style={{
          background: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: theme.radius.xl,
          padding: '48px 40px',
          width: '100%',
          maxWidth: '440px',
          boxShadow: theme.shadow.lg,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div
      style={{
        width: '52px', height: '52px',
        border: `4px solid ${theme.colors.borderLight}`,
        borderTop: `4px solid ${theme.colors.primary}`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        margin: '0 auto',
      }}
    />
  );
}
