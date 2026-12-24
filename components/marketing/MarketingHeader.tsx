import { Suspense } from "react";
import { useTranslations } from "next-intl";

import { getSession } from "@/lib/access";
import { Link } from "@/lib/i18n/navigation";
import { Avatar } from "@/components/app/Avatar";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { MobileMenu } from "@/components/marketing/MobileMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Wordmark } from "@/components/Wordmark";

export type MarketingUser = {
  name: string;
  image?: string | null;
};

export function MarketingHeader() {
  const t = useTranslations();
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 md:top-6 md:px-6">
      <div className="pointer-events-auto mx-auto flex h-12 max-w-7xl items-center justify-between rounded-11 border border-border/60 bg-background/95 px-3 shadow-[0_10px_40px_-20px_rgb(var(--shadow-rgb)/0.25)] backdrop-blur md:h-[50px] md:px-4">
        {/* Tablets already fit the whole nav here, which leaves room for the
            mark only. */}
        <Wordmark href="/" className="md:max-lg:[&>svg]:hidden" />

        <nav className="hidden items-center gap-8 md:flex lg:gap-10">
          <Link
            href="/#library"
            className="text-sm font-semibold text-foreground transition-colors hover:text-foreground/70"
          >
            {t("nav.library")}
          </Link>
          <Link
            href="/business"
            className="text-sm font-semibold text-foreground transition-colors hover:text-foreground/70"
          >
            {t("nav.business")}
          </Link>
          <Link
            href="/pricing"
            className="text-sm font-semibold text-foreground transition-colors hover:text-foreground/70"
          >
            {t("nav.pricing")}
          </Link>
          <Link
            href="/#faq"
            className="text-sm font-semibold text-foreground transition-colors hover:text-foreground/70"
          >
            {t("nav.faq")}
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle />
          <div className="hidden md:block">
            <LocaleSwitcher />
          </div>
          {/* Only this corner depends on the session, so the rest of the page can
              render (and navigate) without waiting for it. */}
          <Suspense fallback={<AccountFallback />}>
            <SessionAccount />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function SessionAccount() {
  const session = await getSession();
  const user = session
    ? {
        name: session.user.name || session.user.email,
        image: session.user.image ?? null,
      }
    : null;
  return (
    <>
      <AccountLinks user={user} />
      <MobileMenu user={user} />
    </>
  );
}

/** Reserves the signed-out width, invisibly, so nothing jumps or flashes. */
function AccountFallback() {
  return (
    <div aria-hidden className="invisible contents">
      <AccountLinks user={null} />
      <span className="h-9 w-9 md:hidden" />
    </div>
  );
}

function AccountLinks({ user }: { user: MarketingUser | null }) {
  const t = useTranslations();
  if (user) {
    return (
      <Link
        href="/app"
        className="hidden h-9 items-center gap-2 rounded-11 border border-border/60 bg-background/95 py-1 pl-1 pr-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted md:inline-flex"
      >
        <Avatar
          src={user.image}
          name={user.name}
          className="h-7 w-7 text-xs"
        />
        <span className="max-w-[120px] truncate">{user.name}</span>
      </Link>
    );
  }
  return (
    <>
      <Link
        href="/login"
        className="hidden h-9 items-center rounded-11 px-3 text-sm font-semibold text-foreground transition-colors hover:text-foreground/70 md:inline-flex"
      >
        {t("common.login")}
      </Link>
      <Link
        href="/register"
        className="inline-flex h-9 items-center justify-center rounded-11 bg-surface-dark px-4 text-sm font-semibold text-surface-dark-foreground transition-colors hover:bg-surface-dark/90 dark:bg-foreground dark:text-background dark:hover:bg-foreground/90"
      >
        {t("common.getStarted")}
      </Link>
    </>
  );
}
