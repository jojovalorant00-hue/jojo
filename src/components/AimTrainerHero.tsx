import { useState, useRef, useEffect } from 'react';
import { Crosshair, RotateCcw } from 'lucide-react';

interface TargetPos {
  x: number;
  y: number;
}

export function AimTrainerHero() {
  const [mode, setMode] = useState<'profile' | 'aim'>('profile');
  const [target, setTarget] = useState<TargetPos>({ x: 52, y: 48 });
  const [hits, setHits] = useState(0);
  const [bestMs, setBestMs] = useState<number | null>(null);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const spawnTimeRef = useRef<number>(0);

  useEffect(() => {
    if (mode === 'aim') {
      spawnTimeRef.current = performance.now();
    }
  }, [mode]);

  const spawnNextTarget = () => {
    const nextX = 16 + Math.random() * 68;
    const nextY = 20 + Math.random() * 60;
    setTarget({ x: nextX, y: nextY });
    spawnTimeRef.current = performance.now();
  };

  const handleHit = () => {
    const now = performance.now();
    const delta = Math.round(now - spawnTimeRef.current);
    const clamped = Math.max(85, Math.min(delta, 999));
    setLastMs(clamped);
    setBestMs((prev) => (prev === null ? clamped : Math.min(prev, clamped)));
    setHits((prev) => prev + 1);
    spawnNextTarget();
  };

  const handleReset = () => {
    setHits(0);
    setBestMs(null);
    setLastMs(null);
    spawnNextTarget();
  };

  return (
    <div className="pointer-events-none relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-xl border border-sky-200/85 dark:border-[#FF00FF]/35 bg-white/80 dark:bg-[#1C172B]/78 p-5 sm:p-6 neon-cyan-glow">
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 80% 15%, rgba(0, 255, 255, 0.14), transparent 52%), radial-gradient(circle at 18% 85%, rgba(255, 0, 255, 0.12), transparent 50%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/15 pb-4">
        <div>
          <p className="text-xs font-medium text-[#0369A1] dark:text-[#FF00FF]">Player Showcase</p>
          <p className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
            {mode === 'profile' ? 'JOJO · Arcade Crest' : 'Neon Aim Warm-Up'}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-100/90 dark:bg-[#0D031B]/90 p-1">
          <button
            type="button"
            onClick={() => setMode('profile')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 font-display text-xs transition-all duration-150 ${
              mode === 'profile'
                ? 'bg-[#DB2777] dark:bg-[#00FFFF] text-white dark:text-[#0D031B] font-bold neon-pink-glow'
                : 'text-slate-600 dark:text-[#C0C0C0] hover:text-[#0369A1] dark:hover:text-[#00FFFF]'
            }`}
          >
            Crest
          </button>
          <button
            type="button"
            onClick={() => setMode('aim')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 font-display text-xs transition-all duration-150 ${
              mode === 'aim'
                ? 'bg-[#DB2777] dark:bg-[#00FFFF] text-white dark:text-[#0D031B] font-bold neon-pink-glow'
                : 'text-slate-600 dark:text-[#C0C0C0] hover:text-[#0369A1] dark:hover:text-[#00FFFF]'
            }`}
          >
            Aim Test
          </button>
        </div>
      </div>

      {mode === 'profile' ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-6">
          <div
            data-bunny-ledge="pfp"
            className="pointer-events-auto relative h-48 w-48 overflow-hidden rounded-xl border-2 border-[#0284C7]/70 dark:border-[#00FFFF]/75 bg-slate-100 dark:bg-[#0D031B] neon-pink-glow"
          >
            <img
              src="/assets/aistudio/______________f6d2f89f.jpg"
              alt="JOJO arcade profile picture"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mt-3 font-mono text-xs font-medium text-[#0369A1] dark:text-[#00FFFF] tabular-nums">
            800 DPI · 0.175 Sens · 140 eDPI
          </p>
        </div>
      ) : (
        <div className="pointer-events-auto relative z-10 my-4 min-h-[220px] flex-1 overflow-hidden rounded-lg border border-sky-200 dark:border-[#00FFFF]/30 bg-slate-50/85 dark:bg-[#0D031B]/85">
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,0,255,0.12) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <button
            type="button"
            onClick={handleHit}
            aria-label="Hit aim target"
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute flex h-11 w-11 items-center justify-center rounded-lg border-2 border-[#0284C7] dark:border-[#FF00FF] bg-[#DB2777] dark:bg-[#00FFFF] text-white dark:text-[#0D031B] neon-pink-glow transition-transform duration-100 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#FF00FF]"
          >
            <Crosshair className="h-5 w-5" />
          </button>

          <div className="pointer-events-none absolute bottom-3 left-3 font-mono text-xs text-slate-500 dark:text-[#C0C0C0] tabular-nums">
            Hit the target to beat 168 ms
          </div>
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-slate-200 dark:border-white/15 pt-4 text-xs text-slate-600 dark:text-[#C0C0C0]">
        {mode === 'profile' ? (
          <>
            <span>Rotation: Valorant · Minecraft · PUBG PC</span>
            <span className="font-mono font-semibold text-[#BE185D] dark:text-[#00FFFF] tabular-nums">
              PB 168 ms
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4 font-mono tabular-nums">
              <span>
                Hits <strong className="text-slate-900 dark:text-white">{hits}</strong>
              </span>
              <span>
                Last{' '}
                <strong className="text-[#0369A1] dark:text-[#00FFFF]">
                  {lastMs ? `${lastMs} ms` : '—'}
                </strong>
              </span>
              <span>
                Best{' '}
                <strong className="text-[#BE185D] dark:text-[#FF00FF]">
                  {bestMs ? `${bestMs} ms` : '—'}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="pointer-events-auto inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-white transition-colors hover:bg-sky-100 dark:hover:bg-[#00FFFF]/15 hover:text-[#0369A1] dark:hover:text-[#00FFFF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </>
        )}
      </div>
    </div>
  );
}
