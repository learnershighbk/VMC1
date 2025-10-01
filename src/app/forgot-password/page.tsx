"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/remote/api-client";

// 더 강력한 이메일 유효성 검사
const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "이메일 주소를 입력해주세요")
    .email("올바른 이메일 주소를 입력해주세요")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "올바른 이메일 형식을 입력해주세요")
    .max(254, "이메일 주소가 너무 깁니다"),
});

type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = useCallback(
    async (data: ForgotPasswordInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        console.log("비밀번호 재설정 요청:", data.email);
        const response = await apiClient.post("/auth/forgot-password", data);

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
    []
  );

  if (success) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">이메일을 확인하세요</CardTitle>
            <CardDescription>
              비밀번호 재설정 링크를 이메일로 보내드렸습니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              이메일을 확인하고 비밀번호 재설정 링크를 클릭하세요.
            </p>
            <Button
              onClick={() => router.push("/login")}
              className="w-full"
            >
              로그인 페이지로 돌아가기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold">비밀번호 찾기</h1>
        <p className="text-muted-foreground">
          가입 시 등록한 이메일 주소를 입력하세요
        </p>
      </header>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>이메일 주소 입력</CardTitle>
          <CardDescription>
            비밀번호 재설정 링크를 이메일로 보내드립니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                <p className="font-medium">비밀번호 재설정 실패</p>
                <p>{error}</p>
                <div className="mt-2 text-xs opacity-80">
                  <p>• 이메일 주소를 다시 확인해주세요</p>
                  <p>• 스팸함도 확인해보세요</p>
                  <p>• 문제가 지속되면 관리자에게 문의하세요</p>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "전송 중..." : "재설정 링크 보내기"}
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
