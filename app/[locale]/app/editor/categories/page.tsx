import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { categoryTitle } from "@/lib/i18n/category-title";
import { PanelHeader } from "@/components/panel/PanelHeader";
import { PanelTable } from "@/components/panel/PanelTable";

export default async function EditorCategoriesPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["platform_editor", "admin"]);
  const [t, categories] = await Promise.all([
    getTranslations("editor"),
    prisma.category.findMany({
      orderBy: [{ section: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
      include: { children: true, parent: true, titles: { select: { id: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PanelHeader title={t("categories")} description={t("categoriesBody")} />

      <PanelTable>
        <thead>
          <tr>
            <th>{t("categories")}</th>
            <th>{t("typeLabel")}</th>
            <th className="max-sm:hidden">{t("parent")}</th>
            <th>{t("content")}</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td className="font-medium">{categoryTitle(c, locale)}</td>
              <td className="text-muted-foreground">{c.section}</td>
              <td className="text-muted-foreground max-sm:hidden">
                {c.parent ? categoryTitle(c.parent, locale) : t("parentTop")}
              </td>
              <td className="tabular-nums text-muted-foreground">
                {c.titles.length}
              </td>
            </tr>
          ))}
        </tbody>
      </PanelTable>
    </div>
  );
}
