"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/remote/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CampaignForm } from "@/features/campaign/components/campaign-form";
import { Plus, Users } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface Campaign {
  id: string;
  title: string;
  store_name: string;
  recruitment_end_date: string;
  recruitment_count: number;
  status: string;
  created_at: string;
}

const STATUS_MAP = {
  recruiting: { label: "모집중", variant: "default" as const },
  recruitment_closed: { label: "모집종료", variant: "secondary" as const },
  selection_completed: { label: "선정완료", variant: "default" as const },
  cancelled: { label: "취소", variant: "secondary" as const },
};

export default function AdvertiserCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchCampaigns = async () => {
    try {
      const response = await apiClient.get("/campaigns/advertiser/my");
      if (response.data.success) {
        setCampaigns(response.data.data.campaigns);
      }
    } catch (error) {
      console.error("Failed to fetch campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleCampaignCreated = () => {
    setDialogOpen(false);
    fetchCampaigns();
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl px-6 py-16">
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-1/3 rounded bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-6 py-16">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">체험단 관리</h1>
          <p className="mt-2 text-muted-foreground">
            등록한 체험단을 관리하고 지원자를 확인하세요
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              신규 체험단 등록
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>신규 체험단 등록</DialogTitle>
              <DialogDescription>
                체험단 정보를 입력하고 등록하세요
              </DialogDescription>
            </DialogHeader>
            <CampaignForm onSuccess={handleCampaignCreated} />
          </DialogContent>
        </Dialog>
      </div>

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20">
          <p className="mb-4 text-lg text-muted-foreground">
            등록한 체험단이 없습니다
          </p>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            첫 체험단 등록하기
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <Card key={campaign.id} className="flex flex-col">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <Badge variant={STATUS_MAP[campaign.status as keyof typeof STATUS_MAP].variant}>
                    {STATUS_MAP[campaign.status as keyof typeof STATUS_MAP].label}
                  </Badge>
                </div>
                <CardTitle className="line-clamp-2">{campaign.title}</CardTitle>
                <CardDescription>{campaign.store_name}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {campaign.recruitment_count}명 모집
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    마감일: {format(new Date(campaign.recruitment_end_date), "yyyy.MM.dd", { locale: ko })}
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full" variant="outline">
                  <Link href={`/advertiser/campaigns/${campaign.id}`}>
                    상세 관리
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
