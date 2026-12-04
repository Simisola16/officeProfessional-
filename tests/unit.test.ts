import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";

import {
  calculateLineTotalKobo,
  computeDiscountKobo,
  computeOrderTotals,
  formatKobo,
  koboToMajorString,
  koboToNumber,
  ngnToKobo,
} from "../src/lib/money";
import {
  escapeJsonLd,
  getSafeRedirectPath,
  isSafeUrl,
  timingSafeStringEqual,
} from "../src/lib/security";
import {
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from "../src/lib/payments/paystack";
import {
  verifyFlutterwaveTransaction,
  verifyFlutterwaveWebhookHash,
} from "../src/lib/payments/flutterwave";
import {
  getPrismaErrorCode,
  isReplicaSetRequiredError,
  isValidObjectId,
} from "../src/lib/db";
import { getAppUrl } from "../src/lib/env";

test("money: converts NGN strings and handles large enterprise BigInt totals safely", () => {
  assert.equal(ngnToKobo("12500.50"), 1_250_050n);
  assert.equal(ngnToKobo("25,000"), 2_500_000n);
  assert.equal(ngnToKobo(""), null);
  assert.throws(() => ngnToKobo("-100"));
  assert.throws(() => ngnToKobo("12.345"));

  // 300 Business Premium seats @ ₦420,000/yr = ₦126,000,000 = 12,600,000,000 kobo (> 32-bit INT max 2.14B)
  const unitAnnual = ngnToKobo("420000")!;
  const line = calculateLineTotalKobo(unitAnnual, 300);
  assert.equal(line, 12_600_000_000n);
  assert.equal(koboToNumber(line), 12_600_000_000);
  assert.equal(koboToMajorString(1_250_050n), "12500.50");
  assert.equal(koboToMajorString(2_500_000n), "25000");
  assert.match(formatKobo(2_500_000n, "NGN"), /25,000/);
  assert.equal(formatKobo(null, "NGN"), "Quote only");
});

test("money: promo discounts enforce min order, max cap, and never exceed subtotal", () => {
  const subtotal = 1_000_000n; // ₦10,000
  assert.equal(
    computeDiscountKobo(subtotal, {
      discountType: "PERCENTAGE",
      discountValue: 15n,
    }),
    150_000n
  );
  assert.equal(
    computeDiscountKobo(subtotal, {
      discountType: "PERCENTAGE",
      discountValue: 20n,
      maxDiscountKobo: 100_000n,
    }),
    100_000n
  );
  assert.equal(
    computeDiscountKobo(subtotal, {
      discountType: "FIXED_KOBO",
      discountValue: 300_000n,
      minOrderKobo: 2_000_000n,
    }),
    0n
  );
  assert.equal(
    computeDiscountKobo(subtotal, {
      discountType: "FIXED_KOBO",
      discountValue: 5_000_000n,
    }),
    subtotal
  );

  const totals = computeOrderTotals([600_000n, 400_000n], {
    discountType: "PERCENTAGE",
    discountValue: 10n,
  });
  assert.equal(totals.subtotalKobo, 1_000_000n);
  assert.equal(totals.discountKobo, 100_000n);
  assert.equal(totals.totalKobo, 900_000n);
});

test("security: blocks unsafe URLs, open redirects, and escapes JSON-LD script tags", () => {
  assert.equal(isSafeUrl("https://res.cloudinary.com/demo/image.png"), true);
  assert.equal(isSafeUrl("/microsoft-365"), true);
  assert.equal(isSafeUrl("javascript:alert(1)"), false);
  assert.equal(isSafeUrl("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(isSafeUrl("//evil.example"), false);

  assert.equal(getSafeRedirectPath("/admin/orders"), "/admin/orders");
  assert.equal(getSafeRedirectPath("//evil.example/phish", "/account"), "/account");
  assert.equal(getSafeRedirectPath("https://evil.example", "/account"), "/account");
  assert.equal(getSafeRedirectPath("/\\evil", "/account"), "/account");

  assert.equal(timingSafeStringEqual("abc123", "abc123"), true);
  assert.equal(timingSafeStringEqual("abc123", "abc124"), false);
  assert.equal(timingSafeStringEqual("short", "longer-string"), false);

  const jsonLd = escapeJsonLd({ name: "</script><script>alert(1)</script>" });
  assert.equal(jsonLd.includes("</script>"), false);
  assert.equal(jsonLd.includes("\\u003c/script>"), true);
});

test("paystack: HMAC-SHA512 webhook signature accepts valid and rejects tampered payloads", () => {
  const secret = "sk_test_mock_secret_key_for_unit_test";
  const body = JSON.stringify({
    event: "charge.success",
    data: { reference: "PSK-20261204-ABC123", amount: 500000 },
  });
  const validSig = crypto
    .createHmac("sha512", secret)
    .update(body, "utf8")
    .digest("hex");

  assert.equal(verifyPaystackWebhookSignature(body, validSig, secret), true);
  assert.equal(
    verifyPaystackWebhookSignature(body.replace("500000", "500"), validSig, secret),
    false
  );
  assert.equal(verifyPaystackWebhookSignature(body, "deadbeef", secret), false);
  assert.equal(verifyPaystackWebhookSignature(body, null, secret), false);
});

test("flutterwave: verif-hash verification rejects wrong or missing headers", () => {
  const hash = "flw_wh_secret_hash_98765";
  assert.equal(verifyFlutterwaveWebhookHash(hash, hash), true);
  assert.equal(verifyFlutterwaveWebhookHash("wrong_hash", hash), false);
  assert.equal(verifyFlutterwaveWebhookHash(null, hash), false);
});

test("paystack verify: validates status, reference, exact kobo amount, and currency", async () => {
  const originalFetch = global.fetch;
  try {
    // 1. Valid exact match
    global.fetch = (async () =>
      new Response(
        JSON.stringify({
          status: true,
          data: {
            id: 9911,
            status: "success",
            reference: "PSK-REF-1",
            amount: 2500000,
            currency: "NGN",
          },
        }),
        { status: 200 }
      )) as typeof fetch;

    const ok = await verifyPaystackTransaction("PSK-REF-1", 2_500_000n, "NGN", "sk_test_x");
    assert.equal(ok.verified, true);
    assert.equal(ok.providerTransactionId, "9911");

    // 2. Tampered underpayment must be rejected
    const underpaid = await verifyPaystackTransaction(
      "PSK-REF-1",
      5_000_000n,
      "NGN",
      "sk_test_x"
    );
    assert.equal(underpaid.verified, false);
    assert.match(underpaid.failureReason || "", /amount/i);

    // 3. Currency mismatch must be rejected
    const badCurrency = await verifyPaystackTransaction(
      "PSK-REF-1",
      2_500_000n,
      "USD",
      "sk_test_x"
    );
    assert.equal(badCurrency.verified, false);
    assert.match(badCurrency.failureReason || "", /currency/i);

    // 4. Failed status must be rejected
    global.fetch = (async () =>
      new Response(
        JSON.stringify({
          status: true,
          data: {
            id: 9912,
            status: "abandoned",
            reference: "PSK-REF-2",
            amount: 2500000,
            currency: "NGN",
          },
        }),
        { status: 200 }
      )) as typeof fetch;

    const failed = await verifyPaystackTransaction(
      "PSK-REF-2",
      2_500_000n,
      "NGN",
      "sk_test_x"
    );
    assert.equal(failed.verified, false);
  } finally {
    global.fetch = originalFetch;
  }
});

test("flutterwave verify: validates status, tx_ref, exact amount, and currency", async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = (async () =>
      new Response(
        JSON.stringify({
          status: "success",
          data: {
            id: 445566,
            status: "successful",
            tx_ref: "FLW-REF-1",
            amount: 15000.5,
            currency: "NGN",
          },
        }),
        { status: 200 }
      )) as typeof fetch;

    const ok = await verifyFlutterwaveTransaction(
      {
        reference: "FLW-REF-1",
        transactionId: "445566",
        expectedAmountKobo: 1_500_050n,
        expectedCurrency: "NGN",
      },
      "flw_test_x"
    );
    assert.equal(ok.verified, true);

    const mismatchAmt = await verifyFlutterwaveTransaction(
      {
        reference: "FLW-REF-1",
        transactionId: "445566",
        expectedAmountKobo: 2_000_000n,
        expectedCurrency: "NGN",
      },
      "flw_test_x"
    );
    assert.equal(mismatchAmt.verified, false);
  } finally {
    global.fetch = originalFetch;
  }
});

test("db: validates MongoDB ObjectIds and detects P2031 replica set errors", () => {
  assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isValidObjectId("6750a1b2c3d4e5f678901234"), true);
  assert.equal(isValidObjectId("invalid-id"), false);
  assert.equal(isValidObjectId("507f1f77bcf86cd79943901"), false); // 23 chars
  assert.equal(isValidObjectId("507f1f77bcf86cd799439011a"), false); // 25 chars
  assert.equal(isValidObjectId(null), false);

  assert.equal(getPrismaErrorCode({ code: "P2031" }), "P2031");
  assert.equal(getPrismaErrorCode(new Error("generic")), undefined);
  assert.equal(isReplicaSetRequiredError({ code: "P2031" }), true);
  assert.equal(isReplicaSetRequiredError({ code: "P2002" }), false);
});

test("env: resolves canonical app URL with Vercel fallback", () => {
  const prevApp = process.env.NEXT_PUBLIC_APP_URL;
  const prevEnv = process.env.VERCEL_ENV;
  const prevProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const prevUrl = process.env.VERCEL_URL;
  try {
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.VERCEL_ENV;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
    assert.equal(getAppUrl(), "http://localhost:3000");

    process.env.VERCEL_URL = "office-prof-git-main.vercel.app";
    assert.equal(getAppUrl(), "https://office-prof-git-main.vercel.app");

    process.env.VERCEL_ENV = "production";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "officeprofessionals.example";
    assert.equal(getAppUrl(), "https://officeprofessionals.example");

    process.env.NEXT_PUBLIC_APP_URL = "https://custom.example/";
    assert.equal(getAppUrl(), "https://custom.example");

    process.env.NEXT_PUBLIC_APP_URL = "officeprofessionals.com";
    assert.equal(getAppUrl(), "https://officeprofessionals.com");
  } finally {
    if (prevApp === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = prevApp;
    if (prevEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevEnv;
    if (prevProd === undefined) delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    else process.env.VERCEL_PROJECT_PRODUCTION_URL = prevProd;
    if (prevUrl === undefined) delete process.env.VERCEL_URL;
    else process.env.VERCEL_URL = prevUrl;
  }
});
