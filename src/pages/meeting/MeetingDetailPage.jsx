import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

const GENRE_GRADIENT = {
  '문학':   'linear-gradient(135deg, #a8d5b5 0%, #6fae89 100%)',
  '자기개발': 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
  '인문':   'linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)',
  '소설':   'linear-gradient(135deg, #c4b5fd 0%, #7c3aed 100%)',
  '철학':   'linear-gradient(135deg, #fca5a5 0%, #ef4444 100%)',
  '과학':   'linear-gradient(135deg, #67e8f9 0%, #0891b2 100%)',
  default:  'linear-gradient(135deg, #b8c4b8 0%, #6a8c7a 100%)',
};

const RECRUIT_STATUS = {
  RECRUITING: { label: '모집 중',   color: '#16a34a', bg: '#f0fdf4' },
  FULL:       { label: '정원 마감', color: '#d97706', bg: '#fffbeb' },
  CLOSED:     { label: '모집 종료', color: '#6B7280', bg: '#F9FAFB' },
};

const JOIN_STATUS_UI = {
  PENDING:   { label: '승인 대기 중', variant: 'secondary', disabled: true },
  APPROVED:  { label: '✓ 모임원',    variant: 'secondary', disabled: true },
  REJECTED:  { label: '가입 거절됨', variant: 'secondary', disabled: true },
  CANCELLED: { label: '가입 신청',   variant: 'primary',   disabled: false },
  EXPIRED:   { label: '가입 신청',   variant: 'primary',   disabled: false },
};

const SCHEDULE_STATUS = {
  SCHEDULED: { label: '예정',    color: '#3B82F6', bg: '#DBEAFE' },
  ONGOING:   { label: '진행 중', color: '#16a34a', bg: '#f0fdf4' },
  FINISHED:  { label: '종료',    color: '#6B7280', bg: '#F9FAFB' },
  CANCELLED: { label: '취소',    color: '#DC2626', bg: '#FEF2F2' },
};

const TABS = ['모임 소개', '일정', '가입 신청'];

export function MeetingDetailPage() {
  const { meetingId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [meeting, setMeeting] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [myJoinStatus, setMyJoinStatus] = useState(null); // null | JOIN_STATUS
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('모임 소개');

  // Sub-action states
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [approving, setApproving] = useState(null); // joinId being approved

  const isLeader = meeting && user?.id && meeting.hostId === user.id;

  useEffect(() => {
    async function load() {
      try {
        const [mRes, sRes] = await Promise.all([
          apiFetch(`/api/v1/meetings/${meetingId}`),
          apiFetch(`/api/v1/meetings/${meetingId}/schedules`),
        ]);
        if (!mRes.ok) throw new Error(`HTTP ${mRes.status}`);
        const mBody = await mRes.json();
        const sBody = await sRes.json();
        const m = mBody.data ?? mBody;
        setMeeting(m);
        const sData = sBody.data ?? sBody;
        setSchedules(sData.content ?? sData ?? []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [meetingId]);

  // Fetch join requests for leader
  useEffect(() => {
    if (!isLeader) return;
    apiFetch(`/api/v1/meetings/${meetingId}/join?joinStatus=PENDING`)
      .then((r) => r.json())
      .then((b) => { const d = b.data ?? b; setJoinRequests(d.content ?? d ?? []); })
      .catch(() => {});
  }, [isLeader, meetingId]);

  async function handleJoin() {
    setJoining(true);
    setJoinError('');
    try {
      const res = await apiFetch(`/api/v1/meetings/${meetingId}/join`, { method: 'POST', body: JSON.stringify({}) });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message || body?.message || `HTTP ${res.status}`);
      setMyJoinStatus('PENDING');
    } catch (e) {
      setJoinError(e.message);
    } finally {
      setJoining(false);
    }
  }

  async function handleApprove(joinId) {
    setApproving(joinId);
    try {
      const res = await apiFetch(`/api/v1/meetings/${meetingId}/join/${joinId}/approve`, { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setJoinRequests((prev) => prev.filter((r) => r.id !== joinId));
      setMeeting((m) => m ? { ...m, currentMemberCount: (m.currentMemberCount ?? 0) + 1 } : m);
    } catch (e) {
      alert(e.message);
    } finally {
      setApproving(null);
    }
  }

  async function handleScheduleJoin(scheduleId) {
    try {
      const res = await apiFetch(`/api/v1/meetings/${meetingId}/schedules/${scheduleId}/join`, { method: 'POST' });
      if (!res.ok) { const b = await res.json(); throw new Error(b?.message || `HTTP ${res.status}`); }
      setSchedules((prev) => prev.map((s) => s.id === scheduleId ? { ...s, joined: true } : s));
    } catch (e) {
      alert(e.message);
    }
  }

  if (loading) return <LoadingPage />;
  if (error || !meeting) return <ErrorPage error={error} onBack={() => navigate('/meetings')} />;

  const recruit = RECRUIT_STATUS[meeting.recruitStatus] ?? RECRUIT_STATUS.RECRUITING;
  const gradient = GENRE_GRADIENT[meeting.genre] ?? GENRE_GRADIENT.default;
  const fill = meeting.recruitMax ? ((meeting.currentMemberCount ?? 0) / meeting.recruitMax) * 100 : 0;
  const joinUi = myJoinStatus ? (JOIN_STATUS_UI[myJoinStatus] ?? JOIN_STATUS_UI.CANCELLED) : null;
  const canJoin = !isLeader && !myJoinStatus && meeting.recruitStatus === 'RECRUITING';

  const visibleTabs = isLeader ? TABS : TABS.slice(0, 2);

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      {/* Hero banner */}
      <div style={{ height: '240px', background: gradient, position: 'relative', display: 'flex', alignItems: 'flex-end' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.45) 100%)' }} />
        <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', width: '100%', padding: '0 32px 28px', position: 'relative', zIndex: 1 }}>
          <button onClick={() => navigate('/meetings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', fontSize: theme.font.size.sm, padding: '0 0 12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            ← 모임 목록
          </button>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                {meeting.genre && <Badge label={meeting.genre} size="sm" />}
                <span style={{ fontSize: theme.font.size.xs, fontWeight: theme.font.weight.semibold, color: recruit.color, background: recruit.bg, padding: '3px 8px', borderRadius: theme.radius.full }}>
                  {recruit.label}
                </span>
              </div>
              <h1 style={{ fontSize: '28px', fontWeight: theme.font.weight.bold, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
                {meeting.title}
              </h1>
            </div>
            {/* Join / Status button */}
            <div style={{ textAlign: 'right' }}>
              {isLeader ? (
                <span style={{ fontSize: theme.font.size.sm, fontWeight: theme.font.weight.semibold, color: theme.colors.accent, background: 'rgba(0,0,0,0.35)', padding: '6px 14px', borderRadius: theme.radius.full }}>
                  👑 모임장
                </span>
              ) : joinUi ? (
                <Button variant={joinUi.variant} disabled={joinUi.disabled}>{joinUi.label}</Button>
              ) : (
                <Button variant="primary" disabled={!canJoin || joining} onClick={handleJoin}>
                  {joining ? '신청 중...' : canJoin ? '가입 신청' : recruit.label}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {joinError && (
        <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '12px 32px 0' }}>
          <p style={{ color: '#DC2626', fontSize: theme.font.size.sm, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: theme.radius.md, padding: '10px 14px' }}>
            {joinError}
          </p>
        </div>
      )}

      {/* Tabs */}
      <div style={{ background: theme.colors.surface, borderBottom: `1px solid ${theme.colors.border}` }}>
        <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '0 32px', display: 'flex', gap: '4px' }}>
          {visibleTabs.map((t) => (
            <TabBtn key={t} label={t} active={tab === t}
              badge={t === '가입 신청' && joinRequests.length > 0 ? joinRequests.length : null}
              onClick={() => setTab(t)} />
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '36px 32px 64px' }}>
        {tab === '모임 소개' && (
          <AboutTab meeting={meeting} fill={fill} />
        )}
        {tab === '일정' && (
          <ScheduleTab
            schedules={schedules} meetingId={meetingId} isLeader={isLeader}
            myJoinStatus={myJoinStatus} showForm={showScheduleForm}
            onToggleForm={() => setShowScheduleForm((v) => !v)}
            onJoin={handleScheduleJoin}
            onScheduleCreated={(s) => { setSchedules((prev) => [s, ...prev]); setShowScheduleForm(false); }}
            onScheduleJoined={(id) => setSchedules((prev) => prev.map((s) => s.id === id ? { ...s, joined: true } : s))}
          />
        )}
        {tab === '가입 신청' && isLeader && (
          <JoinRequestTab requests={joinRequests} approving={approving} onApprove={handleApprove} />
        )}
      </div>
    </div>
  );
}

// ── Tabs content ───────────────────────────────────────────────────────────
function AboutTab({ meeting, fill }) {
  const info = [
    { label: '유형',   value: meeting.meetingType === 'REGULAR' ? '정기 모임' : '일회성 모임' },
    { label: '장소',   value: meeting.isOnline ? '🌐 온라인' : `📍 ${meeting.location ?? '-'}` },
    { label: '모집 인원', value: `${meeting.currentMemberCount ?? 0} / ${meeting.recruitMax ?? '?'}명` },
    { label: '개설일', value: meeting.createdAt ? new Date(meeting.createdAt).toLocaleDateString('ko-KR') : '-' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', alignItems: 'start' }}>
      {/* Description */}
      <div style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.xl, padding: '28px 32px', boxShadow: theme.shadow.sm }}>
        <h3 style={{ fontSize: theme.font.size.md, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '16px' }}>모임 소개</h3>
        <p style={{ fontSize: theme.font.size.base, color: theme.colors.textSecondary, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
          {meeting.description || '모임 소개가 없습니다.'}
        </p>
      </div>

      {/* Info card */}
      <div style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.xl, padding: '24px', boxShadow: theme.shadow.sm }}>
        <h3 style={{ fontSize: theme.font.size.md, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '16px' }}>모임 정보</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {info.map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>{label}</span>
              <span style={{ fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, color: theme.colors.textPrimary }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: `1px solid ${theme.colors.border}` }}>
          <div style={{ height: '6px', background: theme.colors.borderLight, borderRadius: theme.radius.full, overflow: 'hidden', marginBottom: '6px' }}>
            <div style={{ height: '100%', width: `${Math.min(fill, 100)}%`, background: theme.colors.primary, borderRadius: theme.radius.full, transition: 'width 0.6s ease' }} />
          </div>
          <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted, textAlign: 'right' }}>
            {Math.round(fill)}% 달성
          </p>
        </div>
      </div>
    </div>
  );
}

function ScheduleTab({ schedules, meetingId, isLeader, showForm, onToggleForm, onJoin, onScheduleCreated, onScheduleJoined }) {
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  return (
    <div>
      {isLeader && (
        <div style={{ marginBottom: '20px' }}>
          <Button variant="primary" onClick={onToggleForm}>
            {showForm ? '취소' : '+ 일정 추가'}
          </Button>
        </div>
      )}

      {showForm && (
        <ScheduleCreateForm meetingId={meetingId} onCreated={onScheduleCreated} onCancel={onToggleForm} />
      )}

      {schedules.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>📅</p>
          <p style={{ fontSize: theme.font.size.lg, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '6px' }}>아직 등록된 일정이 없어요</p>
          {isLeader && <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted }}>첫 번째 일정을 추가해보세요</p>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {schedules.map((s) => (
            <ScheduleRow key={s.id} schedule={s} isLeader={isLeader}
              onJoin={() => onJoin(s.id)}
              onClick={() => setSelectedSchedule(s)}
            />
          ))}
        </div>
      )}

      {selectedSchedule && (
        <ScheduleDetailModal
          schedule={selectedSchedule}
          isLeader={isLeader}
          onClose={() => setSelectedSchedule(null)}
          onJoin={async () => {
            await onJoin(selectedSchedule.id);
            setSelectedSchedule((s) => ({ ...s, joined: true }));
            if (onScheduleJoined) onScheduleJoined(selectedSchedule.id);
          }}
        />
      )}
    </div>
  );
}

function ScheduleRow({ schedule, isLeader, onJoin, onClick }) {
  const st = SCHEDULE_STATUS[schedule.status] ?? SCHEDULE_STATUS.SCHEDULED;
  const [joining, setJoining] = useState(false);

  async function handleJoin(e) {
    e.stopPropagation();
    setJoining(true);
    await onJoin();
    setJoining(false);
  }

  return (
    <div
      onClick={onClick}
      style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.lg, padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: theme.shadow.sm, cursor: 'pointer', transition: 'box-shadow 0.15s' }}
      onMouseEnter={(e) => e.currentTarget.style.boxShadow = theme.shadow.lg}
      onMouseLeave={(e) => e.currentTarget.style.boxShadow = theme.shadow.sm}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: st.color, flexShrink: 0 }} />
        <div>
          <p style={{ fontSize: theme.font.size.base, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '4px' }}>
            {schedule.scheduleNumber}회차 일정
          </p>
          {schedule.startAt && (
            <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>
              📅 {new Date(schedule.startAt).toLocaleString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
          {schedule.discussionNote && (
            <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted, marginTop: '4px', maxWidth: '480px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              💬 {schedule.discussionNote}
            </p>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: theme.font.size.xs, fontWeight: theme.font.weight.semibold, color: st.color, background: st.bg, padding: '4px 10px', borderRadius: theme.radius.full }}>
          {st.label}
        </span>
        {!isLeader && schedule.status === 'SCHEDULED' && !schedule.joined && (
          <Button variant="outline" size="sm" onClick={handleJoin} disabled={joining}>
            {joining ? '신청 중...' : '참여하기'}
          </Button>
        )}
        {schedule.joined && (
          <span style={{ fontSize: theme.font.size.xs, color: '#16a34a', fontWeight: theme.font.weight.semibold }}>✓ 참여 예정</span>
        )}
      </div>
    </div>
  );
}

function ScheduleCreateForm({ meetingId, onCreated, onCancel }) {
  const [form, setForm] = useState({ startAt: '', bookId: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.startAt) { setError('일정 시작 일시를 입력하세요.'); return; }
    setLoading(true);
    try {
      const payload = {
        startAt: form.startAt,
        ...(form.bookId.trim() && { bookId: form.bookId.trim() }),
      };
      const res = await apiFetch(`/api/v1/meetings/${meetingId}/schedules`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message || `HTTP ${res.status}`);
      onCreated(body.data ?? body);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = { width: '100%', padding: '10px 14px', fontSize: theme.font.size.base, border: `1.5px solid ${theme.colors.border}`, borderRadius: theme.radius.md, boxSizing: 'border-box', outline: 'none' };

  return (
    <form onSubmit={handleSubmit} style={{ background: theme.colors.primaryMuted, border: `1.5px solid ${theme.colors.primary}`, borderRadius: theme.radius.lg, padding: '20px 24px', marginBottom: '16px' }}>
      <p style={{ fontSize: theme.font.size.base, fontWeight: theme.font.weight.semibold, color: theme.colors.primary, marginBottom: '14px' }}>새 일정 추가</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div>
          <label style={{ display: 'block', fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, color: theme.colors.textSecondary, marginBottom: '4px' }}>
            시작 일시 <span style={{ color: '#DC2626' }}>*</span>
          </label>
          <input type="datetime-local" value={form.startAt} onChange={(e) => setForm((f) => ({ ...f, startAt: e.target.value }))} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, color: theme.colors.textSecondary, marginBottom: '4px' }}>
            도서 ID (선택)
          </label>
          <input value={form.bookId} onChange={(e) => setForm((f) => ({ ...f, bookId: e.target.value }))} placeholder="읽을 도서 ID" style={inputStyle} />
        </div>
        {error && <p style={{ color: '#DC2626', fontSize: theme.font.size.xs }}>{error}</p>}
        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>취소</Button>
          <Button type="submit" variant="primary" size="sm" disabled={loading}>{loading ? '추가 중...' : '일정 추가'}</Button>
        </div>
      </div>
    </form>
  );
}

function ScheduleDetailModal({ schedule, onClose, isLeader, onJoin }) {
  const st = SCHEDULE_STATUS[schedule.status] ?? SCHEDULE_STATUS.SCHEDULED;
  const [joining, setJoining] = useState(false);

  async function handleJoin() {
    setJoining(true);
    await onJoin();
    setJoining(false);
  }

  const rows = [
    { label: '회차',      value: `${schedule.scheduleNumber}회차` },
    { label: '상태',      value: (
      <span style={{ fontSize: theme.font.size.xs, fontWeight: theme.font.weight.semibold, color: st.color, background: st.bg, padding: '3px 10px', borderRadius: theme.radius.full }}>
        {st.label}
      </span>
    )},
    { label: '시작 일시', value: schedule.startAt ? new Date(schedule.startAt).toLocaleString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-' },
    { label: '도서 ID',   value: schedule.bookId ?? '-' },
    { label: '토론 메모', value: schedule.discussionNote ?? '-' },
    { label: '생성일',    value: schedule.createdAt ? new Date(schedule.createdAt).toLocaleString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-' },
  ];

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: theme.colors.surface, borderRadius: theme.radius.xl, padding: '32px', width: '100%', maxWidth: '480px', boxShadow: theme.shadow.lg, position: 'relative' }}
      >
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '22px', color: theme.colors.textMuted, lineHeight: 1 }}
        >
          ×
        </button>

        <p style={{ fontSize: theme.font.size.xs, color: theme.colors.accent, fontWeight: theme.font.weight.semibold, letterSpacing: '0.06em', marginBottom: '6px' }}>
          SCHEDULE DETAIL
        </p>
        <h2 style={{ fontSize: theme.font.size.xl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, marginBottom: '24px', letterSpacing: '-0.02em' }}>
          {schedule.scheduleNumber}회차 일정 상세
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {rows.map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '14px', borderBottom: `1px solid ${theme.colors.borderLight}` }}>
              <span style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted, flexShrink: 0, minWidth: '80px' }}>{label}</span>
              <span style={{ fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, color: theme.colors.textPrimary, textAlign: 'right', wordBreak: 'break-all' }}>
                {value}
              </span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '24px', display: 'flex', gap: '10px' }}>
          {!isLeader && schedule.status === 'SCHEDULED' && !schedule.joined && (
            <Button variant="primary" fullWidth disabled={joining} onClick={handleJoin}>
              {joining ? '신청 중...' : '참여하기'}
            </Button>
          )}
          {schedule.joined && (
            <div style={{ flex: 1, textAlign: 'center', padding: '10px', fontSize: theme.font.size.sm, color: '#16a34a', fontWeight: theme.font.weight.semibold }}>
              ✓ 참여 예정
            </div>
          )}
          <Button variant="secondary" fullWidth onClick={onClose}>닫기</Button>
        </div>
      </div>
    </div>
  );
}

function JoinRequestTab({ requests, approving, onApprove }) {
  if (requests.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <p style={{ fontSize: '40px', marginBottom: '12px' }}>🎉</p>
        <p style={{ fontSize: theme.font.size.lg, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary }}>대기 중인 신청이 없어요</p>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted, marginBottom: '16px' }}>
        승인 대기 중 <strong style={{ color: theme.colors.primary }}>{requests.length}명</strong>
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {requests.map((r) => (
          <div key={r.id} style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.lg, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: theme.shadow.sm }}>
            <div>
              <p style={{ fontSize: theme.font.size.base, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '2px' }}>
                {r.userNickname ?? `사용자 ${r.userId?.slice(0, 8) ?? ''}...`}
              </p>
              <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted }}>
                {r.createdAt ? new Date(r.createdAt).toLocaleDateString('ko-KR') : ''} 신청
              </p>
            </div>
            <Button variant="primary" size="sm" disabled={approving === r.id} onClick={() => onApprove(r.id)}>
              {approving === r.id ? '처리 중...' : '수락'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab button ─────────────────────────────────────────────────────────────
function TabBtn({ label, active, badge, onClick }) {
  return (
    <button onClick={onClick}
      style={{
        padding: '14px 20px', background: 'none', border: 'none',
        borderBottom: active ? `2px solid ${theme.colors.primary}` : '2px solid transparent',
        cursor: 'pointer', fontSize: theme.font.size.base,
        fontWeight: active ? theme.font.weight.semibold : theme.font.weight.regular,
        color: active ? theme.colors.primary : theme.colors.textMuted,
        display: 'flex', alignItems: 'center', gap: '6px',
        transition: 'all 0.15s ease',
      }}
    >
      {label}
      {badge != null && (
        <span style={{ fontSize: '11px', fontWeight: theme.font.weight.bold, color: '#fff', background: '#DC2626', padding: '1px 6px', borderRadius: theme.radius.full }}>
          {badge}
        </span>
      )}
    </button>
  );
}

// ── State pages ────────────────────────────────────────────────────────────
function LoadingPage() {
  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      <div style={{ height: '240px', background: theme.colors.borderLight }} />
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto', padding: '36px 32px' }}>
        {[200, 400, 300].map((w, i) => (
          <div key={i} style={{ height: '20px', width: `${w}px`, background: theme.colors.borderLight, borderRadius: theme.radius.sm, marginBottom: '12px' }} />
        ))}
      </div>
    </div>
  );
}

function ErrorPage({ error, onBack }) {
  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</p>
        <p style={{ fontSize: theme.font.size.lg, color: '#DC2626', marginBottom: '24px' }}>{error || '모임을 찾을 수 없습니다.'}</p>
        <Button variant="secondary" onClick={onBack}>목록으로</Button>
      </div>
    </div>
  );
}
