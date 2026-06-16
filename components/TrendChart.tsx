'use client';

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { DailyTotals } from '@/types/ads';
import { formatCurrencyBRL, formatDayLabel, formatNumber } from '@/lib/format';

interface TrendChartProps {
  daily: DailyTotals[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;
  const spend = payload.find((p: any) => p.dataKey === 'spendEstimate')?.value ?? 0;
  const conversations =
    payload.find((p: any) => p.dataKey === 'conversationsStarted')?.value ?? 0;

  return (
    <div className="rounded-lg border border-gold-500/30 bg-base-900 px-3.5 py-2.5 shadow-glow">
      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-500 mb-1.5">
        {formatDayLabel(label)}
      </p>
      <p className="text-sm text-gold-300 tabular">{formatCurrencyBRL(spend)} investido</p>
      <p className="text-sm text-sage-400 tabular">{formatNumber(conversations)} conversas</p>
    </div>
  );
}

export function TrendChart({ daily }: TrendChartProps) {
  if (daily.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-ink-500 text-sm">
        Sem dados suficientes para exibir tendência.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={daily} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#272320" vertical={false} />
        <XAxis
          dataKey="day"
          tickFormatter={formatDayLabel}
          stroke="#6F6A62"
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: '#272320' }}
        />
        <YAxis
          yAxisId="spend"
          stroke="#6F6A62"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={48}
          tickFormatter={(v) => `${Math.round(v)}`}
        />
        <YAxis
          yAxisId="conv"
          orientation="right"
          stroke="#6F6A62"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          width={32}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(212,175,99,0.04)' }} />
        <Bar
          yAxisId="spend"
          dataKey="spendEstimate"
          fill="#D4AF63"
          fillOpacity={0.85}
          radius={[3, 3, 0, 0]}
          maxBarSize={28}
        />
        <Line
          yAxisId="conv"
          dataKey="conversationsStarted"
          stroke="#7FA888"
          strokeWidth={2}
          dot={{ r: 2.5, fill: '#7FA888', strokeWidth: 0 }}
          activeDot={{ r: 4 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
