import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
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
    }, 360);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-headline"
      onClick={triggerExit}
      className={`fixed inset-0 z-[90] flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#F4F5FA] dark:bg-[#06050B] px-6 text-center arcade-grid-bg transition-all duration-350 ${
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

      <div
        className="relative z-10 flex w-full max-w-md flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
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
        <h1
          id="intro-headline"
          className="mt-7 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white neon-text-pink sm:text-2xl [text-wrap:balance]"
        >
          Want to know about me
        </h1>

        <button
          type="button"
          onClick={triggerExit}
          autoFocus
          className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DB2777] dark:bg-[#D8146B] px-7 py-3 font-display text-xs font-bold text-white neon-pink-glow transition-all duration-150 hover:scale-[1.03] hover:bg-[#BE185D] dark:hover:bg-[#B80F59] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
        >
          Enter
          <ArrowRight className="h-4 w-4" />
        </button>

        <p className="mt-4 font-mono text-xs text-slate-500 dark:text-zinc-400">
          Press Enter or click to continue
        </p>
      </div>
    </div>
  );
}
