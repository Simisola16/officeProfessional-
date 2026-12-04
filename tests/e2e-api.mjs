import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

// Load .env manually so Node script works standalone without dotenv
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const BASE = (process.env.TEST_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const ADMIN_EMAIL = process.env.ADMIN_SEED_EMAIL || "admin@officeprofessionals.example";
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD;
const prisma = new PrismaClient();

class CookieClient {
  cookies = new Map();

  async req(pathname, opts = {}) {
    const headers = new Headers(opts.headers || {});
    if (opts.origin !== false && ["POST", "PATCH", "PUT", "DELETE"].includes(opts.method || "GET")) {
      headers.set("origin", opts.origin || BASE);
    }
    if (opts.body && !headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }
    if (this.cookies.size > 0) {
      headers.set(
        "cookie",
        Array.from(this.cookies.entries())
          .map(([k, v]) => `${k}=${v}`)
          .join("; ")
      );
    }

    const res = await fetch(`${BASE}${pathname}`, {
      method: opts.method || "GET",
      headers,
      body: opts.body ? (typeof opts.body === "string" ? opts.body : JSON.stringify(opts.body)) : undefined,
      redirect: "manual",
    });

    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of setCookies) {
      const [pair] = sc.split(";");
      const idx = pair.indexOf("=");
      if (idx === -1) continue;
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      if (v === "" || /max-age=0/i.test(sc)) {
        this.cookies.delete(k);
      } else {
        this.cookies.set(k, v);
      }
    }

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // html / plain text
    }
    return { status: res.status, json, text, headers: res.headers };
  }
}

async function run() {
  assert.ok(ADMIN_PASSWORD, "ADMIN_SEED_PASSWORD must be present in .env");

  const stamp = Date.now().toString(36);
  const testEmail = `e2e.customer.${stamp}@example.com`;
  const testPw = "TestPass!2026A";
  const testPromoCode = `E2E${stamp.toUpperCase().slice(-5)}`;
  let targetProductId = null;
  let createdOrderId = null;
  let createdPromoId = null;
  let createdEnquiryId = null;
  let createdQuoteId = null;
  let createdUserId = null;

  const anon = new CookieClient();
  const customer = new CookieClient();
  const admin = new CookieClient();

  try {
    console.log("1. Checking health & default honest catalogue...");
    const health = await anon.req("/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.json.database, "connected");

    const cat = await anon.req("/api/products");
    assert.equal(cat.status, 200);
    assert.equal(cat.json.products.length, 6);
    const std = cat.json.products.find((p) => p.slug === "microsoft-365-business-standard");
    assert.ok(std, "Business Standard product should exist");
    assert.equal(std.pricingStatus, "UNCONFIGURED", "Seeded pricing must remain honest/unconfigured");
    assert.equal(std.monthlyPriceKobo, null);
    targetProductId = std.id;

    // Adding unconfigured product to cart must be rejected
    const badAdd = await anon.req("/api/cart/items", {
      method: "POST",
      body: { productId: std.id, billingCycle: "MONTHLY", quantity: 1 },
    });
    assert.equal(badAdd.status, 400);

    console.log("2. Testing security controls (CSRF, auth guard, unsigned webhooks)...");
    const csrfBad = await anon.req("/api/enquiries", {
      method: "POST",
      origin: "https://evil.example",
      body: { name: "X", email: "x@example.com", subject: "Hi", message: "Cross origin attempt" },
    });
    assert.equal(csrfBad.status, 403, "Cross-origin POST must fail CSRF check");

    const unauthAdmin = await anon.req("/api/admin/overview");
    assert.equal(unauthAdmin.status, 401);

    const badPaystackWh = await anon.req("/api/webhooks/paystack", {
      method: "POST",
      origin: false,
      headers: { "x-paystack-signature": "forged_sig" },
      body: { event: "charge.success", data: { reference: "PSK-FAKE" } },
    });
    assert.equal(badPaystackWh.status, 401);

    const badFlwWh = await anon.req("/api/webhooks/flutterwave", {
      method: "POST",
      origin: false,
      headers: { "verif-hash": "forged_hash" },
      body: { event: "charge.completed", data: { tx_ref: "FLW-FAKE" } },
    });
    assert.equal(badFlwWh.status, 401);

    console.log("3. Testing customer registration & RBAC restriction...");
    const reg = await customer.req("/api/auth/register", {
      method: "POST",
      body: {
        fullName: "Ada E2E Customer",
        email: testEmail,
        phone: "+2348011112222",
        companyName: "E2E Test Ltd",
        password: testPw,
      },
    });
    assert.equal(reg.status, 201);
    createdUserId = reg.json.user.id;
    assert.equal(reg.json.user.role, "CUSTOMER");

    const forbiddenAdmin = await customer.req("/api/admin/products");
    assert.equal(forbiddenAdmin.status, 403, "Customer must be forbidden from admin API");

    console.log("4. Testing admin login, live pricing publish, & promo creation...");
    const admLogin = await admin.req("/api/auth/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    assert.equal(admLogin.status, 200);
    assert.equal(admLogin.json.user.role, "SUPER_ADMIN");

    const pricePatch = await admin.req(`/api/admin/products/${targetProductId}`, {
      method: "PATCH",
      body: {
        monthlyPriceNgn: "20000",
        annualPriceNgn: "200000",
        subscriptionTerms: "Temporary E2E test terms.",
      },
    });
    assert.equal(pricePatch.status, 200);
    assert.equal(pricePatch.json.product.pricingStatus, "CONFIGURED");
    assert.equal(pricePatch.json.product.monthlyPriceKobo, 2_000_000);

    const promoRes = await admin.req("/api/admin/promotions", {
      method: "POST",
      body: {
        code: testPromoCode,
        name: "E2E 10% Off",
        discountType: "PERCENTAGE",
        discountValueInput: "10",
        isActive: true,
      },
    });
    assert.equal(promoRes.status, 201);
    createdPromoId = promoRes.json.promotion.id;

    console.log("5. Testing cart, quantity updates, seat limits, & promo code...");
    const addOk = await customer.req("/api/cart/items", {
      method: "POST",
      body: { productId: targetProductId, billingCycle: "MONTHLY", quantity: 2 },
    });
    assert.equal(addOk.status, 201);
    assert.equal(addOk.json.cart.subtotalKobo, 4_000_000);
    const cartItemId = addOk.json.cart.items[0].id;

    const tooMany = await customer.req(`/api/cart/items/${cartItemId}`, {
      method: "PATCH",
      body: { quantity: 500 }, // exceeds 300 seat max
    });
    assert.equal(tooMany.status, 400);

    const qtyUpdate = await customer.req(`/api/cart/items/${cartItemId}`, {
      method: "PATCH",
      body: { quantity: 3 },
    });
    assert.equal(qtyUpdate.status, 200);
    assert.equal(qtyUpdate.json.cart.subtotalKobo, 6_000_000);

    const applyPromo = await customer.req("/api/cart/promo", {
      method: "POST",
      body: { code: testPromoCode },
    });
    assert.equal(applyPromo.status, 200);
    assert.equal(applyPromo.json.cart.discountKobo, 600_000);
    assert.equal(applyPromo.json.cart.totalKobo, 5_400_000);

    console.log("6. Testing checkout (gateway unconfigured returns 503, invoice ignores tampered total)...");
    const payAttempt = await customer.req("/api/checkout", {
      method: "POST",
      body: {
        customerName: "Ada E2E Customer",
        customerEmail: testEmail,
        customerPhone: "+2348011112222",
        companyName: "E2E Test Ltd",
        tenantDomain: "e2etest.example",
        paymentProvider: "PAYSTACK",
        mode: "pay",
        acceptedTerms: true,
      },
    });
    assert.equal(payAttempt.status, 503, "Unconfigured Paystack must return 503, never fake success");

    const invOrder = await customer.req("/api/checkout", {
      method: "POST",
      body: {
        customerName: "Ada E2E Customer",
        customerEmail: testEmail,
        customerPhone: "+2348011112222",
        companyName: "E2E Test Ltd",
        tenantDomain: "e2etest.example",
        paymentProvider: "MANUAL_INVOICE",
        mode: "invoice_request",
        acceptedTerms: true,
        // Tamper attempt — must be ignored server-side!
        totalKobo: 100,
        subtotalKobo: 100,
      },
    });
    assert.equal(invOrder.status, 201);
    assert.equal(invOrder.json.order.totalKobo, 5_400_000, "Server must compute authoritative total");
    assert.equal(invOrder.json.order.paymentStatus, "UNPAID");
    createdOrderId = invOrder.json.order.id;
    const orderNumber = invOrder.json.order.orderNumber;

    console.log("7. Testing payment verification rejection & order tracking...");
    const fakeVerify = await anon.req("/api/payments/verify", {
      method: "POST",
      body: { provider: "PAYSTACK", reference: "PSK-NONEXISTENT-999" },
    });
    assert.equal(fakeVerify.status, 404);

    const trackWrong = await anon.req("/api/orders/track", {
      method: "POST",
      body: { orderNumber, email: "wrong@example.com" },
    });
    assert.equal(trackWrong.status, 404);

    const trackOk = await anon.req("/api/orders/track", {
      method: "POST",
      body: { orderNumber, email: testEmail },
    });
    assert.equal(trackOk.status, 200);
    assert.equal(trackOk.json.order.orderNumber, orderNumber);

    console.log("8. Testing admin manual fulfilment & subscription record...");
    const fulfil = await admin.req(`/api/admin/orders/${createdOrderId}`, {
      method: "PATCH",
      body: {
        status: "COMPLETED",
        confirmManualPayment: true,
        manualPaymentReference: "BANK-NIP-998877",
        activationInstructions: "Sign in to admin.microsoft.com with your onboarded tenant account.",
        notifyCustomer: false,
      },
    });
    assert.equal(fulfil.status, 200);
    assert.equal(fulfil.json.order.paymentStatus, "PAID");
    assert.equal(fulfil.json.order.status, "COMPLETED");

    const subCreate = await admin.req(`/api/admin/orders/${createdOrderId}/subscription`, {
      method: "POST",
      body: {
        productId: targetProductId,
        planName: "Microsoft 365 Business Standard",
        seatCount: 3,
        billingCycle: "MONTHLY",
        tenantDomain: "e2etest.example",
        status: "ACTIVE",
      },
    });
    assert.equal(subCreate.status, 201);

    const custOrderCheck = await customer.req(`/api/orders/${orderNumber}`);
    assert.equal(custOrderCheck.status, 200);
    assert.equal(custOrderCheck.json.order.subscriptions.length, 1);

    console.log("9. Testing public contact/support enquiry, quote request, and admin reply...");
    const enq = await customer.req("/api/enquiries", {
      method: "POST",
      body: {
        type: "SUPPORT",
        priority: "HIGH",
        name: "Ada E2E Customer",
        email: testEmail,
        orderNumber,
        subject: "DNS verification question",
        message: "Please confirm the TXT record value for our tenant domain.",
      },
    });
    assert.equal(enq.status, 201);
    createdEnquiryId = enq.json.enquiry.id;

    const reply = await admin.req(`/api/admin/enquiries/${createdEnquiryId}/reply`, {
      method: "POST",
      body: {
        message: "We have verified your domain details and prepared the DNS guide.",
        status: "RESOLVED",
        sendEmail: false,
      },
    });
    assert.equal(reply.status, 201);
    assert.equal(reply.json.enquiry.responses.length, 1);

    const quote = await anon.req("/api/quotes", {
      method: "POST",
      body: {
        companyName: "E2E Holdings Nigeria",
        contactName: "Chidi Tester",
        email: testEmail,
        phone: "+2348022223333",
        organizationSize: "11–50 users",
        services: ["Microsoft 365 Licensing", "Email & Data Migration"],
        interestedPlans: ["Microsoft 365 Business Premium"],
        estimatedSeats: 25,
      },
    });
    assert.equal(quote.status, 201);
    createdQuoteId = quote.json.quote.id;

    const quoteUpd = await admin.req(`/api/admin/quotes/${createdQuoteId}`, {
      method: "PATCH",
      body: { status: "QUOTED", quotedAmountNgn: "1250000" },
    });
    assert.equal(quoteUpd.status, 200);
    assert.equal(quoteUpd.json.quote.quotedAmountKobo, 125_000_000);

    console.log("10. Testing password forgot/reset revokes old session & enforces single-use token...");
    const forgot = await anon.req("/api/auth/forgot-password", {
      method: "POST",
      body: { email: testEmail },
    });
    assert.equal(forgot.status, 200);
    const resetRow = await prisma.passwordResetToken.findFirst({
      where: {
        userId: createdUserId,
        OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
      },
    });
    assert.ok(resetRow, "Hashed password reset token should be stored in DB");
    const rawResetToken = `e2e_reset_${crypto.randomBytes(18).toString("hex")}`;
    await prisma.passwordResetToken.update({
      where: { id: resetRow.id },
      data: { tokenHash: crypto.createHash("sha256").update(rawResetToken).digest("hex") },
    });
    const resetOk = await anon.req("/api/auth/reset-password", {
      method: "POST",
      body: { token: rawResetToken, password: "NewResetPass!2026B" },
    });
    assert.equal(resetOk.status, 200);
    const oldSessionCheck = await customer.req("/api/auth/me");
    assert.equal(oldSessionCheck.json.user, null, "Old session must be revoked on password reset");
    const reuseBlocked = await anon.req("/api/auth/reset-password", {
      method: "POST",
      body: { token: rawResetToken, password: "ThirdPass!2026C" },
    });
    assert.equal(reuseBlocked.status, 400, "Reset token must be single-use");
    const relogin = await customer.req("/api/auth/login", {
      method: "POST",
      body: { email: testEmail, password: "NewResetPass!2026B" },
    });
    assert.equal(relogin.status, 200);

    console.log("11. Testing key storefront SSR routes return HTTP 200 with security headers...");
    const routes = [
      "/",
      "/microsoft-365",
      "/microsoft-365/microsoft-365-business-basic",
      "/microsoft-365/microsoft-365-business-standard",
      "/microsoft-365/microsoft-365-business-premium",
      "/microsoft-365/microsoft-365-apps-for-business",
      "/microsoft-365/microsoft-365-personal",
      "/microsoft-365/microsoft-365-family",
      "/compare",
      "/business-solutions",
      "/about",
      "/contact",
      "/support",
      "/cart",
      "/checkout",
      "/orders/track",
      "/auth/login",
      "/auth/register",
      "/auth/forgot-password",
      "/legal/privacy",
      "/legal/terms",
      "/legal/refund-policy",
      "/legal/disclaimer",
      "/sitemap.xml",
      "/robots.txt",
    ];
    for (const r of routes) {
      const resp = await anon.req(r);
      assert.equal(resp.status, 200, `Route ${r} returned ${resp.status}`);
      if (!r.endsWith(".xml") && !r.endsWith(".txt")) {
        assert.equal(resp.headers.get("x-frame-options"), "DENY", `Missing X-Frame-Options on ${r}`);
        assert.equal(resp.headers.get("x-content-type-options"), "nosniff");
      }
    }

    // Admin SSR routes return 200 for authenticated admin, 307 redirect for anonymous
    const adminAnon = await anon.req("/admin");
    assert.equal(adminAnon.status, 307);
    for (const ar of [
      "/admin",
      "/admin/products",
      "/admin/categories",
      "/admin/orders",
      "/admin/customers",
      "/admin/enquiries",
      "/admin/quotes",
      "/admin/promotions",
      "/admin/faqs",
      "/admin/content",
    ]) {
      const resp = await admin.req(ar);
      assert.equal(resp.status, 200, `Admin route ${ar} returned ${resp.status}`);
    }

    console.log("ALL E2E API & SSR CHECKS PASSED!");
  } finally {
    console.log("Cleaning up synthetic E2E test records & restoring honest unconfigured pricing...");
    if (createdOrderId) {
      await prisma.customerSubscription.deleteMany({ where: { orderId: createdOrderId } }).catch(() => { });
      await prisma.order.deleteMany({ where: { id: createdOrderId } }).catch(() => { });
    }
    if (createdEnquiryId) {
      await prisma.enquiry.deleteMany({ where: { id: createdEnquiryId } }).catch(() => { });
    }
    if (createdQuoteId) {
      await prisma.quoteRequest.deleteMany({ where: { id: createdQuoteId } }).catch(() => { });
    }
    if (createdPromoId) {
      await prisma.promotion.deleteMany({ where: { id: createdPromoId } }).catch(() => { });
    }
    if (createdUserId) {
      await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => { });
    }
    if (targetProductId) {
      await prisma.product
        .update({
          where: { id: targetProductId },
          data: {
            monthlyPriceKobo: null,
            annualPriceKobo: null,
            pricingStatus: "UNCONFIGURED",
            subscriptionTerms: null,
          },
        })
        .catch(() => { });
    }
    await prisma.auditLog
      .deleteMany({
        where: {
          entityId: {
            in: [createdOrderId, createdPromoId, targetProductId].filter(Boolean),
          },
        },
      })
      .catch(() => { });
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error("E2E TEST FAILED:", err);
  process.exit(1);
});
