import { useState, useCallback, type FormEvent } from 'react';
import { Upload, Database, Shield, CheckCircle2, AlertTriangle, BookOpen } from 'lucide-react';
import { getDatabaseStats, submitToDatabase, getMSeriesStats } from '../decoder';

export function CommunityDB() {
  const [isOpen, setIsOpen] = useState(false);
  const [serial, setSerial] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const stats = (() => {
    const v = getDatabaseStats();
    const m = getMSeriesStats();
    return { totalV: v.totalEntries, verifiedV: v.verifiedEntries, communityV: v.communityEntries, unverifiedV: v.unverifiedEntries, totalM: m.totalEntries };
  })();

  const handleSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    const s = serial.toUpperCase().trim();
    const c = code.trim();
    if (!/^V\d{6}$/.test(s)) {
      setMessage({ type: 'error', text: 'Enter a valid V-series serial (V + 6 digits).' });
      return;
    }
    if (!/^\d{4}$/.test(c)) {
      setMessage({ type: 'error', text: 'Code must be 4 digits.' });
      return;
    }
    submitToDatabase(s, c);
    setMessage({ type: 'success', text: 'Thanks! Your contribution helps others.' });
    setSerial('');
    setCode('');
    setTimeout(() => setMessage(null), 4000);
  }, [serial, code]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/30">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-4 text-left transition-colors hover:text-white"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-medium text-slate-300">V-Series Database</span>
          <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-400">
            {stats.totalV + stats.totalM} codes
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-slate-800 px-4 pb-4 pt-3">
          <div className="mb-4 grid grid-cols-5 gap-2">
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2 text-center">
              <CheckCircle2 className="mx-auto h-3 w-3 text-emerald-400" />
              <p className="mt-1 text-sm font-bold text-emerald-300">{stats.verifiedV}</p>
              <p className="text-[9px] text-slate-500">Verified</p>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2 text-center">
              <BookOpen className="mx-auto h-3 w-3 text-amber-400" />
              <p className="mt-1 text-sm font-bold text-amber-300">{stats.communityV}</p>
              <p className="text-[9px] text-slate-500">Community</p>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-2 text-center">
              <AlertTriangle className="mx-auto h-3 w-3 text-slate-400" />
              <p className="mt-1 text-sm font-bold text-slate-300">{stats.unverifiedV}</p>
              <p className="text-[9px] text-slate-500">Pending</p>
            </div>
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-2 text-center">
              <Database className="mx-auto h-3 w-3 text-blue-400" />
              <p className="mt-1 text-sm font-bold text-blue-300">{stats.totalM}</p>
              <p className="text-[9px] text-slate-500">M-Codes</p>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-2 text-center">
              <Shield className="mx-auto h-3 w-3 text-slate-400" />
              <p className="mt-1 text-sm font-bold text-slate-300">{stats.totalV + stats.totalM}</p>
              <p className="text-[9px] text-slate-500">Total</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <Upload className="h-3 w-3" />
              Know a V-series code? Submit it here.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={serial}
                onChange={(e) => setSerial(e.target.value.toUpperCase().replace(/[^V\d]/g, ''))}
                placeholder="V123456"
                maxLength={7}
                className="w-28 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-2 font-mono text-sm text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30"
              />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="1234"
                maxLength={4}
                className="w-20 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-2 font-mono text-sm text-white placeholder-slate-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30"
              />
              <button
                type="submit"
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
              >
                Submit
              </button>
            </div>
            {message && (
              <p className={`flex items-center gap-1 text-xs ${message.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`} role="alert">
                <Shield className="h-3 w-3" />
                {message.text}
              </p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}