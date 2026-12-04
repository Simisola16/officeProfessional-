export function getAppUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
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
