import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { SessionMarketingHeader } from "@/components/marketing/MarketingHeader";

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    // Framed "card" chrome, same as the public site.
    <div className="fixed inset-2 overflow-hidden rounded-11 bg-background">
      <div className="h-full w-full overflow-y-auto overflow-x-hidden">
        <div className="flex min-h-full flex-col">
          <SessionMarketingHeader />
          <main className="flex flex-1 flex-col">{children}</main>
        </div>
      </div>
    </div>
  );
}
