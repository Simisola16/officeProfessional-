export type DiscountSpec = {
  discountType: "PERCENTAGE" | "FIXED_KOBO";
  discountValue: bigint;
  minOrderKobo?: bigint | null;
  maxDiscountKobo?: bigint | null;
};

/**
 * Safely convert Prisma BigInt minor units (kobo) to JS number for JSON DTOs.
 * Exact integer precision up to Number.MAX_SAFE_INTEGER (~90 trillion NGN).
 */
export function koboToNumber(value: bigint | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Math.trunc(value);
  const num = Number(value);
  if (!Number.isSafeInteger(num)) {
    throw new Error("Monetary amount exceeds safe integer precision.");
  }
  return num;
}

/**
 * Convert a major currency input (e.g. "12500.50" NGN or 12500) to exact BigInt kobo.
 * Uses string splitting where possible to prevent floating-point rounding drift.
 */
export function ngnToKobo(input: string | number | null | undefined): bigint | null {
  if (input === null || input === undefined) return null;
  const str = String(input).trim().replace(/,/g, "");
  if (str === "") return null;
  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    throw new Error("Invalid monetary amount format. Use up to 2 decimal places.");
  }
  const [whole, frac = ""] = str.split(".");
  const paddedFrac = (frac + "00").slice(0, 2);
  const result = BigInt(whole) * 100n + BigInt(paddedFrac);
  if (result < 0n) {
    throw new Error("Monetary amount cannot be negative.");
  }
  return result;
}

/**
 * Format minor units (kobo) as a clean localized currency string (e.g. "₦25,000").
 */
export function formatKobo(
  kobo: bigint | number | null | undefined,
  currency = "USD",
  options?: { showZeroDecimals?: boolean }
): string {
  if (kobo === null || kobo === undefined) return "Quote only";
  const num = typeof kobo === "bigint" ? Number(kobo) : kobo;
  const major = num / 100;
  const hasCents = Math.abs(num % 100) !== 0;
  const showDecimals = options?.showZeroDecimals ?? hasCents;

  try {
    return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    }).format(major);
  } catch {
    const prefix = currency === "USD" ? "$" : currency === "NGN" ? "₦" : `${currency} `;
    return `${prefix}${major.toLocaleString("en-US", {
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    })}`;
  }
}

export function koboToMajorString(kobo: bigint | number | null | undefined): string {
  if (kobo === null || kobo === undefined) return "";
  const val = typeof kobo === "bigint" ? kobo : BigInt(Math.trunc(kobo));
  const whole = val / 100n;
  const rem = val % 100n;
  if (rem === 0n) return whole.toString();
  return `${whole.toString()}.${rem.toString().padStart(2, "0")}`;
}

export function calculateLineTotalKobo(unitPriceKobo: bigint, quantity: number): bigint {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer.");
  }
  return unitPriceKobo * BigInt(quantity);
}

export function computeDiscountKobo(
  subtotalKobo: bigint,
  promo: DiscountSpec | null | undefined
): bigint {
  if (!promo || subtotalKobo <= 0n) return 0n;
  if (promo.minOrderKobo && subtotalKobo < promo.minOrderKobo) {
    return 0n;
  }

  let discount = 0n;
  if (promo.discountType === "PERCENTAGE") {
    // discountValue is whole percentage 1..100 (e.g. 10 = 10%)
    const pct = promo.discountValue > 100n ? 100n : promo.discountValue < 0n ? 0n : promo.discountValue;
    discount = (subtotalKobo * pct) / 100n;
  } else {
    discount = promo.discountValue > 0n ? promo.discountValue : 0n;
  }

  if (promo.maxDiscountKobo && discount > promo.maxDiscountKobo) {
    discount = promo.maxDiscountKobo;
  }
  if (discount > subtotalKobo) {
    discount = subtotalKobo;
  }
  return discount;
}

export function computeOrderTotals(
  lineTotalsKobo: bigint[],
  promo?: DiscountSpec | null
): {
  subtotalKobo: bigint;
  discountKobo: bigint;
  totalKobo: bigint;
} {
  const subtotalKobo = lineTotalsKobo.reduce((acc, v) => acc + v, 0n);
  const discountKobo = computeDiscountKobo(subtotalKobo, promo);
  const totalKobo = subtotalKobo - discountKobo;
  return { subtotalKobo, discountKobo, totalKobo };
}
