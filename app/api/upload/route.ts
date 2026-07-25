import { NextResponse } from "next/server";
import { parseCsv } from "@/lib/csv";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "CSVファイルが指定されていません" },
      { status: 400 }
    );
  }

  const content = await file.text();
  const result = parseCsv(content);
  const supabase = getSupabaseServerClient();

  if (!result.success) {
    const errorMessage = result.errors
      .map((e) => `${e.row}行目: ${e.message}`)
      .join(" / ");

    await supabase.from("csv_imports").insert({
      filename: file.name,
      row_count: 0,
      status: "error",
      error_message: errorMessage,
    });

    return NextResponse.json(
      { error: "CSVのバリデーションに失敗しました", details: result.errors },
      { status: 422 }
    );
  }

  const { data: csvImport, error: importError } = await supabase
    .from("csv_imports")
    .insert({
      filename: file.name,
      row_count: result.rows.length,
      status: "success",
    })
    .select()
    .single();

  if (importError || !csvImport) {
    return NextResponse.json(
      { error: `アップロード履歴の保存に失敗しました: ${importError?.message}` },
      { status: 500 }
    );
  }

  const transactionsToInsert = result.rows.map((row) => ({
    ...row,
    import_id: csvImport.id,
  }));

  const { error: insertError } = await supabase
    .from("sales_transactions")
    .insert(transactionsToInsert);

  if (insertError) {
    await supabase
      .from("csv_imports")
      .update({ status: "error", error_message: insertError.message })
      .eq("id", csvImport.id);

    return NextResponse.json(
      { error: `取引データの保存に失敗しました: ${insertError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    importId: csvImport.id,
    rowCount: result.rows.length,
  });
}
