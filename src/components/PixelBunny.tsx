export type BunnyMode =
  | 'auto'
  | 'run'
  | 'slide'
  | 'cycle'
  | 'parachute'
  | 'photo'
  | 'custom';

export type CustomPose = 'hop' | 'spin' | 'wave' | 'jet';

export type BunnyAccent = 'pink' | 'cyan' | 'gold' | 'mint';

export const BUNNY_ACCENT_HEX: Record<BunnyAccent, { main: string; sub: string }> = {
  pink: { main: '#FF2A85', sub: '#00F0FF' },
  cyan: { main: '#00F0FF', sub: '#FF2A85' },
  gold: { main: '#FACC15', sub: '#FF2A85' },
  mint: { main: '#34D399', sub: '#00F0FF' },
};

interface PixelBunnyProps {
  pose: Exclude<BunnyMode, 'auto' | 'custom'> | CustomPose;
  frame: number;
  facingLeft: boolean;
  accent: BunnyAccent;
  photoFlash: boolean;
}

export function PixelBunny({
  pose,
  frame,
  facingLeft,
  accent,
  photoFlash,
}: PixelBunnyProps) {
  const colors = BUNNY_ACCENT_HEX[accent];
  const step = frame % 2 === 0;
  const spinAngle = pose === 'spin' ? (frame * 45) % 360 : 0;

  return (
    <div
      className="relative flex items-end justify-center select-none"
      style={{
        width: pose === 'parachute' ? 64 : 56,
        height: pose === 'parachute' ? 76 : 56,
      }}
    >
      {photoFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -right-3 h-10 w-10 rounded-full bg-[#00F0FF]/80 blur-[3px]"
        />
      )}

      <svg
        width={pose === 'parachute' ? 64 : 56}
        height={pose === 'parachute' ? 76 : 56}
        viewBox={pose === 'parachute' ? '0 -12 24 30' : '0 0 24 22'}
        shapeRendering="crispEdges"
        style={{
          transform: `scaleX(${facingLeft ? -1 : 1}) rotate(${spinAngle}deg)`,
          filter: `drop-shadow(0 0 8px ${colors.main}88)`,
        }}
      >
        {/* Parachute canopy & strings */}
        {pose === 'parachute' && (
          <>
            <rect x="4" y="-11" width="16" height="2" fill={colors.main} />
            <rect x="2" y="-9" width="20" height="3" fill={colors.main} />
            <rect x="5" y="-9" width="4" height="3" fill={colors.sub} />
            <rect x="14" y="-9" width="4" height="3" fill={colors.sub} />
            <rect x="3" y="-6" width="1" height="6" fill="#94A3B8" />
            <rect x="19" y="-6" width="1" height="6" fill="#94A3B8" />
            <rect x="7" y="-6" width="1" height="7" fill="#94A3B8" />
            <rect x="15" y="-6" width="1" height="7" fill="#94A3B8" />
          </>
        )}

        {/* Slide dust / speed streaks */}
        {pose === 'slide' && (
          <>
            <rect x="1" y="16" width="4" height="1" fill={colors.sub} />
            <rect x="0" y="18" width="5" height="1" fill={colors.main} />
          </>
        )}

        {/* Jet flame */}
        {pose === 'jet' && (
          <>
            <rect x="5" y="14" width="2" height={step ? 4 : 6} fill={colors.main} />
            <rect x="4" y="14" width="1" height={step ? 3 : 4} fill={colors.sub} />
          </>
        )}

        {/* Bunny body (shifted lower in slide pose) */}
        <g transform={pose === 'slide' ? 'translate(1, 3)' : 'translate(0, 0)'}>
          {/* Dark outline for contrast in both light & dark modes */}
          <rect x="7" y="0" width="4" height="6" fill="#0F172A" />
          <rect x="11" y="0" width="5" height="6" fill="#0F172A" />
          <rect x="6" y="5" width="12" height="6" fill="#0F172A" />
          <rect x="6" y="10" width="10" height="6" fill="#0F172A" />

          {/* Ears */}
          <rect
            x={pose === 'run' && step ? 7 : 8}
            y="1"
            width="2"
            height="5"
            fill="#F8FAFC"
          />
          <rect
            x={pose === 'run' && step ? 8 : 9}
            y="2"
            width="1"
            height="3"
            fill={colors.main}
          />
          <rect
            x={pose === 'run' && !step ? 12 : 13}
            y="1"
            width="2"
            height="5"
            fill="#F8FAFC"
          />
          <rect
            x={pose === 'run' && !step ? 12 : 13}
            y="2"
            width="1"
            height="3"
            fill={colors.main}
          />

          {/* Head */}
          <rect x="8" y="6" width="8" height="5" fill="#F8FAFC" />
          <rect x="7" y="7" width="10" height="3" fill="#F8FAFC" />

          {/* Eyes & cheeks */}
          <rect x="10" y="8" width="1" height="1" fill={colors.sub} />
          <rect x="14" y="8" width="1" height="1" fill={colors.sub} />
          <rect x="8" y="9" width="1" height="1" fill={colors.main} />
          <rect x="15" y="9" width="1" height="1" fill={colors.main} />
          <rect x="12" y="9" width="1" height="1" fill={colors.main} />

          {/* Torso & collar */}
          <rect x="9" y="11" width="6" height="4" fill="#F8FAFC" />
          <rect x="9" y="11" width="6" height="1" fill={colors.main} />
          {/* Fluffy tail */}
          <rect x="7" y="13" width="2" height="2" fill="#E2E8F0" />

          {/* Wave arm */}
          {pose === 'wave' && (
            <rect
              x="16"
              y={step ? 8 : 10}
              width="2"
              height="3"
              fill="#F8FAFC"
            />
          )}

          {/* Camera in Photo mode */}
          {pose === 'photo' && (
            <>
              <rect x="15" y="10" width="5" height="4" fill="#1E293B" />
              <rect x="16" y="11" width="2" height="2" fill={colors.sub} />
              <rect x="16" y="9" width="2" height="1" fill={colors.main} />
              {photoFlash && <rect x="19" y="10" width="3" height="3" fill="#FFFFFF" />}
            </>
          )}

          {/* Legs for standard/run/slide/hop */}
          {pose !== 'cycle' && pose !== 'slide' && (
            <>
              <rect
                x={pose === 'run' ? (step ? 8 : 10) : 9}
                y={pose === 'run' && step ? 14 : 15}
                width="2"
                height="2"
                fill={colors.sub}
              />
              <rect
                x={pose === 'run' ? (step ? 14 : 12) : 13}
                y={pose === 'run' && !step ? 14 : 15}
                width="2"
                height="2"
                fill={colors.sub}
              />
            </>
          )}

          {pose === 'slide' && (
            <>
              <rect x="14" y="14" width="4" height="2" fill={colors.sub} />
              <rect x="8" y="14" width="3" height="2" fill={colors.sub} />
            </>
          )}
        </g>

        {/* Pixel Bicycle when riding cycle */}
        {pose === 'cycle' && (
          <>
            {/* Frame */}
            <rect x="7" y="14" width="8" height="1" fill={colors.main} />
            <rect x="10" y="12" width="1" height="3" fill={colors.main} />
            <rect x="14" y="11" width="1" height="4" fill={colors.main} />
            <rect x="14" y="10" width="3" height="1" fill="#F8FAFC" />
            {/* Rear wheel */}
            <rect x="4" y="15" width="5" height="5" fill="#0F172A" stroke={colors.sub} strokeWidth="1" />
            <rect x={step ? 6 : 5} y="17" width="1" height="1" fill={colors.main} />
            {/* Front wheel */}
            <rect x="14" y="15" width="5" height="5" fill="#0F172A" stroke={colors.sub} strokeWidth="1" />
            <rect x={step ? 16 : 15} y="17" width="1" height="1" fill={colors.main} />
            {/* Pedaling foot */}
            <rect x={step ? 11 : 10} y={step ? 16 : 15} width="2" height="1" fill={colors.sub} />
          </>
        )}
      </svg>
    </div>
  );
}
