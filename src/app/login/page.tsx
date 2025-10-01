"use client";

import { useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { loginSchema, type LoginInput } from "@/features/auth/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/lib/remote/api-client";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useCurrentUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = useCallback(
    async (data: LoginInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        console.log("로그인 시도:", data.email);
        const response = await apiClient.post("/auth/login", data);

        if (response.data.success) {
          console.log("로그인 성공:", response.data);
          // 로그인 성공 후 사용자 정보 새로고침
          await refresh();
          const redirectedFrom = searchParams.get("redirectedFrom") ?? "/dashboard";
          router.push(redirectedFrom);
        } else {
          console.error("로그인 응답 오류:", response.data);
          setError(response.data.message || "로그인에 실패했습니다");
        }
      } catch (err: any) {
        console.error("로그인 에러:", err);
        console.error("에러 응답:", err.response?.data);
        setError(err.response?.data?.message || err.response?.data?.error?.message || "로그인에 실패했습니다");
      } finally {
        setIsSubmitting(false);
      }
    },
    [router, searchParams, refresh]
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold">로그인</h1>
        <p className="text-muted-foreground">
          블로그 체험단 플랫폼에 로그인하세요
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-6 rounded-lg border bg-card p-8 shadow-sm"
      >
        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <Input id="email" type="email" {...register("email")} />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" type="password" {...register("password")} />
          {errors.password && (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <p className="font-medium">로그인 오류</p>
            <p>{error}</p>
            <p className="mt-2 text-xs opacity-80">
              이메일 또는 비밀번호를 잊으셨나요?{" "}
              <Link href="/forgot-password" className="underline hover:text-destructive">
                비밀번호 찾기
              </Link>
            </p>
            <p className="mt-1 text-xs opacity-60">
              문제가 지속되면 관리자에게 문의하세요.
            </p>
            <p className="mt-2 text-xs opacity-40">
              🔧 관리자 기능:{" "}
              <Link href="/admin-reset-password" className="underline hover:opacity-80">
                비밀번호 재설정
              </Link>
              (개발용)
            </p>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "로그인 중..." : "로그인"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          계정이 없으신가요?{" "}
          <Link href="/signup" className="font-medium hover:underline">
            회원가입
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">로딩 중...</div>}>
      <LoginForm />
    </Suspense>
  );
}