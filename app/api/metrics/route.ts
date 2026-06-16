import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';
import { buildDashboardSummary } from '@/lib/aggregate';
import type { AdRowRecord } from '@/types/ads';

export const dynamic = 'force-dynamic';

const PRESET_DAYS: Record<string, number | null> = {
  '7d': 7,
  '14d': 14,
  '30d': 30,
  all: null,
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const preset = searchParams.get('range') || '14d';
    const days = PRESET_DAYS[preset] ?? 14;

    const supabase = getSupabaseServerClient();

    let query = supabase
      .from('ad_metrics')
      .select(
        'id, ad_name, campaign_name, day, conversations_started, cost_per_conversation, cost_per_question_follow, cpc, ctr, frequency, impressions, cpm, synced_at'
      )
      .order('day', { ascending: true });

    if (days !== null) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      query = query.gte('day', cutoff.toISOString().slice(0, 10));
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const rows: AdRowRecord[] = (data || []).map((r) => ({
      id: r.id,
      adName: r.ad_name,
      campaignName: r.campaign_name,
      day: r.day,
      conversationsStarted: r.conversations_started,
      costPerConversation: r.cost_per_conversation,
      costPerQuestionFollow: r.cost_per_question_follow,
      cpc: r.cpc,
      ctr: r.ctr,
      frequency: r.frequency,
      impressions: r.impressions,
      cpm: r.cpm,
      syncedAt: r.synced_at,
    }));

    const { data: lastSync } = await supabase
      .from('sync_log')
      .select('finished_at, status')
      .eq('status', 'success')
      .order('finished_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const summary = buildDashboardSummary(rows, lastSync?.finished_at ?? null);

    return NextResponse.json(summary);
  } catch (err) {
    // Captura qualquer erro não tratado (ex: env vars do Supabase ausentes)
    // e devolve como JSON, para o dashboard mostrar a causa real em vez
    // de um "500" genérico.
    const message = err instanceof Error ? err.message : 'Erro desconhecido ao buscar métricas.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
