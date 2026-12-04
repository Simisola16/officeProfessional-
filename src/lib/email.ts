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

function renderEmailLogoLockup(brandName: string): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
    <tr>
      <td align="left" valign="middle">
        <table cellpadding="0" cellspacing="0" role="presentation">
          <tr>
            <td valign="middle" style="padding-right:12px;">
              <table cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:separate;border-spacing:2px;">
                <tr>
                  <td width="13" height="13" style="background:#0067B8;border-radius:3px;font-size:1px;line-height:1px;">&nbsp;</td>
                  <td width="13" height="13" style="background:#2B88D8;border-radius:3px;font-size:1px;line-height:1px;">&nbsp;</td>
                </tr>
                <tr>
                  <td width="13" height="13" style="background:#50E6FF;border-radius:3px;font-size:1px;line-height:1px;">&nbsp;</td>
                  <td width="13" height="13" style="background:#106EBE;border-radius:3px;font-size:1px;line-height:1px;">&nbsp;</td>
                </tr>
              </table>
            </td>
            <td valign="middle">
              <div style="font-size:16px;font-weight:700;line-height:1.15;color:#FFFFFF;letter-spacing:-0.01em;">
                ${escapeHtml(brandName)}
              </div>
              <div style="margin-top:3px;font-size:10px;font-weight:600;line-height:1.1;color:#94A3B8;text-transform:uppercase;letter-spacing:1.2px;">
                Microsoft 365 Partner
              </div>
            </td>
          </tr>
        </table>
      </td>
      <td align="right" valign="middle">
        <table cellpadding="0" cellspacing="0" role="presentation">
          <tr>
            <td valign="middle" style="padding-right:10px;border-left:1px solid #1E3A5F;padding-left:14px;">
              <table cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:separate;border-spacing:2px;">
                <tr>
                  <td width="8" height="8" style="background:#F25022;font-size:1px;line-height:1px;">&nbsp;</td>
                  <td width="8" height="8" style="background:#7FBA00;font-size:1px;line-height:1px;">&nbsp;</td>
                </tr>
                <tr>
                  <td width="8" height="8" style="background:#00A4EF;font-size:1px;line-height:1px;">&nbsp;</td>
                  <td width="8" height="8" style="background:#FFB900;font-size:1px;line-height:1px;">&nbsp;</td>
                </tr>
              </table>
            </td>
            <td valign="middle" align="left">
              <div style="font-size:12px;font-weight:600;line-height:1.15;color:#FFFFFF;">
                Microsoft
              </div>
              <div style="margin-top:2px;font-size:9px;font-weight:600;line-height:1.1;color:#7DD3FC;text-transform:uppercase;letter-spacing:0.9px;">
                Official Partner
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;
}

function renderEmailShell(params: {
  brandName: string;
  heading: string;
  bodyHtml: string;
  eyebrow?: string;
  preheader?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const preheaderBlock = params.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#F7F9FC;opacity:0;">${escapeHtml(
        params.preheader
      )}</div>`
    : "";

  const eyebrowBlock = params.eyebrow
    ? `<div style="margin:0 0 8px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.1px;color:#0078D4;">${escapeHtml(
        params.eyebrow
      )}</div>`
    : "";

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
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F3F6FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#263445;">
  ${preheaderBlock}
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #DCE4EE;border-top:3px solid #0078D4;border-radius:10px;overflow:hidden;">
          <tr>
            <td style="background:#0B1F3A;padding:20px 28px;">
              ${renderEmailLogoLockup(params.brandName)}
            </td>
          </tr>
          <tr>
            <td style="padding:32px 28px 28px;">
              ${eyebrowBlock}
              <h1 style="margin:0 0 14px;font-size:21px;font-weight:700;line-height:1.35;color:#0B1F3A;letter-spacing:-0.01em;">${escapeHtml(
                params.heading
              )}</h1>
              <div style="font-size:14px;line-height:1.65;color:#263445;">
                ${params.bodyHtml}
              </div>
              ${ctaBlock}
              <div style="margin:26px 0 0;padding-top:18px;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.55;color:#516275;">
                <p style="margin:0 0 6px;font-weight:600;color:#263445;">${escapeHtml(
                  params.brandName
                )} · Official Partner of Microsoft</p>
                <p style="margin:0;">${escapeHtml(
                  params.footerNote ||
                    `${params.brandName} is an independent cloud solutions and licensing reseller. Microsoft and Microsoft 365 are registered trademarks of Microsoft Corporation.`
                )}</p>
              </div>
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

function resolveAdminEmailRecipient(supportEmail?: string | null): string | null {
  const cfg = getResendConfig();
  if (cfg.adminEmail) return cfg.adminEmail;
  const cleanSupportEmail = supportEmail?.trim();
  if (
    cleanSupportEmail &&
    !cleanSupportEmail.toLowerCase().endsWith(".example")
  ) {
    return cleanSupportEmail;
  }
  return null;
}

export async function sendWelcomeEmail(params: {
  to: string;
  fullName: string;
  phone?: string | null;
  companyName?: string | null;
  supportEmail?: string | null;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const appUrl = getAppUrl();

  const summaryRows = [
    `<p style="margin:0 0 6px;"><strong>Account Holder:</strong> ${escapeHtml(
      params.fullName
    )}</p>`,
    `<p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(
      params.to
    )}</p>`,
    params.companyName
      ? `<p style="margin:0 0 6px;"><strong>Organization:</strong> ${escapeHtml(
          params.companyName
        )}</p>`
      : "",
    params.phone
      ? `<p style="margin:0;"><strong>Phone:</strong> ${escapeHtml(
          params.phone
        )}</p>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  const userRes = await sendEmail({
    to: params.to,
    subject: `Welcome to ${brand} — Your account is ready`,
    html: renderEmailShell({
      brandName: brand,
      eyebrow: "Account Created",
      preheader: `Welcome to ${brand}, ${params.fullName}. Your Microsoft 365 Customer Portal account is ready.`,
      heading: `Welcome, ${params.fullName}`,
      bodyHtml: `<p style="margin:0 0 14px;">Your customer account has been created successfully. You can now review orders, view assigned Microsoft 365 products, manage team users, and raise support tickets directly from the portal.</p><div style="margin:18px 0;padding:16px 18px;background:#F3F7FB;border:1px solid #C7E0F4;border-radius:8px;font-size:13px;line-height:1.6;color:#0B1F3A;">${summaryRows}</div>`,
      ctaLabel: "Open Customer Portal",
      ctaUrl: `${appUrl}/account`,
    }),
  });

  const adminRecipient = resolveAdminEmailRecipient(params.supportEmail);

  if (adminRecipient) {
    await sendEmail({
      to: adminRecipient,
      subject: `[Admin] New customer signup: ${params.fullName} — ${brand}`,
      html: renderEmailShell({
        brandName: brand,
        eyebrow: "New Registration",
        preheader: `${params.fullName} (${params.to}) registered on ${brand}.`,
        heading: "New customer account registered",
        bodyHtml: `<p style="margin:0 0 12px;">A new user has signed up on the <strong>${escapeHtml(
          brand
        )}</strong> portal:</p><div style="margin:16px 0;padding:16px 18px;background:#F8FAFC;border:1px solid #DCE4EE;border-radius:8px;font-size:13px;line-height:1.65;color:#0B1F3A;">${summaryRows}</div>`,
        ctaLabel: "View Customers in Admin",
        ctaUrl: `${appUrl}/admin/customers`,
      }),
    });
  }

  return userRes;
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

export async function sendPasswordChangedEmail(params: {
  to: string;
  fullName: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const appUrl = getAppUrl();
  return sendEmail({
    to: params.to,
    subject: `Security alert: Your ${brand} password was changed`,
    html: renderEmailShell({
      brandName: brand,
      eyebrow: "Security Alert",
      preheader: `Your ${brand} account password was just updated.`,
      heading: "Your password was updated",
      bodyHtml: `<p style="margin:0 0 12px;">Hi ${escapeHtml(
        params.fullName
      )},</p><p style="margin:0 0 14px;">This confirms that your <strong>${escapeHtml(
        brand
      )}</strong> account password was changed successfully, and other active sessions were signed out.</p><div style="margin:16px 0 0;padding:12px 14px;background:#F8FAFC;border-left:3px solid #0078D4;border-radius:0 6px 6px 0;font-size:12.5px;line-height:1.55;color:#334155;">If you did not make this change, use <strong>Forgot Password</strong> immediately and contact our support team.</div>`,
      ctaLabel: "Review Profile & Security",
      ctaUrl: `${appUrl}/account/settings`,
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
    subject: `${params.code} — Sign-in verification code (${brand})`,
    html: renderEmailShell({
      brandName: brand,
      eyebrow: "Identity Verification",
      preheader: `Your ${brand} verification code is ${params.code}. Valid for ${mins} minutes.`,
      heading: "Verify your sign-in",
      bodyHtml: `<p style="margin:0 0 12px;">Hi ${escapeHtml(
        params.fullName
      )},</p><p style="margin:0 0 18px;">Your password was verified. Enter the single-use security code below to complete your sign-in to the <strong>${escapeHtml(
        brand
      )}</strong> Customer Portal:</p><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:20px 0;"><tr><td align="center" style="padding:22px 20px;background:#F3F7FB;border:1px solid #C7E0F4;border-radius:8px;"><div style="font-family:'Courier New',Consolas,monospace;font-size:34px;font-weight:700;letter-spacing:10px;color:#0B1F3A;line-height:1.2;">${escapeHtml(
        params.code
      )}</div><div style="margin-top:8px;font-size:12px;font-weight:600;color:#516275;">Valid for ${mins} minutes · Single-use verification code</div></td></tr></table><div style="margin:18px 0 0;padding:12px 14px;background:#F8FAFC;border-left:3px solid #0078D4;border-radius:0 6px 6px 0;font-size:12.5px;line-height:1.55;color:#334155;"><strong>Security notice:</strong> Never share this code with anyone. If you did not attempt to sign in just now, reset your password immediately or contact our support team.</div>`,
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

export async function sendEnquiryConfirmationEmail(params: {
  to: string;
  name: string;
  reference: string;
  type: "CONTACT" | "SUPPORT";
  priority: string;
  subject: string;
  message: string;
  orderNumber?: string | null;
  companyName?: string | null;
  supportEmail?: string | null;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const appUrl = getAppUrl();
  const isSupport = params.type === "SUPPORT";
  const label = isSupport ? "Support ticket" : "Enquiry";

  const userRes = await sendEmail({
    to: params.to,
    subject: `[${params.reference}] ${label} received: ${params.subject} — ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      eyebrow: isSupport ? "Support Ticket" : "Customer Enquiry",
      preheader: `${label} ${params.reference} received: ${params.subject}`,
      heading: `${label} ${params.reference} received`,
      bodyHtml: `<p style="margin:0 0 12px;">Hi ${escapeHtml(
        params.name
      )},</p><p style="margin:0 0 16px;">We have logged your ${label.toLowerCase()} regarding <strong>${escapeHtml(
        params.subject
      )}</strong>. Our team will respond as soon as possible.</p><div style="margin:16px 0;padding:16px;background:#F3F7FB;border:1px solid #C7E0F4;border-radius:8px;font-size:13px;line-height:1.6;color:#0B1F3A;"><p style="margin:0 0 6px;"><strong>Reference:</strong> ${escapeHtml(
        params.reference
      )} &nbsp;·&nbsp; <strong>Priority:</strong> ${escapeHtml(
        params.priority
      )}</p>${
        params.orderNumber
          ? `<p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(
              params.orderNumber
            )}</p>`
          : ""
      }<p style="margin:8px 0 0;white-space:pre-line;color:#263445;">${escapeHtml(
        params.message
      )}</p></div>`,
      ctaLabel: isSupport ? "Open Support Tickets" : "Visit Support Center",
      ctaUrl: isSupport ? `${appUrl}/account/support` : `${appUrl}/support`,
    }),
  });

  const adminRecipient = resolveAdminEmailRecipient(params.supportEmail);
  if (adminRecipient) {
    await sendEmail({
      to: adminRecipient,
      subject: `[Admin] ${label} ${params.reference} (${params.priority}): ${params.subject}`,
      html: renderEmailShell({
        brandName: brand,
        eyebrow: `New ${label}`,
        preheader: `${params.name} submitted ${params.reference}: ${params.subject}`,
        heading: `New ${label.toLowerCase()}: ${params.reference}`,
        bodyHtml: `<p style="margin:0 0 12px;"><strong>From:</strong> ${escapeHtml(
          params.name
        )} (${escapeHtml(params.to)})${
          params.companyName ? ` · ${escapeHtml(params.companyName)}` : ""
        }<br/><strong>Priority:</strong> ${escapeHtml(params.priority)}${
          params.orderNumber
            ? `<br/><strong>Order Number:</strong> ${escapeHtml(params.orderNumber)}`
            : ""
        }<br/><strong>Subject:</strong> ${escapeHtml(
          params.subject
        )}</p><div style="margin:14px 0;padding:14px 16px;background:#F8FAFC;border-left:3px solid #0078D4;font-size:13px;white-space:pre-line;">${escapeHtml(
          params.message
        )}</div>`,
        ctaLabel: "Open Admin Tickets",
        ctaUrl: `${appUrl}/admin/enquiries`,
      }),
    });
  }

  return userRes;
}

export async function sendEnquiryReplyEmail(params: {
  to: string;
  name: string;
  reference: string;
  subject: string;
  replyMessage: string;
  authorName?: string;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const senderLabel = params.authorName?.trim() || "Support Team";
  const appUrl = getAppUrl();
  return sendEmail({
    to: params.to,
    subject: `Re: [${params.reference}] ${params.subject} — ${brand}`,
    html: renderEmailShell({
      brandName: brand,
      eyebrow: "Support Reply",
      preheader: `${senderLabel} replied to ${params.reference}: ${params.subject}`,
      heading: `Reply on ticket ${params.reference}`,
      bodyHtml: `<p style="margin:0 0 12px;">Hi ${escapeHtml(
        params.name
      )},</p><p style="margin:0 0 14px;"><strong>${escapeHtml(
        senderLabel
      )}</strong> posted a reply regarding <strong>${escapeHtml(
        params.subject
      )}</strong>:</p><div style="margin:16px 0;padding:16px;background:#EFF6FC;border:1px solid #C7E0F4;border-left:3px solid #0078D4;border-radius:0 8px 8px 0;white-space:pre-line;color:#0B1F3A;">${escapeHtml(
        params.replyMessage
      )}</div>`,
      ctaLabel: "View Conversation & Reply",
      ctaUrl: `${appUrl}/account/support`,
    }),
  });
}

export async function sendCustomerTicketReplyAlertEmail(params: {
  reference: string;
  subject: string;
  customerName: string;
  customerEmail: string;
  replyMessage: string;
  supportEmail?: string | null;
  brandName?: string;
}) {
  const brand = params.brandName || DEFAULT_BRAND_CONFIG.companyName;
  const adminRecipient = resolveAdminEmailRecipient(params.supportEmail);
  if (!adminRecipient) {
    return { sent: false, skipped: true };
  }
  return sendEmail({
    to: adminRecipient,
    subject: `[Admin] Customer reply on ${params.reference}: ${params.subject}`,
    html: renderEmailShell({
      brandName: brand,
      eyebrow: "Ticket Follow-Up",
      preheader: `${params.customerName} replied on ${params.reference}`,
      heading: `New customer reply on ${params.reference}`,
      bodyHtml: `<p style="margin:0 0 12px;"><strong>${escapeHtml(
        params.customerName
      )}</strong> (${escapeHtml(
        params.customerEmail
      )}) posted a follow-up reply on <strong>${escapeHtml(
        params.subject
      )}</strong>:</p><div style="margin:14px 0;padding:14px 16px;background:#F8FAFC;border-left:3px solid #0B1F3A;font-size:13px;white-space:pre-line;">${escapeHtml(
        params.replyMessage
      )}</div>`,
      ctaLabel: "Reply in Admin Inbox",
      ctaUrl: `${getAppUrl()}/admin/enquiries`,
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
