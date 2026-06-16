import type {
  AdRowRecord,
  AdSummary,
  CampaignSummary,
  DailyTotals,
  DashboardSummary,
} from '@/types/ads';

/**
 * ATENÇÃO — coluna "CTR (All)" na planilha de origem:
 * O export do Adveronix grava essa coluna como data serial do Sheets
 * (ex: "1900-01-01"), não como percentual. Isso é um problema de
 * formatação na extensão/planilha de origem, não deste dashboard.
 * Por isso, o CTR exibido aqui é CALCULADO (cliques estimados / impressões
 * via CPC e CPM) sempre que possível, e a coluna bruta é ignorada para
 * evitar exibir números sem sentido. Quando o Adveronix corrigir o
 * formato da coluna G, basta usar ctr direto em vez do cálculo abaixo.
 */
function estimateCtr(cpc: number | null, cpm: number | null): number | null {
  if (!cpc || !cpm || cpc === 0) return null;
  // cliques por 1000 impressões = cpm / cpc ; CTR% = (cpm / cpc) / 10
  const ctr = (cpm / cpc) / 10;
  return Number.isFinite(ctr) ? Math.round(ctr * 100) / 100 : null;
}

function avg(nums: number[]): number {
  const valid = nums.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return 0;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function weightedAvg(pairs: Array<[number, number]>): number {
  // pairs: [valor, peso]
  const validPairs = pairs.filter(([v, w]) => Number.isFinite(v) && w > 0);
  const totalWeight = validPairs.reduce((acc, [, w]) => acc + w, 0);
  if (totalWeight === 0) return 0;
  const sum = validPairs.reduce((acc, [v, w]) => acc + v * w, 0);
  return sum / totalWeight;
}

/** Estima gasto de uma linha: (impressões / 1000) * CPM. */
function estimateSpend(impressions: number, cpm: number | null): number {
  if (!cpm) return 0;
  return (impressions / 1000) * cpm;
}

export function buildDashboardSummary(
  rows: AdRowRecord[],
  lastSyncedAt: string | null
): DashboardSummary {
  if (rows.length === 0) {
    return {
      totalImpressions: 0,
      totalConversations: 0,
      avgCpc: 0,
      avgCtr: 0,
      avgCpm: 0,
      avgFrequency: 0,
      totalSpendEstimate: 0,
      avgCostPerConversation: null,
      periodStart: '',
      periodEnd: '',
      lastSyncedAt,
      daily: [],
      campaigns: [],
      topAds: [],
      worstAds: [],
    };
  }

  const days = rows.map((r) => r.day).sort();
  const periodStart = days[0];
  const periodEnd = days[days.length - 1];

  const totalImpressions = rows.reduce((acc, r) => acc + (r.impressions || 0), 0);
  const totalConversations = rows.reduce(
    (acc, r) => acc + (r.conversationsStarted || 0),
    0
  );
  const totalSpendEstimate = rows.reduce(
    (acc, r) => acc + estimateSpend(r.impressions, r.cpm),
    0
  );

  const avgCpc = weightedAvg(rows.map((r) => [r.cpc ?? 0, r.impressions]));
  const avgCpm = weightedAvg(rows.map((r) => [r.cpm ?? 0, r.impressions]));
  const avgFrequency = avg(rows.map((r) => r.frequency ?? 0));
  const avgCtr = estimateCtr(avgCpc, avgCpm) ?? 0;
  const avgCostPerConversation =
    totalConversations > 0 ? totalSpendEstimate / totalConversations : null;

  // ---- Agregação diária ----
  const byDay = new Map<string, AdRowRecord[]>();
  for (const r of rows) {
    const list = byDay.get(r.day) || [];
    list.push(r);
    byDay.set(r.day, list);
  }

  const daily: DailyTotals[] = Array.from(byDay.entries())
    .map(([day, dayRows]) => {
      const impressions = dayRows.reduce((acc, r) => acc + (r.impressions || 0), 0);
      const conversationsStarted = dayRows.reduce(
        (acc, r) => acc + (r.conversationsStarted || 0),
        0
      );
      const dAvgCpc = weightedAvg(dayRows.map((r) => [r.cpc ?? 0, r.impressions]));
      const dAvgCpm = weightedAvg(dayRows.map((r) => [r.cpm ?? 0, r.impressions]));
      const spendEstimate = dayRows.reduce(
        (acc, r) => acc + estimateSpend(r.impressions, r.cpm),
        0
      );
      return {
        day,
        impressions,
        conversationsStarted,
        avgCpc: dAvgCpc,
        avgCtr: estimateCtr(dAvgCpc, dAvgCpm) ?? 0,
        avgCpm: dAvgCpm,
        avgFrequency: avg(dayRows.map((r) => r.frequency ?? 0)),
        spendEstimate,
      };
    })
    .sort((a, b) => a.day.localeCompare(b.day));

  // ---- Agregação por campanha ----
  const byCampaign = new Map<string, AdRowRecord[]>();
  for (const r of rows) {
    const key = r.campaignName || '(sem campanha)';
    const list = byCampaign.get(key) || [];
    list.push(r);
    byCampaign.set(key, list);
  }

  const campaigns: CampaignSummary[] = Array.from(byCampaign.entries())
    .map(([campaignName, campRows]) => {
      const impressions = campRows.reduce((acc, r) => acc + (r.impressions || 0), 0);
      const conversationsStarted = campRows.reduce(
        (acc, r) => acc + (r.conversationsStarted || 0),
        0
      );
      const cAvgCpc = weightedAvg(campRows.map((r) => [r.cpc ?? 0, r.impressions]));
      const cAvgCpm = weightedAvg(campRows.map((r) => [r.cpm ?? 0, r.impressions]));
      const spendEstimate = campRows.reduce(
        (acc, r) => acc + estimateSpend(r.impressions, r.cpm),
        0
      );
      const uniqueAds = new Set(campRows.map((r) => r.adName));
      return {
        campaignName,
        impressions,
        conversationsStarted,
        avgCpc: cAvgCpc,
        avgCtr: estimateCtr(cAvgCpc, cAvgCpm) ?? 0,
        avgCpm: cAvgCpm,
        avgCostPerConversation:
          conversationsStarted > 0 ? spendEstimate / conversationsStarted : null,
        adsCount: uniqueAds.size,
        spendEstimate,
      };
    })
    .sort((a, b) => b.spendEstimate - a.spendEstimate);

  // ---- Agregação por anúncio (para ranking top/piores) ----
  const byAd = new Map<string, AdRowRecord[]>();
  for (const r of rows) {
    const key = `${r.adName}__${r.campaignName}`;
    const list = byAd.get(key) || [];
    list.push(r);
    byAd.set(key, list);
  }

  const adSummaries: AdSummary[] = Array.from(byAd.entries()).map(([, adRows]) => {
    const sorted = [...adRows].sort((a, b) => a.day.localeCompare(b.day));
    const impressions = sorted.reduce((acc, r) => acc + (r.impressions || 0), 0);
    const conversationsStarted = sorted.reduce(
      (acc, r) => acc + (r.conversationsStarted || 0),
      0
    );
    const aAvgCpc = weightedAvg(sorted.map((r) => [r.cpc ?? 0, r.impressions]));
    const aAvgCpm = weightedAvg(sorted.map((r) => [r.cpm ?? 0, r.impressions]));
    const spendEstimate = sorted.reduce(
      (acc, r) => acc + estimateSpend(r.impressions, r.cpm),
      0
    );

    // Tendência: compara primeira metade vs segunda metade do período por CPC
    let trend: AdSummary['trend'] = 'flat';
    if (sorted.length >= 2) {
      const mid = Math.floor(sorted.length / 2);
      const firstHalf = avg(sorted.slice(0, mid).map((r) => r.cpc ?? 0));
      const secondHalf = avg(sorted.slice(mid).map((r) => r.cpc ?? 0));
      if (firstHalf > 0) {
        const delta = (secondHalf - firstHalf) / firstHalf;
        if (delta > 0.1) trend = 'up'; // CPC subindo = pior
        else if (delta < -0.1) trend = 'down'; // CPC caindo = melhor
      }
    }

    return {
      adName: sorted[0].adName,
      campaignName: sorted[0].campaignName,
      impressions,
      conversationsStarted,
      avgCpc: aAvgCpc,
      avgCtr: estimateCtr(aAvgCpc, aAvgCpm) ?? 0,
      avgCpm: aAvgCpm,
      avgCostPerConversation:
        conversationsStarted > 0 ? spendEstimate / conversationsStarted : null,
      spendEstimate,
      trend,
    };
  });

  const ranked = adSummaries.filter((a) => a.conversationsStarted > 0);
  const topAds = [...ranked]
    .sort((a, b) => (a.avgCostPerConversation ?? Infinity) - (b.avgCostPerConversation ?? Infinity))
    .slice(0, 5);
  const worstAds = [...ranked]
    .sort((a, b) => (b.avgCostPerConversation ?? 0) - (a.avgCostPerConversation ?? 0))
    .slice(0, 5);

  return {
    totalImpressions,
    totalConversations,
    avgCpc,
    avgCtr,
    avgCpm,
    avgFrequency,
    totalSpendEstimate,
    avgCostPerConversation,
    periodStart,
    periodEnd,
    lastSyncedAt,
    daily,
    campaigns,
    topAds,
    worstAds,
  };
}
