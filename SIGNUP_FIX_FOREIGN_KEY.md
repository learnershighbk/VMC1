# 🔧 회원가입 Foreign Key 에러 해결 (2025-09-30)

## ❌ 발생한 에러

```
프로필 생성 실패: insert or update on table "profiles" violates foreign key constraint "profiles_id_fkey"
```

## ✅ 해결 방법 (3단계)

### 1️⃣ Supabase에서 트리거 마이그레이션 실행

Supabase 대시보드에서 SQL을 실행하여 자동 프로필 생성 트리거를 추가합니다.

**방법:**

1. **Supabase 대시보드 접속**: https://supabase.com/dashboard
2. 프로젝트 선택 (vwjakmyfeyxuzkaekulo)
3. 왼쪽 메뉴에서 **SQL Editor** 클릭
4. 아래 파일 내용 복사:
   - 파일: `supabase/migrations/0006_readd_auto_profile_trigger.sql`
   - 또는 아래 SQL 직접 사용

```sql
-- ============================================================================
-- 자동 프로필 생성 트리거
-- ============================================================================

BEGIN;

-- 기존 트리거가 있다면 삭제
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- 새 사용자 생성 시 프로필 자동 생성 함수
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  user_metadata jsonb;
  user_name text;
  user_phone text;
  user_email text;
  user_role text;
BEGIN
  user_metadata := NEW.raw_user_meta_data;
  
  user_name := COALESCE(user_metadata->>'name', user_metadata->>'full_name', 'Unknown');
  user_phone := user_metadata->>'phone';
  user_email := COALESCE(NEW.email, user_metadata->>'email');
  user_role := COALESCE(user_metadata->>'role', 'influencer');
  
  INSERT INTO public.profiles (id, name, phone, email, role, created_at, updated_at)
  VALUES (
    NEW.id,
    user_name,
    user_phone,
    user_email,
    user_role,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- auth.users 테이블에 트리거 생성
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

COMMIT;
```

5. SQL Editor에 붙여넣기
6. **Run** 버튼 클릭 (또는 `Ctrl/Cmd + Enter`)

**예상 결과:**
```
Success. No rows returned
```

### 2️⃣ 개발 서버 재시작

```powershell
# 현재 실행 중인 서버 중지 (Ctrl + C)
# 그 다음:
npm run dev
```

### 3️⃣ 회원가입 테스트

1. 브라우저에서 http://localhost:3001/signup 접속
2. 새로운 이메일로 회원가입 시도
3. F12 개발자 도구 → Console 확인

**성공 시 Console 로그:**
```
User created: [user-id]
Profile verified (created by trigger) for user: [user-id]
Signup completed for user: [user-id]
```

---

## 🔍 작동 원리

### 변경 전 (에러 발생):
```
1. auth.signUp() 호출
2. auth.users에 사용자 생성
3. profiles 테이블 INSERT 시도
4. ❌ FK 제약 위반 (타이밍 이슈)
```

### 변경 후 (정상 작동):
```
1. auth.signUp() with metadata 호출
2. auth.users에 사용자 생성
3. 🔥 DB 트리거 자동 실행 → profiles 생성
4. 백엔드에서 profile 존재 확인 (500ms 대기)
5. (트리거 실패 시) 수동으로 profile 생성 (폴백)
6. terms_agreements 저장
7. ✅ 성공
```

---

## 🛠️ 수정된 파일

### 1. `src/features/auth/backend/route.ts`
- ✅ signUp에 metadata 전달 추가 (name, phone, role)
- ✅ 트리거 실행 대기 로직 추가 (500ms)
- ✅ Profile 존재 확인 후 폴백 생성
- ✅ Foreign key 에러 시 명확한 안내 메시지

### 2. `supabase/migrations/0006_readd_auto_profile_trigger.sql` (신규)
- ✅ 자동 프로필 생성 트리거 재추가
- ✅ metadata에서 사용자 정보 추출
- ✅ 멱등성 보장 (ON CONFLICT DO NOTHING)

---

## 🔍 트러블슈팅

### 여전히 같은 에러가 발생하면?

#### 1. 트리거 생성 확인

Supabase SQL Editor에서 실행:
```sql
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

**예상 결과:** 1개의 행이 반환되어야 함

#### 2. 함수 존재 확인

```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user';
```

**예상 결과:** 1개의 행이 반환되어야 함

#### 3. 테스트용 사용자 삭제

같은 이메일로 반복 테스트 시:
```sql
-- ⚠️ 주의: 테스트 데이터만 삭제
DELETE FROM auth.users WHERE email = 'test@example.com';
```

#### 4. 서버 로그 확인

개발자 도구 Console에서 에러 메시지 확인:
- "Supabase 대시보드에서 자동 프로필 생성 트리거를 실행해주세요" 
  → 트리거가 없음, 위의 SQL 실행 필요

---

## 📊 데이터베이스 확인

### 회원가입 후 데이터 확인:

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

## ✅ 완료 체크리스트

- [ ] Supabase SQL Editor에서 트리거 SQL 실행
- [ ] "Success. No rows returned" 메시지 확인
- [ ] 개발 서버 재시작 (`npm run dev`)
- [ ] http://localhost:3001/signup 접속
- [ ] 새로운 이메일로 회원가입 시도
- [ ] Console에서 "Profile verified" 로그 확인
- [ ] 온보딩 페이지로 자동 이동 확인

---

## 🎉 완료!

모든 단계를 완료하면 회원가입이 정상적으로 작동합니다!

추가 문제가 발생하면:
- Console 로그 확인 (F12)
- Supabase 대시보드 → Database → Tables에서 profiles 테이블 확인
- 이 문서의 트러블슈팅 섹션 참고
