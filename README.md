# Pagely Frontend 📚

독서 모임 · 중고 도서 마켓 · TossPayments 결제 기능을 제공하는 React 18 기반 SPA 프로젝트입니다.

사용자는 독서 모임에 참여하고, 중고 도서를 거래하며, TossPayments를 통해 안전하게 결제를 진행할 수 있습니다.

# 1. 기술 스택

- **React 18** + **Vite (SWC)**
- **React Router DOM v6** — 클라이언트 사이드 라우팅
- **React Context API** — JWT 기반 인증 상태 관리
- **인라인 스타일 시스템**
  - CSS 프레임워크 없이 `src/styles/theme.js` 디자인 토큰으로 UI 일관성 유지

# 2. 실행 환경

- Node.js 18+
- 아래 백엔드 서비스 실행 필요
  - gateway
  - user
  - market
  - payment
  - book
  - meeting

# 3. 시작하기 🚀

## 3-1. 환경 변수 설정

`.env.example` 파일을 복사해 `.env` 파일을 생성한 뒤 값을 설정해주세요.

```bash
cp .env.example .env
```

| 변수              | 설명                                                       |
| ----------------- | ---------------------------------------------------------- |
| `TOSS_CLIENT_KEY` | TossPayments 클라이언트 키 (개발자센터 → 결제위젯 연동 키) |
| `API_BASE_URL`    | Gateway 서버 주소 (기본값: `http://localhost:8080`)        |

> `.env` 파일은 `.gitignore`에 포함되어 있어 Git에 커밋되지 않습니다.

## 3-2. 프로젝트 실행

```bash
npm install
npm run dev   # http://localhost:3000
npm run build # 프로덕션 빌드 (dist/)
```

# 4. 백엔드 연동 🔗

Vite Dev Server는 `/api` 요청을 `gateway-server`로 프록시합니다.

| 서비스          | 포트  |
| --------------- | ----- |
| gateway-server  | 8080  |
| user-service    | 19001 |
| market-service  | 19021 |
| payment-service | 19041 |
| book-service    | 19051 |
| meeting-service | —     |

# 5. 화면 구성 🖥️

## 5-1. 인증

| 경로      | 설명                                      |
| --------- | ----------------------------------------- |
| `/login`  | 로그인 페이지 (좌우 분할 레이아웃)        |
| `/signup` | 회원가입 페이지 (실시간 유효성 검사 포함) |

## 5-2. 홈

| 경로 | 설명                                                                       |
| ---- | -------------------------------------------------------------------------- |
| `/`  | 메인 홈 화면 — 인기 모임, AI 도서 추천, 중고 도서, 모임 참여 CTA 섹션 제공 |

## 5-3. 독서 모임 📖

| 경로                   | 설명                                    |
| ---------------------- | --------------------------------------- |
| `/meetings`            | 독서 모임 목록 조회 (페이지네이션 지원) |
| `/meetings/new`        | 독서 모임 생성                          |
| `/meetings/:meetingId` | 모임 상세 페이지                        |

### 주요 기능

- 모임 상세 탭 구성
  - **모임 소개** — 설명, 모집 정보, 진행률 바 제공
  - **일정 관리** — 일정 목록 및 상세 모달 제공
  - **가입 신청 관리** — 모임장 전용 승인 기능 지원

## 5-4. 중고 도서 마켓 📚

| 경로              | 설명                                         |
| ----------------- | -------------------------------------------- |
| `/market`         | 판매글 목록 조회 (4열 그리드 + 페이지네이션) |
| `/sale-posts/new` | 판매글 등록 (도서 검색 및 폼 검증 지원)      |
| `/sale-posts/:id` | 판매글 상세 및 구매 기능 제공                |

## 5-5. 주문 / 결제 💳

| 경로               | 설명                                |
| ------------------ | ----------------------------------- |
| `/widget/checkout` | TossPayments 결제 위젯              |
| `/widget/success`  | 결제 승인 처리 및 결과 화면         |
| `/orders`          | 내 주문 목록                        |
| `/orders/:orderId` | 주문 상세 (결제 · 취소 · 구매 확정) |

### 결제 흐름

1. 판매글 상세에서 **구매하기**
2. `POST /api/v1/orders` 호출로 주문 생성
3. TossPayments 결제 위젯 실행
4. 결제 완료 후 `/widget/success` 리다이렉트
5. `POST /api/v1/payments/confirm` 호출
6. 결제 성공/실패 결과 표시

# 6. 주요 구현 사항 ⚙️

## 6-1. 디자인 시스템

- `src/styles/theme.js`
  - 컬러, 폰트, 간격, radius, shadow 등 디자인 토큰 통합 관리

- `src/components/common/Button.jsx`
  - `primary`, `outline`, `secondary`, `ghost`, `danger` variant 지원
  - `sm`, `md`, `lg` size 및 `fullWidth` 지원

- `src/components/common/Badge.jsx`
  - 장르별 자동 색상 배지 제공

- `src/components/NavBar.jsx`
  - Sticky 헤더
  - 활성 메뉴 표시
  - 프로필 드롭다운 지원

## 6-2. 인증 처리 🔐

- 로그인 성공 시 JWT를 `localStorage.accessToken`에 저장

- `src/api/client.js`
  - 모든 요청에 `Authorization: Bearer`
  - `X-User-Id` 헤더 자동 추가

- `PrivateRoute`
  - 비인증 사용자는 `/login`으로 리다이렉트
  - 공통 레이아웃 및 NavBar 렌더링 담당
