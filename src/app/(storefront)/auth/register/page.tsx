import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "@/components/auth/register-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a secure customer account to manage Microsoft 365 orders and subscriptions.",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account");

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:py-20">
      <div className="enterprise-card p-7 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0078D4]">
            Customer Portal
          </p>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Create your account
          </h1>
          <p className="text-sm text-[#516275]">
            Keep your Microsoft 365 licenses, orders, and support tickets in one place.
          </p>
        </div>

        <RegisterForm />

        <p className="border-t border-[#E9EEF5] pt-4 text-center text-xs text-[#516275]">
          Already have an account?{" "}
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
