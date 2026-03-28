import type { FaultSession, SessionStatus } from '../../types';

interface SessionCardProps {
  session: FaultSession;
  status: SessionStatus;
  selected: boolean;
  onClick: () => void;
}

function formatDate(dt: string): string {
  const d = new Date(dt);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function StatusBadge({ status }: { status: SessionStatus }) {
  switch (status) {
    case 'idle':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
          분석 전
        </span>
      );
    case 'analyzing':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700 animate-pulse">
          분석 중
        </span>
      );
    case 'done':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
          판단 완료
        </span>
      );
  }
}

export default function SessionCard({ session, status, selected, onClick }: SessionCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg border transition-all ${
        selected
          ? 'border-indigo-400 bg-indigo-50 shadow-sm'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-900">
            {session.CP_ID}
          </span>
          <span className="text-xs text-slate-400">/</span>
          <span className="text-sm text-slate-600">{session.CS_ID}</span>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>충전 ID:</span>
          <span className="font-mono text-slate-700">
            {session.RC_ID.length > 16
              ? session.RC_ID.slice(0, 16) + '...'
              : session.RC_ID}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>충전시작:</span>
          <span className="text-slate-700">{formatDate(session.CH_ST_DT)}</span>
        </div>
        {session.CH_US_AMT != null && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>사용전력량:</span>
            <span className="text-slate-700">{session.CH_US_AMT} kWh</span>
          </div>
        )}
      </div>
    </button>
  );
}
