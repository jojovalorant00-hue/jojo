import { useEffect, useRef, useState } from 'react';
import {
  PixelBunny,
  type BunnyMode,
  type CustomPose,
  type BunnyAccent,
} from './PixelBunny';

interface InteractiveBunnyProps {
  bannerRef: React.RefObject<HTMLDivElement | null>;
}

type ShuffledPose = Exclude<BunnyMode, 'auto' | 'custom'> | CustomPose;

const SHUFFLE_ACTIONS: ShuffledPose[] = [
  'run',
  'cycle',
  'slide',
  'parachute',
  'photo',
  'hop',
  'wave',
  'spin',
  'jet',
];

const SHUFFLE_ACCENTS: BunnyAccent[] = ['pink', 'cyan', 'gold', 'mint'];
const ACTION_DURATION_MS = 45_000;

function pickNextPose(current: ShuffledPose): ShuffledPose {
  const candidates = SHUFFLE_ACTIONS.filter((item) => item !== current);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? 'run';
}

export function InteractiveBunny({ bannerRef }: InteractiveBunnyProps) {
  const [activePose, setActivePose] = useState<ShuffledPose>('run');
  const [accent, setAccent] = useState<BunnyAccent>('pink');
  const [frame, setFrame] = useState(0);
  const [facingLeft, setFacingLeft] = useState(false);
  const [photoFlash, setPhotoFlash] = useState(false);
  const [snapMessage, setSnapMessage] = useState<string | null>(null);
  const [isFreePhysics, setIsFreePhysics] = useState(false);

  const bunnyBoxRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({
    dragging: false,
    offsetX: 0,
    offsetY: 0,
    lastX: 0,
    lastY: 0,
    vx: 0,
    vy: 0,
    movedDist: 0,
  });

  const simRef = useRef({
    dockedX: 96,
    dockedDir: 1,
    x: 96,
    y: 0,
    vx: 0,
    vy: 0,
  });

  // Sprite animation frame ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      setFrame((prev) => prev + 1);
    }, 170);
    return () => window.clearInterval(timer);
  }, []);

  // Shuffle through actions, holding each action for 45 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePose((prev) => {
        const next = pickNextPose(prev);
        if (next === 'parachute') {
          const bannerRect = bannerRef.current?.getBoundingClientRect();
          const startX = bannerRect
            ? Math.min(window.innerWidth - 70, Math.max(24, bannerRect.left + simRef.current.dockedX))
            : window.innerWidth * 0.4;
          simRef.current.x = startX;
          simRef.current.y = 74;
          simRef.current.vx = (Math.random() > 0.5 ? 1 : -1) * 1.1;
          simRef.current.vy = 1.4;
          setIsFreePhysics(true);
        }
        return next;
      });
      setAccent((prev) => {
        const idx = SHUFFLE_ACCENTS.indexOf(prev);
        return SHUFFLE_ACCENTS[(idx + 1) % SHUFFLE_ACCENTS.length];
      });
    }, ACTION_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [bannerRef]);

  const triggerPhoto = () => {
    setPhotoFlash(true);
    setSnapMessage('Snap!');
    window.setTimeout(() => setPhotoFlash(false), 260);
    window.setTimeout(() => setSnapMessage(null), 1500);
  };

  useEffect(() => {
    if (activePose === 'photo') {
      triggerPhoto();
    }
  }, [activePose]);

  // Main physics + marquee banner top roaming loop
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const bannerEl = bannerRef.current;
      const boxEl = bunnyBoxRef.current;
      const bannerRect = bannerEl?.getBoundingClientRect();
      const bunnyW = activePose === 'parachute' ? 64 : 56;
      const bunnyH = activePose === 'parachute' ? 76 : 56;

      if (!dragRef.current.dragging) {
        if (!isFreePhysics) {
          // Docked as absolute inside the marquee wrapper so scrolling stays perfectly synced
          const maxW = bannerRect ? Math.max(80, bannerRect.width - bunnyW - 16) : 600;
          let stepSpeed = 1.6;
          if (activePose === 'cycle') stepSpeed = 2.6;
          if (activePose === 'slide') stepSpeed = 3.1;
          if (activePose === 'photo') stepSpeed = 0.2;
          if (activePose === 'parachute') stepSpeed = 0.8;

          simRef.current.dockedX += simRef.current.dockedDir * stepSpeed;
          if (simRef.current.dockedX >= maxW) {
            simRef.current.dockedX = maxW;
            simRef.current.dockedDir = -1;
            setFacingLeft(true);
          } else if (simRef.current.dockedX <= 12) {
            simRef.current.dockedX = 12;
            simRef.current.dockedDir = 1;
            setFacingLeft(false);
          }

          let hopY = 0;
          if (activePose === 'hop' || activePose === 'run') {
            hopY = -Math.abs(Math.sin(performance.now() * 0.008)) * 12;
          } else if (activePose === 'parachute') {
            hopY = -10 + Math.sin(performance.now() * 0.004) * 5;
          } else if (activePose === 'jet') {
            hopY = -12 + Math.sin(performance.now() * 0.012) * 5;
          }

          simRef.current.x = simRef.current.dockedX;
          simRef.current.y = -bunnyH + 6 + hopY;
        } else {
          // Free 2D viewport throw / parachute physics
          const isPara = activePose === 'parachute';
          const gravity = isPara ? 0.06 : 0.52;
          simRef.current.vy += gravity;
          if (isPara) {
            simRef.current.vy = Math.min(simRef.current.vy, 1.9);
            simRef.current.vx = Math.sin(performance.now() * 0.003) * 1.4;
          }

          simRef.current.x += simRef.current.vx;
          simRef.current.y += simRef.current.vy;

          if (Math.abs(simRef.current.vx) > 0.35) {
            setFacingLeft(simRef.current.vx < 0);
          }

          const maxX = window.innerWidth - bunnyW - 8;
          if (simRef.current.x < 8) {
            simRef.current.x = 8;
            simRef.current.vx = Math.abs(simRef.current.vx) * 0.72;
          } else if (simRef.current.x > maxX) {
            simRef.current.x = maxX;
            simRef.current.vx = -Math.abs(simRef.current.vx) * 0.72;
          }

          if (simRef.current.y < 68) {
            simRef.current.y = 68;
            simRef.current.vy = Math.abs(simRef.current.vy) * 0.65;
          }

          // Land back on top of marquee banner when falling onto it
          if (
            bannerRect &&
            simRef.current.vy > 0 &&
            simRef.current.y + bunnyH >= bannerRect.top + 2 &&
            simRef.current.y + bunnyH <= bannerRect.top + 32 &&
            simRef.current.x + bunnyW * 0.5 >= bannerRect.left &&
            simRef.current.x <= bannerRect.right
          ) {
            if (Math.abs(simRef.current.vy) < 4 || isPara) {
              simRef.current.dockedX = Math.max(
                12,
                Math.min(bannerRect.width - bunnyW - 16, simRef.current.x - bannerRect.left),
              );
              setIsFreePhysics(false);
            } else {
              simRef.current.y = bannerRect.top - bunnyH + 6;
              simRef.current.vy = -simRef.current.vy * 0.62;
              simRef.current.vx *= 0.85;
            }
          }

          const maxY = window.innerHeight - bunnyH - 8;
          if (simRef.current.y > maxY) {
            simRef.current.y = maxY;
            if (Math.abs(simRef.current.vy) > 2.2) {
              simRef.current.vy = -simRef.current.vy * 0.58;
            } else {
              simRef.current.vy = 0;
            }
            simRef.current.vx *= 0.91;
            if (Math.abs(simRef.current.vx) < 0.08) simRef.current.vx = 0;
          }
        }
      }

      if (boxEl) {
        boxEl.style.transform = `translate3d(${simRef.current.x}px, ${simRef.current.y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [bannerRef, isFreePhysics, activePose]);

  // Global drag & throw listeners
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.dragging) return;
      const nextX = e.clientX - dragRef.current.offsetX;
      const nextY = e.clientY - dragRef.current.offsetY;
      const dx = nextX - dragRef.current.lastX;
      const dy = nextY - dragRef.current.lastY;

      dragRef.current.vx = dx * 0.85;
      dragRef.current.vy = dy * 0.85;
      dragRef.current.movedDist += Math.hypot(dx, dy);
      dragRef.current.lastX = nextX;
      dragRef.current.lastY = nextY;

      simRef.current.x = nextX;
      simRef.current.y = nextY;

      if (Math.abs(dx) > 1.5) {
        setFacingLeft(dx < 0);
      }
    };

    const onPointerUp = () => {
      if (!dragRef.current.dragging) return;
      dragRef.current.dragging = false;

      if (dragRef.current.movedDist < 6) {
        triggerPhoto();
        return;
      }

      simRef.current.vx = Math.max(-28, Math.min(28, dragRef.current.vx));
      simRef.current.vy = Math.max(-28, Math.min(28, dragRef.current.vy));
      setIsFreePhysics(true);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const handleBunnyPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const boxRect = bunnyBoxRef.current?.getBoundingClientRect();
    const currentViewportX = boxRect ? boxRect.left : simRef.current.x;
    const currentViewportY = boxRect ? boxRect.top : simRef.current.y;

    simRef.current.x = currentViewportX;
    simRef.current.y = currentViewportY;

    dragRef.current.dragging = true;
    dragRef.current.offsetX = e.clientX - currentViewportX;
    dragRef.current.offsetY = e.clientY - currentViewportY;
    dragRef.current.lastX = currentViewportX;
    dragRef.current.lastY = currentViewportY;
    dragRef.current.vx = 0;
    dragRef.current.vy = 0;
    dragRef.current.movedDist = 0;
    setIsFreePhysics(true);
  };

  return (
    <div
      ref={bunnyBoxRef}
      onPointerDown={handleBunnyPointerDown}
      role="button"
      tabIndex={0}
      aria-label="Interactive pixel bunny. Drag or throw around the screen, or click to take a photo."
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerPhoto();
        }
      }}
      className={`${
        isFreePhysics ? 'fixed z-45' : 'absolute z-30'
      } top-0 left-0 touch-none select-none will-change-transform focus-visible:outline-2 focus-visible:outline-[#00F0FF]`}
    >
      {snapMessage && (
        <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#00F0FF]/50 bg-[#0D0B18] px-2 py-0.5 font-mono text-[10px] text-[#00F0FF]">
          {snapMessage}
        </div>
      )}
      <PixelBunny
        pose={activePose}
        frame={frame}
        facingLeft={facingLeft}
        accent={accent}
        photoFlash={photoFlash}
      />
    </div>
  );
}
