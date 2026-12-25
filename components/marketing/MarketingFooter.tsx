import { useTranslations } from "next-intl";

import { Link } from "@/lib/i18n/navigation";
import { CopyrightYear } from "@/components/CopyrightYear";
import { FooterLogo } from "@/components/FooterLogo";

export function MarketingFooter() {
  const t = useTranslations();
  return (
    // Starts 11px higher, under the rounded corners of a last section, so the
    // light page does not show through between two dark surfaces.
    <footer className="-mt-[11px] bg-surface-dark pt-[11px] text-surface-dark-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <FooterLogo href="/" />
          <p className="mt-4 max-w-sm text-sm text-surface-dark-foreground/70">
            {t("footer.tagline")}
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">{t("footer.explore")}</h3>
          <ul className="space-y-2 text-sm text-surface-dark-foreground/70 [&_a]:transition-colors [&_a:hover]:text-surface-dark-foreground">
            <li><Link href="/#library">{t("nav.library")}</Link></li>
            <li><Link href="/pricing">{t("nav.pricing")}</Link></li>
            <li><Link href="/business">{t("nav.business")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">{t("footer.account")}</h3>
          <ul className="space-y-2 text-sm text-surface-dark-foreground/70 [&_a]:transition-colors [&_a:hover]:text-surface-dark-foreground">
            <li><Link href="/login">{t("common.login")}</Link></li>
            <li><Link href="/register">{t("common.getStarted")}</Link></li>
            <li><Link href="/business">{t("footer.talkToSales")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-surface-dark-foreground/15 px-6 py-4 text-center text-xs text-surface-dark-foreground/70">
        © <CopyrightYear /> {t("common.appName")}
      </div>
    </footer>
  );
}
