import { useState, useCallback, type FormEvent, type ChangeEvent } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';

interface SerialInputProps {
  onDecode: (serial: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

export function SerialInput({ onDecode, isLoading, placeholder = 'M123456' }: SerialInputProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Only allow M, V, and digits
    const filtered = raw.replace(/[^MVmv\d]/g, '').toUpperCase();
    setValue(filtered);
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = value.trim();

      if (!trimmed) {
        setError('Please enter a serial number.');
        return;
      }

      if (!/^[MV]\d{6}$/.test(trimmed)) {
        if (!/^[MV]/.test(trimmed)) {
          setError('Serial must start with "M" or "V".');
        } else {
          setError(`Invalid format. "${trimmed[0]}" must be followed by exactly 6 digits.`);
        }
        return;
      }

      setError(null);
      onDecode(trimmed);
    },
    [value, onDecode],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !isLoading) {
        handleSubmit(e as unknown as FormEvent);
      }
    },
    [handleSubmit, isLoading],
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <KeyRound className="h-4 w-4 text-slate-500" />
        </div>
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          maxLength={7}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          disabled={isLoading}
          aria-label="Radio serial number"
          className={`w-full rounded-xl border-2 bg-slate-800/50 py-3.5 pl-11 pr-4 text-lg font-mono tracking-widest text-white placeholder-slate-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50 ${
            error
              ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/30'
              : 'border-slate-700/50 focus:border-emerald-500 focus:ring-emerald-500/30'
          }`}
        />
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-red-400" role="alert">
          <svg className="h-3.5 w-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading || !value}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:from-emerald-500 hover:to-teal-500 hover:shadow-emerald-500/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Decoding...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            Decode
          </>
        )}
      </button>
    </form>
  );
}