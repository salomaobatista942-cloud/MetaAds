-- ============================================================
-- Agendamento da sincronização via Supabase (substitui o Vercel Cron)
-- Execute uma única vez no SQL Editor do Supabase
-- ============================================================

-- 1) Habilita as extensões necessárias
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 2) Cria o job: chama /api/sync a cada 2 horas (igual ao schedule antigo)
select cron.schedule(
  'sync-ads-sheet',           -- nome do job
  '0 */2 * * *',              -- a cada 2 horas
  $$
  select net.http_get(
    url := 'https://SUA_URL_VERCEL/api/sync',
    headers := jsonb_build_object(
      'Authorization', 'Bearer SEU_CRON_SECRET'
    )
  );
  $$
);

-- ============================================================
-- Comandos úteis para gerenciar o job depois
-- ============================================================

-- Ver todos os jobs agendados:
-- select * from cron.job;

-- Ver o histórico de execuções (sucesso/erro, status HTTP, etc.):
-- select * from cron.job_run_details order by start_time desc limit 20;

-- Mudar a frequência (ex: passar para 1x por dia, às 6h):
-- select cron.alter_job(
--   (select jobid from cron.job where jobname = 'sync-ads-sheet'),
--   schedule := '0 6 * * *'
-- );

-- Remover o job:
-- select cron.unschedule('sync-ads-sheet');
