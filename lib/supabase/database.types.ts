import type { AiAnalysisAction } from "@/lib/types";

export interface Database {
  public: {
    Tables: {
      csv_imports: {
        Row: {
          id: string;
          filename: string;
          row_count: number;
          status: "success" | "error";
          error_message: string | null;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          filename: string;
          row_count: number;
          status: "success" | "error";
          error_message?: string | null;
          uploaded_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["csv_imports"]["Insert"]>;
        Relationships: [];
      };
      sales_transactions: {
        Row: {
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
        };
        Insert: {
          id?: string;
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
          discount?: number;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["sales_transactions"]["Insert"]
        >;
        Relationships: [];
      };
      ai_analyses: {
        Row: {
          id: string;
          period_month: string;
          summary: string;
          highlights: string[];
          concerns: string[];
          actions: AiAnalysisAction[];
          created_at: string;
        };
        Insert: {
          id?: string;
          period_month: string;
          summary: string;
          highlights: string[];
          concerns: string[];
          actions: AiAnalysisAction[];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ai_analyses"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
