import { useEffect, useState, useCallback, useRef } from 'react';
import { Timer, ExternalLink } from 'lucide-react';

interface AdPopupProps {
  /** Unique key for this popup type — used for sessionStorage dedup */
  id: string;
  /** Title shown in the popup */
  title?: string;
  /** Called when the user has waited and clicks continue */
  onContinue: () => void;
}

/**
 * Ad Popup Component — Monetization Popup
 *
 * Shows a full-screen overlay with your ad content.
 * The user must wait a few seconds before the "Continue" button becomes interactive.
 * This ensures genuine ad exposure and cannot be trivially dismissed.
 *
 * Once dismissed per type (entry/generate), it won't show again in the same session.
 *
 * === HOW TO INTEGRATE YOUR AD NETWORK ===
 * Replace the placeholder content inside the ad-card with your ad code:
 * - Google AdSense: paste the <ins> tag + <script>
 * - Carbon Ads: paste the <script> tag
 * - BuySellAds: paste the ad code
 * - Or use a direct affiliate link / sponsored content
 */
export function AdPopup({ id, title = 'Support FordRadioFix', onContinue }: AdPopupProps) {
  const [visible, setVisible] = useState(false);
  const [fadeIn, setFadeIn] = useState(false);
  const [countdown, setCountdown] = useState(8);
  const [canDismiss, setCanDismiss] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Check session storage — only show once per type per session
    const storageKey = `adpopup_${id}`;
    if (sessionStorage.getItem(storageKey)) {
      return;
    }

    // Show the popup
    const showTimer = setTimeout(() => {
      setVisible(true);
      requestAnimationFrame(() => setFadeIn(true));
      sessionStorage.setItem(storageKey, 'true');

      // Start countdown timer
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setCanDismiss(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, 600);

    return () => {
      clearTimeout(showTimer);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id]);

  const handleContinue = useCallback(() => {
    setFadeIn(false);
    setTimeout(() => {
      setVisible(false);
      onContinue();
    }, 200);
  }, [onContinue]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
        fadeIn ? 'opacity-100' : 'opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Advertisement"
    >
      {/* Backdrop — clicking does NOT dismiss, forcing user to wait */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      {/* Popup Card */}
      <div
        className={`relative w-full max-w-sm transform rounded-2xl border border-slate-700/60 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl transition-all duration-300 ${
          fadeIn ? 'scale-100 translate-y-0' : 'scale-90 translate-y-4'
        }`}
      >
        {/* Title */}
        <div className="mb-4 text-center">
          <h3 className="text-base font-bold text-white">{title}</h3>
        </div>

        {/* ======================================================== */}
        {/* AD CONTENT — Replace this entire section with your ad code */}
        {/* ======================================================== */}
        <div
          id={`ad-popup-${id}`}
          className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/50 bg-slate-800/40 p-6"
        >
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20">
              <ExternalLink className="h-7 w-7 text-amber-400/60" />
            </div>
            <p className="text-sm font-medium text-slate-400">
              Ad Space
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Paste your ad network code here.
              <br />
              Google AdSense, Carbon Ads, etc.
            </p>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-700">
              This ad helps keep FordRadioFix free.
              <br />
              No paywalls, no tracking, just one quick ad.
            </p>
          </div>
        </div>
        {/* ======================================================== */}
        {/* END AD CONTENT */}
        {/* ======================================================== */}

        {/* Countdown / Dismiss */}
        <div className="mt-4">
          {!canDismiss ? (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-4 py-3">
              <Timer className="h-4 w-4 text-slate-500" />
              <span className="text-sm text-slate-400">
                Please wait {countdown}s to continue
              </span>
            </div>
          ) : (
            <button
              onClick={handleContinue}
              className="w-full rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98]"
            >
              Continue to Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
}