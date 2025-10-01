"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { advertiserProfileSchema, type AdvertiserProfileInput, BUSINESS_CATEGORIES } from "@/features/advertiser/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/remote/api-client";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

export default function AdvertiserOnboardingPage() {
  const router = useRouter();
  const { refresh } = useCurrentUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AdvertiserProfileInput>({
    resolver: zodResolver(advertiserProfileSchema),
  });

  const category = watch("category");

  const onSubmit = useCallback(
    async (data: AdvertiserProfileInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        await apiClient.post("/advertiser/profile", data);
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
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold">광고주 정보 등록</h1>
        <p className="text-muted-foreground">
          체험단 등록을 위한 사업자 정보를 입력해주세요
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-6 rounded-lg border bg-card p-8 shadow-sm"
      >
        <div className="space-y-2">
          <Label htmlFor="business_name">업체명</Label>
          <Input id="business_name" {...register("business_name")} />
          {errors.business_name && (
            <p className="text-sm text-destructive">
              {errors.business_name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">업체 위치</Label>
          <Textarea
            id="location"
            {...register("location")}
            placeholder="상세 주소를 입력하세요"
            rows={3}
          />
          {errors.location && (
            <p className="text-sm text-destructive">
              {errors.location.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>카테고리</Label>
          <Select value={category} onValueChange={(value) => setValue("category", value as any)}>
            <SelectTrigger>
              <SelectValue placeholder="카테고리를 선택하세요" />
            </SelectTrigger>
            <SelectContent>
              {BUSINESS_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && (
            <p className="text-sm text-destructive">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="business_registration_number">사업자등록번호</Label>
          <Input
            id="business_registration_number"
            {...register("business_registration_number")}
            placeholder="0000000000 (숫자 10자리)"
            maxLength={10}
          />
          {errors.business_registration_number && (
            <p className="text-sm text-destructive">
              {errors.business_registration_number.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">업장 전화번호</Label>
          <Input
            id="phone"
            {...register("phone")}
            placeholder="02-1234-5678"
          />
          {errors.phone && (
            <p className="text-sm text-destructive">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="representative_name">대표자명</Label>
          <Input
            id="representative_name"
            {...register("representative_name")}
            placeholder="홍길동"
          />
          {errors.representative_name && (
            <p className="text-sm text-destructive">
              {errors.representative_name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="birth_date">생년월일</Label>
          <Input
            id="birth_date"
            type="date"
            {...register("birth_date")}
          />
          {errors.birth_date && (
            <p className="text-sm text-destructive">
              {errors.birth_date.message}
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
