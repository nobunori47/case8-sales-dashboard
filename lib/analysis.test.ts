import { describe, expect, it } from "vitest";
import { parseAiAnalysisResponse } from "./analysis";

const validResponse = JSON.stringify({
  summary: "今月の売上は前月比+8.2%と好調に推移しました。",
  highlights: ["トップスカテゴリの売上が伸長", "リピート率が改善"],
  concerns: ["ボトムスの粗利率が低下傾向"],
  actions: [
    { priority: "high", description: "ボトムスの原価構成を見直す" },
    { priority: "mid", description: "トップスの在庫を積み増す" },
  ],
});

describe("parseAiAnalysisResponse", () => {
  it("正常なJSON構造をパースできる(スナップショット)", () => {
    expect(parseAiAnalysisResponse(validResponse)).toMatchSnapshot();
  });

  it("オブジェクトでない場合はエラーになる", () => {
    expect(() => parseAiAnalysisResponse("[]")).toThrow();
  });

  it("summaryが文字列でない場合はエラーになる", () => {
    const invalid = JSON.stringify({
      summary: 123,
      highlights: [],
      concerns: [],
      actions: [],
    });
    expect(() => parseAiAnalysisResponse(invalid)).toThrow(
      "summaryが文字列ではありません"
    );
  });

  it("highlightsが文字列配列でない場合はエラーになる", () => {
    const invalid = JSON.stringify({
      summary: "ok",
      highlights: [1, 2],
      concerns: [],
      actions: [],
    });
    expect(() => parseAiAnalysisResponse(invalid)).toThrow(
      "highlightsが文字列配列ではありません"
    );
  });

  it("actionsのpriorityが不正な値の場合はエラーになる", () => {
    const invalid = JSON.stringify({
      summary: "ok",
      highlights: [],
      concerns: [],
      actions: [{ priority: "urgent", description: "x" }],
    });
    expect(() => parseAiAnalysisResponse(invalid)).toThrow(
      "actionsの形式が不正です"
    );
  });

  it("不正なJSON文字列の場合は例外を投げる", () => {
    expect(() => parseAiAnalysisResponse("not-json")).toThrow();
  });
});
