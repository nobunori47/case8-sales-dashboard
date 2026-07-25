import type { AiAnalysisAction } from "./types";

export interface ParsedAiAnalysis {
  summary: string;
  highlights: string[];
  concerns: string[];
  actions: AiAnalysisAction[];
}

const VALID_PRIORITIES = new Set(["high", "mid", "low"]);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

function isValidAction(value: unknown): value is AiAnalysisAction {
  if (typeof value !== "object" || value === null) return false;
  const action = value as Record<string, unknown>;
  return (
    typeof action.priority === "string" &&
    VALID_PRIORITIES.has(action.priority) &&
    typeof action.description === "string"
  );
}

/**
 * Claude APIのJSON構造化出力をパース・検証する。
 * output_config.format(json_schema)でAPI側は形式を保証するが、
 * DBに保存する前にアプリ側でも構造を確認しておく。
 */
export function parseAiAnalysisResponse(raw: string): ParsedAiAnalysis {
  const data: unknown = JSON.parse(raw);

  if (typeof data !== "object" || data === null) {
    throw new Error("AI分析結果がオブジェクトではありません");
  }

  const candidate = data as Record<string, unknown>;

  if (typeof candidate.summary !== "string") {
    throw new Error("summaryが文字列ではありません");
  }
  if (!isStringArray(candidate.highlights)) {
    throw new Error("highlightsが文字列配列ではありません");
  }
  if (!isStringArray(candidate.concerns)) {
    throw new Error("concernsが文字列配列ではありません");
  }
  if (!Array.isArray(candidate.actions) || !candidate.actions.every(isValidAction)) {
    throw new Error("actionsの形式が不正です");
  }

  return {
    summary: candidate.summary,
    highlights: candidate.highlights,
    concerns: candidate.concerns,
    actions: candidate.actions,
  };
}
