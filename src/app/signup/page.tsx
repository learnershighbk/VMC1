"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { signupSchema, type SignupInput } from "@/features/auth/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { apiClient } from "@/lib/remote/api-client";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

export default function SignupPage() {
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
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
      role: undefined as any,
      termsAgreed: false,
    },
    mode: "onSubmit",
  });

  const role = watch("role");
  const termsAgreed = watch("termsAgreed");

  const onSubmit = useCallback(
    async (data: SignupInput) => {
      setIsSubmitting(true);
      setError(null);

      try {
        console.log('Submitting signup request...', { email: data.email, role: data.role });

        // 실제 API 호출
        const response = await apiClient.post("/auth/signup", data);
        console.log('Signup response:', response.data);

        if (response.data.success) {
          // 회원가입 성공 후 실제 로그인을 수행
          try {
            const loginResponse = await apiClient.post("/auth/login", {
              email: data.email,
              password: data.password,
            });

            if (loginResponse.data.success) {
              // 로그인 성공 후 사용자 정보 새로고침
              await refresh();
              // Redirect to role-specific profile setup
              if (data.role === "influencer") {
                router.push("/onboarding/influencer");
              } else {
                router.push("/onboarding/advertiser");
              }
            } else {
              console.error('Auto-login failed:', loginResponse.data);
              setError("회원가입은 성공했지만 로그인에 실패했습니다. 다시 로그인해주세요.");
              router.push("/login");
            }
          } catch (loginError: any) {
            console.error('Auto-login error:', loginError);
            setError("회원가입은 성공했지만 로그인에 실패했습니다. 다시 로그인해주세요.");
            router.push("/login");
          }
        } else {
          console.error('Signup failed:', response.data);
          setError(response.data.message || "회원가입에 실패했습니다");
        }

      } catch (err: any) {
        console.error('Signup error:', err);
        console.error('Error details:', err.response?.data);
        const errorMessage = err.response?.data?.message || err.message || "회원가입에 실패했습니다";
        console.error('Error message:', errorMessage);
        setError(errorMessage);

        // 디버깅을 위한 추가 로그
        if (err.response?.status === 500) {
          console.error('서버 내부 오류가 발생했습니다. 환경변수가 올바르게 설정되었는지 확인하세요.');
          setError("서버 설정 오류가 발생했습니다. 관리자에게 문의해주세요.");
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [router, refresh]
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-bold">회원가입</h1>
        <p className="text-muted-foreground">
          블로그 체험단 플랫폼에 오신 것을 환영합니다
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-6 rounded-lg border bg-card p-8 shadow-sm"
      >
        {/* Hidden inputs to register role and termsAgreed */}
        <input type="hidden" {...register("role")} />
        <input type="hidden" {...register("termsAgreed")} />

        <div className="space-y-2">
          <Label htmlFor="name">이름</Label>
          <Input id="name" {...register("name")} />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">휴대폰번호</Label>
          <Input
            id="phone"
            placeholder="010-0000-0000"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-sm text-destructive">{errors.phone.message}</p>
          )}
        </div>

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

        <div className="space-y-3">
          <Label>역할 선택</Label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setValue("role", "influencer")}
              className={`rounded-lg border-2 p-4 text-left transition ${
                role === "influencer"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div className="font-semibold">인플루언서</div>
              <p className="text-sm text-muted-foreground">
                체험단에 지원하고 리뷰를 작성합니다
              </p>
            </button>
            <button
              type="button"
              onClick={() => setValue("role", "advertiser")}
              className={`rounded-lg border-2 p-4 text-left transition ${
                role === "advertiser"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div className="font-semibold">광고주</div>
              <p className="text-sm text-muted-foreground">
                체험단을 등록하고 관리합니다
              </p>
            </button>
          </div>
          {errors.role && (
            <p className="text-sm text-destructive">{errors.role.message}</p>
          )}
        </div>

        <div className="flex items-start space-x-2">
          <Checkbox
            id="terms"
            checked={termsAgreed}
            onCheckedChange={(checked) =>
              setValue("termsAgreed", checked === true)
            }
          />
          <label
            htmlFor="terms"
            className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            <Link href="/terms" className="underline hover:text-primary">
              이용약관
            </Link>
            {" 및 "}
            <Link href="/privacy" className="underline hover:text-primary">
              개인정보처리방침
            </Link>
            에 동의합니다 (필수)
          </label>
        </div>
        {errors.termsAgreed && (
          <p className="text-sm text-destructive">
            {errors.termsAgreed.message}
          </p>
        )}

        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "가입 중..." : "회원가입"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          이미 계정이 있으신가요?{" "}
          <Link href="/login" className="font-medium hover:underline">
            로그인
          </Link>
        </p>
      </form>
    </div>
  );
}