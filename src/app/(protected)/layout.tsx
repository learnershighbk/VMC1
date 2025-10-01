"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { LOGIN_PATH } from "@/constants/auth";

const buildRedirectUrl = (pathname: string) => {
  const redirectUrl = new URL(LOGIN_PATH, window.location.origin);
  redirectUrl.searchParams.set("redirectedFrom", pathname);
  return redirectUrl.toString();
};

type ProtectedLayoutProps = {
  children: ReactNode;
};

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const { isAuthenticated, isLoading, user } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();

  // 디버깅을 위한 로그 추가
  console.log('ProtectedLayout - Debug Info:', {
    isAuthenticated,
    isLoading,
    user: user ? { id: user.id, email: user.email, role: user.role } : null,
    pathname
  });

  useEffect(() => {
    console.log('ProtectedLayout - useEffect triggered:', { isLoading, isAuthenticated });
    if (!isLoading && !isAuthenticated) {
      console.log('ProtectedLayout - Redirecting to login');
      try {
        router.replace(buildRedirectUrl(pathname));
      } catch (error) {
        console.error('Navigation error:', error);
        // Fallback: redirect to login page
        window.location.href = LOGIN_PATH;
      }
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  // 로딩 중일 때 로딩 표시
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
          <p className="text-gray-600">사용자 정보를 확인하는 중...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">인증이 필요합니다. 로그인 페이지로 이동합니다...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
