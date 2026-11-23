import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import VerifyOtpForm from "@/components/auth/VerifyOtpForm";

export const metadata: Metadata = {
  title: "Verify Email | Shopcart",
  description: "Verify your email address to activate your Shopcart account.",
};

interface VerifyOtpPageProps {
  searchParams: Promise<{ email?: string | string[] }>;
}

export default async function VerifyOtpPage({
  searchParams,
}: VerifyOtpPageProps) {
  const params = await searchParams;
  const email = Array.isArray(params.email) ? params.email[0] : params.email;

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the verification code sent to your email address."
      image="/images/auth-signup.jpg"
      imageAlt="White wireless headphones"
    >
      <VerifyOtpForm email={email ?? ""} />
    </AuthShell>
  );
}
