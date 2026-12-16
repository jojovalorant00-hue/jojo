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

function getHeroLedges(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-bunny-ledge]'));
}

export function InteractiveBunny({ bannerRef }: InteractiveBunnyProps) {
  const [activePose, setActivePose] = useState<ShuffledPose>('run');
  const [accent, setAccent] = useState<BunnyAccent>('pink');
  const [frame, setFrame] = useState(0);
  const [facingLeft, setFacingLeft] = useState(false);
  const [photoFlash, setPhotoFlash] = useState(false);
  const [snapMessage, setSnapMessage] = useState<string | null>(null);
  const [isFreePhysics, setIsFreePhysics] = useState(false);
  const [isPerchedLedge, setIsPerchedLedge] = useState(false);

  const bunnyBoxRef = useRef<HTMLDivElement | null>(null);
  const activePoseRef = useRef<ShuffledPose>(activePose);
  activePoseRef.current = activePose;

  const dragRef = useRef({
    dragging: false,
    offsetX: 0,
    offsetY: 0,
    lastX: 0,
    lastY: 0,
    vx: 0,
    vy: 0,
    movedDist: 0,
    prevLedge: null as HTMLElement | null,
    prevFreePhysics: false,
  });

  const simRef = useRef({
    dockedX: 96,
    dockedDir: 1 as 1 | -1,
    perchedLedge: null as HTMLElement | null,
    ledgeX: 16,
    ledgeDir: 1 as 1 | -1,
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
          const startX = simRef.current.perchedLedge
            ? simRef.current.x
            : bannerRect
            ? Math.min(window.innerWidth - 70, Math.max(24, bannerRect.left + simRef.current.dockedX))
            : window.innerWidth * 0.4;
          simRef.current.perchedLedge = null;
          setIsPerchedLedge(false);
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

  // Main physics + marquee banner / hero ledges roaming loop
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
          // Docked on top of the marquee banner
          const maxW = bannerRect ? Math.max(80, bannerRect.width - bunnyW - 16) : 600;
          let stepSpeed = 1.75;
          if (activePose === 'cycle') stepSpeed = 2.6;
          if (activePose === 'slide') stepSpeed = 3.1;
          if (activePose === 'photo' || activePose === 'wave' || activePose === 'spin') stepSpeed = 0.2;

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
          if (activePose === 'run') {
            hopY = -Math.abs(Math.sin(performance.now() * 0.011)) * 5;
          } else if (activePose === 'hop') {
            hopY = -Math.abs(Math.sin(performance.now() * 0.008)) * 12;
          } else if (activePose === 'jet') {
            hopY = -12 + Math.sin(performance.now() * 0.012) * 5;
          }

          simRef.current.x = simRef.current.dockedX;
          simRef.current.y = -bunnyH + 6 + hopY;
        } else if (simRef.current.perchedLedge) {
          // Perched on top of Explore Games, View Setup, or Profile Picture
          const ledge = simRef.current.perchedLedge;
          const r = ledge.getBoundingClientRect();

          if (!document.body.contains(ledge) || r.width < 24 || r.height < 12 || r.top < 72) {
            simRef.current.perchedLedge = null;
            setIsPerchedLedge(false);
            simRef.current.vy = 0.6;
          } else {
            const minLedgeX = 4;
            const maxLedgeX = Math.max(minLedgeX, r.width - bunnyW - 4);
            const walkRoom = maxLedgeX - minLedgeX;

            if (walkRoom <= 6) {
              simRef.current.ledgeX = minLedgeX + walkRoom * 0.5;
            } else {
              let stepSpeed = 1.05;
              if (activePose === 'cycle') stepSpeed = 1.45;
              if (activePose === 'slide') stepSpeed = 1.65;
              if (activePose === 'photo' || activePose === 'wave' || activePose === 'spin') stepSpeed = 0.15;

              simRef.current.ledgeX += simRef.current.ledgeDir * stepSpeed;
              if (simRef.current.ledgeX >= maxLedgeX) {
                simRef.current.ledgeX = maxLedgeX;
                simRef.current.ledgeDir = -1;
                setFacingLeft(true);
              } else if (simRef.current.ledgeX <= minLedgeX) {
                simRef.current.ledgeX = minLedgeX;
                simRef.current.ledgeDir = 1;
                setFacingLeft(false);
              }
            }

            let hopY = 0;
            if (activePose === 'run') {
              hopY = -Math.abs(Math.sin(performance.now() * 0.011)) * 5;
            } else if (activePose === 'hop') {
              hopY = -Math.abs(Math.sin(performance.now() * 0.008)) * 11;
            } else if (activePose === 'jet') {
              hopY = -10 + Math.sin(performance.now() * 0.012) * 4;
            }

            simRef.current.x = r.left + simRef.current.ledgeX;
            simRef.current.y = r.top - bunnyH + 6 + hopY;
          }
        } else {
          // Free 2D viewport throw / parachute physics
          const isPara = activePose === 'parachute';
          const prevBottom = simRef.current.y + bunnyH;
          const gravity = isPara ? 0.06 : 0.52;
          simRef.current.vy += gravity;
          if (isPara) {
            simRef.current.vy = Math.min(simRef.current.vy, 1.9);
            simRef.current.vx = Math.sin(performance.now() * 0.003) * 1.4;
          }

          simRef.current.x += simRef.current.vx;
          simRef.current.y += simRef.current.vy;
          const nextBottom = simRef.current.y + bunnyH;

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

          // Check landing on hero ledges (Explore Games, View Setup, Profile Picture)
          let landedOnHeroLedge = false;
          if (simRef.current.vy > 0) {
            const centerX = simRef.current.x + bunnyW * 0.5;
            for (const ledge of getHeroLedges()) {
              const r = ledge.getBoundingClientRect();
              if (r.width < 24 || r.height < 12 || r.top < 72) continue;
              if (
                centerX >= r.left - 4 &&
                centerX <= r.right + 4 &&
                prevBottom <= r.top + 20 &&
                nextBottom >= r.top + 2
              ) {
                if (Math.abs(simRef.current.vy) <= 5.5 || isPara) {
                  const maxLX = Math.max(4, r.width - bunnyW - 4);
                  simRef.current.perchedLedge = ledge;
                  setIsPerchedLedge(true);
                  simRef.current.ledgeX = Math.max(4, Math.min(maxLX, simRef.current.x - r.left));
                  simRef.current.vy = 0;
                  simRef.current.vx = 0;
                  simRef.current.y = r.top - bunnyH + 6;
                  if (isPara) {
                    setActivePose('run');
                  }
                } else {
                  simRef.current.y = r.top - bunnyH + 4;
                  simRef.current.vy = -simRef.current.vy * 0.55;
                  simRef.current.vx *= 0.85;
                }
                landedOnHeroLedge = true;
                break;
              }
            }
          }

          // Never allow bunny below the marquee banner
          if (!landedOnHeroLedge) {
            const marqueeStandY = bannerRect
              ? bannerRect.top - bunnyH + 6
              : window.innerHeight - bunnyH - 8;
            const floorY = Math.max(68, Math.min(window.innerHeight - bunnyH - 8, marqueeStandY));

            if (simRef.current.y >= floorY) {
              simRef.current.y = floorY;

              if (bannerRect && marqueeStandY >= 68) {
                if (Math.abs(simRef.current.vy) < 4.5 || isPara) {
                  const nextDockedX = Math.max(
                    12,
                    Math.min(bannerRect.width - bunnyW - 16, simRef.current.x - bannerRect.left),
                  );
                  simRef.current.dockedX = nextDockedX;
                  simRef.current.vy = 0;
                  simRef.current.vx = 0;
                  simRef.current.perchedLedge = null;
                  setIsPerchedLedge(false);
                  setIsFreePhysics(false);
                  if (isPara) {
                    setActivePose('run');
                  }
                  if (boxEl) {
                    boxEl.style.transform = `translate3d(${nextDockedX}px, ${-bunnyH + 6}px, 0)`;
                  }
                } else {
                  simRef.current.vy = -Math.abs(simRef.current.vy) * 0.58;
                  simRef.current.vx *= 0.85;
                }
              } else if (bannerRect) {
                // Marquee scrolled above top area: dock cleanly back onto marquee
                const nextDockedX = Math.max(
                  12,
                  Math.min(bannerRect.width - bunnyW - 16, simRef.current.x - bannerRect.left),
                );
                simRef.current.dockedX = nextDockedX;
                simRef.current.vy = 0;
                simRef.current.vx = 0;
                setIsPerchedLedge(false);
                setIsFreePhysics(false);
                if (isPara) {
                  setActivePose('run');
                }
              } else {
                simRef.current.vy = 0;
                simRef.current.vx *= 0.9;
              }
            }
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

  // Global drag & throw listeners (clamped so bunny cannot be dragged below marquee)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.dragging) return;
      const bunnyW = activePoseRef.current === 'parachute' ? 64 : 56;
      const bunnyH = activePoseRef.current === 'parachute' ? 76 : 56;
      const bannerRect = bannerRef.current?.getBoundingClientRect();

      const rawX = e.clientX - dragRef.current.offsetX;
      const rawY = e.clientY - dragRef.current.offsetY;

      const clampedX = Math.max(8, Math.min(window.innerWidth - bunnyW - 8, rawX));
      const marqueeMaxY = bannerRect
        ? Math.max(68, Math.min(window.innerHeight - bunnyH - 8, bannerRect.top - bunnyH + 6))
        : window.innerHeight - bunnyH - 8;
      const clampedY = Math.max(68, Math.min(marqueeMaxY, rawY));

      const dx = clampedX - dragRef.current.lastX;
      const dy = clampedY - dragRef.current.lastY;

      dragRef.current.vx = dx * 0.85;
      dragRef.current.vy = dy * 0.85;
      dragRef.current.movedDist += Math.hypot(dx, dy);
      dragRef.current.lastX = clampedX;
      dragRef.current.lastY = clampedY;

      simRef.current.x = clampedX;
      simRef.current.y = clampedY;

      if (Math.abs(dx) > 1.5) {
        setFacingLeft(dx < 0);
      }
    };

    const onPointerUp = () => {
      if (!dragRef.current.dragging) return;
      dragRef.current.dragging = false;

      if (dragRef.current.movedDist < 6) {
        triggerPhoto();
        if (dragRef.current.prevLedge) {
          simRef.current.perchedLedge = dragRef.current.prevLedge;
          setIsPerchedLedge(true);
          setIsFreePhysics(true);
        } else if (!dragRef.current.prevFreePhysics) {
          simRef.current.perchedLedge = null;
          setIsPerchedLedge(false);
          setIsFreePhysics(false);
        }
        return;
      }

      const bunnyW = activePoseRef.current === 'parachute' ? 64 : 56;
      const bunnyH = activePoseRef.current === 'parachute' ? 76 : 56;
      const isPara = activePoseRef.current === 'parachute';
      const vx = Math.max(-28, Math.min(28, dragRef.current.vx));
      const vy = Math.max(-28, Math.min(28, dragRef.current.vy));
      const speed = Math.hypot(vx, vy);

      // Snap cleanly onto a hero ledge if gently dropped right above it
      if (speed < 7) {
        const centerX = simRef.current.x + bunnyW * 0.5;
        const bottomY = simRef.current.y + bunnyH;
        for (const ledge of getHeroLedges()) {
          const r = ledge.getBoundingClientRect();
          if (r.width < 24 || r.height < 12 || r.top < 72) continue;
          if (
            centerX >= r.left - 8 &&
            centerX <= r.right + 8 &&
            bottomY >= r.top - 28 &&
            bottomY <= r.top + 34
          ) {
            const maxLX = Math.max(4, r.width - bunnyW - 4);
            simRef.current.perchedLedge = ledge;
            simRef.current.ledgeX = Math.max(4, Math.min(maxLX, simRef.current.x - r.left));
            simRef.current.x = r.left + simRef.current.ledgeX;
            simRef.current.y = r.top - bunnyH + 6;
            simRef.current.vx = 0;
            simRef.current.vy = 0;
            setIsPerchedLedge(true);
            setIsFreePhysics(true);
            if (isPara) setActivePose('run');
            return;
          }
        }
      }

      // Snap onto marquee if released gently right at marquee level
      const bannerRect = bannerRef.current?.getBoundingClientRect();
      if (
        bannerRect &&
        speed < 7 &&
        simRef.current.y + bunnyH >= bannerRect.top - 16
      ) {
        simRef.current.perchedLedge = null;
        simRef.current.dockedX = Math.max(
          12,
          Math.min(bannerRect.width - bunnyW - 16, simRef.current.x - bannerRect.left),
        );
        simRef.current.vx = 0;
        simRef.current.vy = 0;
        setIsPerchedLedge(false);
        setIsFreePhysics(false);
        if (isPara) setActivePose('run');
        return;
      }

      simRef.current.perchedLedge = null;
      simRef.current.vx = vx;
      simRef.current.vy = vy;
      setIsPerchedLedge(false);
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
  }, [bannerRef]);

  const handleBunnyPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const boxEl = bunnyBoxRef.current;
    const boxRect = boxEl?.getBoundingClientRect();
    const currentViewportX = boxRect ? boxRect.left : simRef.current.x;
    const currentViewportY = boxRect ? boxRect.top : simRef.current.y;

    dragRef.current.prevLedge = simRef.current.perchedLedge;
    dragRef.current.prevFreePhysics = isFreePhysics;

    simRef.current.perchedLedge = null;
    simRef.current.x = currentViewportX;
    simRef.current.y = currentViewportY;

    if (boxEl) {
      boxEl.style.transform = `translate3d(${currentViewportX}px, ${currentViewportY}px, 0)`;
    }

    dragRef.current.dragging = true;
    dragRef.current.offsetX = e.clientX - currentViewportX;
    dragRef.current.offsetY = e.clientY - currentViewportY;
    dragRef.current.lastX = currentViewportX;
    dragRef.current.lastY = currentViewportY;
    dragRef.current.vx = 0;
    dragRef.current.vy = 0;
    dragRef.current.movedDist = 0;
    setIsPerchedLedge(false);
    setIsFreePhysics(true);
  };

  return (
    <div
      ref={bunnyBoxRef}
      onPointerDown={handleBunnyPointerDown}
      role="button"
      tabIndex={0}
      aria-label="Interactive pixel bunny. Drag and drop onto buttons, your profile picture, or the marquee banner, or click to take a photo."
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerPhoto();
        }
      }}
      className={`${
        isFreePhysics ? (isPerchedLedge ? 'fixed z-30' : 'fixed z-[45]') : 'absolute z-30'
      } top-0 left-0 touch-none select-none will-change-transform focus-visible:outline-2 focus-visible:outline-[#A78BFA]`}
    >
      {snapMessage && (
        <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#A78BFA]/60 bg-[#14141E] px-2 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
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
