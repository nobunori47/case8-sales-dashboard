export type CsvImportStatus = "success" | "error";

export interface CsvImport {
  id: string;
  filename: string;
  row_count: number;
  status: CsvImportStatus;
  error_message: string | null;
  uploaded_at: string;
}

export interface SalesTransaction {
  id: string;
  import_id: string;
  transaction_date: string;
  order_id: string;
  customer_id: string;
  product_name: string;
  sku: string;
  category: string;
  quantity: number;
  unit_price: number;
  cost: number;
  discount: number;
  created_at: string;
}

export type NewSalesTransaction = Omit<
  SalesTransaction,
  "id" | "created_at"
>;

export type ParsedTransactionRow = Omit<NewSalesTransaction, "import_id">;

export interface CsvValidationError {
  row: number;
  message: string;
}

export type CsvParseResult =
  | { success: true; rows: ParsedTransactionRow[] }
  | { success: false; errors: CsvValidationError[] };

export interface AiAnalysis {
  id: string;
  period_month: string;
  summary: string;
  highlights: string[];
  concerns: string[];
  actions: AiAnalysisAction[];
  created_at: string;
}

export interface AiAnalysisAction {
  priority: "high" | "mid" | "low";
  description: string;
}

export interface KpiValue {
  current: number;
  previousMonthChangePercent: number | null;
}

export interface RankingEntry {
  key: string;
  label: string;
  amount: number;
}

export interface MonthlyTrendPoint {
  month: string;
  revenue: number;
  grossProfit: number;
}

export interface DashboardSummary {
  availableMonths: string[];
  month: string;
  revenue: KpiValue;
  grossProfit: KpiValue;
  repeatRate: KpiValue;
  monthlyTrend: MonthlyTrendPoint[];
  categoryRanking: RankingEntry[];
  skuTop10: RankingEntry[];
}
