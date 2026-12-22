import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { requireRole } from "@/lib/access";
import { getStorage, isR2Configured } from "@/lib/storage";
import { getStorageInventory } from "./inventory";
import { deleteStorageObject, deleteAllOrphans } from "./actions";
import { ConfirmButton } from "@/components/editor/ConfirmButton";
import { Figures } from "@/components/panel/Figures";
import { PanelHeader } from "@/components/panel/PanelHeader";
import {
  NoResults,
  PanelSearch,
  readQuery,
} from "@/components/panel/PanelSearch";
import { PanelTable, PanelTableEmpty } from "@/components/panel/PanelTable";
import { Status } from "@/components/panel/Status";
import { buttonClasses } from "@/components/ui/Button";

const PATH = "/app/admin/storage";

function formatBytes(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${bytes} B`;
}

export default async function AdminStoragePage({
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
  const t = await getTranslations("admin");

  const configured = isR2Configured();
  const inventory = configured ? await getStorageInventory() : [];
  const orphans = inventory.filter((o) => !o.referenced);
  const shown = inventory.filter((o) =>
    o.key.toLowerCase().includes(query.toLowerCase()),
  );
  const totalSize = inventory.reduce((sum, o) => sum + o.size, 0);
  const orphanSize = orphans.reduce((sum, o) => sum + o.size, 0);
  const dateLocale =
    (await getLocale()) === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  return (
    <div className="space-y-8">
      <PanelHeader
        title={t("storageHeading")}
        description={t("storageBody")}
        action={
          orphans.length > 0 ? (
            <form action={deleteAllOrphans}>
              <ConfirmButton
                confirmTitle={t("storageCleanupTitle")}
                confirmText={t("storageCleanupConfirm", {
                  count: orphans.length,
                  size: formatBytes(orphanSize),
                })}
                confirmLabel={t("storageCleanup")}
                className={buttonClasses({ variant: "dark" })}
              >
                {t("storageCleanup")} ({orphans.length})
              </ConfirmButton>
            </form>
          ) : null
        }
      />

      {!configured ? (
        <p className="text-muted-foreground">{t("storageNoR2")}</p>
      ) : (
        <>
          <Figures
            className="grid gap-x-12 sm:grid-cols-3"
            items={[
              {
                label: t("storageTotal"),
                value: String(inventory.length),
                note: formatBytes(totalSize),
              },
              {
                label: t("storageInUse"),
                value: String(inventory.length - orphans.length),
                note: formatBytes(totalSize - orphanSize),
              },
              {
                label: t("storageOrphans"),
                value: String(orphans.length),
                note: formatBytes(orphanSize),
              },
            ]}
          />

          <div className="space-y-4">
            <PanelSearch action={PATH} query={query} label={t("searchFiles")} />

            <PanelTable>
              <thead className="max-sm:hidden">
                <tr>
                  <th>{t("storageColKey")}</th>
                  <th>{t("storageColSize")}</th>
                  <th className="max-md:hidden">{t("storageColDate")}</th>
                  <th>{t("status")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 ? (
                  <PanelTableEmpty colSpan={5}>
                    {query ? (
                      <NoResults
                        action={PATH}
                        message={t("noResults", { query })}
                        clearLabel={t("clearSearch")}
                      />
                    ) : (
                      t("storageEmpty")
                    )}
                  </PanelTableEmpty>
                ) : (
                  shown.map((obj) => (
                    // On phones the file name takes its own line, so the
                    // delete button stays on screen.
                    <tr
                      key={obj.key}
                      className="max-sm:flex max-sm:flex-wrap max-sm:items-center"
                    >
                      <td className="truncate font-medium max-sm:w-full max-sm:max-w-[calc(100vw-34px)] max-sm:pb-1! sm:max-w-[200px] xl:max-w-[420px]">
                        {/* Opens the object straight from R2 so an orphan can
                            be eyeballed before deleting it. */}
                        <a
                          href={getStorage().getPublicUrl(
                            // Trees open via their master playlist.
                            obj.key.endsWith("/") ? `${obj.key}master.m3u8` : obj.key,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="underline-offset-4 hover:text-foreground hover:underline"
                        >
                          {obj.key}
                        </a>
                      </td>
                      <td className="whitespace-nowrap text-muted-foreground max-sm:pr-0! max-sm:pt-0!">
                        {formatBytes(obj.size)}
                        {obj.fileCount ? ` (${obj.fileCount})` : null}
                      </td>
                      <td className="text-muted-foreground max-md:hidden">
                        {obj.lastModified
                          ? obj.lastModified.toLocaleDateString(dateLocale)
                          : "—"}
                      </td>
                      <td className="max-sm:pt-0!">
                        <Status muted={!obj.referenced}>
                          {obj.referenced
                            ? t("storageInUseBadge")
                            : t("storageOrphanBadge")}
                        </Status>
                      </td>
                      <td className="text-right max-sm:ml-auto max-sm:pt-0!">
                        {!obj.referenced ? (
                          <form action={deleteStorageObject}>
                            <input type="hidden" name="key" value={obj.key} />
                            <ConfirmButton
                              confirmText={t("storageDeleteConfirm", {
                                key: obj.key,
                              })}
                              confirmLabel={t("storageDelete")}
                              className="text-red-600 underline-offset-4 hover:underline dark:text-red-400"
                            >
                              {t("storageDelete")}
                            </ConfirmButton>
                          </form>
                        ) : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </PanelTable>
          </div>
        </>
      )}
    </div>
  );
}
