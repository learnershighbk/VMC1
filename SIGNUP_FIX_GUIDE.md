# 회원가입 오류 해결 가이드

## 📋 오류 진단

**오류 메시지**: `프로필 생성 실패: Could not find the 'email' column of 'profiles' in the schema cache`

**원인**: 
1. Supabase 데이터베이스에 마이그레이션이 적용되지 않았습니다
2. 환경 변수(.env.local)가 설정되지 않았거나 잘못 설정되었습니다

---

## ✅ 해결 방법 (필수 3단계)

### 1단계: 환경 변수 설정

프로젝트 루트 폴더에 `.env.local` 파일을 생성하고 아래 내용을 입력하세요:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# API Configuration
NEXT_PUBLIC_API_BASE_URL=/api
```

**Supabase 키 확인 방법**:
1. [Supabase 대시보드](https://supabase.com/dashboard) 로그인
2. 왼쪽 하단 **Settings** (톱니바퀴 아이콘) 클릭
3. **API** 메뉴 선택
4. 다음 값들을 복사:
   - **Project URL**: `your-project-id.supabase.co` 형태
   - **anon public** 키
   - **service_role** 키 ⚠️ 절대 공개하지 마세요!

---

### 2단계: 데이터베이스 마이그레이션 실행 ⭐ 가장 중요!

1. [Supabase 대시보드](https://supabase.com/dashboard) > 왼쪽 메뉴 **SQL Editor** 클릭

2. 프로젝트의 `supabase/migrations/0002_create_blog_review_saas_schema.sql` 파일을 엽니다

3. 파일의 **전체 내용**을 복사합니다

4. Supabase SQL Editor에 붙여넣기

5. **Run** 버튼 클릭 (또는 Cmd/Ctrl + Enter)

6. 성공 메시지 확인: `블로그 체험단 SaaS 스키마 생성 완료`

**확인 방법**:
1. 왼쪽 메뉴 **Table Editor** 클릭
2. 다음 테이블들이 생성되었는지 확인:
   - ✅ profiles
   - ✅ terms_agreements
   - ✅ influencer_profiles
   - ✅ influencer_channels
   - ✅ advertiser_profiles
   - ✅ campaigns
   - ✅ applications

---

### 3단계: 개발 서버 재시작

환경 변수를 적용하기 위해 개발 서버를 재시작합니다:

```bash
# 현재 실행 중인 서버 중지 (Ctrl + C)

# 개발 서버 다시 시작
npm run dev
```

---

## 🧪 테스트

1. 브라우저에서 [http://localhost:3000/signup](http://localhost:3000/signup) 접속
2. 회원가입 폼 작성:
   - 이름
   - 휴대폰번호 (010-0000-0000 형식)
   - 이메일
   - 비밀번호 (8자 이상, 영문/숫자/특수문자 중 2가지 조합)
   - 역할 선택 (인플루언서 or 광고주)
   - 약관 동의 체크
3. **회원가입** 버튼 클릭
4. 성공 시 → 온보딩 페이지로 이동

---

## 🔍 여전히 문제가 발생하나요?

### 에러: "Supabase 연결이 설정되지 않았습니다"
→ `.env.local` 파일이 프로젝트 **루트 폴더**에 있는지 확인
→ 개발 서버를 재시작했는지 확인

### 에러: "데이터베이스 테이블이 생성되지 않았습니다"
→ 2단계 (마이그레이션 실행)을 다시 수행
→ Supabase Table Editor에서 테이블 목록 확인

### 에러: "이메일 또는 비밀번호가 올바르지 않습니다"
→ Supabase 프로젝트 설정에서 이메일 인증이 활성화되어 있는지 확인
→ Settings > Authentication > Email Auth 확인

---

## 📝 개선 사항

다음과 같은 개선 작업이 완료되었습니다:

### 1. 마이그레이션 파일 개선
- ✅ 모든 `CREATE TABLE`에 `IF NOT EXISTS` 추가
- ✅ 모든 `CREATE INDEX`에 `IF NOT EXISTS` 추가
- ✅ 멱등성(idempotent) 보장 - 여러 번 실행해도 안전

### 2. 백엔드 에러 핸들링 개선
- ✅ 스키마 캐시 에러 시 명확한 안내 메시지 표시
- ✅ Supabase 연결 확인 로직 추가
- ✅ 상세한 에러 로깅

### 3. 코드 품질
- ✅ ESLint: 에러 없음
- ✅ TypeScript: 타입 체크 통과
- ✅ Build: 성공

---

## 📚 추가 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js 15 공식 문서](https://nextjs.org/docs)
- 프로젝트 내 `QUICK_START.md` 파일 참조
- 프로젝트 내 `README.md` 파일 참조
