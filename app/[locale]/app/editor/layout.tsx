import { Suspense, type ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { getSession, userRole } from "@/lib/access";
import { PanelNav, PanelNavSkeleton } from "@/components/app/PanelNav";
import { PanelShell } from "@/components/panel/PanelShell";
import { adminNavItems, editorNavItems } from "@/components/panel/nav-items";

// No access check here: a layout cannot stop the page below it from rendering,
// so every page calls requireRole itself (tests/security/page-guards.test.ts).
export default async function EditorLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("admin");

  return (
    <PanelShell
      nav={
        <Suspense fallback={<PanelNavSkeleton />}>
          <RoleNav />
        </Suspense>
      }
      viewerLabel={t("toViewer")}
    >
      {children}
    </PanelShell>
  );
}

/** Admins keep their full menu on the content pages; editors get their own. */
async function RoleNav() {
  const isAdmin = userRole(await getSession()) === "admin";
  const [t, items] = await Promise.all([
    getTranslations(isAdmin ? "admin" : "editor"),
    isAdmin ? adminNavItems() : editorNavItems(),
  ]);
  return <PanelNav items={items} label={t("kicker")} />;
}
