import { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { RadioSelector } from './components/RadioSelector';
import { SerialInput } from './components/SerialInput';
import { ResultDisplay } from './components/ResultDisplay';
import { HowToFind } from './components/HowToFind';
import { CommunityDB } from './components/CommunityDB';
import { Donation } from './components/Donation';
import { Footer } from './components/Footer';
import { AdPopup } from './components/AdPopup';
import { decode } from './decoder';
import type { DecodeResult, RadioType } from './decoder/types';

export default function App() {
  const [selectedType, setSelectedType] = useState<RadioType | null>(null);
  const [result, setResult] = useState<DecodeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // Popup state
  const [popups, setPopups] = useState<{ entry: boolean; generate: boolean }>({
    entry: false,
    generate: false,
  });

  // Show entry popup on first visit (once per session)
  useEffect(() => {
    if (!sessionStorage.getItem('adpopup_entry')) {
      setPopups((p) => ({ ...p, entry: true }));
    }
  }, []);

  const handleDecode = useCallback((serial: string) => {
    setIsLoading(true);
    setResult(null);

    setTimeout(() => {
      const decoded = decode(serial);
      setResult(decoded);
      setIsLoading(false);

      // Show generate popup after decode (once per session)
      if (decoded.code && !sessionStorage.getItem('adpopup_generate')) {
        setPopups((p) => ({ ...p, generate: true }));
      }
    }, 400);
  }, []);

  const handleReset = useCallback(() => {
    setResult(null);
    setIsLoading(false);
  }, []);

  const handleTypeSelect = useCallback((type: RadioType) => {
    setSelectedType(type);
    setResult(null);
  }, []);

  const closePopup = useCallback((key: 'entry' | 'generate') => {
    setPopups((p) => ({ ...p, [key]: false }));
  }, []);

  const effectiveType = selectedType || (result ? result.radioType : null);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Header />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10">
        <div className="space-y-6">
          {/* Hero */}
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Recover Your Ford Radio Code
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Enter your radio serial to get your 4-digit unlock code instantly.
            </p>
          </div>

          {/* Radio Type Selector */}
          <RadioSelector selected={selectedType} onSelect={handleTypeSelect} />

          {/* Serial Input & Decode */}
          <div className="rounded-2xl border border-slate-800/50 bg-slate-900/40 p-5 sm:p-6">
            {!result ? (
              <div className="space-y-4">
                <SerialInput
                  onDecode={handleDecode}
                  isLoading={isLoading}
                  placeholder={effectiveType === 'v' ? 'V654321' : 'M123456'}
                />
                {effectiveType && <HowToFind type={effectiveType} />}
              </div>
            ) : (
              <ResultDisplay result={result} onReset={handleReset} />
            )}
          </div>

          {/* Community Section (V-series only) */}
          {effectiveType === 'v' && !result && <CommunityDB />}

          {/* Donation */}
          <Donation />

          {/* About toggle */}
          <div className="text-center">
            <button
              onClick={() => setShowAbout(!showAbout)}
              className="text-xs font-medium text-slate-500 transition-colors hover:text-slate-300"
            >
              {showAbout ? 'Hide details' : 'About this project &rarr;'}
            </button>
          </div>

          {showAbout && (
            <section className="rounded-xl border border-slate-800 bg-slate-900/30 p-4">
              <h3 className="text-sm font-medium text-slate-300">Compatible Radios</h3>
              <div className="mt-2 grid gap-2 text-xs text-slate-400 sm:grid-cols-2">
                <div>
                  <p className="font-medium text-emerald-400">M-Series</p>
                  <ul className="mt-1 space-y-0.5">
                    <li>Ford 6000 CD / 4500 RDS / 4000 Traffic</li>
                    <li>Focus, Fiesta, Mondeo, Transit, Ka</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-violet-400">V-Series</p>
                  <ul className="mt-1 space-y-0.5">
                    <li>Ford 6000 CD (later) / Sony CD</li>
                    <li>Focus (2005+), Transit (2006+), Galaxy</li>
                  </ul>
                </div>
              </div>
              <p className="mt-3 text-[10px] text-slate-600">
                Not affiliated with Ford Motor Company. Community-supported project.
              </p>
            </section>
          )}
        </div>
      </main>

      {/* Entry Popup — first visit */}
      {popups.entry && (
        <AdPopup
          id="entry"
          title="Before You Get Your Code..."
          onContinue={() => closePopup('entry')}
        />
      )}

      {/* Generate Popup — after successful decode */}
      {popups.generate && (
        <AdPopup
          id="generate"
          title="Your Code is Ready!"
          onContinue={() => closePopup('generate')}
        />
      )}

      <Footer />
    </div>
  );
}
