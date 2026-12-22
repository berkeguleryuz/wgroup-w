import { Suspense, type ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { requireSession } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { SettingsSidebar } from "@/components/app/SettingsSidebar";

const ROLE_KEYS: Record<string, string> = {
  individual: "roleIndividual",
  platform_editor: "rolePlatformEditor",
  admin: "roleAdmin",
  instructor: "roleInstructor",
};

export default async function AccountLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <div className="flex gap-6">
      <Suspense fallback={<SidebarFallback />}>
        <AccountSidebar />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Same size as the real sidebar, so the page beside it does not move. */
function SidebarFallback() {
  return (
    <div className="hidden md:block md:w-64 md:shrink-0">
      <div className="sticky top-24 h-[calc(100vh-8rem)] rounded-11 bg-surface-dark" />
    </div>
  );
}

async function AccountSidebar() {
  const [session, t] = await Promise.all([
    requireSession(),
    getTranslations("account"),
  ]);
  const user = session.user as typeof session.user & { role?: string | null };

  let roleKey = ROLE_KEYS[user.role ?? "individual"] ?? "roleIndividual";
  if ((user.role ?? "individual") === "individual") {
    const membership = await prisma.member.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      select: { role: true },
    });
    if (membership) {
      roleKey = membership.role === "owner" ? "roleOrgOwner" : "roleOrgMember";
    }
  }

  return (
    <SettingsSidebar
      userName={user.name || user.email}
      userEmail={user.email}
      userImage={user.image}
      roleLabel={t(roleKey)}
    />
  );
}
