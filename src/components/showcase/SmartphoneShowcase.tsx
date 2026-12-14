import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Smartphone,
  X,
} from 'lucide-react';
import { SMARTPHONE_SHOWCASE_SLIDES, type ShowcaseSlide } from '../../data/brandAssets';
import { BrandLogo } from '../common/BrandLogo';

export function SmartphoneShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [lightboxSlide, setLightboxSlide] = useState<ShowcaseSlide | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Subtle scroll parallax for the floating showcase container
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [22, -22]);

  // Smooth 3D tilt physics for desktop hover
  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const rotateX = useSpring(tiltXRaw, { stiffness: 170, damping: 22 });
  const rotateY = useSpring(tiltYRaw, { stiffness: 170, damping: 22 });

  const activeSlide = SMARTPHONE_SHOWCASE_SLIDES[activeIndex];

  useEffect(() => {
    if (!autoPlay || prefersReducedMotion || lightboxSlide) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % SMARTPHONE_SHOWCASE_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [autoPlay, prefersReducedMotion, lightboxSlide]);

  const goToIndex = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    setDirection(nextIdx > activeIndex ? 1 : -1);
    setActiveIndex(nextIdx);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex(
      (prev) => (prev - 1 + SMARTPHONE_SHOWCASE_SLIDES.length) % SMARTPHONE_SHOWCASE_SLIDES.length
    );
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % SMARTPHONE_SHOWCASE_SLIDES.length);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    tiltYRaw.set(px * 9);
    tiltXRaw.set(-py * 7);
  };

  const handlePointerLeave = () => {
    tiltXRaw.set(0);
    tiltYRaw.set(0);
  };

  const accentGlowClass =
    activeSlide.accent === 'purple'
      ? 'from-purple-600/35 via-indigo-500/20 to-cyan-500/25'
      : activeSlide.accent === 'cyan'
        ? 'from-cyan-500/35 via-blue-500/20 to-purple-600/25'
        : 'from-blue-600/35 via-cyan-500/20 to-purple-600/25';

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="scroll-mt-24 relative py-20 lg:py-28 border-y border-slate-800/70 bg-[#060913]/90 overflow-hidden"
    >
      {/* Subtle futuristic ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[480px] h-[480px] rounded-full bg-blue-600/12 blur-[120px] animate-nebula"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-[460px] h-[460px] rounded-full bg-purple-600/12 blur-[120px] animate-nebula-reverse"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Showcase Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" showWordmark={false} />
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-400">
                Interactive Android App Showcase · 07 Core Screens
              </p>
            </div>
            <h2 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-wide uppercase">
              Experience Every Screen Built for{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Mobile Esports
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Explore all seven dedicated presentations of the Esports Arena Android interface—engineered for fast navigation, secure room access, verified match scoring, and real-time rankings.
            </p>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-2.5 self-start lg:self-end">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono text-slate-300 hover:text-white bg-[#0B1122] border border-slate-800 hover:border-cyan-500/50 rounded-lg transition-colors"
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{autoPlay ? 'Auto' : 'Paused'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous app screen"
              className="w-9 h-9 inline-flex items-center justify-center text-slate-200 hover:text-white bg-[#0B1122] border border-slate-800 hover:border-cyan-500/60 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next app screen"
              className="w-9 h-9 inline-flex items-center justify-center text-slate-200 hover:text-white bg-[#0B1122] border border-slate-800 hover:border-cyan-500/60 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Main 3D Interactive Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: 3D Floating Smartphone Hardware Presentation Frame */}
          <motion.div
            style={{ y: parallaxY }}
            className="lg:col-span-7 relative [perspective:1200px]"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            {/* Dynamic Backlight Aura */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr ${accentGlowClass} blur-2xl opacity-75 transition-colors duration-500`}
            />

            <motion.div
              style={prefersReducedMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
              className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-400/50 via-blue-500/30 to-purple-500/50 shadow-[0_25px_70px_rgba(0,0,0,0.75)]"
            >
              {/* Metallic Android Showcase Bezel */}
              <div className="relative rounded-[15px] bg-[#050812] overflow-hidden">
                {/* Top Device Chrome Header */}
                <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-[#090F1E]/95 border-b border-slate-800/80">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="font-mono text-xs text-slate-300 truncate">
                      {activeSlide.index} / 07 · {activeSlide.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="hidden sm:inline font-mono text-[11px] text-purple-300">
                      {activeSlide.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxSlide(activeSlide)}
                      aria-label={`Expand ${activeSlide.title}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-[#111931] border border-slate-700/80 rounded-md transition-colors"
                    >
                      <Maximize2 className="w-3 h-3 text-cyan-400" />
                      <span>Zoom</span>
                    </button>
                  </div>
                </div>

                {/* Screen Viewport — strictly object-contain so images are never stretched or cropped */}
                <div className="relative aspect-[16/11] sm:aspect-[16/10] w-full bg-[#04060D] flex items-center justify-center p-2 sm:p-4 overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeSlide.id}
                      initial={{ opacity: 0, x: direction * 28, scale: 0.97 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -direction * 28, scale: 0.97 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className="w-full h-full flex items-center justify-center"
                    >
                      <img
                        src={activeSlide.image}
                        alt={activeSlide.imageAlt}
                        loading="eager"
                        decoding="async"
                        onClick={() => setLightboxSlide(activeSlide)}
                        className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg cursor-zoom-in shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Bottom Hardware Chin & Progress Bar */}
                <div className="px-4 sm:px-5 py-2.5 bg-[#090F1E]/95 border-t border-slate-800/80 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5 flex-1">
                    {SMARTPHONE_SHOWCASE_SLIDES.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        aria-label={`View ${slide.title}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeIndex
                            ? 'w-8 bg-gradient-to-r from-cyan-400 to-purple-500'
                            : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                    Esports Arena Android UI
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right: Active Screen Narrative & Highlights */}
          <div className="lg:col-span-5 space-y-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
                    Screen {activeSlide.index} · {activeSlide.category}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-wide uppercase">
                    {activeSlide.title}
                  </h3>
                  <p className="text-base font-medium text-blue-200/90">
                    {activeSlide.headline}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {activeSlide.description}
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-slate-800/80">
                  {activeSlide.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <span className="mt-0.5 w-5 h-5 rounded-md bg-blue-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-cyan-400" />
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Interactive 7-Screen Presentation Strip (All 7 Required Screens Individually Accessible) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 pt-2">
          {SMARTPHONE_SHOWCASE_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToIndex(idx)}
                className={`group text-left rounded-xl p-2.5 border transition-all duration-200 ${
                  isActive
                    ? 'bg-[#0F172E] border-cyan-400/70 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                    : 'bg-[#090F1E]/80 border-slate-800/80 hover:border-purple-500/50 hover:bg-[#0D1529]'
                }`}
              >
                <div className="aspect-[16/10] w-full rounded-lg bg-[#04060D] overflow-hidden flex items-center justify-center p-1 mb-2.5 border border-slate-800/70">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    loading="lazy"
                    decoding="async"
                    className="max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="space-y-0.5">
                  <p
                    className={`font-mono text-[10px] tabular-nums ${
                      isActive ? 'text-cyan-400' : 'text-slate-500'
                    }`}
                  >
                    {slide.index}.
                  </p>
                  <p
                    className={`text-xs font-semibold leading-snug ${
                      isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                    }`}
                  >
                    {slide.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Viewer */}
      <AnimatePresence>
        {lightboxSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxSlide(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxSlide.title}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[#070B16] border border-cyan-500/35 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
                <div className="flex items-center gap-3 min-w-0">
                  <BrandLogo size="sm" showWordmark={false} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {lightboxSlide.index}. {lightboxSlide.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{lightboxSlide.headline}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxSlide(null)}
                  aria-label="Close fullscreen preview"
                  className="p-2 text-slate-400 hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-[#04060D] flex items-center justify-center p-4 sm:p-6 max-h-[82vh] overflow-auto">
                <img
                  src={lightboxSlide.image}
                  alt={lightboxSlide.imageAlt}
                  className="max-h-[74vh] max-w-full w-auto h-auto object-contain rounded-lg"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
