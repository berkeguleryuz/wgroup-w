import type { ReactNode } from "react";

import { PANEL_SURFACE } from "@/components/panel/surface";
import { cn } from "@/lib/utils";

/** The one table style of the panels. Wide tables scroll inside their sheet. */
export function PanelTable({ children }: { children: ReactNode }) {
  return (
    <div className={cn(PANEL_SURFACE, "overflow-x-auto")}>
      <table className="w-full text-sm [&_tbody_tr]:border-t [&_tbody_tr]:border-border [&_td]:px-4 [&_td]:py-3.5 [&_th]:whitespace-nowrap [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:font-normal [&_th]:text-muted-foreground">
        {children}
      </table>
    </div>
  );
}

export function PanelTableEmpty({
  colSpan,
  children,
}: {
  colSpan: number;
  children: ReactNode;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="text-center text-muted-foreground">
        <span className="block py-6">{children}</span>
      </td>
    </tr>
  );
}
