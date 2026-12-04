import { z } from "zod";
import { isSafeUrl } from "@/lib/security";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password is too long.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.");

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(180).toLowerCase(),
  phone: z.string().trim().max(40).optional().nullable(),
  companyName: z.string().trim().max(140).optional().nullable(),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required.").max(128),
});

export const loginVerifySchema = z.object({
  challengeToken: z.string().trim().min(20, "Verification session is missing.").max(200),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

export const loginResendSchema = z.object({
  challengeToken: z.string().trim().min(20, "Verification session is missing.").max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(20, "Invalid reset token.").max(200),
  password: passwordSchema,
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  companyName: z.string().trim().max(140).optional().nullable(),
});

export const orgMemberAddSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(180)
    .toLowerCase(),
  role: z.enum(["OWNER", "MEMBER"]).default("MEMBER"),
  password: z
    .string()
    .min(6, "Initial password must be at least 6 characters.")
    .max(128)
    .optional(),
});

export const orgMemberUpdateSchema = z.object({
  role: z.enum(["OWNER", "MEMBER"]).optional(),
  isActive: z.boolean().optional(),
});

export const orgMemberResetPasswordSchema = z.object({
  mode: z.enum(["set_password", "send_reset_link"]).default("set_password"),
  newPassword: z
    .string()
    .min(6, "New password must be at least 6 characters.")
    .max(128)
    .optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: passwordSchema,
});

export const cartAddItemSchema = z.object({
  productId: z.string().trim().min(1),
  billingCycle: z.enum(["MONTHLY", "ANNUAL"]),
  quantity: z.number().int().min(1).max(1000),
});

export const cartUpdateItemSchema = z.object({
  quantity: z.number().int().min(1).max(1000).optional(),
  billingCycle: z.enum(["MONTHLY", "ANNUAL"]).optional(),
});

export const promoApplySchema = z.object({
  code: z.string().trim().min(2, "Enter a promotional code.").max(50).toUpperCase(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required.").max(120),
  customerEmail: z.string().trim().email("Enter a valid email address.").max(180).toLowerCase(),
  customerPhone: z.string().trim().min(7, "Enter a valid phone number.").max(40),
  companyName: z.string().trim().max(150).optional().nullable(),
  tenantDomain: z
    .string()
    .trim()
    .max(150)
    .optional()
    .nullable(),
  billingAddress: z.string().trim().max(250).optional().nullable(),
  billingCity: z.string().trim().max(100).optional().nullable(),
  billingState: z.string().trim().max(100).optional().nullable(),
  billingCountry: z.string().trim().max(80).default("United States"),
  customerNotes: z.string().trim().max(1500).optional().nullable(),
  paymentProvider: z.enum(["PAYSTACK", "FLUTTERWAVE", "MANUAL_INVOICE"]),
  mode: z.enum(["pay", "invoice_request"]).default("pay"),
  acceptedTerms: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the Terms of Service and independent reseller terms.",
    }),
  }),
});

export const paymentVerifySchema = z.object({
  provider: z.enum(["PAYSTACK", "FLUTTERWAVE"]),
  reference: z.string().trim().min(4).max(120),
  transactionId: z.string().trim().max(80).optional(),
});

export const orderTrackSchema = z.object({
  orderNumber: z.string().trim().min(6, "Enter your order number.").max(50).toUpperCase(),
  email: z.string().trim().email("Enter the email address used for the order.").toLowerCase(),
});

export const enquiryCreateSchema = z.object({
  type: z.enum(["CONTACT", "SUPPORT"]).default("CONTACT"),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  name: z.string().trim().min(2, "Name is required.").max(120),
  email: z.string().trim().email("Valid email is required.").max(180).toLowerCase(),
  phone: z.string().trim().max(40).optional().nullable(),
  companyName: z.string().trim().max(140).optional().nullable(),
  orderNumber: z.string().trim().max(50).optional().nullable(),
  subject: z.string().trim().min(3, "Subject is required.").max(180),
  message: z.string().trim().min(10, "Please provide more detail (at least 10 characters).").max(4000),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
});

export const enquiryReplySchema = z.object({
  message: z.string().trim().min(2, "Reply message cannot be empty.").max(4000),
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  authorName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80)
    .optional(),
  sendEmail: z.boolean().default(true),
});

export const enquiryResponseRenameSchema = z.object({
  responseId: z.string().trim().min(1),
  authorName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80),
});

export const customerEnquiryReplySchema = z.object({
  message: z.string().trim().min(2, "Reply message cannot be empty.").max(4000),
});

export const quoteCreateSchema = z.object({
  companyName: z.string().trim().min(2, "Company or organization name is required.").max(160),
  contactName: z.string().trim().min(2, "Contact name is required.").max(120),
  email: z.string().trim().email("Valid work email is required.").max(180).toLowerCase(),
  phone: z.string().trim().min(7, "Phone or WhatsApp number is required.").max(40),
  organizationSize: z.string().trim().min(1, "Select organization size.").max(60),
  services: z.array(z.string().trim().max(100)).min(1, "Select at least one required service.").max(15),
  interestedPlans: z.array(z.string().trim().max(120)).max(15).default([]),
  estimatedSeats: z.number().int().min(1).max(100000).optional().nullable(),
  billingPreference: z.string().trim().max(40).optional().nullable(),
  currentDomain: z.string().trim().max(150).optional().nullable(),
  timeline: z.string().trim().max(80).optional().nullable(),
  requirements: z.string().trim().max(4000).optional().nullable(),
});

export const quoteUpdateSchema = z.object({
  status: z.enum(["NEW", "REVIEWING", "QUOTED", "WON", "ARCHIVED"]).optional(),
  quotedAmountNgn: z.union([z.string(), z.number()]).optional().nullable(),
  adminNotes: z.string().trim().max(4000).optional().nullable(),
});

export const safeOptionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .refine((val) => !val || isSafeUrl(val, true), {
    message: "URL must start with https:// or be a safe relative path.",
  });

export const includedAppSchema = z.object({
  key: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  tier: z.enum(["desktop_web", "web_mobile", "cloud_service"]),
});

export const productFaqSchema = z.object({
  question: z.string().trim().min(3).max(300),
  answer: z.string().trim().min(3).max(2000),
});

const moneyInputSchema = z
  .union([z.string(), z.number()])
  .optional()
  .nullable()
  .refine(
    (val) => {
      if (val === null || val === undefined || String(val).trim() === "") return true;
      return /^\d+(\.\d{1,2})?$/.test(String(val).trim().replace(/,/g, ""));
    },
    { message: "Enter a valid non-negative price (up to 2 decimal places)." }
  );

export const productUpsertSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  sku: z.string().trim().min(2).max(60).toUpperCase(),
  categoryId: z.string().trim().min(1, "Category is required."),
  badgeText: z.string().trim().max(50).optional().nullable(),
  shortDescription: z.string().trim().min(10).max(400),
  fullDescription: z.string().trim().min(20).max(6000),
  targetAudience: z.string().trim().min(5).max(1000),
  monthlyPriceNgn: moneyInputSchema,
  annualPriceNgn: moneyInputSchema,
  currency: z.enum(["USD", "NGN"]).default("USD"),
  subscriptionTerms: z.string().trim().max(3000).optional().nullable(),
  seatMinimum: z.number().int().min(1).max(10000).default(1),
  seatMaximum: z.number().int().min(1).max(100000).optional().nullable(),
  userLimitLabel: z.string().trim().min(1).max(80),
  mailboxSummary: z.string().trim().min(1).max(200),
  storageSummary: z.string().trim().min(1).max(200),
  securitySummary: z.string().trim().min(1).max(250),
  deviceCompatibility: z.string().trim().min(1).max(300),
  includedApps: z.array(includedAppSchema).max(30).default([]),
  keyFeatures: z.array(z.string().trim().min(1).max(300)).max(25).default([]),
  securityFeatures: z.array(z.string().trim().min(1).max(300)).max(25).default([]),
  comparisonSpecs: z.record(z.string().max(250)).default({}),
  productFaqs: z.array(productFaqSchema).max(20).default([]),
  imageUrl: safeOptionalUrlSchema,
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const productPatchSchema = productUpsertSchema.partial();

export const categoryUpsertSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens."),
  description: z.string().trim().max(400).optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const adminOrderUpdateSchema = z.object({
  status: z
    .enum([
      "PENDING_PAYMENT",
      "PAID_AWAITING_FULFILMENT",
      "IN_PROVISIONING",
      "COMPLETED",
      "CANCELLED",
      "REFUNDED",
      "QUOTE_REQUESTED",
    ])
    .optional(),
  activationInstructions: z.string().trim().max(6000).optional().nullable(),
  adminNotes: z.string().trim().max(4000).optional().nullable(),
  confirmManualPayment: z.boolean().optional(),
  manualPaymentReference: z.string().trim().max(120).optional().nullable(),
  notifyCustomer: z.boolean().default(false),
});

export const subscriptionUpsertSchema = z.object({
  id: z.string().trim().optional(),
  productId: z.string().trim().optional().nullable(),
  planName: z.string().trim().min(2).max(160),
  seatCount: z.number().int().min(1).max(100000),
  billingCycle: z.enum(["MONTHLY", "ANNUAL"]),
  tenantDomain: z.string().trim().max(150).optional().nullable(),
  status: z.enum([
    "PENDING_ACTIVATION",
    "ACTIVE",
    "RENEWAL_DUE",
    "SUSPENDED",
    "CANCELLED",
  ]),
  startsAt: z.string().datetime().optional().nullable(),
  renewsAt: z.string().datetime().optional().nullable(),
  activationNotes: z.string().trim().max(2000).optional().nullable(),
});

export const promotionUpsertSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .toUpperCase()
    .regex(/^[A-Z0-9_-]+$/, "Promo code may only include letters, numbers, _ and -."),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).optional().nullable(),
  discountType: z.enum(["PERCENTAGE", "FIXED_KOBO"]),
  discountValueInput: z.union([z.string(), z.number()]),
  minOrderNgn: moneyInputSchema,
  maxDiscountNgn: moneyInputSchema,
  maxRedemptions: z.number().int().min(1).max(1000000).optional().nullable(),
  showInBanner: z.boolean().default(false),
  bannerText: z.string().trim().max(220).optional().nullable(),
  bannerLink: safeOptionalUrlSchema,
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const faqUpsertSchema = z.object({
  category: z.enum(["GENERAL", "LICENSING", "BILLING", "DEPLOYMENT", "SUPPORT"]),
  question: z.string().trim().min(5).max(350),
  answer: z.string().trim().min(10).max(4000),
  showOnHomepage: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const customerAdminPatchSchema = z.object({
  role: z.enum(["CUSTOMER", "SUPPORT_AGENT", "ADMIN", "SUPER_ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

export const siteContentPatchSchema = z.object({
  key: z.enum([
    "brand",
    "credentials",
    "homepage_hero",
    "homepage_trust",
    "homepage_why_us",
    "homepage_cta",
  ]),
  value: z.unknown(),
});
