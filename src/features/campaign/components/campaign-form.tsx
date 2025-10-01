"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { campaignSchema, type CampaignInput } from "../schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/remote/api-client";

interface CampaignFormProps {
  onSuccess: () => void;
}

export function CampaignForm({ onSuccess }: CampaignFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CampaignInput>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      recruitment_count: 10,
    },
  });

  const onSubmit = useCallback(
    async (data: CampaignInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        await apiClient.post("/campaigns", data);
        onSuccess();
      } catch (err: any) {
        setError(err.response?.data?.message || "체험단 등록에 실패했습니다");
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess]
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">체험단 제목</Label>
        <Input id="title" {...register("title")} />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">상세 설명</Label>
        <Textarea
          id="description"
          {...register("description")}
          placeholder="체험단에 대한 상세한 설명을 입력하세요"
          rows={4}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="store_name">매장명</Label>
          <Input id="store_name" {...register("store_name")} />
          {errors.store_name && (
            <p className="text-sm text-destructive">
              {errors.store_name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="recruitment_count">모집 인원</Label>
          <Input
            id="recruitment_count"
            type="number"
            min={1}
            max={100}
            {...register("recruitment_count", { valueAsNumber: true })}
          />
          {errors.recruitment_count && (
            <p className="text-sm text-destructive">
              {errors.recruitment_count.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="store_location">매장 위치</Label>
        <Textarea
          id="store_location"
          {...register("store_location")}
          placeholder="상세 주소를 입력하세요"
          rows={2}
        />
        {errors.store_location && (
          <p className="text-sm text-destructive">
            {errors.store_location.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="benefits">제공 혜택</Label>
        <Textarea
          id="benefits"
          {...register("benefits")}
          placeholder="체험단에 제공되는 혜택을 입력하세요"
          rows={3}
        />
        {errors.benefits && (
          <p className="text-sm text-destructive">{errors.benefits.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="mission">미션</Label>
        <Textarea
          id="mission"
          {...register("mission")}
          placeholder="체험단이 수행해야 할 미션을 입력하세요"
          rows={3}
        />
        {errors.mission && (
          <p className="text-sm text-destructive">{errors.mission.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="recruitment_start_date">모집 시작일</Label>
          <Input
            id="recruitment_start_date"
            type="date"
            {...register("recruitment_start_date")}
          />
          {errors.recruitment_start_date && (
            <p className="text-sm text-destructive">
              {errors.recruitment_start_date.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="recruitment_end_date">모집 종료일</Label>
          <Input
            id="recruitment_end_date"
            type="date"
            {...register("recruitment_end_date")}
          />
          {errors.recruitment_end_date && (
            <p className="text-sm text-destructive">
              {errors.recruitment_end_date.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="experience_start_date">체험 시작일 (선택)</Label>
          <Input
            id="experience_start_date"
            type="date"
            {...register("experience_start_date")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="experience_end_date">체험 종료일 (선택)</Label>
          <Input
            id="experience_end_date"
            type="date"
            {...register("experience_end_date")}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "등록 중..." : "등록하기"}
      </Button>
    </form>
  );
}
