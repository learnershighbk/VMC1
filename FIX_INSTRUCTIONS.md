# 🚨 회원가입 에러 즉시 수정 가이드

## 문제
```
프로필 생성 실패: insert or update on table "profiles" violates foreign key constraint "profiles_id_fkey"
```

## 해결 방법 (2단계만 하면 됩니다!)

### ✅ 1단계: Supabase에서 SQL 실행

1. https://supabase.com/dashboard 접속
2. **SQL Editor** 클릭
3. 아래 SQL 복사 → 붙여넣기 → **Run** 클릭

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

### ✅ 2단계: 서버 재시작

```bash
# Ctrl + C로 서버 중지 후
npm run dev
```

## 완료!

이제 http://localhost:3001/signup 에서 회원가입을 다시 시도하세요.

---

## 📌 추가 정보

자세한 설명은 `FOREIGN_KEY_FIX.md` 파일을 참고하세요.

**코드 변경 사항**:
- ✅ TypeScript 에러 수정 완료
- ✅ 빌드 성공 확인 완료
- ✅ 자동 프로필 생성 로직 추가
