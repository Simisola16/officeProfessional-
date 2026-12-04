import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSiteBundle } from "@/lib/content";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default async function ForgotPasswordPage() {
  const bundle = await getSiteBundle();

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div className="enterprise-card p-7 sm:p-8 space-y-6">
        <div className="border-b border-[#E9EEF5] pb-5">
          <Link href="/" className="inline-flex">
            <BrandLogo
              companyName={bundle.brand.companyName}
              showMicrosoftPartner
            />
          </Link>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Reset your password
          </h1>
          <p className="text-sm text-[#516275]">
            Enter the email address linked to your account to receive a reset
            link.
          </p>
        </div>

        <ForgotPasswordForm />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9EEF5] pt-4 text-xs text-[#516275]">
          <span>
            Remembered your password?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              Sign in
            </Link>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#516275] hover:text-[#0B1F3A]"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
