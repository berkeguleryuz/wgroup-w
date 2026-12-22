import { getTranslations, setRequestLocale } from "next-intl/server";
import type Stripe from "stripe";

import type { Locale } from "@/lib/i18n/routing";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  stripe,
  STRIPE_AUTOMATIC_TAX,
  STRIPE_BANK_TRANSFER,
  STRIPE_PRICE_CORP_SMALL,
  STRIPE_PRICE_CORP_LARGE,
} from "@/lib/stripe";
import { createCompanyInvoice } from "./actions";
import { PanelHeader } from "@/components/panel/PanelHeader";
import { PanelTable, PanelTableEmpty } from "@/components/panel/PanelTable";
import { Status } from "@/components/panel/Status";
import { PANEL_SURFACE } from "@/components/panel/surface";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

// Company subscription states; anything not listed has ended.
const RUNNING = ["active", "grace", "pending"];

export default async function AdminBillingPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["admin"]);
  const [t, companies] = await Promise.all([
    getTranslations("admin"),
    prisma.companyProfile.findMany({
      orderBy: { updatedAt: "desc" },
      take: 100,
      include: { organization: { select: { name: true, slug: true } } },
    }),
  ]);
  const dateLocale =
    locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";

  // Recent Stripe invoices, mapped back to companies via stripeCustomerId.
  let invoices: Stripe.Invoice[] = [];
  if (stripe) {
    try {
      invoices = (await stripe.invoices.list({ limit: 30 })).data;
    } catch {
      // Surfaced via the infra card (key invalid / network) — page still renders.
    }
  }
  const companyByCustomer = new Map(
    companies
      .filter((c) => c.stripeCustomerId)
      .map((c) => [c.stripeCustomerId as string, c.organization.name]),
  );

  const statusLabels: Record<string, string> = {
    pending: t("subStatusPending"),
    active: t("subStatusActive"),
    grace: t("subStatusGrace"),
    expired: t("subStatusExpired"),
  };

  const infra = [
    { label: t("billingInfraStripeKey"), on: Boolean(stripe) },
    {
      label: t("billingInfraCorpPrices"),
      on: Boolean(STRIPE_PRICE_CORP_SMALL && STRIPE_PRICE_CORP_LARGE),
    },
    { label: t("billingInfraTax"), on: STRIPE_AUTOMATIC_TAX },
    { label: t("billingInfraBankTransfer"), on: STRIPE_BANK_TRANSFER },
  ];

  return (
    <div className="space-y-12">
      <PanelHeader
        title={t("billingHeading")}
        action={
          <a
            href="#create-invoice"
            className={buttonClasses({ variant: "dark" })}
          >
            {t("invoiceCreateSubmit")}
          </a>
        }
      />

      {/* Recent Stripe invoices */}
      <section>
        <h2 className="font-display text-2xl">{t("recentInvoices")}</h2>
        <div className="mt-4">
          <PanelTable>
            <thead>
              <tr>
                <th>{t("invoiceNumber")}</th>
                <th>{t("companyName")}</th>
                <th>{t("invoiceTotal")}</th>
                <th>{t("status")}</th>
                <th>{t("createdAt")}</th>
                <th>{t("colAction")}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <PanelTableEmpty colSpan={6}>{t("noInvoices")}</PanelTableEmpty>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="font-medium">
                      {inv.number ?? inv.id}
                    </td>
                    <td>
                      {companyByCustomer.get(String(inv.customer)) ??
                        inv.customer_email ??
                        "—"}
                    </td>
                    <td className="whitespace-nowrap tabular-nums">
                      {(inv.total / 100).toLocaleString(dateLocale, {
                        style: "currency",
                        currency: inv.currency.toUpperCase(),
                      })}
                    </td>
                    <td>
                      <Status
                        muted={inv.status === "void" || inv.status === "draft"}
                      >
                        {inv.status}
                      </Status>
                    </td>
                    <td>
                      {new Date(inv.created * 1000).toLocaleDateString(
                        dateLocale,
                      )}
                    </td>
                    <td>
                      {inv.hosted_invoice_url ? (
                        <a
                          href={inv.hosted_invoice_url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline underline-offset-4 hover:opacity-80"
                        >
                          {t("invoiceOpen")}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </PanelTable>
        </div>
      </section>

      {/* Per-company payment infrastructure */}
      <section>
        <h2 className="font-display text-2xl">{t("billingCompanies")}</h2>
        <div className="mt-4">
          <PanelTable>
            <thead>
              <tr>
                <th>{t("companyName")}</th>
                <th>{t("billingInfraCol")}</th>
                <th>{t("status")}</th>
                <th className="max-md:hidden">{t("billingEmail")}</th>
                <th className="max-sm:hidden">{t("endsAt")}</th>
              </tr>
            </thead>
            <tbody>
              {companies.length === 0 ? (
                <PanelTableEmpty colSpan={5}>{t("noCompanies")}</PanelTableEmpty>
              ) : (
                companies.map((c) => {
                  const viaStripe = Boolean(c.stripeSubscriptionId);
                  return (
                    <tr key={c.organizationId}>
                      <td className="font-medium">
                        {c.organization.name}
                        <p className="font-normal text-muted-foreground">
                          {c.organization.slug}
                        </p>
                      </td>
                      <td>
                        {viaStripe
                          ? t("billingViaStripe")
                          : t("billingViaManual")}
                        {!viaStripe && c.stripeCustomerId ? (
                          <p className="text-muted-foreground">
                            {t("billingHasStripeCustomer")}
                          </p>
                        ) : null}
                      </td>
                      <td>
                        <Status muted={!RUNNING.includes(c.subscriptionStatus)}>
                          {statusLabels[c.subscriptionStatus] ??
                            c.subscriptionStatus}
                        </Status>
                      </td>
                      <td className="text-muted-foreground max-md:hidden">
                        {c.billingEmail}
                      </td>
                      <td className="whitespace-nowrap text-muted-foreground max-sm:hidden">
                        {c.subscriptionEndsAt
                          ? c.subscriptionEndsAt.toLocaleDateString(dateLocale)
                          : "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </PanelTable>
        </div>
      </section>

      {/* Manual B2B → Stripe invoice (bank transfer / card, no auto-email) */}
      <section id="create-invoice" className="scroll-mt-24">
        <h2 className="font-display text-2xl">{t("billingCreateInvoice")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {t("billingCreateInvoiceHint")}
        </p>
        <form
          action={createCompanyInvoice}
          className={`${PANEL_SURFACE} mt-4 grid gap-4 p-5 md:grid-cols-2 md:p-6`}
        >
          <div>
            <Label htmlFor="inv-org">{t("companyName")}</Label>
            <Select
              id="inv-org"
              name="organizationId"
              required
            >
              <option value="">—</option>
              {companies.map((c) => (
                <option key={c.organizationId} value={c.organizationId}>
                  {c.organization.name}
                  {c.stripeSubscriptionId ? " (Stripe)" : ""}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="inv-desc">{t("invoiceDescription")}</Label>
            <Input id="inv-desc" name="description" required />
          </div>
          <div>
            <Label htmlFor="inv-amount">{t("invoiceAmountNet")}</Label>
            <Input
              id="inv-amount"
              name="amountEur"
              required
              inputMode="decimal"
              placeholder="1200.00"
            />
          </div>
          <div>
            <Label htmlFor="inv-due">{t("invoiceDueDays")}</Label>
            <Input
              id="inv-due"
              name="dueDays"
              type="number"
              min={1}
              defaultValue={14}
            />
          </div>
          <div>
            <Label htmlFor="inv-vat">{t("invoiceVatId")}</Label>
            <Input id="inv-vat" name="vatId" placeholder="DE123456789" />
          </div>
          <div>
            <Label htmlFor="inv-country">{t("invoiceCountry")}</Label>
            <Input
              id="inv-country"
              name="country"
              placeholder="DE"
              maxLength={2}
            />
          </div>
          <div>
            <Label htmlFor="inv-line1">{t("invoiceAddress")}</Label>
            <Input id="inv-line1" name="line1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-postal">{t("invoicePostal")}</Label>
              <Input id="inv-postal" name="postalCode" />
            </div>
            <div>
              <Label htmlFor="inv-city">{t("invoiceCity")}</Label>
              <Input id="inv-city" name="city" />
            </div>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="dark">
              {t("invoiceCreateSubmit")}
            </Button>
          </div>
        </form>
      </section>

      {/* Payment-infrastructure auto-detection */}
      <section>
        <h2 className="font-display text-2xl">{t("billingInfra")}</h2>
        <ul className="mt-3 grid gap-x-12 md:grid-cols-2">
          {infra.map((i) => (
            <li
              key={i.label}
              className="flex items-center justify-between gap-6 border-b border-border py-3"
            >
              {i.label}
              <Status muted={!i.on}>
                {i.on ? t("billingOn") : t("billingOff")}
              </Status>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
