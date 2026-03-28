import { useState, useRef, useCallback } from 'react';
import type { AiResult } from '../types';
import { sseUrl } from '../api/client';

export function useAiDiagnosis() {
  const [streamText, setStreamText] = useState('');
  const [result, setResult] = useState<AiResult | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const close = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    close();
    setStreamText('');
    setResult(null);
    setIsStreaming(false);
  }, [close]);

  const startDiagnosis = useCallback((rcId: string) => {
    // 이전 연결 정리
    close();
    setStreamText('');
    setResult(null);
    setIsStreaming(true);

    const es = new EventSource(sseUrl(`/diagnosis/${encodeURIComponent(rcId)}`));
    eventSourceRef.current = es;

    es.addEventListener('chunk', (e: MessageEvent) => {
      setStreamText((prev) => prev + e.data);
    });

    es.addEventListener('result', (e: MessageEvent) => {
      try {
        const parsed: AiResult = JSON.parse(e.data);
        setResult(parsed);
      } catch {
        console.error('AI 결과 파싱 실패:', e.data);
      }
    });

    es.addEventListener('done', () => {
      setIsStreaming(false);
      es.close();
      eventSourceRef.current = null;
    });

    es.addEventListener('error', () => {
      setIsStreaming(false);
      es.close();
      eventSourceRef.current = null;
    });
  }, [close]);

  return { streamText, result, isStreaming, startDiagnosis, reset };
}
