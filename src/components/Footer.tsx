export function Footer() {
  return (
    <footer className="border-t border-slate-800/50 bg-slate-900/20">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="text-xs text-slate-500">
            <p className="font-medium text-slate-400">FordRadioFix</p>
            <p className="mt-0.5">Not affiliated with Ford Motor Company.</p>
            <p className="mt-0.5">MIT License</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="text-slate-700">v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
