import { useEffect, useRef, useState } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  life: number;
  variant: 'primary' | 'secondary';
}

export function CrosshairCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const isDarkRef = useRef(true);

  useEffect(() => {
    const syncTheme = () => {
      const darkNow = document.documentElement.classList.contains('dark');
      isDarkRef.current = darkNow;
      setIsDark(darkNow);
    };

    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.documentElement.classList.add('arcade-crosshair-cursor');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    let rafId = 0;

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const updateCursor = (clientX: number, clientY: number, target: EventTarget | null) => {
      setVisible(true);

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
      }

      if (target instanceof Element) {
        const isInteractive = Boolean(
          target.closest('a, button, [role="button"], input, select, textarea'),
        );
        setHoverInteractive(isInteractive);
      }

      const last = trailRef.current[trailRef.current.length - 1];
      const dist = last ? Math.hypot(clientX - last.x, clientY - last.y) : 99;
      if (dist > 3) {
        trailRef.current.push({
          x: clientX,
          y: clientY,
          life: 1,
          variant: trailRef.current.length % 2 === 0 ? 'primary' : 'secondary',
        });
        if (trailRef.current.length > 32) {
          trailRef.current.shift();
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      updateCursor(e.clientX, e.clientY, e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      updateCursor(e.clientX, e.clientY, e.target);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const render = () => {
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        const points = trailRef.current;
        for (let i = points.length - 1; i >= 0; i--) {
          points[i].life -= 0.045;
          if (points[i].life <= 0) {
            points.splice(i, 1);
          }
        }

        const darkMode = isDarkRef.current;
        const primaryRgb = darkMode ? '0, 240, 255' : '2, 132, 199';
        const secondaryRgb = darkMode ? '255, 42, 133' : '219, 39, 119';

        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const alpha = Math.max(0, curr.life * 0.75);
          const rgb = curr.variant === 'primary' ? primaryRgb : secondaryRgb;

          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
          ctx.lineWidth = Math.max(1.5, curr.life * 3.5);
          ctx.lineCap = 'square';
          ctx.stroke();

          if (i % 2 === 0 && curr.life > 0.35) {
            const size = Math.max(2, curr.life * 4);
            ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.9})`;
            ctx.fillRect(curr.x - size / 2, curr.y - size / 2, size, size);
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(render);

    return () => {
      document.documentElement.classList.remove('arcade-crosshair-cursor');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) {
    return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[9999] hidden" />;
  }

  const gap = pressed ? 2 : hoverInteractive ? 4 : 6;
  const barColor = hoverInteractive
    ? isDark
      ? '#FF2A85'
      : '#DB2777'
    : isDark
      ? '#00F0FF'
      : '#0284C7';
  const dotColor = hoverInteractive
    ? isDark
      ? '#00F0FF'
      : '#0284C7'
    : isDark
      ? '#FF2A85'
      : '#DB2777';

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998]"
      />
      <div
        ref={reticleRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[9999] -mt-4 -ml-4 h-8 w-8 will-change-transform transition-opacity duration-100 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" shapeRendering="crispEdges">
          <rect x="15" y={15 - gap - 5} width="2" height="5" fill={barColor} />
          <rect x="15" y={17 + gap} width="2" height="5" fill={barColor} />
          <rect x={15 - gap - 5} y="15" width="5" height="2" fill={barColor} />
          <rect x={17 + gap} y="15" width="5" height="2" fill={barColor} />
          <rect x="15" y="15" width="2" height="2" fill={dotColor} />
        </svg>
      </div>
    </>
  );
}
