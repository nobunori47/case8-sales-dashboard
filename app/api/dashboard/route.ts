import { NextResponse } from "next/server";
import { buildDashboardSummary, monthOf } from "@/lib/kpi";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { SalesTransaction } from "@/lib/types";

export async function GET(request: Request) {
  const supabase = getSupabaseServerClient();
  const { searchParams } = new URL(request.url);
  const requestedMonth = searchParams.get("month");

  const { data, error } = await supabase
    .from("sales_transactions")
    .select("*")
    .order("transaction_date", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const transactions = (data ?? []) as SalesTransaction[];

  if (transactions.length === 0) {
    return NextResponse.json({
      availableMonths: [],
      month: null,
      revenue: { current: 0, previousMonthChangePercent: null },
      grossProfit: { current: 0, previousMonthChangePercent: null },
      repeatRate: { current: 0, previousMonthChangePercent: null },
      monthlyTrend: [],
      categoryRanking: [],
      skuTop10: [],
    });
  }

  const latestMonth = [...new Set(transactions.map((t) => monthOf(t.transaction_date)))].sort(
    (a, b) => b.localeCompare(a)
  )[0];

  const targetMonth = requestedMonth ?? latestMonth;
  const summary = buildDashboardSummary(transactions, targetMonth);

  return NextResponse.json(summary);
}
