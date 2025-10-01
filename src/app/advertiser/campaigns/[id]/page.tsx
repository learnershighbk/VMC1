"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/remote/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Calendar, MapPin, Users } from "lucide-react";

interface Application {
  id: string;
  message: string;
  visit_date: string;
  status: string;
  created_at: string;
  influencer_profile: {
    birth_date: string;
    user: {
      name: string;
      email: string;
      phone: string;
    };
    channels: Array<{
      channel_type: string;
      channel_name: string;
      channel_url: string;
    }>;
  };
}

interface Campaign {
  id: string;
  title: string;
  status: string;
  recruitment_count: number;
  recruitment_end_date: string;
}

const STATUS_LABELS = {
  recruiting: "모집중",
  recruitment_closed: "모집종료",
  selection_completed: "선정완료",
};

export default function AdvertiserCampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectionDialogOpen, setSelectionDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [campaignRes, applicationsRes] = await Promise.all([
        apiClient.get(`/campaigns/${id}`),
        apiClient.get(`/campaigns/${id}/applications`),
      ]);

      if (campaignRes.data.success) {
        setCampaign(campaignRes.data.data.campaign);
      }

      if (applicationsRes.data.success) {
        setApplications(applicationsRes.data.data.applications);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCloseRecruitment = async () => {
    if (!confirm("모집을 종료하시겠습니까?")) return;

    try {
      await apiClient.patch(`/campaigns/${id}/close`);
      alert("모집이 종료되었습니다");
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "모집 종료에 실패했습니다");
    }
  };

  const handleSelection = async () => {
    if (selectedIds.length === 0) {
      alert("최소 1명 이상 선정해주세요");
      return;
    }

    if (campaign && selectedIds.length > campaign.recruitment_count) {
      alert(`모집 인원(${campaign.recruitment_count}명)을 초과할 수 없습니다`);
      return;
    }

    setIsSubmitting(true);

    try {
      await apiClient.post(`/campaigns/${id}/select`, {
        selected_application_ids: selectedIds,
      });
      
      alert(`체험단 선정이 완료되었습니다.\n선정: ${selectedIds.length}명`);
      setSelectionDialogOpen(false);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || "선정에 실패했습니다");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl px-6 py-16">
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-1/3 rounded bg-muted" />
          <div className="h-64 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="container mx-auto max-w-6xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">존재하지 않는 체험단입니다</h1>
        <Button asChild className="mt-4">
          <Link href="/advertiser/campaigns">목록으로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  const pendingApplications = applications.filter((app) => app.status === "pending");

  return (
    <div className="container mx-auto max-w-6xl px-6 py-16">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Badge>
              {STATUS_LABELS[campaign.status as keyof typeof STATUS_LABELS] || campaign.status}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold">{campaign.title}</h1>
        </div>
        <div className="flex gap-2">
          {campaign.status === "recruiting" && (
            <Button onClick={handleCloseRecruitment} variant="outline">
              모집 종료
            </Button>
          )}
          {campaign.status === "recruitment_closed" && (
            <Dialog open={selectionDialogOpen} onOpenChange={setSelectionDialogOpen}>
              <DialogTrigger asChild>
                <Button>체험단 선정</Button>
              </DialogTrigger>
              <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>체험단 선정</DialogTitle>
                  <DialogDescription>
                    선정할 인플루언서를 선택하세요 (최대 {campaign.recruitment_count}명)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted p-4 text-sm">
                    선택: {selectedIds.length}명 / 최대 {campaign.recruitment_count}명
                  </div>
                  <div className="space-y-3">
                    {pendingApplications.map((app) => (
                      <div key={app.id} className="flex items-start gap-3 rounded-lg border p-4">
                        <Checkbox
                          checked={selectedIds.includes(app.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedIds([...selectedIds, app.id]);
                            } else {
                              setSelectedIds(selectedIds.filter((id) => id !== app.id));
                            }
                          }}
                        />
                        <div className="flex-1">
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="font-semibold">
                              {app.influencer_profile.user.name}
                            </h4>
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(app.created_at), "MM/dd HH:mm", { locale: ko })}
                            </span>
                          </div>
                          <div className="mb-2 space-y-1 text-sm text-muted-foreground">
                            <p>{app.influencer_profile.user.email}</p>
                            <p>{app.influencer_profile.user.phone}</p>
                          </div>
                          <div className="mb-2">
                            <p className="text-sm font-medium">채널:</p>
                            <div className="mt-1 flex flex-wrap gap-2">
                              {app.influencer_profile.channels.map((channel, idx) => (
                                <Badge key={idx} variant="secondary">
                                  {channel.channel_type}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="rounded-md bg-muted p-2">
                            <p className="text-sm">{app.message}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={handleSelection}
                    className="w-full"
                    disabled={isSubmitting || selectedIds.length === 0}
                  >
                    {isSubmitting ? "선정 중..." : "선정 완료"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">총 지원자</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{applications.length}명</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <CardTitle className="text-base">선정</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {applications.filter((app) => app.status === "selected").length}명
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">마감일</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              {format(new Date(campaign.recruitment_end_date), "yyyy.MM.dd", { locale: ko })}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>지원자 목록</CardTitle>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              아직 지원한 인플루언서가 없습니다
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app.id} className="rounded-lg border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold">
                        {app.influencer_profile.user.name}
                      </h4>
                      <Badge
                        variant={
                          app.status === "selected"
                            ? "default"
                            : app.status === "rejected"
                            ? "secondary"
                            : "default"
                        }
                      >
                        {app.status === "pending"
                          ? "대기"
                          : app.status === "selected"
                          ? "선정"
                          : "반려"}
                      </Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(app.created_at), "yyyy.MM.dd HH:mm", { locale: ko })}
                    </span>
                  </div>

                  <div className="mb-3 grid gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-muted-foreground">이메일</p>
                      <p>{app.influencer_profile.user.email}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">전화번호</p>
                      <p>{app.influencer_profile.user.phone}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">방문 예정일</p>
                      <p>{format(new Date(app.visit_date), "yyyy년 M월 d일", { locale: ko })}</p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="mb-1 text-sm font-medium">SNS 채널</p>
                    <div className="flex flex-wrap gap-2">
                      {app.influencer_profile.channels.map((channel, idx) => (
                        <a
                          key={idx}
                          href={channel.channel_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline"
                        >
                          {channel.channel_type}: {channel.channel_name}
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <p className="mb-1 text-sm font-medium">각오 한마디</p>
                    <p className="text-sm text-muted-foreground">{app.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
