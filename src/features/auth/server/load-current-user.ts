import "server-only";

import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import type { CurrentUserSnapshot } from "../types";

const mapUser = (
  user: User,
  role: 'influencer' | 'advertiser',
  name: string,
  representativeName?: string | null
) => ({
  id: user.id,
  email: user.email,
  name,
  representativeName,
  appMetadata: user.app_metadata ?? {},
  userMetadata: user.user_metadata ?? {},
  role: role as 'influencer' | 'advertiser' | null,
});

export const loadCurrentUser = async (): Promise<CurrentUserSnapshot> => {
  try {
    const supabase = await createSupabaseServerClient();
    console.log('🔄 서버사이드 사용자 정보 로딩 시작');

    const result = await supabase.auth.getUser();
    const user = result.data.user;

    if (user) {
      console.log('✅ 서버사이드 인증된 사용자 발견:', user.email);

      // Fetch user profile to get role and name
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, name')
        .eq('id', user.id)
        .maybeSingle() as { data: { role: 'influencer' | 'advertiser'; name: string } | null; error: any };

      if (profileError) {
        console.error('❌ 서버사이드 프로필 조회 오류:', profileError);
        return { status: "unauthenticated", user: null };
      }

      if (!profile) {
        console.log('ℹ️ 서버사이드 프로필 정보 없음 - 온보딩 필요');
        return { status: "unauthenticated", user: null };
      }

      let representativeName: string | null = null;

      // If user is advertiser, fetch representative name from advertiser_profiles
      if (profile.role === 'advertiser') {
        const { data: advertiserProfile, error: advertiserError } = await supabase
          .from('advertiser_profiles')
          .select('representative_name')
          .eq('user_id', user.id)
          .maybeSingle() as { data: { representative_name: string | null } | null; error: any };

        if (advertiserError) {
          console.error('Advertiser profile fetch error:', advertiserError);
        } else if (advertiserProfile) {
          representativeName = advertiserProfile.representative_name ?? null;
        }
      }

      return {
        status: "authenticated",
        user: mapUser(
          user,
          profile.role,
          profile.name,
          representativeName
        ),
      };
    }

    return { status: "unauthenticated", user: null };
  } catch (error) {
    console.error('❌ 서버사이드 사용자 정보 로딩 중 오류:', error);
    return { status: "unauthenticated", user: null };
  }
};
