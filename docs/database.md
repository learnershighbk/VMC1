# 블로그 체험단 SaaS — 데이터베이스 설계 최종본

> PostgreSQL + Supabase Auth 기반

---

## 1. 데이터플로우 다이어그램

### 1.1 전체 데이터 흐름

```
┌─────────────────────────────────────────────────────────────┐
│                    회원가입 & 인증                             │
│  auth.users (Supabase) → profiles → terms_agreements        │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        │    역할 분기        │
        └─────────┬─────────┘
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
┌───────────────┐   ┌───────────────┐
│ 인플루언서 경로 │   │  광고주 경로   │
└───────────────┘   └───────────────┘
        │                   │
        ▼                   ▼
┌──────────────────┐ ┌──────────────────┐
│influencer_       │ │advertiser_       │
│profiles          │ │profiles          │
└──────┬───────────┘ └──────┬───────────┘
       │                    │
       ▼                    ▼
┌──────────────────┐ ┌──────────────────┐
│influencer_       │ │campaigns         │
│channels          │ │(체험단 등록)      │
└──────────────────┘ └──────┬───────────┘
                            │
        ┌───────────────────┘
        │
        ▼
┌──────────────────────────────────┐
│     applications (체험단 지원)     │
│                                  │
│  influencer + campaign 연결      │
└──────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────┐
│        선정 프로세스               │
│                                  │
│  applications.status 업데이트     │
│  campaigns.status 업데이트        │
└──────────────────────────────────┘
```

### 1.2 기능별 데이터 흐름

#### A. 회원가입 & 역할선택
```
INPUT: 이름, 휴대폰, 이메일, 약관동의, 역할
  ↓
auth.users (Supabase Auth 계정 생성)
  ↓
profiles (기본 프로필 저장: name, phone, email, role)
  ↓
terms_agreements (약관 동의 이력 저장)
  ↓
OUTPUT: 역할별 플로우 분기
```

#### B. 인플루언서 정보 등록
```
INPUT: 생년월일, SNS 채널 정보
  ↓
influencer_profiles (생년월일, verification_status='pending')
  ↓
influencer_channels (채널 유형/명/URL, verification_status='pending')
  ↓
OUTPUT: 검증 상태, 지원 가능 여부
```

#### C. 광고주 정보 등록
```
INPUT: 업체명, 위치, 카테고리, 사업자번호
  ↓
advertiser_profiles (모든 정보 저장, verification_status='pending')
  ↓
OUTPUT: 검증 상태, 체험단 관리 권한 부여
```

#### D. 체험단 등록
```
INPUT: 제목, 기간, 혜택, 미션, 매장, 모집인원
  ↓
campaigns (advertiser_profile_id 연결, status='recruiting')
  ↓
OUTPUT: 모집 중 체험단 목록에 노출
```

#### E. 체험단 지원
```
INPUT: 각오, 방문 예정일자
  ↓
CHECK: 중복 지원 여부, 모집 기간 확인
  ↓
applications (campaign_id + influencer_profile_id, status='pending')
  ↓
OUTPUT: 지원 완료, 내 지원 목록 업데이트
```

#### F. 선정 프로세스
```
INPUT: 광고주의 선정 액션
  ↓
UPDATE campaigns SET status='recruitment_closed'
  ↓
SELECT 선정 대상 applications
  ↓
UPDATE applications SET status='selected' or 'rejected'
  ↓
UPDATE campaigns SET status='selection_completed'
  ↓
OUTPUT: 인플루언서에게 선정 결과 노출
```

---

## 2. 테이블 스키마

### 2.1 profiles (공통 프로필)

**역할**: 모든 사용자의 기본 정보 저장

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK, FK→auth.users | Supabase Auth 사용자 ID |
| name | VARCHAR(100) | NOT NULL | 이름 |
| phone | VARCHAR(20) | NOT NULL, UNIQUE | 휴대폰번호 |
| email | VARCHAR(255) | NOT NULL, UNIQUE | 이메일 |
| role | VARCHAR(20) | NOT NULL, CHECK | 역할 (influencer/advertiser) |
| created_at | TIMESTAMPTZ | NOT NULL | 생성일시 |
| updated_at | TIMESTAMPTZ | NOT NULL | 수정일시 |

**인덱스**:
- `idx_profiles_role` ON (role)
- `idx_profiles_email` ON (email)

---

### 2.2 terms_agreements (약관 동의 이력)

**역할**: 약관 동의 법적 증적 관리

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK | 고유 ID |
| user_id | UUID | NOT NULL, FK→profiles | 사용자 ID |
| terms_type | VARCHAR(50) | NOT NULL | 약관 유형 |
| agreed | BOOLEAN | NOT NULL, DEFAULT TRUE | 동의 여부 |
| agreed_at | TIMESTAMPTZ | NOT NULL | 동의 일시 |
| ip_address | INET | NULL | 동의 시 IP 주소 |
| created_at | TIMESTAMPTZ | NOT NULL | 생성일시 |

**인덱스**:
- `idx_terms_user_id` ON (user_id)
- `idx_terms_type` ON (terms_type)

---

### 2.3 influencer_profiles (인플루언서 프로필)

**역할**: 인플루언서 전용 추가 정보

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK | 고유 ID |
| user_id | UUID | NOT NULL, UNIQUE, FK→profiles | 사용자 ID (1:1) |
| birth_date | DATE | NOT NULL | 생년월일 |
| verification_status | VARCHAR(20) | NOT NULL, CHECK | 검증 상태 |
| verified_at | TIMESTAMPTZ | NULL | 검증 완료 일시 |
| created_at | TIMESTAMPTZ | NOT NULL | 생성일시 |
| updated_at | TIMESTAMPTZ | NOT NULL | 수정일시 |

**verification_status**: `pending`, `verified`, `rejected`

**인덱스**:
- `idx_influencer_user_id` ON (user_id)
- `idx_influencer_verification` ON (verification_status)

---

### 2.4 influencer_channels (인플루언서 SNS 채널)

**역할**: 인플루언서의 SNS 채널 관리 (1:N)

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK | 고유 ID |
| influencer_profile_id | UUID | NOT NULL, FK→influencer_profiles | 인플루언서 프로필 ID |
| channel_type | VARCHAR(50) | NOT NULL | 채널 유형 |
| channel_name | VARCHAR(255) | NOT NULL | 채널명 |
| channel_url | TEXT | NOT NULL | 채널 URL |
| verification_status | VARCHAR(20) | NOT NULL, CHECK | 검증 상태 |
| verified_at | TIMESTAMPTZ | NULL | 검증 완료 일시 |
| created_at | TIMESTAMPTZ | NOT NULL | 생성일시 |
| updated_at | TIMESTAMPTZ | NOT NULL | 수정일시 |

**제약**:
- `UNIQUE(influencer_profile_id, channel_url)` - 동일 인플루언서 내 URL 중복 방지

**channel_type 예시**: `blog`, `instagram`, `youtube`, `tiktok`

**인덱스**:
- `idx_channels_influencer` ON (influencer_profile_id)
- `idx_channels_type` ON (channel_type)
- `idx_channels_verification` ON (verification_status)

---

### 2.5 advertiser_profiles (광고주 프로필)

**역할**: 광고주 전용 사업자 정보

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK | 고유 ID |
| user_id | UUID | NOT NULL, UNIQUE, FK→profiles | 사용자 ID (1:1) |
| business_name | VARCHAR(255) | NOT NULL | 업체명 |
| location | TEXT | NOT NULL | 위치 |
| category | VARCHAR(100) | NOT NULL | 카테고리 |
| business_registration_number | VARCHAR(20) | NOT NULL, UNIQUE | 사업자등록번호 |
| verification_status | VARCHAR(20) | NOT NULL, CHECK | 검증 상태 |
| verified_at | TIMESTAMPTZ | NULL | 검증 완료 일시 |
| created_at | TIMESTAMPTZ | NOT NULL | 생성일시 |
| updated_at | TIMESTAMPTZ | NOT NULL | 수정일시 |

**verification_status**: `pending`, `verified`, `rejected`

**인덱스**:
- `idx_advertiser_user_id` ON (user_id)
- `idx_advertiser_business_number` ON (business_registration_number)
- `idx_advertiser_verification` ON (verification_status)
- `idx_advertiser_category` ON (category)

---

### 2.6 campaigns (체험단)

**역할**: 광고주가 등록한 체험단 정보

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK | 고유 ID |
| advertiser_profile_id | UUID | NOT NULL, FK→advertiser_profiles | 광고주 프로필 ID |
| title | VARCHAR(255) | NOT NULL | 체험단 제목 |
| description | TEXT | NULL | 상세 설명 |
| store_name | VARCHAR(255) | NOT NULL | 매장명 |
| store_location | TEXT | NOT NULL | 매장 위치 |
| benefits | TEXT | NOT NULL | 제공 혜택 |
| mission | TEXT | NOT NULL | 체험단 미션 |
| recruitment_start_date | DATE | NOT NULL | 모집 시작일 |
| recruitment_end_date | DATE | NOT NULL | 모집 종료일 |
| experience_start_date | DATE | NULL | 체험 시작일 |
| experience_end_date | DATE | NULL | 체험 종료일 |
| recruitment_count | INT | NOT NULL, CHECK > 0 | 모집 인원 |
| status | VARCHAR(20) | NOT NULL, CHECK | 체험단 상태 |
| created_at | TIMESTAMPTZ | NOT NULL | 생성일시 |
| updated_at | TIMESTAMPTZ | NOT NULL | 수정일시 |

**status**: `recruiting`, `recruitment_closed`, `selection_completed`, `cancelled`

**제약**:
- `CHECK (recruitment_end_date >= recruitment_start_date)`
- `CHECK (experience_end_date IS NULL OR experience_end_date >= experience_start_date)`

**인덱스**:
- `idx_campaigns_advertiser` ON (advertiser_profile_id)
- `idx_campaigns_status` ON (status)
- `idx_campaigns_dates` ON (recruitment_start_date, recruitment_end_date)
- `idx_campaigns_created` ON (created_at DESC)

---

### 2.7 applications (체험단 지원)

**역할**: 인플루언서의 체험단 지원 내역

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| id | UUID | PK | 고유 ID |
| campaign_id | UUID | NOT NULL, FK→campaigns | 체험단 ID |
| influencer_profile_id | UUID | NOT NULL, FK→influencer_profiles | 인플루언서 프로필 ID |
| message | TEXT | NOT NULL | 각오 한마디 |
| visit_date | DATE | NOT NULL | 방문 예정일자 |
| status | VARCHAR(20) | NOT NULL, CHECK | 지원 상태 |
| selected_at | TIMESTAMPTZ | NULL | 선정 일시 |
| created_at | TIMESTAMPTZ | NOT NULL | 지원 일시 |
| updated_at | TIMESTAMPTZ | NOT NULL | 수정일시 |

**status**: `pending`, `selected`, `rejected`

**제약**:
- `UNIQUE(campaign_id, influencer_profile_id)` - 중복 지원 방지

**인덱스**:
- `idx_applications_campaign` ON (campaign_id)
- `idx_applications_influencer` ON (influencer_profile_id)
- `idx_applications_status` ON (status)
- `idx_applications_created` ON (created_at DESC)

---

## 3. 관계 다이어그램 (ERD)

```
auth.users (Supabase)
    │
    │ 1:1
    ▼
profiles ────────┬─────────────────┐
    │            │                 │
    │ 1:N        │ 1:1             │ 1:1
    ▼            ▼                 ▼
terms_      influencer_      advertiser_
agreements  profiles         profiles
                │                 │
                │ 1:N             │ 1:N
                ▼                 ▼
            influencer_      campaigns
            channels              │
                                  │
                ┌─────────────────┘
                │
                │ N:M (via applications)
                ▼
            applications
            (influencer + campaign)
```

---

## 4. 주요 쿼리 패턴

### 4.1 모집 중 체험단 목록 조회

```sql
SELECT 
  c.id,
  c.title,
  c.store_name,
  c.store_location,
  c.benefits,
  c.recruitment_end_date,
  c.recruitment_count,
  ap.business_name,
  COUNT(a.id) as application_count
FROM campaigns c
JOIN advertiser_profiles ap ON c.advertiser_profile_id = ap.id
LEFT JOIN applications a ON c.id = a.campaign_id
WHERE c.status = 'recruiting'
  AND c.recruitment_end_date >= CURRENT_DATE
GROUP BY c.id, ap.business_name
ORDER BY c.created_at DESC;
```

### 4.2 내 지원 목록 조회 (인플루언서)

```sql
SELECT 
  a.id,
  a.message,
  a.visit_date,
  a.status,
  a.created_at,
  c.title as campaign_title,
  c.store_name,
  c.store_location,
  ap.business_name
FROM applications a
JOIN campaigns c ON a.campaign_id = c.id
JOIN advertiser_profiles ap ON c.advertiser_profile_id = ap.id
JOIN influencer_profiles ip ON a.influencer_profile_id = ip.id
WHERE ip.user_id = $1  -- 현재 사용자 ID
ORDER BY a.created_at DESC;
```

### 4.3 광고주의 체험단별 지원자 목록

```sql
SELECT 
  a.id,
  a.message,
  a.visit_date,
  a.status,
  a.created_at,
  p.name,
  p.phone,
  p.email,
  ip.birth_date,
  json_agg(
    json_build_object(
      'type', ic.channel_type,
      'name', ic.channel_name,
      'url', ic.channel_url,
      'verified', ic.verification_status = 'verified'
    )
  ) FILTER (WHERE ic.id IS NOT NULL) as channels
FROM applications a
JOIN influencer_profiles ip ON a.influencer_profile_id = ip.id
JOIN profiles p ON ip.user_id = p.id
LEFT JOIN influencer_channels ic ON ip.id = ic.influencer_profile_id
WHERE a.campaign_id = $1  -- 체험단 ID
GROUP BY a.id, p.name, p.phone, p.email, ip.birth_date
ORDER BY a.created_at DESC;
```

### 4.4 내 체험단 관리 목록 (광고주)

```sql
SELECT 
  c.*,
  COUNT(a.id) as total_applications,
  COUNT(a.id) FILTER (WHERE a.status = 'selected') as selected_count
FROM campaigns c
JOIN advertiser_profiles ap ON c.advertiser_profile_id = ap.id
LEFT JOIN applications a ON c.id = a.campaign_id
WHERE ap.user_id = $1  -- 현재 사용자 ID
GROUP BY c.id
ORDER BY c.created_at DESC;
```

---

## 5. 비즈니스 규칙

### 5.1 회원가입
1. `auth.users` 생성 후 반드시 `profiles` 레코드 생성
2. 최소 1개 이상의 `terms_agreements` 레코드 필수
3. 역할 선택 후 해당 역할 프로필 테이블로 리다이렉트

### 5.2 인플루언서 등록
1. `birth_date`로 연령 검증 (예: 만 14세 이상)
2. 최소 1개 이상의 SNS 채널 등록 필수
3. `verification_status='verified'` 시에만 체험단 지원 가능

### 5.3 광고주 등록
1. `business_registration_number` 전역 중복 체크
2. `verification_status='verified'` 시에만 체험단 등록 가능

### 5.4 체험단 지원
1. `UNIQUE(campaign_id, influencer_profile_id)` 제약으로 중복 지원 차단
2. `campaigns.recruitment_end_date >= CURRENT_DATE` 확인
3. `campaigns.status = 'recruiting'` 확인

### 5.5 선정 프로세스
1. 모집종료 전환: `status='recruiting'` → `'recruitment_closed'`
2. 선정 인원 제한: 선정된 `applications.status='selected'` 개수 ≤ `recruitment_count`
3. 선정 완료: `status='recruitment_closed'` → `'selection_completed'`
4. 선정 시 `selected_at` 타임스탬프 자동 기록

---

## 6. Row Level Security (RLS) 정책

**주의**: 현재 프로젝트에서는 RLS를 사용하지 않습니다.

### 6.1 보안 정책 개요

- **RLS 비활성화**: 모든 테이블에서 Row Level Security가 비활성화되어 있습니다.
- **애플리케이션 레벨 보안**: 보안은 백엔드 API 레이어에서 처리됩니다.
- **Service Role Key**: API에서 Supabase service role key를 사용하여 데이터 접근을 제어합니다.

### 6.2 보안 구현 방식

각 API 엔드포인트에서:

1. **인증 확인**: `supabase.auth.getUser()`로 현재 사용자 확인
2. **권한 검증**: `profiles` 테이블에서 사용자 role 확인
3. **데이터 필터링**: 사용자 ID 및 role에 따라 쿼리 필터링
4. **에러 처리**: 권한 없음 시 403 Forbidden 반환

예시:
```typescript
// 사용자 인증 확인
const { data: { user } } = await supabase.auth.getUser();
if (!user) {
  return errorResponse(c, '인증이 필요합니다', 401);
}

// role 확인 및 권한 검증
const { data: profile } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', user.id)
  .single();

if (profile?.role !== 'advertiser') {
  return errorResponse(c, '광고주만 접근 가능합니다', 403);
}
```

---

## 7. 트리거 & 자동화

### 7.1 updated_at 자동 갱신

모든 주요 테이블에 `updated_at` 자동 업데이트 트리거 적용:
- profiles
- influencer_profiles
- influencer_channels
- advertiser_profiles
- campaigns
- applications

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 8. 확장 고려사항

현재 스펙에는 포함되지 않았으나 향후 추가 가능한 테이블:

- `reviews` - 체험 후기 작성
- `campaign_images` - 체험단 이미지 갤러리
- `notifications` - 실시간 알림
- `audit_logs` - 감사 로그 (선정/반려 이력)
- `messages` - 광고주-인플루언서 1:1 메시징
- `payments` - 결제 정보 (유료 체험단)

---

## 9. 성능 최적화

### 9.1 인덱스 전략
- 외래 키 컬럼에 인덱스 자동 생성
- 자주 필터링되는 컬럼(`status`, `verification_status`) 인덱스
- 정렬 컬럼(`created_at DESC`) 인덱스

### 9.2 쿼리 최적화
- JOIN 최소화 (필요한 컬럼만 SELECT)
- 페이지네이션 적용 (LIMIT/OFFSET 또는 커서 기반)
- COUNT 쿼리 캐싱 고려

### 9.3 파티셔닝 (향후)
- `applications`, `terms_agreements` 테이블은 시간 기반 파티셔닝 고려
- 월별/연도별 파티션으로 쿼리 성능 향상

---

## 10. 마이그레이션 체크리스트

- [x] 테이블 생성 순서 정의 (외래 키 의존성)
- [x] 제약 조건 설정 (UNIQUE, CHECK, FK)
- [x] 인덱스 생성
- [x] 트리거 함수 생성 및 적용
- [x] RLS 정책 활성화
- [x] 초기 데이터 시드 (선택사항)

---

**최종 업데이트**: 2025-09-30
**버전**: 1.0.0
**작성자**: AI Assistant
