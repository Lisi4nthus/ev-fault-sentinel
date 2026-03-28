import { useState, useCallback } from 'react';
import type { FaultSession } from '../types';
import { fetchJson } from '../api/client';

export function useFaultSessions() {
  const [sessions, setSessions] = useState<FaultSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchJson<{ success: boolean; data: FaultSession[] }>('/faults');
      setSessions(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '장애 세션 조회에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { sessions, loading, error, refetch };
}
