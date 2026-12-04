function normalizeOriginUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.startsWith("localhost") || trimmed.startsWith("127.0.0.1")
      ? `http://${trimmed}`
      : `https://${trimmed}`;
  try {
    return new URL(withProto).toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function getAppUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) {
    const normalized = normalizeOriginUrl(explicit);
    if (normalized) return normalized;
  }
  const vercelHost =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
        process.env.VERCEL_URL?.trim()
      : process.env.VERCEL_URL?.trim() ||
        process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelHost) {
    const normalized = normalizeOriginUrl(vercelHost);
    if (normalized) return normalized;
  }
  return "http://localhost:3000";
}

export function getPaystackSecretKey(): string | null {
  const val = process.env.PAYSTACK_SECRET_KEY?.trim();
  return val && val.length > 0 ? val : null;
}

export function getFlutterwaveSecretKey(): string | null {
  const val = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
  return val && val.length > 0 ? val : null;
}

export function getFlutterwaveWebhookHash(): string | null {
  const val = process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim();
  return val && val.length > 0 ? val : null;
}

export function getConfiguredPaymentProviders(): {
  paystack: boolean;
  flutterwave: boolean;
} {
  return {
    paystack: Boolean(getPaystackSecretKey()),
    flutterwave: Boolean(getFlutterwaveSecretKey()),
  };
}

export function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || null;
  const from =
    process.env.EMAIL_FROM?.trim() ||
    "Office Professionals <noreply@officeprofessionals.example>";
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || null;
  return { apiKey, from, adminEmail, enabled: Boolean(apiKey) };
}

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || null;
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || null;
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || null;
  return {
    cloudName,
    apiKey,
    apiSecret,
    enabled: Boolean(cloudName && apiKey && apiSecret),
  };
}
