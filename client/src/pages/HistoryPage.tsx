import { useHistory } from '../hooks/useHistory';
import HistoryTable from '../components/history/HistoryTable';

export default function HistoryPage() {
  const { history, loading, error, refetch } = useHistory();

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">처리 이력</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            장애 처리 완료된 세션의 이력을 확인합니다
          </p>
        </div>
        <button
          onClick={refetch}
          disabled={loading}
          className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
        >
          {loading ? '조회 중...' : '새로고침'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200">
        {loading && history.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <svg
              className="animate-spin h-6 w-6 mr-2"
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
            <span className="text-sm">조회 중...</span>
          </div>
        ) : (
          <HistoryTable history={history} />
        )}
      </div>
    </div>
  );
}
