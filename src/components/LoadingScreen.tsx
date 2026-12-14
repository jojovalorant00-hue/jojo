import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const exitingRef = useRef(false);

  onCompleteRef.current = onComplete;

  const triggerExit = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 420);
  };

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durationMs = reducedMotion ? 600 : 2200;
    const start = performance.now();
    let rafId = 0;
    let holdTimer = 0;

    const tick = (now: number) => {
      if (exitingRef.current) return;
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        holdTimer = window.setTimeout(() => {
          triggerExit();
        }, 260);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading JOJO profile"
      className={`fixed inset-0 z-[90] flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#F4F5FA] dark:bg-[#06050B] px-6 text-center arcade-grid-bg transition-all duration-400 ${
        exiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Atmospheric pink & cyan radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-55"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(255, 42, 133, 0.22), transparent 42%), radial-gradient(circle at 50% 58%, rgba(0, 240, 255, 0.16), transparent 48%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        {/* Centered Profile Picture with Neon Arcade Frame */}
        <div className="relative p-2">
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#DB2777] dark:border-[#FF2A85]"
          />
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#0284C7] dark:border-[#00F0FF]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#0284C7] dark:border-[#00F0FF]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#DB2777] dark:border-[#FF2A85]"
          />

          <div className="h-36 w-36 overflow-hidden rounded-xl border-2 border-[#0284C7] dark:border-[#00F0FF] bg-white dark:bg-[#0D0B18] neon-pink-glow sm:h-44 sm:w-44">
            <img
              src="/assets/aistudio/______________f6d2f89f.jpg"
              alt="JOJO profile"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Prompt text directly below profile */}
        <h1 className="mt-7 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white neon-text-pink sm:text-2xl [text-wrap:balance]">
          Want to know about me
        </h1>

        {/* Neon Arcade Loading Bar */}
        <div className="mt-6 w-full max-w-[280px] sm:max-w-[320px]">
          <div className="h-3.5 w-full overflow-hidden rounded-md border border-sky-300 dark:border-[#00F0FF]/45 bg-white dark:bg-[#0D0B18] p-0.5 neon-cyan-glow">
            <div
              className="h-full rounded-[2px] bg-gradient-to-r from-[#DB2777] via-[#FF2A85] to-[#00F0FF] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between font-mono text-xs">
            <span className="text-slate-600 dark:text-zinc-400">Loading profile</span>
            <span className="font-semibold text-[#0369A1] dark:text-[#00F0FF] tabular-nums">
              {progress}%
            </span>
          </div>
        </div>

        {/* Instant Skip / Enter option */}
        <button
          type="button"
          onClick={triggerExit}
          className="mt-7 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-300 dark:border-[#00F0FF]/35 bg-white/80 dark:bg-[#0D0B18]/80 px-4 py-2 font-display text-xs text-[#0369A1] dark:text-[#00F0FF] transition-colors hover:bg-sky-50 dark:hover:bg-[#00F0FF]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
        >
          Enter
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
