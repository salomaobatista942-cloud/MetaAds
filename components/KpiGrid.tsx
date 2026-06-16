import type { DashboardSummary } from '@/types/ads';
import { KpiCard } from './KpiCard';
import {
  formatCurrencyBRL,
  formatNumber,
  formatDecimal,
  formatPercent,
} from '@/lib/format';

export function KpiGrid({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <KpiCard
        label="Investimento estimado"
        value={formatCurrencyBRL(summary.totalSpendEstimate)}
        hint="impressões × CPM"
        accent
      />
      <KpiCard
        label="Conversas iniciadas"
        value={formatNumber(summary.totalConversations)}
        hint="mensagens via Meta Ads"
      />
      <KpiCard
        label="Custo por conversa"
        value={
          summary.avgCostPerConversation !== null
            ? formatCurrencyBRL(summary.avgCostPerConversation)
            : '—'
        }
        hint="investimento ÷ conversas"
      />
      <KpiCard
        label="Impressões"
        value={formatNumber(summary.totalImpressions)}
        hint="período selecionado"
      />
      <KpiCard
        label="CPC médio"
        value={formatCurrencyBRL(summary.avgCpc)}
        hint="custo por clique"
      />
      <KpiCard
        label="CPM médio"
        value={formatCurrencyBRL(summary.avgCpm)}
        hint="custo por mil impressões"
      />
      <KpiCard
        label="CTR estimado"
        value={formatPercent(summary.avgCtr)}
        hint="estimado via CPC/CPM*"
      />
      <KpiCard
        label="Frequência média"
        value={formatDecimal(summary.avgFrequency, 2)}
        hint="exibições por pessoa"
      />
    </div>
  );
}
