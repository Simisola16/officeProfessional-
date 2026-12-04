import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";

export const metadata: Metadata = {
  title: "Set New Password",
};

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
      <div className="enterprise-card p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Choose a new password
          </h1>
          <p className="text-sm text-[#516275]">
            Use at least 8 characters including uppercase, lowercase, and a number.
          </p>
        </div>
        <Suspense fallback={<div className="text-sm text-[#516275]">Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
