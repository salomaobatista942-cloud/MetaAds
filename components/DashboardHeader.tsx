'use client';

import clsx from 'clsx';
import type { DateRangePreset } from '@/types/ads';
import { formatRelativeTime } from '@/lib/format';

interface DashboardHeaderProps {
  range: DateRangePreset;
  onRangeChange: (range: DateRangePreset) => void;
  lastSyncedAt: string | null;
  onRefresh: () => void;
  isLoading: boolean;
}

const RANGE_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: '7d', label: '7 dias' },
  { value: '14d', label: '14 dias' },
  { value: '30d', label: '30 dias' },
  { value: 'all', label: 'Tudo' },
];

export function DashboardHeader({
  range,
  onRangeChange,
  lastSyncedAt,
  onRefresh,
  isLoading,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-5 border-b border-base-700 pb-6 mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-400/80 mb-2">
          Dômma · Performance de Tráfego
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-ink-100 leading-tight">
          Painel de Métricas
        </h1>
        <div className="flex items-center gap-2 mt-2">
          <span
            className={clsx(
              'h-1.5 w-1.5 rounded-full',
              isLoading ? 'bg-gold-400 animate-pulse' : 'bg-sage-400'
            )}
          />
          <p className="text-sm text-ink-300">
            Sincronizado automaticamente do Meta Ads via Adveronix · última leitura{' '}
            <span className="text-ink-100">{formatRelativeTime(lastSyncedAt)}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-full border border-base-700 bg-base-900 p-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onRangeChange(opt.value)}
              className={clsx(
                'px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors',
                range === opt.value
                  ? 'bg-gold-400 text-base-950'
                  : 'text-ink-300 hover:text-ink-100'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <button
          onClick={onRefresh}
          aria-label="Atualizar agora"
          className="rounded-full border border-base-700 bg-base-900 p-2.5 text-ink-300 hover:text-gold-400 hover:border-gold-500/50 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={clsx('h-4 w-4', isLoading && 'animate-spin')}
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </button>
      </div>
    </header>
  );
}
