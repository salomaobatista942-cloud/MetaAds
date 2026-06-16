import type { CampaignSummary } from '@/types/ads';
import { formatCurrencyBRL, formatNumber, formatPercent } from '@/lib/format';

export function CampaignTable({ campaigns }: { campaigns: CampaignSummary[] }) {
  if (campaigns.length === 0) {
    return <p className="text-sm text-ink-500 py-6">Sem campanhas no período.</p>;
  }

  return (
    <>
      {/* Desktop / tablet: tabela */}
      <div className="hidden sm:block overflow-x-auto -mx-1">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-base-700">
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium">
                Campanha
              </th>
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium text-right">
                Anúncios
              </th>
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium text-right">
                Impressões
              </th>
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium text-right">
                Conversas
              </th>
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium text-right">
                CPC
              </th>
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium text-right">
                CTR*
              </th>
              <th className="font-mono text-[10px] uppercase tracking-wider text-ink-500 px-3 py-3 font-medium text-right">
                Investido
              </th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr
                key={c.campaignName}
                className="border-b border-base-800 hover:bg-base-900/60 transition-colors"
              >
                <td className="px-3 py-3 text-ink-100 max-w-[280px] truncate" title={c.campaignName}>
                  {c.campaignName}
                </td>
                <td className="px-3 py-3 text-right text-ink-300 tabular">{c.adsCount}</td>
                <td className="px-3 py-3 text-right text-ink-300 tabular">
                  {formatNumber(c.impressions)}
                </td>
                <td className="px-3 py-3 text-right text-ink-100 tabular">
                  {formatNumber(c.conversationsStarted)}
                </td>
                <td className="px-3 py-3 text-right text-ink-300 tabular">
                  {formatCurrencyBRL(c.avgCpc)}
                </td>
                <td className="px-3 py-3 text-right text-ink-300 tabular">
                  {formatPercent(c.avgCtr)}
                </td>
                <td className="px-3 py-3 text-right text-gold-300 tabular font-medium">
                  {formatCurrencyBRL(c.spendEstimate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <div className="sm:hidden flex flex-col gap-3">
        {campaigns.map((c) => (
          <div
            key={c.campaignName}
            className="rounded-lg border border-base-700 bg-base-900/60 p-4"
          >
            <p className="text-ink-100 text-sm font-medium mb-3 leading-snug">
              {c.campaignName}
            </p>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-500">Anúncios</span>
                <span className="text-ink-300 tabular">{c.adsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Conversas</span>
                <span className="text-ink-100 tabular">{formatNumber(c.conversationsStarted)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Impressões</span>
                <span className="text-ink-300 tabular">{formatNumber(c.impressions)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">CPC</span>
                <span className="text-ink-300 tabular">{formatCurrencyBRL(c.avgCpc)}</span>
              </div>
            </div>
            <div className="flex justify-between items-baseline mt-3 pt-3 border-t border-base-800">
              <span className="text-[10px] uppercase tracking-wider text-ink-500 font-mono">
                Investido
              </span>
              <span className="text-gold-300 font-medium tabular">
                {formatCurrencyBRL(c.spendEstimate)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
