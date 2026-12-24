import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export default async function MarketingLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    // Framed "card" chrome for the public site (8px inset, rounded).
    // <MobileMenu> looks for `data-page-frame` to place its panel.
    <div
      data-page-frame
      className="fixed inset-2 overflow-hidden rounded-11 bg-background"
    >
      <div className="h-full w-full overflow-y-auto overflow-x-hidden">
        <div className="flex min-h-full flex-col">
          <MarketingHeader />
          <main className="flex-1">{children}</main>
          <MarketingFooter />
        </div>
      </div>
    </div>
  );
}
