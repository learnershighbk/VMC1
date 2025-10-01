"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/remote/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface Campaign {
  id: string;
  title: string;
  store_name: string;
  store_location: string;
  benefits: string;
  recruitment_end_date: string;
  recruitment_count: number;
  advertiser_profile: {
    business_name: string;
    category: string;
  };
}

interface CampaignListResponse {
  campaigns: Campaign[];
  total_count: number;
  has_more: boolean;
}

export function CampaignList() {
  const [data, setData] = useState<CampaignListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const response = await apiClient.get(`/campaigns?status=recruiting&page=${page}&limit=12`);
        if (response.data.success) {
          setData(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch campaigns:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, [page]);

  if (loading) {
    return <CampaignListSkeleton />;
  }

  if (!data || data.campaigns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">
          현재 모집 중인 체험단이 없습니다
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.campaigns.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>

      {data.has_more && (
        <div className="flex justify-center">
          <Button onClick={() => setPage((p) => p + 1)} variant="outline">
            더 보기
          </Button>
        </div>
      )}
    </div>
  );
}

function CampaignCard({ campaign }: { campaign: Campaign }) {
  const daysLeft = Math.ceil(
    (new Date(campaign.recruitment_end_date).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <Card className="flex flex-col transition-shadow hover:shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <Badge variant="secondary">{campaign.advertiser_profile.category}</Badge>
          <Badge variant={daysLeft <= 3 ? "destructive" : "default"}>
            D-{daysLeft}
          </Badge>
        </div>
        <CardTitle className="line-clamp-2">{campaign.title}</CardTitle>
        <CardDescription className="line-clamp-1">
          {campaign.advertiser_profile.business_name}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <span className="line-clamp-2 text-muted-foreground">
            {campaign.store_location}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {campaign.recruitment_count}명 모집
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {format(new Date(campaign.recruitment_end_date), "yyyy년 M월 d일까지", { locale: ko })}
          </span>
        </div>
        <div className="rounded-md bg-primary/5 p-3">
          <p className="text-sm font-medium">제공 혜택</p>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {campaign.benefits}
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/campaigns/${campaign.id}`}>자세히 보기</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function CampaignListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-96 animate-pulse rounded-lg border bg-muted"
        />
      ))}
    </div>
  );
}
