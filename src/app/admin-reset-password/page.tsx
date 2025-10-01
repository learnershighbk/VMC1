"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiClient } from "@/lib/remote/api-client";

const adminResetPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "이메일 주소를 입력해주세요")
    .email("올바른 이메일 주소를 입력해주세요"),
  newPassword: z
    .string()
    .min(8, "비밀번호는 최소 8자 이상이어야 합니다")
    .regex(/^(?=.*[A-Za-z])(?=.*\d)|(?=.*[A-Za-z])(?=.*[@$!%*#?&])|(?=.*\d)(?=.*[@$!%*#?&])/,
      "영문/숫자/특수문자 중 2가지 이상 조합해주세요"),
});

type AdminResetPasswordInput = z.infer<typeof adminResetPasswordSchema>;

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminResetPasswordInput>({
    resolver: zodResolver(adminResetPasswordSchema),
  });

  const onSubmit = useCallback(
    async (data: AdminResetPasswordInput) => {
      setIsSubmitting(true);
      setError(null);
      setSuccess(null);

      try {
        console.log("관리자 비밀번호 재설정 요청:", data.email);
        const response = await apiClient.post("/auth/admin-reset-password", data);

        if (response.data.success) {
          console.log("관리자 비밀번호 재설정 성공:", response.data);
          setSuccess(`비밀번호가 성공적으로 재설정되었습니다! 새 비밀번호: ${data.newPassword}`);
        } else {
          console.error("관리자 비밀번호 재설정 응답 오류:", response.data);
          setError(response.data.message || "비밀번호 재설정에 실패했습니다");
        }
      } catch (err: any) {
        console.error("관리자 비밀번호 재설정 에러:", err);
        console.error("에러 응답:", err.response?.data);
        setError(err.response?.data?.message || "비밀번호 재설정에 실패했습니다");
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold text-destructive">⚠️ 관리자 기능</h1>
        <p className="text-muted-foreground">
          비밀번호 재설정 (개발/테스트용)
        </p>
      </header>

      <Alert className="border-destructive">
        <AlertDescription>
          이 페이지는 개발 및 테스트 목적으로만 사용됩니다.
          운영 환경에서는 보안상 제거해야 합니다.
        </AlertDescription>
      </Alert>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>사용자 비밀번호 재설정</CardTitle>
          <CardDescription>
            특정 사용자의 비밀번호를 관리자 권한으로 재설정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">이메일 주소</Label>
              <Input
                id="email"
                type="email"
                placeholder="seeeker99@naver.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">새 비밀번호</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="새 비밀번호 입력"
                {...register("newPassword")}
              />
              {errors.newPassword && (
                <p className="text-sm text-destructive">{errors.newPassword.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <p className="font-medium">오류</p>
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="rounded-md bg-green-50 p-3 text-sm text-green-800 border border-green-200">
                <p className="font-medium">성공</p>
                <p>{success}</p>
                <p className="mt-2 text-xs">
                  이제 새 비밀번호로 로그인을 시도해보세요.
                </p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "재설정 중..." : "비밀번호 재설정"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              일반 사용자시라면{" "}
              <a href="/forgot-password" className="font-medium hover:underline">
                비밀번호 찾기
              </a>
              를 이용하세요
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
