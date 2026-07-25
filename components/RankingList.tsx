import type { RankingEntry } from "@/lib/types";
import { formatYen } from "@/lib/format";

export default function RankingList({
  title,
  entries,
  emptyLabel,
}: {
  title: string;
  entries: RankingEntry[];
  emptyLabel: string;
}) {
  const max = entries.length > 0 ? entries[0].amount : 0;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">
        {title}
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{emptyLabel}</p>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry, i) => (
            <li key={entry.key}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate text-[var(--text-primary)]">
                  <span className="mr-2 text-[var(--text-muted)]">
                    {i + 1}
                  </span>
                  {entry.label}
                </span>
                <span className="shrink-0 font-medium tabular-nums text-[var(--text-primary)]">
                  {formatYen(entry.amount)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--gridline)]">
                <div
                  className="h-full rounded-full bg-[var(--brand-navy)]"
                  style={{
                    width: max > 0 ? `${(entry.amount / max) * 100}%` : "0%",
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
