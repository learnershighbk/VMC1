-- ============================================================================
-- 현재 광고주 정보 확인용 SQL
-- ============================================================================

-- 1. 모든 광고주 계정의 정보 확인
SELECT 
  au.email as "인증 이메일",
  p.email as "프로필 이메일", 
  p.name as "프로필 성명",
  p.role as "역할",
  ap.representative_name as "대표자명",
  ap.business_name as "업체명",
  au.created_at as "계정 생성일"
FROM auth.users au
LEFT JOIN profiles p ON au.id = p.id
LEFT JOIN advertiser_profiles ap ON p.id = ap.user_id
WHERE p.role = 'advertiser'
ORDER BY au.created_at DESC;

-- 2. 특정 이메일로 검색 (gskim@kdischool.ac.kr)
SELECT 
  au.id as "사용자 ID",
  au.email as "인증 이메일",
  p.email as "프로필 이메일", 
  p.name as "프로필 성명",
  p.phone as "전화번호",
  p.role as "역할",
  ap.representative_name as "대표자명",
  ap.business_name as "업체명",
  ap.business_registration_number as "사업자등록번호",
  ap.category as "업종",
  ap.location as "위치"
FROM auth.users au
LEFT JOIN profiles p ON au.id = p.id
LEFT JOIN advertiser_profiles ap ON p.id = ap.user_id
WHERE au.email = 'gskim@kdischool.ac.kr' OR p.email = 'gskim@kdischool.ac.kr';
