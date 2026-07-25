"use client";

import { useEffect, useState } from "react";
import StatTile from "@/components/StatTile";
import TrendChart from "@/components/TrendChart";
import RankingList from "@/components/RankingList";
import AiAnalysisPanel from "@/components/AiAnalysisPanel";
import CsvUploadZone from "@/components/CsvUploadZone";
import { formatDelta, formatPercent, formatYen } from "@/lib/format";
import type { AiAnalysis, DashboardSummary } from "@/lib/types";

interface UploadErrorState {
  message: string;
  details?: { row: number; message: string }[];
}

function deltaDirection(value: number | null): "up" | "down" | "flat" {
  if (value === null || value === 0) return "flat";
  return value > 0 ? "up" : "down";
}

const RevenueIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M9 9.5c0-1 1-1.8 3-1.8s3 .7 3 1.6c0 2.4-6 .8-6 3.4 0 1 1.1 1.8 3 1.8s3-.8 3-1.8M12 6.5v11"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const ProfitIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
    <path
      d="M4 16l5-5 4 4 7-8M20 7v5M20 7h-5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const RepeatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
    <path
      d="M4 12a8 8 0 0 1 13.7-5.7M20 12a8 8 0 0 1-13.7 5.7M17 3v4h-4M7 21v-4h4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Home() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<UploadErrorState | null>(
    null
  );

  // 初回ロード。setStateはすべてpromiseコールバック内(非同期)で呼び出す。
  useEffect(() => {
    let cancelled = false;
    fetch("/api/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error("読み込みに失敗しました");
        return res.json() as Promise<DashboardSummary>;
      })
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {
        if (!cancelled) {
          setFetchError(
            "データの読み込みに失敗しました。ページを再読み込みしてください。"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSummary(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 対象月が変わるたびにAI分析結果を取得する。
  useEffect(() => {
    const month = summary?.month;
    if (!month) return;
    let cancelled = false;
    fetch(`/api/analysis?month=${month}`)
      .then((res) =>
        res.ok ? (res.json() as Promise<{ analysis: AiAnalysis | null }>) : { analysis: null }
      )
      .then((data) => {
        if (!cancelled) setAnalysis(data.analysis);
      })
      .catch(() => {
        if (!cancelled) setAnalysis(null);
      });
    return () => {
      cancelled = true;
    };
  }, [summary?.month]);

  async function refreshSummary(month?: string) {
    setLoadingSummary(true);
    setFetchError(null);
    try {
      const url = month ? `/api/dashboard?month=${month}` : "/api/dashboard";
      const res = await fetch(url);
      if (!res.ok) throw new Error("読み込みに失敗しました");
      const data = (await res.json()) as DashboardSummary;
      setSummary(data);
    } catch {
      setFetchError(
        "データの読み込みに失敗しました。ページを再読み込みしてください。"
      );
    } finally {
      setLoadingSummary(false);
    }
  }

  async function generateAnalysis() {
    if (!summary?.month) return;
    setLoadingAnalysis(true);
    try {
      const res = await fetch("/api/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month: summary.month }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { analysis: AiAnalysis };
      setAnalysis(data.analysis);
    } catch {
      setUploadError({
        message:
          "AI分析の生成に失敗しました。時間をおいてもう一度お試しください。",
      });
    } finally {
      setLoadingAnalysis(false);
    }
  }

  const hasData = !!summary && summary.availableMonths.length > 0;

  return (
    <div className="min-h-full bg-[var(--background)]">
      <header className="bg-[var(--brand-navy)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-white/60">
              LUMINA
            </p>
            <h1 className="text-lg font-semibold text-white">
              AI売上分析ダッシュボード
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {hasData && summary && (
              <select
                value={summary.month}
                onChange={(e) => refreshSummary(e.target.value)}
                className="min-h-[44px] rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white [&>option]:text-black"
              >
                {summary.availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
            <CsvUploadZone
              variant="compact"
              onUploaded={() => {
                setUploadError(null);
                refreshSummary();
              }}
              onError={setUploadError}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {uploadError && (
          <div className="mb-6 rounded-xl border border-[var(--delta-bad)]/30 bg-[var(--delta-bad)]/5 p-4">
            <p className="text-sm font-semibold text-[var(--delta-bad)]">
              {uploadError.message}
            </p>
            {uploadError.details && uploadError.details.length > 0 && (
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-[var(--text-secondary)]">
                {uploadError.details.slice(0, 20).map((d, i) => (
                  <li key={i}>
                    {d.row}行目: {d.message}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              CSVの1行目に見出し(取引日・注文ID・顧客ID・商品名・SKU・カテゴリ・数量・単価・原価)があるか、数値欄に不要な文字が入っていないかをご確認のうえ、もう一度アップロードしてください。
            </p>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="mt-3 text-xs font-medium text-[var(--text-secondary)] underline"
            >
              閉じる
            </button>
          </div>
        )}

        {fetchError && (
          <div className="mb-6 rounded-xl border border-[var(--delta-bad)]/30 bg-[var(--delta-bad)]/5 p-4 text-sm font-medium text-[var(--delta-bad)]">
            {fetchError}
          </div>
        )}

        {loadingSummary && !summary && (
          <p className="py-24 text-center text-sm text-[var(--text-secondary)]">
            データを読み込み中です...
          </p>
        )}

        {!loadingSummary && summary && !hasData && (
          <CsvUploadZone
            variant="empty"
            onUploaded={() => refreshSummary()}
            onError={setUploadError}
          />
        )}

        {hasData && summary && (
          <div className="space-y-8">
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatTile
                label="売上"
                value={formatYen(summary.revenue.current)}
                deltaLabel={formatDelta(
                  summary.revenue.previousMonthChangePercent
                )}
                deltaDirection={deltaDirection(
                  summary.revenue.previousMonthChangePercent
                )}
                icon={<RevenueIcon />}
                emphasis="primary"
              />
              <StatTile
                label="粗利"
                value={formatYen(summary.grossProfit.current)}
                deltaLabel={formatDelta(
                  summary.grossProfit.previousMonthChangePercent
                )}
                deltaDirection={deltaDirection(
                  summary.grossProfit.previousMonthChangePercent
                )}
                icon={<ProfitIcon />}
              />
              <StatTile
                label="リピート率"
                value={formatPercent(summary.repeatRate.current)}
                deltaLabel={formatDelta(
                  summary.repeatRate.previousMonthChangePercent,
                  "point"
                )}
                deltaDirection={deltaDirection(
                  summary.repeatRate.previousMonthChangePercent
                )}
                icon={<RepeatIcon />}
              />
            </section>

            <AiAnalysisPanel
              analysis={analysis}
              loading={loadingAnalysis}
              onGenerate={generateAnalysis}
            />

            <TrendChart data={summary.monthlyTrend} />

            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <RankingList
                title="カテゴリ別ランキング"
                entries={summary.categoryRanking}
                emptyLabel="この月のデータがありません"
              />
              <RankingList
                title="SKU Top10"
                entries={summary.skuTop10}
                emptyLabel="この月のデータがありません"
              />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
