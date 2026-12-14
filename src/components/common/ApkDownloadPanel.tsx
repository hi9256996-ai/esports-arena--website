import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Download, ExternalLink, ShieldCheck, Smartphone } from 'lucide-react';
import type { AppConfig } from '../../types/esports';
import { isRealApkDownloadUrl } from '../../utils/bannerUrl';
import { BRAND_ASSETS } from '../../data/brandAssets';
import { BrandLogo } from './BrandLogo';

interface ApkDownloadPanelProps {
  appConfig: AppConfig;
  showGuideLink?: boolean;
}

/**
 * Resolves the effective real APK download URL from Firestore config or Vite env var.
 * Returns empty string if neither is a valid real HTTPS URL.
 */
export function resolveConfiguredApkUrl(appConfig: AppConfig): string {
  const fromConfig = (appConfig.downloadUrl || '').trim();
  if (isRealApkDownloadUrl(fromConfig)) return fromConfig;
  const fromEnv = String(import.meta.env.VITE_APK_DOWNLOAD_URL || '').trim();
  if (isRealApkDownloadUrl(fromEnv)) return fromEnv;
  return '';
}

export function ApkDownloadPanel({
  appConfig,
  showGuideLink = true,
}: ApkDownloadPanelProps) {
  const realApkUrl = resolveConfiguredApkUrl(appConfig);
  const hasRealApk = Boolean(realApkUrl);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55 }}
      className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-400/50 via-blue-600/35 to-purple-500/55 shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
    >
      {/* Ambient edge glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500/15 via-blue-600/10 to-purple-600/15 blur-xl"
      />

      <div className="relative rounded-[15px] bg-[#070C19] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Cinematic Download Details */}
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            {/* Brand Logo + Adaptive Android App Icon */}
            <div className="flex flex-wrap items-center gap-5">
              {/* Official Android App Icon Tile */}
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] p-[2px] bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-500 shadow-[0_0_32px_rgba(59,130,246,0.38)] shrink-0">
                <div className="w-full h-full rounded-[20px] bg-[#050811] overflow-hidden flex items-center justify-center">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Esports Arena Android App Icon"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover scale-[1.28]"
                  />
                </div>
              </div>

              <div className="space-y-1.5 min-w-0">
                <BrandLogo size="sm" showWordmark />
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-cyan-400">
                  Official Free Fire Android Application
                </p>
                <p className="text-xs font-mono text-slate-400 truncate">
                  {appConfig.packageName}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide uppercase leading-tight">
                Download {appConfig.appName} for Android
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Every Free Fire tournament registration, match schedule, restricted Custom Room credential, verified result, and seasonal leaderboard lives directly inside the Android application.
              </p>
            </div>

            {/* Real APK Release Specification Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-slate-800/80 text-xs">
              <div>
                <span className="text-slate-400 block">App Version</span>
                <span className="font-mono font-semibold text-white text-sm mt-1 block tabular-nums">
                  {appConfig.currentVersion || 'Coming Soon'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">APK File Size</span>
                <span className="font-mono font-semibold text-white text-sm mt-1 block tabular-nums">
                  {appConfig.apkFileSize || 'Coming Soon'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Release Date</span>
                <span className="font-mono text-slate-100 text-sm mt-1 block">
                  {appConfig.lastUpdated || 'Coming Soon'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Entry Policy</span>
                <span className="font-semibold text-cyan-400 text-sm mt-1 block">
                  100% Free
                </span>
              </div>
            </div>
          </div>

          {/* Honest APK Download CTA or Coming Soon State */}
          <div className="space-y-3.5">
            {hasRealApk ? (
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={realApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shimmer inline-flex items-center gap-2.5 px-8 py-4 text-sm font-bold tracking-wide text-white bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 hover:from-cyan-500 hover:via-blue-500 hover:to-purple-500 rounded-xl shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Android App ({appConfig.currentVersion})</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
                {showGuideLink && (
                  <Link
                    to="/download"
                    className="text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap"
                  >
                    Install Instructions →
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex items-center gap-2.5 px-8 py-4 text-sm font-semibold text-slate-200 bg-[#10182E] border border-cyan-500/35 rounded-xl cursor-not-allowed whitespace-nowrap"
                  >
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>Download Android App — Coming Soon</span>
                  </button>
                  {showGuideLink && (
                    <Link
                      to="/download"
                      className="text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap"
                    >
                      Android Setup Guide →
                    </Link>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                  The signed Android APK is being prepared for release. Once the verified HTTPS APK download link is published, direct Android installation will unlock here automatically.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                <span>{appConfig.minAndroidVersion}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>100% Free Entry · No payments or wagering</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Visual Preview + Release Notes */}
        <div className="lg:col-span-5 bg-[#0A1021] border-t lg:border-t-0 lg:border-l border-slate-800/80 p-7 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="rounded-xl bg-[#04060D] border border-slate-800/80 p-2.5 overflow-hidden">
              <img
                src={BRAND_ASSETS.homeAndMatches}
                alt="Esports Arena Android app home and matches screen"
                loading="lazy"
                decoding="async"
                className="w-full h-auto max-h-56 object-contain mx-auto rounded-lg"
              />
            </div>

            <div className="space-y-3 pt-1">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-purple-400">
                Build Highlights · {appConfig.currentVersion}
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                {appConfig.releaseNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="font-mono text-xs text-cyan-400 mt-0.5 shrink-0 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="pt-4 border-t border-slate-800/80 text-xs text-slate-400 leading-relaxed">
            All live tournament actions—registrations, room details, scoring, and rankings—run strictly inside the Android app.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
