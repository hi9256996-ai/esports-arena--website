import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import { BRAND_ASSETS } from '../../data/brandAssets';

export function AboutPage() {
  const { store } = useEsports();
  const { websiteConfig } = store;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
            About Esports Arena · Free Fire Android App
          </p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-white uppercase tracking-wide leading-tight">
            {websiteConfig.aboutHeadline}
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            {websiteConfig.aboutDescription}
          </p>
          <p className="text-sm text-slate-400 leading-relaxed">
            {websiteConfig.aboutSecondaryText}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/download"
              className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 rounded-xl transition-all whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download Android App</span>
            </Link>
            <Link
              to="/#features"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-200 bg-[#090F1E] hover:bg-[#0F1830] border border-slate-800 hover:border-cyan-500/40 rounded-xl transition-colors whitespace-nowrap"
            >
              <span>Explore App Features</span>
              <ArrowRight className="w-4 h-4 text-cyan-400" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-400/45 via-blue-600/25 to-purple-500/45 shadow-[0_24px_65px_rgba(0,0,0,0.7)]">
          <div className="rounded-[15px] bg-[#04060D] p-4 overflow-hidden">
            <img
              src={BRAND_ASSETS.logo}
              alt="Esports Arena Official Emblem"
              className="w-full h-auto max-h-[380px] object-contain mx-auto rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="border-t border-slate-800/80 pt-12 space-y-8">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-purple-400 mb-1">
            Why Competitors Choose Esports Arena
          </p>
          <h2 className="text-3xl font-display font-bold text-white uppercase tracking-wide">
            Key Benefits of the Android App
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {websiteConfig.aboutHighlights.map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-[#090F1E] border border-slate-800/85 hover:border-cyan-400/40 rounded-2xl p-6 space-y-2.5 transition-colors"
            >
              <span className="text-xs font-mono text-cyan-400 tabular-nums">0{idx + 1}.</span>
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#090F1E] border border-slate-800/80 rounded-2xl p-6 text-xs text-slate-400 leading-relaxed">
        <strong className="text-slate-200">Independence Notice:</strong> Esports Arena is an independent competitive esports application designed for Free Fire players. Esports Arena is not affiliated with, sponsored by, or endorsed by Garena. All tournaments are 100% free to enter with no entry fees, wallets, or wagering.
      </section>
    </div>
  );
}
