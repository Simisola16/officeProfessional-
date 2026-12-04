export interface GatewayInitInput {
  email: string;
  customerName: string;
  customerPhone: string;
  amountKobo: bigint;
  currency: string;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, string | number | boolean | null>;
}

export interface GatewayInitResult {
  authorizationUrl: string;
  reference: string;
  raw: Record<string, unknown>;
}

export interface GatewayVerifyResult {
  verified: boolean;
  providerStatus: string;
  reference: string;
  providerTransactionId: string | null;
  amountKobo: bigint;
  currency: string;
  raw: Record<string, unknown>;
  failureReason?: string;
}
