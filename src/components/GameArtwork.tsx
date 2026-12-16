import { useState } from 'react';
import type { GameEntry } from '../data/gamingData';

interface GameArtworkProps {
  artType: GameEntry['artType'];
  accentHue: GameEntry['accentHue'];
  imageUrl?: string;
  title?: string;
  className?: string;
}

const ACCENT_MAP: Record<
  GameEntry['accentHue'],
  { glow: string; primary: string; secondary: string }
> = {
  crimson: {
    glow: 'from-[#F43F5E]/25 via-[#A78BFA]/12 to-transparent',
    primary: '#F43F5E',
    secondary: '#A78BFA',
  },
  emerald: {
    glow: 'from-[#A78BFA]/25 via-[#F43F5E]/10 to-transparent',
    primary: '#A78BFA',
    secondary: '#E2E8F0',
  },
  amber: {
    glow: 'from-[#F43F5E]/20 via-[#A78BFA]/15 to-transparent',
    primary: '#C4B5FD',
    secondary: '#F43F5E',
  },
};

export function GameArtwork({
  artType,
  accentHue,
  imageUrl,
  title = 'Game cover art',
  className = '',
}: GameArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = ACCENT_MAP[accentHue];

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#09090D] select-none ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#09090D] select-none ${className}`}
      aria-hidden="true"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${palette.glow}`} />
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(167,139,250,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,63,94,0.1) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <svg
        viewBox="0 0 320 180"
        className="relative z-10 h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {artType === 'valorant' && (
          <>
            <path d="M55 42L135 138H96L55 88V42Z" fill={palette.primary} fillOpacity="0.88" />
            <path d="M265 42L185 138H224L265 88V42Z" stroke={palette.secondary} strokeWidth="3" />
            <rect x="148" y="78" width="24" height="24" stroke={palette.secondary} strokeWidth="2" />
            <line x1="160" y1="32" x2="160" y2="148" stroke="rgba(0,240,255,0.22)" strokeDasharray="4 4" />
            <line x1="96" y1="90" x2="224" y2="90" stroke="rgba(255,42,133,0.22)" strokeDasharray="4 4" />
          </>
        )}

        {artType === 'minecraft' && (
          <>
            <path
              d="M160 36L212 66V124L160 154L108 124V66L160 36Z"
              fill={palette.primary}
              fillOpacity="0.16"
              stroke={palette.primary}
              strokeWidth="2.5"
            />
            <path d="M108 66L160 96L212 66" stroke={palette.secondary} strokeWidth="2.5" />
            <line x1="160" y1="96" x2="160" y2="154" stroke={palette.secondary} strokeWidth="2.5" />
            <rect x="146" y="54" width="12" height="12" fill={palette.primary} fillOpacity="0.7" />
            <rect x="162" y="54" width="12" height="12" fill={palette.secondary} fillOpacity="0.7" />
          </>
        )}

        {artType === 'pubg' && (
          <>
            <rect x="114" y="44" width="92" height="92" stroke={palette.primary} strokeWidth="2.5" />
            <circle cx="160" cy="90" r="26" stroke={palette.secondary} strokeWidth="2" />
            <line x1="160" y1="28" x2="160" y2="60" stroke={palette.primary} strokeWidth="2.5" />
            <line x1="160" y1="120" x2="160" y2="152" stroke={palette.primary} strokeWidth="2.5" />
            <line x1="98" y1="90" x2="130" y2="90" stroke={palette.secondary} strokeWidth="2.5" />
            <line x1="190" y1="90" x2="222" y2="90" stroke={palette.secondary} strokeWidth="2.5" />
            <rect x="156" y="86" width="8" height="8" fill={palette.primary} />
          </>
        )}
      </svg>
    </div>
  );
}
