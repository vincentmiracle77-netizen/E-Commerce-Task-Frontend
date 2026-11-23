"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { LockIcon, MailIcon } from "@/components/ui/Icons";
import { useAuth } from "@/context/AuthContext";
import { getApiRequestError } from "@/lib/api/client";
import Checkbox from "./Checkbox";
import TextField from "./TextField";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginFormProps {
  verified?: boolean;
  nextPath?: string;
}

export default function LoginForm({
  verified = false,
  nextPath = "/",
}: LoginFormProps) {
  const router = useRouter();
  const { signIn } = useAuth();
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    const next: typeof errors = {};
    if (!emailPattern.test(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setRequestError(null);

    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    try {
      await signIn(email, password);
      router.push(nextPath);
    } catch (error) {
      setRequestError(getApiRequestError(error, "Unable to log in."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {verified && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          Email verified. You can now log in.
        </p>
      )}
      <TextField
        label="Email Address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Enter your email address"
        icon={<MailIcon width={20} height={20} />}
        error={errors.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        icon={<LockIcon width={20} height={20} />}
        error={errors.password}
      />

      <div className="flex items-center justify-between">
        <Checkbox name="remember">Remember me</Checkbox>
        <Link href="#" className="text-sm font-medium text-brand-800 underline underline-offset-2">
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="!h-12 w-full !rounded-xl text-base font-semibold"
      >
        {isSubmitting ? "Logging in..." : "Log In"}
      </Button>
      {requestError && (
        <p role="alert" className="text-sm text-red-600">
          {requestError}
        </p>
      )}

      <p className="pt-2 text-center text-sm text-foreground">
        New to Shopcart?{" "}
        <Link href="/signup" className="font-medium text-brand-800 underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </form>
  );
}
