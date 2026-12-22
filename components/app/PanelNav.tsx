"use client";

import { useEffect, useRef } from "react";

import { Link, usePathname } from "@/lib/i18n/navigation";

export type PanelNavItem = {
  href: string;
  label: string;
  /** Only highlight on an exact path match (panel root items). */
  exact?: boolean;
  /** One more path, matched exactly, that belongs to this item. */
  also?: string;
};

/**
 * Menu of the staff panels (admin / editor). Highlights the current section;
 * sub-pages (e.g. /app/editor/titles/<id>) keep their parent item active.
 */
export function PanelNav({
  items,
  label,
}: {
  items: PanelNavItem[];
  label: string;
}) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);

  // On small screens the menu is one scrolling row: bring the current item in.
  useEffect(() => {
    const row = list.current;
    const current = row?.querySelector<HTMLElement>("[aria-current]");
    if (!row || !current) return;
    row.scrollLeft =
      current.offsetLeft - (row.clientWidth - current.clientWidth) / 2;
  }, [pathname]);

  return (
    <nav aria-label={label}>
      <ul
        ref={list}
        className="relative -mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-6 md:px-6 lg:mx-0 lg:grid lg:gap-0.5 lg:px-0"
      >
        {items.map((item) => {
          const active =
            pathname === item.href ||
            pathname === item.also ||
            (!item.exact && pathname.startsWith(`${item.href}/`));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-11 px-3 py-2.5 text-[15px] leading-snug transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/40 ${
                  active
                    ? "bg-primary font-medium text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Holds the menu's place while the role is being read. */
export function PanelNavSkeleton() {
  return (
    <div aria-hidden className="flex gap-1 lg:grid lg:gap-0.5">
      {[72, 60, 84, 66, 78].map((width) => (
        <div key={width} className="flex h-[41px] items-center px-3">
          <div
            className="h-3 animate-pulse rounded-full bg-muted"
            style={{ width }}
          />
        </div>
      ))}
    </div>
  );
}
