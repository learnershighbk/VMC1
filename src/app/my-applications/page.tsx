"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/remote/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MapPin } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface Application {
  id: string;
  message: string;
  visit_date: string;
  status: "pending" | "selected" | "rejected";
  created_at: string;
  campaign: {
    title: string;
    store_name: string;
    store_location: string;
    benefits: string;
    advertiser_profile: {
      business_name: string;
      category: string;
    };
  };
}

const STATUS_MAP = {
  pending: { label: "신청완료", variant: "default" as const },
  selected: { label: "선정", variant: "default" as const },
  rejected: { label: "반려", variant: "secondary" as const },
};

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const status = activeTab === "all" ? "" : activeTab;
        const response = await apiClient.get(
          `/campaigns/applications/my?status=${status}`
        );
        if (response.data.success) {
          setApplications(response.data.data.applications);
        }
      } catch (error) {
        console.error("Failed to fetch applications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [activeTab]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-6xl px-6 py-16">
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-1/3 rounded bg-muted" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-6 py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">내 지원 목록</h1>
        <p className="mt-2 text-muted-foreground">
          지원한 체험단의 현황을 확인하세요
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">전체</TabsTrigger>
          <TabsTrigger value="pending">신청완료</TabsTrigger>
          <TabsTrigger value="selected">선정</TabsTrigger>
          <TabsTrigger value="rejected">반려</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <p className="text-lg text-muted-foreground">
                {activeTab === "all"
                  ? "아직 지원한 체험단이 없습니다"
                  : `${STATUS_MAP[activeTab as keyof typeof STATUS_MAP]?.label} 상태의 지원 내역이 없습니다`}
              </p>
              {activeTab === "all" && (
                <Button asChild className="mt-4">
                  <Link href="/">체험단 둘러보기</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ApplicationCard({ application }: { application: Application }) {
  const statusInfo = STATUS_MAP[application.status];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="secondary">
                {application.campaign.advertiser_profile.category}
              </Badge>
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            </div>
            <CardTitle className="mb-2">{application.campaign.title}</CardTitle>
            <CardDescription>
              {application.campaign.advertiser_profile.business_name}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {application.campaign.store_location}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              방문 예정일: {format(new Date(application.visit_date), "yyyy년 M월 d일", { locale: ko })}
            </span>
          </div>
        </div>

        <div className="rounded-md bg-muted p-3">
          <p className="mb-1 text-sm font-medium">각오 한마디</p>
          <p className="text-sm text-muted-foreground">
            {application.message}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            지원일: {format(new Date(application.created_at), "yyyy.MM.dd HH:mm", { locale: ko })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
