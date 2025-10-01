import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { AppEnv, AppContext } from '@/backend/hono/context';
import { campaignSchema, applicationSchema } from '../schemas';
import { successResponse, errorResponse } from '@/backend/http/response';

// Custom error handler for zValidator
const validationErrorHandler = (result: any, c: any) => {
  if (!result.success) {
    const firstError = result.error.errors[0];
    const message = firstError?.message || '입력값을 확인해주세요';
    return errorResponse(c as AppContext, message, 400);
  }
};

export const registerCampaignRoutes = (app: Hono<AppEnv>) => {
  const campaigns = new Hono<AppEnv>();

  // List campaigns (public)
  campaigns.get('/', async (c) => {
    try {
      const supabase = c.get('supabase');
      const status = c.req.query('status') || 'recruiting';
      const category = c.req.query('category');
      const page = parseInt(c.req.query('page') || '1');
      const limit = parseInt(c.req.query('limit') || '12');
      const offset = (page - 1) * limit;

      // Check if we're using placeholder configuration (development mode)
      const isPlaceholderMode = process.env.SUPABASE_URL?.includes('placeholder') ||
                               process.env.SUPABASE_URL?.includes('test-project');

      if (isPlaceholderMode) {
        // Return mock data for development
        const mockCampaigns = [
          {
            id: '1',
            title: '맛있는 치킨 체험단 모집',
            store_name: '황금올리브 치킨',
            store_location: '강남구 역삼동',
            benefits: '치킨 1마리 무료 제공',
            recruitment_end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            recruitment_count: 10,
            advertiser_profile: {
              business_name: '황금올리브 치킨 본점',
              category: '음식점',
            },
          },
          {
            id: '2',
            title: '프리미엄 커피 시음단 모집',
            store_name: '스타벅스 리저브',
            store_location: '서초구 서초동',
            benefits: '커피 3종 무료 제공',
            recruitment_end_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            recruitment_count: 5,
            advertiser_profile: {
              business_name: '스타벅스 코리아',
              category: '카페',
            },
          },
        ];

        return successResponse(c, {
          campaigns: mockCampaigns,
          total_count: 2,
          page,
          limit,
          has_more: false,
        });
      }

      let query = supabase
        .from('campaigns')
        .select(`
          *,
          advertiser_profile:advertiser_profiles(business_name, category)
        `, { count: 'exact' })
        .eq('status', status)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (category) {
        // Fix: Use proper join syntax for filtering
        query = query.eq('advertiser_profiles.category', category);
      }

      const { data: campaigns, error, count } = await query;

      if (error) {
        console.error('Campaign query error:', error);
        return errorResponse(c, `데이터베이스 쿼리 오류: ${error.message}`, 500);
      }

      return successResponse(c, {
        campaigns: campaigns || [],
        total_count: count || 0,
        page,
        limit,
        has_more: count ? offset + limit < count : false,
      });
    } catch (error) {
      console.error('Campaign list error:', error);
      return errorResponse(c, '캠페인 목록을 불러오는 중 오류가 발생했습니다.', 500);
    }
  });

  // Get campaign detail
  campaigns.get('/:id', async (c) => {
    const supabase = c.get('supabase');
    const id = c.req.param('id');

    const { data: campaign, error } = await supabase
      .from('campaigns')
      .select(`
        *,
        advertiser_profile:advertiser_profiles(business_name, category, location)
      `)
      .eq('id', id)
      .single();

    if (error || !campaign) {
      return errorResponse(c, '존재하지 않는 체험단입니다', 404);
    }

    // Count applications
    const { count: applicationCount } = await supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('campaign_id', id);

    return successResponse(c, {
      campaign,
      application_count: applicationCount || 0,
    });
  });

  // Check eligibility to apply
  campaigns.get('/:id/eligibility', async (c) => {
    const supabase = c.get('supabase');
    const id = c.req.param('id');

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    // Check user role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'influencer') {
      return successResponse(c, {
        eligible: false,
        reason: 'role_not_allowed',
      });
    }

    // Check influencer profile
    const { data: influencerProfile } = await supabase
      .from('influencer_profiles')
      .select('id, verification_status')
      .eq('user_id', user.id)
      .single();

    if (!influencerProfile) {
      return successResponse(c, {
        eligible: false,
        reason: 'profile_incomplete',
      });
    }

    // Check verified channels
    const { data: channels } = await supabase
      .from('influencer_channels')
      .select('id')
      .eq('influencer_profile_id', influencerProfile.id)
      .eq('verification_status', 'verified');

    if (!channels || channels.length === 0) {
      return successResponse(c, {
        eligible: false,
        reason: 'channel_not_verified',
      });
    }

    // Check if already applied
    const { data: existingApplication } = await supabase
      .from('applications')
      .select('id, status')
      .eq('campaign_id', id)
      .eq('influencer_profile_id', influencerProfile.id)
      .single();

    if (existingApplication) {
      return successResponse(c, {
        eligible: false,
        reason: 'already_applied',
        application: existingApplication,
      });
    }

    // Check campaign status
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('status, recruitment_end_date, recruitment_count')
      .eq('id', id)
      .single();

    if (!campaign || campaign.status !== 'recruiting') {
      return successResponse(c, {
        eligible: false,
        reason: 'closed',
      });
    }

    // Check application count
    const { count: applicationCount } = await supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('campaign_id', id);

    if (applicationCount && applicationCount >= campaign.recruitment_count) {
      return successResponse(c, {
        eligible: false,
        reason: 'capacity_full',
      });
    }

    return successResponse(c, {
      eligible: true,
    });
  });

  // Apply to campaign
  campaigns.post('/:id/apply', zValidator('json', applicationSchema, validationErrorHandler), async (c) => {
    const supabase = c.get('supabase');
    const id = c.req.param('id');
    const data = c.req.valid('json');

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    // Get influencer profile
    const { data: influencerProfile } = await supabase
      .from('influencer_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!influencerProfile) {
      return errorResponse(c, '인플루언서 프로필이 필요합니다', 403);
    }

    // Check campaign
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('status, recruitment_count')
      .eq('id', id)
      .single();

    if (!campaign || campaign.status !== 'recruiting') {
      return errorResponse(c, '모집이 종료되었습니다', 400);
    }

    // Check duplicate
    const { data: existing } = await supabase
      .from('applications')
      .select('id')
      .eq('campaign_id', id)
      .eq('influencer_profile_id', influencerProfile.id)
      .single();

    if (existing) {
      return errorResponse(c, '이미 지원한 체험단입니다', 409);
    }

    // Check capacity
    const { count } = await supabase
      .from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('campaign_id', id);

    if (count && count >= campaign.recruitment_count) {
      return errorResponse(c, '모집 인원이 마감되었습니다', 400);
    }

    // Create application
    const { data: application, error } = await supabase
      .from('applications')
      .insert({
        campaign_id: id,
        influencer_profile_id: influencerProfile.id,
        message: data.message,
        visit_date: data.visit_date,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      return errorResponse(c, error.message, 500);
    }

    return successResponse(c, {
      application,
      message: '지원이 완료되었습니다!',
    }, 201);
  });

  // Get my applications (influencer)
  campaigns.get('/applications/my', async (c) => {
    const supabase = c.get('supabase');
    const status = c.req.query('status');
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '20');
    const offset = (page - 1) * limit;

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: influencerProfile } = await supabase
      .from('influencer_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!influencerProfile) {
      return errorResponse(c, '인플루언서 프로필이 필요합니다', 403);
    }

    let query = supabase
      .from('applications')
      .select(`
        *,
        campaign:campaigns(
          title,
          store_name,
          store_location,
          benefits,
          advertiser_profile:advertiser_profiles(business_name, category)
        )
      `, { count: 'exact' })
      .eq('influencer_profile_id', influencerProfile.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data: applications, error, count } = await query;

    if (error) {
      return errorResponse(c, error.message, 500);
    }

    return successResponse(c, {
      applications,
      total_count: count,
      has_more: count ? offset + limit < count : false,
    });
  });

  // Create campaign (advertiser only)
  campaigns.post('/', zValidator('json', campaignSchema, validationErrorHandler), async (c) => {
    const supabase = c.get('supabase');
    const data = c.req.valid('json');

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: advertiserProfile } = await supabase
      .from('advertiser_profiles')
      .select('id, verification_status')
      .eq('user_id', user.id)
      .single();

    if (!advertiserProfile) {
      return errorResponse(c, '광고주 프로필이 필요합니다', 403);
    }

    if (advertiserProfile.verification_status !== 'verified') {
      return errorResponse(c, '사업자번호 검증 완료 후 체험단 등록이 가능합니다', 403);
    }

    const { data: campaign, error } = await supabase
      .from('campaigns')
      .insert({
        advertiser_profile_id: advertiserProfile.id,
        ...data,
        status: 'recruiting',
      })
      .select()
      .single();

    if (error) {
      return errorResponse(c, error.message, 500);
    }

    return successResponse(c, {
      campaign,
      message: '체험단이 등록되었습니다!',
    }, 201);
  });

  // Get advertiser's campaigns
  campaigns.get('/advertiser/my', async (c) => {
    const supabase = c.get('supabase');

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: advertiserProfile } = await supabase
      .from('advertiser_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!advertiserProfile) {
      return errorResponse(c, '광고주 프로필이 필요합니다', 403);
    }

    const { data: campaigns, error } = await supabase
      .from('campaigns')
      .select(`
        *,
        applications(count)
      `)
      .eq('advertiser_profile_id', advertiserProfile.id)
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse(c, error.message, 500);
    }

    return successResponse(c, { campaigns });
  });

  // Get campaign applications (advertiser only)
  campaigns.get('/:id/applications', async (c) => {
    const supabase = c.get('supabase');
    const id = c.req.param('id');

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    // Verify ownership
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('advertiser_profile_id')
      .eq('id', id)
      .single();

    if (!campaign) {
      return errorResponse(c, '체험단을 찾을 수 없습니다', 404);
    }

    const { data: advertiserProfile } = await supabase
      .from('advertiser_profiles')
      .select('user_id')
      .eq('id', campaign.advertiser_profile_id)
      .single();

    if (!advertiserProfile || advertiserProfile.user_id !== user.id) {
      return errorResponse(c, '접근 권한이 없습니다', 403);
    }

    const { data: applications, error } = await supabase
      .from('applications')
      .select(`
        *,
        influencer_profile:influencer_profiles(
          birth_date,
          user:profiles(name, email, phone),
          channels:influencer_channels(*)
        )
      `)
      .eq('campaign_id', id)
      .order('created_at', { ascending: true });

    if (error) {
      return errorResponse(c, error.message, 500);
    }

    return successResponse(c, { applications });
  });

  // Close recruitment
  campaigns.patch('/:id/close', async (c) => {
    const supabase = c.get('supabase');
    const id = c.req.param('id');

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: campaign } = await supabase
      .from('campaigns')
      .select('status, advertiser_profile_id')
      .eq('id', id)
      .single();

    if (!campaign) {
      return errorResponse(c, '체험단을 찾을 수 없습니다', 404);
    }

    const { data: advertiserProfile } = await supabase
      .from('advertiser_profiles')
      .select('user_id')
      .eq('id', campaign.advertiser_profile_id)
      .single();

    if (!advertiserProfile || advertiserProfile.user_id !== user.id) {
      return errorResponse(c, '접근 권한이 없습니다', 403);
    }

    if (campaign.status !== 'recruiting') {
      return errorResponse(c, '이미 모집이 종료되었습니다', 400);
    }

    const { error } = await supabase
      .from('campaigns')
      .update({ status: 'recruitment_closed' })
      .eq('id', id);

    if (error) {
      return errorResponse(c, error.message, 500);
    }

    return successResponse(c, { message: '모집이 종료되었습니다' });
  });

  // Select participants
  campaigns.post('/:id/select', async (c) => {
    const supabase = c.get('supabase');
    const id = c.req.param('id');
    const { selected_application_ids } = await c.req.json();

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: campaign } = await supabase
      .from('campaigns')
      .select('status, recruitment_count, advertiser_profile_id')
      .eq('id', id)
      .single();

    if (!campaign) {
      return errorResponse(c, '체험단을 찾을 수 없습니다', 404);
    }

    const { data: advertiserProfile } = await supabase
      .from('advertiser_profiles')
      .select('user_id')
      .eq('id', campaign.advertiser_profile_id)
      .single();

    if (!advertiserProfile || advertiserProfile.user_id !== user.id) {
      return errorResponse(c, '접근 권한이 없습니다', 403);
    }

    if (campaign.status !== 'recruitment_closed') {
      return errorResponse(c, '먼저 모집을 종료해주세요', 400);
    }

    if (!selected_application_ids || selected_application_ids.length === 0) {
      return errorResponse(c, '최소 1명 이상 선정해주세요', 400);
    }

    if (selected_application_ids.length > campaign.recruitment_count) {
      return errorResponse(c, '모집 인원을 초과할 수 없습니다', 400);
    }

    // Update selected
    const { error: selectedError } = await supabase
      .from('applications')
      .update({ status: 'selected', selected_at: new Date().toISOString() })
      .in('id', selected_application_ids);

    if (selectedError) {
      return errorResponse(c, selectedError.message, 500);
    }

    // Update rejected
    const { error: rejectedError } = await supabase
      .from('applications')
      .update({ status: 'rejected' })
      .eq('campaign_id', id)
      .not('id', 'in', `(${selected_application_ids.join(',')})`)
      .eq('status', 'pending');

    if (rejectedError) {
      return errorResponse(c, rejectedError.message, 500);
    }

    // Update campaign status
    const { error: campaignError } = await supabase
      .from('campaigns')
      .update({ status: 'selection_completed' })
      .eq('id', id);

    if (campaignError) {
      return errorResponse(c, campaignError.message, 500);
    }

    return successResponse(c, {
      message: '체험단 선정이 완료되었습니다',
      selected_count: selected_application_ids.length,
    });
  });

  app.route('/campaigns', campaigns);
};
