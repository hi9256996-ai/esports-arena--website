import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';

const DRAFT_TERMS_SECTIONS = [
  {
    id: 'acceptance',
    title: '01. Platform Overview & Acceptance (Draft)',
    paragraphs: [
      'These draft Terms & Conditions govern access to the Esports Arena showcase website and the Esports Arena Android application designed for Free Fire tournaments.',
      'This document is a clearly marked preliminary draft. Platform operators must have these terms reviewed and finalized by qualified legal counsel before public launch.',
    ],
  },
  {
    id: 'free-entry',
    title: '02. 100% Free-Entry Tournament Model (Draft)',
    paragraphs: [
      'All Free Fire tournaments organized through Esports Arena are 100% free to enter. Esports Arena does not charge entry fees, process monetary deposits, operate gambling or betting features, or facilitate real-money wagering.',
      'All actual player participation—including creating an account, registering for Solo, Duo, or Squad tournaments, receiving restricted Custom Room credentials, and viewing match history—takes place inside the Android application.',
    ],
  },
  {
    id: 'player-conduct',
    title: '03. Player Eligibility & Fair Play Conduct (Draft)',
    paragraphs: [
      'Competitors must register with accurate Free Fire In-Game Names (IGN) and UIDs. Submitting duplicate accounts, sharing restricted Custom Room IDs or passwords with unregistered players, or using unauthorized modifications, scripts, or emulators in mobile-only lobbies may result in disqualification or account suspension.',
      'Match results are calculated through automatic scoring rules or verified manually by tournament administrators. Published standings and moderator dispute decisions are governed by the platform Fair Play & Rules guidelines.',
    ],
  },
  {
    id: 'independence',
    title: '04. Independent Platform Disclaimer (Draft)',
    paragraphs: [
      'Esports Arena is an independent community tournament management platform built for Free Fire players. Esports Arena is not affiliated with, sponsored by, endorsed by, or officially connected to Garena or its subsidiaries. All third-party game names and trademarks belong to their respective owners.',
    ],
  },
  {
    id: 'availability',
    title: '05. Service Availability & Updates (Draft)',
    paragraphs: [
      'Administrators may schedule maintenance, update Android app versions, adjust tournament calendars, or revise platform features at any time. Android APK releases are provided only when an authorized administrator publishes a verified download URL.',
      'Limitation of liability, governing law, dispute jurisdiction, and minimum age requirements should be finalized during formal legal review prior to publication.',
    ],
  },
];

export function TermsPage() {
  const { store } = useEsports();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-blue-400">Legal Documentation · Draft Version</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-slate-400">
          Status: Working Draft · Subject to formal legal review prior to public release.
        </p>
      </div>

      {/* Mandatory Clear Draft Notice */}
      <div className="bg-amber-950/25 border border-amber-500/35 rounded-xl p-5 flex items-start gap-3.5">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-amber-300">
            DRAFT CONTENT — MUST BE REVIEWED BEFORE PUBLICATION
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            These Terms &amp; Conditions are provided as a clearly marked draft outline for Esports Arena. They do not constitute legal advice and make no claim of legal certification. Have this document reviewed and tailored to applicable laws before opening public APK distribution.
          </p>
        </div>
      </div>

      {/* Terms Sections */}
      <div className="space-y-6">
        {DRAFT_TERMS_SECTIONS.map((sec) => (
          <section
            key={sec.id}
            className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 sm:p-7 space-y-3"
          >
            <h2 className="text-xl font-display font-bold text-white tracking-wide">{sec.title}</h2>
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              {sec.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </section>
        ))}

        {/* Contact Section */}
        <section className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-6 sm:p-7 space-y-3">
          <h2 className="text-xl font-display font-bold text-white tracking-wide">
            06. Support &amp; Inquiries (Draft)
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Questions regarding these draft Terms &amp; Conditions or tournament policies can be directed to{' '}
            <a
              href={`mailto:${store.websiteConfig.supportEmail}`}
              className="font-mono text-blue-400 hover:text-blue-300"
            >
              {store.websiteConfig.supportEmail}
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Read Privacy Policy →
            </Link>
            <Link to="/rules" className="hover:text-white transition-colors">
              Tournament Rules →
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact &amp; Support →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
