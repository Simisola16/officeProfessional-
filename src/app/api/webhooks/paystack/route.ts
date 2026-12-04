import { NextResponse } from "next/server";
import { verifyPaystackWebhookSignature } from "@/lib/payments/paystack";
import { verifyAndFinalizeOrderPayment } from "@/lib/payments/service";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!verifyPaystackWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: {
    event?: string;
    data?: { reference?: string };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    try {
      await verifyAndFinalizeOrderPayment({
        provider: "PAYSTACK",
        reference: String(event.data.reference),
        fromWebhook: true,
      });
    } catch (err) {
      console.error("Paystack webhook processing error:", err);
      return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
