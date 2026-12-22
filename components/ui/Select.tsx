import type { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const SIZES = {
  md: { select: "h-11 pl-3 pr-10 text-sm", arrow: "right-3 size-4" },
  sm: { select: "h-9 pl-3 pr-9 text-sm", arrow: "right-3 size-3.5" },
  xs: { select: "h-8 pl-2.5 pr-8 text-xs", arrow: "right-2.5 size-3.5" },
};

export type SelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> & { size?: keyof typeof SIZES };

/**
 * Native select with our own arrow: browsers glue theirs to the right edge and
 * ignore the padding. `className` goes to the wrapper.
 */
export function Select({
  size = "md",
  className,
  children,
  ...props
}: SelectProps) {
  return (
    <span className={cn("relative block", className)}>
      <select
        // An uncontrolled select ignores a new defaultValue after mount, and
        // React resets forms to the old one after an action. The remount makes
        // it show the saved value.
        key={String(props.defaultValue)}
        className={cn(
          "w-full appearance-none rounded-11 border border-border bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 disabled:opacity-60",
          SIZES[size].select,
        )}
        {...props}
      >
        {children}
      </select>
      <svg
        viewBox="0 0 20 20"
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
          SIZES[size].arrow,
        )}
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
  );
}
