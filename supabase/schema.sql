-- ============================================================
-- Schema: Dômma Ads Dashboard
-- Execute este script no SQL Editor do Supabase (uma única vez)
-- ============================================================

-- Tabela principal: cada linha é um snapshot de um anúncio em um dia,
-- vindo da planilha "Estrutura Dômma Ads" (preenchida pela extensão Adveronix)
create table if not exists ad_metrics (
  id uuid primary key default gen_random_uuid(),
  ad_name text not null,
  campaign_name text not null,
  day date not null,
  conversations_started numeric,
  cost_per_conversation numeric,
  cost_per_question_follow numeric,
  cpc numeric,
  ctr numeric,
  frequency numeric,
  impressions numeric not null default 0,
  cpm numeric,
  synced_at timestamptz not null default now(),

  -- evita duplicar a mesma linha (anúncio + dia) em syncs repetidos;
  -- o sync mais recente sobrescreve via upsert
  constraint ad_metrics_unique_row unique (ad_name, campaign_name, day)
);

create index if not exists idx_ad_metrics_day on ad_metrics (day desc);
create index if not exists idx_ad_metrics_campaign on ad_metrics (campaign_name);
create index if not exists idx_ad_metrics_synced_at on ad_metrics (synced_at desc);

-- Log de cada execução de sincronização, para diagnóstico e para o
-- dashboard mostrar "última atualização" com confiança
create table if not exists sync_log (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  rows_read integer,
  rows_upserted integer,
  status text not null default 'running', -- running | success | error
  error_message text
);

-- RLS: a tabela só é gravada pela service role (cron job / API route).
-- Leitura pública controlada pela anon key (somente SELECT).
alter table ad_metrics enable row level security;
alter table sync_log enable row level security;

create policy "Leitura pública de métricas" on ad_metrics
  for select using (true);

create policy "Leitura pública do log de sync" on sync_log
  for select using (true);

-- Nenhuma policy de insert/update/delete é criada para a anon key:
-- somente a service role key (usada nas API routes) pode escrever,
-- pois ela ignora RLS por padrão no Supabase.
