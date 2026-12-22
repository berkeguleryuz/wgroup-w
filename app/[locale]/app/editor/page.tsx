import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { categoryTitle } from "@/lib/i18n/category-title";
import { Figures } from "@/components/panel/Figures";
import { PanelHeader } from "@/components/panel/PanelHeader";
import { Status } from "@/components/panel/Status";
import { PANEL_SURFACE } from "@/components/panel/surface";

export default async function EditorDashboardPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["platform_editor", "admin"]);
  const [t, totalTitles, published, draft, totalEpisodes, recent] =
    await Promise.all([
      getTranslations("editor"),
      prisma.title.count(),
      prisma.title.count({ where: { published: true } }),
      prisma.title.count({ where: { published: false } }),
      prisma.episode.count(),
      prisma.title.findMany({
        orderBy: { updatedAt: "desc" },
        take: 6,
        include: { category: true },
      }),
    ]);

  const dateLocale =
    (await getLocale()) === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  return (
    <div className="space-y-10">
      <PanelHeader title={t("dashboard")} />

      <Figures
        className="grid gap-x-12 sm:grid-cols-2"
        items={[
          { label: t("statTotal"), value: String(totalTitles) },
          { label: t("statEpisodes"), value: String(totalEpisodes) },
          { label: t("statPublished"), value: String(published) },
          { label: t("statDraft"), value: String(draft) },
        ]}
      />

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-2xl">{t("recentUpdates")}</h2>
          <Link
            href="/app/editor/titles"
            className="text-sm underline-offset-4 hover:underline"
          >
            {t("viewAll")}
          </Link>
        </div>
        <div className={`${PANEL_SURFACE} divide-y divide-border text-sm`}>
          {recent.length === 0 ? (
            <div className="p-6 text-muted-foreground">
              {t("empty")}{" "}
              <Link
                href="/app/editor/titles/new"
                className="underline-offset-4 hover:underline text-foreground"
              >
                {t("createFirst")}
              </Link>
              .
            </div>
          ) : (
            recent.map((item) => (
              <Link
                key={item.id}
                href={`/app/editor/titles/${item.id}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-4 py-3.5 transition-colors hover:bg-muted/60 md:grid-cols-[minmax(0,1fr)_7rem_6rem] dark:hover:bg-background/40"
              >
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-muted-foreground">
                    {categoryTitle(item.category, locale)}
                  </p>
                </div>
                <Status muted={!item.published}>
                  {item.published ? t("statusPublished") : t("statusDraft")}
                </Status>
                <span className="text-muted-foreground max-md:hidden">
                  {item.updatedAt.toLocaleDateString(dateLocale)}
                </span>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
