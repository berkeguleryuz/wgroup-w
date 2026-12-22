import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PanelHeader } from "@/components/panel/PanelHeader";
import {
  NoResults,
  PanelSearch,
  readQuery,
} from "@/components/panel/PanelSearch";
import { PanelTable, PanelTableEmpty } from "@/components/panel/PanelTable";
import { Status } from "@/components/panel/Status";

const PATH = "/app/admin/subscribers";

// Stripe subscription states; anything not listed has ended.
const RUNNING = ["active", "trialing", "past_due", "unpaid", "incomplete"];

export default async function AdminSubscribersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["admin"]);
  const query = readQuery((await searchParams).q);
  const [t, subs] = await Promise.all([
    getTranslations("admin"),
    prisma.individualSubscription.findMany({
      where: query
        ? {
            user: {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { email: { contains: query, mode: "insensitive" } },
              ],
            },
          }
        : undefined,
      orderBy: { updatedAt: "desc" },
      take: 100,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);
  const dateLocale =
    (await getLocale()) === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  return (
    <div className="space-y-6">
      <PanelHeader title={t("subscribersHeading")} />

      <div className="space-y-4">
        <PanelSearch action={PATH} query={query} label={t("searchPeople")} />

        <PanelTable>
          <thead>
            <tr>
              <th>{t("colNameEmail")}</th>
              <th className="max-sm:hidden">{t("plan")}</th>
              <th>{t("status")}</th>
              <th className="max-sm:hidden">{t("periodEnd")}</th>
              <th className="max-xl:hidden">{t("stripe")}</th>
            </tr>
          </thead>
          <tbody>
            {subs.length === 0 ? (
              <PanelTableEmpty colSpan={5}>
                {query ? (
                  <NoResults
                    action={PATH}
                    message={t("noResults", { query })}
                    clearLabel={t("clearSearch")}
                  />
                ) : (
                  t("noSubscribers")
                )}
              </PanelTableEmpty>
            ) : (
              subs.map((s) => (
                <tr key={s.userId}>
                  <td>
                    <p className="font-medium">{s.user.name}</p>
                    <p className="text-muted-foreground">{s.user.email}</p>
                  </td>
                  <td className="capitalize text-muted-foreground max-sm:hidden">
                    {s.plan}
                  </td>
                  <td>
                    <Status muted={!RUNNING.includes(s.status)}>{s.status}</Status>
                  </td>
                  <td className="text-muted-foreground max-sm:hidden">
                    {s.currentPeriodEnd.toLocaleDateString(dateLocale)}
                  </td>
                  <td className="text-xs text-muted-foreground max-xl:hidden">
                    {s.stripeSubscriptionId}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PanelTable>
      </div>
    </div>
  );
}
