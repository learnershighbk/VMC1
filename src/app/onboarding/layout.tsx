import ProtectedLayout from "@/app/(protected)/layout";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
