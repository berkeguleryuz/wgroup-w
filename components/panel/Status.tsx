import type { ReactNode } from "react";

/**
 * A state in a table, as a plain word: no colored dots, icons or badges.
 * `muted` is for states that are over or switched off.
 */
export function Status({
  muted = false,
  children,
}: {
  muted?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={`whitespace-nowrap ${muted ? "text-muted-foreground" : ""}`}
    >
      {children}
    </span>
  );
}
