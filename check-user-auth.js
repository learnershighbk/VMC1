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

const envPath = path.join(process.cwd(), '.env.local');
const env = loadEnvFile(envPath);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkUserAuth() {
  try {
    console.log('사용자 인증 정보 확인...');

    // 모든 사용자 목록 조회
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();

    if (userError) {
      console.error('사용자 조회 오류:', userError);
      return;
    }

    const user = users.users.find(u => u.email && u.email.includes('naver.com'));

    if (!user) {
      console.log('❌ naver.com 도메인 사용자를 찾을 수 없음');
      console.log('전체 사용자 목록:');
      users.users.forEach(u => {
        if (u.email) console.log(`- ${u.email}`);
      });
      return;
    }

    console.log('✅ 사용자 발견:', {
      id: user.id,
      email: user.email,
      created_at: user.created_at,
      email_confirmed_at: user.email_confirmed_at,
      last_sign_in_at: user.last_sign_in_at
    });

    // 사용자 인증 메타데이터 확인 (비밀번호 해시 등)
    console.log('\n🔐 사용자 인증 메타데이터:');
    console.log(JSON.stringify(user.user_metadata, null, 2));
    console.log('\n📱 앱 메타데이터:');
    console.log(JSON.stringify(user.app_metadata, null, 2));

    // 프로필 정보 확인
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('프로필 조회 오류:', profileError);
    } else if (profile) {
      console.log('\n👤 프로필 정보:', profile);
    } else {
      console.log('\n❌ 프로필 정보 없음');
    }

  } catch (error) {
    console.error('오류 발생:', error);
  }
}

checkUserAuth();
