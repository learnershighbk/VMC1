"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { influencerProfileSchema, type InfluencerProfileInput } from "@/features/influencer/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/remote/api-client";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { Plus, Trash2 } from "lucide-react";

const CHANNEL_TYPES = [
  { value: "blog", label: "블로그 (Naver)" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "threads", label: "Threads" },
] as const;

export default function InfluencerOnboardingPage() {
  const router = useRouter();
  const { refresh } = useCurrentUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<InfluencerProfileInput>({
    resolver: zodResolver(influencerProfileSchema),
    defaultValues: {
      channels: [{ channel_type: "blog", channel_name: "", channel_url: "", follower_count: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "channels",
  });

  const onSubmit = useCallback(
    async (data: InfluencerProfileInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        await apiClient.post("/influencer/profile", data);
        // 프로필 저장 후 사용자 정보 새로고침
        await refresh();
        router.push("/dashboard");
      } catch (err: any) {
        setError(err.response?.data?.message || "프로필 저장에 실패했습니다");
      } finally {
        setIsSubmitting(false);
      }
    },
    [router, refresh]
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold">인플루언서 정보 등록</h1>
        <p className="text-muted-foreground">
          체험단 지원을 위한 정보를 입력해주세요
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-6 rounded-lg border bg-card p-8 shadow-sm"
      >
        <div className="space-y-2">
          <Label htmlFor="birth_date">생년월일</Label>
          <Input id="birth_date" type="date" {...register("birth_date")} />
          {errors.birth_date && (
            <p className="text-sm text-destructive">
              {errors.birth_date.message}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>SNS 채널 정보</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({ channel_type: "blog", channel_name: "", channel_url: "", follower_count: 0 })
              }
              disabled={fields.length >= 10}
            >
              <Plus className="mr-2 h-4 w-4" />
              채널 추가
            </Button>
          </div>

          {fields.map((field, index) => (
            <div
              key={field.id}
              className="space-y-3 rounded-lg border p-4 relative"
            >
              {fields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}

              <div className="space-y-2">
                <Label>채널 유형</Label>
                <Select
                  value={field.channel_type}
                  onValueChange={(value) =>
                    setValue(`channels.${index}.channel_type`, value as any)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHANNEL_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>채널명</Label>
                <Input
                  {...register(`channels.${index}.channel_name`)}
                  placeholder="채널 이름을 입력하세요"
                />
                {errors.channels?.[index]?.channel_name && (
                  <p className="text-sm text-destructive">
                    {errors.channels[index]?.channel_name?.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>채널 URL</Label>
                <Input
                  {...register(`channels.${index}.channel_url`)}
                  placeholder="https://..."
                />
                {errors.channels?.[index]?.channel_url && (
                  <p className="text-sm text-destructive">
                    {errors.channels[index]?.channel_url?.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>팔로워수</Label>
                <Input
                  type="number"
                  {...register(`channels.${index}.follower_count`, { valueAsNumber: true })}
                  placeholder="0"
                  min="0"
                />
                {errors.channels?.[index]?.follower_count && (
                  <p className="text-sm text-destructive">
                    {errors.channels[index]?.follower_count?.message}
                  </p>
                )}
              </div>
            </div>
          ))}

          {errors.channels && !Array.isArray(errors.channels) && (
            <p className="text-sm text-destructive">
              {errors.channels.message}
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
            onClick={() => router.push("/login")}
          >
            나중에 하기
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? "저장 중..." : "완료"}
          </Button>
        </div>
      </form>
    </div>
  );
}
