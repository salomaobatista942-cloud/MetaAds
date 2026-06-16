/**
 * Permite testar a sincronização localmente, antes do deploy:
 *   npm run sync:local
 *
 * Requer um arquivo .env.local com as mesmas variáveis usadas na Vercel
 * (GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
 * SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).
 */
import { config } from 'dotenv';
config({ path: '.env.local' });

import { fetchSheetRows } from '@/lib/sheets';
import { getSupabaseServerClient } from '@/lib/supabase';

async function main() {
  console.log('Lendo planilha via Google Sheets API...');
  const rows = await fetchSheetRows();
  console.log(`Linhas lidas: ${rows.length}`);

  if (rows.length === 0) {
    console.log('Nenhuma linha encontrada. Verifique GOOGLE_SHEET_RANGE e o compartilhamento da planilha.');
    return;
  }

  console.log('Exemplo de linha:', rows[0]);

  const supabase = getSupabaseServerClient();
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

  const { error } = await supabase
    .from('ad_metrics')
    .upsert(payload, { onConflict: 'ad_name,campaign_name,day' });

  if (error) {
    console.error('Erro no upsert:', error.message);
    process.exit(1);
  }

  console.log(`Sincronização concluída: ${payload.length} linhas gravadas no Supabase.`);
}

main().catch((err) => {
  console.error('Falha na sincronização:', err);
  process.exit(1);
});
