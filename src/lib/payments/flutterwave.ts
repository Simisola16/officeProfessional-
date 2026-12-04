import {
  getFlutterwaveSecretKey,
  getFlutterwaveWebhookHash,
} from "@/lib/env";
import { timingSafeStringEqual } from "@/lib/security";
import type {
  GatewayInitInput,
  GatewayInitResult,
  GatewayVerifyResult,
} from "@/lib/payments/types";

const FLW_BASE = "https://api.flutterwave.com/v3";

export function verifyFlutterwaveWebhookHash(
  headerHash: string | null,
  expectedHashOverride?: string | null
): boolean {
  const expected = expectedHashOverride ?? getFlutterwaveWebhookHash();
  if (!expected || !headerHash) return false;
  return timingSafeStringEqual(expected.trim(), headerHash.trim());
}

export async function initializeFlutterwaveTransaction(
  input: GatewayInitInput,
  secretKeyOverride?: string
): Promise<GatewayInitResult> {
  const secret = secretKeyOverride ?? getFlutterwaveSecretKey();
  if (!secret) {
    throw new Error("FLUTTERWAVE_NOT_CONFIGURED");
  }

  const whole = input.amountKobo / 100n;
  const rem = input.amountKobo % 100n;
  const amountMajor = `${whole.toString()}.${rem.toString().padStart(2, "0")}`;

  const response = await fetch(`${FLW_BASE}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: input.reference,
      amount: amountMajor,
      currency: input.currency.toUpperCase(),
      redirect_url: input.callbackUrl,
      customer: {
        email: input.email,
        name: input.customerName,
        phonenumber: input.customerPhone,
      },
      meta: input.metadata,
    }),
  });

  const payload = (await response.json()) as {
    status?: string;
    message?: string;
    data?: {
      link?: string;
    };
  };

  if (!response.ok || payload.status !== "success" || !payload.data?.link) {
    throw new Error(payload.message || "Failed to initialize Flutterwave payment.");
  }

  return {
    authorizationUrl: payload.data.link,
    reference: input.reference,
    raw: payload as unknown as Record<string, unknown>,
  };
}

export async function verifyFlutterwaveTransaction(
  params: {
    reference: string;
    transactionId?: string;
    expectedAmountKobo: bigint;
    expectedCurrency: string;
  },
  secretKeyOverride?: string
): Promise<GatewayVerifyResult> {
  const secret = secretKeyOverride ?? getFlutterwaveSecretKey();
  if (!secret) {
    throw new Error("FLUTTERWAVE_NOT_CONFIGURED");
  }

  const endpoint = params.transactionId
    ? `${FLW_BASE}/transactions/${encodeURIComponent(params.transactionId)}/verify`
    : `${FLW_BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(
        params.reference
      )}`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${secret}`,
    },
    cache: "no-store",
  });

  const payload = (await response.json()) as {
    status?: string;
    message?: string;
    data?: {
      id?: number | string;
      status?: string;
      tx_ref?: string;
      amount?: number | string;
      currency?: string;
    };
  };

  if (!response.ok || payload.status !== "success" || !payload.data) {
    return {
      verified: false,
      providerStatus: "error",
      reference: params.reference,
      providerTransactionId: params.transactionId ?? null,
      amountKobo: 0n,
      currency: params.expectedCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: payload.message || "Flutterwave verification API failed.",
    };
  }

  const data = payload.data;
  const providerStatus = String(data.status || "unknown").toLowerCase();
  const paidAmountKobo = BigInt(Math.round(Number(data.amount ?? 0) * 100));
  const paidCurrency = String(data.currency || "").toUpperCase();
  const txRef = String(data.tx_ref || "");

  if (providerStatus !== "successful") {
    return {
      verified: false,
      providerStatus,
      reference: txRef || params.reference,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: `Transaction status is '${providerStatus}', not 'successful'.`,
    };
  }

  if (txRef !== params.reference) {
    return {
      verified: false,
      providerStatus,
      reference: txRef,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: "Transaction reference mismatch.",
    };
  }

  if (paidAmountKobo !== params.expectedAmountKobo) {
    return {
      verified: false,
      providerStatus,
      reference: txRef,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: "Verified payment amount does not match order total.",
    };
  }

  if (paidCurrency !== params.expectedCurrency.toUpperCase()) {
    return {
      verified: false,
      providerStatus,
      reference: txRef,
      providerTransactionId: data.id ? String(data.id) : null,
      amountKobo: paidAmountKobo,
      currency: paidCurrency,
      raw: payload as unknown as Record<string, unknown>,
      failureReason: "Verified payment currency does not match order currency.",
    };
  }

  return {
    verified: true,
    providerStatus: "successful",
    reference: txRef,
    providerTransactionId: data.id ? String(data.id) : null,
    amountKobo: paidAmountKobo,
    currency: paidCurrency,
    raw: payload as unknown as Record<string, unknown>,
  };
}
