import { NextResponse } from "next/server";
import { verifyFlutterwaveWebhookHash } from "@/lib/payments/flutterwave";
import { verifyAndFinalizeOrderPayment } from "@/lib/payments/service";

export async function POST(req: Request) {
  const verifHash = req.headers.get("verif-hash");
  if (!verifyFlutterwaveWebhookHash(verifHash)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let payload: {
    event?: string;
    data?: {
      id?: number | string;
      tx_ref?: string;
      status?: string;
    };
  };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Always re-query Flutterwave /verify API server-side — never trust webhook payload status alone
  if (payload.event === "charge.completed" && payload.data?.tx_ref) {
    try {
      await verifyAndFinalizeOrderPayment({
        provider: "FLUTTERWAVE",
        reference: String(payload.data.tx_ref),
        transactionId: payload.data.id ? String(payload.data.id) : undefined,
        fromWebhook: true,
      });
    } catch (err) {
      console.error("Flutterwave webhook processing error:", err);
      return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
