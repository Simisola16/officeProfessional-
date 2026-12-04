"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SERVICE_OPTIONS = [
  "Microsoft 365 Licensing",
  "Microsoft 365 Deployment",
  "Business Email Configuration",
  "Domain Integration & DNS",
  "Email & Data Migration",
  "Microsoft Teams Implementation",
  "SharePoint & OneDrive Setup",
  "License Renewal & Management",
  "Ongoing Technical Support",
];

const ORG_SIZES = [
  "1–10 users",
  "11–50 users",
  "51–150 users",
  "151–300 users",
  "300+ users (Enterprise)",
];

export function QuoteRequestForm({
  availablePlans,
  defaultUser,
}: {
  availablePlans: { slug: string; name: string }[];
  defaultUser?: {
    fullName: string;
    email: string;
    phone: string | null;
    companyName: string | null;
  } | null;
}) {
  const searchParams = useSearchParams();
  const preselectedSlug = searchParams.get("plan") || "";

  const matchedPlan = availablePlans.find((p) => p.slug === preselectedSlug);

  const [companyName, setCompanyName] = React.useState(
    defaultUser?.companyName || ""
  );
  const [contactName, setContactName] = React.useState(
    defaultUser?.fullName || ""
  );
  const [email, setEmail] = React.useState(defaultUser?.email || "");
  const [phone, setPhone] = React.useState(defaultUser?.phone || "");
  const [organizationSize, setOrganizationSize] = React.useState("11–50 users");
  const [services, setServices] = React.useState<string[]>([
    "Microsoft 365 Licensing",
  ]);
  const [interestedPlans, setInterestedPlans] = React.useState<string[]>(
    matchedPlan ? [matchedPlan.name] : []
  );
  const [estimatedSeats, setEstimatedSeats] = React.useState("");
  const [billingPreference, setBillingPreference] = React.useState("Annual");
  const [currentDomain, setCurrentDomain] = React.useState("");
  const [timeline, setTimeline] = React.useState("Within 2 weeks");
  const [requirements, setRequirements] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = React.useState<string | null>(null);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(
      list.includes(value) ? list.filter((i) => i !== value) : [...list, value]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (services.length === 0) {
      setError("Please select at least one service you require.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          email,
          phone,
          organizationSize,
          services,
          interestedPlans,
          estimatedSeats: estimatedSeats.trim()
            ? parseInt(estimatedSeats, 10)
            : null,
          billingPreference,
          currentDomain: currentDomain.trim() || null,
          timeline,
          requirements: requirements.trim() || null,
        }),
      });
      const data = (await res.json()) as {
        quote?: { reference: string };
        error?: string;
      };
      if (!res.ok || !data.quote) {
        setError(data.error || "Unable to submit quote request. Please check your details.");
        return;
      }
      setSubmittedRef(data.quote.reference);
    } catch {
      setError("Network error while submitting your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0F766E] text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-display text-xl font-bold text-[#0B1F3A]">
          Quote request received
        </h3>
        <p className="mt-2 text-sm text-[#263445]">
          Reference:{" "}
          <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-[#0F766E] border border-[#99F6E4]">
            {submittedRef}
          </span>
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#435568]">
          Thank you, <strong>{contactName}</strong>. Our licensing team will
          review the requirements for <strong>{companyName}</strong> and send a
          detailed written quotation to <strong>{email}</strong>.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSubmittedRef(null);
            setRequirements("");
          }}
        >
          Submit another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="qt-company">Company / Organization Name *</Label>
          <Input
            id="qt-company"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. Acme Holdings Ltd"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qt-contact">Contact Full Name *</Label>
          <Input
            id="qt-contact"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Full name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qt-email">Work Email Address *</Label>
          <Input
            id="qt-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qt-phone">Phone Number *</Label>
          <Input
            id="qt-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Organization Size *</Label>
          <Select value={organizationSize} onValueChange={setOrganizationSize}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ORG_SIZES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qt-seats">Estimated Licenses / Seats</Label>
          <Input
            id="qt-seats"
            type="number"
            min={1}
            max={100000}
            value={estimatedSeats}
            onChange={(e) => setEstimatedSeats(e.target.value)}
            placeholder="e.g. 25"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Preferred Billing Cycle</Label>
          <Select
            value={billingPreference}
            onValueChange={setBillingPreference}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Monthly">Monthly</SelectItem>
              <SelectItem value="Annual">Annual</SelectItem>
              <SelectItem value="Both / Undecided">
                Quote both options
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Required services */}
      <div className="space-y-2.5">
        <Label>Services Required *</Label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_OPTIONS.map((svc) => (
            <label
              key={svc}
              className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#DCE4EE] bg-[#F7F9FC] px-3 py-2 text-xs font-medium text-[#263445] hover:border-[#0078D4]"
            >
              <Checkbox
                checked={services.includes(svc)}
                onCheckedChange={() => toggleItem(services, setServices, svc)}
              />
              <span>{svc}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Interested plans */}
      {availablePlans.length > 0 ? (
        <div className="space-y-2.5">
          <Label>Microsoft 365 Plans of Interest (Optional)</Label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {availablePlans.map((plan) => (
              <label
                key={plan.slug}
                className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#DCE4EE] bg-white px-3 py-2 text-xs font-medium text-[#263445] hover:border-[#0078D4]"
              >
                <Checkbox
                  checked={interestedPlans.includes(plan.name)}
                  onCheckedChange={() =>
                    toggleItem(interestedPlans, setInterestedPlans, plan.name)
                  }
                />
                <span>{plan.name.replace("Microsoft 365 ", "M365 ")}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="qt-domain">Existing Domain Name (Optional)</Label>
          <Input
            id="qt-domain"
            value={currentDomain}
            onChange={(e) => setCurrentDomain(e.target.value)}
            placeholder="e.g. yourcompany.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Target Timeline</Label>
          <Select value={timeline} onValueChange={setTimeline}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Immediately">Immediately</SelectItem>
              <SelectItem value="Within 2 weeks">Within 2 weeks</SelectItem>
              <SelectItem value="Within 1 month">Within 1 month</SelectItem>
              <SelectItem value="Planning / 1–3 months">
                Planning / 1–3 months
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="qt-notes">Project Details &amp; Migration Notes</Label>
        <Textarea
          id="qt-notes"
          rows={4}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Tell us about your current email provider (e.g. cPanel webmail, Google Workspace, existing tenant), mix of user roles, or security priorities..."
        />
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {submitting ? "Submitting Quote Request..." : "Submit Quote Request"}
      </Button>
    </form>
  );
}
