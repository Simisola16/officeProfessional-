import crypto from "crypto";
import type { NextRequest } from "next/server";
import { getAppUrl } from "@/lib/env";

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("base64url");
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Perform dummy comparison to keep branch timing consistent
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * CSRF protection via strict same-origin verification for state-changing endpoints.
 * Rejects cross-origin browser requests while permitting valid same-origin fetches.
 */
export function verifySameOrigin(req: NextRequest | Request): boolean {
  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");
  const hostHeader = req.headers.get("x-forwarded-host") || req.headers.get("host");

  const allowedOrigins = new Set<string>();
  try {
    allowedOrigins.add(new URL(getAppUrl()).origin.toLowerCase());
  } catch {
    // ignore invalid NEXT_PUBLIC_APP_URL
  }

  if (hostHeader) {
    const cleanHost = hostHeader.split(",")[0].trim().toLowerCase();
    allowedOrigins.add(`http://${cleanHost}`);
    allowedOrigins.add(`https://${cleanHost}`);
  }

  if (originHeader) {
    try {
      const origin = new URL(originHeader).origin.toLowerCase();
      return allowedOrigins.has(origin);
    } catch {
      return false;
    }
  }

  if (refererHeader) {
    try {
      const refOrigin = new URL(refererHeader).origin.toLowerCase();
      return allowedOrigins.has(refOrigin);
    } catch {
      return false;
    }
  }

  // Require Origin or Referer on mutating requests (prevents form/script CSRF)
  return false;
}

export function isSafeUrl(url: string | null | undefined, allowRelative = true): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || (process.env.NODE_ENV !== "production" && parsed.protocol === "http:");
  } catch {
    return false;
  }
}

export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/account"
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  if (/^\/[a-zA-Z0-9\-_/=?&.%#]*$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function getClientIp(req: NextRequest | Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function escapeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
