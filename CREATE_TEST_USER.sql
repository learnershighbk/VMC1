-- ============================================================================
-- 테스트 사용자 생성 스크립트
-- ============================================================================

-- 1. 테스트 사용자 생성 (Supabase Auth에서 직접 생성해야 함)
-- 아래 SQL은 Supabase 대시보드나 관리자 API를 통해 실행해야 합니다.

-- 2. 프로필 정보 생성 (회원가입 시 자동 생성되지만 수동으로 생성하는 경우)
INSERT INTO profiles (id, name, phone, email, role, created_at, updated_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000', -- 테스트 사용자 ID
  '테스트 사용자',
  '010-1234-5678',
  'test@example.com',
  'influencer',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 3. 약관 동의 생성
INSERT INTO terms_agreements (user_id, terms_type, agreed, agreed_at, created_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'service',
  true,
  NOW(),
  NOW()
) ON CONFLICT (user_id, terms_type) DO NOTHING;

-- 4. 인플루언서 프로필 생성 (선택사항)
INSERT INTO influencer_profiles (user_id, birth_date, verification_status, created_at, updated_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  '1990-01-01',
  'pending',
  NOW(),
  NOW()
) ON CONFLICT (user_id) DO NOTHING;

-- ============================================================================
-- 사용법:
-- 1. 실제 Supabase Auth에서 사용자를 생성하거나
-- 2. 회원가입 기능을 통해 사용자를 생성하세요
-- 3. 위 SQL은 프로필 정보를 보완하기 위해 사용하세요
-- ============================================================================

-- 생성된 사용자 확인
SELECT
  au.email as "인증 이메일",
  p.name as "프로필 이름",
  p.role as "역할",
  p.created_at as "생성일"
FROM auth.users au
LEFT JOIN profiles p ON au.id = p.id
WHERE au.email = 'test@example.com';
