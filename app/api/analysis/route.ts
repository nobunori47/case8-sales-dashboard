import { NextResponse } from "next/server";
import { AI_ANALYSIS_SCHEMA, getAnthropicClient } from "@/lib/anthropic";
import { parseAiAnalysisResponse } from "@/lib/analysis";
import { buildDashboardSummary } from "@/lib/kpi";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { SalesTransaction } from "@/lib/types";

export async function GET(request: Request) {
  const supabase = getSupabaseServerClient();
  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month");

  if (!month) {
    return NextResponse.json({ error: "month is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("ai_analyses")
    .select("*")
    .eq("period_month", `${month}-01`)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ analysis: data ?? null });
}

export async function POST(request: Request) {
  const { month } = (await request.json()) as { month?: string };

  if (!month) {
    return NextResponse.json({ error: "month is required" }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("sales_transactions")
    .select("*")
    .order("transaction_date", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const transactions = (data ?? []) as SalesTransaction[];
  const summary = buildDashboardSummary(transactions, month);

  const prompt = `あなたはアパレルEC「LUMINA」の経営コンサルタントです。以下の${month}の売上データをもとに、社長・マーケ部長・営業向けの月次分析コメントを作成してください。

売上: ${summary.revenue.current}円(前月比: ${summary.revenue.previousMonthChangePercent ?? "N/A"}%)
粗利: ${summary.grossProfit.current}円(前月比: ${summary.grossProfit.previousMonthChangePercent ?? "N/A"}%)
リピート率: ${summary.repeatRate.current.toFixed(1)}%(前月比: ${summary.repeatRate.previousMonthChangePercent ?? "N/A"}%)

カテゴリ別ランキング:
${summary.categoryRanking.map((c) => `- ${c.label}: ${c.amount}円`).join("\n")}

SKU Top10:
${summary.skuTop10.map((s) => `- ${s.label}(${s.key}): ${s.amount}円`).join("\n")}

コンサルトーンで、今月の総括・注目ポイント・懸念点・優先度つきアクション提案をまとめてください。`;

  const anthropic = getAnthropicClient();
  const response = await anthropic.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 2048,
    output_config: {
      format: { type: "json_schema", schema: AI_ANALYSIS_SCHEMA },
    },
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    return NextResponse.json(
      { error: "AI分析の生成に失敗しました" },
      { status: 502 }
    );
  }

  let parsed;
  try {
    parsed = parseAiAnalysisResponse(textBlock.text);
  } catch {
    return NextResponse.json(
      { error: "AI分析結果の形式が不正です" },
      { status: 502 }
    );
  }

  const { data: saved, error: saveError } = await supabase
    .from("ai_analyses")
    .upsert(
      {
        period_month: `${month}-01`,
        summary: parsed.summary,
        highlights: parsed.highlights,
        concerns: parsed.concerns,
        actions: parsed.actions,
      },
      { onConflict: "period_month" }
    )
    .select()
    .single();

  if (saveError) {
    return NextResponse.json({ error: saveError.message }, { status: 500 });
  }

  return NextResponse.json({ analysis: saved });
}
