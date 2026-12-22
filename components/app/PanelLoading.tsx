/** Loading state for panel pages: a heading above a table, form or card. */
export function PanelLoading() {
  return (
    <div className="space-y-8">
      <div className="h-12 w-64 max-w-full animate-pulse rounded-11 bg-muted" />
      <div className="h-80 animate-pulse rounded-11 bg-muted" />
    </div>
  );
}
