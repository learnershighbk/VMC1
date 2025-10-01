-- ============================================================================
-- 🚨 이 SQL을 Supabase SQL Editor에서 두 번째로 실행하세요 (2/2)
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

COMMENT ON FUNCTION handle_new_user() IS '새 사용자 생성 시 자동으로 프로필 레코드를 생성합니다';

COMMIT;

-- 완료 메시지
DO $$
BEGIN
  RAISE NOTICE '✅ 자동 프로필 생성 트리거가 성공적으로 생성되었습니다';
  RAISE NOTICE '✅ 이제 회원가입이 정상적으로 작동합니다';
END $$;
