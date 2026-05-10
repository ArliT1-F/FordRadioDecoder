import type { RadioType } from '../decoder/types';
import { Radio, Disc3 } from 'lucide-react';

interface RadioSelectorProps {
  selected: RadioType | null;
  onSelect: (type: RadioType) => void;
}

export function RadioSelector({ selected, onSelect }: RadioSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        onClick={() => onSelect('m')}
        className={`group relative overflow-hidden rounded-xl border-2 p-4 text-left transition-all duration-200 ${
          selected === 'm'
            ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
            : 'border-slate-700/50 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800'
        }`}
        aria-pressed={selected === 'm'}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Disc3 className={`h-4 w-4 ${selected === 'm' ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className={`font-semibold ${selected === 'm' ? 'text-emerald-300' : 'text-slate-200'}`}>
                M-Series
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Ford 6000CD, 4500 RDS<br />
              Focus, Fiesta, Mondeo
            </p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
            Offline
          </span>
        </div>
        <p className="mt-2 text-[10px] text-slate-500">Example: M123456</p>
      </button>

      <button
        onClick={() => onSelect('v')}
        className={`group relative overflow-hidden rounded-xl border-2 p-4 text-left transition-all duration-200 ${
          selected === 'v'
            ? 'border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/10'
            : 'border-slate-700/50 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800'
        }`}
        aria-pressed={selected === 'v'}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Radio className={`h-4 w-4 ${selected === 'v' ? 'text-violet-400' : 'text-slate-400'}`} />
              <span className={`font-semibold ${selected === 'v' ? 'text-violet-300' : 'text-slate-200'}`}>
                V-Series
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Ford Sony audio, 6000CD<br />
              Focus, Transit, Galaxy
            </p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
            Hybrid
          </span>
        </div>
        <p className="mt-2 text-[10px] text-slate-500">Example: V654321</p>
      </button>
    </div>
  );
}