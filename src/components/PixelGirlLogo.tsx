import { useEffect, useRef, useState } from 'react';

const SOURCE_IMAGE = '/assets/aistudio/girl_180a4518.jpg';
const PIXEL_GRID = 24;
const DISPLAY_SIZE = 48;

export function PixelGirlLogo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = SOURCE_IMAGE;

    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Downsample onto a small pixel grid first
      const offscreen = document.createElement('canvas');
      offscreen.width = PIXEL_GRID;
      offscreen.height = PIXEL_GRID;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      // Crop cleanly around her head, glasses, blush, and smile
      const sx = Math.round(img.width * 0.16);
      const sy = Math.round(img.height * 0.04);
      const sw = Math.round(img.width * 0.74);
      const sh = Math.round(img.height * 0.74);

      offCtx.imageSmoothingEnabled = true;
      offCtx.imageSmoothingQuality = 'medium';
      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, PIXEL_GRID, PIXEL_GRID);

      // Scale back up with nearest-neighbor for uniform 2x2 pixel blocks
      canvas.width = DISPLAY_SIZE;
      canvas.height = DISPLAY_SIZE;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, DISPLAY_SIZE, DISPLAY_SIZE);
      ctx.drawImage(offscreen, 0, 0, PIXEL_GRID, PIXEL_GRID, 0, 0, DISPLAY_SIZE, DISPLAY_SIZE);
    };

    img.onerror = () => {
      setFailed(true);
    };
  }, []);

  if (failed) {
    return (
      <img
        src={SOURCE_IMAGE}
        alt="JOJO pixelated logo"
        referrerPolicy="no-referrer"
        className="h-12 w-12 shrink-0 rounded-lg border border-sky-300/80 dark:border-[#00FFFF]/60 object-cover object-top shadow-[0_0_12px_rgba(0,255,255,0.35)]"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={DISPLAY_SIZE}
      height={DISPLAY_SIZE}
      aria-label="JOJO pixelated logo"
      className="block h-12 w-12 shrink-0 rounded-lg border border-sky-300/80 dark:border-[#00FFFF]/60 bg-[#EAEFF9] dark:bg-[#1C172B] [image-rendering:pixelated] shadow-[0_0_12px_rgba(0,255,255,0.35)] transition-transform duration-150 hover:scale-105"
    />
  );
}
