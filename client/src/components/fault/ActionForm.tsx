import { useState } from 'react';
import type { AiResult } from '../../types';

interface ActionFormProps {
  result: AiResult;
  onProcess: (adminReason: string, adminId: string) => void;
  processing: boolean;
}

export default function ActionForm({ result, onProcess, processing }: ActionFormProps) {
  const [adminReason, setAdminReason] = useState(result.reason);
  const [adminId, setAdminId] = useState('admin01');
  const [showConfirm, setShowConfirm] = useState(false);

  const processTypeLabel =
    result.processType === 'CANCEL' ? '전체 취소' : '충전량 기반 결제';
  const processTypeColor =
    result.processType === 'CANCEL'
      ? 'bg-red-100 text-red-700'
      : 'bg-blue-100 text-blue-700';

  const handleSubmit = () => {
    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }
    onProcess(adminReason, adminId);
    setShowConfirm(false);
  };

  return (
    <div className="mt-4 space-y-4 border-t border-slate-200 pt-4">
      {/* 처리 유형 + 금액 */}
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-semibold ${processTypeColor}`}
        >
          {processTypeLabel}
        </span>
        <span className="text-sm font-medium text-slate-700">
          예상 처리 금액:{' '}
          <span className="font-bold text-slate-900">
            {(result.amount ?? 0).toLocaleString()}원
          </span>
        </span>
      </div>

      {/* 관리자 사유 */}
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">
          처리 사유 (수정 가능)
        </label>
        <textarea
          value={adminReason}
          onChange={(e) => setAdminReason(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
        />
      </div>

      {/* 처리자 ID */}
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">
          처리자 ID
        </label>
        <input
          type="text"
          value={adminId}
          onChange={(e) => setAdminId(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* 실행 버튼 */}
      {showConfirm && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
          DB 보정을 실행하시겠습니까? 이 작업은 되돌릴 수 없습니다.
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          disabled={processing || !adminReason.trim() || !adminId.trim()}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            showConfirm
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-orange-500 text-white hover:bg-orange-600'
          }`}
        >
          {processing && (
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          )}
          {processing
            ? '처리 중...'
            : showConfirm
              ? '확인 - 처리 실행'
              : '처리 실행'}
        </button>
        {showConfirm && (
          <button
            onClick={() => setShowConfirm(false)}
            className="px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            취소
          </button>
        )}
      </div>
    </div>
  );
}
