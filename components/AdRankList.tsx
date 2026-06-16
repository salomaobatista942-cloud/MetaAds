import clsx from 'clsx';
import type { AdSummary } from '@/types/ads';
import { formatCurrencyBRL, formatNumber } from '@/lib/format';

interface AdRankListProps {
  ads: AdSummary[];
  variant: 'best' | 'worst';
}

export function AdRankList({ ads, variant }: AdRankListProps) {
  if (ads.length === 0) {
    return (
      <p className="text-sm text-ink-500 py-4">
        Sem anúncios com conversas registradas no período.
      </p>
    );
  }

  return (
    <ol className="flex flex-col gap-2.5">
      {ads.map((ad, i) => (
        <li
          key={`${ad.adName}-${ad.campaignName}`}
          className="flex items-center gap-3 rounded-lg border border-base-800 bg-base-900/40 px-3.5 py-3"
        >
          <span
            className={clsx(
              'font-mono text-xs h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0',
              variant === 'best' ? 'bg-sage-400/15 text-sage-400' : 'bg-ember-400/15 text-ember-400'
            )}
          >
            {i + 1}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-ink-100 truncate" title={ad.adName}>
              {ad.adName}
            </p>
            <p className="text-xs text-ink-500 truncate" title={ad.campaignName}>
              {ad.campaignName}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p
              className={clsx(
                'text-sm font-medium tabular',
                variant === 'best' ? 'text-sage-400' : 'text-ember-400'
              )}
            >
              {ad.avgCostPerConversation !== null
                ? formatCurrencyBRL(ad.avgCostPerConversation)
                : '—'}
            </p>
            <p className="text-[11px] text-ink-500 tabular">
              {formatNumber(ad.conversationsStarted)} conversas
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
