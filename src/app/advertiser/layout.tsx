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

type AdvertiserLayoutProps = {
  children: ReactNode;
};

export default function AdvertiserLayout({ children }: AdvertiserLayoutProps) {
  const { user, isAuthenticated, isLoading } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
      router.replace(buildRedirectUrl(pathname));
      return;
    }

    // Authenticated but not an advertiser - redirect to dashboard
    if (user?.role !== 'advertiser') {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, pathname, router, user?.role]);

  // Show nothing while loading
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-muted-foreground">로딩 중...</div>
      </div>
    );
  }

  // Show nothing if not authenticated or not an advertiser
  if (!isAuthenticated || user?.role !== 'advertiser') {
    return null;
  }

  return <>{children}</>;
}
