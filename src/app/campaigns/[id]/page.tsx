"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/remote/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar, MapPin, Users, Gift, ClipboardList } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface CampaignDetail {
  id: string;
  title: string;
  description: string | null;
  store_name: string;
  store_location: string;
  benefits: string;
  mission: string;
  recruitment_start_date: string;
  recruitment_end_date: string;
  experience_start_date: string | null;
  experience_end_date: string | null;
  recruitment_count: number;
  status: string;
  advertiser_profile: {
    business_name: string;
    category: string;
    location: string;
  };
}

interface EligibilityResponse {
  eligible: boolean;
  reason?: string;
  application?: any;
}

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  const [applicationCount, setApplicationCount] = useState(0);
  const [eligibility, setEligibility] = useState<EligibilityResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const response = await apiClient.get(`/campaigns/${id}`);
        if (response.data.success) {
          setCampaign(response.data.data.campaign);
          setApplicationCount(response.data.data.application_count);
        }
      } catch (error) {
        console.error("Failed to fetch campaign:", error);
      } finally {
        setLoading(false);
      }
    };

    const checkEligibility = async () => {
      try {
        const response = await apiClient.get(`/campaigns/${id}/eligibility`);
        if (response.data.success) {
          setEligibility(response.data.data);
        }
      } catch (error) {
        // User not authenticated or not eligible
      }
    };

    fetchCampaign();
    checkEligibility();
  }, [id]);

  const handleApply = () => {
    if (!eligibility?.eligible) {
      if (eligibility?.reason === "role_not_allowed") {
        alert("인플루언서만 지원할 수 있습니다");
      } else if (eligibility?.reason === "profile_incomplete") {
        router.push("/onboarding/influencer");
      } else if (eligibility?.reason === "channel_not_verified") {
        alert("SNS 채널 검증 완료 후 지원 가능합니다");
      } else if (eligibility?.reason === "already_applied") {
        alert("이미 지원한 체험단입니다");
      } else {
        router.push("/login");
      }
      return;
    }

    router.push(`/campaigns/${id}/apply`);
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-16">
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-2/3 rounded bg-muted" />
          <div className="h-64 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">존재하지 않는 체험단입니다</h1>
        <Button asChild className="mt-4">
          <Link href="/">홈으로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  const daysLeft = Math.ceil(
    (new Date(campaign.recruitment_end_date).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <div className="container mx-auto max-w-4xl px-6 py-16">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Badge variant="secondary">{campaign.advertiser_profile.category}</Badge>
            <Badge variant={daysLeft <= 3 ? "destructive" : "default"}>
              {campaign.status === "recruiting" ? `D-${daysLeft}` : "모집종료"}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold">{campaign.title}</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {campaign.advertiser_profile.business_name}
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">모집 인원</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {applicationCount} / {campaign.recruitment_count}명
              </p>
              <p className="text-sm text-muted-foreground">
                {Math.round((applicationCount / campaign.recruitment_count) * 100)}% 달성
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">모집 기간</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                {format(new Date(campaign.recruitment_start_date), "yyyy.MM.dd", { locale: ko })}
                {" ~ "}
                {format(new Date(campaign.recruitment_end_date), "yyyy.MM.dd", { locale: ko })}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Details */}
        <Card>
          <CardHeader>
            <CardTitle>체험단 상세</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {campaign.description && (
              <div>
                <h3 className="mb-2 font-semibold">상세 설명</h3>
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {campaign.description}
                </p>
              </div>
            )}

            <Separator />

            <div>
              <div className="mb-2 flex items-center gap-2">
                <Gift className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">제공 혜택</h3>
              </div>
              <p className="whitespace-pre-wrap text-muted-foreground">
                {campaign.benefits}
              </p>
            </div>

            <Separator />

            <div>
              <div className="mb-2 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">미션</h3>
              </div>
              <p className="whitespace-pre-wrap text-muted-foreground">
                {campaign.mission}
              </p>
            </div>

            <Separator />

            <div>
              <div className="mb-2 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">매장 정보</h3>
              </div>
              <p className="font-medium">{campaign.store_name}</p>
              <p className="text-sm text-muted-foreground">
                {campaign.store_location}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Apply Button */}
        <div className="flex gap-4">
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="flex-1"
          >
            목록으로
          </Button>
          <Button
            onClick={handleApply}
            className="flex-1"
            disabled={
              campaign.status !== "recruiting" ||
              (eligibility && !eligibility.eligible && eligibility.reason === "already_applied")
            }
          >
            {campaign.status !== "recruiting"
              ? "모집 종료"
              : eligibility?.reason === "already_applied"
              ? "지원 완료"
              : "지원하기"}
          </Button>
        </div>
      </div>
    </div>
  );
}
