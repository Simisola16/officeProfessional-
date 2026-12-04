"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";

export function PaymentCallbackClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refreshCart } = useCart();

  const providerParam = (
    searchParams.get("provider") ||
    (searchParams.get("tx_ref") ? "FLUTTERWAVE" : "PAYSTACK")
  ).toUpperCase();
  const reference =
    searchParams.get("reference") ||
    searchParams.get("trxref") ||
    searchParams.get("tx_ref") ||
    "";
  const transactionId = searchParams.get("transaction_id") || undefined;
  const guestToken = searchParams.get("token") || "";

  const [state, setState] = React.useState<"verifying" | "success" | "failed">(
    reference ? "verifying" : "failed"
  );
  const [message, setMessage] = React.useState(
    reference
      ? "Verifying your transaction directly with the payment gateway..."
      : "No payment reference was provided in the callback URL."
  );
  const [orderNumber, setOrderNumber] = React.useState<string | null>(
    searchParams.get("order")
  );

  React.useEffect(() => {
    if (!reference) return;
    let active = true;

    const run = async () => {
      try {
        // NEVER trust client URL ?status=successful — always ask our server API to verify with the gateway!
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider:
              providerParam === "FLUTTERWAVE" ? "FLUTTERWAVE" : "PAYSTACK",
            reference,
            transactionId,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          orderNumber?: string;
          message?: string;
          error?: string;
        };

        if (!active) return;
        if (res.ok && data.ok) {
          setState("success");
          setOrderNumber(data.orderNumber ?? orderNumber);
          setMessage(
            data.message ||
              "Payment verified server-side. Redirecting to your order..."
          );
          await refreshCart();
          if (data.orderNumber) {
            const dest = guestToken
              ? `/orders/${encodeURIComponent(
                  data.orderNumber
                )}?token=${encodeURIComponent(guestToken)}`
              : `/orders/${encodeURIComponent(data.orderNumber)}`;
            window.setTimeout(() => router.replace(dest), 1400);
          }
        } else {
          setState("failed");
          setMessage(
            data.error ||
              data.message ||
              "Payment could not be verified. If funds were debited, contact support with your reference."
          );
        }
      } catch {
        if (!active) return;
        setState("failed");
        setMessage(
          "Could not reach our verification server. Please retry or check Order Tracking."
        );
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [providerParam, reference, transactionId, guestToken, router, refreshCart, orderNumber]);

  return (
    <div className="mx-auto max-w-lg enterprise-card p-8 text-center space-y-4">
      {state === "verifying" ? (
        <>
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#0078D4]" />
          <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
            Verifying Payment
          </h1>
          <p className="text-sm text-[#516275]">{message}</p>
        </>
      ) : state === "success" ? (
        <>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0F766E] text-white">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
            Payment Verified
          </h1>
          <p className="text-sm text-[#435568]">{message}</p>
          {orderNumber ? (
            <Button asChild className="mt-2">
              <Link
                href={
                  guestToken
                    ? `/orders/${encodeURIComponent(
                        orderNumber
                      )}?token=${encodeURIComponent(guestToken)}`
                    : `/orders/${encodeURIComponent(orderNumber)}`
                }
              >
                View Order {orderNumber}
              </Link>
            </Button>
          ) : null}
        </>
      ) : (
        <>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
            Verification Unsuccessful
          </h1>
          <p className="text-sm text-[#435568]">{message}</p>
          {reference ? (
            <p className="font-mono text-xs text-[#516275]">
              Reference: {reference}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild>
              <Link href="/checkout">Return to Checkout</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/support">Contact Support</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
