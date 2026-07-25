-- 案件8「AI搭載 売上分析ダッシュボード」(LUMINA様) Supabaseスキーマ(確定版)
-- CSVは都度アップロードのたびにsales_transactionsへ蓄積し、月次推移を全アップロード履歴から算出する。

-- CSVアップロード履歴
create table csv_imports (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  row_count integer not null,
  status text not null check (status in ('success', 'error')),
  error_message text,
  uploaded_at timestamptz not null default now()
);

-- 取引明細(CSVの1行 = 1レコード)
create table sales_transactions (
  id uuid primary key default gen_random_uuid(),
  import_id uuid not null references csv_imports(id) on delete cascade,
  transaction_date date not null,
  order_id text not null,
  customer_id text not null,
  product_name text not null,
  sku text not null,
  category text not null,
  quantity integer not null check (quantity >= 1),
  unit_price numeric not null check (unit_price >= 0),
  cost numeric not null check (cost >= 0),
  discount numeric not null default 0 check (discount >= 0),
  created_at timestamptz not null default now()
);

create index idx_sales_transactions_date on sales_transactions(transaction_date);
create index idx_sales_transactions_customer on sales_transactions(customer_id);
create index idx_sales_transactions_sku on sales_transactions(sku);
create index idx_sales_transactions_category on sales_transactions(category);

-- AI分析結果(対象月ごとに1件、JSON構造化)
create table ai_analyses (
  id uuid primary key default gen_random_uuid(),
  period_month date not null,
  summary text not null,
  highlights jsonb not null,
  concerns jsonb not null,
  actions jsonb not null,
  created_at timestamptz not null default now(),
  unique (period_month)
);
