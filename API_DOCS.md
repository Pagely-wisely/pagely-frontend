# API 문서 (Pagely Microservices)

게이트웨이(`localhost:8080`)를 통해 모든 `/api/**` 요청이 라우팅됩니다.  
서비스 간 내부 통신은 `/internal/**` 경로를 사용합니다.

---

## 서비스 포트 목록

| 서비스 | 포트 |
|--------|------|
| gateway-server | 8080 |
| user-service | 19001 |
| meeting-service | 19011 |
| ai-service | 19021 |
| market-service | 19031 |
| payment-service | 19041 |
| book-service | 19051 |
| report-service | 19061 |
| auth-service | 19091 |

---

## 인증 / 유저 (user-service · auth-service)

### 인증

| 메서드 | 경로 | 설명 | 인증 |
|--------|------|------|------|
| `POST` | `/api/v1/auth/token` | 로그인 (JWT 발급) | 불필요 |

**`POST /api/v1/auth/token` 요청 바디**
```json
{ "loginId": "", "password": "" }
```

---

### 유저

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/users` | 회원가입 | 불필요 |
| `GET` | `/api/v1/users/me` | 내 정보 조회 | 로그인 |
| `PATCH` | `/api/v1/users/me` | 내 프로필 수정 | 로그인 |
| `GET` | `/api/v1/users` | 회원 목록 조회 | MASTER |
| `GET` | `/api/v1/users/{userId}` | 특정 회원 조회 | MASTER |
| `PATCH` | `/api/v1/users/{userId}` | 회원 정보 수정 (닉네임·정지) | MASTER |

> **관리자 전용 규칙**: 30일 이내 닉네임 수정 제한 미적용 / 정지된 사용자는 로그인 불가

---

## 도서 (book-service)

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `GET` | `/api/v1/books/search` | 도서 검색 | 로그인 |
| `GET` | `/api/v1/books/{bookId}` | 도서 상세 조회 | 로그인 |
| `POST` | `/api/v1/books/{bookId}/like` | 도서 좋아요 등록 | 로그인 |
| `DELETE` | `/api/v1/books/{bookId}/like` | 도서 좋아요 취소 | 로그인 |

**`GET /api/v1/books/search` 쿼리 파라미터**

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| `query` | String | (필수) | 검색어 |
| `queryType` | String | `Title` | 검색 유형 |
| `page` | int | `0` | 페이지 번호 |
| `size` | int | `10` | 페이지 크기 |

> 도서 검색·상세 조회·좋아요 시 AI 추천용 이벤트 자동 발행

---

## 모임 (meeting-service)

### 모임 기본

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/meetings` | 모임 생성 | 로그인 |
| `GET` | `/api/v1/meetings` | 모임 목록 조회 (페이지) | 로그인 |
| `GET` | `/api/v1/meetings/{meetingId}` | 모임 상세 조회 | 로그인 |

---

### 가입

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/meetings/{meetingId}/join` | 모임 가입 신청 | 로그인 |
| `GET` | `/api/v1/meetings/{meetingId}/join` | 가입 신청 목록 조회 | 로그인 (모임장) |
| `POST` | `/api/v1/meetings/{meetingId}/join/{joinId}/approve` | 가입 신청 수락 | 로그인 (모임장) |

**`GET /api/v1/meetings/{meetingId}/join` 쿼리 파라미터**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `joinStatus` | MeetingJoinStatus | 필터 (선택) |

---

### 일정

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/meetings/{meetingId}/schedules` | 일정 생성 (도서 등록 포함) | 로그인 (모임장) |
| `GET` | `/api/v1/meetings/{meetingId}/schedules` | 일정 목록 조회 | 로그인 |
| `GET` | `/api/v1/meetings/{meetingId}/schedules/{scheduleId}` | 일정 상세 조회 | 로그인 |
| `POST` | `/api/v1/meetings/{meetingId}/schedules/{scheduleId}/join` | 일정 참여 등록 | 로그인 |
| `PATCH` | `/api/v1/meetings/{meetingId}/schedules/{scheduleId}/status` | 일정 상태 변경 | 로그인 (모임장) |

**일정 상태 전이**

```
SCHEDULED → ONGOING → FINISHED
SCHEDULED → CANCELLED
```

---

### 출석

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `GET` | `/api/v1/meetings/{meetingId}/schedules/{scheduleId}/attendances` | 출석부 조회 | 로그인 (모임장) |
| `PATCH` | `/api/v1/meetings/{meetingId}/schedules/{scheduleId}/attendances` | 출석 상태 변경 | 로그인 (모임장) |
| `GET` | `/api/v1/meetings/{meetingId}/attendances/me` | 내 출석 현황 조회 | 로그인 |

> - 출석 상태 변경은 일정이 `ONGOING`일 때만 가능  
> - 일정 종료 시 `PENDING` 상태 참석자 자동 `ABSENT` 처리  
> - 지각 3회 → 경고 1회 / 결석 1회 → 경고 1회

---

## 마켓 (market-service)

### 판매글

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/sale-posts` | 판매글 등록 | 로그인 |
| `GET` | `/api/v1/sale-posts` | 판매글 목록 조회 | 로그인 |
| `GET` | `/api/v1/sale-posts/{salePostId}` | 판매글 상세 조회 | 로그인 |

**`GET /api/v1/sale-posts` 쿼리 파라미터**

| 파라미터 | 타입 | 기본값 |
|----------|------|--------|
| `page` | int | `0` |
| `size` | int | `10` |

---

### 주문

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/orders` | 주문 생성 | 로그인 |
| `GET` | `/api/v1/orders/{orderId}` | 주문 상세 조회 | 로그인 |
| `POST` | `/api/v1/orders/{orderId}/tracking` | 운송장 번호 등록 | 로그인 (판매자) |
| `POST` | `/api/v1/orders/{orderId}/confirm` | 구매 확정 | 로그인 (구매자) |
| `POST` | `/api/v1/orders/{orderId}/cancel` | 주문 취소 | 로그인 |

---

## 결제 (payment-service)

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/payments/confirm` | 결제 승인 (TossPayments) | 로그인 |

**결제 흐름**
```
주문 생성(POST /orders) → TossPayments 위젯 결제 → 결제 승인(POST /payments/confirm) → 구매 확정(POST /orders/{id}/confirm)
```

---

## 독후감 (report-service)

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `POST` | `/api/v1/reports` | 독후감 작성 | 로그인 |
| `GET` | `/api/v1/reports` | 독후감 목록 조회 | 로그인 |

**`GET /api/v1/reports` 쿼리 파라미터**

| 파라미터 | 타입 | 기본값 | 설명 |
|----------|------|--------|------|
| `readScope` | ReadScope | (전체) | `PUBLIC` / `PRIVATE` / `MEETING` |
| `page` | int | `0` | |
| `size` | int | `10` | |

> 독후감 작성 시 AI 요약·추천용 이벤트 자동 발행

---

## AI (ai-service)

| 메서드 | 경로 | 설명 | 권한 |
|--------|------|------|------|
| `GET` | `/api/v1/ai/{bookId}/report-statistics` | 도서 독후감 요약 조회 | 로그인 |
| `GET` | `/api/v1/ai/recommend/book/{userId}` | 개인화 도서 추천 | 로그인 |

> - `/report-statistics` : 도서 상세 조회 시 함께 호출  
> - `/recommend/book` : 책 검색 전 랜딩 시 호출

---

## 내부 API (서비스 간 통신)

> 게이트웨이를 거치지 않고 서비스 간 직접 호출. 프론트에서 직접 호출하지 않음.

| 서비스 | 메서드 | 경로 | 설명 |
|--------|--------|------|------|
| book-service | `GET` | `/internal/books/{bookId}` | 도서 조회 또는 생성 |
| book-service | `POST` | `/internal/books/generator` | 도서 일괄 생성 (MASTER) |
| meeting-service | `GET` | `/internal/meetings/access/readable` | 유저가 접근 가능한 모임 조회 |
| user-service | `GET` | `/internal/users/{userId}` | 유저 프로필 조회 |
| user-service | `GET` | `/internal/users/batch` | 유저 목록 일괄 조회 |
| user-service | `GET` | `/internal/users` | 유저 검색 (조건) |
