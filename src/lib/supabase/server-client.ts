import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/constants/env";
import type { Database } from "./database.types";

type WritableCookieStore = Awaited<ReturnType<typeof cookies>> & {
  set?: (options: {
    name: string;
    value: string;
    path?: string;
    expires?: Date;
    maxAge?: number;
    httpOnly?: boolean;
    sameSite?: "lax" | "strict" | "none";
    secure?: boolean;
  }) => void;
};

export const createSupabaseServerClient = async (): Promise<
  SupabaseClient<Database>
> => {
  // 환경 변수 검증 (개발 환경에서는 플레이스홀더 허용)
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error('❌ Supabase 서버 클라이언트 초기화 실패: 환경 변수가 설정되지 않았습니다.');
    throw new Error('Supabase 환경 변수가 설정되지 않았습니다. .env.local 파일을 확인하세요.');
  }

  // 플레이스홀더 값이 있는 경우 경고만 출력하고 계속 진행
  if (env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') ||
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder')) {
    console.warn('⚠️ 플레이스홀더 Supabase 설정이 감지되었습니다. 실제 Supabase 프로젝트로 교체하세요.');
  }

  try {
    const cookieStore = (await cookies()) as WritableCookieStore;

    const client = createServerClient<Database>(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                if (typeof cookieStore.set === "function") {
                  cookieStore.set({ name, value, ...options });
                }
              });
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      }
    );

    console.log('✅ Supabase 서버 클라이언트 초기화 성공');
    return client;
  } catch (error) {
    console.error('❌ Supabase 서버 클라이언트 초기화 오류:', error);
    throw error;
  }
};
