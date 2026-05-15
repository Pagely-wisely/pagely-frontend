# MVP 시나리오

---

## 1. 모임장 — 정기 모임 생성 및 일정 진행 [`홍길동`]

### 인증 / 유저

| 기능 | 엔드포인트 |
|------|-----------|
| 회원가입 | `POST /api/v1/users` |
| 로그인 | `POST /api/v1/auth/token` |

### 모임

| 기능 | 엔드포인트 | 비고 |
|------|-----------|------|
| 정기 모임 생성 | `POST /api/v1/meetings` | |
| 가입 신청 조회 | `GET /api/v1/meetings/{meetingId}/join` | |
| 가입 신청 수락 | `POST /api/v1/meetings/{meetingId}/join/{joinId}/approve` | |
| 일정 생성 | `POST /api/v1/meetings/{meetingId}/schedules` | 해당 회차 읽을 도서 함께 등록 |
| 일정 상태 변경 | `PATCH /api/v1/meetings/{meetingId}/schedules/{scheduleId}/status` | API 수동 변경 또는 설정 시간에 자동 변경 |
| 출석부 조회 | `GET /api/v1/meetings/{meetingId}/schedules/{scheduleId}/attendances` | |
| 출석 상태 변경 | `PATCH /api/v1/meetings/{meetingId}/schedules/{scheduleId}/attendances` | 출석 / 지각 / 결석 |
| 일정 종료 | `PATCH /api/v1/meetings/{meetingId}/schedules/{scheduleId}/status` | 종료 시 미출석자 자동 결석 처리 |

**출석 패널티**
- 지각 3회 → 경고 1회
- 결석 1회 → 경고 1회

---

## 2. 모임원 — 모임 가입 및 일정 참여, 책 판매 [`김길동`]

### 모임

| 기능 | 엔드포인트 | 비고 |
|------|-----------|------|
| 회원가입 / 로그인 | `POST /api/v1/users`, `POST /api/v1/auth/token` | |
| 모임 목록 조회 | `GET /api/v1/meetings` | 일회성 / 정기 모임 |
| 모임 가입 신청 | `POST /api/v1/meetings/{meetingId}/join` | |
| 모임 일정 조회 | `GET /api/v1/meetings/{meetingId}/schedules` | |
| 모임 일정 상세 조회 | `GET /api/v1/meetings/{meetingId}/schedules/{scheduleId}` | |
| 모임 일정 참여 등록 | `POST /api/v1/meetings/{meetingId}/schedules/{scheduleId}/join` | 출석부 자동 등록 |
| 독후감 작성 | `POST /api/v1/reports` | 일정 시작 전 작성 |
| 내 출석부 조회 | `GET /api/v1/meetings/{meetingId}/attendances/me` | 지각 / 결석 / 경고 현황 포함 |

### 책 판매

| 기능 | 엔드포인트 |
|------|-----------|
| 판매할 책 검색 | `GET /api/v1/books/search?query={query}&queryType={type}` |
| 책 판매글 등록 | `POST /api/v1/sale-posts` |
| 운송장 번호 등록 | `POST /api/v1/orders/{orderId}/tracking` |

---

## 3. 구매자 — 책 구매 [`박중고`]

| 기능 | 엔드포인트 |
|------|-----------|
| 회원가입 / 로그인 | `POST /api/v1/users`, `POST /api/v1/auth/token` |
| 판매글 목록 조회 | `GET /api/v1/sale-posts` |
| 판매글 상세 조회 | `GET /api/v1/sale-posts/{salePostId}` |
| 구매 요청 (주문 생성) | `POST /api/v1/orders` |
| 결제 요청 | TossPayments 위젯 (클라이언트) |
| 결제 승인 | `POST /api/v1/payments/{paymentId}/confirm` |
| 구매 확정 | `POST /api/v1/orders/{orderId}/confirm` |

---

## 4. 주요 시나리오 외

### 관리자 — 유저 관리

| 기능 | 비고 |
|------|------|
| 회원가입 / 로그인 | |
| 회원 목록 조회 | |
| 닉네임 변경 | 30일 이내 수정 제한 미적용 |
| 유저 정지 | 정지된 사용자는 로그인 불가 |

### 도서 — 좋아요 등록

| 기능 | 비고 |
|------|------|
| 도서 검색 | 검색 이벤트 발행 (추천용) / 목록에 좋아요·독후감 수 표시 |
| 도서 상세 조회 | 상세 조회 이벤트 발행 (추천용) |
| 도서 좋아요 등록 | 좋아요 이벤트 발행 / 유저-도서 상호작용 정보 저장 |

### 독후감 — 작성 및 조회

| 기능 | 비고 |
|------|------|
| 도서 검색 | |
| 독후감 작성 | 도서 추천 및 독후감 요약 이벤트 발행 |
| 독후감 목록 조회 | 필터 없음: 내가 볼 수 있는 전체 독후감 (최신순) |

**독후감 공개 범위 필터**

| 값 | 범위 |
|----|------|
| `PUBLIC` | 전체 공개 |
| `PRIVATE` | 본인만 |
| `MEETING` | 가입된 모임 / 회차 |

### AI

| 기능 | 호출 시점 |
|------|----------|
| 독후감 기반 도서 요약 | 도서 상세 조회 시 |
| 개인화 도서 추천 | 책 검색 전 랜딩 시 |
