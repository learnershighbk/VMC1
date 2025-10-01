import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { AppEnv, AppContext } from '@/backend/hono/context';
import { influencerProfileSchema } from '../schemas';
import { successResponse, errorResponse } from '@/backend/http/response';

// Custom error handler for zValidator
const validationErrorHandler = (result: any, c: any) => {
  if (!result.success) {
    const firstError = result.error.errors[0];
    const message = firstError?.message || '입력값을 확인해주세요';
    return errorResponse(c as AppContext, message, 400);
  }
};

export const registerInfluencerRoutes = (app: Hono<AppEnv>) => {
  const influencer = new Hono<AppEnv>();

  // Get influencer profile
  influencer.get('/profile', async (c) => {
    const supabase = c.get('supabase');
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: profile } = await supabase
      .from('influencer_profiles')
      .select('*, influencer_channels(*)')
      .eq('user_id', user.id)
      .single();

    return successResponse(c, { profile });
  });

  // Create or update influencer profile
  influencer.post('/profile', zValidator('json', influencerProfileSchema, validationErrorHandler), async (c) => {
    const supabase = c.get('supabase');
    const data = c.req.valid('json');
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    // Check if user role is influencer
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userProfile?.role !== 'influencer') {
      return errorResponse(c, '인플루언서만 접근 가능합니다', 403);
    }

    try {
      // Upsert influencer profile
      const { data: profile, error: profileError } = await supabase
        .from('influencer_profiles')
        .upsert({
          user_id: user.id,
          birth_date: data.birth_date,
          verification_status: 'verified',
          verified_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        })
        .select()
        .single();

      if (profileError) {
        return errorResponse(c, profileError.message, 500);
      }

      // Delete existing channels and insert new ones
      await supabase
        .from('influencer_channels')
        .delete()
        .eq('influencer_profile_id', profile.id);

      const channelsToInsert = data.channels.map(channel => ({
        influencer_profile_id: profile.id,
        ...channel,
        verification_status: 'verified' as const,
        verified_at: new Date().toISOString(),
      }));

      const { error: channelsError } = await supabase
        .from('influencer_channels')
        .insert(channelsToInsert);

      if (channelsError) {
        return errorResponse(c, channelsError.message, 500);
      }

      return successResponse(c, {
        profile,
        message: '인플루언서 정보가 저장되었습니다.',
      }, 201);
    } catch (error) {
      return errorResponse(c, '프로필 저장 중 오류가 발생했습니다', 500);
    }
  });

  app.route('/influencer', influencer);
};
