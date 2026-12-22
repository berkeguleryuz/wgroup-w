import Form from "next/form";

import { Link } from "@/lib/i18n/navigation";

/** Search field of a list page: Enter puts the text in `?q=`. */
export function PanelSearch({
  action,
  query,
  label,
}: {
  action: string;
  query: string;
  label: string;
}) {
  return (
    <Form action={action} role="search">
      <input
        // Uncontrolled, so it needs a remount to follow the URL.
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        placeholder={label}
        aria-label={label}
        className="h-[46px] w-full rounded-11 border border-border bg-near-white px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 dark:bg-muted"
      />
    </Form>
  );
}

/** What a list shows when nothing matches the search. */
export function NoResults({
  action,
  message,
  clearLabel,
}: {
  action: string;
  message: string;
  clearLabel: string;
}) {
  return (
    <>
      {message}{" "}
      <Link
        href={action}
        className="text-foreground underline underline-offset-4"
      >
        {clearLabel}
      </Link>
    </>
  );
}

/** `?q=` as typed by the user: trimmed, and short enough for a query. */
export function readQuery(q: string | string[] | undefined): string {
  return (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? "";
}
