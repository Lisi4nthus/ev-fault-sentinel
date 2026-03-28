import ReactMarkdown from 'react-markdown';
import type { FaultHistory } from '../../types';

interface HistoryDetailProps {
  item: FaultHistory;
  onClose: () => void;
}

function formatDate(dt: string): string {
  const d = new Date(dt);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function HistoryDetail({ item, onClose }: HistoryDetailProps) {
  const typeLabel = item.PROCESS_TYPE === 'CANCEL' ? '전체 취소' : '충전량 기반 결제';
  const typeBadgeClass =
    item.PROCESS_TYPE === 'CANCEL'
      ? 'bg-red-100 text-red-700'
      : 'bg-blue-100 text-blue-700';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">처리 상세 내역</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 기본 정보 */}
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <InfoItem label="충전 ID" value={item.RC_ID} mono />
            <InfoItem label="처리 시간" value={formatDate(item.PROCESSED_AT)} />
            <InfoItem label="충전소 ID" value={item.CP_ID} mono />
            <InfoItem label="충전기 ID" value={item.CS_ID} mono />
            <InfoItem label="처리자" value={item.ADMIN_ID} />
            <div>
              <span className="block text-xs font-medium text-slate-500 mb-1">처리 유형</span>
              <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-semibold ${typeBadgeClass}`}>
                {typeLabel}
              </span>
            </div>
          </div>

          {/* AI 판단 근거 */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">AI 판단 근거</h3>
            <div className="bg-slate-900 rounded-lg p-4 text-sm text-slate-200 leading-relaxed max-h-[300px] overflow-y-auto">
              <div className="prose prose-invert prose-sm max-w-none prose-headings:text-indigo-300 prose-strong:text-white prose-li:text-slate-300 prose-p:text-slate-300">
                <ReactMarkdown>{item.AI_REASON || '정보 없음'}</ReactMarkdown>
              </div>
            </div>
          </div>

          {/* 관리자 처리 사유 */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">관리자 처리 사유</h3>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 leading-relaxed">
              {item.ADMIN_REASON || '정보 없음'}
            </div>
          </div>
        </div>

        {/* 닫기 */}
        <div className="p-5 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <span className="block text-xs font-medium text-slate-500 mb-1">{label}</span>
      <span className={`text-sm text-slate-900 ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}
