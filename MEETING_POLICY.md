# 모임 서비스 정책 (Meeting Service Policy)

---

## 1. 가입 (Meeting Join)

### 상태 정의

| 상태 | 설명 |
|------|------|
| `PENDING` | 승인 대기 |
| `APPROVED` | 승인 완료 |
| `REJECTED` | 가입 거절 |
| `CANCELLED` | 신청 취소 |
| `EXPIRED` | 만료 |

### 가입 신청 정책

- 모임 모집 상태가 `RECRUITING`일 때만 신청 가능
- 모집 상태가 `CLOSED` 또는 `FULL`이면 신청 불가
- `REJECTED`된 유저는 **재신청 영구 불가**
- 멤버 상태가 `REMOVED` 또는 `EXPELLED`이면 신청 불가

### 상태 전이

| 현재 상태 | 변경 가능 상태 |
|-----------|----------------|
| `PENDING` | `APPROVED`, `REJECTED`, `CANCELLED` |
| `APPROVED` | ❌ 변경 불가 |
| `REJECTED` | ❌ 재신청 불가 |
| `CANCELLED` | 재신청 가능 |
| `EXPIRED` | 재신청 가능 |

---

## 2. 모집 상태 (Recruit Status)

### 상태 정의

| 상태 | 설명 |
|------|------|
| `RECRUITING` | 모집 중 |
| `FULL` | 정원 마감 |
| `CLOSED` | 모집 종료 |

### 정책

- `ACTIVE` 멤버 수가 `recruit_max` 도달 시 → `FULL` 자동 전환
- 모집 기간 종료 시 → `CLOSED` 전환

---

## 3. 모임 상태 (Meeting Status)

### 상태 정의

- `UPCOMING`
- `IN_PROGRESS`
- `COMPLETED`
- `CANCELLED`

### 정책

- 모임 관련 모든 변경은 `UPCOMING` 또는 `IN_PROGRESS` 상태일 때만 가능

---

## 4. 일정 (Schedule)

### 상태 정의

- `SCHEDULED`
- `ONGOING`
- `FINISHED`
- `CANCELLED`

### 권한 정책

- 일정 생성: 모임장만 가능
- 일정 상태 변경: 모임장만 가능
- (추후) 일정 생성자가 권한을 갖도록 변경 예정

### 상태 전이

| 현재 상태 | 변경 가능 상태 |
|-----------|----------------|
| `SCHEDULED` | `ONGOING`, `CANCELLED` |
| `ONGOING` | `FINISHED` |
| `FINISHED` | ❌ 변경 불가 |
| `CANCELLED` | ❌ 변경 불가 |

### 금지 전이

- `SCHEDULED → FINISHED` ❌
- `ONGOING → SCHEDULED` ❌
- `ONGOING → CANCELLED` ❌
- `FINISHED → ANY` ❌
- `CANCELLED → ANY` ❌

---

## 5. 일정 참석 (Attendance Join)

### 정책

- 멤버 상태가 `ACTIVE`일 때만 참석 가능

---

## 6. 출석 (Attendance)

### 상태 정의

| 상태 | 설명 |
|------|------|
| `PENDING` | 출석 처리 전 |
| `ATTENDED` | 정상 출석 |
| `LATE` | 지각 |
| `ABSENT` | 결석 |
| `EXCUSED` | 사유 인정 결석 |

### 권한 및 조건

- 출석 상태 변경: 모임장만 가능
- 일정 상태가 `ONGOING`일 때만 변경 가능
- 멤버 상태가 `ACTIVE`일 때만 변경 가능
- `PENDING`에서 변경된 후에는 재변경 불가

---

## 7. 일정 종료 시 출석 상태 확정 정책

### 자동 결석 처리

- 일정 종료 시점에 `PENDING` 상태인 참석자만 `ABSENT`로 자동 변경
- 이미 처리된 상태(`ATTENDED`, `LATE`, `EXCUSED`, `ABSENT`)는 덮어쓰지 않음

### 지각 3회 환산 정책

지각 3회는 결석 1회로 환산한다. 단, 실제 상태(`LATE`)는 변경하지 않고 **집계/통계 계산 시에만** 적용한다.

| 지각 횟수 | 환산 결석 | 남은 지각 |
|-----------|-----------|-----------|
| 2회 | 0회 | 2회 |
| 3회 | 1회 | 0회 |
| 4회 | 1회 | 1회 |
| 6회 | 2회 | 0회 |

### 패널티 정책

| 조건 | 결과 |
|------|------|
| 지각 1회 | 경고 1회 |
| 지각 3회 | 경고 1회 |
| 지각 4회 | 결석 1회 환산 |

### 지각 처리 기준 예시

- 일정 시작 후 10분 초과 미출석 → `LATE` 처리

---

## 구현 체크리스트

- [x] 일정 종료 시 `PENDING` 상태만 `ABSENT`로 변경
- [x] `ATTENDED`, `LATE`, `EXCUSED`, `ABSENT`는 기존 상태 유지
- [x] 지각 3회 환산은 상태 변경이 아니라 출석 통계 계산 로직에서 처리
- [x] `LATE` 상태 자체는 유지
- [x] 출석률 계산 시 환산 결석 수 반영
