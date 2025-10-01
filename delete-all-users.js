// 모든 사용자 정보를 완전히 삭제하는 스크립트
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

const supabaseUrl = env.SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('환경 변수가 설정되지 않았습니다.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

async function deleteAllUsers() {
  try {
    console.log('🚨 모든 사용자 정보를 완전히 삭제합니다...');

    // 1. 먼저 모든 사용자를 조회
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
      console.error('사용자 목록 조회 오류:', listError);
      return;
    }

    console.log(`총 ${users.users.length}명의 사용자를 발견했습니다.`);

    // 2. 각 사용자를 삭제
    for (const user of users.users) {
      console.log(`사용자 삭제 중: ${user.email} (${user.id})`);

      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);

      if (deleteError) {
        console.error(`사용자 삭제 실패 (${user.email}):`, deleteError);
      } else {
        console.log(`✅ 사용자 삭제 완료: ${user.email}`);
      }
    }

    console.log('🎉 모든 사용자 삭제가 완료되었습니다.');

  } catch (error) {
    console.error('삭제 작업 중 오류 발생:', error);
  }
}

deleteAllUsers();
