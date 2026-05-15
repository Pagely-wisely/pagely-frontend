import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

const STATUS_LABEL = { AVAILABLE: '판매중', RESERVED: '예약중', SOLD: '판매완료' };
const STATUS_COLOR = { AVAILABLE: '#16a34a', RESERVED: '#d97706', SOLD: '#9ca3af' };
const STATUS_BG    = { AVAILABLE: '#f0fdf4', RESERVED: '#fffbeb', SOLD: '#f9fafb' };

const BOOK_COLORS = ['#D4C5B0', '#B5C4B1', '#B8C4D4', '#C4B8C8', '#D4C0B0', '#C8B8C4', '#B8C8C4', '#C4C8B8'];

export function MarketPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/v1/sale-posts?page=${page}&size=12`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((res) => {
        const pageData = res.data ?? res;
        const all = pageData.content ?? [];
        setPosts(all.filter((p) => p.status === 'AVAILABLE'));
        setTotalPages(pageData.totalPages ?? 1);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      {/* Page Header */}
      <div style={{ background: theme.colors.surface, borderBottom: `1px solid ${theme.colors.border}` }}>
        <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '32px 32px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <p style={{ fontSize: theme.font.size.sm, color: theme.colors.accent, fontWeight: theme.font.weight.semibold, marginBottom: '6px', letterSpacing: '0.06em' }}>
                USED BOOKS
              </p>
              <h1 style={{ fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                중고 도서
              </h1>
              <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginTop: '6px' }}>
                합리적인 가격으로 도서를 구매하세요
              </p>
            </div>
            <Button variant="primary" onClick={() => navigate('/sale-posts/new')}>
              + 판매글 등록
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '40px 32px' }}>
        {loading && <LoadingState />}
        {error && <ErrorState message={error} />}
        {!loading && !error && posts.length === 0 && <EmptyState />}

        {!loading && !error && posts.length > 0 && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px',
                marginBottom: '40px',
              }}
            >
              {posts.map((post, i) => (
                <SalePostCard
                  key={post.id}
                  post={post}
                  color={BOOK_COLORS[i % BOOK_COLORS.length]}
                  onClick={() => navigate(`/sale-posts/${post.id}`)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SalePostCard({ post, color, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: theme.colors.surface,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: theme.radius.lg,
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: hovered ? theme.shadow.lg : theme.shadow.sm,
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'all 0.22s ease',
      }}
    >
      {/* Book cover */}
      <div
        style={{
          height: '160px',
          background: color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '40px',
          position: 'relative',
        }}
      >
        📗
        <span
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            fontSize: theme.font.size.xs,
            fontWeight: theme.font.weight.semibold,
            color: STATUS_COLOR[post.status] ?? '#6b7280',
            background: STATUS_BG[post.status] ?? '#f9fafb',
            padding: '3px 8px',
            borderRadius: theme.radius.full,
            border: `1px solid ${STATUS_COLOR[post.status]}22`,
          }}
        >
          {STATUS_LABEL[post.status] ?? post.status}
        </span>
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px 16px' }}>
        <p
          style={{
            fontSize: theme.font.size.base,
            fontWeight: theme.font.weight.semibold,
            color: theme.colors.textPrimary,
            marginBottom: '6px',
            lineHeight: 1.4,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {post.title}
        </p>
        <p
          style={{
            fontSize: theme.font.size.md,
            fontWeight: theme.font.weight.bold,
            color: theme.colors.primary,
            marginBottom: '8px',
          }}
        >
          {Number(post.price).toLocaleString()}원
        </p>
        <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted }}>
          {post.createdAt ? new Date(post.createdAt).toLocaleDateString('ko-KR') : ''}
        </p>
      </div>
    </div>
  );
}

function Pagination({ page, totalPages, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onChange((p) => Math.max(0, p - 1))}
        disabled={page === 0}
      >
        ← 이전
      </Button>
      <span style={{ padding: '0 16px', fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>
        {page + 1} / {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onChange((p) => Math.min(totalPages - 1, p + 1))}
        disabled={page >= totalPages - 1}
      >
        다음 →
      </Button>
    </div>
  );
}

function LoadingState() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          style={{
            height: '280px',
            borderRadius: theme.radius.lg,
            background: `linear-gradient(90deg, ${theme.colors.borderLight} 25%, ${theme.colors.border} 50%, ${theme.colors.borderLight} 75%)`,
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.4s infinite',
          }}
        />
      ))}
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <p style={{ fontSize: '32px', marginBottom: '16px' }}>⚠️</p>
      <p style={{ color: '#DC2626', fontSize: theme.font.size.base }}>오류: {message}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <p style={{ fontSize: '48px', marginBottom: '16px' }}>📚</p>
      <p style={{ fontSize: theme.font.size.lg, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '8px' }}>
        아직 판매 중인 도서가 없어요
      </p>
      <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted }}>
        첫 번째 판매글을 등록해보세요
      </p>
    </div>
  );
}
