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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090D]/90 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-modal-title"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-[#A78BFA]/35 bg-[#14141E] text-[#F8FAFC] neon-cyan-glow"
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
          <div className="absolute inset-0 bg-gradient-to-t from-[#14141E] via-[#14141E]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close game details"
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-lg border border-[#A78BFA]/45 bg-[#09090D]/85 text-white transition-colors hover:bg-[#A78BFA] hover:text-[#09090D]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute right-6 bottom-4 left-6">
            <p className="font-mono text-xs font-medium text-[#C4B5FD]">
              {game.genre} · {game.hours.toLocaleString()} hrs · {game.rank}
            </p>
            <h3 id="game-modal-title" className="mt-1 font-display text-2xl font-bold text-white">
              {game.title}
            </h3>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <p className="text-sm leading-relaxed text-[#A1A1B5]">{game.summary}</p>

          <div className="grid grid-cols-3 gap-4 border-y border-white/12 py-4">
            <div>
              <p className="text-xs text-[#A1A1B5]">Main Role</p>
              <p className="mt-1 text-sm font-medium text-white">{game.mainRole}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1A1B5]">Focus</p>
              <p className="mt-1 text-sm font-medium text-white">{game.rank}</p>
            </div>
            <div>
              <p className="text-xs text-[#A1A1B5]">Signature</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#A78BFA] tabular-nums">
                {game.winRate}
              </p>
            </div>
          </div>

          <div>
            <p className="font-display text-xs text-[#FB7185]">Signature Loadout</p>
            <ul className="mt-3 space-y-2 text-sm text-white">
              {game.loadout.map((item) => (
                <li
                  key={item}
                  className="flex items-center justify-between border-b border-white/12 pb-2 last:border-b-0 last:pb-0"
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
