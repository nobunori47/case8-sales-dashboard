"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyTrendPoint } from "@/lib/types";
import { formatYen } from "@/lib/format";

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 shadow-md">
      <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
      {payload.map((entry) => (
        <p
          key={entry.name}
          className="mt-1 flex items-center gap-2 text-sm text-[var(--text-primary)]"
        >
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.name}: {formatYen(entry.value)}
        </p>
      ))}
    </div>
  );
}

export default function TrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          月次推移
        </h2>
        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--series-revenue)]" />
            売上
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--series-profit)]" />
            粗利
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid
            vertical={false}
            stroke="var(--gridline)"
            strokeDasharray="0"
          />
          <XAxis
            dataKey="month"
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            axisLine={{ stroke: "var(--baseline)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `¥${(v / 1000).toLocaleString()}k`}
            width={64}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ display: "none" }} />
          <Area
            type="monotone"
            dataKey="revenue"
            name="売上"
            stroke="var(--series-revenue)"
            strokeWidth={2}
            fill="var(--series-revenue)"
            fillOpacity={0.1}
            dot={{ r: 4, fill: "var(--series-revenue)" }}
          />
          <Line
            type="monotone"
            dataKey="grossProfit"
            name="粗利"
            stroke="var(--series-profit)"
            strokeWidth={2}
            dot={{ r: 4, fill: "var(--series-profit)" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
