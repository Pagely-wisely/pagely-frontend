import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

const STATUS_LABEL = { AVAILABLE: '판매중', RESERVED: '예약중', SOLD: '판매완료' };
const STATUS_COLOR = { AVAILABLE: '#16a34a', RESERVED: '#d97706', SOLD: '#9ca3af' };
const STATUS_BG    = { AVAILABLE: '#f0fdf4', RESERVED: '#fffbeb', SOLD: '#f9fafb' };

const CONDITION_LABEL = {
  NEW: '새 책 수준',
  LIKE_NEW: '최상',
  GOOD: '상',
  FAIR: '중',
  POOR: '하',
};

export function SalePostDetailPage() {
  const { salePostId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');

  useEffect(() => {
    apiFetch(`/api/v1/sale-posts/${salePostId}`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((res) => setPost(res.data ?? res))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [salePostId]);

  async function handleBuy() {
    setBuyError('');
    setBuying(true);
    try {
      const res = await apiFetch('/api/v1/orders', {
        method: 'POST',
        body: JSON.stringify({ salePostId }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const body = await res.json();
      const order = body.data ?? body;
      const saved = JSON.parse(localStorage.getItem('orderIds') || '[]');
      if (!saved.includes(order.id)) {
        localStorage.setItem('orderIds', JSON.stringify([...saved, order.id]));
      }
      navigate('/widget/checkout', { state: { orderId: order.id, price: order.price, orderName: post.title } });
    } catch (e) {
      setBuyError(e.message);
    } finally {
      setBuying(false);
    }
  }

  if (loading) {
    return (
      <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 32px' }}>
          <SkeletonBlock height="400px" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', padding: '80px 32px', textAlign: 'center' }}>
          <p style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</p>
          <p style={{ color: '#DC2626', fontSize: theme.font.size.base, marginBottom: '24px' }}>
            {error || '판매글을 찾을 수 없습니다.'}
          </p>
          <Button variant="secondary" onClick={() => navigate('/market')}>목록으로</Button>
        </div>
      </div>
    );
  }

  const isMine = user?.id && post.sellerId && user.id === post.sellerId;
  const canBuy = post.status === 'AVAILABLE' && !isMine;

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '32px 32px 64px' }}>
        {/* Back */}
        <button
          onClick={() => navigate('/market')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: theme.colors.textMuted,
            fontSize: theme.font.size.sm,
            fontWeight: theme.font.weight.medium,
            padding: '0 0 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          ← 중고 도서 목록
        </button>

        <div
          style={{
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.xl,
            overflow: 'hidden',
            boxShadow: theme.shadow.md,
          }}
        >
          {/* Book cover banner */}
          <div
            style={{
              height: '200px',
              background: 'linear-gradient(135deg, #C4C8B8 0%, #B8C8C4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '72px',
              position: 'relative',
            }}
          >
            📗
            <span
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                fontSize: theme.font.size.sm,
                fontWeight: theme.font.weight.semibold,
                color: STATUS_COLOR[post.status] ?? '#6b7280',
                background: STATUS_BG[post.status] ?? '#f9fafb',
                padding: '5px 12px',
                borderRadius: theme.radius.full,
                border: `1px solid ${STATUS_COLOR[post.status] ?? '#6b7280'}33`,
              }}
            >
              {STATUS_LABEL[post.status] ?? post.status}
            </span>
          </div>

          {/* Detail */}
          <div style={{ padding: '28px 32px 32px' }}>
            <h2
              style={{
                fontSize: theme.font.size.xxl,
                fontWeight: theme.font.weight.bold,
                color: theme.colors.textPrimary,
                margin: '0 0 12px',
                lineHeight: 1.3,
                letterSpacing: '-0.01em',
              }}
            >
              {post.title}
            </h2>

            <p
              style={{
                fontSize: '28px',
                fontWeight: theme.font.weight.bold,
                color: theme.colors.primary,
                marginBottom: '24px',
              }}
            >
              {Number(post.price).toLocaleString()}원
            </p>

            <hr style={{ border: 'none', borderTop: `1px solid ${theme.colors.borderLight}`, margin: '0 0 24px' }} />

            {/* Meta info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
              {post.description && (
                <MetaRow label="설명" value={post.description} preWrap />
              )}
              {post.condition && (
                <MetaRow label="책 상태" value={CONDITION_LABEL[post.condition] ?? post.condition} />
              )}
              {post.bookId && (
                <MetaRow label="도서 ID" value={post.bookId} />
              )}
              {post.createdAt && (
                <MetaRow label="등록일" value={new Date(post.createdAt).toLocaleString('ko-KR')} />
              )}
            </div>

            {buyError && (
              <p
                style={{
                  color: '#DC2626',
                  fontSize: theme.font.size.sm,
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: theme.radius.md,
                  padding: '12px 16px',
                  marginBottom: '16px',
                }}
              >
                {buyError}
              </p>
            )}

            {isMine ? (
              <p
                style={{
                  textAlign: 'center',
                  color: theme.colors.textMuted,
                  fontSize: theme.font.size.sm,
                  padding: '16px',
                  background: theme.colors.bg,
                  borderRadius: theme.radius.md,
                }}
              >
                내가 등록한 판매글입니다
              </p>
            ) : (
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!canBuy || buying}
                onClick={handleBuy}
              >
                {buying ? '주문 생성 중...' : canBuy ? '구매하기' : '구매 불가'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, value, preWrap }) {
  return (
    <div style={{ display: 'flex', gap: '16px', fontSize: theme.font.size.base }}>
      <span style={{ color: theme.colors.textMuted, fontWeight: theme.font.weight.medium, flexShrink: 0, minWidth: '60px' }}>
        {label}
      </span>
      <span style={{ color: theme.colors.textSecondary, whiteSpace: preWrap ? 'pre-wrap' : 'normal', lineHeight: 1.6 }}>
        {value}
      </span>
    </div>
  );
}

function SkeletonBlock({ height }) {
  return (
    <div
      style={{
        height,
        borderRadius: theme.radius.xl,
        background: theme.colors.borderLight,
        animation: 'pulse 1.5s infinite',
      }}
    />
  );
}
