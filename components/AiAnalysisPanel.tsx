import type { AiAnalysis } from "@/lib/types";

const priorityStyle: Record<string, string> = {
  high: "bg-[var(--delta-bad)]/10 text-[var(--delta-bad)]",
  mid: "bg-amber-500/10 text-amber-600",
  low: "bg-[var(--text-muted)]/10 text-[var(--text-secondary)]",
};

const priorityLabel: Record<string, string> = {
  high: "優先度: 高",
  mid: "優先度: 中",
  low: "優先度: 低",
};

export default function AiAnalysisPanel({
  analysis,
  loading,
  onGenerate,
}: {
  analysis: AiAnalysis | null;
  loading: boolean;
  onGenerate: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--brand-navy)]/20 bg-[var(--surface-1)] shadow-sm">
      <div className="flex items-center justify-between bg-[var(--brand-navy)] px-6 py-4">
        <div className="flex items-center gap-2 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-semibold">
            AI
          </span>
          <h2 className="text-base font-semibold">AI分析コメント</h2>
        </div>
        {analysis && (
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading}
            className="min-h-[36px] rounded-full border border-white/30 px-4 text-xs font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            {loading ? "再生成中..." : "再生成"}
          </button>
        )}
      </div>

      <div className="p-6">
        <p className="mb-4 text-xs text-[var(--text-muted)]">
          AIが今月の売上データを見て、結論・理由・次にやるべきことをまとめました。
        </p>
        {loading && !analysis && (
          <p className="text-sm text-[var(--text-secondary)]">
            AIが今月のデータを分析しています...
          </p>
        )}

        {!loading && !analysis && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              この月のAI分析コメントはまだ生成されていません。
            </p>
            <button
              type="button"
              onClick={onGenerate}
              className="min-h-[44px] rounded-lg bg-[var(--brand-navy)] px-5 text-sm font-medium text-white transition hover:opacity-90"
            >
              AI分析を生成
            </button>
          </div>
        )}

        {analysis && (
          <div className="space-y-6">
            <p className="text-lg leading-relaxed text-[var(--text-primary)]">
              {analysis.summary}
            </p>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--delta-good)]">
                  <span aria-hidden>✓</span> 注目ポイント
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {analysis.highlights.map((h, i) => (
                    <li key={i}>・{h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--delta-bad)]">
                  <span aria-hidden>!</span> 懸念点
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {analysis.concerns.map((c, i) => (
                    <li key={i}>・{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-[var(--text-primary)]">
                アクション提案
              </h3>
              <ul className="space-y-2">
                {analysis.actions.map((a, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-lg border border-[var(--border)] p-3"
                  >
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${priorityStyle[a.priority]}`}
                    >
                      {priorityLabel[a.priority]}
                    </span>
                    <span className="text-sm text-[var(--text-primary)]">
                      {a.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
