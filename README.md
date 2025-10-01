이 프로젝트는 [`EasyNext`](https://github.com/easynext/easynext)를 사용해 생성된 [Next.js](https://nextjs.org) 프로젝트입니다.

## ⚡ 빠른 시작

### 🚨 중요: 회원가입 오류 해결

**"Could not find the table 'public.profiles'"** 에러가 발생하나요?

👉 **[QUICK_START.md](./QUICK_START.md)** 파일을 열어 5분 안에 해결하세요!

### 환경 설정

프로젝트를 실행하기 전에 환경 변수를 설정해야 합니다.

#### 1단계: 환경 변수 파일 생성

`.env.local` 파일을 프로젝트 루트에 생성하고 아래 내용을 입력:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# API Configuration
NEXT_PUBLIC_API_BASE_URL=/api
```

#### 2단계: Supabase 설정

1. [Supabase](https://supabase.com)에 로그인하여 프로젝트를 생성합니다.
2. **Settings** > **API**에서 URL과 API Keys를 확인합니다.
3. `anon public` 키를 `NEXT_PUBLIC_SUPABASE_ANON_KEY`에 입력합니다.
4. `service_role` 키를 `SUPABASE_SERVICE_ROLE_KEY`에 입력합니다.

#### 3단계: 데이터베이스 마이그레이션 (필수!)

Supabase 대시보드의 **SQL Editor**에서:

1. `supabase/migrations/0002_create_blog_review_saas_schema.sql` 파일의 내용을 복사
2. SQL Editor에 붙여넣기
3. **Run** 버튼 클릭

**확인**: Table Editor에서 `profiles`, `campaigns` 등의 테이블이 생성되었는지 확인

> 💡 **자세한 가이드**: [QUICK_START.md](./QUICK_START.md) 참조

## Getting Started

개발 서버를 실행합니다.<br/>
환경에 따른 명령어를 사용해주세요.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 결과를 확인할 수 있습니다.

`app/page.tsx` 파일을 수정하여 페이지를 편집할 수 있습니다. 파일을 수정하면 자동으로 페이지가 업데이트됩니다.

## 기본 포함 라이브러리

- [Next.js](https://nextjs.org)
- [React](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)
- [ESLint](https://eslint.org)
- [Prettier](https://prettier.io)
- [Shadcn UI](https://ui.shadcn.com)
- [Lucide Icon](https://lucide.dev)
- [date-fns](https://date-fns.org)
- [react-use](https://github.com/streamich/react-use)
- [es-toolkit](https://github.com/toss/es-toolkit)
- [Zod](https://zod.dev)
- [React Query](https://tanstack.com/query/latest)
- [React Hook Form](https://react-hook-form.com)
- [TS Pattern](https://github.com/gvergnaud/ts-pattern)

## 사용 가능한 명령어

한글버전 사용

```sh
easynext lang ko
```

최신버전으로 업데이트

```sh
npm i -g @easynext/cli@latest
# or
yarn add -g @easynext/cli@latest
# or
pnpm add -g @easynext/cli@latest
```

Supabase 설정

```sh
easynext supabase
```

Next-Auth 설정

```sh
easynext auth

# ID,PW 로그인
easynext auth idpw
# 카카오 로그인
easynext auth kakao
```

유용한 서비스 연동

```sh
# Google Analytics
easynext gtag

# Microsoft Clarity
easynext clarity

# ChannelIO
easynext channelio

# Sentry
easynext sentry

# Google Adsense
easynext adsense
```
