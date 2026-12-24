import { Suspense, type ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { requireSession } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { AppTopbar } from "@/components/app/AppTopbar";
import { AppFooter } from "@/components/app/AppFooter";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/Toaster";
import { Wordmark } from "@/components/Wordmark";

export default async function AppLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    // Full-screen shell for the app — no inset frame / rounding (unlike the
    // public site), so content runs edge-to-edge.
    <div className="fixed inset-0 overflow-hidden bg-background">
      {/* <AppTopbar> listens to this element: the window itself never scrolls. */}
      <div
        data-app-scroller
        className="h-full w-full overflow-y-auto overflow-x-hidden"
      >
        <QueryProvider>
          {/* Light theme: the page opens near-white and drifts very
              softly into the cream background over the first screen. Dark
              theme keeps the flat token background. */}
          <div className="flex min-h-full flex-col bg-background bg-[linear-gradient(to_bottom,var(--near-white)_0,var(--background)_100vh)] bg-no-repeat dark:bg-none">
            {/* Only the bar needs the account, so the shell and the page's
                loading state show without waiting for it. */}
            <Suspense fallback={<TopbarFallback />}>
              <AccountTopbar />
            </Suspense>
            <main className="w-full flex-1 px-4 pb-16 pt-[104px] md:px-6 lg:px-8">
              {children}
            </main>
            <AppFooter />
          </div>
          <Toaster />
        </QueryProvider>
      </div>
    </div>
  );
}

/**
 * Also sends visitors with an expired session to the login page. That is not
 * the access check for page content: it runs alongside the page, so every page
 * must call its own `require…` guard. A section layout is not enough either.
 */
async function AccountTopbar() {
  const session = await requireSession();
  const user = session.user as typeof session.user & { role?: string | null };

  const [ownerMembership, corporateMembership] = await Promise.all([
    prisma.member.findFirst({
      where: { userId: user.id, role: "owner" },
      select: { id: true },
    }),
    prisma.member.findFirst({
      where: {
        userId: user.id,
        organization: { companyProfile: { isNot: null } },
      },
      select: { id: true },
    }),
  ]);

  return (
    <AppTopbar
      userName={user.name || user.email}
      userEmail={user.email}
      userImage={user.image}
      role={user.role}
      orgOwner={!!ownerMembership}
      corporateMember={!!corporateMembership}
    />
  );
}

/**
 * Same height and padding as the real bar, so the mark does not move. The path
 * is not known here: on small laptops the panels add the lettering once the
 * real bar is in.
 */
function TopbarFallback() {
  return (
    <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center px-4 md:px-6 lg:px-8">
      <Wordmark href="/app" className="lg:max-xl:[&>svg]:hidden" />
    </div>
  );
}
