import { useEffect, useRef } from 'react';

const BACKGROUND_VIDEO_SRC = '/assets/aistudio/__kkovo_8f6c1ea2.mp4';
const BACKGROUND_POSTER_SRC = '/assets/aistudio/__kkovo_poster.jpg';

interface VideoBackgroundProps {
  active: boolean;
}

export function VideoBackground({ active }: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Guarantee muted/inline properties imperatively so browser autoplay never blocks
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.loop = true;

    if (!active) {
      video.pause();
      return;
    }

    let playing = false;

    const tryPlay = () => {
      if (playing && !video.paused) return;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Will retry on media ready or next user interaction
        });
      }
    };

    const onPlaying = () => {
      playing = true;
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };

    tryPlay();
    video.addEventListener('loadedmetadata', tryPlay);
    video.addEventListener('loadeddata', tryPlay);
    video.addEventListener('canplay', tryPlay);
    video.addEventListener('playing', onPlaying);
    window.addEventListener('pointerdown', tryPlay, { passive: true });
    window.addEventListener('keydown', tryPlay, { passive: true });

    return () => {
      video.removeEventListener('loadedmetadata', tryPlay);
      video.removeEventListener('loadeddata', tryPlay);
      video.removeEventListener('canplay', tryPlay);
      video.removeEventListener('playing', onPlaying);
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
  }, [active]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-full w-full overflow-hidden select-none transition-opacity duration-500 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <video
        ref={videoRef}
        src={BACKGROUND_VIDEO_SRC}
        poster={BACKGROUND_POSTER_SRC}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-cover object-center opacity-55 dark:opacity-90 transition-opacity duration-200"
      />

      {/* Balanced atmospheric scrim preserving typography contrast across Light & Dark modes */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#F4F5FA]/50 via-[#F4F5FA]/20 to-[#F4F5FA]/55 dark:from-[#0D031B]/35 dark:via-transparent dark:to-[#0D031B]/55" />
    </div>
  );
}
