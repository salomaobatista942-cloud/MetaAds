import clsx from 'clsx';

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  trend?: 'up' | 'down' | 'flat';
  trendIsGood?: 'up' | 'down'; // qual direção de trend é positiva para essa métrica
  accent?: boolean;
}

export function KpiCard({ label, value, hint, trend, trendIsGood, accent }: KpiCardProps) {
  const isPositiveTrend = trend && trendIsGood && trend === trendIsGood;
  const isNegativeTrend = trend && trendIsGood && trend !== 'flat' && trend !== trendIsGood;

  return (
    <div
      className={clsx(
        'bg-noise-card rounded-xl2 border border-base-700 p-5 shadow-card',
        accent && 'border-gold-500/40 shadow-glow'
      )}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-ink-500 mb-2.5">
        {label}
      </p>
      <div className="flex items-baseline gap-2">
        <span className="font-display text-2xl sm:text-[28px] text-ink-100 tabular leading-none">
          {value}
        </span>
        {trend && trend !== 'flat' && (
          <span
            className={clsx(
              'text-xs font-medium flex items-center gap-0.5',
              isPositiveTrend && 'text-sage-400',
              isNegativeTrend && 'text-ember-400',
              !trendIsGood && 'text-ink-500'
            )}
          >
            {trend === 'up' ? '↑' : '↓'}
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-ink-500 mt-2">{hint}</p>}
    </div>
  );
}
