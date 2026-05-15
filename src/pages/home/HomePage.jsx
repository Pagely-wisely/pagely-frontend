import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { theme } from '../../styles/theme';

// ── Mock data ──────────────────────────────────────────────────────────────
const POPULAR_MEETINGS = [
  {
    id: 1, genre: '문학',
    title: '88년생 책읽기 모임',
    schedule: '매주 금요일',
    location: '서울 강남구',
    current: 24, max: 30,
    gradient: 'linear-gradient(135deg, #a8d5b5 0%, #6fae89 100%)',
  },
  {
    id: 2, genre: '자기개발',
    title: '아침독서 챌린지',
    schedule: '매일 아침',
    location: '온라인',
    current: 18, max: 25,
    gradient: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
  },
  {
    id: 3, genre: '인문',
    title: '철학책 함께 읽어요',
    schedule: '일요일 오전',
    location: '온라인',
    current: 31, max: 40,
    gradient: 'linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)',
  },
  {
    id: 4, genre: '소설',
    title: '추리 소설 덕후 모임',
    schedule: '매주 토요일',
    location: '부산 해운대구',
    current: 16, max: 20,
    gradient: 'linear-gradient(135deg, #c4b5fd 0%, #7c3aed 100%)',
  },
];

const AI_BOOKS = [
  { id: 1, title: '아몬드', author: '손원평', color: '#D4C5B0' },
  { id: 2, title: '불편한 편의점', author: '김호연', color: '#B5C4B1' },
  { id: 3, title: '클루리스', author: '베로니카 헤르베르', color: '#B8C4D4' },
  { id: 4, title: '이방인', author: '알베르 카뮈', color: '#C4B8C8' },
  { id: 5, title: '미움받을 용기', author: '기시미 이치로', color: '#D4C0B0' },
];

const USED_BOOKS = [
  { id: 1, title: '아몬드', author: '손린평', price: 7200, originalPrice: 12000, discount: 40, color: '#D4C5B0' },
  { id: 2, title: '불편한 편의점', author: '김호연', price: 9500, originalPrice: 14000, discount: 32, color: '#B5C4B1' },
  { id: 3, title: '채식주의자', author: '한강', price: 8000, originalPrice: 11000, discount: 27, color: '#C4B8C8' },
  { id: 4, title: '82년생 김지영', author: '조남주', price: 8500, originalPrice: 13000, discount: 35, color: '#B8C4D4' },
];

// ── Page ───────────────────────────────────────────────────────────────────
export function HomePage() {
  const navigate = useNavigate();

  return (
    <div style={{ background: theme.colors.bg, minHeight: '100vh' }}>
      <HeroSection onMeetingClick={() => navigate('/meetings')} />
      <PopularMeetingsSection onMoreClick={() => navigate('/meetings')} />
      <MeetingCtaSection onCreateClick={() => navigate('/meetings/new')} onBrowseClick={() => navigate('/meetings')} />
      <AiBooksSection />
      <UsedBooksSection onMoreClick={() => navigate('/market')} />
      <Footer />
    </div>
  );
}

// ── Hero ───────────────────────────────────────────────────────────────────
function HeroSection({ onMeetingClick }) {
  return (
    <section
      style={{
        background: theme.colors.bg,
        padding: '72px 32px 80px',
      }}
    >
      <div
        style={{
          maxWidth: theme.spacing.container,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '64px',
          alignItems: 'center',
        }}
      >
        {/* Left: Text */}
        <div>
          <p
            style={{
              fontSize: theme.font.size.sm,
              fontWeight: theme.font.weight.semibold,
              color: theme.colors.accent,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '16px',
            }}
          >
            독서 커뮤니티 플랫폼
          </p>
          <h1
            style={{
              fontSize: theme.font.size.hero,
              fontWeight: theme.font.weight.bold,
              color: theme.colors.textPrimary,
              lineHeight: 1.25,
              marginBottom: '20px',
              letterSpacing: '-0.02em',
            }}
          >
            오늘도, 한 페이지<br />
            내일의 나를 바꿔요
          </h1>
          <p
            style={{
              fontSize: theme.font.size.md,
              color: theme.colors.textSecondary,
              lineHeight: 1.7,
              marginBottom: '36px',
            }}
          >
            독서 모임과 함께 책장을 넘기고,<br />
            더 나은 독서 습관을 만들어 보세요.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button size="lg" variant="primary" onClick={onMeetingClick}>
              모임 찾기
            </Button>
            <Button size="lg" variant="outline" onClick={() => {}}>
              도서 추천 받기
            </Button>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '40px', marginTop: '52px' }}>
            {[
              { value: '1,200+', label: '활성 모임' },
              { value: '8,500+', label: '독서 모임원' },
              { value: '32,000+', label: '독후감 작성' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p
                  style={{
                    fontSize: theme.font.size.xl,
                    fontWeight: theme.font.weight.bold,
                    color: theme.colors.primary,
                    marginBottom: '4px',
                  }}
                >
                  {value}
                </p>
                <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Book image + popular meeting card */}
        <div style={{ position: 'relative' }}>
          {/* Book image placeholder */}
          <div
            style={{
              width: '100%',
              aspectRatio: '4/3',
              borderRadius: theme.radius.xl,
              background: 'linear-gradient(145deg, #C8D5C8 0%, #DDD5C5 40%, #C8B8A0 70%, #B8A888 100%)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: theme.shadow.xl,
              position: 'relative',
            }}
          >
            {/* Decorative book icon */}
            <div
              style={{
                width: '140px',
                height: '180px',
                background: 'rgba(255,255,255,0.25)',
                borderRadius: '4px 16px 16px 4px',
                boxShadow: '8px 8px 24px rgba(0,0,0,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(4px)',
              }}
            >
              <span style={{ fontSize: '64px' }}>📖</span>
            </div>

            {/* Light overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.08) 100%)',
              }}
            />
          </div>

          {/* Popular meeting card */}
          <PopularMeetingCard />
        </div>
      </div>
    </section>
  );
}

function PopularMeetingCard() {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: '-24px',
        right: '-24px',
        background: theme.colors.surface,
        borderRadius: theme.radius.lg,
        padding: '16px 20px',
        boxShadow: theme.shadow.xl,
        minWidth: '240px',
        border: `1px solid ${theme.colors.border}`,
      }}
    >
      <p
        style={{
          fontSize: theme.font.size.xs,
          color: theme.colors.textMuted,
          fontWeight: theme.font.weight.semibold,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
      >
        이번 주 인기 모임
      </p>
      <p
        style={{
          fontSize: theme.font.size.base,
          fontWeight: theme.font.weight.semibold,
          color: theme.colors.textPrimary,
          marginBottom: '10px',
        }}
      >
        철학책 함께 읽어요
      </p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '-6px' }}>
          {['#A8D5B5', '#93C5FD', '#FDE68A', '#C4B5FD', '#FCA5A5'].map((bg, i) => (
            <div
              key={i}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: bg,
                border: `2px solid ${theme.colors.surface}`,
                marginLeft: i === 0 ? 0 : '-8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 600,
                color: '#555',
              }}
            />
          ))}
          <span
            style={{
              marginLeft: '4px',
              fontSize: theme.font.size.sm,
              color: theme.colors.textMuted,
              alignSelf: 'center',
            }}
          >
            +23
          </span>
        </div>
        <Badge label="인문" size="sm" />
      </div>
    </div>
  );
}

// ── Popular Meetings ───────────────────────────────────────────────────────
function PopularMeetingsSection({ onMoreClick }) {
  return (
    <section style={{ padding: '80px 32px', background: theme.colors.surface }}>
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto' }}>
        <SectionHeader title="지금 인기 있는 독서 모임" onMoreClick={onMoreClick} />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '20px',
            marginTop: '32px',
          }}
        >
          {POPULAR_MEETINGS.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      </div>
    </section>
  );
}

function MeetingCard({ meeting }) {
  const [hovered, setHovered] = useState(false);
  const fill = (meeting.current / meeting.max) * 100;

  return (
    <div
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
      {/* Cover */}
      <div
        style={{
          height: '140px',
          background: meeting.gradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '40px',
          position: 'relative',
        }}
      >
        📚
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
          }}
        >
          <Badge label={meeting.genre} size="sm" />
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '16px' }}>
        <p
          style={{
            fontSize: theme.font.size.base,
            fontWeight: theme.font.weight.semibold,
            color: theme.colors.textPrimary,
            marginBottom: '6px',
            lineHeight: 1.4,
          }}
        >
          {meeting.title}
        </p>
        <p style={{ fontSize: theme.font.size.sm, color: theme.colors.textMuted, marginBottom: '12px' }}>
          {meeting.schedule} · {meeting.location}
        </p>

        {/* Progress */}
        <div>
          <div
            style={{
              height: '4px',
              background: theme.colors.borderLight,
              borderRadius: theme.radius.full,
              marginBottom: '6px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${fill}%`,
                background: theme.colors.primary,
                borderRadius: theme.radius.full,
              }}
            />
          </div>
          <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted, textAlign: 'right' }}>
            {meeting.current} / {meeting.max}명
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Meeting CTA ────────────────────────────────────────────────────────────
function MeetingCtaSection({ onCreateClick, onBrowseClick }) {
  return (
    <section style={{ padding: '0 32px' }}>
      <div
        style={{
          maxWidth: theme.spacing.container,
          margin: '0 auto',
          background: theme.colors.bgDark,
          borderRadius: theme.radius.xl,
          padding: '52px 64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '40px',
        }}
      >
        <div>
          <p style={{ fontSize: theme.font.size.sm, color: theme.colors.accent, fontWeight: theme.font.weight.semibold, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
            나만의 독서 모임
          </p>
          <h2 style={{ fontSize: '28px', fontWeight: theme.font.weight.bold, color: theme.colors.textOnDark, lineHeight: 1.3, marginBottom: '12px', letterSpacing: '-0.02em' }}>
            직접 모임을 만들어보세요
          </h2>
          <p style={{ fontSize: theme.font.size.base, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7 }}>
            원하는 책, 원하는 방식으로<br />뜻이 맞는 독서인들을 모아보세요
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
          <Button variant="outline"
            style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }}
            onClick={onBrowseClick}
          >
            모임 둘러보기
          </Button>
          <Button variant="primary"
            style={{ background: theme.colors.accent, borderColor: theme.colors.accent, color: '#fff' }}
            onClick={onCreateClick}
          >
            모임 만들기
          </Button>
        </div>
      </div>
    </section>
  );
}

// ── AI Books ───────────────────────────────────────────────────────────────
function AiBooksSection() {
  return (
    <section style={{ padding: '80px 32px', background: theme.colors.bg }}>
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: theme.font.size.xl,
              fontWeight: theme.font.weight.bold,
              color: theme.colors.textPrimary,
            }}
          >
            함께 읽으면 좋은 책
          </h2>
          <span
            style={{
              fontSize: theme.font.size.xs,
              fontWeight: theme.font.weight.semibold,
              background: theme.colors.primary,
              color: theme.colors.textOnDark,
              padding: '3px 10px',
              borderRadius: theme.radius.full,
            }}
          >
            AI 추천 도서
          </span>
        </div>

        <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '8px' }}>
          {AI_BOOKS.map((book) => (
            <BookCoverCard key={book.id} book={book} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BookCoverCard({ book }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flexShrink: 0,
        width: '130px',
        cursor: 'pointer',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        transition: 'transform 0.22s ease',
      }}
    >
      <div
        style={{
          width: '130px',
          height: '180px',
          background: book.color,
          borderRadius: '4px 12px 12px 4px',
          marginBottom: '10px',
          boxShadow: hovered ? '6px 6px 20px rgba(0,0,0,0.20)' : '4px 4px 12px rgba(0,0,0,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '32px',
          transition: 'box-shadow 0.22s ease',
        }}
      >
        📕
      </div>
      <p
        style={{
          fontSize: theme.font.size.sm,
          fontWeight: theme.font.weight.semibold,
          color: theme.colors.textPrimary,
          marginBottom: '2px',
        }}
      >
        {book.title}
      </p>
      <p style={{ fontSize: theme.font.size.xs, color: theme.colors.textMuted }}>
        {book.author}
      </p>
    </div>
  );
}

// ── Used Books ─────────────────────────────────────────────────────────────
function UsedBooksSection({ onMoreClick }) {
  return (
    <section style={{ padding: '80px 32px', background: theme.colors.surface }}>
      <div style={{ maxWidth: theme.spacing.container, margin: '0 auto' }}>
        <SectionHeader title="중고 도서 추천" onMoreClick={onMoreClick} />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '20px',
            marginTop: '32px',
          }}
        >
          {USED_BOOKS.map((book) => (
            <UsedBookCard key={book.id} book={book} />
          ))}
        </div>
      </div>
    </section>
  );
}

function UsedBookCard({ book }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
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
          background: `${book.color}`,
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
            top: '12px',
            right: '12px',
            background: '#DC2626',
            color: '#fff',
            fontSize: theme.font.size.xs,
            fontWeight: theme.font.weight.bold,
            padding: '3px 8px',
            borderRadius: theme.radius.sm,
          }}
        >
          {book.discount}%
        </span>
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px 16px' }}>
        <p
          style={{
            fontSize: theme.font.size.base,
            fontWeight: theme.font.weight.semibold,
            color: theme.colors.textPrimary,
            marginBottom: '4px',
          }}
        >
          {book.title}
        </p>
        <p
          style={{
            fontSize: theme.font.size.sm,
            color: theme.colors.textMuted,
            marginBottom: '10px',
          }}
        >
          {book.author}
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px' }}>
          <span
            style={{
              fontSize: theme.font.size.md,
              fontWeight: theme.font.weight.bold,
              color: theme.colors.textPrimary,
            }}
          >
            {book.price.toLocaleString()}원
          </span>
          <span
            style={{
              fontSize: theme.font.size.sm,
              color: theme.colors.textMuted,
              textDecoration: 'line-through',
            }}
          >
            {book.originalPrice.toLocaleString()}원
          </span>
        </div>
        <Button variant="secondary" size="sm" fullWidth onClick={() => navigate('/market')}>
          구매하기
        </Button>
      </div>
    </div>
  );
}

// ── Footer ─────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      style={{
        background: theme.colors.bgDark,
        padding: '48px 32px',
        color: 'rgba(255,255,255,0.7)',
      }}
    >
      <div
        style={{
          maxWidth: theme.spacing.container,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <p
            style={{
              fontSize: theme.font.size.xl,
              fontWeight: theme.font.weight.bold,
              color: theme.colors.textOnDark,
              marginBottom: '8px',
            }}
          >
            Pagely
          </p>
          <p style={{ fontSize: theme.font.size.sm, lineHeight: 1.6 }}>
            읽고, 나누고, 순환하는 독서 생활<br />
            Pagely와 함께 시작하세요.
          </p>
        </div>
        <p style={{ fontSize: theme.font.size.sm }}>© 2025 Pagely. All rights reserved.</p>
      </div>
    </footer>
  );
}

// ── Shared ─────────────────────────────────────────────────────────────────
function SectionHeader({ title, onMoreClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <h2
        style={{
          fontSize: theme.font.size.xl,
          fontWeight: theme.font.weight.bold,
          color: theme.colors.textPrimary,
        }}
      >
        {title}
      </h2>
      <button
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onMoreClick}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: theme.font.size.sm,
          color: hovered ? theme.colors.primary : theme.colors.textMuted,
          fontWeight: theme.font.weight.medium,
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          transition: 'color 0.15s ease',
        }}
      >
        더보기 →
      </button>
    </div>
  );
}
