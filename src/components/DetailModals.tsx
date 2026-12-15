import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { GameEntry } from '../data/gamingData';
import { GameArtwork } from './GameArtwork';

interface GameModalProps {
  game: GameEntry | null;
  onClose: () => void;
}

export function GameModal({ game, onClose }: GameModalProps) {
  useEffect(() => {
    if (!game) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 dark:bg-[#0D031B]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-modal-title"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-sky-300 dark:border-[#00FFFF]/40 bg-white dark:bg-[#1C172B] text-slate-900 dark:text-[#FFFFFF] neon-cyan-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-60 w-full">
          <GameArtwork
            artType={game.artType}
            accentHue={game.accentHue}
            imageUrl={game.imageUrl}
            title={`${game.title} key art`}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-[#1C172B] via-white/35 dark:via-[#1C172B]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close game details"
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-lg border border-pink-400/50 dark:border-[#00FFFF]/50 bg-white/90 dark:bg-[#0D031B]/85 text-slate-900 dark:text-white transition-colors hover:bg-[#DB2777] hover:text-white dark:hover:bg-[#00FFFF] dark:hover:text-[#0D031B]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute right-6 bottom-4 left-6">
            <p className="font-mono text-xs font-medium text-[#0369A1] dark:text-[#00FFFF]">
              {game.genre} · {game.hours.toLocaleString()} hrs · {game.rank}
            </p>
            <h3 id="game-modal-title" className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {game.title}
            </h3>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-[#C0C0C0]">{game.summary}</p>

          <div className="grid grid-cols-3 gap-4 border-y border-slate-200 dark:border-white/15 py-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-[#C0C0C0]">Main Role</p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{game.mainRole}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-[#C0C0C0]">Focus</p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{game.rank}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-[#C0C0C0]">Signature</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0369A1] dark:text-[#00FFFF] tabular-nums">
                {game.winRate}
              </p>
            </div>
          </div>

          <div>
            <p className="font-display text-xs text-[#BE185D] dark:text-[#FF00FF]">Signature Loadout</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-white">
              {game.loadout.map((item) => (
                <li
                  key={item}
                  className="flex items-center justify-between border-b border-slate-200 dark:border-white/15 pb-2 last:border-b-0 last:pb-0"
                >
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
