import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your customer or administrator portal.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(isStaffRole(user.role) ? "/admin" : "/account");
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
      <div className="enterprise-card p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0078D4]">
            Account Access
          </p>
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

        <p className="border-t border-[#E9EEF5] pt-4 text-center text-xs text-[#516275]">
          New customer?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-[#0078D4] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
