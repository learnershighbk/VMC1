import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { AppEnv, AppContext } from '@/backend/hono/context';
import { advertiserProfileSchema } from '../schemas';
import { successResponse, errorResponse } from '@/backend/http/response';

// Custom error handler for zValidator
const validationErrorHandler = (result: any, c: any) => {
  if (!result.success) {
    const firstError = result.error.errors[0];
    const message = firstError?.message || '입력값을 확인해주세요';
    return errorResponse(c as AppContext, message, 400);
  }
};

export const registerAdvertiserRoutes = (app: Hono<AppEnv>) => {
  const advertiser = new Hono<AppEnv>();

  // Get advertiser profile
  advertiser.get('/profile', async (c) => {
    const supabase = c.get('supabase');
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: profile } = await supabase
      .from('advertiser_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    return successResponse(c, { profile });
  });

  // Create or update advertiser profile
  advertiser.post('/profile', zValidator('json', advertiserProfileSchema, validationErrorHandler), async (c) => {
    const supabase = c.get('supabase');
    const data = c.req.valid('json');
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    // Check if user role is advertiser
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userProfile?.role !== 'advertiser') {
      return errorResponse(c, '광고주만 접근 가능합니다', 403);
    }

    // Check for duplicate business registration number
    const { data: existing } = await supabase
      .from('advertiser_profiles')
      .select('id, user_id')
      .eq('business_registration_number', data.business_registration_number)
      .single();

    if (existing && existing.user_id !== user.id) {
      return errorResponse(c, '이미 등록된 사업자등록번호입니다', 409);
    }

    try {
      const { data: profile, error } = await supabase
        .from('advertiser_profiles')
        .upsert({
          user_id: user.id,
          ...data,
          verification_status: 'verified',
          verified_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        })
        .select()
        .single();

      if (error) {
        return errorResponse(c, error.message, 500);
      }

      return successResponse(c, {
        profile,
        message: '광고주 정보가 저장되었습니다.',
      }, 201);
    } catch (error) {
      return errorResponse(c, '프로필 저장 중 오류가 발생했습니다', 500);
    }
  });

  app.route('/advertiser', advertiser);
};
