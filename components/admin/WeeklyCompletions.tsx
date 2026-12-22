import { getTranslations } from "next-intl/server";

/**
 * Episodes finished per week, oldest first; the last bar is the running week.
 * Watched hours cannot be charted: Progress keeps only the latest position and
 * no history, while `completedAt` is a real date.
 */
export async function WeeklyCompletions({
  weeks,
  dateLocale,
}: {
  weeks: { start: Date; count: number }[];
  dateLocale: string;
}) {
  const t = await getTranslations("admin");
  const highest = Math.max(...weeks.map((w) => w.count));
  const peak = weeks.findIndex((w) => w.count === highest);
  // Never let one or two episodes fill the whole height.
  const top = Math.max(5, highest);
  const last = weeks.length - 1;
  const date = new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

  return (
    <section>
      <h2 className="font-display text-2xl">{t("weeklyHeading")}</h2>
      <div aria-hidden className="mt-12">
        <div className="flex h-44 items-end gap-1.5 border-b border-border">
          {weeks.map((week, i) => (
            <div
              key={week.start.toISOString()}
              className="group relative flex h-full flex-1 items-end"
            >
              <div
                className={`relative w-full rounded-t-[4px] transition-opacity group-hover:opacity-80 ${
                  i === last
                    ? "bg-foreground dark:bg-primary"
                    : "bg-[color-mix(in_oklab,var(--primary)_86%,var(--foreground))] dark:bg-primary/40"
                }`}
                style={{ height: `${(week.count / top) * 100}%` }}
              >
                {week.count > 0 && (i === last || i === peak) ? (
                  <span className="absolute inset-x-0 bottom-full pb-1 text-center text-sm tabular-nums group-hover:invisible">
                    {week.count}
                  </span>
                ) : null}
              </div>
              <div
                style={{ bottom: `${(week.count / top) * 100}%` }}
                className={`pointer-events-none absolute z-10 mb-1 hidden whitespace-nowrap rounded-11 bg-foreground px-3 py-2 text-xs text-background group-hover:block ${
                  i < 3
                    ? "left-0"
                    : i > last - 3
                      ? "right-0"
                      : "left-1/2 -translate-x-1/2"
                }`}
              >
                <span className="block font-medium">
                  {t("weekEpisodes", { count: week.count })}
                </span>
                {t("weekOf", { date: date.format(week.start) })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{date.format(weeks[0].start)}</span>
          <span>{date.format(weeks[last].start)}</span>
        </div>
      </div>
      <p className="mt-3 text-muted-foreground">
        {t("weeklySentence", {
          current: weeks[last].count,
          previous: weeks[last - 1].count,
        })}
      </p>
      <table className="sr-only">
        <caption>{t("weeklyHeading")}</caption>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.start.toISOString()}>
              <th scope="row">
                {t("weekOf", { date: date.format(week.start) })}
              </th>
              <td>{t("weekEpisodes", { count: week.count })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
