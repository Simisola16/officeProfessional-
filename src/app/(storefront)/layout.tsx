import { getCurrentUser } from "@/lib/auth";
import { buildCartDTO } from "@/lib/cart";
import { getActiveBannerPromotion, getSiteBundle } from "@/lib/content";
import { CartProvider } from "@/components/providers/cart-provider";
import { PromoBanner } from "@/components/layout/promo-banner";
import { SiteHeader } from "@/components/layout/site-header";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { SiteFooter } from "@/components/layout/site-footer";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, bundle, bannerPromo] = await Promise.all([
    getCurrentUser(),
    getSiteBundle(),
    getActiveBannerPromotion(),
  ]);

  const { dto: initialCart } = await buildCartDTO(user?.id ?? null);

  return (
    <CartProvider initialCart={initialCart}>
      <div className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0078D4] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <PromoBanner promotion={bannerPromo} />
        <SiteHeader companyName={bundle.brand.companyName} user={user} />
        <CartDrawer />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter brand={bundle.brand} credentials={bundle.credentials} />
      </div>
    </CartProvider>
  );
}
