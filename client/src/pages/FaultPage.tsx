import { useState, useCallback, useEffect, useRef } from 'react';
import type { SessionStatus } from '../types';
import { fetchJson } from '../api/client';
import { useFaultSessions } from '../hooks/useFaultSessions';
import { useAiDiagnosis } from '../hooks/useAiDiagnosis';
import DetectButton from '../components/fault/DetectButton';
import SessionList from '../components/fault/SessionList';
import DiagnosisPanel from '../components/fault/DiagnosisPanel';

export default function FaultPage() {
  const { sessions, loading, error, refetch } = useFaultSessions();
  const { streamText, result, isStreaming, startDiagnosis, reset } = useAiDiagnosis();

  const [selectedRcId, setSelectedRcId] = useState<string | null>(null);
  const [sessionStatuses, setSessionStatuses] = useState<Record<string, SessionStatus>>({});
  const [processing, setProcessing] = useState(false);
  const [processResult, setProcessResult] = useState<{
    rcId: string;
    processType: string;
    message: string;
  } | null>(null);

  // 자동 처리 방지용 ref (이미 처리한 result를 다시 처리하지 않도록)
  const autoProcessedRef = useRef<string | null>(null);

  // 세션 선택
  const handleSelect = useCallback(
    (rcId: string) => {
      if (rcId === selectedRcId) return;
      reset();
      setSelectedRcId(rcId);
      setProcessResult(null);
      autoProcessedRef.current = null;
    },
    [selectedRcId, reset],
  );

  // AI 진단 시작
  const handleStartDiagnosis = useCallback(() => {
    if (!selectedRcId || isStreaming) return;

    setSessionStatuses((prev) => ({ ...prev, [selectedRcId]: 'analyzing' }));
    setProcessResult(null);
    autoProcessedRef.current = null;
    startDiagnosis(selectedRcId);
  }, [selectedRcId, isStreaming, startDiagnosis]);

  // result가 도착하면 상태를 done으로 전환 + 자동 처리 실행
  useEffect(() => {
    if (selectedRcId && result && sessionStatuses[selectedRcId] === 'analyzing') {
      setSessionStatuses((prev) => ({ ...prev, [selectedRcId]: 'done' }));
    }
  }, [selectedRcId, result, sessionStatuses]);

  // 자동 처리 실행: result가 도착하고 스트리밍이 끝나면
  useEffect(() => {
    if (!selectedRcId || !result || isStreaming || processing) return;
    if (autoProcessedRef.current === selectedRcId) return;

    autoProcessedRef.current = selectedRcId;
    autoProcess(selectedRcId, result);
  }, [selectedRcId, result, isStreaming]);

  const autoProcess = async (rcId: string, resultData: typeof result) => {
    if (!resultData) return;

    setProcessing(true);
    try {
      await fetchJson(`/faults/${encodeURIComponent(rcId)}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          processType: resultData.processType,
          amount: resultData.amount,
          aiReason: streamText,
          adminReason: resultData.reason,
          adminId: 'admin01',
        }),
      });

      const typeLabel = resultData.processType === 'CANCEL' ? '전체 취소' : '충전량 기반 결제';
      setProcessResult({
        rcId,
        processType: resultData.processType,
        message: `${typeLabel} 처리가 완료되었습니다.`,
      });

      setSessionStatuses((prev) => {
        const next = { ...prev };
        delete next[rcId];
        return next;
      });
      await refetch();
    } catch (err) {
      setProcessResult({
        rcId,
        processType: 'ERROR',
        message: err instanceof Error ? `처리 실패: ${err.message}` : '처리에 실패했습니다.',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      {/* 상단: 감지 버튼 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">장애 세션 관리</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            충전중 상태로 방치된 장애 세션을 조회하고 AI 진단을 실행합니다
          </p>
        </div>
        <DetectButton onClick={refetch} loading={loading} />
      </div>

      {/* 에러 표시 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 두 열 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* 좌측: 세션 목록 (2/5) */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              미처리 장애 세션
            </h3>
            <SessionList
              sessions={sessions}
              selectedRcId={selectedRcId}
              sessionStatuses={sessionStatuses}
              onSelect={handleSelect}
            />
          </div>
        </div>

        {/* 우측: AI 진단 패널 (3/5) */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4 min-h-[400px]">
            <DiagnosisPanel
              selectedRcId={selectedRcId}
              streamText={streamText}
              result={result}
              isStreaming={isStreaming}
              onStartDiagnosis={handleStartDiagnosis}
              processing={processing}
            />

            {/* 처리 완료 배너 */}
            {processResult && (
              <div
                className={`mt-4 p-4 rounded-lg border ${
                  processResult.processType === 'ERROR'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-green-50 border-green-200 text-green-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {processResult.processType !== 'ERROR' && (
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  <span className="text-sm font-semibold">{processResult.message}</span>
                </div>
                <p className="text-xs mt-1 opacity-75">
                  처리 이력 탭에서 상세 내역을 확인할 수 있습니다.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
