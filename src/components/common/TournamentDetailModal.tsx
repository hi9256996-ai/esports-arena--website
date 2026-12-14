import React, { useEffect, useState } from 'react';
import { Check, Copy, Lock, LogIn, ShieldCheck, X } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { Tournament } from '../../types/esports';
import { ResilientImage } from './ResilientImage';
import { formatDisplayDate, getRegistrationMeta } from './TournamentCard';

interface TournamentDetailModalProps {
  tournament: Tournament | null;
  onClose: () => void;
}

export function TournamentDetailModal({ tournament, onClose }: TournamentDetailModalProps) {
  const {
    submitRegistration,
    pushToast,
    store,
    dataSourceMode,
    currentUser,
    signInWithGoogle,
    hasUserRegistered,
    fetchParticipantRoom,
  } = useEsports();

  const [showRegForm, setShowRegForm] = useState(false);
  const [applicantName, setApplicantName] = useState('');
  const [freeFireUid, setFreeFireUid] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [rosterSummary, setRosterSummary] = useState('');
  const [copiedField, setCopiedField] = useState<'id' | 'pass' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [roomCreds, setRoomCreds] = useState<{ roomId: string; roomPassword: string; released: boolean } | null>(null);

  useEffect(() => {
    if (!tournament) return;
    setSubmitted(false);
    setShowRegForm(false);
    if (currentUser?.email) {
      setContactEmail(currentUser.email);
    }
    let active = true;
    if (tournament.roomReleased) {
      fetchParticipantRoom(tournament.id).then((creds) => {
        if (active) setRoomCreds(creds);
      });
    } else {
      setRoomCreds(null);
    }
    return () => {
      active = false;
    };
  }, [tournament, currentUser, fetchParticipantRoom]);

  if (!tournament) return null;

  const regMeta = getRegistrationMeta(tournament);
  const availableSlots = Math.max(0, tournament.maxSlots - tournament.registeredSlots);
  const alreadyRegistered = hasUserRegistered(tournament.id);
  const canRegister =
    store.platformSettings.allowPublicRegistrations &&
    (tournament.status === 'Registration Open' || tournament.status === 'Upcoming') &&
    availableSlots > 0 &&
    !alreadyRegistered;

  const publishedResult = store.results.find(
    (r) => r.tournamentId === tournament.id && r.publicationStatus === 'Published'
  );

  const handleCopy = (value: string, field: 'id' | 'pass') => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedField(field);
    pushToast({ title: `Copied Room ${field === 'id' ? 'ID' : 'Password'}`, tone: 'info' });
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !freeFireUid.trim() || !contactEmail.trim()) {
      pushToast({ title: 'Please fill in all required registration fields', tone: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      const ok = await submitRegistration({
        tournamentId: tournament.id,
        applicantName,
        freeFireUid,
        contactEmail,
        rosterSummary,
      });
      if (ok) {
        setSubmitted(true);
        setApplicantName('');
        setFreeFireUid('');
        setRosterSummary('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tournament-detail-heading"
    >
      <div className="relative w-full max-w-3xl bg-[#0C101B] border border-slate-800 rounded-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="relative aspect-[21/9] w-full bg-[#111726] shrink-0">
          <ResilientImage src={tournament.bannerUrl} alt={tournament.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C101B] via-[#0C101B]/45 to-black/25" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg bg-[#070A12]/80 text-slate-200 hover:text-white hover:bg-[#111726] border border-slate-700/70 transition-colors"
            aria-label="Close tournament details"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-1.5">
              <span className={`font-semibold ${regMeta.colorClass}`}>{regMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span>Free Fire ({tournament.format})</span>
              <span aria-hidden="true">·</span>
              <span>{tournament.scoringMode} Scoring</span>
              <span aria-hidden="true">·</span>
              <span>100% Free Entry</span>
            </div>
            <h2
              id="tournament-detail-heading"
              className="text-2xl sm:text-3xl font-display font-bold text-white tracking-wide"
            >
              {tournament.name}
            </h2>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-800/80">
            <div>
              <p className="text-xs text-slate-400">Date & Time</p>
              <p className="text-sm font-mono text-slate-100 mt-1 tabular-nums">
                {formatDisplayDate(tournament.date)} · {tournament.startTime}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Map & Mode</p>
              <p className="text-sm font-medium text-slate-100 mt-1">
                {tournament.map} / {tournament.gameMode}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Slots Available</p>
              <p className="text-sm font-mono text-slate-100 mt-1 tabular-nums">
                {availableSlots} of {tournament.maxSlots} open
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Entry Fee</p>
              <p className="text-sm font-semibold text-emerald-400 mt-1">100% Free</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">Overview & Recognition</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{tournament.description}</p>
            <p className="text-xs text-blue-300 pt-1">
              Championship Honors: <span className="text-slate-200">{tournament.honors}</span>
            </p>
          </div>

          {/* Room Credential Status (Protected in Firestore /rooms collection) */}
          <div className="bg-[#111726] border border-slate-800/80 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold text-slate-100">Custom Match Room Credentials</span>
              <span className="text-xs font-mono text-slate-400">
                {tournament.roomReleased ? 'Released to Verified Participants' : 'Locked until 15 min before start'}
              </span>
            </div>
            {tournament.roomReleased && roomCreds?.roomId ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex items-center justify-between bg-[#070A12] border border-slate-800 rounded-md px-3 py-2">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Room ID</span>
                    <span className="font-mono text-sm text-slate-100 tabular-nums">{roomCreds.roomId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(roomCreds.roomId, 'id')}
                    className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors"
                    aria-label="Copy Room ID"
                  >
                    {copiedField === 'id' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center justify-between bg-[#070A12] border border-slate-800 rounded-md px-3 py-2">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Password</span>
                    <span className="font-mono text-sm text-slate-100">{roomCreds.roomPassword}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(roomCreds.roomPassword, 'pass')}
                    className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors"
                    aria-label="Copy Room Password"
                  >
                    {copiedField === 'pass' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>
                  {tournament.roomReleased
                    ? 'Sign in with your registered player account to unlock released Room ID and Password.'
                    : 'Room ID and Password remain securely locked in Firestore until moderator release.'}
                </span>
              </div>
            )}
          </div>

          {/* Rules */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">Tournament Rules</h3>
            <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-[#111726] border border-slate-800/80 rounded-lg p-4">
              {tournament.rules}
            </div>
          </div>

          {/* Published Results */}
          {publishedResult && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">Official Published Standings</h3>
              <div className="overflow-x-auto border border-slate-800 rounded-lg">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#111726] text-xs text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">Participant</th>
                      <th className="py-2.5 px-3 text-right">Placement</th>
                      <th className="py-2.5 px-3 text-right">Kills</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {publishedResult.standings.map((row) => (
                      <tr key={row.rank} className="hover:bg-[#111726]/60">
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">#{row.rank}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-100">
                          {row.participantName}{' '}
                          <span className="text-xs font-mono text-slate-400">{row.uidOrTag}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                          {row.placementPoints}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">{row.kills}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-blue-400">
                          {row.totalPoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Already Registered Guard */}
          {alreadyRegistered && !submitted && (
            <div className="flex items-start gap-3 bg-blue-950/30 border border-blue-500/30 rounded-lg p-4">
              <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-blue-300">Already Registered</p>
                <p className="text-xs text-slate-300 mt-1">
                  Your account already holds a registration for this tournament. Duplicate entries are automatically blocked.
                </p>
              </div>
            </div>
          )}

          {/* Free Entry Registration Section */}
          {showRegForm && !submitted && canRegister && (
            dataSourceMode === 'firebase_firestore' && !currentUser ? (
              <div className="bg-[#111726] border border-blue-500/30 rounded-lg p-5 space-y-3">
                <h3 className="text-base font-semibold text-white">Player Sign-In Required</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Sign in with your Google account to submit a verified 100% Free Entry registration and prevent duplicate UID entries.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In with Google to Register</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleRegisterSubmit(e)}
                className="space-y-4 bg-[#111726] border border-blue-500/30 rounded-lg p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-white">Free Entry Registration ({tournament.format})</h3>
                  <span className="text-xs font-mono text-emerald-400">No Fee Required</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      {tournament.format === 'Solo' ? 'In-Game Name (IGN) *' : 'Team / Squad Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder={tournament.format === 'Solo' ? 'e.g. ARX_Kaelen' : 'e.g. Apex Reapers'}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      {tournament.format === 'Solo' ? 'Free Fire UID (digits only) *' : 'Captain Free Fire UID *'}
                    </label>
                    <input
                      type="text"
                      required
                      pattern="[0-9]{5,20}"
                      value={freeFireUid}
                      onChange={(e) => setFreeFireUid(e.target.value)}
                      placeholder="e.g. 2489104721"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Contact Email *</label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="player@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      {tournament.format === 'Solo' ? 'Android Device Model' : 'Teammate IGNs / UIDs'}
                    </label>
                    <input
                      type="text"
                      value={rosterSummary}
                      onChange={(e) => setRosterSummary(e.target.value)}
                      placeholder={
                        tournament.format === 'Solo' ? 'e.g. OnePlus 12R' : 'List teammate IGNs separated by commas'
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRegForm(false)}
                    className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {submitting ? 'Submitting...' : 'Submit Free Registration'}
                  </button>
                </div>
              </form>
            )
          )}

          {submitted && (
            <div className="flex items-start gap-3 bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-4">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-300">Registration Request Submitted</p>
                <p className="text-xs text-slate-300 mt-1">
                  Your Free Fire entry is queued in the moderator dashboard for UID verification. Once approved, your slot is confirmed.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#070A12] border-t border-slate-800 shrink-0">
          <span className="text-xs text-slate-400 font-mono">
            Deadline: {tournament.registrationDeadline.replace('T', ' · ')}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap"
            >
              Close
            </button>
            {canRegister && !showRegForm && !submitted && (
              <button
                type="button"
                onClick={() => setShowRegForm(true)}
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
              >
                Register Free
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
