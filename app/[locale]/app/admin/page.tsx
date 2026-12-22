import { getTranslations, setRequestLocale } from "next-intl/server";
import { connection } from "next/server";

import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PendingLeads } from "@/components/admin/PendingLeads";
import { WeeklyCompletions } from "@/components/admin/WeeklyCompletions";
import { TitleCardArtwork } from "@/components/app/TitleCardArtwork";
import { Figures } from "@/components/panel/Figures";
import { PanelHeader } from "@/components/panel/PanelHeader";

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKS = 12;

async function loadStats() {
  // cacheComponents: reading the current time requires request-scoped data
  // access first — connection() marks this scope per-request.
  await connection();
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS);
  const [
    leads,
    pendingLeads,
    users,
    recentSignups,
    activeSubs,
    companies,
    seatAgg,
    publishedTitles,
    watchAgg,
    completedCount,
    totalProgress,
    weekRows,
    topTitles,
  ] = await Promise.all([
    prisma.corporateLead.findMany({
      where: { status: "new" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, companyName: true, seatTarget: true, createdAt: true },
    }),
    prisma.corporateLead.count({ where: { status: "new" } }),
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.individualSubscription.count({ where: { status: "active" } }),
    prisma.companyProfile.count({ where: { subscriptionStatus: "active" } }),
    prisma.companyProfile.aggregate({
      _sum: { seatCount: true },
      where: { subscriptionStatus: "active" },
    }),
    prisma.title.count({ where: { published: true } }),
    prisma.progress.aggregate({ _sum: { positionSec: true } }),
    prisma.progress.count({ where: { completedAt: { not: null } } }),
    prisma.progress.count(),
    // Weeks start on Monday, UTC. Counted in Postgres instead of loading rows.
    prisma.$queryRaw<Array<{ ago: number; count: number }>>`
      SELECT
        ((date_trunc('week', now() AT TIME ZONE 'UTC')::date
          - date_trunc('week', "completedAt")::date) / 7)::int AS ago,
        COUNT(*)::int AS count
      FROM "Progress"
      WHERE "completedAt" >= date_trunc('week', now() AT TIME ZONE 'UTC')
        - ${WEEKS - 1}::int * interval '1 week'
      GROUP BY 1
    `,
    // Top titles by unique viewers — aggregated in Postgres (distinct-count,
    // sort, limit) instead of loading every Progress row into memory.
    prisma.$queryRaw<
      Array<{
        id: string;
        title: string;
        heroImageUrl: string | null;
        viewers: number;
      }>
    >`
      SELECT t.id, t.title, t."heroImageUrl",
        COUNT(DISTINCT p."userId")::int AS viewers
      FROM "Title" t
      JOIN "Episode" e ON e."titleId" = t.id
      JOIN "Progress" p ON p."episodeId" = e.id
      WHERE t.published = true
      GROUP BY t.id, t.title, t."heroImageUrl"
      ORDER BY viewers DESC, t.title
      LIMIT 3
    `,
  ]);

  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const monday = today - ((now.getUTCDay() + 6) % 7) * DAY_MS;
  const countByAge = new Map(weekRows.map((r) => [r.ago, r.count]));
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const ago = WEEKS - 1 - i;
    return {
      start: new Date(monday - ago * 7 * DAY_MS),
      count: countByAge.get(ago) ?? 0,
    };
  });

  return {
    now,
    leads,
    pendingLeads,
    users,
    recentSignups,
    activeSubs,
    companies,
    seats: seatAgg._sum.seatCount ?? 0,
    publishedTitles,
    watchHours: Math.round((watchAgg._sum.positionSec ?? 0) / 3600),
    completedCount,
    completionRate: totalProgress > 0 ? completedCount / totalProgress : 0,
    weeks,
    topTitles,
  };
}

export default async function AdminDashboard({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireRole(["admin"]);
  const [t, stats] = await Promise.all([getTranslations("admin"), loadStats()]);
  const dateLocale =
    locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";
  const number = new Intl.NumberFormat(dateLocale);
  const percent = new Intl.NumberFormat(dateLocale, { style: "percent" });

  return (
    <div>
      <PanelHeader title={t("dashboard")} />

      <div className="mt-6">
        <PendingLeads
          leads={stats.leads}
          total={stats.pendingLeads}
          now={stats.now}
          dateLocale={dateLocale}
        />
      </div>

      <div className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
        <WeeklyCompletions weeks={stats.weeks} dateLocale={dateLocale} />
        <section>
          <h2 className="font-display text-2xl">{t("platform")}</h2>
          <Figures
            className="mt-3"
            items={[
              {
                label: t("users"),
                value: number.format(stats.users),
                note:
                  stats.recentSignups > 0
                    ? t("recentSignups", { count: stats.recentSignups })
                    : undefined,
              },
              {
                label: t("activeIndividual"),
                value: number.format(stats.activeSubs),
              },
              {
                label: t("companiesAndSeats"),
                value: `${number.format(stats.companies)} / ${number.format(stats.seats)}`,
              },
              {
                label: t("publishedContent"),
                value: number.format(stats.publishedTitles),
              },
              {
                label: t("watchHours"),
                value: number.format(stats.watchHours),
              },
              {
                label: t("completionRate"),
                value: percent.format(stats.completionRate),
                note: t("completedNote", { count: stats.completedCount }),
              },
            ]}
          />
        </section>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl">{t("topTitles")}</h2>
        {stats.topTitles.length === 0 ? (
          <p className="mt-4 text-muted-foreground">{t("noViewsYet")}</p>
        ) : (
          <ol className="mt-4 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {stats.topTitles.map((title, i) => (
              <li key={title.id}>
                <Link
                  href={`/app/editor/titles/${title.id}`}
                  className="group block rounded-11 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-11 bg-muted">
                    <TitleCardArtwork
                      src={title.heroImageUrl}
                      alt=""
                      index={i}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl leading-tight underline-offset-4 group-hover:underline">
                    {title.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("viewerCount", { count: title.viewers })}
                  </p>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
