import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Award,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Crosshair,
  Download,
  ExternalLink,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Swords,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import {
  BRAND_ASSETS,
  FEATURE_SPOTLIGHTS,
  SHOWCASE_FEATURES,
  type ShowcaseFeatureItem,
} from '../../data/brandAssets';
import { SmartphoneShowcase } from '../../components/showcase/SmartphoneShowcase';
import {
  ApkDownloadPanel,
  resolveConfiguredApkUrl,
} from '../../components/common/ApkDownloadPanel';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Download the Android App',
    subtitle: 'Official Android Package',
    description:
      'Get the official Esports Arena Android application directly from our verified download portal and install it on your mobile device.',
    icon: Download,
    accent: 'from-cyan-400 to-blue-500',
  },
  {
    step: '02',
    title: 'Create Your Player Account',
    subtitle: 'Bind Free Fire IGN & UID',
    description:
      'Sign in securely inside the app and link your Free Fire In-Game Name and UID to establish your verified competitor profile.',
    icon: UserPlus,
    accent: 'from-blue-500 to-indigo-500',
  },
  {
    step: '03',
    title: 'Explore and Join Tournaments',
    subtitle: '100% Free Entry Lobbies',
    description:
      'Browse open Solo, Duo, and Squad tournaments across Battle Royale and Clash Squad, register for free, receive room details in-app, and climb the leaderboard.',
    icon: Trophy,
    accent: 'from-purple-500 to-cyan-400',
  },
];

function renderFeatureIcon(key: ShowcaseFeatureItem['iconKey']) {
  const cls = 'w-5 h-5';
  switch (key) {
    case 'free':
      return <ShieldCheck className={cls} />;
    case 'br':
      return <Crosshair className={cls} />;
    case 'cs':
      return <Swords className={cls} />;
    case 'formats':
      return <Users className={cls} />;
    case 'schedule':
      return <CalendarClock className={cls} />;
    case 'results':
      return <Award className={cls} />;
    case 'profile':
      return <UserCheck className={cls} />;
    case 'leaderboard':
      return <Trophy className={cls} />;
  }
}

export function HomePage() {
  const { store } = useEsports();
  const { appConfig, websiteConfig } = store;
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroVisualY = useTransform(
    heroScroll,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 52]
  );
  const heroBgY = useTransform(
    heroScroll,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 80]
  );

  const realApkUrl = resolveConfiguredApkUrl(appConfig);
  const hasRealApk = Boolean(realApkUrl);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="relative overflow-x-clip">
      {/* =====================================================================
          SECTION 1: CINEMATIC FULL-SCREEN HERO
          ===================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden border-b border-slate-800/70"
      >
        {/* Futuristic Animated Grid & Nebula Backdrop */}
        <motion.div
          style={{ y: heroBgY }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 esports-grid-bg opacity-70" />
          <div className="absolute -top-32 -left-24 w-[36rem] h-[36rem] rounded-full bg-cyan-500/14 blur-[130px] animate-nebula" />
          <div className="absolute top-1/4 -right-28 w-[38rem] h-[38rem] rounded-full bg-purple-600/18 blur-[140px] animate-nebula-reverse" />
          <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-[#04060D] via-[#04060D]/70 to-transparent" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:py-20 flex-1 flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
            {/* Hero Left Column: Logo Crest, Headline, Intro & Primary CTAs */}
            <div className="lg:col-span-6 space-y-7">
              {/* Official Supplied Esports Arena Logo Crest */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="inline-flex items-center gap-4 pr-5 py-1.5 pl-1.5 rounded-2xl bg-[#090F1E]/90 border border-cyan-500/25 shadow-[0_0_32px_rgba(0,212,255,0.14)] backdrop-blur-md"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-cyan-400/35 bg-[#050811] shrink-0 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Esports Arena Official Logo"
                    className="w-full h-full object-cover scale-[1.32]"
                  />
                </div>
                <div className="leading-tight">
                  <p className="font-display font-bold text-base sm:text-lg tracking-[0.12em] uppercase text-white">
                    ESPORTS <span className="text-cyan-400">ARENA</span>
                  </p>
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-400">
                    Free Fire Android App · 100% Free Entry
                  </p>
                </div>
              </motion.div>

              {/* Massive Cinematic Headline */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.62, delay: 0.08 }}
                className="space-y-4"
              >
                <h1 className="text-5xl sm:text-6xl xl:text-[4.5rem] font-display font-bold tracking-[0.02em] uppercase leading-[0.94] text-white">
                  COMPETE.
                  <br />
                  DOMINATE.
                  <br />
                  <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                    BECOME CHAMPION.
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  The dedicated Android tournament arena built exclusively for Free Fire competitors. Join 100% free-entry Solo, Duo, and Squad tournaments across Battle Royale and Clash Squad, track verified match results, and climb seasonal leaderboards inside the Android app.
                </p>
              </motion.div>

              {/* Animated Primary & Secondary CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                {hasRealApk ? (
                  <motion.a
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    href={realApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shimmer inline-flex items-center gap-2.5 px-7 py-4 text-sm sm:text-base font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 hover:from-cyan-500 hover:via-blue-500 hover:to-purple-500 rounded-xl shadow-[0_0_36px_rgba(59,130,246,0.45)] transition-all whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Download Android App</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </motion.a>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                    onClick={() => scrollToSection('download')}
                    className="btn-shimmer inline-flex items-center gap-2.5 px-7 py-4 text-sm sm:text-base font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 hover:from-cyan-500 hover:via-blue-500 hover:to-purple-500 rounded-xl shadow-[0_0_36px_rgba(59,130,246,0.45)] transition-all whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Download Android App</span>
                  </motion.button>
                )}

                <button
                  type="button"
                  onClick={() => scrollToSection('showcase')}
                  className="inline-flex items-center gap-2 px-6 py-4 text-sm sm:text-base font-semibold text-slate-200 hover:text-white bg-[#0B1224]/90 hover:bg-[#101A33] border border-slate-700/80 hover:border-cyan-400/50 rounded-xl transition-all whitespace-nowrap"
                >
                  <span>Explore App Showcase</span>
                  <ArrowDown className="w-4 h-4 text-cyan-400" />
                </button>
              </motion.div>

              {/* Transparent Android-Only Clarity Note */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="text-xs text-slate-400 flex items-center gap-2"
              >
                <Smartphone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>
                  Tournament registration, match schedules, room credentials, and scoring happen inside the Android app.
                </span>
              </motion.p>
            </div>

            {/* Hero Right Column: Floating Multi-Device Showcase Visual */}
            <motion.div
              style={{ y: heroVisualY }}
              initial={{ opacity: 0, scale: 0.96, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.14 }}
              className="lg:col-span-6 relative"
            >
              {/* Layered Neon Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-cyan-500/20 via-blue-600/15 to-purple-600/25 blur-3xl"
              />

              <div className="relative animate-float-slow">
                <div className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-400/55 via-blue-500/30 to-purple-500/55 shadow-[0_30px_90px_rgba(0,0,0,0.8)]">
                  <div className="rounded-[15px] bg-[#060B17]/95 overflow-hidden">
                    {/* Hardware Showcase Top Bar */}
                    <div className="px-4 py-3 bg-[#090F1E] border-b border-slate-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(0,212,255,0.8)]" />
                        <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-300">
                          Esports Arena · Android Interface
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-purple-300">
                        {appConfig.currentVersion}
                      </span>
                    </div>

                    {/* Exact User-Supplied Multi-Phone Presentation — Zero Cropping */}
                    <div className="p-3 sm:p-4 bg-[#04060D]">
                      <img
                        src={BRAND_ASSETS.tournamentsSchedule}
                        alt="Esports Arena Android app tournaments and schedule interface"
                        className="w-full h-auto max-h-[430px] object-contain mx-auto rounded-lg"
                      />
                    </div>

                    {/* Bottom Visual Caption Bar */}
                    <div className="px-4 py-3 bg-[#090F1E] border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-300 font-medium">
                        Battle Royale &amp; Clash Squad · Solo, Duo &amp; Squad
                      </span>
                      <button
                        type="button"
                        onClick={() => scrollToSection('showcase')}
                        className="font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
                      >
                        View All 7 Screens →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Honest Platform Specification Strip (Zero Fake Statistics) */}
        <div className="relative z-10 border-t border-slate-800/75 bg-[#060A15]/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-xs">
            <div className="space-y-0.5">
              <span className="text-slate-500 font-mono uppercase tracking-wider block">
                Supported Game
              </span>
              <span className="text-slate-100 font-semibold text-sm">
                Free Fire Exclusive
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-500 font-mono uppercase tracking-wider block">
                Competitive Modes
              </span>
              <span className="text-slate-100 font-semibold text-sm">
                Battle Royale · Clash Squad
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-500 font-mono uppercase tracking-wider block">
                Lobby Formats
              </span>
              <span className="text-slate-100 font-semibold text-sm">
                Solo · Duo · Squad
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-500 font-mono uppercase tracking-wider block">
                Android Release
              </span>
              <span className="text-cyan-400 font-mono font-semibold text-sm">
                {appConfig.currentVersion} · {hasRealApk ? appConfig.apkFileSize : 'Coming Soon'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: ABOUT ESPORTS ARENA & BRAND IDENTITY SHOWCASE
          ===================================================================== */}
      <section
        id="about"
        className="scroll-mt-20 py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Supplied Official Brand Emblem Feature Panel */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-400/50 via-blue-600/25 to-purple-500/50 shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
              <div className="rounded-[15px] bg-[#050811] overflow-hidden">
                <div className="p-4 bg-[#04060D]">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Esports Arena official metallic emblem"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto max-h-[340px] object-contain mx-auto rounded-lg"
                  />
                </div>
                <div className="px-6 py-4 bg-[#090F1E] border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-lg tracking-[0.1em] uppercase text-white">
                      ESPORTS <span className="text-cyan-400">ARENA</span>
                    </p>
                    <p className="text-xs text-slate-400">
                      Compete. Dominate. Become Champion.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-cyan-400">FREE ENTRY</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Editorial Mission & Three Pillars */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>About Esports Arena</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-white uppercase tracking-wide leading-tight">
                Engineered for Competitive Free Fire on Android
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {websiteConfig.aboutDescription}
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                This website serves exclusively as the official showcase and Android download portal for Esports Arena. All live competitive gameplay—creating your profile, joining tournaments, accessing protected room details, and reviewing official standings—runs seamlessly inside the dedicated Android application.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {websiteConfig.aboutHighlights.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="bg-[#090F1E] border border-slate-800/80 hover:border-cyan-500/35 rounded-xl p-5 space-y-2 transition-colors"
                >
                  <span className="text-xs font-mono text-cyan-400 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: ADVANCED SMARTPHONE SHOWCASE (7 VISUAL PRESENTATIONS)
          ===================================================================== */}
      <SmartphoneShowcase />

      {/* =====================================================================
          SECTION 4: APP FEATURES — VISUAL SPOTLIGHTS + 8 CAPABILITY MODULES
          ===================================================================== */}
      <section
        id="features"
        className="scroll-mt-20 py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl space-y-3"
        >
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>App Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-white uppercase tracking-wide leading-tight">
            Built Around Every Stage of Free Fire Competition
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            From zero-cost registration to Battle Royale and Clash Squad schedules, verified scoring, and seasonal leaderboards, every module inside the Android app is designed for speed and fair play.
          </p>
        </motion.div>

        {/* Alternating Visual Feature Spotlights using Supplied Visuals */}
        <div className="space-y-14 sm:space-y-16">
          {FEATURE_SPOTLIGHTS.map((spotlight, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <motion.div
                key={spotlight.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div
                  className={`lg:col-span-6 ${
                    reverse ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-cyan-500/35 via-slate-800 to-purple-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.65)] group">
                    <div className="rounded-[15px] bg-[#060B17] p-3 sm:p-4 overflow-hidden">
                      <img
                        src={spotlight.image}
                        alt={spotlight.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto max-h-[360px] object-contain mx-auto rounded-lg transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`lg:col-span-6 space-y-5 ${
                    reverse ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
                    0{idx + 1} · {spotlight.eyebrow}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase tracking-wide leading-tight">
                    {spotlight.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {spotlight.description}
                  </p>
                  <ul className="space-y-2.5 pt-1">
                    {spotlight.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm text-slate-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Complete 8-Module App Features Grid */}
        <div className="space-y-6 pt-4 border-t border-slate-800/75">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-cyan-400">
                Complete Feature Matrix
              </p>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase tracking-wide mt-1">
                Everything Included in Esports Arena
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              8 Core Android Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SHOWCASE_FEATURES.map((feat, idx) => (
              <motion.article
                key={feat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: (idx % 4) * 0.06 }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="group relative bg-[#090F1E] border border-slate-800/85 hover:border-cyan-400/45 rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/15 to-purple-600/20 border border-cyan-500/25 text-cyan-400 flex items-center justify-center group-hover:border-cyan-400/60 group-hover:text-cyan-300 transition-colors">
                      {renderFeatureIcon(feat.iconKey)}
                    </div>
                    <span className="text-xs font-mono text-slate-500 group-hover:text-cyan-400 transition-colors tabular-nums">
                      {feat.code}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-purple-300/90">
                      {feat.subtitle}
                    </p>
                    <h4 className="text-lg font-display font-bold text-white tracking-wide uppercase">
                      {feat.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: HOW IT WORKS — ANIMATED 3-STEP COMPETITIVE JOURNEY
          ===================================================================== */}
      <section
        id="how-it-works"
        className="scroll-mt-20 relative py-20 sm:py-24 border-y border-slate-800/75 bg-[#060A16]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 esports-grid-bg opacity-35"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="text-center max-w-2xl mx-auto space-y-3"
          >
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-white uppercase tracking-wide">
              Enter the Arena in 3 Simple Steps
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Get started on your Android device in minutes—no entry fees, no complicated web registration forms.
            </p>
          </motion.div>

          {/* 3-Step Animated Cards with Desktop Connecting Beam */}
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-14 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-cyan-500/40 via-blue-500/45 to-purple-500/40"
            />

            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.12 }}
                  className="relative bg-[#090F1E]/95 border border-slate-800/90 hover:border-cyan-400/45 rounded-2xl p-7 sm:p-8 flex flex-col gap-5 transition-colors shadow-[0_16px_45px_rgba(0,0,0,0.55)]"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`relative z-10 w-14 h-14 rounded-2xl p-[1.5px] bg-gradient-to-br ${item.accent} shadow-[0_0_24px_rgba(59,130,246,0.3)]`}
                    >
                      <div className="w-full h-full rounded-[14px] bg-[#060B17] flex items-center justify-center text-cyan-300">
                        <Icon className="w-6 h-6" />
                      </div>
                    </div>
                    <span className="font-display font-bold text-4xl text-slate-800 select-none tabular-nums">
                      {item.step}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-cyan-400">
                      Step {item.step} · {item.subtitle}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-display font-bold text-white uppercase tracking-wide">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: LARGE CINEMATIC DOWNLOAD SECTION
          ===================================================================== */}
      <section
        id="download"
        className="scroll-mt-20 py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
            Android Distribution
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white uppercase tracking-wide">
            Get Esports Arena on Your Phone
          </h2>
        </div>

        <ApkDownloadPanel appConfig={appConfig} showGuideLink />
      </section>

      {/* =====================================================================
          SECTION 7: FREQUENTLY ASKED QUESTIONS
          ===================================================================== */}
      <section
        id="faq"
        className="scroll-mt-20 py-16 sm:py-20 border-t border-slate-800/75 bg-[#060A15]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-purple-400">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white uppercase tracking-wide">
              Common Questions About the App
            </h2>
          </div>

          <div className="bg-[#090F1E] border border-slate-800/85 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
            {websiteConfig.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.id || idx} className="px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1.5"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-semibold text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="text-sm text-slate-400 leading-relaxed pt-2 pb-2 pr-6">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8: CLEAN CONTACT & SUPPORT STRIP (NO WHATSAPP OR DISCORD)
          ===================================================================== */}
      <section
        id="support"
        className="scroll-mt-20 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-[#090F1E] border border-slate-800/85 rounded-2xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
              Contact &amp; Support
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase tracking-wide">
              Need Help with the Android App or Tournaments?
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
              {websiteConfig.supportNotice}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-end gap-4">
            <a
              href={`mailto:${websiteConfig.supportEmail}`}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-cyan-300 hover:text-cyan-200 transition-colors break-all"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>{websiteConfig.supportEmail}</span>
            </a>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 rounded-xl transition-all whitespace-nowrap shrink-0"
            >
              <span>Open Support Desk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
