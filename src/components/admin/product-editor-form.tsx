"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2, Upload } from "lucide-react";
import type {
  CategoryDTO,
  IncludedAppItem,
  ProductDTO,
  ProductFaqItem,
} from "@/lib/serializers";
import { koboToMajorString } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/providers/toast-provider";

const COMPARISON_KEYS = [
  { key: "desktopApps", label: "Desktop Office apps" },
  { key: "webMobileApps", label: "Web & mobile Office apps" },
  { key: "emailHosting", label: "Email hosting" },
  { key: "customDomain", label: "Custom business domain" },
  { key: "oneDriveStorage", label: "OneDrive storage" },
  { key: "sharePoint", label: "SharePoint" },
  { key: "teamsMeetings", label: "Microsoft Teams meetings" },
  { key: "teamsWebinars", label: "Teams webinars" },
  { key: "defenderSecurity", label: "Threat protection" },
  { key: "deviceManagement", label: "Device management" },
  { key: "entraId", label: "Identity (Entra ID)" },
  { key: "infoProtection", label: "Information protection" },
  { key: "deviceInstalls", label: "Device installs / user" },
  { key: "userLimit", label: "User limit" },
  { key: "extraTools", label: "Additional tools" },
];

function localSlugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductEditorForm({
  product,
  categories,
  cloudinaryEnabled,
}: {
  product?: ProductDTO;
  categories: CategoryDTO[];
  cloudinaryEnabled: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(product);

  const [name, setName] = React.useState(product?.name || "");
  const [slug, setSlug] = React.useState(product?.slug || "");
  const [sku, setSku] = React.useState(product?.sku || "");
  const [categoryId, setCategoryId] = React.useState(
    product?.categoryId || categories[0]?.id || ""
  );
  const [badgeText, setBadgeText] = React.useState(product?.badgeText || "");
  const [shortDescription, setShortDescription] = React.useState(
    product?.shortDescription || ""
  );
  const [fullDescription, setFullDescription] = React.useState(
    product?.fullDescription || ""
  );
  const [targetAudience, setTargetAudience] = React.useState(
    product?.targetAudience || ""
  );

  // Pricing — leave blank to keep UNCONFIGURED (quote-only)
  const [monthlyPriceNgn, setMonthlyPriceNgn] = React.useState(
    koboToMajorString(product?.monthlyPriceKobo)
  );
  const [annualPriceNgn, setAnnualPriceNgn] = React.useState(
    koboToMajorString(product?.annualPriceKobo)
  );
  const [currency, setCurrency] = React.useState<"USD" | "NGN">(
    (product?.currency as "USD" | "NGN") || "USD"
  );
  const [subscriptionTerms, setSubscriptionTerms] = React.useState(
    product?.subscriptionTerms || ""
  );
  const [seatMinimum, setSeatMinimum] = React.useState(
    String(product?.seatMinimum ?? 1)
  );
  const [seatMaximum, setSeatMaximum] = React.useState(
    product?.seatMaximum !== null && product?.seatMaximum !== undefined
      ? String(product.seatMaximum)
      : ""
  );

  // Spec summaries
  const [userLimitLabel, setUserLimitLabel] = React.useState(
    product?.userLimitLabel || "Up to 300 users"
  );
  const [mailboxSummary, setMailboxSummary] = React.useState(
    product?.mailboxSummary || ""
  );
  const [storageSummary, setStorageSummary] = React.useState(
    product?.storageSummary || ""
  );
  const [securitySummary, setSecuritySummary] = React.useState(
    product?.securitySummary || ""
  );
  const [deviceCompatibility, setDeviceCompatibility] = React.useState(
    product?.deviceCompatibility || ""
  );

  // Arrays & JSON
  const [keyFeaturesText, setKeyFeaturesText] = React.useState(
    (product?.keyFeatures ?? []).join("\n")
  );
  const [securityFeaturesText, setSecurityFeaturesText] = React.useState(
    (product?.securityFeatures ?? []).join("\n")
  );
  const [includedApps, setIncludedApps] = React.useState<IncludedAppItem[]>(
    product?.includedApps ?? []
  );
  const [comparisonSpecs, setComparisonSpecs] = React.useState<
    Record<string, string>
  >(product?.comparisonSpecs ?? {});
  const [productFaqs, setProductFaqs] = React.useState<ProductFaqItem[]>(
    product?.productFaqs ?? []
  );

  const [imageUrl, setImageUrl] = React.useState(product?.imageUrl || "");
  const [isFeatured, setIsFeatured] = React.useState(
    product?.isFeatured ?? true
  );
  const [isActive, setIsActive] = React.useState(product?.isActive ?? true);
  const [sortOrder, setSortOrder] = React.useState(
    String(product?.sortOrder ?? 10)
  );

  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        toast({ title: "Upload failed", description: data.error, tone: "error" });
        return;
      }
      setImageUrl(data.url);
      toast({ title: "Image uploaded", tone: "success" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      name,
      slug,
      sku: sku.toUpperCase(),
      categoryId,
      badgeText: badgeText.trim() || null,
      shortDescription,
      fullDescription,
      targetAudience,
      monthlyPriceNgn: monthlyPriceNgn.trim() || null,
      annualPriceNgn: annualPriceNgn.trim() || null,
      currency,
      subscriptionTerms: subscriptionTerms.trim() || null,
      seatMinimum: Math.max(1, parseInt(seatMinimum, 10) || 1),
      seatMaximum: seatMaximum.trim() ? parseInt(seatMaximum, 10) : null,
      userLimitLabel,
      mailboxSummary,
      storageSummary,
      securitySummary,
      deviceCompatibility,
      includedApps: includedApps.filter((a) => a.name.trim() && a.key.trim()),
      keyFeatures: keyFeaturesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      securityFeatures: securityFeaturesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      comparisonSpecs,
      productFaqs: productFaqs.filter(
        (f) => f.question.trim() && f.answer.trim()
      ),
      imageUrl: imageUrl.trim() || null,
      isFeatured,
      isActive,
      sortOrder: Math.max(0, parseInt(sortOrder, 10) || 0),
    };

    try {
      const url = isEdit
        ? `/api/admin/products/${product!.id}`
        : "/api/admin/products";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { product?: ProductDTO; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error || "Unable to save product.");
        return;
      }
      toast({
        title: isEdit ? "Product updated" : "Product created",
        description:
          data.product.pricingStatus === "CONFIGURED"
            ? "Online pricing is live on the storefront."
            : "Saved as quote-only (no published online price).",
        tone: "success",
      });
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/products">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
            {isEdit ? `Edit: ${product!.name}` : "Add Microsoft 365 Product"}
          </h1>
        </div>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
        >
          {error}
        </div>
      ) : null}

      {/* Pricing & terms (prominent top card) */}
      <div className="enterprise-card border-[#C7E0F4] p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Pricing &amp; Subscription Terms
          </h2>
          <p className="mt-0.5 text-xs text-[#516275]">
            Leave both price fields blank to display &ldquo;Custom Quote&rdquo;
            on the storefront. Enter a positive rate to unlock Add to Cart and
            Buy Now checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="p-monthly">Monthly Price / License</Label>
            <Input
              id="p-monthly"
              type="text"
              inputMode="decimal"
              value={monthlyPriceNgn}
              onChange={(e) => setMonthlyPriceNgn(e.target.value)}
              placeholder="Blank = quote only"
              className="font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-annual">Annual Price / License</Label>
            <Input
              id="p-annual"
              type="text"
              inputMode="decimal"
              value={annualPriceNgn}
              onChange={(e) => setAnnualPriceNgn(e.target.value)}
              placeholder="Blank = quote only"
              className="font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Currency</Label>
            <Select
              value={currency}
              onValueChange={(v) => setCurrency(v as "USD" | "NGN")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-min">Min Seats</Label>
              <Input
                id="p-min"
                type="number"
                min={1}
                value={seatMinimum}
                onChange={(e) => setSeatMinimum(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-max">Max Seats</Label>
              <Input
                id="p-max"
                type="number"
                min={1}
                value={seatMaximum}
                onChange={(e) => setSeatMaximum(e.target.value)}
                placeholder="300"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="p-terms">Subscription Terms (Optional)</Label>
          <Textarea
            id="p-terms"
            rows={2}
            value={subscriptionTerms}
            onChange={(e) => setSubscriptionTerms(e.target.value)}
            placeholder="e.g. Annual commitment billed upfront. Manual activation delivered via email after payment verification."
          />
        </div>
      </div>

      {/* Basic info */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B1F3A]">
          Core Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Product Name *</Label>
            <Input
              id="p-name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!isEdit) setSlug(localSlugify(e.target.value));
              }}
              placeholder="Microsoft 365 Business Standard"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-slug">URL Slug *</Label>
            <Input
              id="p-slug"
              required
              value={slug}
              onChange={(e) => setSlug(localSlugify(e.target.value))}
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-sku">SKU *</Label>
            <Input
              id="p-sku"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
              placeholder="M365-BUS-STD"
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-badge">Badge Label (Optional)</Label>
            <Input
              id="p-badge"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="e.g. Popular for Teams"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-order">Sort Order</Label>
            <Input
              id="p-order"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="p-short">Short Description *</Label>
          <Textarea
            id="p-short"
            rows={2}
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-full">Full Description *</Label>
          <Textarea
            id="p-full"
            rows={4}
            required
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-aud">Target Audience (&ldquo;Who it is designed for&rdquo;) *</Label>
          <Textarea
            id="p-aud"
            rows={2}
            required
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm font-medium text-[#0B1F3A] cursor-pointer">
            <Switch checked={isActive} onCheckedChange={setIsActive} />
            Active / Visible
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-[#0B1F3A] cursor-pointer">
            <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
            Featured on Homepage
          </label>
        </div>
      </div>

      {/* Key summaries */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B1F3A]">
          Capabilities &amp; Highlights
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-ul">User Limit Label *</Label>
            <Input
              id="p-ul"
              required
              value={userLimitLabel}
              onChange={(e) => setUserLimitLabel(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-mail">Mailbox / Email Summary *</Label>
            <Input
              id="p-mail"
              required
              value={mailboxSummary}
              onChange={(e) => setMailboxSummary(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-stor">Storage Allowance Summary *</Label>
            <Input
              id="p-stor"
              required
              value={storageSummary}
              onChange={(e) => setStorageSummary(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-sec">Security Summary *</Label>
            <Input
              id="p-sec"
              required
              value={securitySummary}
              onChange={(e) => setSecuritySummary(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="p-dev">Device Compatibility *</Label>
          <Input
            id="p-dev"
            required
            value={deviceCompatibility}
            onChange={(e) => setDeviceCompatibility(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-kf">Key Features (one per line)</Label>
            <Textarea
              id="p-kf"
              rows={5}
              value={keyFeaturesText}
              onChange={(e) => setKeyFeaturesText(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-sf">Security Features (one per line)</Label>
            <Textarea
              id="p-sf"
              rows={5}
              value={securityFeaturesText}
              onChange={(e) => setSecurityFeaturesText(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Included apps builder */}
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Included Applications
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setIncludedApps((prev) => [
                ...prev,
                { key: "word", name: "", tier: "desktop_web" },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add App
          </Button>
        </div>
        <div className="space-y-2">
          {includedApps.map((app, idx) => (
            <div
              key={`${idx}-${app.key}`}
              className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
            >
              <Input
                value={app.key}
                onChange={(e) =>
                  setIncludedApps((prev) =>
                    prev.map((a, i) =>
                      i === idx ? { ...a, key: e.target.value.toLowerCase() } : a
                    )
                  )
                }
                placeholder="icon key (word, teams...)"
                className="sm:col-span-3 font-mono text-xs"
              />
              <Input
                value={app.name}
                onChange={(e) =>
                  setIncludedApps((prev) =>
                    prev.map((a, i) =>
                      i === idx ? { ...a, name: e.target.value } : a
                    )
                  )
                }
                placeholder="Display name"
                className="sm:col-span-4 text-xs"
              />
              <div className="sm:col-span-4">
                <Select
                  value={app.tier}
                  onValueChange={(v) =>
                    setIncludedApps((prev) =>
                      prev.map((a, i) =>
                        i === idx
                          ? { ...a, tier: v as IncludedAppItem["tier"] }
                          : a
                      )
                    )
                  }
                >
                  <SelectTrigger className="h-10 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desktop_web">Desktop, Web &amp; Mobile</SelectItem>
                    <SelectItem value="web_mobile">Web &amp; Mobile Only</SelectItem>
                    <SelectItem value="cloud_service">Cloud Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() =>
                  setIncludedApps((prev) => prev.filter((_, i) => i !== idx))
                }
                className="text-[#B91C1C]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison Specs */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#0B1F3A]">
          Comparison Table Values
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPARISON_KEYS.map((spec) => (
            <div key={spec.key} className="space-y-1">
              <Label className="text-xs">{spec.label}</Label>
              <Input
                value={comparisonSpecs[spec.key] || ""}
                onChange={(e) =>
                  setComparisonSpecs((prev) => ({
                    ...prev,
                    [spec.key]: e.target.value,
                  }))
                }
                placeholder="e.g. Included / Not included"
                className="h-9 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Product FAQs */}
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Product-Specific FAQs
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setProductFaqs((prev) => [...prev, { question: "", answer: "" }])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </Button>
        </div>
        <div className="space-y-3">
          {productFaqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3.5 space-y-2"
            >
              <div className="flex gap-2">
                <Input
                  value={faq.question}
                  onChange={(e) =>
                    setProductFaqs((prev) =>
                      prev.map((f, i) =>
                        i === idx ? { ...f, question: e.target.value } : f
                      )
                    )
                  }
                  placeholder="Question"
                  className="text-xs bg-white"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    setProductFaqs((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Textarea
                rows={2}
                value={faq.answer}
                onChange={(e) =>
                  setProductFaqs((prev) =>
                    prev.map((f, i) =>
                      i === idx ? { ...f, answer: e.target.value } : f
                    )
                  )
                }
                placeholder="Answer"
                className="text-xs bg-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Optional Media */}
      <div className="enterprise-card p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[#0B1F3A]">
          Optional Product Image
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/... (optional)"
            className="flex-1 text-xs"
          />
          {cloudinaryEnabled ? (
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[#CBD6E2] bg-white px-4 text-xs font-semibold text-[#0B1F3A] hover:bg-[#F1F5FA]">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading..." : "Upload to Cloudinary"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
                disabled={uploading}
              />
            </label>
          ) : (
            <span className="text-[11px] text-[#516275]">
              Configure Cloudinary in <code className="font-mono">.env</code> to
              enable direct uploads.
            </span>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" asChild>
          <Link href="/admin/products">Cancel</Link>
        </Button>
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
