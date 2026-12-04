import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { BrandLogo } from "@/components/layout/brand-logo";
import { LoginForm } from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your customer or administrator portal.",
};

export default async function LoginPage() {
  const [user, bundle] = await Promise.all([
    getCurrentUser(),
    getSiteBundle(),
  ]);
  if (user) {
    redirect(isStaffRole(user.role) ? "/admin" : "/account");
  }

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
            Sign in to your account
          </h1>
          <p className="text-sm text-[#516275]">
            View orders, track activation progress, and manage subscriptions.
          </p>
        </div>

        <Suspense fallback={<div className="text-sm text-[#516275]">Loading...</div>}>
          <LoginForm />
        </Suspense>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9EEF5] pt-4 text-xs text-[#516275]">
          <span>
            New customer?{" "}
            <Link
              href="/auth/register"
              className="font-semibold text-[#0078D4] hover:underline"
            >
              Create an account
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
