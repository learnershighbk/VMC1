"use client";

import { useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSchema, type ApplicationInput } from "@/features/campaign/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/remote/api-client";

export default function CampaignApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
  });

  const onSubmit = useCallback(
    async (data: ApplicationInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await apiClient.post(`/campaigns/${id}/apply`, data);
        
        if (response.data.success) {
          alert("지원이 완료되었습니다!");
          router.push("/my-applications");
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "지원에 실패했습니다");
      } finally {
        setIsSubmitting(false);
      }
    },
    [id, router]
  );

  return (
    <div className="container mx-auto max-w-2xl px-6 py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">체험단 지원</h1>
        <p className="mt-2 text-muted-foreground">
          아래 정보를 입력하고 체험단에 지원하세요
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>지원 정보</CardTitle>
          <CardDescription>
            신중하게 작성해주세요. 제출 후 수정할 수 없습니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="message">각오 한마디</Label>
              <Textarea
                id="message"
                {...register("message")}
                placeholder="체험단에 선정되고 싶은 이유를 작성해주세요 (10자 이상)"
                rows={5}
              />
              {errors.message && (
                <p className="text-sm text-destructive">
                  {errors.message.message}
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                최소 10자 이상, 최대 500자까지 입력 가능합니다
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="visit_date">방문 예정일자</Label>
              <Input
                id="visit_date"
                type="date"
                {...register("visit_date")}
                min={new Date().toISOString().split("T")[0]}
              />
              {errors.visit_date && (
                <p className="text-sm text-destructive">
                  {errors.visit_date.message}
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => router.back()}
              >
                취소
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "제출 중..." : "지원하기"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
