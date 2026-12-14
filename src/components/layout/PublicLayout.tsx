import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Download, ExternalLink, Mail, Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useEsports } from '../../context/EsportsContext';
import { resolveConfiguredApkUrl } from '../common/ApkDownloadPanel';

const NAV_LINKS = [
  { id: 'about', label: 'About App' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'support', label: 'Support' },
];

export function PublicLayout() {
  const { store } = useEsports();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const realApkUrl = resolveConfiguredApkUrl(store.appConfig);
  const hasRealApk = Boolean(realApkUrl);

  useEffect(() => {
    setMobileOpen(false);
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 70);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [location.pathname, location.hash]);

  const handleSectionNavigate = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#04060D] text-slate-100">
      {/* Futuristic Glass Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 bg-[#04060D]/85 backdrop-blur-xl border-b border-slate-800/75">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Supplied Esports Arena Logo + Wordmark */}
          <Link to="/" aria-label="Esports Arena Home" className="shrink-0">
            <BrandLogo size="md" />
          </Link>

          {/* Zone 2: 5 concise single-line section links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSectionNavigate(item.id)}
                className="text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 border-transparent hover:border-cyan-400/70"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Animated Download Android App CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {hasRealApk ? (
              <a
                href={realApkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 rounded-lg shadow-[0_0_20px_rgba(59,130,246,0.35)] transition-all whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download App</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            ) : (
              <Link
                to="/download"
                className="btn-shimmer hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 rounded-lg shadow-[0_0_20px_rgba(59,130,246,0.35)] transition-all whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download App</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-slate-300 hover:text-white bg-[#090F1E] border border-slate-800 hover:border-cyan-500/40 rounded-lg transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Smooth Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-30 bg-[#04060D]/98 backdrop-blur-xl border-t border-slate-800/80 overflow-y-auto px-5 py-6"
          >
            <nav className="flex flex-col divide-y divide-slate-800/70" aria-label="Mobile navigation">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-slate-100 hover:text-cyan-300 transition-colors"
              >
                Home
              </Link>
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionNavigate(item.id)}
                  className="py-3.5 text-left text-base font-medium text-slate-200 hover:text-cyan-300 transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-slate-200 hover:text-cyan-300 transition-colors"
              >
                Contact &amp; Support
              </Link>
              <Link
                to="/rules"
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-slate-200 hover:text-cyan-300 transition-colors"
              >
                Rules &amp; Fair Play
              </Link>
              <Link
                to="/privacy-policy"
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-slate-300 hover:text-cyan-300 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-slate-300 hover:text-cyan-300 transition-colors"
              >
                Terms &amp; Conditions
              </Link>
              <div className="pt-5">
                {hasRealApk ? (
                  <a
                    href={realApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="btn-shimmer inline-flex w-full items-center justify-center gap-2 px-4 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-[0_0_24px_rgba(59,130,246,0.35)]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Android App</span>
                  </a>
                ) : (
                  <Link
                    to="/download"
                    onClick={() => setMobileOpen(false)}
                    className="btn-shimmer inline-flex w-full items-center justify-center gap-2 px-4 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-[0_0_24px_rgba(59,130,246,0.35)]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Android App</span>
                  </Link>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content with Smooth Route Transition */}
      <main className="flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Futuristic Professional Footer (No WhatsApp, No Discord, No Admin Link) */}
      <footer className="bg-[#060914] border-t border-slate-800/80 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Logo & Introduction */}
            <div className="space-y-4">
              <Link to="/" aria-label="Esports Arena Home" className="inline-block">
                <BrandLogo size="md" />
              </Link>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                Compete. Dominate. Become Champion. Official Android app showcase and download portal for 100% free-entry Free Fire tournaments.
              </p>
              <p className="text-xs font-mono text-cyan-400/90">
                Free Fire · Battle Royale &amp; Clash Squad · 100% Free Entry
              </p>
            </div>

            {/* App & Showcase */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider font-display">
                Esports Arena App
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNavigate('about')}
                    className="hover:text-cyan-300 transition-colors"
                  >
                    About App
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNavigate('features')}
                    className="hover:text-cyan-300 transition-colors"
                  >
                    App Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNavigate('showcase')}
                    className="hover:text-cyan-300 transition-colors"
                  >
                    Smartphone Showcase
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNavigate('how-it-works')}
                    className="hover:text-cyan-300 transition-colors"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <Link to="/download" className="hover:text-cyan-300 transition-colors">
                    Download Android App ({store.appConfig.currentVersion})
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support & Fair Play */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider font-display">
                Support &amp; Rules
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/contact" className="hover:text-cyan-300 transition-colors">
                    Contact &amp; Support
                  </Link>
                </li>
                <li>
                  <Link to="/rules" className="hover:text-cyan-300 transition-colors">
                    Rules &amp; Fair Play
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNavigate('faq')}
                    className="hover:text-cyan-300 transition-colors"
                  >
                    FAQ
                  </button>
                </li>
                <li>
                  <Link to="/about" className="hover:text-cyan-300 transition-colors">
                    Platform Overview
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal & Official Email */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider font-display">
                Legal &amp; Contact
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/privacy-policy" className="hover:text-cyan-300 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-cyan-300 transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li className="pt-1">
                  <a
                    href={`mailto:${store.websiteConfig.supportEmail}`}
                    className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300/90 hover:text-cyan-200 transition-colors break-all"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{store.websiteConfig.supportEmail}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} Esports Arena. Independent Free Fire tournament Android app. Not affiliated with or endorsed by Garena.
            </p>
            <p>100% Free Entry · No payments, deposits, or wagering.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
