"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/remote/api-client";

const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, "비밀번호는 최소 8자 이상이어야 합니다")
    .regex(/^(?=.*[A-Za-z])(?=.*\d)|(?=.*[A-Za-z])(?=.*[@$!%*#?&])|(?=.*\d)(?=.*[@$!%*#?&])/,
      "영문/숫자/특수문자 중 2가지 이상 조합해주세요"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다",
  path: ["confirmPassword"],
});

type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
  });

  // URL에서 access_token 추출
  useEffect(() => {
    const accessToken = searchParams.get('access_token');
    if (!accessToken) {
      setError('유효하지 않은 재설정 링크입니다. 다시 시도해주세요.');
    }
  }, [searchParams]);

  const onSubmit = useCallback(
    async (data: ResetPasswordInput) => {
      setIsSubmitting(true);
      setError(null);

      const accessToken = searchParams.get('access_token');
      if (!accessToken) {
        setError('유효하지 않은 접근 토큰입니다');
        setIsSubmitting(false);
        return;
      }

      try {
        console.log("비밀번호 재설정 시도");
        const response = await apiClient.post("/auth/reset-password", {
          password: data.password,
          access_token: accessToken,
        });

        if (response.data.success) {
          console.log("비밀번호 재설정 성공:", response.data);
          setSuccess(true);
        } else {
          console.error("비밀번호 재설정 응답 오류:", response.data);
          setError(response.data.message || "비밀번호 재설정에 실패했습니다");
        }
      } catch (err: any) {
        console.error("비밀번호 재설정 에러:", err);
        console.error("에러 응답:", err.response?.data);
        setError(err.response?.data?.message || "비밀번호 재설정에 실패했습니다");
      } finally {
        setIsSubmitting(false);
      }
    },
    [searchParams]
  );

  if (success) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">비밀번호 변경 완료</CardTitle>
            <CardDescription>
              비밀번호가 성공적으로 변경되었습니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              새 비밀번호로 로그인해주세요.
            </p>
            <Button
              onClick={() => router.push("/login")}
              className="w-full"
            >
              로그인 페이지로 이동
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && error.includes('유효하지 않은')) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">오류</CardTitle>
            <CardDescription>
              유효하지 않은 재설정 링크입니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              비밀번호 재설정 링크가 만료되었거나 유효하지 않습니다.
            </p>
            <Button
              onClick={() => router.push("/forgot-password")}
              className="w-full"
            >
              다시 시도하기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold">새 비밀번호 설정</h1>
        <p className="text-muted-foreground">
          새로운 비밀번호를 입력하세요
        </p>
      </header>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>새 비밀번호 입력</CardTitle>
          <CardDescription>
            8자 이상, 영문/숫자/특수문자 중 2가지 이상 조합
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">새 비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="새 비밀번호 입력"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">비밀번호 확인</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="비밀번호 재입력"
                {...register("confirmPassword")}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <p className="font-medium">오류</p>
                <p>{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "변경 중..." : "비밀번호 변경"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              비밀번호를 기억하셨나요?{" "}
              <Link href="/login" className="font-medium hover:underline">
                로그인
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">로딩 중...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
