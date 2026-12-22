import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { USER_ROLES, type UserRole } from "@/lib/auth";
import { updateUserRole } from "./actions";
import { PanelHeader } from "@/components/panel/PanelHeader";
import {
  NoResults,
  PanelSearch,
  readQuery,
} from "@/components/panel/PanelSearch";
import { PanelTable, PanelTableEmpty } from "@/components/panel/PanelTable";
import { Status } from "@/components/panel/Status";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

// DB role slugs → admin.* translation keys for human-readable option labels.
const ROLE_LABEL_KEYS: Record<UserRole, string> = {
  individual: "roleIndividual",
  platform_editor: "rolePlatformEditor",
  admin: "roleAdmin",
  instructor: "roleInstructor",
};

const PATH = "/app/admin/users";

export default async function AdminUsersPage({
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
  const [t, users] = await Promise.all([
    getTranslations("admin"),
    prisma.user.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        individualSubscription: { select: { status: true, plan: true } },
      },
    }),
  ]);
  const dateLocale =
    (await getLocale()) === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  return (
    <div className="space-y-6">
      <PanelHeader title={t("userListHeading")} />

      <div className="space-y-4">
        <PanelSearch action={PATH} query={query} label={t("searchPeople")} />

        <PanelTable>
          <thead>
            <tr>
              <th>{t("colNameEmail")}</th>
              <th className="max-sm:hidden">{t("colRole")}</th>
              <th className="max-xl:hidden">{t("colSubscription")}</th>
              <th className="max-sm:hidden">{t("colSignup")}</th>
              <th className="max-sm:hidden">{t("status")}</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <PanelTableEmpty colSpan={5}>
                <NoResults
                  action={PATH}
                  message={t("noResults", { query })}
                  clearLabel={t("clearSearch")}
                />
              </PanelTableEmpty>
            ) : null}
            {users.map((u) => (
              // On phones the role form goes under the name, so its button
              // stays on screen.
              <tr key={u.id} className="max-sm:block">
                <td className="max-sm:block max-sm:pb-0!">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-muted-foreground">{u.email}</p>
                </td>
                <td className="max-sm:block max-sm:pt-2.5!">
                  <form
                    action={updateUserRole}
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="userId" value={u.id} />
                    <Select
                      name="role"
                      defaultValue={u.role ?? "individual"}
                      aria-label={t("colRole")}
                      size="sm"
                    >
                      {USER_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {t(ROLE_LABEL_KEYS[r])}
                        </option>
                      ))}
                    </Select>
                    <Button type="submit" variant="secondary" size="sm">
                      {t("update")}
                    </Button>
                  </form>
                </td>
                <td className="text-muted-foreground max-xl:hidden">
                  {u.individualSubscription
                    ? `${u.individualSubscription.plan}, ${u.individualSubscription.status}`
                    : "-"}
                </td>
                <td className="text-muted-foreground max-sm:hidden">
                  {u.createdAt.toLocaleDateString(dateLocale)}
                </td>
                <td className="max-sm:hidden">
                  <Status>
                    {u.banned ? t("statusBanned") : t("statusActive")}
                  </Status>
                </td>
              </tr>
            ))}
          </tbody>
        </PanelTable>
      </div>
    </div>
  );
}
