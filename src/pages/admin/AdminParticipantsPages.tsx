import React, { useMemo, useState } from 'react';
import { Check, Eye, Search, X } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { Player, RegistrationRequest, Team } from '../../types/esports';

export function AdminPlayersPage() {
  const { store, updatePlayerStatus, updateRegistrationStatus } = useEsports();
  const [activeTab, setActiveTab] = useState<'players' | 'registrations'>('players');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Player['status']>('All');
  const [regStatusFilter, setRegStatusFilter] = useState<'All' | RegistrationRequest['status']>('All');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const selectedPlayer = useMemo(
    () => store.players.find((p) => p.id === selectedPlayerId) || null,
    [store.players, selectedPlayerId]
  );

  const filteredPlayers = useMemo(() => {
    return store.players.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.ign.toLowerCase().includes(q) ||
          p.freeFireUid.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.fullName.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [store.players, query, statusFilter]);

  const filteredRegistrations = useMemo(() => {
    return store.registrations.filter((r) => {
      if (regStatusFilter !== 'All' && r.status !== regStatusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          r.applicantName.toLowerCase().includes(q) ||
          r.freeFireUid.toLowerCase().includes(q) ||
          (r.userId || '').toLowerCase().includes(q) ||
          r.tournamentName.toLowerCase().includes(q) ||
          r.rosterSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [store.registrations, query, regStatusFilter]);

  const pendingRegCount = store.registrations.filter((r) => r.status === 'Pending').length;

  const selectedPlayerRegistrations = useMemo(() => {
    if (!selectedPlayer) return [];
    const ignLower = selectedPlayer.ign.toLowerCase();
    return store.registrations.filter(
      (r) =>
        (r.userId && r.userId === selectedPlayer.id) ||
        r.freeFireUid === selectedPlayer.freeFireUid ||
        r.applicantName.toLowerCase() === ignLower ||
        r.rosterSummary.toLowerCase().includes(ignLower)
    );
  }, [selectedPlayer, store.registrations]);

  const selectedPlayerResults = useMemo(() => {
    if (!selectedPlayer) return [];
    const ignLower = selectedPlayer.ign.toLowerCase();
    return store.results
      .map((res) => {
        const matchedRow = res.standings.find(
          (s) =>
            s.participantName.toLowerCase() === ignLower ||
            s.uidOrTag === selectedPlayer.freeFireUid
        );
        const isMvp = res.mvpIgn.toLowerCase() === ignLower;
        if (!matchedRow && !isMvp) return null;
        return { result: res, standing: matchedRow || null, isMvp };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [selectedPlayer, store.results]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Competitor Directory · UID & Registration Verification</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Player Management
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#0C101B] border border-slate-800 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('players')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'players' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Registered Players ({store.players.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('registrations')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'registrations' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Registrations ({store.registrations.length}
            {pendingRegCount > 0 ? ` · ${pendingRegCount} Pending` : ''})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeTab === 'players'
                ? 'Search IGN, Free Fire UID, User ID, or email...'
                : 'Search applicant, Free Fire UID, User ID, or tournament...'
            }
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        {activeTab === 'players' ? (
          <select
            aria-label="Filter player status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | Player['status'])}
            className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Player Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
        ) : (
          <select
            aria-label="Filter registration status"
            value={regStatusFilter}
            onChange={(e) => setRegStatusFilter(e.target.value as 'All' | RegistrationRequest['status'])}
            className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Registration Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        )}
      </div>

      {activeTab === 'players' ? (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Player (IGN & UIDs)</th>
                  <th className="py-3.5 px-4 font-medium">Device & Contact</th>
                  <th className="py-3.5 px-4 font-medium text-right">Matches</th>
                  <th className="py-3.5 px-4 font-medium text-right">Kills / Booyahs</th>
                  <th className="py-3.5 px-4 font-medium text-right">Season Pts</th>
                  <th className="py-3.5 px-4 font-medium">Verification</th>
                  <th className="py-3.5 px-4 font-medium text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredPlayers.map((p) => (
                  <tr key={p.id} className="hover:bg-[#161E31]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-white block">{p.ign}</span>
                      <span className="text-xs font-mono text-slate-400 tabular-nums block">
                        FF UID {p.freeFireUid}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 block truncate max-w-[180px]" title={p.id}>
                        ID: {p.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <span className="text-slate-200 block">{p.device}</span>
                      <span className="text-slate-500">
                        {p.fullName} · {p.email}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                      {p.matchesPlayed}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                      {p.totalKills} / {p.booyahs}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-400">
                      {p.seasonPoints}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Verification status for ${p.ign}`}
                        value={p.status}
                        onChange={(e) => void updatePlayerStatus(p.id, e.target.value as Player['status'])}
                        className="px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-200 focus:outline-none focus:border-blue-500"
                      >
                        <option value="Verified">Verified</option>
                        <option value="Pending">Pending</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPlayerId(p.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-300 bg-blue-950/40 hover:bg-blue-900/50 border border-blue-500/30 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Profile</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredPlayers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      {store.players.length === 0
                        ? 'No registered player profiles found in the database yet.'
                        : 'No players matched your search criteria.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Applicant & UID</th>
                  <th className="py-3.5 px-4 font-medium">Tournament & Format</th>
                  <th className="py-3.5 px-4 font-medium">Roster Summary</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#161E31]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-white block">{reg.applicantName}</span>
                      <span className="text-xs font-mono text-slate-400 tabular-nums block">
                        FF UID {reg.freeFireUid}
                      </span>
                      {reg.userId && (
                        <span className="text-[11px] font-mono text-slate-500 block truncate max-w-[180px]" title={reg.userId}>
                          User ID: {reg.userId}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-100 font-medium block">{reg.tournamentName}</span>
                      <span className="text-xs text-slate-400">
                        {reg.format} · {new Date(reg.submittedAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 max-w-xs">{reg.rosterSummary}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-mono font-semibold ${
                          reg.status === 'Approved'
                            ? 'text-emerald-400'
                            : reg.status === 'Rejected'
                              ? 'text-red-400'
                              : 'text-amber-400'
                        }`}
                      >
                        {reg.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={reg.status === 'Approved'}
                          onClick={() => void updateRegistrationStatus(reg.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-md disabled:opacity-40 whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={reg.status === 'Rejected'}
                          onClick={() => void updateRegistrationStatus(reg.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/50 border border-red-500/30 rounded-md disabled:opacity-40 whitespace-nowrap"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRegistrations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      {store.registrations.length === 0
                        ? 'No tournament registrations submitted yet.'
                        : 'No registrations matched your current filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Player Profile & Tournament History Modal */}
      {selectedPlayer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-slate-800 rounded-xl w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4 sticky top-0 bg-[#111726] z-10">
              <div>
                <p className="text-xs font-mono text-blue-400">Competitor Profile & Tournament History</p>
                <h2 className="text-xl font-display font-bold text-white tracking-wide mt-0.5">
                  {selectedPlayer.ign}
                </h2>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  FF UID {selectedPlayer.freeFireUid} · User ID {selectedPlayer.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlayerId(null)}
                aria-label="Close profile modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-[#0C101B] border border-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile Details & Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3">
                  <span className="text-slate-500 block">Matches</span>
                  <span className="font-mono text-lg font-semibold text-white mt-0.5 block">
                    {selectedPlayer.matchesPlayed}
                  </span>
                </div>
                <div className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3">
                  <span className="text-slate-500 block">Total Kills</span>
                  <span className="font-mono text-lg font-semibold text-white mt-0.5 block">
                    {selectedPlayer.totalKills}
                  </span>
                </div>
                <div className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3">
                  <span className="text-slate-500 block">Booyahs</span>
                  <span className="font-mono text-lg font-semibold text-emerald-400 mt-0.5 block">
                    {selectedPlayer.booyahs}
                  </span>
                </div>
                <div className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3">
                  <span className="text-slate-500 block">Season Points</span>
                  <span className="font-mono text-lg font-semibold text-blue-400 mt-0.5 block">
                    {selectedPlayer.seasonPoints}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#0C101B] border border-slate-800/80 rounded-lg p-4">
                <div>
                  <span className="text-slate-500">Full Name:</span>{' '}
                  <span className="text-slate-200">{selectedPlayer.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-500">Email:</span>{' '}
                  <span className="text-slate-200">{selectedPlayer.email}</span>
                </div>
                <div>
                  <span className="text-slate-500">Device:</span>{' '}
                  <span className="text-slate-200">{selectedPlayer.device}</span>
                </div>
                <div>
                  <span className="text-slate-500">Joined:</span>{' '}
                  <span className="font-mono text-slate-200">{selectedPlayer.joinedAt}</span>
                </div>
              </div>

              {/* Tournament Registration History */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-white">
                  Tournament Registrations ({selectedPlayerRegistrations.length})
                </h3>
                {selectedPlayerRegistrations.length > 0 ? (
                  <div className="space-y-2">
                    {selectedPlayerRegistrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="text-xs space-y-0.5">
                          <p className="font-semibold text-white">
                            {reg.tournamentName}{' '}
                            <span className="text-slate-400 font-normal">({reg.format})</span>
                          </p>
                          <p className="text-slate-400">{reg.rosterSummary}</p>
                          <p className="font-mono text-[11px] text-slate-500">
                            Status: <span className="text-slate-200">{reg.status}</span> ·{' '}
                            {new Date(reg.submittedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={reg.status === 'Approved'}
                            onClick={() => void updateRegistrationStatus(reg.id, 'Approved')}
                            className="px-2.5 py-1 text-xs font-semibold text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 rounded disabled:opacity-40"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={reg.status === 'Rejected'}
                            onClick={() => void updateRegistrationStatus(reg.id, 'Rejected')}
                            className="px-2.5 py-1 text-xs font-semibold text-red-300 bg-red-950/40 border border-red-500/30 rounded disabled:opacity-40"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 bg-[#0C101B] border border-slate-800/80 rounded-lg p-4">
                    No tournament registration records linked to this player yet.
                  </p>
                )}
              </div>

              {/* Verified Tournament Results History */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-white">
                  Verified Match Results ({selectedPlayerResults.length})
                </h3>
                {selectedPlayerResults.length > 0 ? (
                  <div className="space-y-2">
                    {selectedPlayerResults.map(({ result, standing, isMvp }) => (
                      <div
                        key={result.id}
                        className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">{result.tournamentName}</p>
                          <p className="text-slate-400">
                            {result.completedDate} · {result.format} · {result.map}
                            {isMvp ? ' · Tournament MVP' : ''}
                          </p>
                        </div>
                        {standing && (
                          <div className="text-right font-mono tabular-nums">
                            <span className="text-blue-400 font-semibold block">
                              Rank #{standing.rank} · {standing.totalPoints} pts
                            </span>
                            <span className="text-slate-400">{standing.kills} kills</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 bg-[#0C101B] border border-slate-800/80 rounded-lg p-4">
                    No official tournament placement records found for this player yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminTeamsPage() {
  const { store, updateTeamStatus, updateRegistrationStatus } = useEsports();
  const [activeTab, setActiveTab] = useState<'teams' | 'registrations'>('teams');
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'All' | 'Duo' | 'Squad'>('All');

  const filteredTeams = useMemo(() => {
    return store.teams.filter((t) => {
      if (formatFilter !== 'All' && t.format !== formatFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q) ||
        t.captainIgn.toLowerCase().includes(q) ||
        t.members.some((m) => m.ign.toLowerCase().includes(q) || m.uid.includes(q))
      );
    });
  }, [store.teams, query, formatFilter]);

  const teamRegistrations = useMemo(() => {
    return store.registrations.filter((r) => {
      if (r.format !== 'Duo' && r.format !== 'Squad') return false;
      if (formatFilter !== 'All' && r.format !== formatFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        r.applicantName.toLowerCase().includes(q) ||
        r.tournamentName.toLowerCase().includes(q) ||
        r.freeFireUid.includes(q) ||
        r.rosterSummary.toLowerCase().includes(q)
      );
    });
  }, [store.registrations, query, formatFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Duo & Squad Rosters · Free Fire</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Team Management
          </h1>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#0C101B] border border-slate-800 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('teams')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'teams' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Teams & Rosters ({store.teams.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('registrations')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'registrations' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Team Registrations ({teamRegistrations.length})
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search team name, tag, captain, or member UID..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <select
          aria-label="Filter team format"
          value={formatFilter}
          onChange={(e) => setFormatFilter(e.target.value as 'All' | 'Duo' | 'Squad')}
          className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="All">All Formats (Duo & Squad)</option>
          <option value="Duo">Duo Teams</option>
          <option value="Squad">Squad Teams</option>
        </select>
      </div>

      {activeTab === 'teams' ? (
        filteredTeams.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredTeams.map((team) => (
              <div key={team.id} className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-slate-400">
                      {team.format} · [{team.tag}] · {team.registeredTournaments} Events
                    </p>
                    <h2 className="text-xl font-display font-bold text-white tracking-wide mt-0.5">
                      {team.name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Captain: <span className="text-slate-200">{team.captainIgn}</span> · Season Pts:{' '}
                      <span className="font-mono text-blue-400 tabular-nums">{team.seasonPoints}</span>
                    </p>
                  </div>
                  <select
                    aria-label={`Verification status for ${team.name}`}
                    value={team.status}
                    onChange={(e) => void updateTeamStatus(team.id, e.target.value as Team['status'])}
                    className="px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Verified">Verified</option>
                    <option value="Pending">Pending</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div className="border-t border-slate-800/80 pt-3">
                  <p className="text-[11px] font-medium text-slate-500 mb-2">
                    Verified Roster Members ({team.members.length})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {team.members.map((m) => (
                      <div
                        key={m.uid}
                        className="flex items-center justify-between text-xs bg-[#0C101B] border border-slate-800/70 rounded-lg px-3 py-2"
                      >
                        <div>
                          <span className="text-slate-100 font-medium block">{m.ign}</span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">{m.uid}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">{m.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-10 text-center text-sm text-slate-400">
            {store.teams.length === 0
              ? 'No Duo or Squad teams registered yet.'
              : 'No teams matched your search or format filter.'}
          </div>
        )
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Team / Captain</th>
                  <th className="py-3.5 px-4 font-medium">Tournament & Format</th>
                  <th className="py-3.5 px-4 font-medium">Roster Details</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {teamRegistrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#161E31]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-white block">{reg.applicantName}</span>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        Captain UID {reg.freeFireUid}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-100 font-medium block">{reg.tournamentName}</span>
                      <span className="text-xs text-slate-400">{reg.format}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 max-w-xs">{reg.rosterSummary}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-mono font-semibold ${
                          reg.status === 'Approved'
                            ? 'text-emerald-400'
                            : reg.status === 'Rejected'
                              ? 'text-red-400'
                              : 'text-amber-400'
                        }`}
                      >
                        {reg.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={reg.status === 'Approved'}
                          onClick={() => void updateRegistrationStatus(reg.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-md disabled:opacity-40 whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={reg.status === 'Rejected'}
                          onClick={() => void updateRegistrationStatus(reg.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/50 border border-red-500/30 rounded-md disabled:opacity-40 whitespace-nowrap"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {teamRegistrations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No Duo or Squad tournament registrations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
