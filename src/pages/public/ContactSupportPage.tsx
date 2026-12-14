import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, LogIn } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { SupportReport } from '../../types/esports';

const CATEGORIES: SupportReport['category'][] = [
  'Room Access',
  'Result Dispute',
  'Fair Play / Cheat Report',
  'Registration Help',
  'General',
];

export function ContactSupportPage() {
  const { store, dataSourceMode, currentUser, signInWithGoogle, submitSupportReport } = useEsports();
  const [playerIgn, setPlayerIgn] = useState('');
  const [freeFireUid, setFreeFireUid] = useState('');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [category, setCategory] = useState<SupportReport['category']>('Room Access');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [createdTicketCode, setCreatedTicketCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (currentUser?.email && !email) {
      setEmail(currentUser.email);
    }
  }, [currentUser, email]);

  const requiresAuth = dataSourceMode === 'firebase_firestore' && !currentUser;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresAuth) return;
    if (!playerIgn.trim() || !email.trim() || !subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      const report = await submitSupportReport({
        playerIgn,
        freeFireUid,
        email,
        category,
        subject,
        message,
      });
      if (report) {
        setCreatedTicketCode(report.ticketCode);
        setPlayerIgn('');
        setFreeFireUid('');
        setSubject('');
        setMessage('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-2 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-400">
          Player Support &amp; Match Moderation Desk
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white uppercase tracking-wide">
          Contact &amp; Support
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Submit tournament disputes, room access issues, or fair-play reports directly to the Esports Arena support team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Support Form */}
        <div className="lg:col-span-7 bg-[#090F1E] border border-slate-800/85 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-display font-bold text-white uppercase tracking-wide">
              Submit a Support Ticket
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Every verified submission is routed directly to our tournament moderation desk for review.
            </p>
          </div>

          {createdTicketCode && (
            <div className="flex items-start gap-3 bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-emerald-300">
                  Ticket {createdTicketCode} Received
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Our tournament moderation desk has logged your inquiry and will respond to your email address.
                </p>
              </div>
            </div>
          )}

          {requiresAuth ? (
            <div className="bg-[#0C101B] border border-slate-800 rounded-lg p-6 space-y-4">
              <p className="text-sm font-medium text-white">Sign in required to submit verified support tickets</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                To prevent spam and link match disputes to your verified account, please sign in with Google before submitting a report.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In with Google</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">In-Game Name (IGN) *</label>
                  <input
                    type="text"
                    required
                    value={playerIgn}
                    onChange={(e) => setPlayerIgn(e.target.value)}
                    placeholder="e.g. ARX_Kaelen"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Free Fire UID *</label>
                  <input
                    type="text"
                    required
                    value={freeFireUid}
                    onChange={(e) => setFreeFireUid(e.target.value)}
                    placeholder="e.g. 2489104721"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Report Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportReport['category'])}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your tournament issue"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Detailed Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include tournament name, match round, and relevant UIDs..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {submitting ? 'Submitting Report...' : 'Submit Support Report'}
              </button>
            </form>
          )}
        </div>

        {/* Direct Channels & FAQs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white tracking-wide">Official Support Information</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {store.websiteConfig.supportNotice}
            </p>
            <dl className="space-y-3 text-sm pt-1">
              <div>
                <dt className="text-xs text-slate-500">Moderation Email</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${store.websiteConfig.supportEmail}`}
                    className="text-slate-200 hover:text-blue-400 font-mono transition-colors break-all"
                  >
                    {store.websiteConfig.supportEmail}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Operating Hours</dt>
                <dd className="text-slate-300 mt-0.5">{store.websiteConfig.operatingHours}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Estimated Response Time</dt>
                <dd className="text-slate-300 mt-0.5">{store.websiteConfig.supportResponseTime}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-display font-bold text-white tracking-wide">Frequently Asked Questions</h2>
            <div className="divide-y divide-slate-800/80">
              {store.websiteConfig.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.id || idx} className="py-3 first:pt-1 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-200 hover:text-white"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && <p className="text-xs text-slate-400 leading-relaxed mt-2">{faq.answer}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
