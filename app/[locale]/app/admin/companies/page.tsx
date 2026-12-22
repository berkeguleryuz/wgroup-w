import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  activateCompany,
  markLeadContacted,
  updateCompany,
  deactivateCompany,
  reactivateCompany,
} from "./actions";
import { PanelHeader } from "@/components/panel/PanelHeader";
import {
  NoResults,
  PanelSearch,
  readQuery,
} from "@/components/panel/PanelSearch";
import { PanelTable, PanelTableEmpty } from "@/components/panel/PanelTable";
import { Status } from "@/components/panel/Status";
import { PANEL_SURFACE } from "@/components/panel/surface";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input, Textarea, Label } from "@/components/ui/Input";
import { DatePicker } from "@/components/ui/DatePicker";
import { Select } from "@/components/ui/Select";
import { ConfirmButton } from "@/components/editor/ConfirmButton";
import { getOrgStorageUsage, formatBytes } from "@/lib/storage-usage";

const PATH = "/app/admin/companies";

// Company subscription states; anything not listed has ended.
const RUNNING = ["active", "grace", "pending"];

// Shared by the column names and the rows below them.
const COMPANY_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 px-4 md:grid-cols-[minmax(0,1fr)_4.5rem_7rem_6.5rem_5.5rem]";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[ğ]/g, "g")
    .replace(/[ü]/g, "u")
    .replace(/[ş]/g, "s")
    .replace(/[ı]/g, "i")
    .replace(/[ö]/g, "o")
    .replace(/[ç]/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function toDateInput(d: Date | null) {
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}

export default async function AdminCorporatePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ lead?: string; q?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["admin"]);
  const sp = await searchParams;
  const query = readQuery(sp.q);
  const [t, leads, companies] = await Promise.all([
    getTranslations("admin"),
    prisma.corporateLead.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.companyProfile.findMany({
      where: query
        ? {
            OR: [
              {
                organization: {
                  name: { contains: query, mode: "insensitive" },
                },
              },
              { billingEmail: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { updatedAt: "desc" },
      take: 100,
      include: {
        organization: {
          select: { name: true, slug: true, _count: { select: { members: true } } },
        },
      },
    }),
  ]);
  const dateLocale =
    (await getLocale()) === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  // Content-studio storage footprint per company (from org-scoped R2 prefixes).
  const storageUsages = new Map(
    await Promise.all(
      companies.map(
        async (c) =>
          [c.organizationId, await getOrgStorageUsage(c.organizationId)] as const,
      ),
    ),
  );

  const prefillLead = sp.lead
    ? leads.find((l) => l.id === sp.lead) ?? null
    : null;

  const STATUSES = ["pending", "active", "grace", "expired"] as const;
  const subStatusLabels: Record<string, string> = {
    pending: t("subStatusPending"),
    active: t("subStatusActive"),
    grace: t("subStatusGrace"),
    expired: t("subStatusExpired"),
  };
  const leadStatusLabels: Record<string, string> = {
    new: t("leadStatusNew"),
    contacted: t("leadStatusContacted"),
    converted: t("converted"),
  };

  const activation = (
    <section id="activate" className="scroll-mt-24">
      <h2 className="font-display text-2xl">{t("activateSubmit")}</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {t("activateDescription")}
      </p>
      {prefillLead ? (
        <p className="mt-2 text-sm">
          {t("prefilledFromLead", { company: prefillLead.companyName })}
        </p>
      ) : null}
      <form
        key={prefillLead?.id ?? "blank"}
        action={activateCompany}
        className={`${PANEL_SURFACE} mt-4 grid gap-4 p-5 md:grid-cols-2 md:p-6`}
      >
        {prefillLead ? (
          <input type="hidden" name="leadId" value={prefillLead.id} />
        ) : null}
        <div>
          <Label htmlFor="companyName">{t("companyName")}</Label>
          <Input
            id="companyName"
            name="companyName"
            defaultValue={prefillLead?.companyName ?? ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="slug">{t("slug")}</Label>
          <Input
            id="slug"
            name="slug"
            placeholder="acme"
            defaultValue={prefillLead ? slugify(prefillLead.companyName) : ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="ownerEmail">{t("ownerEmail")}</Label>
          <Input
            id="ownerEmail"
            type="email"
            name="ownerEmail"
            defaultValue={prefillLead?.email ?? ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="ownerName">{t("ownerName")}</Label>
          <Input
            id="ownerName"
            name="ownerName"
            defaultValue={prefillLead?.contactName ?? ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="billingEmail">{t("billingEmail")}</Label>
          <Input
            id="billingEmail"
            type="email"
            name="billingEmail"
            defaultValue={prefillLead?.email ?? ""}
            required
          />
        </div>
        <div>
          <Label htmlFor="seatCount">{t("seats")}</Label>
          <Input
            id="seatCount"
            name="seatCount"
            type="number"
            min={1}
            defaultValue={prefillLead?.seatTarget ?? 10}
          />
        </div>
        <div>
          <Label htmlFor="endsAt">{t("endsAt")}</Label>
          <DatePicker id="endsAt" name="endsAt" />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="notes">{t("notes")}</Label>
          <Textarea
            id="notes"
            name="notes"
            rows={3}
            defaultValue={prefillLead?.message ?? ""}
          />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="dark" size="lg">
            {t("activateSubmit")}
          </Button>
        </div>
      </form>
    </section>
  );

  return (
    <div className="space-y-12">
      <PanelHeader
        title={t("companies")}
        action={
          prefillLead ? null : (
            <a href="#activate" className={buttonClasses({ variant: "dark" })}>
              {t("activateSubmit")}
            </a>
          )
        }
      />

      {/* Opened from a request: its form is what the admin came for. */}
      {prefillLead ? activation : null}

      <section>
        <h2 className="font-display text-2xl">{t("corporateLeads")}</h2>
        <div className="mt-4">
          <PanelTable>
            <thead>
              <tr>
                <th>{t("companyName")}</th>
                <th className="max-md:hidden">{t("contact")}</th>
                <th className="max-sm:hidden">{t("seats")}</th>
                <th className="max-sm:hidden">{t("status")}</th>
                <th className="max-md:hidden">{t("createdAt")}</th>
                <th>{t("colAction")}</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <PanelTableEmpty colSpan={6}>{t("noLeads")}</PanelTableEmpty>
              ) : (
                leads.map((l) => (
                  <tr key={l.id}>
                    <td className="font-medium">
                      {l.companyName}
                      <p className="font-normal text-muted-foreground md:hidden">
                        {l.email}
                      </p>
                    </td>
                    <td className="max-md:hidden">
                      <p>{l.contactName}</p>
                      <p className="text-muted-foreground">{l.email}</p>
                    </td>
                    <td className="tabular-nums text-muted-foreground max-sm:hidden">
                      {l.seatTarget ?? "-"}
                    </td>
                    <td className="max-sm:hidden">
                      <Status muted={l.status !== "new"}>
                        {leadStatusLabels[l.status] ?? l.status}
                      </Status>
                    </td>
                    <td className="text-muted-foreground max-md:hidden">
                      {l.createdAt.toLocaleDateString(dateLocale)}
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        {l.status === "new" ? (
                          <form action={markLeadContacted}>
                            <input type="hidden" name="id" value={l.id} />
                            <Button type="submit" variant="secondary" size="sm">
                              {t("markContacted")}
                            </Button>
                          </form>
                        ) : null}
                        {l.status !== "converted" ? (
                          <Link
                            href={`${PATH}?lead=${l.id}`}
                            className={buttonClasses({
                              variant: "dark",
                              size: "sm",
                            })}
                          >
                            {t("activateFromLead")}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </PanelTable>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">{t("companyList")}</h2>
        <div className="mt-4 space-y-4">
          <PanelSearch
            action={PATH}
            query={query}
            label={t("searchCompanies")}
          />
          <div className={`${PANEL_SURFACE} text-sm`}>
            <div
              aria-hidden
              className={`${COMPANY_GRID} py-3 text-muted-foreground max-md:hidden`}
            >
              <span>{t("companyName")}</span>
              <span>{t("seats")}</span>
              <span>{t("status")}</span>
              <span>{t("endsAtShort")}</span>
              <span />
            </div>
            {companies.length === 0 ? (
              <p className="border-t border-border px-4 py-8 text-center text-muted-foreground">
                {query ? (
                  <NoResults
                    action={PATH}
                    message={t("noResults", { query })}
                    clearLabel={t("clearSearch")}
                  />
                ) : (
                  t("noCompanies")
                )}
              </p>
            ) : (
              companies.map((c) => (
                <details
                  key={c.organizationId}
                  className="group border-border md:border-t [&:not(:nth-child(2))]:border-t"
                >
                  <summary
                    className={`${COMPANY_GRID} cursor-pointer list-none rounded-11 py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/40 [&::-webkit-details-marker]:hidden`}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {c.organization.name}
                      </span>
                      <span className="block text-muted-foreground">
                        {c.organization.slug},{" "}
                        {formatBytes(storageUsages.get(c.organizationId) ?? 0)}{" "}
                        {t("storageUsed")}
                      </span>
                    </span>
                    <span className="tabular-nums max-md:row-start-2">
                      {c.organization._count.members} / {c.seatCount}
                      <span className="md:sr-only"> {t("seatsUsed")}</span>
                    </span>
                    <span className="max-md:col-start-2 max-md:row-start-1 max-md:justify-self-end">
                      <Status muted={!RUNNING.includes(c.subscriptionStatus)}>
                        {subStatusLabels[c.subscriptionStatus] ??
                          c.subscriptionStatus}
                      </Status>
                    </span>
                    <span className="tabular-nums text-muted-foreground max-md:hidden">
                      {c.subscriptionEndsAt?.toLocaleDateString(dateLocale) ??
                        "-"}
                    </span>
                    <span className="flex items-center justify-end gap-1.5 text-muted-foreground group-hover:text-foreground">
                      {t("edit")}
                      <svg
                        viewBox="0 0 20 20"
                        className="size-3.5 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M5 7.5 L10 12.5 L15 7.5" />
                      </svg>
                    </span>
                  </summary>

                  <div className="px-4 pb-5 pt-1">
                    <form
                      action={updateCompany}
                      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                    >
                      <input
                        type="hidden"
                        name="organizationId"
                        value={c.organizationId}
                      />
                      <div>
                        <Label htmlFor={`seats-${c.organizationId}`}>
                          {t("seats")}
                        </Label>
                        <Input
                          id={`seats-${c.organizationId}`}
                          name="seatCount"
                          type="number"
                          min={c.organization._count.members}
                          defaultValue={c.seatCount}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`status-${c.organizationId}`}>
                          {t("status")}
                        </Label>
                        <Select
                          id={`status-${c.organizationId}`}
                          name="subscriptionStatus"
                          defaultValue={c.subscriptionStatus}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {subStatusLabels[s]}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor={`ends-${c.organizationId}`}>
                          {t("endsAt")}
                        </Label>
                        <DatePicker
                          id={`ends-${c.organizationId}`}
                          name="endsAt"
                          defaultValue={toDateInput(c.subscriptionEndsAt)}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`billing-${c.organizationId}`}>
                          {t("billingEmail")}
                        </Label>
                        <Input
                          id={`billing-${c.organizationId}`}
                          name="billingEmail"
                          type="email"
                          defaultValue={c.billingEmail}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 xl:col-span-4">
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            name="selfServeContent"
                            defaultChecked={c.selfServeContent}
                            className="h-4 w-4 accent-foreground"
                          />
                          {t("selfServeContent")}
                        </label>
                        <Button type="submit" variant="secondary" size="sm">
                          {t("saveCompany")}
                        </Button>
                      </div>
                    </form>
                    <div className="mt-4 border-t border-border pt-4">
                      {c.subscriptionStatus === "expired" ? (
                        <form action={reactivateCompany}>
                          <input
                            type="hidden"
                            name="organizationId"
                            value={c.organizationId}
                          />
                          <Button type="submit" variant="secondary" size="sm">
                            {t("reactivate")}
                          </Button>
                        </form>
                      ) : (
                        <form action={deactivateCompany}>
                          <input
                            type="hidden"
                            name="organizationId"
                            value={c.organizationId}
                          />
                          <ConfirmButton
                            confirmText={t("deactivateConfirm", {
                              company: c.organization.name,
                            })}
                            className="text-red-600 underline-offset-4 hover:underline dark:text-red-400"
                          >
                            {t("deactivate")}
                          </ConfirmButton>
                        </form>
                      )}
                    </div>
                  </div>
                </details>
              ))
            )}
          </div>
        </div>
      </section>

      {prefillLead ? null : activation}
    </div>
  );
}
