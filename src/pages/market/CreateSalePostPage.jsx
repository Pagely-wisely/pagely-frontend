import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../api/client';
import { Button } from '../../components/common/Button';
import { theme } from '../../styles/theme';

const CONDITION_OPTIONS = [
  { value: 'NEW',       label: '새 책 수준' },
  { value: 'LIKE_NEW',  label: '최상' },
  { value: 'GOOD',      label: '상' },
  { value: 'FAIR',      label: '중' },
  { value: 'POOR',      label: '하' },
];

const RULES = {
  bookId:      (v) => { if (!v) return '도서를 검색해서 선택해 주세요.'; },
  title:       (v) => {
    if (!v?.trim()) return '제목을 입력하세요.';
    if (v.length > 100) return '제목은 100자 이하여야 합니다.';
  },
  description: (v) => { if (!v?.trim()) return '설명을 입력하세요.'; },
  price:       (v) => {
    if (!v && v !== 0) return '가격을 입력하세요.';
    const n = Number(v);
    if (isNaN(n) || n < 1 || n > 10000000) return '1원 이상 10,000,000원 이하로 입력하세요.';
  },
  condition:   (v) => { if (!v) return '도서 상태를 선택하세요.'; },
};

function validate(form) {
  const errors = {};
  for (const [field, rule] of Object.entries(RULES)) {
    const msg = rule(form[field]);
    if (msg) errors[field] = msg;
  }
  return errors;
}

export function CreateSalePostPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ bookId: '', title: '', description: '', price: '', condition: '' });
  const [selectedBook, setSelectedBook] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (touched[name]) {
      const msg = RULES[name]?.(value);
      setErrors((prev) => ({ ...prev, [name]: msg }));
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    const msg = RULES[name]?.(value);
    setErrors((prev) => ({ ...prev, [name]: msg }));
  }

  function handleBookSelect(book) {
    setSelectedBook(book);
    const bookId = book.bookId ?? '';
    setForm((f) => ({ ...f, bookId }));
    setTouched((t) => ({ ...t, bookId: true }));
    setErrors((prev) => ({ ...prev, bookId: bookId ? undefined : RULES.bookId('') }));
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
      const res = await apiFetch('/api/v1/sale-posts', {
        method: 'POST',
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message || body?.message || `HTTP ${res.status}`);
      navigate(`/sale-posts/${(body.data ?? body).id}`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      {/* Page Header */}
      <div style={{ background: theme.colors.surface, borderBottom: `1px solid ${theme.colors.border}` }}>
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '28px 32px' }}>
          <button
            onClick={() => navigate('/market')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: theme.colors.textMuted, fontSize: theme.font.size.sm,
              fontWeight: theme.font.weight.medium, padding: 0,
              display: 'flex', alignItems: 'center', gap: '4px',
              marginBottom: '12px',
            }}
          >
            ← 중고 도서 목록
          </button>
          <h1 style={{ fontSize: theme.font.size.xxl, fontWeight: theme.font.weight.bold, color: theme.colors.textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
            판매글 등록
          </h1>
          <p style={{ fontSize: theme.font.size.base, color: theme.colors.textMuted, marginTop: '6px' }}>
            판매할 도서 정보를 입력해 주세요
          </p>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 32px 64px' }}>
        <div
          style={{
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.xl,
            padding: '36px 40px',
            boxShadow: theme.shadow.md,
          }}
        >
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Book search */}
            <div>
              <FormLabel required>도서 검색</FormLabel>
              <BookSearch selected={selectedBook} onSelect={handleBookSelect} hasError={!!errors.bookId} />
              {errors.bookId && <ErrorMsg>{errors.bookId}</ErrorMsg>}
            </div>

            <FormField label="제목" name="title" value={form.title} error={errors.title}
              onChange={handleChange} onBlur={handleBlur} placeholder="판매글 제목 (최대 100자)" required maxLength={100} />

            {/* Description */}
            <div>
              <FormLabel required>설명</FormLabel>
              <textarea
                name="description" value={form.description}
                onChange={handleChange} onBlur={handleBlur}
                placeholder="도서 상태, 구매 시기 등 상세 설명을 입력하세요"
                rows={5}
                style={{ ...inputBase(!!errors.description), resize: 'vertical', lineHeight: 1.6 }}
              />
              {errors.description && <ErrorMsg>{errors.description}</ErrorMsg>}
            </div>

            <FormField label="가격 (원)" name="price" type="number" value={form.price} error={errors.price}
              onChange={handleChange} onBlur={handleBlur} placeholder="1 ~ 10,000,000" required min={1} max={10000000} />

            {/* Condition select */}
            <div>
              <FormLabel required>도서 상태</FormLabel>
              <select
                name="condition" value={form.condition}
                onChange={handleChange} onBlur={handleBlur}
                style={{ ...inputBase(!!errors.condition), background: theme.colors.surface, cursor: 'pointer' }}
              >
                <option value="">선택하세요</option>
                {CONDITION_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              {errors.condition && <ErrorMsg>{errors.condition}</ErrorMsg>}
            </div>

            {submitError && (
              <div
                style={{
                  background: '#FEF2F2', border: '1px solid #FECACA',
                  borderRadius: theme.radius.md, padding: '12px 16px',
                  color: '#DC2626', fontSize: theme.font.size.sm,
                }}
              >
                {submitError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', paddingTop: '4px' }}>
              <Button type="button" variant="secondary" size="lg" onClick={() => navigate('/market')}>
                취소
              </Button>
              <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
                {loading ? '등록 중...' : '판매글 등록'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── BookSearch ─────────────────────────────────────────────────────────────
function BookSearch({ selected, onSelect, hasError }) {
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
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSelect(book) {
    onSelect(book);
    setQuery(''); setOpen(false); setResults([]);
  }

  if (selected?.bookId) {
    return (
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '12px 14px',
          border: `1.5px solid ${theme.colors.primary}`,
          borderRadius: theme.radius.md,
          background: theme.colors.primaryMuted,
        }}
      >
        {selected.thumbnailUrl && (
          <img src={selected.thumbnailUrl} alt="" style={{ width: '36px', height: '48px', objectFit: 'cover', borderRadius: '3px', flexShrink: 0 }} />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: theme.font.weight.semibold, fontSize: theme.font.size.base, color: theme.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '2px' }}>
            {selected.title}
          </p>
          <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>{selected.author}</p>
        </div>
        <button
          type="button" onClick={() => onSelect({ bookId: '' })}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.colors.textMuted, fontSize: '20px', lineHeight: 1, padding: '0 2px', flexShrink: 0 }}
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <input
          type="text" value={query} onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="도서 제목으로 검색하세요"
          style={inputBase(hasError)}
        />
        {searching && (
          <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: theme.colors.textMuted, fontSize: theme.font.size.sm }}>
            검색 중...
          </span>
        )}
      </div>

      {open && results.length > 0 && (
        <ul
          style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
            background: theme.colors.surface, border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.md, boxShadow: theme.shadow.lg,
            margin: 0, padding: 0, listStyle: 'none', zIndex: 50,
            maxHeight: '280px', overflowY: 'auto',
          }}
        >
          {results.map((book) => (
            <SearchResultItem key={book.bookId} book={book} onSelect={handleSelect} />
          ))}
        </ul>
      )}

      {open && !searching && results.length === 0 && query.trim() && (
        <div
          style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
            background: theme.colors.surface, border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.md, padding: '20px',
            textAlign: 'center', color: theme.colors.textMuted,
            fontSize: theme.font.size.sm, zIndex: 50,
          }}
        >
          검색 결과가 없습니다.
        </div>
      )}
    </div>
  );
}

function SearchResultItem({ book, onSelect }) {
  const [hovered, setHovered] = useState(false);
  return (
    <li
      onMouseDown={() => onSelect(book)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '10px 14px', cursor: 'pointer',
        background: hovered ? theme.colors.bg : 'transparent',
        borderBottom: `1px solid ${theme.colors.borderLight}`,
        transition: 'background 0.12s',
      }}
    >
      {book.thumbnailUrl && (
        <img src={book.thumbnailUrl} alt="" style={{ width: '32px', height: '44px', objectFit: 'cover', borderRadius: '2px', flexShrink: 0 }} />
      )}
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: theme.font.size.sm, fontWeight: theme.font.weight.medium, color: theme.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {book.title}
        </p>
        <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted, marginTop: '2px' }}>
          {book.author}{book.publisher ? ` · ${book.publisher}` : ''}
        </p>
      </div>
    </li>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────
function FormLabel({ children, required }) {
  return (
    <label style={{ display: 'block', fontSize: theme.font.size.sm, fontWeight: theme.font.weight.semibold, marginBottom: '8px', color: theme.colors.textSecondary }}>
      {children}
      {required && <span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>}
    </label>
  );
}

function ErrorMsg({ children }) {
  return <p style={{ color: '#DC2626', fontSize: theme.font.size.xs, marginTop: '6px', marginBottom: 0 }}>{children}</p>;
}

function FormField({ label, name, type = 'text', value, error, onChange, onBlur, placeholder, required, maxLength, min, max }) {
  return (
    <div>
      <FormLabel required={required}>{label}</FormLabel>
      <input
        name={name} type={type} value={value}
        onChange={onChange} onBlur={onBlur}
        placeholder={placeholder} maxLength={maxLength} min={min} max={max}
        style={inputBase(!!error)}
      />
      {error && <ErrorMsg>{error}</ErrorMsg>}
    </div>
  );
}

const inputBase = (hasError) => ({
  width: '100%',
  padding: '11px 14px',
  fontSize: theme.font.size.base,
  border: `1.5px solid ${hasError ? '#DC2626' : theme.colors.border}`,
  borderRadius: theme.radius.md,
  boxSizing: 'border-box',
  outline: 'none',
  color: theme.colors.textPrimary,
  background: theme.colors.surface,
  transition: 'border-color 0.15s',
});
