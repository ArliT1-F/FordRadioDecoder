import { Coffee, Heart, ExternalLink } from 'lucide-react';

export function Donation() {
  return (
    <div className="rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5 p-5 sm:p-6">
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20">
          <Coffee className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-amber-300">Support FordRadioFix</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            This tool is free and supported by donations. If it saved you time, consider buying a coffee.
          </p>
        </div>
        <a
          href="https://ko-fi.com/fordradiocode"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-3 font-semibold text-white shadow-lg shadow-amber-600/20 transition-all duration-200 hover:from-amber-500 hover:to-orange-500 active:scale-[0.98]"
        >
          <Heart className="h-4 w-4" />
          Buy me a coffee
          <ExternalLink className="h-3.5 w-3.5 opacity-70" />
        </a>
      </div>
    </div>
  );
}
