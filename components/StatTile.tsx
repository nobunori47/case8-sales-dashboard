import type { ReactNode } from "react";

interface StatTileProps {
  label: string;
  value: string;
  deltaLabel: string;
  deltaDirection: "up" | "down" | "flat";
  icon: ReactNode;
  emphasis?: "primary" | "secondary";
}

export default function StatTile({
  label,
  value,
  deltaLabel,
  deltaDirection,
  icon,
  emphasis = "secondary",
}: StatTileProps) {
  const deltaColor =
    deltaDirection === "up"
      ? "text-[var(--delta-good)] bg-[var(--delta-good)]/10"
      : deltaDirection === "down"
        ? "text-[var(--delta-bad)] bg-[var(--delta-bad)]/10"
        : "text-[var(--text-muted)] bg-[var(--text-muted)]/10";

  const isPrimary = emphasis === "primary";

  return (
    <div
      className={`rounded-2xl border bg-[var(--surface-1)] shadow-sm ${
        isPrimary
          ? "border-[var(--brand-navy)]/20 p-7 ring-1 ring-[var(--brand-navy)]/10"
          : "border-[var(--border)] p-6"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-navy)]/10 text-[var(--brand-navy)]">
          {icon}
        </span>
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </p>
      </div>
      <p
        className={`mt-4 font-semibold tracking-tight text-[var(--text-primary)] tabular-nums ${
          isPrimary ? "text-5xl" : "text-3xl"
        }`}
      >
        {value}
      </p>
      <span
        className={`mt-4 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${deltaColor}`}
      >
        {deltaLabel}
      </span>
    </div>
  );
}
