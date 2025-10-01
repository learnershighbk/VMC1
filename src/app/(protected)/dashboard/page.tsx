"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, Search, UserCircle } from "lucide-react";

type DashboardPageProps = {
  params: Promise<Record<string, never>>;
};

export default function DashboardPage({ params }: DashboardPageProps) {
  void params;
  const { user, refresh, isLoading, isAuthenticated } = useCurrentUser();

  // 대시보드 페이지 진입 시 최신 사용자 정보 가져오기
  useEffect(() => {
    refresh();
  }, [refresh]);

  // 로딩 중일 때 로딩 표시
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
          <p className="text-gray-600">사용자 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 인증되지 않은 경우
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">로그인이 필요합니다.</p>
        </div>
      </div>
    );
  }

  const isAdvertiser = user?.role === "advertiser";
  const isInfluencer = user?.role === "influencer";

  // 표시할 이름 결정: 광고주인 경우 대표자명 > 이름, 인플루언서인 경우 이름
  const displayName = isAdvertiser 
    ? (user?.representativeName || user?.name || "알 수 없는 사용자")
    : (user?.name || "알 수 없는 사용자");

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">대시보드</h1>
        <p className="text-muted-foreground">
          {displayName}님 ({user?.email ?? "이메일 없음"}), 환영합니다.
        </p>
        <p className="text-sm text-muted-foreground">
          역할: {isAdvertiser ? "광고주" : isInfluencer ? "인플루언서" : "알 수 없음"}
        </p>
      </header>

      {/* 광고주 대시보드 */}
      {isAdvertiser && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">광고주 메뉴</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-primary/20 transition-all hover:border-primary/50 hover:shadow-lg">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <FolderKanban className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>체험단 관리</CardTitle>
                <CardDescription>
                  등록한 체험단을 관리하고 지원자를 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/advertiser/campaigns">체험단 관리 바로가기</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                  <UserCircle className="h-6 w-6 text-slate-600" />
                </div>
                <CardTitle>내 프로필</CardTitle>
                <CardDescription>
                  광고주 정보 및 업체 정보를 관리하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/onboarding/advertiser">프로필 보기</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* 인플루언서 대시보드 */}
      {isInfluencer && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">인플루언서 메뉴</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-primary/20 transition-all hover:border-primary/50 hover:shadow-lg">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>체험단 탐색</CardTitle>
                <CardDescription>
                  모집 중인 체험단을 찾아보고 지원하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/">체험단 둘러보기</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                  <FolderKanban className="h-6 w-6 text-slate-600" />
                </div>
                <CardTitle>내 지원 목록</CardTitle>
                <CardDescription>
                  지원한 체험단의 진행 상태를 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/my-applications">지원 목록 보기</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* 역할이 설정되지 않은 경우 */}
      {!isAdvertiser && !isInfluencer && (
        <section className="space-y-4">
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800">역할 설정 필요</CardTitle>
              <CardDescription className="text-yellow-700">
                서비스를 이용하기 위해 역할(광고주 또는 인플루언서)을 설정해주세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full">
                <Link href="/onboarding/advertiser">광고주로 시작하기</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/onboarding/influencer">인플루언서로 시작하기</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      )}

      {/* 디버그 정보 섹션 - 개발용 */}
      {process.env.NODE_ENV === 'development' && (
        <section className="space-y-4">
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-base text-blue-800">🔍 현재 로그인 정보 (디버그용)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">사용자 ID:</span>
                  <span className="font-mono text-blue-900">{user?.id ?? "없음"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">이메일:</span>
                  <span className="font-mono text-blue-900">{user?.email ?? "없음"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">프로필 성명 (name):</span>
                  <span className="font-mono text-blue-900">{user?.name ?? "없음"}</span>
                </div>
                {isAdvertiser && (
                  <div className="flex justify-between">
                    <span className="font-medium text-blue-700">대표자명 (representative_name):</span>
                    <span className="font-mono text-blue-900">{user?.representativeName ?? "없음"}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">역할 (role):</span>
                  <span className="font-mono text-blue-900">{user?.role ?? "없음"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-blue-700">표시 이름:</span>
                  <span className="font-mono text-blue-900">{displayName}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* 공통 정보 섹션 */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base">시스템 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Supabase 인증 시스템을 사용하여 안전하게 보호됩니다
            </p>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base">보안 체크</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              로그인한 사용자만 이 페이지에 접근할 수 있습니다
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
