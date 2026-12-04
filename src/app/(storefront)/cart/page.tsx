import type { Metadata } from "next";
import { CartPageClient } from "@/components/commerce/cart-page-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected Microsoft 365 plans and license seats.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0078D4]">
          Order Review
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-extrabold text-[#0B1F3A]">
          Shopping Cart
        </h1>
      </div>
      <CartPageClient />
    </div>
  );
}
