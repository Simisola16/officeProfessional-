import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { clearCartByUserOrSession } from "@/lib/cart";
import { verifyAndFinalizeOrderPayment } from "@/lib/payments/service";
import { paymentVerifySchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `payments:verify:${ip}`,
    limit: 20,
    windowMs: 10 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = paymentVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payment verification request." },
      { status: 400 }
    );
  }

  try {
    const result = await verifyAndFinalizeOrderPayment({
      provider: parsed.data.provider,
      reference: parsed.data.reference,
      transactionId: parsed.data.transactionId,
      fromWebhook: false,
    });

    if (result.paymentStatus === "NOT_FOUND") {
      return NextResponse.json({ error: result.message }, { status: 404 });
    }

    if (result.ok) {
      const user = await getCurrentUser();
      await clearCartByUserOrSession(user?.id ?? null).catch(() => {});
    }

    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message === "PAYSTACK_NOT_CONFIGURED" ||
        err.message === "FLUTTERWAVE_NOT_CONFIGURED")
    ) {
      return NextResponse.json(
        { error: "Selected payment gateway is not configured on this server." },
        { status: 503 }
      );
    }
    console.error("Payment verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify payment right now. Please retry shortly." },
      { status: 502 }
    );
  }
}
