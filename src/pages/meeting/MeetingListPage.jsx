import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

const CARD_GRADIENT = 'linear-gradient(135deg, #b8c4b8 0%, #6a8c7a 100%)';

const RECRUIT_STATUS = {
  RECRUITING: { label: '모집 중',   color: '#16a34a', bg: '#f0fdf4' },
  FULL:       { label: '정원 마감', color: '#d97706', bg: '#fffbeb' },
  CLOSED:     { label: '모집 종료', color: '#6B7280', bg: '#F9FAFB' },
};

export function MeetingListPage() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/v1/meetings?page=${page}&size=12`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((res) => {
        const pageData = res.data ?? res;
        setMeetings(pageData.content ?? []);
        setTotalPages(pageData.totalPages ?? 1);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: theme.colors.surface, borderBottom: `1px solid ${theme.colors.border}` }}>
        <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '32px 32px 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: theme.font.size.sm, color: theme.colors.accent, fontWeight: theme.font.weight.semibold, letterSpacing: '0.06em', marginBottom: '6px' }}>
                BOOK CLUB
              </p>
              <h1 style={{ fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                모임 찾기
              </h1>
              <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginTop: '6px' }}>
                함께 읽고 싶은 모임을 찾아보세요
              </p>
            </div>
            <Button variant="primary" onClick={() => navigate('/meetings/new')}>
              + 모임 만들기
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '36px 32px' }}>
        {loading && <GridSkeleton />}
        {error && <EmptyMessage icon="⚠️" title={`오류: ${error}`} />}
        {!loading && !error && meetings.length === 0 && (
          <EmptyMessage icon="📚" title="모임이 없어요" desc="첫 번째 모임을 만들어보세요" />
        )}

        {!loading && !error && meetings.length > 0 && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
              {meetings.map((m) => (
                <MeetingCard key={m.id} meeting={m} onClick={() => navigate(`/meetings/${m.id}`)} />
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

function MeetingCard({ meeting, onClick }) {
  const [hovered, setHovered] = useState(false);
  const recruit = RECRUIT_STATUS[meeting.recruitStatus] ?? RECRUIT_STATUS.RECRUITING;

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
      <div style={{ height: '130px', background: CARD_GRADIENT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', position: 'relative' }}>
        📚
        <span style={{
          position: 'absolute', top: '10px', right: '10px',
          fontSize: theme.font.size.xs, fontWeight: theme.font.weight.semibold,
          color: recruit.color, background: recruit.bg, padding: '3px 8px',
          borderRadius: theme.radius.full,
        }}>
          {recruit.label}
        </span>
      </div>

      <div style={{ padding: '14px 16px 16px' }}>
        <p style={{ fontSize: theme.font.size.base, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '4px', lineHeight: 1.4 }}>
          {meeting.title}
        </p>
        <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted, marginBottom: '12px' }}>
          {meeting.meetingType === 'ONES' ? '일회성 모임' : '정기 모임'}
        </p>

        {meeting.recruitMax != null && (
          <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted, textAlign: 'right' }}>
            정원 {meeting.recruitMax}명
          </p>
        )}
      </div>
    </div>
  );
}

function Pagination({ page, totalPages, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
      <Button variant="secondary" size="sm" onClick={() => onChange((p) => Math.max(0, p - 1))} disabled={page === 0}>← 이전</Button>
      <span style={{ padding: '0 16px', fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>{page + 1} / {totalPages}</span>
      <Button variant="secondary" size="sm" onClick={() => onChange((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>다음 →</Button>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} style={{ height: '220px', borderRadius: theme.radius.lg, background: theme.colors.borderLight }} />
      ))}
    </div>
  );
}

function EmptyMessage({ icon, title, desc }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <p style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</p>
      <p style={{ fontSize: theme.font.size.lg, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '8px' }}>{title}</p>
      {desc && <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted }}>{desc}</p>}
    </div>
  );
}
