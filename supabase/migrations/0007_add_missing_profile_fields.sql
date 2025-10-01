-- Migration: Add missing fields to profile tables
-- Created: 2025-09-30
-- Description: 
--   - Add phone, representative_name, birth_date to advertiser_profiles
--   - Add follower_count to influencer_channels

-- ============================================================================
-- 1. Advertiser Profiles - Add missing fields
-- ============================================================================

-- Add phone (업장 전화번호)
ALTER TABLE advertiser_profiles
ADD COLUMN IF NOT EXISTS phone VARCHAR(20);

-- Add representative_name (대표자명)
ALTER TABLE advertiser_profiles
ADD COLUMN IF NOT EXISTS representative_name VARCHAR(100);

-- Add birth_date (생년월일)
ALTER TABLE advertiser_profiles
ADD COLUMN IF NOT EXISTS birth_date DATE;

COMMENT ON COLUMN advertiser_profiles.phone IS '업장 전화번호';
COMMENT ON COLUMN advertiser_profiles.representative_name IS '대표자명';
COMMENT ON COLUMN advertiser_profiles.birth_date IS '생년월일';

-- ============================================================================
-- 2. Influencer Channels - Add follower count
-- ============================================================================

-- Add follower_count (팔로워수)
ALTER TABLE influencer_channels
ADD COLUMN IF NOT EXISTS follower_count INTEGER DEFAULT 0;

COMMENT ON COLUMN influencer_channels.follower_count IS '팔로워수/구독자수';

-- Create index for follower count queries
CREATE INDEX IF NOT EXISTS idx_channels_follower_count ON influencer_channels(follower_count DESC);
