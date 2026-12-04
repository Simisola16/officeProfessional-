"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save, ShieldAlert } from "lucide-react";
import type { SiteBundle } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/providers/toast-provider";

export function AdminContentClient({
  initialBundle,
}: {
  initialBundle: SiteBundle;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [hero, setHero] = React.useState(initialBundle.hero);
  const [trust, setTrust] = React.useState(initialBundle.trustPillars);
  const [whyUs, setWhyUs] = React.useState(initialBundle.whyUsPillars);
  const [cta, setCta] = React.useState(initialBundle.closingCta);
  const [brand, setBrand] = React.useState(initialBundle.brand);
  const [creds, setCreds] = React.useState(initialBundle.credentials);
  const [savingKey, setSavingKey] = React.useState<string | null>(null);

  const saveBlock = async (key: string, value: unknown) => {
    setSavingKey(key);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ title: "Save failed", description: data.error, tone: "error" });
        return;
      }
      toast({ title: "Content saved & published", tone: "success" });
      router.refresh();
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Homepage &amp; Brand Settings
        </h1>
        <p className="mt-1 text-sm text-[#516275]">
          Customize homepage copy, company contact details, independent reseller
          disclaimer, and optional verified credentials without modifying code.
        </p>
      </div>

      <Tabs defaultValue="homepage">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="homepage">Homepage Copy</TabsTrigger>
          <TabsTrigger value="brand">Brand &amp; Contact</TabsTrigger>
          <TabsTrigger value="credentials">Partner Credentials</TabsTrigger>
        </TabsList>

        {/* HOMEPAGE TAB */}
        <TabsContent value="homepage" className="space-y-6">
          {/* Hero */}
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Hero Section
              </h2>
              <Button
                size="sm"
                disabled={savingKey === "homepage_hero"}
                onClick={() => saveBlock("homepage_hero", hero)}
              >
                <Save className="h-3.5 w-3.5" />
                Save Hero
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Eyebrow Label</Label>
                <Input
                  value={hero.eyebrow}
                  onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Headline</Label>
                <Input
                  value={hero.headline}
                  onChange={(e) =>
                    setHero({ ...hero, headline: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Supporting Text</Label>
                <Textarea
                  rows={2}
                  value={hero.supportingText}
                  onChange={(e) =>
                    setHero({ ...hero, supportingText: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Primary CTA Label</Label>
                <Input
                  value={hero.primaryCtaLabel}
                  onChange={(e) =>
                    setHero({ ...hero, primaryCtaLabel: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Primary CTA Link</Label>
                <Input
                  value={hero.primaryCtaHref}
                  onChange={(e) =>
                    setHero({ ...hero, primaryCtaHref: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Secondary CTA Label</Label>
                <Input
                  value={hero.secondaryCtaLabel}
                  onChange={(e) =>
                    setHero({ ...hero, secondaryCtaLabel: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Secondary CTA Link</Label>
                <Input
                  value={hero.secondaryCtaHref}
                  onChange={(e) =>
                    setHero({ ...hero, secondaryCtaHref: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Trust pillars */}
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Trust Section Pillars
              </h2>
              <Button
                size="sm"
                disabled={savingKey === "homepage_trust"}
                onClick={() => saveBlock("homepage_trust", trust)}
              >
                <Save className="h-3.5 w-3.5" />
                Save Trust
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {trust.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3.5 space-y-2"
                >
                  <Input
                    value={item.title}
                    onChange={(e) =>
                      setTrust((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p
                        )
                      )
                    }
                    className="bg-white text-xs font-semibold"
                  />
                  <Textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      setTrust((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, description: e.target.value } : p
                        )
                      )
                    }
                    className="bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Why choose us */}
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Why Choose Us Section
              </h2>
              <Button
                size="sm"
                disabled={savingKey === "homepage_why_us"}
                onClick={() => saveBlock("homepage_why_us", whyUs)}
              >
                <Save className="h-3.5 w-3.5" />
                Save Section
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {whyUs.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-3.5 space-y-2"
                >
                  <Input
                    value={item.title}
                    onChange={(e) =>
                      setWhyUs((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, title: e.target.value } : p
                        )
                      )
                    }
                    className="bg-white text-xs font-semibold"
                  />
                  <Textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      setWhyUs((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, description: e.target.value } : p
                        )
                      )
                    }
                    className="bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Closing CTA */}
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Closing CTA Band
              </h2>
              <Button
                size="sm"
                disabled={savingKey === "homepage_cta"}
                onClick={() => saveBlock("homepage_cta", cta)}
              >
                <Save className="h-3.5 w-3.5" />
                Save CTA
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Headline</Label>
                <Input
                  value={cta.headline}
                  onChange={(e) => setCta({ ...cta, headline: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Description</Label>
                <Textarea
                  rows={2}
                  value={cta.description}
                  onChange={(e) =>
                    setCta({ ...cta, description: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Primary Button Label</Label>
                <Input
                  value={cta.primaryLabel}
                  onChange={(e) =>
                    setCta({ ...cta, primaryLabel: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Secondary Button Label</Label>
                <Input
                  value={cta.secondaryLabel}
                  onChange={(e) =>
                    setCta({ ...cta, secondaryLabel: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* BRAND TAB */}
        <TabsContent value="brand">
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Brand Identity, Contact &amp; Disclaimer
              </h2>
              <Button
                size="sm"
                disabled={savingKey === "brand"}
                onClick={() => saveBlock("brand", brand)}
              >
                <Save className="h-3.5 w-3.5" />
                Save Brand Settings
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Company Display Name</Label>
                <Input
                  value={brand.companyName}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      companyName: e.target.value,
                      shortName: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Legal Entity Name</Label>
                <Input
                  value={brand.legalName}
                  onChange={(e) =>
                    setBrand({ ...brand, legalName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Tagline</Label>
                <Input
                  value={brand.tagline}
                  onChange={(e) =>
                    setBrand({ ...brand, tagline: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Site Description</Label>
                <Textarea
                  rows={2}
                  value={brand.description}
                  onChange={(e) =>
                    setBrand({ ...brand, description: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Sales Email</Label>
                <Input
                  type="email"
                  value={brand.salesEmail}
                  onChange={(e) =>
                    setBrand({ ...brand, salesEmail: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Support Email</Label>
                <Input
                  type="email"
                  value={brand.supportEmail}
                  onChange={(e) =>
                    setBrand({ ...brand, supportEmail: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone Display (optional)</Label>
                <Input
                  value={brand.phoneDisplay || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      phoneDisplay: e.target.value.trim() || null,
                    })
                  }
                  placeholder="Leave blank to hide"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone Dial Link (optional)</Label>
                <Input
                  value={brand.phoneHref || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      phoneHref: e.target.value.trim() || null,
                    })
                  }
                  placeholder="Leave blank to hide"
                />
              </div>
              <div className="space-y-1.5">
                <Label>WhatsApp Digits (optional)</Label>
                <Input
                  value={brand.whatsappNumber || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      whatsappNumber: e.target.value.trim() || null,
                    })
                  }
                  placeholder="Leave blank to hide"
                />
              </div>
              <div className="space-y-1.5">
                <Label>WhatsApp Display (optional)</Label>
                <Input
                  value={brand.whatsappDisplay || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      whatsappDisplay: e.target.value.trim() || null,
                    })
                  }
                  placeholder="Leave blank to hide"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Office Address (leave blank if omitted)</Label>
                <Input
                  value={brand.officeAddress || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      officeAddress: e.target.value.trim() || null,
                    })
                  }
                  placeholder="Optional verified street address"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Business Hours</Label>
                <Input
                  value={brand.businessHours}
                  onChange={(e) =>
                    setBrand({ ...brand, businessHours: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>LinkedIn URL (optional)</Label>
                <Input
                  value={brand.socialLinks.linkedin || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      socialLinks: {
                        ...brand.socialLinks,
                        linkedin: e.target.value.trim() || null,
                      },
                    })
                  }
                  placeholder="https://linkedin.com/company/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>X / Twitter URL (optional)</Label>
                <Input
                  value={brand.socialLinks.twitter || ""}
                  onChange={(e) =>
                    setBrand({
                      ...brand,
                      socialLinks: {
                        ...brand.socialLinks,
                        twitter: e.target.value.trim() || null,
                      },
                    })
                  }
                  placeholder="https://x.com/..."
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Independent Reseller &amp; Trademark Disclaimer</Label>
                <Textarea
                  rows={3}
                  value={brand.trademarkDisclaimer}
                  onChange={(e) =>
                    setBrand({ ...brand, trademarkDisclaimer: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* CREDENTIALS TAB */}
        <TabsContent value="credentials">
          <div className="enterprise-card p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              <p>
                <strong>Compliance notice:</strong> Only enable the Microsoft
                partner badge if your organization holds verifiable, active
                Microsoft Partner / CSP credentials. Leave turned off to display
                as an independent reseller.
              </p>
            </div>

            <label className="flex items-center gap-3 text-sm font-semibold text-[#0B1F3A] cursor-pointer">
              <Switch
                checked={creds.isVerifiedMicrosoftPartner}
                onCheckedChange={(v) =>
                  setCreds({ ...creds, isVerifiedMicrosoftPartner: v })
                }
              />
              Publish verified Microsoft Partner / Authorization badge
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Verified Badge Label</Label>
                <Input
                  value={creds.partnerBadgeText || ""}
                  onChange={(e) =>
                    setCreds({
                      ...creds,
                      partnerBadgeText: e.target.value || null,
                    })
                  }
                  placeholder="Only enter verified designation"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Verifiable Partner ID (MPN / PartnerID)</Label>
                <Input
                  value={creds.partnerId || ""}
                  onChange={(e) =>
                    setCreds({ ...creds, partnerId: e.target.value || null })
                  }
                  placeholder="e.g. 1234567"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Verification Disclosure Note</Label>
                <Textarea
                  rows={2}
                  value={creds.verificationNote || ""}
                  onChange={(e) =>
                    setCreds({
                      ...creds,
                      verificationNote: e.target.value || null,
                    })
                  }
                  placeholder="Optional scope or public directory note"
                />
              </div>
            </div>

            <Button
              disabled={savingKey === "credentials"}
              onClick={() => saveBlock("credentials", creds)}
            >
              <Save className="h-4 w-4" />
              Save Credentials Settings
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
