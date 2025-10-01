import { z } from 'zod';

const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('올바른 Supabase URL을 입력하세요'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase 익명 키를 입력하세요'),
});

// Skip validation during build time
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build';

const _clientEnv = clientEnvSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

// 개발 환경에서는 더 자세한 에러 메시지 출력
if (!_clientEnv.success && !isBuildTime) {
  console.warn('⚠️ 환경 변수 검증 실패: 플레이스홀더 값으로 설정됩니다.');
  console.warn('실제 Supabase 연결을 위해서는 .env.local 파일을 생성하고 실제 값으로 설정하세요.');
  console.warn('');
  console.warn('필요한 환경 변수:');
  console.warn('- NEXT_PUBLIC_SUPABASE_URL: Supabase 프로젝트 URL');
  console.warn('- NEXT_PUBLIC_SUPABASE_ANON_KEY: Supabase 익명 키');
  console.warn('- SUPABASE_SERVICE_ROLE_KEY: 서비스 롤 키');
  console.warn('');
  console.warn('해결 방법:');
  console.warn('1. .env.local 파일을 생성하세요');
  console.warn('2. 다음 내용을 추가하세요:');
  console.warn('   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co');
  console.warn('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here');
  console.warn('   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here');
  console.warn('');
  console.warn('자세한 에러 내용:', _clientEnv.error.flatten().fieldErrors);

  // 개발 환경에서는 경고만 출력하고 기본값 사용
  console.warn('현재 플레이스홀더 값으로 설정되어 회원가입이 정상 동작하지 않을 수 있습니다.');
}

export const env: ClientEnv = _clientEnv.success
  ? _clientEnv.data
  : {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    };
