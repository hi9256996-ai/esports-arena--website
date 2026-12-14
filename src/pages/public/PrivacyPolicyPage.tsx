import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';

const DRAFT_PRIVACY_SECTIONS = [
  {
    id: 'overview',
    title: '01. Scope & Overview (Draft)',
    paragraphs: [
      'This draft Privacy Policy outlines how Esports Arena handles user information across this Android app showcase website and the accompanying Esports Arena Android application for Free Fire tournaments.',
      'This text is an initial working draft prepared for internal planning and must be reviewed and approved by qualified legal counsel before public launch or app store/APK distribution.',
    ],
  },
  {
    id: 'data-collected',
    title: '02. Information We May Collect (Draft)',
    paragraphs: [
      'Account & Authentication Details: When you sign in using Firebase Authentication inside the Esports Arena Android app or submit a verified support request on this website, we collect basic account identifiers such as your email address and display name.',
      'Gaming Profile Details: To verify tournament entries, the Android app collects player-provided Free Fire In-Game Names (IGN), Free Fire UIDs, team names, and roster details.',
      'Support Inquiries: When you submit a support report, we store the subject, message, category, and Free Fire UID you provide so moderators can investigate your request.',
    ],
  },
  {
    id: 'how-used',
    title: '03. How Information Is Used (Draft)',
    paragraphs: [
      'We use collected information strictly to operate 100% free-entry Free Fire tournaments, verify player identities, prevent duplicate registrations, release Custom Room credentials only to registered participants, calculate verified match standings, and respond to support tickets.',
      'Esports Arena does not collect payment card numbers, bank account information, or wallet deposits because tournament entry is 100% free.',
    ],
  },
  {
    id: 'storage-security',
    title: '04. Data Storage & Access Controls (Draft)',
    paragraphs: [
      'Application data is stored using Google Firebase Authentication and Cloud Firestore with role-based access rules separating general player records from authorized administrator operations.',
      'Custom Room credentials and administrative records are restricted to authorized accounts. No internet transmission or storage system can be guaranteed 100% secure; final retention periods and regional compliance disclosures should be finalized during legal review.',
    ],
  },
  {
    id: 'user-rights',
    title: '05. User Choices & Deletion Requests (Draft)',
    paragraphs: [
      'Players may request corrections to their Free Fire IGN/UID records or request account data removal by contacting our support team via email.',
      'Before publishing the production Android application, administrators should add jurisdiction-specific privacy rights, age-eligibility rules, and data retention timelines reviewed by legal counsel.',
    ],
  },
];

export function PrivacyPolicyPage() {
  const { store } = useEsports();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-blue-400">Legal Documentation · Draft Version</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Privacy Policy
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
            The sections below are clearly marked draft templates intended to document how Esports Arena plans to handle account and tournament information. Do not rely on this draft as finalized legal advice; replace or finalize with reviewed terms suited to your operating jurisdiction before releasing the Android app publicly.
          </p>
        </div>
      </div>

      {/* Policy Sections */}
      <div className="space-y-6">
        {DRAFT_PRIVACY_SECTIONS.map((sec) => (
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
            06. Privacy Contact Information (Draft)
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            For questions about this draft Privacy Policy or data deletion inquiries, contact the Esports Arena administration desk at{' '}
            <a
              href={`mailto:${store.websiteConfig.supportEmail}`}
              className="font-mono text-blue-400 hover:text-blue-300"
            >
              {store.websiteConfig.supportEmail}
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
            <Link to="/terms" className="hover:text-white transition-colors">
              Read Terms &amp; Conditions →
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact &amp; Support →
            </Link>
            <Link to="/" className="hover:text-white transition-colors">
              Back to Home →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
