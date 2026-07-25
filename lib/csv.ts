import Papa from "papaparse";
import type {
  CsvParseResult,
  CsvValidationError,
  ParsedTransactionRow,
} from "./types";

const REQUIRED_COLUMNS = [
  "取引日",
  "注文ID",
  "顧客ID",
  "商品名",
  "SKU",
  "カテゴリ",
  "数量",
  "単価",
  "原価",
] as const;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function parseCsv(fileContent: string): CsvParseResult {
  const parsed = Papa.parse<Record<string, string>>(fileContent, {
    header: true,
    skipEmptyLines: true,
  });

  const errors: CsvValidationError[] = [];

  for (const parseError of parsed.errors) {
    errors.push({
      row: (parseError.row ?? 0) + 2,
      message: parseError.message,
    });
  }

  const header = parsed.meta.fields ?? [];
  const missingColumns = REQUIRED_COLUMNS.filter(
    (col) => !header.includes(col)
  );
  if (missingColumns.length > 0) {
    return {
      success: false,
      errors: [
        {
          row: 1,
          message: `必須列が不足しています: ${missingColumns.join(", ")}`,
        },
      ],
    };
  }

  const rows: ParsedTransactionRow[] = [];

  parsed.data.forEach((record, index) => {
    const rowNumber = index + 2;

    for (const col of REQUIRED_COLUMNS) {
      if (!record[col] || record[col].trim() === "") {
        errors.push({ row: rowNumber, message: `${col}が未入力です` });
      }
    }

    const transactionDate = record["取引日"]?.trim() ?? "";
    if (transactionDate && !DATE_PATTERN.test(transactionDate)) {
      errors.push({
        row: rowNumber,
        message: `取引日はYYYY-MM-DD形式で入力してください: ${transactionDate}`,
      });
    }

    const quantity = parseNumber(record["数量"] ?? "");
    if (quantity === null || !Number.isInteger(quantity) || quantity < 1) {
      errors.push({
        row: rowNumber,
        message: "数量は1以上の整数で入力してください",
      });
    }

    const unitPrice = parseNumber(record["単価"] ?? "");
    if (unitPrice === null || unitPrice < 0) {
      errors.push({
        row: rowNumber,
        message: "単価は0以上の数値で入力してください",
      });
    }

    const cost = parseNumber(record["原価"] ?? "");
    if (cost === null || cost < 0) {
      errors.push({
        row: rowNumber,
        message: "原価は0以上の数値で入力してください",
      });
    }

    const discountRaw = record["割引額"]?.trim() ?? "";
    const discount = discountRaw === "" ? 0 : parseNumber(discountRaw);
    if (discount === null || discount < 0) {
      errors.push({
        row: rowNumber,
        message: "割引額は0以上の数値で入力してください",
      });
    }

    if (
      quantity !== null &&
      unitPrice !== null &&
      cost !== null &&
      discount !== null &&
      DATE_PATTERN.test(transactionDate)
    ) {
      rows.push({
        transaction_date: transactionDate,
        order_id: record["注文ID"].trim(),
        customer_id: record["顧客ID"].trim(),
        product_name: record["商品名"].trim(),
        sku: record["SKU"].trim(),
        category: record["カテゴリ"].trim(),
        quantity,
        unit_price: unitPrice,
        cost,
        discount,
      });
    }
  });

  if (errors.length > 0) {
    return { success: false, errors };
  }

  return { success: true, rows };
}
