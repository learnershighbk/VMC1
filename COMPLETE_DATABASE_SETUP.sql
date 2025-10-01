-- ============================================================================
-- 완전한 데이터베이스 설정 (한 번에 실행)
-- 목적: 회원가입 오류 해결을 위한 통합 마이그레이션
-- 사용법: Supabase Dashboard > SQL Editor에서 전체 복사 후 실행
-- ============================================================================

-- ============================================================================
-- STEP 1: 기존 테이블 및 트리거 정리
-- ============================================================================

BEGIN;

-- 기존 트리거 삭제
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- 기존 테이블 삭제 (외래키 순서 중요)
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS campaigns CASCADE;
DROP TABLE IF EXISTS advertiser_profiles CASCADE;
DROP TABLE IF EXISTS influencer_channels CASCADE;
DROP TABLE IF EXISTS influencer_profiles CASCADE;
DROP TABLE IF EXISTS terms_agreements CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ============================================================================
-- STEP 2: 테이블 생성 (정확한 순서로)
-- ============================================================================

-- 2.1 profiles 테이블 (기본 프로필)
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('influencer', 'advertiser')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);

COMMENT ON TABLE profiles IS '모든 사용자의 공통 프로필 정보';
COMMENT ON COLUMN profiles.role IS '사용자 역할: influencer(인플루언서) 또는 advertiser(광고주)';

-- 2.2 terms_agreements 테이블
CREATE TABLE terms_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  terms_type VARCHAR(50) NOT NULL,
  agreed BOOLEAN NOT NULL DEFAULT TRUE,
  agreed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_terms_user_id ON terms_agreements(user_id);
CREATE INDEX idx_terms_type ON terms_agreements(terms_type);

COMMENT ON TABLE terms_agreements IS '약관 동의 이력 및 법적 증적 관리';

-- 2.3 influencer_profiles 테이블
CREATE TABLE influencer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  birth_date DATE NOT NULL,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' 
    CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_influencer_user_id ON influencer_profiles(user_id);
CREATE INDEX idx_influencer_verification ON influencer_profiles(verification_status);

COMMENT ON TABLE influencer_profiles IS '인플루언서 전용 프로필 정보';

-- 2.4 influencer_channels 테이블
CREATE TABLE influencer_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  influencer_profile_id UUID NOT NULL REFERENCES influencer_profiles(id) ON DELETE CASCADE,
  channel_type VARCHAR(50) NOT NULL,
  channel_name VARCHAR(255) NOT NULL,
  channel_url TEXT NOT NULL,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' 
    CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(influencer_profile_id, channel_url)
);

CREATE INDEX idx_channels_influencer ON influencer_channels(influencer_profile_id);
CREATE INDEX idx_channels_type ON influencer_channels(channel_type);

-- 2.5 advertiser_profiles 테이블
CREATE TABLE advertiser_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  business_name VARCHAR(255) NOT NULL,
  location TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  business_registration_number VARCHAR(20) NOT NULL UNIQUE,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' 
    CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_advertiser_user_id ON advertiser_profiles(user_id);
CREATE INDEX idx_advertiser_business_number ON advertiser_profiles(business_registration_number);

-- 2.6 campaigns 테이블
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertiser_profile_id UUID NOT NULL REFERENCES advertiser_profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  store_name VARCHAR(255) NOT NULL,
  store_location TEXT NOT NULL,
  benefits TEXT NOT NULL,
  mission TEXT NOT NULL,
  recruitment_start_date DATE NOT NULL,
  recruitment_end_date DATE NOT NULL,
  experience_start_date DATE,
  experience_end_date DATE,
  recruitment_count INT NOT NULL CHECK (recruitment_count > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'recruiting' 
    CHECK (status IN ('recruiting', 'recruitment_closed', 'selection_completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  CHECK (recruitment_end_date >= recruitment_start_date),
  CHECK (experience_end_date IS NULL OR experience_end_date >= experience_start_date)
);

CREATE INDEX idx_campaigns_advertiser ON campaigns(advertiser_profile_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);

-- 2.7 applications 테이블
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  influencer_profile_id UUID NOT NULL REFERENCES influencer_profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  visit_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'selected', 'rejected')),
  selected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(campaign_id, influencer_profile_id)
);

CREATE INDEX idx_applications_campaign ON applications(campaign_id);
CREATE INDEX idx_applications_influencer ON applications(influencer_profile_id);

-- ============================================================================
-- STEP 3: 트리거 함수 생성
-- ============================================================================

-- 3.1 updated_at 자동 갱신 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3.2 updated_at 트리거 적용
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_influencer_profiles_updated_at 
  BEFORE UPDATE ON influencer_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_advertiser_profiles_updated_at 
  BEFORE UPDATE ON advertiser_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at 
  BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at 
  BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- STEP 4: 자동 프로필 생성 트리거 (핵심!)
-- ============================================================================

-- 4.1 새 사용자 생성 시 프로필 자동 생성 함수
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
  
  -- 메타데이터에서 값 추출
  user_name := COALESCE(user_metadata->>'name', user_metadata->>'full_name', 'Unknown');
  user_phone := user_metadata->>'phone';
  user_email := COALESCE(NEW.email, user_metadata->>'email');
  user_role := COALESCE(user_metadata->>'role', 'influencer');
  
  -- profiles 테이블에 레코드 삽입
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
EXCEPTION
  WHEN OTHERS THEN
    -- 에러가 발생해도 사용자 생성은 계속 진행
    RAISE WARNING 'Profile creation failed for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- 4.2 auth.users 테이블에 트리거 생성
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

COMMENT ON FUNCTION handle_new_user() IS '새 사용자 생성 시 자동으로 프로필 레코드를 생성합니다';

-- ============================================================================
-- STEP 5: RLS 비활성화
-- ============================================================================

ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE terms_agreements DISABLE ROW LEVEL SECURITY;
ALTER TABLE influencer_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE influencer_channels DISABLE ROW LEVEL SECURITY;
ALTER TABLE advertiser_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns DISABLE ROW LEVEL SECURITY;
ALTER TABLE applications DISABLE ROW LEVEL SECURITY;

-- ============================================================================
-- STEP 6: 유틸리티 뷰
-- ============================================================================

CREATE OR REPLACE VIEW active_campaigns_summary AS
SELECT 
  c.id,
  c.title,
  c.store_name,
  c.store_location,
  c.benefits,
  c.recruitment_end_date,
  c.recruitment_count,
  c.status,
  ap.business_name,
  ap.category,
  COUNT(a.id) as application_count,
  COUNT(a.id) FILTER (WHERE a.status = 'selected') as selected_count
FROM campaigns c
JOIN advertiser_profiles ap ON c.advertiser_profile_id = ap.id
LEFT JOIN applications a ON c.id = a.campaign_id
WHERE c.status IN ('recruiting', 'recruitment_closed')
GROUP BY c.id, ap.business_name, ap.category;

COMMIT;

-- ============================================================================
-- 완료 메시지
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '============================================';
  RAISE NOTICE '데이터베이스 설정 완료!';
  RAISE NOTICE '============================================';
  RAISE NOTICE '✅ 모든 테이블이 생성되었습니다';
  RAISE NOTICE '✅ 자동 프로필 생성 트리거가 활성화되었습니다';
  RAISE NOTICE '✅ RLS가 비활성화되었습니다';
  RAISE NOTICE '';
  RAISE NOTICE '이제 Next.js 앱에서 회원가입을 테스트하세요!';
  RAISE NOTICE '============================================';
END $$;
