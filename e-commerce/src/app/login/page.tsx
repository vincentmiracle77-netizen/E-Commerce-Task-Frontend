import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log In | Shopcart",
  description: "Log in to your Shopcart account and continue shopping.",
};

interface LoginPageProps {
  searchParams: Promise<{
    verified?: string | string[];
    next?: string | string[];
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const requestedPath = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath =
    requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/";
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your account and continue shopping!"
      image="/images/auth-login.jpg"
      imageAlt="Black over-ear headphones"
    >
      <LoginForm verified={params.verified === "1"} nextPath={nextPath} />
    </AuthShell>
  );
}
