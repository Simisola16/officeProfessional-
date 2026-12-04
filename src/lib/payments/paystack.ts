import crypto from "crypto";
import { getPaystackSecretKey } from "@/lib/env";
import { timingSafeStringEqual } from "@/lib/security";
import type {
  GatewayInitInput,
  GatewayInitResult,
  GatewayVerifyResult,
} from "@/lib/payments/types";

const PAYSTACK_BASE = "https://api.paystack.co";

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secretKeyOverride?: string | null
): boolean {
  const secret = secretKeyOverride ?? getPaystackSecretKey();
  if (!secret || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody, "utf8")
    .digest("hex");
  return timingSafeStringEqual(expected.toLowerCase(), signatureHeader.trim().toLowerCase());
}

export async function initializePaystackTransaction(
  input: GatewayInitInput,
  secretKeyOverride?: string
): Promise<GatewayInitResult> {
  const secret = secretKeyOverride ?? getPaystackSecretKey();
  if (!secret) {
    throw new Error("PAYSTACK_NOT_CONFIGURED");
  }

  const response = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: input.amountKobo.toString(),
      currency: input.currency.toUpperCase(),
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: {
        ...input.metadata,
        custom_fields: [
          {
            display_name: "Customer Name",
            variable_name: "customer_name",
            value: input.customerName,
          },
        ],
      },
    }),
  });

  const payload = (await response.json()) as {
    status?: boolean;
    message?: string;
    data?: {
      authorization_url?: string;
      reference?: string;
    };
  };

  if (!response.ok || !payload.status || !payload.data?.authorization_url) {
    throw new Error(payload.message || "Failed to initialize Paystack transaction.");
  }

  return {
    authorizationUrl: payload.data.authorization_url,
    reference: payload.data.reference || input.reference,
    raw: payload as unknown as Record<string, unknown>,
  };
}

export async function verifyPaystackTransaction(
  reference: string,
  expectedAmountKobo: bigint,
  expectedCurrency: string,
  secretKeyOverride?: string
): Promise<GatewayVerifyResult> {
  const secret = secretKeyOverride ?? getPaystackSecretKey();
  if (!secret) {
    throw new Error("PAYSTACK_NOT_CONFIGURED");
  }

  const response = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await response.json()) as {
    status?: boolean;
    message?: string;
    data?: {
      id?: number | string;
      status?: string;
      reference?: string;
      amount?: number | string;
      currency?: string;
    };
  };

  if (!response.ok || !payload.status || !payload.data) {
    return {
      verified: false,
      providerStatus: "error",
      reference,
      providerTransactionId: null,
      amountKobo: 0n,
      currency: expectedCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: payload.message || "Paystack verification API failed.",
    };
  }

  const data = payload.data;
  const providerStatus = String(data.status || "unknown").toLowerCase();
  const paidAmountKobo = BigInt(Math.round(Number(data.amount ?? 0)));
  const paidCurrency = String(data.currency || "").toUpperCase();
  const providerRef = String(data.reference || "");

  if (providerStatus !== "success") {
    return {
      verified: false,
      providerStatus,
      reference: providerRef || reference,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: `Transaction status is '${providerStatus}', not 'success'.`,
    };
  }

  if (providerRef !== reference) {
    return {
      verified: false,
      providerStatus,
      reference: providerRef,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: "Transaction reference mismatch.",
    };
  }

  if (paidAmountKobo !== expectedAmountKobo) {
    return {
      verified: false,
      providerStatus,
      reference: providerRef,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: "Verified payment amount does not match order total.",
    };
  }

  if (paidCurrency !== expectedCurrency.toUpperCase()) {
    return {
      verified: false,
      providerStatus,
      reference: providerRef,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: "Verified payment currency does not match order currency.",
    };
  }

  return {
    verified: true,
    providerStatus: "success",
    reference: providerRef,
    providerTransactionId: data.id ? String(data.id) : null,
    amountKobo: paidAmountKobo,
    currency: paidCurrency,
    raw: payload as unknown as Record<string, unknown>,
  };
}
