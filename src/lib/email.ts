import { Resend } from "resend";
import { getAppUrl, getResendConfig } from "@/lib/env";
import { DEFAULT_BRAND_CONFIG } from "@/config/brand";
import { formatKobo } from "@/lib/money";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderEmailShell(params: {
  brandName: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:24px 0;"><a href="${escapeHtml(
          params.ctaUrl
        )}" style="display:inline-block;background:#0078D4;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:6px;">${escapeHtml(
          params.ctaLabel
        )}</a></div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#F7F9FC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#263445;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #DCE4EE;border-radius:10px;overflow:hidden;">
          <tr>
            <td style="background:#0B1F3A;padding:22px 28px;color:#FFFFFF;font-size:18px;font-weight:700;letter-spacing:-0.01em;">
              ${escapeHtml(params.brandName)}
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 14px;font-size:20px;line-height:1.35;color:#0B1F3A;">${escapeHtml(
                params.heading
              )}</h1>
              <div style="font-size:14px;line-height:1.65;color:#263445;">
                ${params.bodyHtml}
              </div>
              ${ctaBlock}
              <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.5;color:#516275;">
                ${escapeHtml(
                  params.footerNote ||
                    `${params.brandName} is an independent cloud solutions and licensing reseller. Microsoft and Microsoft 365 are registered trademarks of Microsoft Corporation.`
                )}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const cfg = getResendConfig();
  if (!cfg.enabled || !cfg.apiKey) {
    return { sent: false, skipped: true };
  }
  try {
    const resend = new Resend(cfg.apiKey);
    const { error } = await resend.emails.send({
      from: cfg.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    if (error) {
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (err) {
    console.error("Transactional email error:", err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Email send error",
    };
  }
}

export async function sendWelcomeEmail(params: {
  to: string;
  fullName: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  return sendEmail({
    to: params.to,
    subject: `Welcome to ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      heading: `Welcome, ${params.fullName}`,
      bodyHtml: `<p>Your customer account has been created. You can now review orders, track activation progress, manage subscriptions, and contact our licensing support team from one portal.</p>`,
      ctaLabel: "Open Customer Portal",
      ctaUrl: `${getAppUrl()}/account`,
    }),
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  return sendEmail({
    to: params.to,
    subject: `Reset your ${brand} password`,
    html: renderEmailShell({
      brandName: brand,
      heading: "Password reset request",
      bodyHtml: `<p>Hi ${escapeHtml(
        params.fullName
      )},</p><p>We received a request to reset your account password. This link expires in <strong>1 hour</strong> and can only be used once. If you did not request this, you can safely ignore this email.</p>`,
      ctaLabel: "Reset Password",
      ctaUrl: params.resetUrl,
    }),
  });
}

export async function sendLoginVerificationCodeEmail(params: {
  to: string;
  fullName: string;
  code: string;
  expiresMinutes?: number;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const mins = params.expiresMinutes ?? 10;
  return sendEmail({
    to: params.to,
    subject: `${params.code} is your ${brand} verification code`,
    html: renderEmailShell({
      brandName: brand,
      heading: "Sign-in verification code",
      bodyHtml: `<p>Hi ${escapeHtml(
        params.fullName
      )},</p><p>Enter this verification code to finish signing in to your ${escapeHtml(
        brand
      )} account:</p><div style="margin:22px 0;padding:18px 20px;background:#F3F7FB;border:1px solid #C7E0F4;border-radius:8px;text-align:center;"><span style="font-family:'Courier New',monospace;font-size:32px;font-weight:700;letter-spacing:8px;color:#0B1F3A;">${escapeHtml(
        params.code
      )}</span></div><p>This code expires in <strong>${mins} minutes</strong> and can only be used once. If you did not enter your password just now, we recommend resetting your password immediately.</p>`,
    }),
  });
}

export async function sendOrderConfirmedEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalKobo: bigint | number;
  currency: string;
  isInvoiceRequest?: boolean;
  trackUrl: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const formattedTotal = formatKobo(params.totalKobo, params.currency);
  const heading = params.isInvoiceRequest
    ? `Order request received (${params.orderNumber})`
    : `Payment verified (${params.orderNumber})`;
  const copy = params.isInvoiceRequest
    ? `<p>Hi ${escapeHtml(
        params.customerName
      )},</p><p>Thank you for submitting your Microsoft 365 order request <strong>${escapeHtml(
        params.orderNumber
      )}</strong> (${escapeHtml(
        formattedTotal
      )}). Our licensing team will review your request and share invoice & payment details.</p>`
    : `<p>Hi ${escapeHtml(
        params.customerName
      )},</p><p>We have verified your payment of <strong>${escapeHtml(
        formattedTotal
      )}</strong> for order <strong>${escapeHtml(
        params.orderNumber
      )}</strong>.</p><p>Your order is now queued for guided manual fulfilment by our licensing team. You will receive activation instructions as soon as provisioning is complete.</p>`;

  const res = await sendEmail({
    to: params.to,
    subject: `${heading} — ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      heading,
      bodyHtml: copy,
      ctaLabel: "View Order Status",
      ctaUrl: params.trackUrl,
    }),
  });

  const cfg = getResendConfig();
  if (cfg.adminEmail) {
    await sendEmail({
      to: cfg.adminEmail,
      subject: `[Admin] ${heading} — ${formattedTotal}`,
      html: renderEmailShell({
        brandName: brand,
        heading: `New order update: ${params.orderNumber}`,
        bodyHtml: `<p>Customer: ${escapeHtml(params.customerName)} (${escapeHtml(
          params.to
        )})<br/>Total: ${escapeHtml(formattedTotal)}<br/>Type: ${
          params.isInvoiceRequest ? "Manual Invoice Request" : "Verified Online Payment"
        }</p>`,
        ctaLabel: "Open Admin Orders",
        ctaUrl: `${getAppUrl()}/admin/orders`,
      }),
    });
  }

  return res;
}

export async function sendOrderFulfilmentEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  statusLabel: string;
  activationInstructions?: string | null;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const instructionsBlock = params.activationInstructions
    ? `<div style="margin:18px 0;padding:16px;background:#EFF6FC;border:1px solid #C7E0F4;border-radius:8px;white-space:pre-line;"><strong>Activation &amp; Onboarding Instructions:</strong><br/>${escapeHtml(
        params.activationInstructions
      )}</div>`
    : "";

  return sendEmail({
    to: params.to,
    subject: `Order ${params.orderNumber} updated: ${params.statusLabel} — ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      heading: `Update on order ${params.orderNumber}`,
      bodyHtml: `<p>Hi ${escapeHtml(
        params.customerName
      )},</p><p>Your order status is now <strong>${escapeHtml(
        params.statusLabel
      )}</strong>.</p>${instructionsBlock}<p>If you need technical assistance during setup, reply through our Support page referencing your order number.</p>`,
      ctaLabel: "Track Order",
      ctaUrl: `${getAppUrl()}/orders/track`,
    }),
  });
}

export async function sendEnquiryReplyEmail(params: {
  to: string;
  name: string;
  reference: string;
  subject: string;
  replyMessage: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  return sendEmail({
    to: params.to,
    subject: `Re: [${params.reference}] ${params.subject} — ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      heading: `Response to enquiry ${params.reference}`,
      bodyHtml: `<p>Hi ${escapeHtml(
        params.name
      )},</p><p>Our team has posted an update regarding <strong>${escapeHtml(
        params.subject
      )}</strong>:</p><div style="margin:16px 0;padding:16px;background:#F7F9FC;border-left:3px solid #0078D4;white-space:pre-line;">${escapeHtml(
        params.replyMessage
      )}</div>`,
      ctaLabel: "Visit Support Center",
      ctaUrl: `${getAppUrl()}/support`,
    }),
  });
}

export async function sendQuoteConfirmationEmail(params: {
  to: string;
  contactName: string;
  companyName: string;
  reference: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const res = await sendEmail({
    to: params.to,
    subject: `Quote request received (${params.reference}) — ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      heading: `Quote request ${params.reference} received`,
      bodyHtml: `<p>Hi ${escapeHtml(
        params.contactName
      )},</p><p>Thank you for submitting a Microsoft 365 quote request for <strong>${escapeHtml(
        params.companyName
      )}</strong>. Our licensing specialists will review your requirements and prepare a tailored proposal.</p>`,
      ctaLabel: "Explore Microsoft 365 Plans",
      ctaUrl: `${getAppUrl()}/microsoft-365`,
    }),
  });

  const cfg = getResendConfig();
  if (cfg.adminEmail) {
    await sendEmail({
      to: cfg.adminEmail,
      subject: `[Admin] New Quote Request ${params.reference} — ${params.companyName}`,
      html: renderEmailShell({
        brandName: brand,
        heading: `New quote request: ${params.reference}`,
        bodyHtml: `<p>Company: ${escapeHtml(params.companyName)}<br/>Contact: ${escapeHtml(
          params.contactName
        )} (${escapeHtml(params.to)})</p>`,
        ctaLabel: "Review in Admin",
        ctaUrl: `${getAppUrl()}/admin/quotes`,
      }),
    });
  }

  return res;
}
