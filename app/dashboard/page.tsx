'use client';

import { useState } from 'react';
import type { DateRangePreset } from '@/types/ads';
import { useDashboardData } from '@/lib/useDashboardData';
import { DashboardHeader } from '@/components/DashboardHeader';
import { KpiGrid } from '@/components/KpiGrid';
import { TrendChart } from '@/components/TrendChart';
import { CampaignTable } from '@/components/CampaignTable';
import { AdRankList } from '@/components/AdRankList';
import { SectionCard } from '@/components/SectionCard';
import { DashboardSkeleton, DashboardError } from '@/components/DashboardStates';

export default function DashboardPage() {
  const [range, setRange] = useState<DateRangePreset>('14d');
  const { data, isLoading, error, refetch } = useDashboardData(range);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <DashboardHeader
        range={range}
        onRangeChange={setRange}
        lastSyncedAt={data?.lastSyncedAt ?? null}
        onRefresh={refetch}
        isLoading={isLoading}
      />

      {error && <DashboardError message={error} onRetry={refetch} />}

      {!error && isLoading && !data && <DashboardSkeleton />}

      {!error && data && (
        <div className="flex flex-col gap-6">
          <KpiGrid summary={data} />

          <SectionCard
            title="Investimento e conversas por dia"
            subtitle="Barras: investimento estimado (R$) · Linha: conversas iniciadas"
          >
            <TrendChart daily={data.daily} />
          </SectionCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SectionCard title="Melhores anúncios" subtitle="Menor custo por conversa">
              <AdRankList ads={data.topAds} variant="best" />
            </SectionCard>
            <SectionCard title="Anúncios para revisar" subtitle="Maior custo por conversa">
              <AdRankList ads={data.worstAds} variant="worst" />
            </SectionCard>
          </div>

          <SectionCard
            title="Campanhas"
            subtitle="* CTR estimado a partir de CPC e CPM — ver nota de dados"
          >
            <CampaignTable campaigns={data.campaigns} />
          </SectionCard>

          <p className="text-[11px] text-ink-500 text-center font-mono pt-2">
            * A coluna de CTR original da planilha vem com erro de formatação na
            extensão Adveronix (grava data em vez de percentual). O CTR exibido
            aqui é estimado a partir de CPC e CPM até a correção na fonte.
          </p>
        </div>
      )}
    </main>
  );
}
