import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface LoadingScreenProps {
  onExitStart?: () => void;
  onComplete: () => void;
}

const PROFILE_SRC = '/assets/aistudio/______________f6d2f89f.jpg';
const PIXEL_STEPS = [6, 10, 14, 22, 34, 56, 92];

interface OrbitGame {
  id: 'valorant' | 'minecraft' | 'pubg';
  label: string;
  startAngle: number;
  badgeClass: string;
}

const ORBIT_GAMES: OrbitGame[] = [
  {
    id: 'valorant',
    label: 'Valorant',
    startAngle: -90,
    badgeClass:
      'border-[#DB2777]/70 dark:border-[#FF00FF]/80 shadow-[0_6px_16px_rgba(219,39,119,0.28)] dark:shadow-[0_0_16px_rgba(255,0,255,0.42)]',
  },
  {
    id: 'minecraft',
    label: 'Minecraft',
    startAngle: 30,
    badgeClass:
      'border-[#16A34A]/70 dark:border-[#00FFFF]/80 shadow-[0_6px_16px_rgba(22,163,74,0.28)] dark:shadow-[0_0_16px_rgba(0,255,255,0.38)]',
  },
  {
    id: 'pubg',
    label: 'PUBG PC',
    startAngle: 150,
    badgeClass:
      'border-[#0284C7]/70 dark:border-[#00FFFF]/80 shadow-[0_6px_16px_rgba(2,132,199,0.28)] dark:shadow-[0_0_16px_rgba(0,255,255,0.42)]',
  },
];

function OrbitGameIcon({ id }: { id: OrbitGame['id'] }) {
  if (id === 'valorant') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M3.5 5.5L11.8 17.5H7.9L3.5 11.1V5.5Z" fill="#FF2A85" />
        <path d="M20.5 5.5L13.9 15H17.8L20.5 11.1V5.5Z" fill="#FF4655" />
      </svg>
    );
  }

  if (id === 'minecraft') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" fill="#22C55E" />
        <rect x="3" y="3" width="6" height="6" fill="#4ADE80" fillOpacity="0.45" />
        <rect x="15" y="15" width="6" height="6" fill="#15803D" fillOpacity="0.55" />
        <rect x="6" y="7" width="4" height="4" fill="#09090B" />
        <rect x="14" y="7" width="4" height="4" fill="#09090B" />
        <rect x="10" y="11" width="4" height="4" fill="#09090B" />
        <rect x="8" y="13" width="2" height="5" fill="#09090B" />
        <rect x="14" y="13" width="2" height="5" fill="#09090B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M5 12.5C5 7.9 8.1 4.5 12 4.5C15.9 4.5 19 7.9 19 12.5V16.8C19 17.7 18.3 18.4 17.4 18.4H15.5V15.5H8.5V18.4H6.6C5.7 18.4 5 17.7 5 16.8V12.5Z"
        fill="#0F172A"
        stroke="#00F0FF"
        strokeWidth="1.6"
      />
      <rect x="7.5" y="10.2" width="9" height="2.6" rx="0.8" fill="#FACC15" />
      <line x1="12" y1="6.3" x2="12" y2="8.8" stroke="#00F0FF" strokeWidth="1.4" />
    </svg>
  );
}

type ExitPhase = 'idle' | 'growing' | 'revealing';

export function LoadingScreen({ onExitStart, onComplete }: LoadingScreenProps) {
  const [phase, setPhase] = useState<ExitPhase>('idle');
  const [focused, setFocused] = useState(false);
  const [blurPx, setBlurPx] = useState(4);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onExitStartRef = useRef(onExitStart);
  const onCompleteRef = useRef(onComplete);
  const exitingRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  onExitStartRef.current = onExitStart;
  onCompleteRef.current = onComplete;

  const triggerExit = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    onExitStartRef.current?.();
    setPhase('growing');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setPhase('revealing');
      timersRef.current.push(
        window.setTimeout(() => {
          onCompleteRef.current();
        }, 190),
      );
      return;
    }

    // Phase 1: loader circle grows until it covers the full screen
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('revealing');
      }, 450),
    );

    // Phase 2: full-screen circle dissolves to reveal the homepage underneath
    timersRef.current.push(
      window.setTimeout(() => {
        onCompleteRef.current();
      }, 780),
    );
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Pixel reveal: picture starts as big blurry pixels and sharpens into focus
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setBlurPx(0);
      setFocused(true);
      return;
    }

    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = PROFILE_SRC;

    let stepTimer = 0;
    let cancelled = false;

    const drawPixelated = (gridSize: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const size = 176;
      canvas.width = size;
      canvas.height = size;

      const offscreen = document.createElement('canvas');
      offscreen.width = gridSize;
      offscreen.height = gridSize;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      offCtx.imageSmoothingEnabled = true;
      offCtx.drawImage(img, 0, 0, gridSize, gridSize);

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(offscreen, 0, 0, gridSize, gridSize, 0, 0, size, size);
    };

    img.onload = () => {
      if (cancelled) return;
      let stepIdx = 0;
      drawPixelated(PIXEL_STEPS[0]);
      setBlurPx(4);

      const advance = () => {
        if (cancelled) return;
        stepIdx += 1;
        if (stepIdx < PIXEL_STEPS.length) {
          drawPixelated(PIXEL_STEPS[stepIdx]);
          const remaining = 1 - stepIdx / PIXEL_STEPS.length;
          setBlurPx(Math.max(0, Number((remaining * 3.5).toFixed(1))));
          stepTimer = window.setTimeout(advance, 130);
        } else {
          setBlurPx(0);
          setFocused(true);
        }
      };

      stepTimer = window.setTimeout(advance, 160);
    };

    img.onerror = () => {
      setBlurPx(0);
      setFocused(true);
    };

    return () => {
      cancelled = true;
      window.clearTimeout(stepTimer);
    };
  }, []);

  const isExiting = phase !== 'idle';
  const isRevealing = phase === 'revealing';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-headline"
      onClick={triggerExit}
      className={`fixed inset-0 z-[90] flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-6 text-center ${
        isExiting ? 'pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Arcade backdrop: hidden once the growing loader circle covers the screen */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[#F4F5FA] dark:bg-[#0D031B] arcade-grid-bg ${
          isRevealing ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 42%, rgba(0, 255, 255, 0.16), transparent 44%), radial-gradient(circle at 50% 58%, rgba(255, 0, 255, 0.14), transparent 50%)',
          }}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        {/* Centered Profile Picture + Orbiting Favorite Game Icons + Expanding Loader Circle */}
        <div className="relative flex h-[252px] w-[252px] items-center justify-center sm:h-[308px] sm:w-[308px]">
          {/* Dashed HUD loader circle */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute h-[208px] w-[208px] rounded-full border border-dashed border-[#0284C7]/35 dark:border-[#FF00FF]/40 transition-opacity duration-150 sm:h-[264px] sm:w-[264px] ${
              isExiting ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Growing loader circle that expands until it covers the screen, then dissolves to reveal homepage */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 left-1/2 z-[25] h-[208px] w-[208px] rounded-full border-2 border-[#DB2777] dark:border-[#00FFFF] bg-[#F4F5FA] dark:bg-[#0D031B] shadow-[0_0_32px_rgba(219,39,119,0.35)] dark:shadow-[0_0_40px_rgba(0,255,255,0.45),0_0_80px_rgba(255,0,255,0.28)] sm:h-[264px] sm:w-[264px] loader-circle-cover ${
              phase === 'growing'
                ? 'is-growing'
                : phase === 'revealing'
                ? 'is-revealing'
                : ''
            }`}
          />

          {/* Orbiting icons of favorite games that circle, then fly off ahead of the expanding circle */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-30 ${
              isRevealing ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {ORBIT_GAMES.map((game) => (
              <div
                key={game.id}
                className="absolute top-1/2 left-1/2 h-0 w-0"
                style={{ transform: `rotate(${game.startAngle}deg)` }}
              >
                <div className="orbit-spin">
                  <div className={`orbit-radial ${isExiting ? 'is-exiting' : ''}`}>
                    <div style={{ transform: `rotate(${-game.startAngle}deg)` }}>
                      <div className="orbit-counter-spin">
                        <div
                          title={game.label}
                          className={`flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border bg-white/95 dark:bg-[#1C172B]/95 sm:h-10 sm:w-10 ${game.badgeClass}`}
                        >
                          <OrbitGameIcon id={game.id} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Centered Profile Picture: starts as big blurry pixels -> sharpens into focus */}
          <div className={`relative z-10 p-2 ${isRevealing ? 'opacity-0' : 'opacity-100'}`}>
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#DB2777] dark:border-[#00FFFF]"
            />
            <span
              aria-hidden="true"
              className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#0284C7] dark:border-[#FF00FF]"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#0284C7] dark:border-[#FF00FF]"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#DB2777] dark:border-[#00FFFF]"
            />

            <div className="relative h-36 w-36 overflow-hidden rounded-xl border-2 border-[#0284C7] dark:border-[#00FFFF] bg-white dark:bg-[#1C172B] neon-pink-glow sm:h-44 sm:w-44">
              {!focused && (
                <canvas
                  ref={canvasRef}
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full [image-rendering:pixelated] transition-[filter] duration-150"
                  style={{ filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none' }}
                />
              )}
              <img
                src={PROFILE_SRC}
                alt="JOJO profile"
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover transition-opacity duration-200 ${
                  focused ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Prompt text & Enter button */}
        <div
          className={`flex flex-col items-center ${isRevealing ? 'opacity-0' : 'opacity-100'}`}
        >
          <h1
            id="intro-headline"
            className="mt-3 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white neon-text-pink sm:text-2xl [text-wrap:balance]"
          >
            Want to know about me
          </h1>

          <button
            type="button"
            onClick={triggerExit}
            autoFocus
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DB2777] dark:bg-[#00FFFF] px-7 py-3 font-display text-xs font-bold text-white dark:text-[#0D031B] neon-pink-glow transition-all duration-150 hover:scale-[1.03] hover:bg-[#BE185D] dark:hover:bg-[#33FFFF] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#FF00FF]"
          >
            Enter
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-3 font-mono text-xs text-slate-500 dark:text-[#C0C0C0]">
            Press Enter or click to continue
          </p>
        </div>
      </div>
    </div>
  );
}
