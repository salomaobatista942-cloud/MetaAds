import { NextResponse } from 'next/server';
import { fetchSheetRows } from '@/lib/sheets';
import { getSupabaseServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Rota chamada pelo Vercel Cron (configurado em vercel.json) e que pode
 * também ser chamada manualmente para forçar uma sincronização.
 *
 * Fluxo:
 * 1. Lê todas as linhas da planilha via Google Sheets API (Service Account).
 * 2. Faz upsert no Supabase (ad_name + campaign_name + day como chave única),
 *    então re-execuções não duplicam dados.
 * 3. Registra o resultado em sync_log para diagnóstico.
 *
 * Protegida por um header secreto (CRON_SECRET) para que não seja chamada
 * publicamente por qualquer pessoa.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const expected = `Bearer ${process.env.CRON_SECRET}`;

  if (process.env.CRON_SECRET && authHeader !== expected) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();

  const { data: logEntry, error: logError } = await supabase
    .from('sync_log')
    .insert({ status: 'running' })
    .select()
    .single();

  if (logError) {
    return NextResponse.json(
      { error: `Falha ao criar log de sincronização: ${logError.message}` },
      { status: 500 }
    );
  }

  try {
    const rows = await fetchSheetRows();

    if (rows.length === 0) {
      await supabase
        .from('sync_log')
        .update({
          status: 'success',
          finished_at: new Date().toISOString(),
          rows_read: 0,
          rows_upserted: 0,
        })
        .eq('id', logEntry.id);

      return NextResponse.json({ message: 'Nenhuma linha encontrada na planilha.', rowsRead: 0 });
    }

    const payload = rows.map((r) => ({
      ad_name: r.adName,
      campaign_name: r.campaignName,
      day: r.day,
      conversations_started: r.conversationsStarted,
      cost_per_conversation: r.costPerConversation,
      cost_per_question_follow: r.costPerQuestionFollow,
      cpc: r.cpc,
      ctr: r.ctr,
      frequency: r.frequency,
      impressions: r.impressions,
      cpm: r.cpm,
      synced_at: new Date().toISOString(),
    }));

    // Upsert em lotes de 500 para evitar payloads gigantes
    const BATCH_SIZE = 500;
    let upserted = 0;

    for (let i = 0; i < payload.length; i += BATCH_SIZE) {
      const batch = payload.slice(i, i + BATCH_SIZE);
      const { error: upsertError } = await supabase
        .from('ad_metrics')
        .upsert(batch, { onConflict: 'ad_name,campaign_name,day' });

      if (upsertError) {
        throw new Error(`Falha no upsert: ${upsertError.message}`);
      }
      upserted += batch.length;
    }

    await supabase
      .from('sync_log')
      .update({
        status: 'success',
        finished_at: new Date().toISOString(),
        rows_read: rows.length,
        rows_upserted: upserted,
      })
      .eq('id', logEntry.id);

    return NextResponse.json({
      message: 'Sincronização concluída.',
      rowsRead: rows.length,
      rowsUpserted: upserted,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido.';

    await supabase
      .from('sync_log')
      .update({
        status: 'error',
        finished_at: new Date().toISOString(),
        error_message: message,
      })
      .eq('id', logEntry.id);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
