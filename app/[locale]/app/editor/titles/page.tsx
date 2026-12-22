import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { categoryTitle } from "@/lib/i18n/category-title";
import { TitleCardArtwork } from "@/components/app/TitleCardArtwork";
import { PanelHeader } from "@/components/panel/PanelHeader";
import {
  NoResults,
  PanelSearch,
  readQuery,
} from "@/components/panel/PanelSearch";
import { PanelTable, PanelTableEmpty } from "@/components/panel/PanelTable";
import { Status } from "@/components/panel/Status";
import { buttonClasses } from "@/components/ui/Button";

const PATH = "/app/editor/titles";

export default async function EditorTitlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["platform_editor", "admin"]);
  const query = readQuery((await searchParams).q);
  const matches = { contains: query, mode: "insensitive" } as const;
  // Only the category name shown in this language (see categoryTitle), so a
  // match is always visible in the row.
  const categoryMatches =
    locale === "en"
      ? { OR: [{ titleEn: matches }, { titleEn: null, title: matches }] }
      : locale === "de"
        ? { OR: [{ titleDe: matches }, { titleDe: null, title: matches }] }
        : { title: matches };
  const [t, ta, titles] = await Promise.all([
    getTranslations("editor"),
    getTranslations("admin"),
    prisma.title.findMany({
      where: query
        ? {
            OR: [
              { title: matches },
              { credits: { some: { instructor: { name: matches } } } },
              { category: categoryMatches },
            ],
          }
        : undefined,
      orderBy: { updatedAt: "desc" },
      take: 200,
      include: {
        category: true,
        episodes: { select: { id: true } },
        credits: { include: { instructor: { select: { name: true } } } },
      },
    }),
  ]);
  const dateLocale =
    (await getLocale()) === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  return (
    <div className="space-y-6">
      <PanelHeader
        title={t("titles")}
        action={
          <Link
            href="/app/editor/titles/new"
            className={buttonClasses({ variant: "dark" })}
          >
            {t("newTitle")}
          </Link>
        }
      />

      <div className="space-y-4">
        <PanelSearch action={PATH} query={query} label={t("searchTitles")} />

        <PanelTable>
          <thead>
            <tr>
              <th>{t("titleLabel")}</th>
              <th className="max-md:hidden">{t("categoryLabel")}</th>
              <th className="max-xl:hidden">{t("instructor")}</th>
              <th className="max-md:hidden">{t("episodes")}</th>
              <th>{ta("status")}</th>
              <th className="max-xl:hidden">{t("updatedLabel")}</th>
            </tr>
          </thead>
          <tbody>
            {titles.map((item, i) => (
              <tr
                key={item.id}
                className="relative transition-colors hover:bg-muted/60 dark:hover:bg-background/40"
              >
                <td>
                  <div className="flex items-center gap-4">
                    <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-11 bg-muted">
                      <TitleCardArtwork
                        src={item.heroImageUrl}
                        alt=""
                        index={i}
                        sizes="64px"
                      />
                    </div>
                    <div className="min-w-0">
                      {/* The link covers the whole row. */}
                      <Link
                        href={`/app/editor/titles/${item.id}`}
                        className="font-medium after:absolute after:inset-0 focus:outline-none focus-visible:after:rounded-11 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-foreground/40"
                      >
                        {item.title}
                      </Link>
                      <p className="text-muted-foreground">
                        {item.type === "SERIES"
                          ? t("formTypeSeries")
                          : t("formTypeMovie")}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="text-muted-foreground max-md:hidden">
                  {categoryTitle(item.category, locale)}
                </td>
                <td className="text-muted-foreground max-xl:hidden">
                  {item.credits.length > 0
                    ? item.credits.map((c) => c.instructor.name).join(", ")
                    : "-"}
                </td>
                <td className="tabular-nums text-muted-foreground max-md:hidden">
                  {item.episodes.length}
                </td>
                <td>
                  <Status muted={!item.published && !item.scheduledFor}>
                    {item.published
                      ? t("statusPublished")
                      : item.scheduledFor
                        ? t("statusScheduled")
                        : t("statusDraft")}
                  </Status>
                </td>
                <td className="text-muted-foreground max-xl:hidden">
                  {item.updatedAt.toLocaleDateString(dateLocale)}
                </td>
              </tr>
            ))}
            {titles.length === 0 ? (
              <PanelTableEmpty colSpan={6}>
                {query ? (
                  <NoResults
                    action={PATH}
                    message={ta("noResults", { query })}
                    clearLabel={ta("clearSearch")}
                  />
                ) : (
                  t("empty")
                )}
              </PanelTableEmpty>
            ) : null}
          </tbody>
        </PanelTable>
      </div>
    </div>
  );
}
