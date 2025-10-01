# 회원가입 500 에러 수정 가이드 🔧

## 🔍 진단 결과

**에러**: `AxiosError: Request failed with status code 500`  
**근본 원인**: Supabase 데이터베이스에 있는 자동 프로필 생성 트리거가 실패하고 있습니다.

### 문제 상세
1. `auth.users` 테이블에 트리거가 있어서 사용자 생성 시 자동으로 `profiles` 테이블에 레코드를 삽입하려고 시도
2. 트리거가 `phone` 필드를 null로 삽입하려 하지만, `profiles.phone`은 `NOT NULL` 제약조건이 있음
3. 또는 마이그레이션 순서 문제로 인해 트리거가 존재하지 않는 테이블을 참조

## ✅ 해결 방법

### 1단계: Supabase에서 트리거 제거 (필수!)

1. [Supabase 대시보드](https://supabase.com/dashboard) 로그인
2. 프로젝트 선택: `vwjakmyfeyxuzkaekulo`
3. 왼쪽 메뉴에서 **SQL Editor** 클릭
4. **New query** 버튼 클릭
5. 아래 SQL 코드를 복사하여 붙여넣기:

```sql
-- 자동 프로필 생성 트리거 제거
BEGIN;

-- 트리거 삭제
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 트리거 함수 삭제
DROP FUNCTION IF EXISTS handle_new_user();

COMMIT;
```

6. **Run** 버튼 클릭 (또는 Ctrl/Cmd + Enter)
7. 성공 메시지 확인

### 2단계: 개발 서버 재시작

서버를 재시작하여 변경사항을 적용합니다:

```bash
# 현재 실행 중인 서버 중지 (Ctrl + C)

# 서버 재시작
npm run dev
```

### 3단계: 회원가입 테스트

1. 브라우저에서 `http://localhost:3001/signup` 접속
2. 회원가입 폼 작성:
   - **이름**: 테스트
   - **휴대폰**: 010-1234-5678
   - **이메일**: test@example.com (매번 새로운 이메일 사용)
   - **비밀번호**: Test1234! (최소 8자, 영문+숫자 조합)
   - **역할**: 인플루언서 또는 광고주 선택
   - **약관 동의** 체크

3. **회원가입** 버튼 클릭

### ✅ 성공 시 동작

- 자동으로 온보딩 페이지로 이동:
  - 인플루언서 → `/onboarding/influencer`
  - 광고주 → `/onboarding/advertiser`

## 🔧 수정된 내용

### 코드 변경 사항

1. **`src/features/auth/backend/route.ts`** 
   - ✅ 트리거에 의존하지 않도록 수정
   - ✅ Auth 사용자 생성 시 메타데이터 제거 (트리거 우회)
   - ✅ 프로필을 백엔드에서 수동으로 생성
   - ✅ 에러 처리 개선

2. **`supabase/migrations/0005_remove_auto_profile_trigger.sql`** (새 파일)
   - ✅ 문제가 되는 트리거 제거 마이그레이션 추가

### 기술적 설명

**이전 방식** (문제 있음):
```
사용자 가입 → auth.users 생성 → 트리거 자동 실행 → profiles 생성 (실패!)
```

**새로운 방식** (수정됨):
```
사용자 가입 → auth.users 생성 → 백엔드에서 profiles 수동 생성 ✓
```

## 📋 마이그레이션 파일 실행 순서 (참고)

올바른 순서:
1. `0001_create_example_table.sql` - 예제 테이블
2. `0002_create_blog_review_saas_schema.sql` - 기본 스키마
3. `0003_fix_profiles_table.sql` - 테이블 수정
4. ~~`0004_add_auto_profile_trigger.sql`~~ - ❌ 문제 원인 (제거됨)
5. `0005_remove_auto_profile_trigger.sql` - ✅ 트리거 제거 (새로 추가)

## 🚨 문제 해결

### "Database error saving new user" 에러
→ 1단계의 SQL을 Supabase에서 실행했는지 확인  
→ 서버를 재시작했는지 확인

### "이미 사용 중인 이메일입니다" 에러
→ 다른 이메일 주소로 회원가입 시도  
→ 또는 Supabase Table Editor에서 해당 사용자 삭제

### "데이터베이스 테이블이 생성되지 않았습니다" 에러
→ Supabase SQL Editor에서 `0003_fix_profiles_table.sql` 전체 실행  
→ Table Editor에서 `profiles`, `terms_agreements` 테이블 존재 확인

## 🎉 요약

### ✅ 완료된 작업
1. 문제 원인 진단: 자동 프로필 생성 트리거 실패
2. 백엔드 코드 수정: 트리거 의존성 제거
3. 마이그레이션 파일 생성: 트리거 제거 SQL
4. 빌드 테스트 완료: 에러 없음

### ⚠️ 사용자가 해야 할 작업
1. **Supabase에서 트리거 제거 SQL 실행** (위 1단계)
2. **개발 서버 재시작**
3. **회원가입 테스트**

모든 단계를 완료하면 회원가입이 정상 작동합니다! 🚀
