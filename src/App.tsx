import { useEffect, useRef, useState } from 'react';
import { Menu, X, Copy, Check, ArrowUpRight, Sun, Moon, Star } from 'lucide-react';
import {
  GAMES,
  GEAR_LIST,
  SENSITIVITY_PROFILE,
  DISCORD_HANDLE,
  HERO_METRICS,
  type GameGenre,
  type GameEntry,
} from './data/gamingData';
import { GameArtwork } from './components/GameArtwork';
import { AimTrainerHero } from './components/AimTrainerHero';
import { GameModal } from './components/DetailModals';
import { CrosshairCursor } from './components/CrosshairCursor';
import { InteractiveBunny } from './components/InteractiveBunny';
import { PixelGirlLogo } from './components/PixelGirlLogo';
import { LoadingScreen } from './components/LoadingScreen';
import { fetchStarCount, toggleWebsiteStar } from './lib/firebase';

const GENRES: GameGenre[] = ['All', 'FPS', 'Sandbox'];
const THEME_STORAGE_KEY = 'jojo_theme_mode';
const STAR_STORAGE_KEY = 'jojo_website_starred';
const MARQUEE_TEXT = 'Valorant · Minecraft · PUBG PC · 600 Hours · 800 DPI · 0.175 Sens';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<GameGenre>('All');
  const [activeGame, setActiveGame] = useState<GameEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showLoader, setShowLoader] = useState(true);
  const [starCount, setStarCount] = useState(0);
  const [starLoaded, setStarLoaded] = useState(false);
  const [hasStarred, setHasStarred] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [starPending, setStarPending] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    fetchStarCount()
      .then((count) => {
        if (!active) return;
        setStarCount(count);
        setStarLoaded(true);
      })
      .catch(() => {
        if (active) setStarLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredGames =
    selectedGenre === 'All'
      ? GAMES
      : GAMES.filter((game) => game.genre === selectedGenre);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const handleToggleStar = async () => {
    if (starPending) return;
    const nextStarred = !hasStarred;
    const delta: 1 | -1 = nextStarred ? 1 : -1;
    const prevCount = starCount;
    const optimisticCount = Math.max(0, prevCount + delta);

    setStarPending(true);
    setHasStarred(nextStarred);
    setStarCount(optimisticCount);
    try {
      localStorage.setItem(STAR_STORAGE_KEY, nextStarred ? '1' : '0');
    } catch {
      // Ignore storage errors
    }

    try {
      const updated = await toggleWebsiteStar(delta);
      setStarCount(updated);
      setStarLoaded(true);
    } catch {
      setHasStarred(!nextStarred);
      setStarCount(prevCount);
      try {
        localStorage.setItem(STAR_STORAGE_KEY, !nextStarred ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
    } finally {
      setStarPending(false);
    }
  };

  return (
    <div
      id="top"
      className="min-h-screen overflow-x-clip bg-[#F4F5FA] text-slate-900 dark:bg-[#06050B] dark:text-[#F4F4F8] arcade-grid-bg transition-colors duration-200"
    >
      {showLoader && <LoadingScreen onComplete={() => setShowLoader(false)} />}
      {/* Top Bar Contract: Brand wordmark (JOJO) — concise nav links — primary action + theme switch */}
      <header className="sticky top-0 z-40 border-b border-sky-200/80 dark:border-[#00F0FF]/20 bg-[#F4F5FA]/90 dark:bg-[#06050B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-10">
          <a
            href="#top"
            aria-label="Home"
            className="inline-flex items-center shrink-0 rounded-lg p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
          >
            <PixelGirlLogo />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 font-display text-xs text-slate-700 dark:text-zinc-300"
          >
            <a
              href="#games"
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#DB2777] dark:hover:text-[#FF5CA8] hover:underline hover:underline-offset-8"
            >
              Games
            </a>
            <a
              href="#discord"
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#0284C7] dark:hover:text-[#00F0FF] hover:underline hover:underline-offset-8"
            >
              Discord
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy('header-discord', DISCORD_HANDLE)}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#DB2777] dark:bg-[#D8146B] px-4 py-2 font-display text-xs font-bold text-white neon-pink-glow whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#BE185D] dark:hover:bg-[#B80F59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
            >
              {copiedId === 'header-discord' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied {DISCORD_HANDLE}
                </>
              ) : (
                'Add Discord'
              )}
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-300 dark:border-[#00F0FF]/35 bg-white dark:bg-[#0D0B18] text-[#0369A1] dark:text-[#00F0FF] shrink-0 transition-colors duration-150 hover:bg-sky-50 dark:hover:bg-[#00F0FF]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleToggleStar}
              disabled={starPending}
              aria-pressed={hasStarred}
              aria-label={
                hasStarred
                  ? `Remove your star (${starCount} stars)`
                  : `Give this website a star (${starCount} stars)`
              }
              title={hasStarred ? 'Thanks for the star!' : 'Give this website a star'}
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF] ${
                hasStarred
                  ? 'border-[#DB2777]/65 dark:border-[#FF2A85]/70 bg-pink-50 dark:bg-[#FF2A85]/15 text-[#BE185D] dark:text-[#FF5CA8] neon-pink-glow'
                  : 'border-sky-300 dark:border-[#00F0FF]/35 bg-white dark:bg-[#0D0B18] text-slate-700 dark:text-zinc-200 hover:border-amber-400 dark:hover:border-[#FACC15]/60 hover:bg-amber-50/70 dark:hover:bg-[#FACC15]/10'
              }`}
            >
              <Star
                className={`h-4 w-4 transition-transform duration-150 ${
                  hasStarred
                    ? 'fill-amber-400 text-amber-500 dark:fill-[#FACC15] dark:text-[#FACC15] scale-110'
                    : 'text-amber-500 dark:text-[#FACC15]'
                }`}
              />
              <span className="font-mono text-xs font-semibold tabular-nums">
                {starLoaded ? starCount : '–'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-300 dark:border-[#00F0FF]/30 text-[#0369A1] dark:text-[#00F0FF] md:hidden hover:bg-sky-100 dark:hover:bg-[#00F0FF]/10"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-sky-200 dark:border-[#00F0FF]/20 bg-white dark:bg-[#0D0B18] px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-2 font-display text-xs text-slate-800 dark:text-zinc-200">
              <a
                href="#games"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-pink-50 dark:hover:bg-[#FF2A85]/15 hover:text-[#DB2777] dark:hover:text-[#FF5CA8]"
              >
                Games
              </a>
              <a
                href="#discord"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 hover:bg-sky-50 dark:hover:bg-[#00F0FF]/15 hover:text-[#0369A1] dark:hover:text-[#00F0FF]"
              >
                Discord
              </a>
              <button
                type="button"
                onClick={() => {
                  handleCopy('mobile-discord', DISCORD_HANDLE);
                  setMobileMenuOpen(false);
                }}
                className="mt-2 min-h-[44px] w-full rounded-lg bg-[#DB2777] dark:bg-[#D8146B] px-4 py-2.5 font-display text-xs font-bold text-white neon-pink-glow"
              >
                Copy Discord ({DISCORD_HANDLE})
              </button>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Split-Screen Hero */}
        <section className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-8 sm:px-6 lg:px-10 lg:pt-8 lg:pb-10">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col justify-between rounded-xl border border-pink-200 dark:border-[#FF2A85]/35 bg-white dark:bg-[#0D0B18] p-6 sm:p-8 lg:p-10 neon-pink-glow lg:col-span-6">
              <div>
                <p className="font-mono text-xs font-medium tracking-wide text-[#0369A1] dark:text-[#00F0FF]">
                  Personal Arcade · PC & Competitive
                </p>

                <h1 className="mt-4 max-w-xl font-display text-[clamp(1.85rem,3.6vw,3.15rem)] leading-[1.1] font-bold tracking-tight text-slate-900 dark:text-white neon-text-pink [text-wrap:balance]">
                  Play fast. Aim sharp.
                </h1>

                <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
                  I&apos;m JOJO. With 600 hours logged across Valorant, Minecraft, and PUBG PC,
                  here&apos;s my game rotation, sensitivity setup, and desk gear.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                <a
                  href="#games"
                  data-bunny-ledge="explore-games"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#DB2777] dark:bg-[#D8146B] px-5 sm:px-6 py-2.5 font-display text-xs font-bold text-white neon-pink-glow whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#BE185D] dark:hover:bg-[#B80F59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
                >
                  Explore Games
                </a>
                <a
                  href="#gear"
                  data-bunny-ledge="view-setup"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-sky-300 dark:border-[#00F0FF]/40 px-4 sm:px-5 py-2.5 font-display text-xs text-[#0369A1] dark:text-[#00F0FF] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-sky-50 dark:hover:bg-[#00F0FF]/10"
                >
                  View Setup
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <AimTrainerHero />
            </div>
          </div>

          {/* Full-Width 4-Column KPI Row below Hero Split */}
          <div className="mt-5 grid grid-cols-2 divide-x divide-y divide-slate-200 dark:divide-white/10 overflow-hidden rounded-xl border border-sky-200 dark:border-[#00F0FF]/25 bg-white dark:bg-[#0D0B18] sm:grid-cols-4 sm:divide-y-0">
            {HERO_METRICS.map((metric, idx) => (
              <div key={metric.label} className="px-4 py-4 sm:px-6">
                <p className="text-xs text-slate-500 dark:text-zinc-400">{metric.label}</p>
                <p
                  className={`mt-1 font-display text-lg sm:text-xl font-bold tabular-nums ${
                    idx % 2 === 0
                      ? 'text-[#0369A1] dark:text-[#00F0FF]'
                      : 'text-[#DB2777] dark:text-[#FF5CA8]'
                  }`}
                >
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Marquee Banner with Interactive Bunny Perched on Top */}
        <div className="relative mt-10 w-full">
          <InteractiveBunny bannerRef={bannerRef} />

          <div
            ref={bannerRef}
            className="w-full overflow-hidden border-y border-pink-200 dark:border-[#FF2A85]/25 bg-[#EAEFF9] dark:bg-[#090814] py-3.5 font-display text-xs tracking-wide text-[#0369A1] dark:text-[#00F0FF] select-none"
            aria-hidden="true"
          >
            <div className="animate-marquee">
              <div className="flex shrink-0 items-center gap-10 pr-10 whitespace-nowrap">
                <span>{MARQUEE_TEXT}</span>
                <span>{MARQUEE_TEXT}</span>
                <span>{MARQUEE_TEXT}</span>
              </div>
              <div className="flex shrink-0 items-center gap-10 pr-10 whitespace-nowrap">
                <span>{MARQUEE_TEXT}</span>
                <span>{MARQUEE_TEXT}</span>
                <span>{MARQUEE_TEXT}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Games Most Played */}
        <section
          id="games"
          className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium tracking-wide text-[#BE185D] dark:text-[#FF5CA8]">
                Main Rotation
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl [text-wrap:balance]">
                Games Most Played
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter games by genre"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-sky-200 dark:border-[#00F0FF]/25 bg-white dark:bg-[#0D0B18] p-1 self-start sm:self-auto"
            >
              {GENRES.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 font-display text-xs transition-all duration-150 ${
                    selectedGenre === genre
                      ? 'bg-[#DB2777] dark:bg-[#D8146B] text-white neon-pink-glow'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-[#0369A1] dark:hover:text-[#00F0FF]'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {filteredGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => setActiveGame(game)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D0B18] text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#0284C7] dark:hover:border-[#00F0FF]/60 hover:shadow-[0_12px_28px_-10px_rgba(2,132,199,0.22)] dark:hover:shadow-[0_0_24px_rgba(0,240,255,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:focus-visible:outline-[#00F0FF]"
              >
                <div className="relative h-52 sm:h-56 w-full overflow-hidden">
                  <GameArtwork
                    artType={game.artType}
                    accentHue={game.accentHue}
                    imageUrl={game.imageUrl}
                    title={`${game.title} cover art`}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white dark:from-[#0D0B18] via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="font-mono text-xs font-medium text-[#0369A1] dark:text-[#00F0FF]">
                      {game.genre} · {game.hours.toLocaleString()} hrs · {game.rank}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {game.title}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-400 transition-colors group-hover:text-[#DB2777] dark:group-hover:text-[#FF5CA8]" />
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                      {game.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-4 text-xs text-slate-500 dark:text-zinc-400">
                    <span>{game.mainRole}</span>
                    <span className="font-mono font-semibold text-[#BE185D] dark:text-[#FF5CA8] tabular-nums">
                      {game.winRate}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Section 2: Gear & Sensitivity */}
        <section
          id="gear"
          className="border-t border-slate-200 dark:border-white/10 bg-[#EAEFF9]/70 dark:bg-[#090814]/85 py-14 lg:py-20"
        >
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="font-mono text-xs font-medium tracking-wide text-[#BE185D] dark:text-[#FF5CA8]">
                  Hardware
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Gear & System
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                  Lightweight wireless aim, gasket mechanical switches, dual-dynamic IEM audio, and
                  RTX 5060 performance.
                </p>

                <dl className="mt-8 divide-y divide-slate-200 dark:divide-white/10 border-y border-sky-200 dark:border-[#00F0FF]/25">
                  {GEAR_LIST.map((item) => (
                    <div
                      key={item.slot}
                      className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <dt className="font-display text-xs text-[#0369A1] dark:text-[#00F0FF] sm:w-28 shrink-0">
                        {item.slot}
                      </dt>
                      <dd className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {item.model}
                        </span>
                        <span className="font-mono text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                          {item.detail}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-xl border border-pink-200 dark:border-[#FF2A85]/35 bg-white dark:bg-[#0D0B18] p-6 sm:p-8 neon-pink-glow">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#0369A1] dark:text-[#00F0FF]">
                        In-Game Config · {SENSITIVITY_PROFILE.game}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                        Sensitivity & Crosshair
                      </h3>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Mouse DPI</p>
                      <p className="mt-1 font-display text-lg font-bold text-[#0369A1] dark:text-[#00F0FF] tabular-nums">
                        {SENSITIVITY_PROFILE.dpi}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">In-Game</p>
                      <p className="mt-1 font-display text-lg font-bold text-[#DB2777] dark:text-[#FF5CA8] tabular-nums">
                        {SENSITIVITY_PROFILE.inGameSens}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">eDPI</p>
                      <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                        {SENSITIVITY_PROFILE.edpi}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Polling</p>
                      <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                        {SENSITIVITY_PROFILE.pollingRate}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-slate-200 dark:border-white/10 pt-5">
                    <p className="text-xs text-slate-500 dark:text-zinc-400">Crosshair Code</p>
                    <div className="mt-2.5 flex items-center justify-between gap-3 rounded-lg border border-sky-200 dark:border-[#00F0FF]/25 bg-slate-50 dark:bg-[#06050B] px-3.5 py-2.5">
                      <code className="truncate font-mono text-xs text-[#0369A1] dark:text-[#00F0FF]">
                        {SENSITIVITY_PROFILE.crosshairCode}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy('crosshair', SENSITIVITY_PROFILE.crosshairCode)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md bg-[#DB2777] dark:bg-[#D8146B] px-3 py-1.5 font-display text-xs text-white whitespace-nowrap transition-colors hover:bg-[#BE185D] dark:hover:bg-[#B80F59]"
                      >
                        {copiedId === 'crosshair' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Discord Strip */}
        <section
          id="discord"
          className="border-t border-sky-200 dark:border-[#00F0FF]/20 bg-white dark:bg-[#06050B] py-12"
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-10">
            <div>
              <p className="font-mono text-xs font-medium tracking-wide text-[#0369A1] dark:text-[#00F0FF]">
                Discord
              </p>
              <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white neon-text-pink">
                {DISCORD_HANDLE}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopy('discord-strip', DISCORD_HANDLE)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#DB2777] dark:bg-[#D8146B] px-5 py-2.5 font-display text-xs font-bold text-white neon-pink-glow whitespace-nowrap shrink-0 transition-colors hover:bg-[#BE185D] dark:hover:bg-[#B80F59]"
            >
              {copiedId === 'discord-strip' ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied {DISCORD_HANDLE}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Discord
                </>
              )}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-white/10 bg-[#F4F5FA] dark:bg-[#06050B] py-8">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-zinc-400 sm:flex-row sm:px-6 lg:px-10">
          <p className="font-display text-slate-600 dark:text-zinc-400">© 2026 JOJO.</p>
          <div className="flex items-center gap-6 font-display">
            <a href="#games" className="transition-colors hover:text-[#DB2777] dark:hover:text-[#FF5CA8]">
              Games
            </a>
            <a href="#discord" className="transition-colors hover:text-[#0284C7] dark:hover:text-[#00F0FF]">
              Discord
            </a>
            <a href="#top" className="transition-colors hover:text-[#DB2777] dark:hover:text-[#FF5CA8]">
              Top
            </a>
          </div>
        </div>
      </footer>

      <GameModal game={activeGame} onClose={() => setActiveGame(null)} />
      <CrosshairCursor />
    </div>
  );
}
