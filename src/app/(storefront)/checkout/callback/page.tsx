import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentCallbackClient } from "@/components/commerce/payment-callback-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verifying Payment",
  description: "Server-side payment gateway verification.",
};

export default function PaymentCallbackPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-lg enterprise-card p-8 text-center text-sm text-[#516275]">
            Preparing verification...
          </div>
        }
      >
        <PaymentCallbackClient />
      </Suspense>
    </div>
  );
}
