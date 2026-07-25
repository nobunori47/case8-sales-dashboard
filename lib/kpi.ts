import type {
  DashboardSummary,
  KpiValue,
  MonthlyTrendPoint,
  RankingEntry,
  SalesTransaction,
} from "./types";

export function monthOf(transactionDate: string): string {
  return transactionDate.slice(0, 7);
}

export function previousMonthOf(month: string): string {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, m - 1, 1));
  date.setUTCMonth(date.getUTCMonth() - 1);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}`;
}

function lineAmount(t: SalesTransaction): number {
  return t.quantity * t.unit_price - t.discount;
}

function lineCost(t: SalesTransaction): number {
  return t.quantity * t.cost;
}

export function calcRevenue(transactions: SalesTransaction[]): number {
  return transactions.reduce((sum, t) => sum + lineAmount(t), 0);
}

export function calcGrossProfit(transactions: SalesTransaction[]): number {
  const revenue = calcRevenue(transactions);
  const totalCost = transactions.reduce((sum, t) => sum + lineCost(t), 0);
  return revenue - totalCost;
}

export function calcRepeatRate(transactions: SalesTransaction[]): number {
  const ordersByCustomer = new Map<string, Set<string>>();
  for (const t of transactions) {
    const orders = ordersByCustomer.get(t.customer_id) ?? new Set<string>();
    orders.add(t.order_id);
    ordersByCustomer.set(t.customer_id, orders);
  }

  const uniqueCustomers = ordersByCustomer.size;
  if (uniqueCustomers === 0) return 0;

  const repeatCustomers = [...ordersByCustomer.values()].filter(
    (orders) => orders.size >= 2
  ).length;

  return (repeatCustomers / uniqueCustomers) * 100;
}

export function percentChange(
  current: number,
  previous: number
): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function buildKpiValue(
  currentTransactions: SalesTransaction[],
  previousTransactions: SalesTransaction[],
  metric: (transactions: SalesTransaction[]) => number
): KpiValue {
  const current = metric(currentTransactions);
  const previous = metric(previousTransactions);
  return {
    current,
    previousMonthChangePercent: percentChange(current, previous),
  };
}

export function categoryRanking(
  transactions: SalesTransaction[]
): RankingEntry[] {
  const totals = new Map<string, number>();
  for (const t of transactions) {
    totals.set(t.category, (totals.get(t.category) ?? 0) + lineAmount(t));
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ key: category, label: category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function skuTop10(transactions: SalesTransaction[]): RankingEntry[] {
  const totals = new Map<string, { amount: number; label: string }>();
  for (const t of transactions) {
    const entry = totals.get(t.sku) ?? { amount: 0, label: t.product_name };
    entry.amount += lineAmount(t);
    totals.set(t.sku, entry);
  }
  return [...totals.entries()]
    .map(([sku, { amount, label }]) => ({ key: sku, label, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);
}

export function monthlyTrend(
  transactions: SalesTransaction[]
): MonthlyTrendPoint[] {
  const byMonth = new Map<string, SalesTransaction[]>();
  for (const t of transactions) {
    const month = monthOf(t.transaction_date);
    const list = byMonth.get(month) ?? [];
    list.push(t);
    byMonth.set(month, list);
  }
  return [...byMonth.entries()]
    .map(([month, monthTransactions]) => ({
      month,
      revenue: calcRevenue(monthTransactions),
      grossProfit: calcGrossProfit(monthTransactions),
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export function buildDashboardSummary(
  allTransactions: SalesTransaction[],
  targetMonth: string
): DashboardSummary {
  const availableMonths = [
    ...new Set(allTransactions.map((t) => monthOf(t.transaction_date))),
  ].sort((a, b) => b.localeCompare(a));

  const previousMonth = previousMonthOf(targetMonth);
  const currentTransactions = allTransactions.filter(
    (t) => monthOf(t.transaction_date) === targetMonth
  );
  const previousTransactions = allTransactions.filter(
    (t) => monthOf(t.transaction_date) === previousMonth
  );

  return {
    availableMonths,
    month: targetMonth,
    revenue: buildKpiValue(
      currentTransactions,
      previousTransactions,
      calcRevenue
    ),
    grossProfit: buildKpiValue(
      currentTransactions,
      previousTransactions,
      calcGrossProfit
    ),
    repeatRate: buildKpiValue(
      currentTransactions,
      previousTransactions,
      calcRepeatRate
    ),
    monthlyTrend: monthlyTrend(allTransactions),
    categoryRanking: categoryRanking(currentTransactions),
    skuTop10: skuTop10(currentTransactions),
  };
}
