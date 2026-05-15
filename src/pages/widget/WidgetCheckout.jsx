import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

const clientKey = 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm';
const customerKey = generateRandomString();

export function WidgetCheckoutPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const orderId   = state?.orderId   ?? 'c9001bcd-df9a-4a36-9dfb-e548215e60bf';
  const orderName = state?.orderName ?? '주문';
  const [amount, setAmount] = useState({ currency: 'KRW', value: state?.price ?? 22000 });
  const [ready, setReady] = useState(false);
  const [widgets, setWidgets] = useState(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    async function fetchPaymentWidgets() {
      try {
        const tossPayments = await loadTossPayments(clientKey);
        const w = tossPayments.widgets({ customerKey });
        setWidgets(w);
      } catch (error) {
        console.error('Error fetching payment widget:', error);
      }
    }
    fetchPaymentWidgets();
  }, []);

  useEffect(() => {
    async function renderPaymentWidgets() {
      if (widgets == null) return;
      await widgets.setAmount(amount);
      await Promise.all([
        widgets.renderPaymentMethods({ selector: '#payment-method', variantKey: 'DEFAULT' }),
        widgets.renderAgreement({ selector: '#agreement', variantKey: 'AGREEMENT' }),
      ]);
      setReady(true);
    }
    renderPaymentWidgets();
  }, [widgets]);

  async function handlePay() {
    setPaying(true);
    try {
      await widgets.requestPayment({
        orderId,
        orderName,
        successUrl: window.location.origin + '/widget/success',
        failUrl:    window.location.origin + '/fail',
        customerEmail: 'customer123@gmail.com',
        customerName:  '김토스',
      });
    } catch (error) {
      console.error(error);
    } finally {
      setPaying(false);
    }
  }

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      {/* Page Header */}
      <div style={{ background: theme.colors.surface, borderBottom: `1px solid ${theme.colors.border}` }}>
        <div style={{ maxWidth: '560px', margin: '0 auto', padding: '24px 32px' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: theme.colors.textMuted, fontSize: theme.font.size.sm,
              fontWeight: theme.font.weight.medium, padding: 0,
              display: 'flex', alignItems: 'center', gap: '4px',
              marginBottom: '12px',
            }}
          >
            ← 돌아가기
          </button>
          <h1 style={{ fontSize: theme.font.size.xl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, margin: 0 }}>
            결제하기
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '32px 32px 64px' }}>
        {/* Order summary */}
        <div
          style={{
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.xl,
            padding: '24px 28px',
            marginBottom: '16px',
            boxShadow: theme.shadow.sm,
          }}
        >
          <p style={{ fontSize: theme.font.size.xs, fontWeight: theme.font.weight.semibold, color: theme.colors.textMuted, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>
            주문 정보
          </p>
          <p style={{ fontSize: theme.font.size.md, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '8px', lineHeight: 1.4 }}>
            {orderName}
          </p>
          <p style={{ fontSize: '26px', fontWeight: theme.font.weight.bold, color: theme.colors.primary }}>
            {Number(amount.value).toLocaleString()}원
          </p>
        </div>

        {/* TossPayments Widget */}
        <div
          style={{
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.xl,
            overflow: 'hidden',
            marginBottom: '16px',
            boxShadow: theme.shadow.sm,
          }}
        >
          <div id="payment-method" />
          <div id="agreement" />
        </div>

        {/* Pay button */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!ready || paying}
          onClick={handlePay}
        >
          {paying ? '결제 처리 중...' : ready ? `${Number(amount.value).toLocaleString()}원 결제하기` : '위젯 로딩 중...'}
        </Button>
      </div>
    </div>
  );
}

function generateRandomString() {
  return window.btoa(Math.random().toString()).slice(0, 20);
}
