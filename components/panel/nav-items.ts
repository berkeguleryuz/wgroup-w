import { getTranslations } from "next-intl/server";

import type { PanelNavItem } from "@/components/app/PanelNav";

/** Everything staff can manage. Content pages live under /app/editor. */
export async function adminNavItems(): Promise<PanelNavItem[]> {
  const [t, te] = await Promise.all([
    getTranslations("admin"),
    getTranslations("editor"),
  ]);
  return [
    { href: "/app/admin", label: t("dashboard"), exact: true },
    {
      href: "/app/editor/titles",
      label: te("titles"),
      also: "/app/editor",
    },
    { href: "/app/editor/categories", label: te("categories") },
    { href: "/app/editor/instructors", label: te("instructors") },
    { href: "/app/admin/users", label: t("users") },
    { href: "/app/admin/companies", label: t("companies") },
    { href: "/app/admin/subscribers", label: t("subscribersHeading") },
    { href: "/app/admin/billing", label: t("billingHeading") },
    { href: "/app/admin/storage", label: t("storageHeading") },
  ];
}

export async function editorNavItems(): Promise<PanelNavItem[]> {
  const t = await getTranslations("editor");
  return [
    { href: "/app/editor", label: t("dashboard"), exact: true },
    { href: "/app/editor/categories", label: t("categories") },
    { href: "/app/editor/titles", label: t("titles") },
    { href: "/app/editor/instructors", label: t("instructors") },
  ];
}
