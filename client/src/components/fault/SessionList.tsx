import type { FaultSession, SessionStatus } from '../../types';
import SessionCard from './SessionCard';

interface SessionListProps {
  sessions: FaultSession[];
  selectedRcId: string | null;
  sessionStatuses: Record<string, SessionStatus>;
  onSelect: (rcId: string) => void;
}

export default function SessionList({
  sessions,
  selectedRcId,
  sessionStatuses,
  onSelect,
}: SessionListProps) {
  if (sessions.length === 0) {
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
            d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p className="text-sm">장애 감지를 실행하여 세션을 조회하세요</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
      <p className="text-xs text-slate-500 mb-2">
        총 {sessions.length}건의 장애 세션
      </p>
      {sessions.map((session) => (
        <SessionCard
          key={session.RC_ID}
          session={session}
          status={sessionStatuses[session.RC_ID] || 'idle'}
          selected={selectedRcId === session.RC_ID}
          onClick={() => onSelect(session.RC_ID)}
        />
      ))}
    </div>
  );
}
