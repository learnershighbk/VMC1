# 🔧 회원가입 Foreign Key 에러 해결 가이드

## 📋 문제 진단

**에러 메시지**: 
```
프로필 생성 실패: insert or update on table "profiles" violates foreign key constraint "profiles_id_fkey"
```

## 🔍 원인

1. **Supabase 이메일 확인 기능**이 기본으로 활성화되어 있습니다
2. `auth.signUp()` 호출 시 사용자가 `auth.users` 테이블에 즉시 생성되지 않음
3. 이메일 확인 전까지 사용자가 "pending" 상태로 대기
4. `profiles` 테이블 삽입 시 `auth.users(id)` 외래키 제약 조건 위반

## ✅ 해결 방법 (2단계)

### 1단계: 데이터베이스 트리거 마이그레이션 실행 ⭐

새로운 마이그레이션을 실행하여 **자동 프로필 생성 트리거**를 설정합니다.

#### Supabase 대시보드에서 실행:

1. [Supabase 대시보드](https://supabase.com/dashboard) 접속 및 로그인
2. 왼쪽 메뉴에서 **SQL Editor** 클릭
3. 프로젝트의 `supabase/migrations/0004_add_auto_profile_trigger.sql` 파일 열기
4. **파일 전체 내용 복사**
5. Supabase SQL Editor에 붙여넣기
6. **Run** 버튼 클릭 (또는 `Cmd/Ctrl + Enter`)

#### 예상 결과:
```
자동 프로필 생성 트리거가 성공적으로 생성되었습니다
이제 auth.users에 사용자가 생성되면 자동으로 profiles 테이블에 레코드가 생성됩니다
```

### 2단계: 개발 서버 재시작

```bash
# 현재 실행 중인 서버 중지 (Ctrl + C)

# 개발 서버 다시 시작
npm run dev
```

---

## 🧪 테스트

### 회원가입 테스트:

1. 브라우저에서 http://localhost:3001/signup 접속
2. 회원가입 폼 작성:
   - **이름**: 테스트 사용자
   - **휴대폰**: 010-1234-5678
   - **이메일**: newtest@example.com (매번 다른 이메일 사용)
   - **비밀번호**: Test1234!
   - **역할**: 인플루언서 또는 광고주
   - **약관 동의** 체크
3. **회원가입** 버튼 클릭
4. F12 개발자 도구에서 Console 확인

### ✅ 성공 시 동작:

- Console에 로그 표시:
  ```
  User created: [user-id]
  Profile verified/created for user: [user-id]
  Signup completed for user: [user-id]
  Signup response: {success: true, ...}
  ```
- 자동으로 온보딩 페이지로 이동

---

## 🔧 개선 내용

### 1. 데이터베이스 트리거 추가 (`0004_add_auto_profile_trigger.sql`)

- **`handle_new_user()` 함수**: auth.users에 사용자 생성 시 자동으로 profiles 테이블에 레코드 생성
- **메타데이터 활용**: signUp 시 전달된 name, phone, role을 `raw_user_meta_data`에서 추출
- **멱등성 보장**: `ON CONFLICT DO NOTHING`으로 중복 방지
- **보안**: `SECURITY DEFINER`로 권한 상승, `SET search_path`로 스키마 보호

### 2. 백엔드 로직 개선 (`src/features/auth/backend/route.ts`)

- **메타데이터 전달**: signUp options.data에 사용자 정보 포함
  ```javascript
  options: {
    data: {
      name: data.name,
      phone: data.phone,
      role: data.role,
    }
  }
  ```
- **트리거 실행 대기**: 500ms 대기 후 프로필 생성 확인
- **폴백 메커니즘**: 트리거 실패 시 수동으로 프로필 생성
- **에러 처리 개선**: 중복 키 에러를 정상 케이스로 처리

### 3. 작동 방식

```
1. User submits signup form
   ↓
2. Backend calls supabase.auth.signUp() with metadata
   ↓
3. Supabase creates user in auth.users table
   ↓
4. Database trigger (handle_new_user) fires automatically
   ↓
5. Trigger extracts metadata and creates profile in profiles table
   ↓
6. Backend verifies profile creation
   ↓
7. If trigger failed, backend creates profile manually (fallback)
   ↓
8. Terms agreement saved
   ↓
9. Success response
```

---

## 🔍 문제 해결

### 여전히 같은 에러가 발생하면?

#### 1. 트리거 생성 확인

Supabase SQL Editor에서 실행:
```sql
SELECT 
  trigger_name, 
  event_object_table, 
  action_statement 
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

**예상 결과**: 1개의 행이 반환되어야 함

#### 2. 함수 생성 확인

```sql
SELECT 
  routine_name, 
  routine_type 
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';
```

**예상 결과**: 1개의 행이 반환되어야 함

#### 3. 기존 사용자 삭제 (테스트용)

중복 이메일 문제가 있다면:
```sql
-- ⚠️ 주의: 테스트 데이터만 삭제하세요!
DELETE FROM auth.users WHERE email = 'test@example.com';
```

### 트리거가 작동하지 않으면?

**가능한 원인**:
1. Supabase 프로젝트 권한 문제
2. auth.users 테이블 접근 제한
3. 트리거 실행 순서 문제

**해결책**:
1. Supabase 프로젝트 소유자 계정으로 로그인 확인
2. 마이그레이션을 다시 실행
3. Supabase 대시보드 → Database → Triggers에서 트리거 확인

---

## 📊 데이터 확인

### 회원가입 후 데이터 확인:

#### Table Editor에서:
1. **auth.users** 테이블: 사용자 생성 확인
2. **public.profiles** 테이블: 프로필 자동 생성 확인
3. **public.terms_agreements** 테이블: 약관 동의 저장 확인

#### SQL로 확인:
```sql
-- 최근 생성된 사용자와 프로필 조회
SELECT 
  u.id,
  u.email,
  u.created_at as user_created,
  p.name,
  p.phone,
  p.role,
  p.created_at as profile_created
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
ORDER BY u.created_at DESC
LIMIT 5;
```

---

## 📝 빌드 확인 완료

✅ **TypeScript**: 타입 에러 없음  
✅ **ESLint**: 린트 에러 없음  
✅ **Next.js Build**: 빌드 성공  

---

## 🚀 다음 단계

회원가입이 성공하면:

1. **인플루언서**는 `/onboarding/influencer`로 이동
2. **광고주**는 `/onboarding/advertiser`로 이동
3. 추가 정보 입력 후 대시보드 사용 가능

---

## 📚 참고 자료

- [Supabase Auth Metadata](https://supabase.com/docs/guides/auth/auth-helpers/auth-ui#additional-metadata)
- [PostgreSQL Triggers](https://www.postgresql.org/docs/current/sql-createtrigger.html)
- [Supabase Database Triggers](https://supabase.com/docs/guides/database/postgres/triggers)

---

## 요약

### ✅ 완료된 작업:
1. 자동 프로필 생성 트리거 마이그레이션 파일 생성
2. 백엔드 로직 개선 (메타데이터 전달 + 폴백)
3. 에러 처리 강화
4. 빌드 및 린트 에러 수정 완료

### ⚠️ 사용자가 해야 할 작업:
1. **`0004_add_auto_profile_trigger.sql` 마이그레이션 실행** (필수)
2. **개발 서버 재시작**
3. **회원가입 테스트**

모든 단계를 완료하면 회원가입이 정상 작동합니다! 🎉
