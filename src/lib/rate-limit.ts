import { NextResponse } from "next/server";

interface Bucket {
  timestamps: number[];
}

/**
 * In-memory sliding-window rate limiter suitable for single-instance Node deployments.
 * For multi-instance horizontal scaling, replace the backing store with Redis/Upstash.
 */
const store = new Map<string, Bucket>();
let lastPrune = Date.now();

function prune(now: number, maxAgeMs: number) {
  if (now - lastPrune < 60_000) return;
  lastPrune = now;
  for (const [key, bucket] of store.entries()) {
    const kept = bucket.timestamps.filter((t) => now - t < maxAgeMs);
    if (kept.length === 0) {
      store.delete(key);
    } else {
      bucket.timestamps = kept;
    }
  }
}

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  prune(now, Math.max(params.windowMs, 15 * 60_000));

  const bucket = store.get(params.key) ?? { timestamps: [] };
  const windowStart = now - params.windowMs;
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > windowStart);

  if (bucket.timestamps.length >= params.limit) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + params.windowMs - now) / 1000));
    store.set(params.key, bucket);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  store.set(params.key, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    {
      error: "Too many requests. Please wait briefly and try again.",
      retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}
