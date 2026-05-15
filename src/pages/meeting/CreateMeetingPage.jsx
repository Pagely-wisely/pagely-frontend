import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

// ── 서버 enum 값 ────────────────────────────────────────────────────────────
const MEETING_TYPES = [
  { value: 'REGULAR', label: '정기 모임',   emoji: '🔄', desc: '정해진 주기로 반복 진행' },
  { value: 'ONES',    label: '일회성 모임', emoji: '⭐', desc: '단 한 번의 특별한 만남' },
];

const FREE_PAID_OPTIONS = [
  { value: false, label: '무료' },
  { value: true,  label: '유료' },
];

const READING_LEVELS = [
  { value: 'BEGINNER',  label: '입문' },
  { value: 'NORMAL',    label: '중급' },
  { value: 'ADVANCED',  label: '고급' },
];

const RECRUIT_RATES = [
  { value: 'ONCE',     label: '일회성' },
  { value: 'WEEKLY',   label: '매주' },
  { value: 'BIWEEKLY', label: '격주' },
  { value: 'MONTHLY',  label: '매월' },
];

// ── 유효성 검사 ────────────────────────────────────────────────────────────
const RULES = {
  title:          (v) => { if (!v?.trim()) return '모임 이름을 입력하세요.'; if (v.length > 100) return '100자 이하로 입력하세요.'; },
  meetingType:    (v) => { if (!v) return '모임 유형을 선택하세요.'; },
  recruitMax:     (v) => { const n = Number(v); if (!v) return '최대 인원을 입력하세요.'; if (isNaN(n) || n < 2 || n > 100) return '2명 이상 100명 이하로 입력하세요.'; },
  readingLevel:   (v) => { if (!v) return '난이도를 선택하세요.'; },
  recruitRate:    (v) => { if (!v) return '모임 주기를 선택하세요.'; },
  recruitStartAt: (v) => { if (!v) return '모집 시작일을 선택하세요.'; },
  recruitEndAt:   (v, form) => {
    if (!v) return '모집 마감일을 선택하세요.';
    if (form?.recruitStartAt && v <= form.recruitStartAt) return '마감일은 시작일 이후여야 합니다.';
  },
};

function validate(form) {
  const errors = {};
  for (const [k, rule] of Object.entries(RULES)) {
    const msg = rule(form[k], form);
    if (msg) errors[k] = msg;
  }
  return errors;
}

// ── Page ───────────────────────────────────────────────────────────────────
export function CreateMeetingPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', meetingType: 'REGULAR', freePaid: false,
    recruitMax: '', recruitStartAt: '', recruitEndAt: '',
    readingLevel: '', recruitRate: '', bookId: '', ruleMemo: '',
    scheduleStartAt: '', discussionNote: '',
  });
  const [selectedBook, setSelectedBook] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (touched[key]) {
      const msg = RULES[key]?.(value, { ...form, [key]: value });
      setErrors((prev) => ({ ...prev, [key]: msg }));
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    set(name, value);
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    const msg = RULES[name]?.(value, form);
    setErrors((prev) => ({ ...prev, [name]: msg }));
  }

  function handleBookSelect(book) {
    setSelectedBook(book);
    set('bookId', book.bookId ?? '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const allTouched = Object.fromEntries(Object.keys(RULES).map((k) => [k, true]));
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    setSubmitError('');
    setLoading(true);
    try {
      const payload = {
        title:          form.title.trim(),
        meetingType:    form.meetingType,
        freePaid:       form.freePaid,
        recruitMax:     Number(form.recruitMax),
        readingLevel:   form.readingLevel,
        recruitRate:    form.recruitRate,
        recruitStartAt: form.recruitStartAt,
        recruitEndAt:   form.recruitEndAt,
        ...(form.description.trim()    && { description: form.description.trim() }),
        ...(form.bookId                && { bookId: form.bookId }),
        ...(form.ruleMemo.trim()       && { ruleMemo: form.ruleMemo.trim() }),
        ...(form.scheduleStartAt       && { scheduleStartAt: form.scheduleStartAt }),
        ...(form.discussionNote.trim() && { discussionNote: form.discussionNote.trim() }),
      };
      const res = await apiFetch('/api/v1/meetings', { method: 'POST', body: JSON.stringify(payload) });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message || body?.message || `HTTP ${res.status}`);
      navigate(`/meetings/${(body.data ?? body).id}`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: theme.colors.surface, borderBottom: `1px solid ${theme.colors.border}` }}>
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '28px 32px' }}>
          <button onClick={() => navigate('/meetings')} style={backBtnStyle}>← 모임 목록</button>
          <h1 style={{ fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
            모임 만들기
          </h1>
          <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginTop: '6px' }}>
            독서 모임을 만들고 멤버를 모집해보세요
          </p>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 32px 64px' }}>
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* 기본 정보 */}
          <FormCard title="기본 정보">
            <FormField label="모임 이름" error={errors.title} required>
              <input name="title" value={form.title} onChange={handleChange} onBlur={handleBlur}
                placeholder="예: 철학책 함께 읽어요" maxLength={100} style={inputBase(!!errors.title)} />
            </FormField>
            <FormField label="모임 소개 (선택)">
              <textarea name="description" value={form.description} onChange={handleChange}
                placeholder="어떤 책을 읽을지, 어떤 분들과 함께하고 싶은지 소개해주세요." rows={4} maxLength={200}
                style={{ ...inputBase(false), resize: 'vertical', lineHeight: 1.6 }} />
            </FormField>
          </FormCard>

          {/* 모임 유형 */}
          <FormCard title="모임 유형">
            <FormField label="진행 방식" error={errors.meetingType} required>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {MEETING_TYPES.map(({ value, label, emoji, desc }) => (
                  <TypeCard key={value} emoji={emoji} label={label} desc={desc}
                    active={form.meetingType === value} onClick={() => set('meetingType', value)} />
                ))}
              </div>
            </FormField>
            <FormField label="모임 주기" error={errors.recruitRate} required>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {RECRUIT_RATES.map(({ value, label }) => (
                  <ToggleChip key={value} label={label} active={form.recruitRate === value} onClick={() => set('recruitRate', value)} />
                ))}
              </div>
            </FormField>
            <FormField label="참가비">
              <div style={{ display: 'flex', gap: '8px' }}>
                {FREE_PAID_OPTIONS.map(({ value, label }) => (
                  <ToggleChip key={String(value)} label={label} active={form.freePaid === value} onClick={() => set('freePaid', value)} />
                ))}
              </div>
            </FormField>
          </FormCard>

          {/* 모집 정보 */}
          <FormCard title="모집 정보">
            <FormField label="최대 인원" error={errors.recruitMax} required>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input name="recruitMax" type="number" value={form.recruitMax} onChange={handleChange} onBlur={handleBlur}
                  placeholder="예: 20" min={2} max={100} style={{ ...inputBase(!!errors.recruitMax), maxWidth: '160px' }} />
                <span style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>명 (2~100)</span>
              </div>
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <FormField label="모집 시작일" error={errors.recruitStartAt} required>
                <input name="recruitStartAt" type="datetime-local" value={form.recruitStartAt}
                  onChange={handleChange} onBlur={handleBlur} style={inputBase(!!errors.recruitStartAt)} />
              </FormField>
              <FormField label="모집 마감일" error={errors.recruitEndAt} required>
                <input name="recruitEndAt" type="datetime-local" value={form.recruitEndAt}
                  onChange={handleChange} onBlur={handleBlur} style={inputBase(!!errors.recruitEndAt)} />
              </FormField>
            </div>
            <FormField label="독서 난이도" error={errors.readingLevel} required>
              <div style={{ display: 'flex', gap: '8px' }}>
                {READING_LEVELS.map(({ value, label }) => (
                  <ToggleChip key={value} label={label} active={form.readingLevel === value}
                    onClick={() => set('readingLevel', value)} />
                ))}
              </div>
            </FormField>
          </FormCard>

          {/* 일정 & 도서 */}
          <FormCard title="일정 & 도서">
            <FormField label="모임 시작 일시 (선택)">
              <input name="scheduleStartAt" type="datetime-local" value={form.scheduleStartAt}
                onChange={handleChange} style={inputBase(false)} />
            </FormField>
            {form.meetingType === 'ONES' && (
              <FormField label="토론 메모 (선택)">
                <textarea name="discussionNote" value={form.discussionNote} onChange={handleChange}
                  placeholder="일회성 모임의 토론 주제나 논의 내용을 미리 적어주세요." rows={3}
                  style={{ ...inputBase(false), resize: 'vertical', lineHeight: 1.6 }} />
              </FormField>
            )}
            <FormField label="읽을 도서 (선택)">
              <BookSearch selected={selectedBook} onSelect={handleBookSelect} />
            </FormField>
          </FormCard>

          {/* 규칙 */}
          <FormCard title="모임 규칙 (선택)">
            <FormField label="규칙 메모">
              <textarea name="ruleMemo" value={form.ruleMemo} onChange={handleChange}
                placeholder="모임 규칙이나 참여 시 유의사항을 적어주세요." rows={3}
                style={{ ...inputBase(false), resize: 'vertical', lineHeight: 1.6 }} />
            </FormField>
          </FormCard>

          {submitError && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: theme.radius.md, padding: '12px 16px', color: '#DC2626', fontSize: theme.font.size.sm }}>
              {submitError}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', paddingTop: '4px' }}>
            <Button type="button" variant="secondary" size="lg" onClick={() => navigate('/meetings')}>취소</Button>
            <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
              {loading ? '생성 중...' : '모임 만들기'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── BookSearch ─────────────────────────────────────────────────────────────
function BookSearch({ selected, onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); setOpen(false); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiFetch(`/api/v1/books/search?query=${encodeURIComponent(query)}&queryType=Title&page=0&size=8`);
        const body = await res.json();
        const pageData = body.data ?? body;
        setResults(pageData.content ?? []);
        setOpen(true);
      } catch { setResults([]); }
      finally { setSearching(false); }
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  useEffect(() => {
    function handleClick(e) { if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (selected?.bookId) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', border: `1.5px solid ${theme.colors.primary}`, borderRadius: theme.radius.md, background: theme.colors.primaryMuted }}>
        {selected.thumbnailUrl && <img src={selected.thumbnailUrl} alt="" style={{ width: '36px', height: '48px', objectFit: 'cover', borderRadius: '3px', flexShrink: 0 }} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: theme.font.weight.semibold, fontSize: theme.font.size.base, color: theme.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '2px' }}>{selected.title}</p>
          <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>{selected.author}</p>
        </div>
        <button type="button" onClick={() => onSelect({ bookId: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.colors.textMuted, fontSize: '20px', lineHeight: 1 }}>×</button>
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="도서 제목으로 검색하세요" style={inputBase(false)} />
        {searching && <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: theme.colors.textMuted, fontSize: theme.font.size.sm }}>검색 중...</span>}
      </div>
      {open && results.length > 0 && (
        <ul style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.md, boxShadow: theme.shadow.lg, margin: 0, padding: 0, listStyle: 'none', zIndex: 50, maxHeight: '240px', overflowY: 'auto' }}>
          {results.map((book) => <BookResultItem key={book.bookId} book={book} onSelect={(b) => { onSelect(b); setQuery(''); setOpen(false); setResults([]); }} />)}
        </ul>
      )}
      {open && !searching && results.length === 0 && query.trim() && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.md, padding: '16px', textAlign: 'center', color: theme.colors.textMuted, fontSize: theme.font.size.sm, zIndex: 50 }}>
          검색 결과가 없습니다.
        </div>
      )}
    </div>
  );
}

function BookResultItem({ book, onSelect }) {
  const [hovered, setHovered] = useState(false);
  return (
    <li onMouseDown={() => onSelect(book)} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', cursor: 'pointer', background: hovered ? theme.colors.bg : 'transparent', borderBottom: `1px solid ${theme.colors.borderLight}` }}>
      {book.thumbnailUrl && <img src={book.thumbnailUrl} alt="" style={{ width: '32px', height: '44px', objectFit: 'cover', borderRadius: '2px', flexShrink: 0 }} />}
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, color: theme.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{book.title}</p>
        <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted, marginTop: '2px' }}>{book.author}{book.publisher ? ` · ${book.publisher}` : ''}</p>
      </div>
    </li>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────
function FormCard({ title, children }) {
  return (
    <div style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}`, borderRadius: theme.radius.xl, padding: '28px 32px', boxShadow: theme.shadow.sm }}>
      <h3 style={{ fontSize: theme.font.size.md, fontWeight: theme.font.weight.semibold, color: theme.colors.textPrimary, marginBottom: '20px' }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</div>
    </div>
  );
}

function FormField({ label, error, required, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: theme.font.size.sm, fontWeight: theme.font.weight.semibold, color: theme.colors.textSecondary, marginBottom: '8px' }}>
        {label}{required && <span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>}
      </label>
      {children}
      {error && <p style={{ color: '#DC2626', fontSize: theme.font.size.xs, marginTop: '6px' }}>{error}</p>}
    </div>
  );
}

function TypeCard({ emoji, label, desc, active, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{ padding: '16px', borderRadius: theme.radius.lg, textAlign: 'left', cursor: 'pointer', border: `2px solid ${active ? theme.colors.primary : theme.colors.border}`, background: active ? theme.colors.primaryMuted : theme.colors.surface, transition: 'all 0.15s ease' }}>
      <span style={{ fontSize: '22px', display: 'block', marginBottom: '8px' }}>{emoji}</span>
      <p style={{ fontSize: theme.font.size.base, fontWeight: theme.font.weight.semibold, color: active ? theme.colors.primary : theme.colors.textPrimary, marginBottom: '3px' }}>{label}</p>
      <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted }}>{desc}</p>
    </button>
  );
}

function ToggleChip({ label, active, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{ padding: '7px 18px', borderRadius: theme.radius.full, cursor: 'pointer', border: `1.5px solid ${active ? theme.colors.primary : theme.colors.border}`, background: active ? theme.colors.primary : theme.colors.surface, color: active ? theme.colors.textOnDark : theme.colors.textSecondary, fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, transition: 'all 0.15s ease' }}>
      {label}
    </button>
  );
}

const backBtnStyle = { background: 'none', border: 'none', cursor: 'pointer', color: theme.colors.textMuted, fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, padding: '0 0 12px', display: 'flex', alignItems: 'center', gap: '4px' };

const inputBase = (hasError) => ({ width: '100%', padding: '11px 14px', fontSize: theme.font.size.base, border: `1.5px solid ${hasError ? '#DC2626' : theme.colors.border}`, borderRadius: theme.radius.md, boxSizing: 'border-box', outline: 'none', color: theme.colors.textPrimary, background: theme.colors.surface, transition: 'border-color 0.15s' });
