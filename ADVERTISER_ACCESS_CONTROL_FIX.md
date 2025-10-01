# 광고주 대시보드 접근 제어 수정 완료

## 문제 분석

광고주 대시보드 페이지(`/advertiser/campaigns`)에 역할 기반 접근 제어가 불완전했던 원인:

1. **프론트엔드에 역할 정보 부재**: `CurrentUser` 타입에 사용자 역할(role) 정보가 포함되지 않음
2. **역할 기반 라우팅 보호 미구현**: 미들웨어와 레이아웃에서 역할 검증이 없었음
3. **타입 불일치**: Supabase 클라이언트가 잘못된 Database 타입을 사용

## 수정 내용

### 1. 사용자 타입에 역할 추가

**파일**: `src/features/auth/types.ts`
- `UserRole` 타입 추가 (`'influencer' | 'advertiser'`)
- `CurrentUser` 타입에 `role` 필드 추가

```typescript
export type UserRole = 'influencer' | 'advertiser';

export type CurrentUser = {
  id: string;
  email: string | null;
  appMetadata: Record<string, unknown>;
  userMetadata: Record<string, unknown>;
  role?: UserRole | null;
};
```

### 2. 서버 사이드 역할 로딩

**파일**: `src/features/auth/server/load-current-user.ts`
- `profiles` 테이블에서 사용자 역할 조회
- 인증된 사용자의 `CurrentUser` 객체에 역할 포함

### 3. 클라이언트 사이드 역할 로딩

**파일**: `src/features/auth/context/current-user-context.tsx`
- `refresh()` 함수에서 프로필 조회 추가
- 사용자 컨텍스트에 역할 정보 포함

### 4. 광고주 전용 레이아웃 생성

**파일**: `src/app/advertiser/layout.tsx` (신규 생성)
- 인증 여부 확인
- 사용자 역할이 'advertiser'인지 검증
- 비광고주는 `/dashboard`로 리다이렉트
- 로딩 상태 처리

```typescript
export default function AdvertiserLayout({ children }: AdvertiserLayoutProps) {
  const { user, isAuthenticated, isLoading } = useCurrentUser();
  
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace(buildRedirectUrl(pathname));
      return;
    }
    
    if (user?.role !== 'advertiser') {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, user?.role]);
  
  // ...
}
```

### 5. 미들웨어에 역할 기반 라우팅 추가

**파일**: `middleware.ts`
- 인증된 사용자의 프로필에서 역할 조회
- `/advertiser/*` 경로 접근 시 광고주 역할 검증
- 비광고주의 광고주 페이지 접근 차단

```typescript
// Fetch user role if authenticated
let userRole: string | null = null;
if (user) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile) {
    userRole = profile.role;
  }
}

// Role-based route protection
.when(
  ({ user: currentUser, userRole: role, pathname: path }) =>
    currentUser && path.startsWith('/advertiser') && role !== 'advertiser',
  () => {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = '/dashboard';
    return copyCookies(response, NextResponse.redirect(dashboardUrl));
  }
)
```

### 6. Database 타입 수정

**수정된 파일들**:
- `middleware.ts`
- `src/lib/supabase/browser-client.ts`
- `src/lib/supabase/server-client.ts`

**변경사항**: `@/lib/supabase/types`에서 `@/lib/supabase/database.types`로 import 변경

### 7. 린팅 오류 수정

**파일**: `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`
- React의 `react/no-unescaped-entities` 규칙 위반 수정
- 따옴표를 HTML 엔티티로 변경 (`&ldquo;`, `&rdquo;`, `&lsquo;`, `&rsquo;`)

## 보안 향상

### 다층 보안 구조

1. **미들웨어 레벨** (서버 사이드)
   - URL 패턴 기반 접근 차단
   - 데이터베이스에서 역할 검증
   - 비인가 사용자 즉시 리다이렉트

2. **레이아웃 레벨** (클라이언트 사이드)
   - React 컴포넌트에서 추가 검증
   - 로딩 상태 처리
   - UX 개선 (명시적 피드백)

3. **API 레벨** (백엔드)
   - 기존 `/campaigns/advertiser/my` 등의 API 엔드포인트에서 역할 검증
   - 데이터 접근 제어

## 테스트 결과

✅ **빌드 성공**: TypeScript 컴파일 오류 0개
✅ **린팅 통과**: ESLint 경고/오류 0개
✅ **타입 안전성**: 모든 타입 체크 통과

## 사용 방법

1. **광고주 사용자**:
   - `/advertiser/campaigns` 접근 가능
   - 체험단 생성 및 관리 가능

2. **인플루언서 사용자**:
   - `/advertiser/*` 접근 시 자동으로 `/dashboard`로 리다이렉트
   - 광고주 전용 기능 접근 불가

3. **비인증 사용자**:
   - 모든 보호된 경로 접근 시 로그인 페이지로 리다이렉트

## 후속 작업 제안

1. 인플루언서 전용 페이지에도 동일한 접근 제어 적용 고려
2. 역할별 대시보드 분리 고려
3. 권한 확장 시 역할 enum 타입 확장

## 관련 파일

- `src/features/auth/types.ts`
- `src/features/auth/context/current-user-context.tsx`
- `src/features/auth/server/load-current-user.ts`
- `src/app/advertiser/layout.tsx`
- `middleware.ts`
- `src/lib/supabase/browser-client.ts`
- `src/lib/supabase/server-client.ts`
- `src/app/privacy/page.tsx`
- `src/app/terms/page.tsx`
