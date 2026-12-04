import type { Metadata } from "next";
import { OrderTrackClient } from "@/components/commerce/order-track-client";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check live payment status, fulfilment stage, and activation instructions for your Microsoft 365 order.",
};

export default function OrderTrackPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
          Order Tracking
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0B1F3A]">
          Track your Microsoft 365 order
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#516275]">
          Enter your order number and the email address used during checkout to
          review payment verification, fulfilment progress, and activation notes.
        </p>
      </div>
      <OrderTrackClient />
    </div>
  );
}
