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

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

async function createProfile() {
  try {
    console.log('프로필 생성 시작...');

    // 사용자 정보 조회
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();

    if (userError) {
      console.error('사용자 조회 오류:', userError);
      return;
    }

    const user = users.users.find(u => u.email === 'seeeker99@naver.com');

    if (!user) {
      console.error('사용자를 찾을 수 없습니다.');
      return;
    }

    console.log('사용자 발견:', user.email);

    // 프로필 생성
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        name: '김시커', // 사용자의 실제 이름
        phone: '010-1234-5678',
        email: user.email,
        role: 'influencer' // 또는 'advertiser'
      })
      .select()
      .single();

    if (profileError) {
      console.error('프로필 생성 오류:', profileError);
      return;
    }

    console.log('✅ 프로필 생성 성공:', profile);

    // 약관 동의 생성
    const { error: termsError } = await supabase
      .from('terms_agreements')
      .insert({
        user_id: user.id,
        terms_type: 'service',
        agreed: true
      });

    if (termsError) {
      console.error('약관 동의 생성 오류:', termsError);
    } else {
      console.log('✅ 약관 동의 생성 성공');
    }

    // 이메일 확인 업데이트
    const { error: emailConfirmError } = await supabase.auth.admin.updateUserById(
      user.id,
      { email_confirm: true }
    );

    if (emailConfirmError) {
      console.error('이메일 확인 업데이트 오류:', emailConfirmError);
    } else {
      console.log('✅ 이메일 확인 완료');
    }

  } catch (error) {
    console.error('오류 발생:', error);
  }
}

createProfile();
