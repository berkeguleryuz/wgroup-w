import { getTranslations } from "next-intl/server";

import { markLeadContacted } from "@/app/[locale]/app/admin/companies/actions";
import { Link } from "@/lib/i18n/navigation";

export type PendingLead = {
  id: string;
  companyName: string;
  seatTarget: number | null;
  createdAt: Date;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", "4 days ago"; a plain date once it is a month old. */
function age(date: Date, now: Date, dateLocale: string) {
  const day = (d: Date) => Math.floor(d.getTime() / DAY_MS);
  const days = day(now) - day(date);
  if (days > 30) return date.toLocaleDateString(dateLocale);
  const text = new Intl.RelativeTimeFormat(dateLocale, {
    numeric: "auto",
  }).format(-days, "day");
  return text.charAt(0).toLocaleUpperCase(dateLocale) + text.slice(1);
}

// The sheet is beige in both themes, so everything on it uses the ink that
// belongs to beige instead of the theme's own text and button colors.
const button =
  "inline-flex h-11 items-center justify-center rounded-11 px-5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/50 focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

/** Company requests nobody has answered yet: the first thing on the dashboard. */
export async function PendingLeads({
  leads,
  total,
  now,
  dateLocale,
}: {
  /** Oldest of the unanswered requests are cut off when there are many. */
  leads: PendingLead[];
  total: number;
  now: Date;
  dateLocale: string;
}) {
  const t = await getTranslations("admin");
  if (total === 0) {
    return <p className="text-muted-foreground">{t("leadsNone")}</p>;
  }

  return (
    <section className="rounded-11 bg-primary px-5 pb-3 pt-6 text-primary-foreground md:px-7">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-display text-2xl">
          {t("leadsWaiting", { count: total })}
        </h2>
        {total > leads.length ? (
          <Link
            href="/app/admin/companies"
            className="text-sm underline underline-offset-4"
          >
            {t("leadsAll")}
          </Link>
        ) : null}
      </div>
      <ul>
        {leads.map((lead) => (
          <li
            key={lead.id}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-t border-primary-foreground/15 py-3.5 md:grid-cols-[minmax(0,1fr)_7rem_7rem_auto]"
          >
            <span className="font-semibold">{lead.companyName}</span>
            <span className="tabular-nums max-md:row-start-2 max-md:text-sm">
              {lead.seatTarget
                ? t("corporateSeats", { count: lead.seatTarget })
                : null}
            </span>
            <span className="max-md:text-sm">
              {age(lead.createdAt, now, dateLocale)}
            </span>
            <div className="flex gap-2.5 max-md:col-span-2 max-md:mt-2">
              <form action={markLeadContacted}>
                <input type="hidden" name="id" value={lead.id} />
                <input type="hidden" name="from" value="dashboard" />
                <button
                  type="submit"
                  className={`${button} border border-primary-foreground/30 hover:bg-primary-foreground/10`}
                >
                  {t("markContacted")}
                </button>
              </form>
              <Link
                href={`/app/admin/companies?lead=${lead.id}`}
                className={`${button} bg-primary-foreground text-primary hover:bg-primary-foreground/85`}
              >
                {t("activateFromLead")}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
