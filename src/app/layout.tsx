import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { MotionProvider } from "@/components/providers/motion-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { getSiteBundle } from "@/lib/content";
import { getAppUrl } from "@/lib/env";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSiteBundle();
  const baseUrl = getAppUrl();

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${brand.companyName} — ${brand.tagline}`,
      template: `%s | ${brand.companyName}`,
    },
    description: brand.description,
    keywords: [
      "Microsoft 365",
      "Microsoft 365 Business Basic",
      "Microsoft 365 Business Standard",
      "Microsoft 365 Business Premium",
      "Microsoft 365 Apps for Business",
      "Microsoft 365 Personal",
      "Microsoft 365 Family",
      "Microsoft Teams",
      "Exchange Online",
      "SharePoint",
      "OneDrive",
      "Office Professionals",
      "cloud email migration",
    ],
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: brand.companyName,
      title: `${brand.companyName} — ${brand.tagline}`,
      description: brand.description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${brand.companyName} — ${brand.tagline}`,
      description: brand.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0B1F3A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-[#F7F9FC] text-[#263445] font-sans antialiased">
        <MotionProvider>
          <ToastProvider>{children}</ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
