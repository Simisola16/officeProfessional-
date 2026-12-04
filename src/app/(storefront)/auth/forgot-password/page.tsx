import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
      <div className="enterprise-card p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Reset your password
          </h1>
          <p className="text-sm text-[#516275]">
            Enter the email address linked to your account to receive a reset link.
          </p>
        </div>
        <ForgotPasswordForm />
        <p className="border-t border-[#E9EEF5] pt-4 text-center text-xs text-[#516275]">
          Remembered your password?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-[#0078D4] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
