export function formatYen(value: number): string {
  return `¥${Math.round(value).toLocaleString("ja-JP")}`;
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function formatDelta(value: number | null, unit: "percent" | "point" = "percent"): string {
  if (value === null) return "前月データなし";
  const sign = value > 0 ? "+" : "";
  const suffix = unit === "point" ? "pt" : "%";
  return `前月比 ${sign}${value.toFixed(1)}${suffix}`;
}
