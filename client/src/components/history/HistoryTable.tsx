import { useState } from 'react';
import type { FaultHistory } from '../../types';
import HistoryDetail from './HistoryDetail';

interface HistoryTableProps {
  history: FaultHistory[];
}

function formatDate(dt: string): string {
  const d = new Date(dt);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function ProcessTypeBadge({ type }: { type: string }) {
  if (type === 'CANCEL') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">
        전체취소
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-700">
      충전결제
    </span>
  );
}

export default function HistoryTable({ history }: HistoryTableProps) {
  const [selected, setSelected] = useState<FaultHistory | null>(null);

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <svg
          className="w-12 h-12 mb-3 text-slate-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="text-sm">처리 이력이 없습니다</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                처리시간
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                충전ID
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                충전소 / 충전기
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                처리유형
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                AI 판단
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                관리자 사유
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                처리자
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((item) => (
              <tr
                key={item.HISTORY_ID}
                onClick={() => setSelected(item)}
                className="hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                  {formatDate(item.PROCESSED_AT)}
                </td>
                <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                  {item.RC_ID.length > 16
                    ? item.RC_ID.slice(0, 16) + '...'
                    : item.RC_ID}
                </td>
                <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                  {item.CP_ID} / {item.CS_ID}
                </td>
                <td className="py-3 px-4">
                  <ProcessTypeBadge type={item.PROCESS_TYPE} />
                </td>
                <td className="py-3 px-4 text-slate-600 max-w-xs">
                  <p className="line-clamp-2 text-xs leading-relaxed">
                    {item.AI_REASON}
                  </p>
                </td>
                <td className="py-3 px-4 text-slate-600 max-w-xs">
                  <p className="line-clamp-2 text-xs leading-relaxed">
                    {item.ADMIN_REASON}
                  </p>
                </td>
                <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                  {item.ADMIN_ID}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 상세 모달 */}
      {selected && (
        <HistoryDetail item={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
