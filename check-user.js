const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// 환경 변수 파일 읽기
function loadEnvFile(filePath) {
  try {
    const envContent = fs.readFileSync(filePath, 'utf8');
    const lines = envContent.split('\n');
    const env = {};

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          env[key] = valueParts.join('=');
        }
      }
    });

    return env;
  } catch (error) {
    console.error('환경 변수 파일 읽기 오류:', error.message);
    return {};
  }
}

// 환경 변수 로드
const envPath = path.join(process.cwd(), '.env.local');
const env = loadEnvFile(envPath);

// 환경 변수 확인
console.log('환경 변수 확인:', {
  url: env.NEXT_PUBLIC_SUPABASE_URL ? '설정됨' : '미설정',
  key: env.SUPABASE_SERVICE_ROLE_KEY ? '설정됨' : '미설정'
});

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkUser() {
  try {
    console.log('환경 변수 확인:', {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL ? '설정됨' : '미설정',
      key: process.env.SUPABASE_SERVICE_ROLE_KEY ? '설정됨' : '미설정'
    });

    // auth.users 테이블에서 이메일 확인
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();

    if (userError) {
      console.error('사용자 조회 오류:', userError);
      return;
    }

    console.log('총 사용자 수:', users.users.length);

    const foundUser = users.users.find(user => user.email === 'seeeker99@naver.com');

    if (foundUser) {
      console.log('✅ 사용자 발견:', {
        id: foundUser.id,
        email: foundUser.email,
        created_at: foundUser.created_at,
        email_confirmed_at: foundUser.email_confirmed_at
      });

      // profiles 테이블 확인
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', foundUser.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('프로필 조회 오류:', profileError);
      } else if (profile) {
        console.log('✅ 프로필 발견:', profile);
      } else {
        console.log('❌ 프로필 없음');
      }
    } else {
      console.log('❌ 사용자를 찾을 수 없음');

      // 모든 사용자 목록 출력
      console.log('\n📋 모든 사용자 목록:');
      users.users.forEach(user => {
        console.log(`- ${user.email} (${user.id})`);
      });
    }
  } catch (error) {
    console.error('오류 발생:', error);
  }
}

checkUser();
