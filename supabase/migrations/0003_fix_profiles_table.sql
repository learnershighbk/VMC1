-- ============================================================================
-- 프로필 테이블 수정 마이그레이션
-- 목적: 기존 profiles 테이블을 삭제하고 올바른 스키마로 재생성
-- ============================================================================

-- 트랜잭션 시작
BEGIN;

-- 기존 의존 테이블 삭제 (외래키 때문에 순서 중요)
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS campaigns CASCADE;
DROP TABLE IF EXISTS advertiser_profiles CASCADE;
DROP TABLE IF EXISTS influencer_channels CASCADE;
DROP TABLE IF EXISTS influencer_profiles CASCADE;
DROP TABLE IF EXISTS terms_agreements CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- profiles 테이블 재생성
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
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

-- terms_agreements 테이블 재생성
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
COMMENT ON COLUMN terms_agreements.terms_type IS '약관 유형: service, privacy, marketing 등';
COMMENT ON COLUMN terms_agreements.ip_address IS '동의 시점의 IP 주소 (법적 증적)';

-- influencer_profiles 테이블 재생성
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
COMMENT ON COLUMN influencer_profiles.verification_status IS '검증 상태: pending(대기), verified(승인), rejected(거부)';

-- influencer_channels 테이블 재생성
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
CREATE INDEX idx_channels_verification ON influencer_channels(verification_status);

COMMENT ON TABLE influencer_channels IS '인플루언서의 SNS 채널 정보 (1:N)';
COMMENT ON COLUMN influencer_channels.channel_type IS '채널 유형: blog, instagram, youtube, tiktok 등';
COMMENT ON COLUMN influencer_channels.channel_url IS 'SNS 채널 URL (동일 인플루언서 내 중복 불가)';

-- advertiser_profiles 테이블 재생성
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
CREATE INDEX idx_advertiser_verification ON advertiser_profiles(verification_status);
CREATE INDEX idx_advertiser_category ON advertiser_profiles(category);

COMMENT ON TABLE advertiser_profiles IS '광고주 전용 사업자 정보';
COMMENT ON COLUMN advertiser_profiles.business_registration_number IS '사업자등록번호 (전역 유일성)';
COMMENT ON COLUMN advertiser_profiles.category IS '업종 카테고리: 음식점, 카페, 뷰티 등';

-- campaigns 테이블 재생성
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
CREATE INDEX idx_campaigns_dates ON campaigns(recruitment_start_date, recruitment_end_date);
CREATE INDEX idx_campaigns_created ON campaigns(created_at DESC);

COMMENT ON TABLE campaigns IS '광고주가 등록한 체험단 정보';
COMMENT ON COLUMN campaigns.status IS '상태: recruiting(모집중), recruitment_closed(모집종료), selection_completed(선정완료), cancelled(취소)';
COMMENT ON COLUMN campaigns.benefits IS '체험단 참여 시 제공되는 혜택';
COMMENT ON COLUMN campaigns.mission IS '체험단이 수행해야 할 미션 내용';

-- applications 테이블 재생성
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
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_created ON applications(created_at DESC);

COMMENT ON TABLE applications IS '인플루언서의 체험단 지원 내역';
COMMENT ON COLUMN applications.message IS '지원 시 작성한 각오 한마디';
COMMENT ON COLUMN applications.visit_date IS '방문 예정 일자';
COMMENT ON COLUMN applications.status IS '지원 상태: pending(대기), selected(선정), rejected(반려)';

-- 트리거 함수 재생성
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_updated_at_column() IS '레코드 수정 시 updated_at 컬럼을 자동으로 현재 시각으로 갱신';

-- 각 테이블에 트리거 적용
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_influencer_profiles_updated_at 
  BEFORE UPDATE ON influencer_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_influencer_channels_updated_at 
  BEFORE UPDATE ON influencer_channels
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

-- RLS 비활성화
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE terms_agreements DISABLE ROW LEVEL SECURITY;
ALTER TABLE influencer_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE influencer_channels DISABLE ROW LEVEL SECURITY;
ALTER TABLE advertiser_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns DISABLE ROW LEVEL SECURITY;
ALTER TABLE applications DISABLE ROW LEVEL SECURITY;

-- 뷰 재생성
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

COMMENT ON VIEW active_campaigns_summary IS '모집 중/종료된 체험단 목록과 지원 현황 요약';

-- 트랜잭션 커밋
COMMIT;

-- 완료 메시지
DO $$
BEGIN
  RAISE NOTICE '데이터베이스 스키마 재생성 완료';
  RAISE NOTICE '모든 테이블이 올바른 스키마로 재생성되었습니다';
END $$;
