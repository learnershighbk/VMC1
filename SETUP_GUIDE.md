# 회원가입 문제 해결 가이드

## 수정된 내용

### 최신 수정 (404 에러 해결)

**문제**: `Request failed with status code 404` - API 엔드포인트를 찾을 수 없음

**원인**: 
1. Next.js 15 App Router와 Hono의 통합 방식이 잘못됨
2. Hono 앱의 basePath가 설정되지 않음
3. Singleton 패턴이 개발 모드에서 HMR을 방해함

**해결**:
1. `src/app/api/[[...hono]]/route.ts`: `hono/vercel` 대신 직접 `fetch` 사용
2. `src/backend/hono/app.ts`: basePath를 `/api`로 설정
3. 개발 모드에서 앱 캐싱 비활성화

### 이전 수정 사항

회원가입 기능이 작동하지 않는 문제를 해결하기 위해 다음과 같은 수정을 했습니다:

### 1. API 클라이언트 기본 URL 설정
- **문제**: `apiClient`의 `baseURL`이 빈 문자열로 설정되어 API 요청이 실패
- **해결**: 기본값을 `/api`로 설정하여 환경 변수가 없어도 작동하도록 수정
- **파일**: `src/lib/remote/api-client.ts`

### 2. 상세한 에러 로깅 추가
- **문제**: 에러 발생 시 정확한 원인 파악이 어려움
- **해결**: 백엔드와 프론트엔드에 상세한 콘솔 로그 추가
- **파일**: 
  - `src/features/auth/backend/route.ts`
  - `src/app/signup/page.tsx`

### 3. 환경 변수 설정 가이드 추가
- **문제**: 필수 환경 변수 누락
- **해결**: README에 환경 설정 섹션 추가
- **파일**: `README.md`

## 설정 방법

### 1단계: 환경 변수 파일 생성

프로젝트 루트 디렉토리에 `.env.local` 파일을 생성하고 다음 내용을 입력하세요:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# API Configuration
NEXT_PUBLIC_API_BASE_URL=/api
```

### 2단계: Supabase 프로젝트 설정

1. [Supabase](https://supabase.com)에 로그인
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. **Settings** > **API** 메뉴로 이동
4. 다음 값을 복사:
   - **URL**: `NEXT_PUBLIC_SUPABASE_URL`과 `SUPABASE_URL`에 입력
   - **anon public**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`에 입력
   - **service_role** (주의: 절대 공개하지 마세요): `SUPABASE_SERVICE_ROLE_KEY`에 입력

### 3단계: 데이터베이스 마이그레이션 실행

Supabase 대시보드의 **SQL Editor**에서 다음 파일들을 순서대로 실행:

1. `supabase/migrations/0001_create_example_table.sql`
2. `supabase/migrations/0002_create_blog_review_saas_schema.sql`

**또는** Supabase CLI 사용:

```bash
# Supabase CLI 설치
npm install -g supabase

# 프로젝트와 연결
supabase link --project-ref your-project-ref

# 마이그레이션 실행
supabase db push
```

### 4단계: 개발 서버 재시작

```bash
# 기존 서버 중지 (Ctrl+C)

# 개발 서버 시작
npm run dev
```

## 문제 진단 방법

### 1. 브라우저 개발자 도구 확인

1. **F12** 키를 눌러 개발자 도구 열기
2. **Console** 탭 확인
   - 에러 메시지가 있는지 확인
   - "Submitting signup request..."로 시작하는 로그 확인
3. **Network** 탭 확인
   - `/api/auth/signup` 요청 찾기
   - Status Code 확인 (200이 아니면 에러)
   - Response 내용 확인

### 2. 서버 콘솔 확인

개발 서버를 실행한 터미널에서:
- "User created:", "Profile created for user:", "Signup completed for user:" 로그 확인
- 에러 메시지 확인

### 3. 일반적인 에러와 해결 방법

#### "Auth signup error: Invalid login credentials"
- **원인**: 이메일이 이미 존재하거나 비밀번호 정책 위반
- **해결**: 다른 이메일로 시도하거나 더 강력한 비밀번호 사용

#### "프로필 생성 실패: new row violates row-level security policy"
- **원인**: RLS 정책 문제 또는 service_role_key 미설정
- **해결**: 
  1. `.env.local`에 `SUPABASE_SERVICE_ROLE_KEY`가 올바르게 설정되었는지 확인
  2. 개발 서버 재시작
  3. Supabase 대시보드에서 RLS 정책 확인

#### "약관 동의 저장 실패"
- **원인**: terms_agreements 테이블 문제
- **해결**: 
  1. 마이그레이션 파일이 정상 실행되었는지 확인
  2. Supabase Table Editor에서 `terms_agreements` 테이블 존재 확인

#### "Network Error" 또는 요청이 전송되지 않음
- **원인**: API 엔드포인트 연결 실패
- **해결**:
  1. `.env.local`에 `NEXT_PUBLIC_API_BASE_URL=/api` 설정 확인
  2. 개발 서버가 실행 중인지 확인
  3. 브라우저에서 `http://localhost:3000/api/auth/me`에 접속해서 API가 작동하는지 확인

## 테스트 방법

### 회원가입 테스트

1. 브라우저에서 `http://localhost:3000/signup` 접속
2. 개발자 도구 Console 탭 열기
3. 폼 작성:
   - 이름: 테스트
   - 휴대폰: 010-1234-5678
   - 이메일: test@example.com (매번 다른 이메일 사용)
   - 비밀번호: Test1234! (8자 이상, 영문+숫자 조합)
   - 역할: 인플루언서 또는 광고주 선택
   - 약관 동의 체크
4. "회원가입" 버튼 클릭
5. Console에서 로그 확인:
   ```
   Submitting signup request... {email: "test@example.com", role: "influencer"}
   Signup response: {success: true, data: {...}}
   ```
6. 성공 시 온보딩 페이지로 리다이렉트됨

### Supabase 데이터 확인

회원가입 성공 후 Supabase 대시보드에서 확인:

1. **Table Editor** > **profiles**: 새 레코드 확인
2. **Table Editor** > **terms_agreements**: 약관 동의 레코드 확인
3. **Authentication** > **Users**: auth.users에 사용자 추가 확인

## 추가 지원

문제가 지속되면 다음 정보를 제공해주세요:

1. 브라우저 Console의 에러 메시지 전체
2. 서버 터미널의 에러 로그
3. Network 탭의 `/api/auth/signup` 요청 Response
4. `.env.local` 파일 내용 (키 값은 마스킹해서)
