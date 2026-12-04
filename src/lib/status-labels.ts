export const ORDER_STATUS_META: Record<
  string,
  { label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  QUOTE_REQUESTED: { label: "Invoice / Quote Requested", tone: "info" },
  PENDING_PAYMENT: { label: "Pending Payment", tone: "warning" },
  PAID_AWAITING_FULFILMENT: { label: "Paid — Awaiting Fulfilment", tone: "info" },
  IN_PROVISIONING: { label: "In Provisioning", tone: "info" },
  COMPLETED: { label: "Completed", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
  REFUNDED: { label: "Refunded", tone: "danger" },
};

export const PAYMENT_STATUS_META: Record<
  string,
  { label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  UNPAID: { label: "Unpaid", tone: "neutral" },
  INITIATED: { label: "Payment Pending", tone: "warning" },
  PAID: { label: "Verified Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "danger" },
};

export const SUBSCRIPTION_STATUS_META: Record<
  string,
  { label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  PENDING_ACTIVATION: { label: "Pending Activation", tone: "warning" },
  ACTIVE: { label: "Active", tone: "success" },
  RENEWAL_DUE: { label: "Renewal Due", tone: "warning" },
  SUSPENDED: { label: "Suspended", tone: "danger" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
};

export const ENQUIRY_STATUS_META: Record<
  string,
  { label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  NEW: { label: "New", tone: "info" },
  IN_PROGRESS: { label: "In Progress", tone: "warning" },
  RESOLVED: { label: "Resolved", tone: "success" },
  CLOSED: { label: "Closed", tone: "neutral" },
};

export const QUOTE_STATUS_META: Record<
  string,
  { label: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  NEW: { label: "New", tone: "info" },
  REVIEWING: { label: "Reviewing", tone: "warning" },
  QUOTED: { label: "Quoted", tone: "info" },
  WON: { label: "Approved / Won", tone: "success" },
  ARCHIVED: { label: "Archived", tone: "neutral" },
};

export const FAQ_CATEGORY_LABELS: Record<string, string> = {
  GENERAL: "General",
  LICENSING: "Licensing & Plans",
  BILLING: "Billing & Payments",
  DEPLOYMENT: "Deployment & Migration",
  SUPPORT: "Support & Renewals",
};

export const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: "Customer",
  SUPPORT_AGENT: "Support Agent",
  ADMIN: "Administrator",
  SUPER_ADMIN: "Super Admin",
};

export const PRIORITY_META: Record<
  string,
  { label: string; tone: "neutral" | "info" | "warning" | "danger" }
> = {
  LOW: { label: "Low", tone: "neutral" },
  NORMAL: { label: "Normal", tone: "info" },
  HIGH: { label: "High", tone: "warning" },
  URGENT: { label: "Urgent", tone: "danger" },
};
