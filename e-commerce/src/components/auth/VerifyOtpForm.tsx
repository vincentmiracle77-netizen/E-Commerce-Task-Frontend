"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { LockIcon } from "@/components/ui/Icons";
import { resendUserOtp, verifyUserOtp } from "@/lib/api/auth";
import { getApiRequestError } from "@/lib/api/client";
import TextField from "./TextField";

export default function VerifyOtpForm({ email }: { email: string }) {
  const router = useRouter();
  const [otpError, setOtpError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const otp = String(formData.get("otp") ?? "").replace(/\s/g, "");
    const isValidOtp = /^\d{6}$/.test(otp);

    setOtpError(
      isValidOtp ? null : "Enter the 6-digit verification code.",
    );
    setRequestError(null);
    setResendMessage(null);
    if (!isValidOtp) return;

    setIsSubmitting(true);
    try {
      await verifyUserOtp({ email, otp });
      router.push("/login?verified=1");
    } catch (error) {
      const message = getApiRequestError(
        error,
        "Unable to verify your email address.",
      );
      setRequestError(
        message.toLowerCase() === "otp is invalid"
          ? "OTP is invalid. Use the latest code sent to this email, or request a new one and enter that code."
          : message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setRequestError(null);
    setResendMessage(null);
    setIsResending(true);
    try {
      await resendUserOtp(email);
      setResendMessage("A new verification code has been sent.");
    } catch (error) {
      setRequestError(
        getApiRequestError(error, "Unable to resend the verification code."),
      );
    } finally {
      setIsResending(false);
    }
  }

  if (!email) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-red-600">
          No email address was provided for verification. Please sign up again.
        </p>
        <Link href="/signup" className="font-medium text-brand-800 underline underline-offset-2">
          Return to sign up
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <p className="text-sm text-gray-600">
        Enter the verification code sent to <strong>{email}</strong>.
      </p>
      <TextField
        label="Verification code"
        name="otp"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="Enter your code"
        icon={<LockIcon width={20} height={20} />}
        error={otpError ?? undefined}
      />
      {resendMessage && (
        <p role="status" className="text-sm text-green-700">
          {resendMessage}
        </p>
      )}
      <Button
        type="submit"
        disabled={isSubmitting || isResending}
        className="!h-12 w-full !rounded-xl text-base font-semibold"
      >
        {isSubmitting ? "Verifying..." : "Verify email"}
      </Button>
      {requestError && (
        <p role="alert" className="text-sm text-red-600">
          {requestError}
        </p>
      )}
      <button
        type="button"
        onClick={() => void handleResend()}
        disabled={isSubmitting || isResending}
        className="w-full cursor-pointer text-center text-sm font-medium text-brand-800 underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isResending ? "Sending a new code..." : "Resend verification code"}
      </button>
      <p className="text-center text-sm text-foreground">
        Already verified?{" "}
        <Link href="/login" className="font-medium text-brand-800 underline underline-offset-2">
          Log in
        </Link>
      </p>
    </form>
  );
}
