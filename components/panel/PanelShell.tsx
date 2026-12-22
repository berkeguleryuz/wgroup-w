import type { ReactNode } from "react";

import { Link } from "@/lib/i18n/navigation";

/**
 * Frame for the staff panels (admin and editor): menu on the left, page on the
 * right. Below `lg` the menu becomes one scrolling row above the page.
 */
export function PanelShell({
  nav,
  viewerLabel,
  children,
}: {
  nav: ReactNode;
  viewerLabel: string;
  children: ReactNode;
}) {
  return (
    // Reaches over the padding of the app's <main> to lay an even page color
    // over the viewer side's white-to-cream gradient, so the white sheets stand
    // out. The layout must not look for the panel with `:has()` instead: Next
    // keeps the last page mounted but hidden, and it would still match.
    // The dark theme's own border is too close to the sheets to see.
    <div className="-mx-4 -mb-16 -mt-[104px] min-h-dvh bg-background px-4 pb-16 pt-[104px] md:-mx-6 md:px-6 lg:-mx-8 lg:grid lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-x-12 lg:px-8 dark:[--border:color-mix(in_srgb,var(--foreground)_16%,transparent)]">
      {/* Pulled left by the links' own padding, so their text lines up with
          the logo in the top bar. */}
      <aside className="-mt-5 mb-8 lg:sticky lg:top-[104px] lg:-ml-3 lg:mb-0 lg:mt-0 lg:flex lg:h-[calc(100dvh-128px)] lg:flex-col lg:self-start lg:overflow-y-auto">
        {nav}
        <Link
          href="/app"
          className="mt-auto hidden rounded-11 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground lg:block"
        >
          {viewerLabel}
        </Link>
      </aside>
      <div className="min-w-0 max-w-[1296px] text-[15px]">{children}</div>
    </div>
  );
}
