import { useState } from 'react';
import { CheckCircle2, AlertCircle, ShieldCheck, Database, Users, ThumbsUp, ThumbsDown } from 'lucide-react';
import type { DecodeResult } from '../decoder/types';
import { submitToDatabase } from '../decoder';

interface ResultDisplayProps {
  result: DecodeResult | null;
  onReset: () => void;
}

const confidenceColor = (c: number) => {
  if (c >= 0.95) return 'text-emerald-400';
  if (c >= 0.7) return 'text-amber-400';
  return 'text-slate-400';
};

const confidenceBg = (c: number) => {
  if (c >= 0.95) return 'bg-emerald-500/10 border-emerald-500/30';
  if (c >= 0.7) return 'bg-amber-500/10 border-amber-500/30';
  return 'bg-slate-800/50 border-slate-700/50';
};

const sourceIcon = (source: string) => {
  switch (source) {
    case 'algorithm': return <ShieldCheck className="h-4 w-4 text-emerald-400" />;
    case 'database': return <Database className="h-4 w-4 text-violet-400" />;
    case 'community': return <Users className="h-4 w-4 text-amber-400" />;
    default: return null;
  }
};

const sourceLabel = (source: string) => {
  switch (source) {
    case 'algorithm': return 'Algorithm';
    case 'database': return 'Verified Database';
    case 'community': return 'Community';
    default: return 'Unknown';
  }
};

export function ResultDisplay({ result, onReset }: ResultDisplayProps) {
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  if (!result) return null;

  if (result.source === 'error' || !result.code) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-red-300">Unable to Decode</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">{result.error}</p>
            <button onClick={onReset} className="mt-3 text-sm font-medium text-red-400 transition-colors hover:text-red-300">
              Try again &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleFeedback = (type: 'correct' | 'wrong') => {
    setFeedback(type);
    setFeedbackSubmitted(true);

    if (type === 'wrong' && result.radioType === 'v') {
      submitToDatabase(result.serial, 'WRONG');
    }
    if (type === 'correct' && result.radioType === 'v' && result.code) {
      submitToDatabase(result.serial, result.code!);
    }
  };

  return (
    <div className="space-y-4">
      {/* Code Display */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-6 text-center">
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-teal-500/10 blur-2xl" />

        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-emerald-400/80">
          Unlock Code
        </p>
        <div className="relative">
          <p className="text-6xl font-bold tracking-[0.2em] text-white">
            {result.code.split('').map((d, i) => (
              <span
                key={i}
                className="inline-block animate-in fade-in slide-in-from-bottom-2 fill-mode-backwards"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {d}
              </span>
            ))}
          </p>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Press buttons 1-4 for each digit, then hold button 5 to save
        </p>
      </div>

      {/* Metadata */}
      <div className={`rounded-xl border p-4 ${confidenceBg(result.confidence)}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {sourceIcon(result.source)}
            <span className="text-sm text-slate-400">{sourceLabel(result.source)}</span>
          </div>
          <span className={`text-xs font-medium ${confidenceColor(result.confidence)}`}>
            {(result.confidence * 100).toFixed(0)}% confidence
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <CheckCircle2 className="h-3 w-3" />
          <span>Serial: <span className="font-mono text-slate-300">{result.serial}</span></span>
        </div>
      </div>

      {/* Feedback */}
      {!feedbackSubmitted ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="mb-3 text-center text-xs font-medium text-slate-400">
            Did this code work?
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleFeedback('correct')}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-400 transition-all hover:bg-emerald-500/20 active:scale-[0.98]"
            >
              <ThumbsUp className="h-4 w-4" />
              Yes
            </button>
            <button
              onClick={() => handleFeedback('wrong')}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 transition-all hover:bg-red-500/20 active:scale-[0.98]"
            >
              <ThumbsDown className="h-4 w-4" />
              No
            </button>
          </div>
        </div>
      ) : (
        <div className={`rounded-xl border p-4 ${
          feedback === 'correct' ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'
        }`}>
          <p className="text-center text-sm text-slate-400">
            {feedback === 'correct' ? 'Thanks for confirming!' : 'Thanks for reporting.'}
          </p>
        </div>
      )}

      <button
        onClick={onReset}
        className="w-full rounded-xl border border-slate-700/50 bg-slate-800/50 px-4 py-3 text-sm font-medium text-slate-400 transition-all hover:border-slate-600 hover:bg-slate-800 hover:text-white"
      >
        Decode another serial
      </button>
    </div>
  );
}