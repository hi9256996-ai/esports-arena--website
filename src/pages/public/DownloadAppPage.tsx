import React from 'react';
import { motion } from 'motion/react';
import { Check, Smartphone } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import { ApkDownloadPanel } from '../../components/common/ApkDownloadPanel';
import { BRAND_ASSETS, SHOWCASE_FEATURES } from '../../data/brandAssets';

const INSTALL_STEPS = [
  {
    step: '01',
    title: 'Download the Official APK',
    detail:
      'Tap the Download Android App button once the signed release package is published to save the Esports Arena installer to your Android phone.',
  },
  {
    step: '02',
    title: 'Allow Installation on Android',
    detail:
      'Open Android Settings → Security (or Apps → Special App Access) and allow your browser to install apps from this source.',
  },
  {
    step: '03',
    title: 'Install & Open Esports Arena',
    detail:
      'Open your Downloads folder, tap the Esports Arena APK file, complete installation, and launch the Android application.',
  },
  {
    step: '04',
    title: 'Create Account & Join Tournaments',
    detail:
      'Sign in inside the app, bind your Free Fire IGN and UID, join 100% free-entry tournaments, and access Custom Room details in-app.',
  },
];

const APP_GALLERY = [
  {
    id: 'home-matches',
    label: '01 · App Home & Live Matches',
    image: BRAND_ASSETS.homeAndMatches,
    alt: 'Esports Arena Android app home screen and live matches',
  },
  {
    id: 'tournaments-schedule',
    label: '02 · Tournaments & Schedules',
    image: BRAND_ASSETS.tournamentsSchedule,
    alt: 'Esports Arena Android app tournaments and schedule interface',
  },
  {
    id: 'player-profile',
    label: '03 · Competitor Profile',
    image: BRAND_ASSETS.playerProfile,
    alt: 'Esports Arena Android player profile screen',
  },
  {
    id: 'leaderboard-results',
    label: '04 · Results & Global Leaderboard',
    image: BRAND_ASSETS.leaderboardResults,
    alt: 'Esports Arena global leaderboard and match results screen',
  },
];

export function DownloadAppPage() {
  const { store } = useEsports();
  const { appConfig } = store;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Page Header */}
      <div className="space-y-3 max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Android Distribution Portal</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-display font-bold text-white uppercase tracking-wide">
          Download {appConfig.appName} for Android
        </h1>
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
          All tournament registration, Battle Royale and Clash Squad schedules, restricted Custom Room credentials, verified scoring, and player profiles run directly inside the Android app.
        </p>
      </div>

      {/* Primary APK Download / Coming Soon Panel */}
      <ApkDownloadPanel appConfig={appConfig} showGuideLink={false} />

      {/* Installation Instructions */}
      <section className="border-t border-slate-800/80 pt-12 space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400 mb-1">
            Android Setup Guide
          </p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase tracking-wide">
            How to Install on Android
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {INSTALL_STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="bg-[#090F1E] border border-slate-800/85 hover:border-cyan-400/40 rounded-2xl p-6 space-y-2.5 transition-colors"
            >
              <span className="font-mono text-xs text-cyan-400 tabular-nums">{item.step}.</span>
              <h3 className="text-base font-semibold text-white">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Included App Features Summary */}
      <section className="border-t border-slate-800/80 pt-12 space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-purple-400 mb-1">
            Inside the Android App
          </p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase tracking-wide">
            Key Esports Arena Capabilities
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SHOWCASE_FEATURES.map((feat) => (
            <div
              key={feat.id}
              className="bg-[#090F1E] border border-slate-800/85 rounded-xl p-5 flex items-start gap-3"
            >
              <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-white">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Supplied Interface Visual Gallery */}
      <section className="border-t border-slate-800/80 pt-12 space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400 mb-1">
            Official Visual Showcase
          </p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase tracking-wide">
            Inside the Interface
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {APP_GALLERY.map((shot) => (
            <div
              key={shot.id}
              className="bg-[#090F1E] border border-slate-800/85 rounded-2xl overflow-hidden"
            >
              <div className="p-3 bg-[#04060D]">
                <img
                  src={shot.image}
                  alt={shot.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto max-h-[340px] object-contain mx-auto rounded-lg"
                />
              </div>
              <div className="px-5 py-3.5 border-t border-slate-800/80">
                <p className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                  {shot.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
