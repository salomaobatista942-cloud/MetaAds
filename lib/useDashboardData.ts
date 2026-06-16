'use client';

import { useEffect, useState, useCallback } from 'react';
import type { DashboardSummary, DateRangePreset } from '@/types/ads';

interface UseDashboardDataResult {
  data: DashboardSummary | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

// Reconsulta a API a cada 5 minutos — não precisa ser tão frequente
// quanto o sync (2h), só precisa garantir que a tela nunca fique muito
// desatualizada se ficar aberta o dia inteiro num monitor/TV.
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function useDashboardData(range: DateRangePreset): UseDashboardDataResult {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`/api/metrics?range=${range}`, { cache: 'no-store' });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Erro ao buscar métricas (${res.status})`);
      }
      const json: DashboardSummary = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido ao buscar métricas.');
    } finally {
      setIsLoading(false);
    }
  }, [range]);

  useEffect(() => {
    setIsLoading(true);
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}
