import { useState, useCallback, useEffect } from 'react';
import type { FaultHistory } from '../types';
import { fetchJson } from '../api/client';

export function useHistory() {
  const [history, setHistory] = useState<FaultHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchJson<{ success: boolean; data: FaultHistory[] }>('/history');
      setHistory(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '처리 이력 조회에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { history, loading, error, refetch };
}
