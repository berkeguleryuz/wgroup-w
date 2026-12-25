import { useTranslations } from "next-intl";

import { Link } from "@/lib/i18n/navigation";
import { CopyrightYear } from "@/components/CopyrightYear";
import { FooterLogo } from "@/components/FooterLogo";

export function AppFooter() {
  const t = useTranslations();

  return (
    <footer className="bg-surface-dark text-surface-dark-foreground">
      <div className="grid w-full gap-10 px-4 py-12 md:grid-cols-4 md:px-6 lg:px-8">
        <div className="md:col-span-2">
          <FooterLogo href="/app" />
          <p className="mt-4 max-w-sm text-sm text-surface-dark-foreground/70">
            {t("footer.tagline")}
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">{t("footer.explore")}</h3>
          <ul className="space-y-2 text-sm text-surface-dark-foreground/70">
            <li>
              <Link
                href="/app/discover?section=SERIES"
                className="transition-colors hover:text-surface-dark-foreground"
              >
                {t("nav.series")}
              </Link>
            </li>
            <li>
              <Link
                href="/app/discover?section=MOVIE"
                className="transition-colors hover:text-surface-dark-foreground"
              >
                {t("nav.films")}
              </Link>
            </li>
            <li>
              <Link
                href="/app/discover?section=TALENT"
                className="transition-colors hover:text-surface-dark-foreground"
              >
                {t("nav.talentManagement")}
              </Link>
            </li>
            <li>
              <Link
                href="/app/discover"
                className="transition-colors hover:text-surface-dark-foreground"
              >
                {t("nav.discover")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">{t("footer.account")}</h3>
          <ul className="space-y-2 text-sm text-surface-dark-foreground/70">
            <li>
              <Link
                href="/app/account"
                className="transition-colors hover:text-surface-dark-foreground"
              >
                {t("nav.settings")}
              </Link>
            </li>
            <li>
              <Link
                href="/app/account/subscription"
                className="transition-colors hover:text-surface-dark-foreground"
              >
                {t("nav.subscription")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-surface-dark-foreground/15 px-6 py-4 text-center text-xs text-surface-dark-foreground/70">
        © <CopyrightYear /> {t("common.appName")}
      </div>
    </footer>
  );
}
