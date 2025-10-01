import { Suspense } from "react";
import Link from "next/link";
import { CampaignList } from "@/features/campaign/components/campaign-list";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-primary/5 to-background py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            블로그 체험단 플랫폼
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            광고주와 인플루언서를 연결하는 최고의 체험단 매칭 서비스
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/signup">시작하기</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/login">로그인</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Campaign List Section */}
      <section className="container mx-auto px-6 py-16">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">모집 중인 체험단</h2>
            <p className="mt-2 text-muted-foreground">
              다양한 체험단에 지원하고 리뷰를 작성해보세요
            </p>
          </div>
        </div>

        <Suspense fallback={<CampaignListSkeleton />}>
          <CampaignList />
        </Suspense>
      </section>
    </div>
  );
}

function CampaignListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-80 animate-pulse rounded-lg border bg-muted"
        />
      ))}
    </div>
  );
}