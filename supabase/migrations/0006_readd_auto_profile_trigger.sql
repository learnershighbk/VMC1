-- ============================================================================
-- 자동 프로필 생성 트리거 재추가
-- 목적: auth.users에 사용자가 생성될 때 자동으로 profiles 테이블에 레코드 생성
-- 이유: Foreign key constraint 에러 해결을 위해 트리거 방식으로 변경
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
  -- auth.users의 raw_user_meta_data에서 정보 추출
  user_metadata := NEW.raw_user_meta_data;
  
  -- 메타데이터에서 값 추출 (signUp 시 options.data로 전달된 값)
  user_name := COALESCE(user_metadata->>'name', user_metadata->>'full_name', 'Unknown');
  user_phone := user_metadata->>'phone';
  user_email := COALESCE(NEW.email, user_metadata->>'email');
  user_role := COALESCE(user_metadata->>'role', 'influencer');
  
  -- profiles 테이블에 레코드 삽입 (이미 존재하면 무시)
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
  RAISE NOTICE '자동 프로필 생성 트리거가 성공적으로 생성되었습니다';
  RAISE NOTICE '이제 auth.users에 사용자가 생성되면 자동으로 profiles 테이블에 레코드가 생성됩니다';
END $$;
