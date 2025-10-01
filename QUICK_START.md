# 🚀 빠른 시작 가이드

## 현재 상황

에러: **"Could not find the table 'public.profiles' in the schema cache"**

**원인**: Supabase 데이터베이스에 테이블이 생성되지 않았습니다.

**해결**: 아래 단계를 따라 데이터베이스를 설정하세요.

---

## 📋 필수 단계 (순서대로 진행)

### 1단계: Supabase 프로젝트 확인

1. [Supabase](https://supabase.com) 로그인
2. 프로젝트가 없다면 **New Project** 클릭하여 생성
3. 프로젝트 이름, 데이터베이스 비밀번호 설정 (비밀번호 기억해두기!)
4. 리전 선택 (예: Northeast Asia - Seoul)
5. 프로젝트 생성 완료 대기 (약 2분 소요)

### 2단계: Supabase 키 복사

1. Supabase 대시보드에서 **Settings** (왼쪽 하단 톱니바퀴) 클릭
2. **API** 메뉴 선택
3. 다음 값들을 복사:

   - **Project URL**: `https://xxxxx.supabase.co` 형태
   - **anon public** 키 (복사 버튼 클릭)
   - **service_role** 키 (복사 버튼 클릭) ⚠️ 절대 공개하지 마세요!

### 3단계: 환경 변수 파일 생성

프로젝트 루트 폴더(`c:\Users\KDIS\Documents\Projects_VMC\supernext`)에 `.env.local` 파일을 생성하고 아래 내용을 붙여넣으세요:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=여기에_Project_URL_붙여넣기
NEXT_PUBLIC_SUPABASE_ANON_KEY=여기에_anon_public_키_붙여넣기
SUPABASE_URL=여기에_Project_URL_붙여넣기
SUPABASE_SERVICE_ROLE_KEY=여기에_service_role_키_붙여넣기

# API Configuration
NEXT_PUBLIC_API_BASE_URL=/api
```

**예시**:
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_URL=https://abcdefghijk.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

NEXT_PUBLIC_API_BASE_URL=/api
```

### 4단계: 데이터베이스 테이블 생성 ⭐ 가장 중요!

#### 방법 1: Supabase 대시보드에서 직접 실행 (권장)

1. Supabase 대시보드에서 **SQL Editor** 클릭 (왼쪽 메뉴)
2. **New Query** 버튼 클릭
3. 프로젝트 폴더에서 `supabase/migrations/0002_create_blog_review_saas_schema.sql` 파일 열기
4. 파일의 **전체 내용**을 복사
5. SQL Editor에 붙여넣기
6. 오른쪽 하단의 **Run** 버튼 클릭 (또는 Ctrl+Enter)
7. 성공 메시지 확인:
   ```
   Success. No rows returned
   블로그 체험단 SaaS 스키마 생성 완료
   ```

#### 방법 2: SQL 파일을 한 번에 복사

아래 내용을 Supabase SQL Editor에 복사하여 실행하세요:

<details>
<summary>📄 SQL 스크립트 보기 (클릭하여 펼치기)</summary>

```sql
-- 이 파일의 전체 내용:
-- supabase/migrations/0002_create_blog_review_saas_schema.sql
```

파일이 너무 길어서 직접 파일을 여는 것을 권장합니다.

</details>

#### 테이블 생성 확인

SQL 실행 후:
1. Supabase 대시보드에서 **Table Editor** 클릭
2. 다음 테이블들이 보여야 합니다:
   - ✅ profiles
   - ✅ terms_agreements
   - ✅ influencer_profiles
   - ✅ influencer_channels
   - ✅ advertiser_profiles
   - ✅ campaigns
   - ✅ applications

### 5단계: 개발 서버 재시작

```bash
# 터미널에서 Ctrl+C로 서버 중지
# 그 다음 재시작
npm run dev
```

### 6단계: 회원가입 테스트 🎉

1. 브라우저에서 `http://localhost:3000/signup` 접속
2. **F12** 눌러서 개발자 도구 열기
3. Console 탭 선택
4. 회원가입 폼 작성:
   - 이름: 테스트
   - 휴대폰: 010-1234-5678
   - 이메일: test@example.com (매번 다른 이메일 사용)
   - 비밀번호: Test1234! (8자 이상, 영문+숫자)
   - 역할: 인플루언서 또는 광고주 선택
   - 약관 동의 체크
5. **회원가입** 버튼 클릭

**성공 시 화면**:
- Console에 `Signup response: {success: true, ...}` 표시
- 자동으로 온보딩 페이지로 이동

---

## ✅ 체크리스트

완료한 항목에 체크하세요:

- [ ] Supabase 프로젝트 생성/확인
- [ ] API 키 복사 (URL, anon key, service_role key)
- [ ] `.env.local` 파일 생성 및 키 입력
- [ ] SQL 마이그레이션 실행
- [ ] Table Editor에서 테이블 생성 확인
- [ ] 개발 서버 재시작
- [ ] 회원가입 테스트 성공

---

## 🔍 문제 해결

### "Could not find the table" 에러가 계속 나오면?

1. **Table Editor 확인**:
   - Supabase → Table Editor
   - `profiles` 테이블이 보이는지 확인
   - 없으면 SQL을 다시 실행

2. **RLS 정책 확인**:
   - Table Editor → profiles → Policies
   - 정책들이 활성화되어 있는지 확인

3. **환경 변수 확인**:
   - `.env.local` 파일이 프로젝트 루트에 있는지
   - `SUPABASE_SERVICE_ROLE_KEY`가 올바른지
   - 서버를 재시작했는지

### SQL 실행 시 에러가 나면?

**"relation already exists" 에러**:
- 이미 테이블이 존재한다는 의미
- Table Editor에서 확인 후 회원가입 재시도

**"permission denied" 에러**:
- Supabase 프로젝트 소유자로 로그인했는지 확인

### 회원가입 후 이메일 확인이 필요하다면?

Supabase는 기본적으로 이메일 확인을 요구합니다:

1. **개발 중 이메일 확인 비활성화** (선택사항):
   - Supabase → Authentication → Settings
   - "Enable email confirmations" 끄기

2. **또는 실제 이메일 확인**:
   - 회원가입 후 이메일 확인
   - 확인 링크 클릭

---

## 📞 추가 도움이 필요하면?

문제가 지속되면 다음 정보를 제공해주세요:

1. 브라우저 Console의 에러 메시지 전체
2. 서버 터미널의 로그
3. Supabase Table Editor 스크린샷
4. `.env.local` 파일 내용 (키 값은 `****`로 마스킹)

---

**팁**: 이 가이드를 따라하면 5-10분 안에 회원가입이 정상 작동합니다! 🚀
