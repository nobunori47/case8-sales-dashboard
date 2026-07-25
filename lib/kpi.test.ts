import { describe, expect, it } from "vitest";
import {
  buildDashboardSummary,
  calcGrossProfit,
  calcRepeatRate,
  calcRevenue,
  categoryRanking,
  monthOf,
  monthlyTrend,
  percentChange,
  previousMonthOf,
  skuTop10,
} from "./kpi";
import type { SalesTransaction } from "./types";

let seq = 0;
function tx(overrides: Partial<SalesTransaction>): SalesTransaction {
  seq += 1;
  return {
    id: `tx-${seq}`,
    import_id: "import-1",
    transaction_date: "2026-07-01",
    order_id: "ORD-1",
    customer_id: "CUST-1",
    product_name: "商品A",
    sku: "SKU-A",
    category: "トップス",
    quantity: 1,
    unit_price: 1000,
    cost: 400,
    discount: 0,
    created_at: "2026-07-01T00:00:00Z",
    ...overrides,
  };
}

describe("monthOf / previousMonthOf", () => {
  it("取引日から年月を取り出す", () => {
    expect(monthOf("2026-07-15")).toBe("2026-07");
  });

  it("前月を計算する(年またぎ)", () => {
    expect(previousMonthOf("2026-01")).toBe("2025-12");
  });

  it("前月を計算する(通常)", () => {
    expect(previousMonthOf("2026-07")).toBe("2026-06");
  });
});

describe("calcRevenue", () => {
  it("数量×単価-割引額の合計を算出する", () => {
    const transactions = [
      tx({ quantity: 2, unit_price: 1000, discount: 100 }),
      tx({ quantity: 1, unit_price: 500, discount: 0 }),
    ];
    expect(calcRevenue(transactions)).toBe(2400);
  });

  it("空配列の場合は0を返す", () => {
    expect(calcRevenue([])).toBe(0);
  });
});

describe("calcGrossProfit", () => {
  it("売上から原価合計を差し引く", () => {
    const transactions = [
      tx({ quantity: 2, unit_price: 1000, cost: 400, discount: 0 }),
    ];
    // revenue = 2000, cost = 800 -> profit = 1200
    expect(calcGrossProfit(transactions)).toBe(1200);
  });
});

describe("calcRepeatRate", () => {
  it("期間内に2回以上注文した顧客の割合を算出する", () => {
    const transactions = [
      tx({ customer_id: "A", order_id: "ORD-1" }),
      tx({ customer_id: "A", order_id: "ORD-2" }),
      tx({ customer_id: "B", order_id: "ORD-3" }),
      tx({ customer_id: "C", order_id: "ORD-4" }),
    ];
    // ユニーク顧客3人中、Aのみリピート -> 1/3 * 100
    expect(calcRepeatRate(transactions)).toBeCloseTo(33.333, 2);
  });

  it("同一注文IDの複数行はリピートとしてカウントしない", () => {
    const transactions = [
      tx({ customer_id: "A", order_id: "ORD-1", sku: "SKU-A" }),
      tx({ customer_id: "A", order_id: "ORD-1", sku: "SKU-B" }),
    ];
    expect(calcRepeatRate(transactions)).toBe(0);
  });

  it("取引が無い場合は0を返す", () => {
    expect(calcRepeatRate([])).toBe(0);
  });
});

describe("percentChange", () => {
  it("前月比を計算する", () => {
    expect(percentChange(120, 100)).toBe(20);
    expect(percentChange(80, 100)).toBe(-20);
  });

  it("前月が0の場合はnullを返す", () => {
    expect(percentChange(100, 0)).toBeNull();
  });
});

describe("categoryRanking / skuTop10", () => {
  const transactions = [
    tx({ category: "トップス", sku: "SKU-A", quantity: 1, unit_price: 1000 }),
    tx({ category: "ボトムス", sku: "SKU-B", quantity: 1, unit_price: 3000 }),
    tx({ category: "トップス", sku: "SKU-A", quantity: 1, unit_price: 500 }),
  ];

  it("カテゴリ別売上を降順で返す", () => {
    const ranking = categoryRanking(transactions);
    expect(ranking[0]).toMatchObject({ key: "ボトムス", amount: 3000 });
    expect(ranking[1]).toMatchObject({ key: "トップス", amount: 1500 });
  });

  it("SKU別売上上位10件を降順で返す", () => {
    const ranking = skuTop10(transactions);
    expect(ranking[0]).toMatchObject({ key: "SKU-B", amount: 3000 });
    expect(ranking[1]).toMatchObject({ key: "SKU-A", amount: 1500 });
  });
});

describe("monthlyTrend", () => {
  it("月ごとに売上・粗利を集計し月順に並べる", () => {
    const transactions = [
      tx({ transaction_date: "2026-07-05", unit_price: 1000, cost: 400 }),
      tx({ transaction_date: "2026-06-05", unit_price: 500, cost: 200 }),
    ];
    const trend = monthlyTrend(transactions);
    expect(trend).toEqual([
      { month: "2026-06", revenue: 500, grossProfit: 300 },
      { month: "2026-07", revenue: 1000, grossProfit: 600 },
    ]);
  });
});

describe("buildDashboardSummary", () => {
  it("対象月・前月のデータからKPIサマリーを構築する", () => {
    const transactions = [
      tx({
        transaction_date: "2026-07-05",
        customer_id: "A",
        order_id: "ORD-1",
        unit_price: 2000,
        cost: 800,
      }),
      tx({
        transaction_date: "2026-06-05",
        customer_id: "A",
        order_id: "ORD-0",
        unit_price: 1000,
        cost: 400,
      }),
    ];

    const summary = buildDashboardSummary(transactions, "2026-07");

    expect(summary.availableMonths).toEqual(["2026-07", "2026-06"]);
    expect(summary.revenue.current).toBe(2000);
    expect(summary.revenue.previousMonthChangePercent).toBe(100);
    expect(summary.grossProfit.current).toBe(1200);
  });
});
