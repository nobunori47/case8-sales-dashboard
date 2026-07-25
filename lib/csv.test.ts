import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv";

const HEADER =
  "取引日,注文ID,顧客ID,商品名,SKU,カテゴリ,数量,単価,原価,割引額";

describe("parseCsv", () => {
  it("正常なCSVをパースできる", () => {
    const csv = [
      HEADER,
      "2026-07-01,ORD-1001,CUST-2001,シルクブラウス,SKU-A001,トップス,1,12800,5200,0",
      "2026-07-03,ORD-1002,CUST-2002,ニットカーディガン,SKU-A010,トップス,2,7800,3300,",
    ].join("\n");

    const result = parseCsv(csv);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]).toEqual({
      transaction_date: "2026-07-01",
      order_id: "ORD-1001",
      customer_id: "CUST-2001",
      product_name: "シルクブラウス",
      sku: "SKU-A001",
      category: "トップス",
      quantity: 1,
      unit_price: 12800,
      cost: 5200,
      discount: 0,
    });
    // 割引額が空欄の場合は0として扱う
    expect(result.rows[1].discount).toBe(0);
  });

  it("必須列が不足している場合はエラーを返す", () => {
    const csv = "取引日,注文ID\n2026-07-01,ORD-1001";
    const result = parseCsv(csv);
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.errors[0].message).toContain("必須列が不足しています");
  });

  it("数量が0以下の場合は行エラーを返す", () => {
    const csv = [
      HEADER,
      "2026-07-01,ORD-1001,CUST-2001,シルクブラウス,SKU-A001,トップス,0,12800,5200,0",
    ].join("\n");
    const result = parseCsv(csv);
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(
      result.errors.some((e) => e.message.includes("数量は1以上の整数"))
    ).toBe(true);
  });

  it("取引日の形式が不正な場合は行エラーを返す", () => {
    const csv = [
      HEADER,
      "2026/07/01,ORD-1001,CUST-2001,シルクブラウス,SKU-A001,トップス,1,12800,5200,0",
    ].join("\n");
    const result = parseCsv(csv);
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(
      result.errors.some((e) => e.message.includes("YYYY-MM-DD形式"))
    ).toBe(true);
  });

  it("必須項目が空欄の場合は行エラーを返す", () => {
    const csv = [
      HEADER,
      "2026-07-01,,CUST-2001,シルクブラウス,SKU-A001,トップス,1,12800,5200,0",
    ].join("\n");
    const result = parseCsv(csv);
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.errors.some((e) => e.message.includes("注文IDが未入力"))).toBe(
      true
    );
  });
});
