"use client";

import * as React from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { EnquiryDTO } from "@/lib/serializers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function EnquiryForm({
  type,
  initialOrderNumber = "",
  defaultUser,
  onSubmitted,
}: {
  type: "CONTACT" | "SUPPORT";
  initialOrderNumber?: string;
  defaultUser?: {
    fullName: string;
    email: string;
    phone: string | null;
    companyName: string | null;
  } | null;
  onSubmitted?: (reference: string, enquiry?: EnquiryDTO) => void;
}) {
  const [name, setName] = React.useState(defaultUser?.fullName || "");
  const [email, setEmail] = React.useState(defaultUser?.email || "");
  const [phone, setPhone] = React.useState(defaultUser?.phone || "");
  const [companyName, setCompanyName] = React.useState(
    defaultUser?.companyName || ""
  );
  const [orderNumber, setOrderNumber] = React.useState(initialOrderNumber);
  const [priority, setPriority] = React.useState<"LOW" | "NORMAL" | "HIGH" | "URGENT">(
    "NORMAL"
  );
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [reference, setReference] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          priority: type === "SUPPORT" ? priority : "NORMAL",
          name,
          email,
          phone: phone.trim() || null,
          companyName: companyName.trim() || null,
          orderNumber: type === "SUPPORT" && orderNumber.trim() ? orderNumber.trim() : null,
          subject,
          message,
        }),
      });
      const data = (await res.json()) as {
        enquiry?: EnquiryDTO;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        setError(data.error || "Please verify all required fields and try again.");
        return;
      }
      setReference(data.enquiry.reference);
      onSubmitted?.(data.enquiry.reference, data.enquiry);
    } catch {
      setError("Network error while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (reference) {
    return (
      <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] p-7 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#0F766E] text-white">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h3 className="mt-3.5 font-display text-lg font-bold text-[#0B1F3A]">
          {type === "SUPPORT" ? "Support ticket opened" : "Message received"}
        </h3>
        <p className="mt-1.5 text-sm text-[#263445]">
          Reference:{" "}
          <span className="rounded border border-[#99F6E4] bg-white px-2 py-0.5 font-mono text-xs font-semibold text-[#0F766E]">
            {reference}
          </span>
        </p>
        <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-[#435568]">
          Our team has logged your request and will reply to{" "}
          <strong>{email}</strong>.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => {
            setReference(null);
            setSubject("");
            setMessage("");
          }}
        >
          Send another {type === "SUPPORT" ? "ticket" : "message"}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
          <Label htmlFor={`${type}-name`}>Full Name *</Label>
          <Input
            id={`${type}-name`}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${type}-email`}>Email Address *</Label>
          <Input
            id={`${type}-email`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${type}-phone`}>Phone (Optional)</Label>
          <Input
            id={`${type}-phone`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${type}-company`}>Company (Optional)</Label>
          <Input
            id={`${type}-company`}
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Organization name"
          />
        </div>
      </div>

      {type === "SUPPORT" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sup-order">Order Number (Optional)</Label>
            <Input
              id="sup-order"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="e.g. ORD-20261204-AB12"
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Priority Level</Label>
            <Select
              value={priority}
              onValueChange={(v) =>
                setPriority(v as "LOW" | "NORMAL" | "HIGH" | "URGENT")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">Low — General question</SelectItem>
                <SelectItem value="NORMAL">Normal — Standard support</SelectItem>
                <SelectItem value="HIGH">High — Setup / access issue</SelectItem>
                <SelectItem value="URGENT">Urgent — Active mail outage</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor={`${type}-subject`}>Subject *</Label>
        <Input
          id={`${type}-subject`}
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={
            type === "SUPPORT"
              ? "e.g. Need help verifying domain DNS records"
              : "e.g. Question about Microsoft 365 Business Standard"
          }
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${type}-message`}>Message *</Label>
        <Textarea
          id={`${type}-message`}
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            type === "SUPPORT"
              ? "Describe the issue, affected Microsoft 365 service, domain name, or error message..."
              : "How can our team help you?"
          }
        />
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {submitting
          ? "Sending..."
          : type === "SUPPORT"
          ? "Submit Support Request"
          : "Send Message"}
      </Button>
    </form>
  );
}
