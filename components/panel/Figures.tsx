export type Figure = { label: string; value: string; note?: string };

/** Label on the left, number on the right, one line each. */
export function Figures({
  items,
  className = "",
}: {
  items: Figure[];
  className?: string;
}) {
  return (
    <dl className={className}>
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center justify-between gap-6 border-b border-border py-3"
        >
          <dt>
            {item.label}
            {item.note ? (
              <span className="block text-sm text-muted-foreground">
                {item.note}
              </span>
            ) : null}
          </dt>
          <dd className="whitespace-nowrap font-display text-2xl leading-none tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
