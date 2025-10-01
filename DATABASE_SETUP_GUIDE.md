# 🚀 데이터베이스 설정 가이드

## 문제 해결 요약

회원가입 시 발생하는 500 에러와 "Supabase 대시보드에서 자동 프로필 생성 트리거를 실행해주세요" 에러를 완전히 해결했습니다.

## ✅ 해결 방법 (3단계만!)

### 1단계: Supabase 데이터베이스 설정

1. **Supabase 대시보드 접속**
   - https://supabase.com/dashboard 접속
   - 프로젝트 선택

2. **SQL Editor 열기**
   - 왼쪽 메뉴에서 **SQL Editor** 클릭
   - **New query** 클릭

3. **SQL 실행**
   - 프로젝트 루트의 `COMPLETE_DATABASE_SETUP.sql` 파일 전체 복사
   - SQL Editor에 붙여넣기
   - **Run** 버튼 클릭 (또는 Ctrl+Enter)

4. **성공 확인**
   - 하단에 성공 메시지가 표시되어야 합니다:
   ```
   ✅ 데이터베이스 설정 완료!
   ✅ 모든 테이블이 생성되었습니다
   ✅ 자동 프로필 생성 트리거가 활성화되었습니다
   ```

### 2단계: 개발 서버 재시작

```bash
# 현재 실행 중인 서버 중지 (Ctrl+C)

# 서버 재시작
npm run dev
```

### 3단계: 회원가입 테스트

1. http://localhost:3001/signup 접속
2. 회원가입 폼 작성:
   - 이름 입력
   - 휴대폰번호 입력 (010-0000-0000 형식)
   - 이메일 입력
   - 비밀번호 입력 (6자 이상)
   - 역할 선택 (인플루언서 또는 광고주)
   - 약관 동의 체크
3. **회원가입** 버튼 클릭
4. 성공 시 온보딩 페이지로 자동 이동

## 🔧 주요 개선 사항

### 1. 데이터베이스 구조 최적화
- `profiles` 테이블의 foreign key 제약조건 최적화
- 자동 프로필 생성 트리거 안정화
- 에러 처리 강화

### 2. 백엔드 로직 개선
- **재시도 메커니즘**: 프로필 생성 실패 시 최대 3번 재시도
- **자동 롤백**: 실패 시 생성된 auth 사용자 자동 삭제
- **더 나은 에러 메시지**: 문제 원인을 명확하게 안내

### 3. 타이밍 이슈 해결
- 트리거 실행 대기 시간 500ms → 1000ms 증가
- 프로필 생성 확인 로직 강화
- 중복 키 에러 처리 개선

## 🐛 문제 해결 (트러블슈팅)

### 문제 1: "데이터베이스가 올바르게 설정되지 않았습니다"

**원인**: `COMPLETE_DATABASE_SETUP.sql` 파일이 실행되지 않았습니다.

**해결**:
1. Supabase 대시보드 → SQL Editor
2. `COMPLETE_DATABASE_SETUP.sql` 파일 내용 전체 복사
3. 붙여넣기 후 **Run** 클릭

### 문제 2: "이미 사용 중인 이메일입니다"

**원인**: 해당 이메일로 이미 가입한 사용자가 있습니다.

**해결**:
- 다른 이메일 주소 사용
- 또는 Supabase 대시보드에서 기존 사용자 삭제:
  1. Authentication → Users
  2. 해당 사용자 찾기
  3. 삭제 버튼 클릭

### 문제 3: "이미 사용 중인 전화번호입니다"

**원인**: 해당 전화번호로 이미 가입한 사용자가 있습니다.

**해결**:
- 다른 전화번호 사용
- 또는 Supabase 대시보드에서 기존 프로필 삭제

## 📋 기술 세부사항

### 자동 프로필 생성 트리거

회원가입 시 다음과 같은 흐름으로 프로필이 생성됩니다:

1. **사용자가 회원가입 폼 제출**
   - 이름, 전화번호, 이메일, 비밀번호, 역할 입력

2. **백엔드에서 Supabase Auth 사용자 생성**
   ```typescript
   await supabase.auth.signUp({
     email: data.email,
     password: data.password,
     options: {
       data: {
         name: data.name,
         phone: data.phone,
         role: data.role,
       },
     },
   });
   ```

3. **데이터베이스 트리거 자동 실행**
   - `auth.users` 테이블에 레코드 삽입 시 트리거 발동
   - `handle_new_user()` 함수 실행
   - `profiles` 테이블에 자동으로 레코드 생성

4. **백엔드에서 프로필 확인**
   - 트리거로 생성된 프로필 확인
   - 실패 시 수동으로 생성 (최대 3번 재시도)

5. **약관 동의 저장**
   - `terms_agreements` 테이블에 동의 이력 저장

### 개선된 에러 처리

```typescript
// 재시도 메커니즘
let retryCount = 0;
const maxRetries = 3;

while (!profileExists && retryCount < maxRetries) {
  // 프로필 생성 시도
  // 실패 시 500ms 대기 후 재시도
}

// 최종 실패 시 롤백
if (!profileExists) {
  await supabase.auth.admin.deleteUser(authData.user.id);
  return errorResponse(c, '프로필 생성에 실패했습니다');
}
```

## ✨ 다음 단계

회원가입이 정상적으로 작동하면:

1. **인플루언서 온보딩** (`/onboarding/influencer`)
   - 생년월일 입력
   - SNS 채널 등록 (블로그, 인스타그램 등)

2. **광고주 온보딩** (`/onboarding/advertiser`)
   - 사업자 정보 입력
   - 업종 선택
   - 위치 정보 입력

3. **대시보드 이용**
   - 인플루언서: 체험단 지원, 지원 내역 확인
   - 광고주: 체험단 등록, 지원자 관리

## 📞 추가 지원

문제가 계속 발생하는 경우:

1. **브라우저 콘솔 확인**
   - F12 → Console 탭
   - 에러 메시지 복사

2. **서버 로그 확인**
   - 터미널에서 서버 로그 확인
   - 에러 스택 트레이스 복사

3. **Supabase 로그 확인**
   - Supabase 대시보드 → Logs
   - Database, Auth 로그 확인

---

**마지막 업데이트**: 2025-09-30  
**버전**: 2.0 (완전 개선판)
