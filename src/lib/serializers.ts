import type {
  BillingCycle,
  Category,
  CustomerSubscription,
  DiscountType,
  Enquiry,
  EnquiryResponse,
  Faq,
  Order,
  OrderEvent,
  OrderItem,
  PaymentTransaction,
  PricingStatus,
  Product,
  Promotion,
  QuoteRequest,
} from "@prisma/client";
import { koboToNumber } from "@/lib/money";

export interface IncludedAppItem {
  key: string;
  name: string;
  tier: "desktop_web" | "web_mobile" | "cloud_service";
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductDTO {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  targetAudience: string;
  badgeText: string | null;
  categoryId: string;
  category?: CategoryDTO;
  pricingStatus: PricingStatus;
  monthlyPriceKobo: number | null;
  annualPriceKobo: number | null;
  currency: string;
  subscriptionTerms: string | null;
  seatMinimum: number;
  seatMaximum: number | null;
  userLimitLabel: string;
  mailboxSummary: string;
  storageSummary: string;
  securitySummary: string;
  deviceCompatibility: string;
  includedApps: IncludedAppItem[];
  keyFeatures: string[];
  securityFeatures: string[];
  comparisonSpecs: Record<string, string>;
  productFaqs: ProductFaqItem[];
  imageUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PromotionDTO {
  id: string;
  code: string;
  name: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: number;
  minOrderKobo: number | null;
  maxDiscountKobo: number | null;
  maxRedemptions: number | null;
  redemptionCount: number;
  showInBanner: boolean;
  bannerText: string | null;
  bannerLink: string | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface OrderItemDTO {
  id: string;
  productId: string | null;
  productNameSnapshot: string;
  productSlugSnapshot: string;
  billingCycle: BillingCycle;
  unitPriceKobo: number;
  quantity: number;
  lineTotalKobo: number;
  subscriptionTermsSnapshot: string | null;
}

export interface PaymentTransactionDTO {
  id: string;
  provider: string;
  reference: string;
  providerTransactionId: string | null;
  amountKobo: number;
  currency: string;
  status: string;
  verifiedAt: string | null;
  webhookReceivedAt: string | null;
  createdAt: string;
}

export interface OrderEventDTO {
  id: string;
  eventType: string;
  message: string;
  actorName?: string | null;
  createdAt: string;
}

export interface SubscriptionDTO {
  id: string;
  userId: string | null;
  orderId: string | null;
  customerEmail: string;
  productId: string | null;
  planName: string;
  seatCount: number;
  billingCycle: BillingCycle;
  tenantDomain: string | null;
  status: string;
  startsAt: string | null;
  renewsAt: string | null;
  activationNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string | null;
  tenantDomain: string | null;
  billingAddress: string | null;
  billingCity: string | null;
  billingState: string | null;
  billingCountry: string;
  customerNotes: string | null;
  currency: string;
  subtotalKobo: number;
  discountKobo: number;
  totalKobo: number;
  promoCode: string | null;
  paymentProvider: string;
  paymentStatus: string;
  status: string;
  activationInstructions: string | null;
  adminNotes?: string | null;
  paidAt: string | null;
  fulfilledAt: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItemDTO[];
  transactions?: PaymentTransactionDTO[];
  events?: OrderEventDTO[];
  subscriptions?: SubscriptionDTO[];
}

export interface QuoteRequestDTO {
  id: string;
  reference: string;
  status: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  organizationSize: string;
  services: string[];
  interestedPlans: string[];
  estimatedSeats: number | null;
  billingPreference: string | null;
  currentDomain: string | null;
  timeline: string | null;
  requirements: string | null;
  quotedAmountKobo: number | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryDTO {
  id: string;
  reference: string;
  type: string;
  status: string;
  priority: string;
  name: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  orderNumber: string | null;
  subject: string;
  message: string;
  createdAt: string;
  updatedAt: string;
  responses?: {
    id: string;
    authorName: string;
    isStaff: boolean;
    message: string;
    createdAt: string;
  }[];
}

export interface FaqDTO {
  id: string;
  category: string;
  question: string;
  answer: string;
  showOnHomepage: boolean;
  sortOrder: number;
  isActive: boolean;
}

export function serializeCategory(
  c: Category & { _count?: { products: number } }
): CategoryDTO {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    ...(c._count ? { productCount: c._count.products } : {}),
  };
}

export function serializeProduct(
  p: Product & { category?: Category }
): ProductDTO {
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    shortDescription: p.shortDescription,
    fullDescription: p.fullDescription,
    targetAudience: p.targetAudience,
    badgeText: p.badgeText,
    categoryId: p.categoryId,
    ...(p.category ? { category: serializeCategory(p.category) } : {}),
    pricingStatus: p.pricingStatus,
    monthlyPriceKobo: koboToNumber(p.monthlyPriceKobo),
    annualPriceKobo: koboToNumber(p.annualPriceKobo),
    currency: p.currency,
    subscriptionTerms: p.subscriptionTerms,
    seatMinimum: p.seatMinimum,
    seatMaximum: p.seatMaximum,
    userLimitLabel: p.userLimitLabel,
    mailboxSummary: p.mailboxSummary,
    storageSummary: p.storageSummary,
    securitySummary: p.securitySummary,
    deviceCompatibility: p.deviceCompatibility,
    includedApps: Array.isArray(p.includedApps)
      ? (p.includedApps as unknown as IncludedAppItem[])
      : [],
    keyFeatures: Array.isArray(p.keyFeatures)
      ? (p.keyFeatures as unknown as string[])
      : [],
    securityFeatures: Array.isArray(p.securityFeatures)
      ? (p.securityFeatures as unknown as string[])
      : [],
    comparisonSpecs:
      p.comparisonSpecs && typeof p.comparisonSpecs === "object" && !Array.isArray(p.comparisonSpecs)
        ? (p.comparisonSpecs as Record<string, string>)
        : {},
    productFaqs: Array.isArray(p.productFaqs)
      ? (p.productFaqs as unknown as ProductFaqItem[])
      : [],
    imageUrl: p.imageUrl,
    isFeatured: p.isFeatured,
    isActive: p.isActive,
    sortOrder: p.sortOrder,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function serializePromotion(p: Promotion): PromotionDTO {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    description: p.description,
    discountType: p.discountType,
    discountValue: koboToNumber(p.discountValue) ?? 0,
    minOrderKobo: koboToNumber(p.minOrderKobo),
    maxDiscountKobo: koboToNumber(p.maxDiscountKobo),
    maxRedemptions: p.maxRedemptions,
    redemptionCount: p.redemptionCount,
    showInBanner: p.showInBanner,
    bannerText: p.bannerText,
    bannerLink: p.bannerLink,
    startsAt: p.startsAt ? p.startsAt.toISOString() : null,
    endsAt: p.endsAt ? p.endsAt.toISOString() : null,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
  };
}

export function serializeSubscription(s: CustomerSubscription): SubscriptionDTO {
  return {
    id: s.id,
    userId: s.userId,
    orderId: s.orderId,
    customerEmail: s.customerEmail,
    productId: s.productId,
    planName: s.planName,
    seatCount: s.seatCount,
    billingCycle: s.billingCycle,
    tenantDomain: s.tenantDomain,
    status: s.status,
    startsAt: s.startsAt ? s.startsAt.toISOString() : null,
    renewsAt: s.renewsAt ? s.renewsAt.toISOString() : null,
    activationNotes: s.activationNotes,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

export function serializeOrder(
  o: Order & {
    items?: OrderItem[];
    transactions?: PaymentTransaction[];
    events?: (OrderEvent & { actor?: { fullName: string } | null })[];
    subscriptions?: CustomerSubscription[];
  },
  includeAdminFields = false
): OrderDTO {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    userId: o.userId,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    companyName: o.companyName,
    tenantDomain: o.tenantDomain,
    billingAddress: o.billingAddress,
    billingCity: o.billingCity,
    billingState: o.billingState,
    billingCountry: o.billingCountry,
    customerNotes: o.customerNotes,
    currency: o.currency,
    subtotalKobo: koboToNumber(o.subtotalKobo) ?? 0,
    discountKobo: koboToNumber(o.discountKobo) ?? 0,
    totalKobo: koboToNumber(o.totalKobo) ?? 0,
    promoCode: o.promoCode,
    paymentProvider: o.paymentProvider,
    paymentStatus: o.paymentStatus,
    status: o.status,
    activationInstructions: o.activationInstructions,
    ...(includeAdminFields ? { adminNotes: o.adminNotes } : {}),
    paidAt: o.paidAt ? o.paidAt.toISOString() : null,
    fulfilledAt: o.fulfilledAt ? o.fulfilledAt.toISOString() : null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    ...(o.items
      ? {
          items: o.items.map((item) => ({
            id: item.id,
            productId: item.productId,
            productNameSnapshot: item.productNameSnapshot,
            productSlugSnapshot: item.productSlugSnapshot,
            billingCycle: item.billingCycle,
            unitPriceKobo: koboToNumber(item.unitPriceKobo) ?? 0,
            quantity: item.quantity,
            lineTotalKobo: koboToNumber(item.lineTotalKobo) ?? 0,
            subscriptionTermsSnapshot: item.subscriptionTermsSnapshot,
          })),
        }
      : {}),
    ...(o.transactions
      ? {
          transactions: o.transactions.map((t) => ({
            id: t.id,
            provider: t.provider,
            reference: t.reference,
            providerTransactionId: t.providerTransactionId,
            amountKobo: koboToNumber(t.amountKobo) ?? 0,
            currency: t.currency,
            status: t.status,
            verifiedAt: t.verifiedAt ? t.verifiedAt.toISOString() : null,
            webhookReceivedAt: t.webhookReceivedAt
              ? t.webhookReceivedAt.toISOString()
              : null,
            createdAt: t.createdAt.toISOString(),
          })),
        }
      : {}),
    ...(o.events
      ? {
          events: o.events.map((ev) => ({
            id: ev.id,
            eventType: ev.eventType,
            message: ev.message,
            actorName: ev.actor?.fullName ?? null,
            createdAt: ev.createdAt.toISOString(),
          })),
        }
      : {}),
    ...(o.subscriptions
      ? { subscriptions: o.subscriptions.map(serializeSubscription) }
      : {}),
  };
}

export function serializeQuote(q: QuoteRequest): QuoteRequestDTO {
  return {
    id: q.id,
    reference: q.reference,
    status: q.status,
    companyName: q.companyName,
    contactName: q.contactName,
    email: q.email,
    phone: q.phone,
    organizationSize: q.organizationSize,
    services: Array.isArray(q.services) ? (q.services as string[]) : [],
    interestedPlans: Array.isArray(q.interestedPlans)
      ? (q.interestedPlans as string[])
      : [],
    estimatedSeats: q.estimatedSeats,
    billingPreference: q.billingPreference,
    currentDomain: q.currentDomain,
    timeline: q.timeline,
    requirements: q.requirements,
    quotedAmountKobo: koboToNumber(q.quotedAmountKobo),
    adminNotes: q.adminNotes,
    createdAt: q.createdAt.toISOString(),
    updatedAt: q.updatedAt.toISOString(),
  };
}

export function serializeEnquiry(
  e: Enquiry & { responses?: EnquiryResponse[] }
): EnquiryDTO {
  return {
    id: e.id,
    reference: e.reference,
    type: e.type,
    status: e.status,
    priority: e.priority,
    name: e.name,
    email: e.email,
    phone: e.phone,
    companyName: e.companyName,
    orderNumber: e.orderNumber,
    subject: e.subject,
    message: e.message,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
    ...(e.responses
      ? {
          responses: e.responses.map((r) => ({
            id: r.id,
            authorName: r.authorName,
            isStaff: r.isStaff,
            message: r.message,
            createdAt: r.createdAt.toISOString(),
          })),
        }
      : {}),
  };
}

export function serializeFaq(f: Faq): FaqDTO {
  return {
    id: f.id,
    category: f.category,
    question: f.question,
    answer: f.answer,
    showOnHomepage: f.showOnHomepage,
    sortOrder: f.sortOrder,
    isActive: f.isActive,
  };
}
