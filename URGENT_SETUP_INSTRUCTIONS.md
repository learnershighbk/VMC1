# ⚠️ 긴급: 회원가입 오류 해결 완료 및 설정 안내

## 📌 현재 상황

코드 레벨의 모든 에러를 수정했습니다! ✅
- TypeScript 타입 에러 수정 완료
- 빌드 성공 확인 (npm run build ✅)
- 모든 lint 에러 해결

**하지만**: 아직 `.env.local` 파일이 없어서 **회원가입이 작동하지 않습니다**.

## 🔴 반드시 해야 할 설정 (5분 소요)

### 1단계: .env.local 파일 생성

**위치**: `c:\Users\KDIS\Documents\Projects_VMC\supernext\.env.local`

**내용**:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# API Configuration
NEXT_PUBLIC_API_BASE_URL=/api
```

**파일 생성 방법** (Windows):

**방법 A - VS Code 사용**:
1. VS Code에서 프로젝트 열기
2. 프로젝트 루트에서 새 파일 생성
3. 파일명: `.env.local` (점으로 시작!)
4. 위 내용 붙여넣기

**방법 B - PowerShell 사용**:
```powershell
cd c:\Users\KDIS\Documents\Projects_VMC\supernext
New-Item -Path ".env.local" -ItemType File
notepad .env.local
# 위 내용을 복사해서 붙여넣고 저장
```

**방법 C - 메모장 사용**:
1. 메모장 실행
2. 위 내용 붙여넣기
3. "다른 이름으로 저장" → `c:\Users\KDIS\Documents\Projects_VMC\supernext\.env.local`
4. **중요**: 파일 형식을 "모든 파일"로 선택!

---

### 2단계: Supabase 키 입력

1. 웹 브라우저에서 https://supabase.com/dashboard 접속
2. 로그인 (계정이 없으면 회원가입)
3. 프로젝트 선택 (없으면 "New Project" 클릭하여 생성)
4. 왼쪽 하단 **⚙️ Settings** 클릭
5. 왼쪽 메뉴에서 **API** 클릭

**복사할 값**:
- **Project URL**: `https://xxxxx.supabase.co` 형태
  - → `.env.local`의 `NEXT_PUBLIC_SUPABASE_URL`과 `SUPABASE_URL`에 입력
- **anon public** (눈 아이콘 클릭하여 표시):
  - → `.env.local`의 `NEXT_PUBLIC_SUPABASE_ANON_KEY`에 입력
- **service_role** (눈 아이콘 클릭하여 표시):
  - → `.env.local`의 `SUPABASE_SERVICE_ROLE_KEY`에 입력
  - ⚠️ **주의**: 이 키는 절대 GitHub에 올리거나 공개하지 마세요!

**입력 예시**:
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODY1NjQ4MDAsImV4cCI6MjAwMjE0MDgwMH0.abc123...
SUPABASE_URL=https://abcdefghijk.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY4NjU2NDgwMCwiZXhwIjoyMDAyMTQwODAwfQ.xyz789...

NEXT_PUBLIC_API_BASE_URL=/api
```

---

### 3단계: 데이터베이스 테이블 생성

1. Supabase 대시보드에서 왼쪽 메뉴 **SQL Editor** 클릭
2. **+ New query** 버튼 클릭
3. Windows 탐색기에서 `c:\Users\KDIS\Documents\Projects_VMC\supernext\supabase\migrations\0003_fix_profiles_table.sql` 파일 열기
4. 파일의 **전체 내용** 복사 (Ctrl+A → Ctrl+C)
5. Supabase SQL Editor에 붙여넣기 (Ctrl+V)
6. 오른쪽 하단 **Run** 버튼 클릭 (또는 Ctrl+Enter)
7. **성공 메시지 확인**: 
   ```
   Success. No rows returned
   NOTICE: 데이터베이스 스키마 재생성 완료
   ```

**테이블 생성 확인**:
1. 왼쪽 메뉴 **Table Editor** 클릭
2. 다음 7개 테이블이 보여야 합니다:
   - ✅ profiles
   - ✅ terms_agreements
   - ✅ influencer_profiles
   - ✅ influencer_channels
   - ✅ advertiser_profiles
   - ✅ campaigns
   - ✅ applications

---

### 4단계: 개발 서버 재시작

```powershell
# 현재 실행 중인 서버가 있다면 Ctrl+C로 중지

# 프로젝트 폴더로 이동
cd c:\Users\KDIS\Documents\Projects_VMC\supernext

# 개발 서버 시작
npm run dev
```

서버가 시작되면:
```
✓ Ready in 2.5s
○ Local: http://localhost:3000
```

---

### 5단계: 회원가입 테스트 🎯

1. **브라우저**에서 http://localhost:3000/signup 접속
2. **F12** 키를 눌러 개발자 도구 열기
3. **Console** 탭 선택
4. 회원가입 폼 작성:
   - 이름: `홍길동`
   - 휴대폰: `010-1234-5678`
   - 이메일: `test1@example.com` (매번 다른 이메일 사용!)
   - 비밀번호: `Test1234!` (8자 이상, 영문+숫자 조합)
   - 역할: **인플루언서** 또는 **광고주** 선택
   - 약관 동의 체크 ✅

5. **회원가입** 버튼 클릭

**✅ 성공 시**:
- Console에 다음과 같은 로그가 표시됩니다:
  ```
  Submitting signup request... {email: "test1@example.com", role: "influencer"}
  Signup response: {success: true, data: {...}}
  ```
- 자동으로 온보딩 페이지로 이동:
  - 인플루언서: `/onboarding/influencer`
  - 광고주: `/onboarding/advertiser`

**❌ 실패 시**:
- Console에 에러 메시지가 표시됩니다
- 아래 "문제 해결" 섹션 참고

---

## 🔧 문제 해결

### ❌ "Supabase 연결이 설정되지 않았습니다"

**원인**: `.env.local` 파일이 없거나 환경 변수가 잘못됨

**해결**:
1. `.env.local` 파일이 프로젝트 루트(`c:\Users\KDIS\Documents\Projects_VMC\supernext`)에 있는지 확인
2. 파일 내용 확인:
   - URL이 `https://`로 시작하는지
   - 키 값에 공백이 없는지
   - 따옴표를 사용하지 않았는지
3. 서버를 완전히 중지하고 재시작

### ❌ "Could not find the table 'profiles'"

**원인**: 데이터베이스 마이그레이션이 실행되지 않음

**해결**:
1. Supabase 대시보드 → Table Editor 확인
2. `profiles` 테이블이 없으면 3단계 다시 실행
3. SQL 실행 시 에러가 있었는지 확인
4. 에러가 있다면 먼저 기존 테이블 삭제 후 재실행

### ❌ "이미 사용 중인 이메일입니다"

**원인**: 같은 이메일로 이미 가입됨

**해결**:
- 다른 이메일 주소로 시도 (예: test2@example.com, test3@example.com)
- 또는 Supabase Table Editor → profiles에서 해당 사용자 삭제

### ❌ "프로필 생성 실패: ..."

**원인**: 데이터베이스 스키마 문제

**해결**:
1. Supabase Table Editor에서 각 테이블의 컬럼 확인
2. `profiles` 테이블에 다음 컬럼이 있는지 확인:
   - id, name, phone, email, role, created_at, updated_at
3. 없으면 3단계(마이그레이션) 다시 실행

---

## 📋 체크리스트

설정을 완료했는지 확인하세요:

- [ ] `.env.local` 파일 생성 완료
- [ ] Supabase Project URL 입력 완료
- [ ] anon public 키 입력 완료
- [ ] service_role 키 입력 완료
- [ ] SQL 마이그레이션 실행 완료
- [ ] Table Editor에서 7개 테이블 확인
- [ ] 개발 서버 재시작 완료
- [ ] 회원가입 테스트 성공

---

## 💡 추가 정보

### 코드에서 수정된 내용

**수정 파일**: `src/features/auth/backend/route.ts`

**변경 사항**:
1. ❌ 삭제: `import type { AppContext } from '@/backend/hono/context';` (불필요)
2. ❌ 삭제: `(result as any)` → ✅ `result` 직접 사용
3. ❌ 삭제: `(c as AppContext)` → ✅ `c` 직접 사용

이러한 변경으로 TypeScript 타입 에러가 해결되었습니다.

### 환경 변수 파일 보안

`.env.local` 파일은:
- ✅ `.gitignore`에 이미 등록되어 있어 Git에 커밋되지 않습니다
- ⚠️ 절대 GitHub, 공개 저장소, 이메일 등으로 공유하지 마세요
- ⚠️ `SUPABASE_SERVICE_ROLE_KEY`는 특히 주의!

### 개발 중 팁

- 매 회원가입마다 **다른 이메일** 사용
- 같은 이메일로 재가입 시 → Supabase Table Editor에서 삭제 후 재시도
- Console과 Network 탭을 항상 열어두고 에러 확인

---

## 🎉 완료!

모든 설정을 마치면 회원가입이 정상 작동합니다.

궁금한 점이 있거나 문제가 발생하면:
1. 브라우저 Console의 에러 메시지 확인
2. 서버 터미널의 로그 확인
3. Supabase Table Editor에서 데이터 확인

**행운을 빕니다!** 🚀
