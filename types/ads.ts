/**
 * Espelha exatamente as colunas da planilha "Estrutura Dômma Ads"
 * preenchida automaticamente pela extensão Adveronix a partir do Meta Ads.
 *
 * Coluna da planilha          -> campo
 * A Ad Name                   -> adName
 * B Day                       -> day (YYYY-MM-DD)
 * C Messaging Conversations Started -> conversationsStarted
 * D Cost per Messaging Conversations Started -> costPerConversation
 * E Cost per Question Follow  -> costPerQuestionFollow
 * F CPC (All)                 -> cpc
 * G CTR (All)                 -> ctr
 * H Frequency                 -> frequency
 * I Impressions                -> impressions
 * J CPM                       -> cpm
 * K Campaign Name             -> campaignName
 */
export interface RawAdRow {
  adName: string;
  day: string;
  conversationsStarted: number | null;
  costPerConversation: number | null;
  costPerQuestionFollow: number | null;
  cpc: number | null;
  ctr: number | null;
  frequency: number | null;
  impressions: number;
  cpm: number | null;
  campaignName: string;
}

export interface AdRowRecord extends RawAdRow {
  id: string;
  syncedAt: string;
}

export interface DailyTotals {
  day: string;
  impressions: number;
  conversationsStarted: number;
  avgCpc: number;
  avgCtr: number;
  avgCpm: number;
  avgFrequency: number;
  spendEstimate: number;
}

export interface CampaignSummary {
  campaignName: string;
  impressions: number;
  conversationsStarted: number;
  avgCpc: number;
  avgCtr: number;
  avgCpm: number;
  avgCostPerConversation: number | null;
  adsCount: number;
  spendEstimate: number;
}

export interface AdSummary {
  adName: string;
  campaignName: string;
  impressions: number;
  conversationsStarted: number;
  avgCpc: number;
  avgCtr: number;
  avgCpm: number;
  avgCostPerConversation: number | null;
  spendEstimate: number;
  trend: 'up' | 'down' | 'flat';
}

export interface DashboardSummary {
  totalImpressions: number;
  totalConversations: number;
  avgCpc: number;
  avgCtr: number;
  avgCpm: number;
  avgFrequency: number;
  totalSpendEstimate: number;
  avgCostPerConversation: number | null;
  periodStart: string;
  periodEnd: string;
  lastSyncedAt: string | null;
  daily: DailyTotals[];
  campaigns: CampaignSummary[];
  topAds: AdSummary[];
  worstAds: AdSummary[];
}

export type DateRangePreset = '7d' | '14d' | '30d' | 'all';
