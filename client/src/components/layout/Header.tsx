export default function Header() {
  return (
    <header className="bg-slate-900 text-white px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-sm">
            EV
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight">
              EV Fault Sentinel
            </h1>
            <p className="text-xs text-slate-400 leading-tight">
              EV 충전 장애 자동 진단 시스템
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
