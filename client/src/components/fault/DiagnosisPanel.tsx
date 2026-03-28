import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import type { AiResult } from '../../types';

interface DiagnosisPanelProps {
  selectedRcId: string | null;
  streamText: string;
  result: AiResult | null;
  isStreaming: boolean;
  onStartDiagnosis: () => void;
  processing: boolean;
}

export default function DiagnosisPanel({
  selectedRcId,
  streamText,
  result,
  isStreaming,
  onStartDiagnosis,
  processing,
}: DiagnosisPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 스트리밍 텍스트 자동 스크롤
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [streamText]);

  if (!selectedRcId) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 py-20">
        <svg
          className="w-16 h-16 mb-4 text-slate-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
        <p className="text-sm">세션을 선택하여 AI 진단을 시작하세요</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">AI 진단</h3>
          <p className="text-xs text-slate-500 font-mono mt-0.5">{selectedRcId}</p>
        </div>
        <button
          onClick={onStartDiagnosis}
          disabled={isStreaming}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isStreaming ? '분석 중...' : '진단 시작'}
        </button>
      </div>

      {/* 스트리밍 텍스트 영역 */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-[200px] max-h-[400px] overflow-y-auto bg-slate-900 rounded-lg p-5 text-sm text-slate-200 leading-relaxed"
      >
        {streamText ? (
          <div className="prose prose-invert prose-sm max-w-none prose-headings:text-indigo-300 prose-strong:text-white prose-li:text-slate-300 prose-p:text-slate-300">
            <ReactMarkdown>{streamText}</ReactMarkdown>
            {isStreaming && (
              <span className="inline-block w-2 h-4 bg-indigo-400 ml-0.5 animate-pulse" />
            )}
          </div>
        ) : (
          <span className="text-slate-500">
            {isStreaming
              ? '분석을 시작합니다...'
              : '"진단 시작" 버튼을 클릭하세요'}
          </span>
        )}
      </div>

      {/* 자동 처리 중 표시 */}
      {result && !isStreaming && processing && (
        <div className="mt-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg text-sm text-indigo-700 flex items-center gap-2">
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          DB 보정 처리 중...
        </div>
      )}
    </div>
  );
}
