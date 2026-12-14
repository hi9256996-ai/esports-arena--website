import React, { useState } from 'react';
import { useEsports } from '../../context/EsportsContext';
import type { Tournament, TournamentFormat } from '../../types/esports';
import { formatDisplayDate, TournamentCard } from '../../components/common/TournamentCard';
import { TournamentDetailModal } from '../../components/common/TournamentDetailModal';
import {
  ConnectionErrorBanner,
  TableSkeleton,
  TournamentSkeletonGrid,
} from '../../components/common/DataStateFeedback';

export function UpcomingMatchesPage() {
  const { store, loading } = useEsports();
  const [formatFilter, setFormatFilter] = useState<'All' | TournamentFormat>('All');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  const upcomingTournaments = store.tournaments
    .filter((t) => (t.status === 'Registration Open' || t.status === 'Upcoming'))
    .filter((t) => (formatFilter === 'All' ? true : t.format === formatFilter))
    .sort((a, b) => a.date.localeCompare(b.date));

  const upcomingMatches = store.matches
    .filter((m) => m.status === 'Scheduled' || m.status === 'Check-In')
    .filter((m) => (formatFilter === 'All' ? true : m.format === formatFilter));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-8">
        <div className="space-y-2">
          <p className="text-xs font-mono text-blue-400">Upcoming Schedule · 100% Free Entry</p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
            Upcoming Matches
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
            Reserve your Free Fire Solo, Duo, or Squad seat before registration deadlines close.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#0C101B] border border-slate-800 rounded-lg w-fit">
          {(['All', 'Solo', 'Duo', 'Squad'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                formatFilter === fmt ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      <ConnectionErrorBanner />

      {/* Scheduled Match Table */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-white tracking-wide">Scheduled Lobby Queue</h2>
        {loading ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-medium">Match / Tournament</th>
                    <th className="py-3 px-4 font-medium">Format</th>
                    <th className="py-3 px-4 font-medium">Map & Mode</th>
                    <th className="py-3 px-4 font-medium">Schedule</th>
                    <th className="py-3 px-4 font-medium text-right">Slots</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {upcomingMatches.map((m) => {
                    const parent = store.tournaments.find((t) => t.id === m.tournamentId);
                    return (
                      <tr key={m.id} className="hover:bg-[#161E31]/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-white block">{m.tournamentName}</span>
                          <span className="text-xs text-slate-400">{m.roundLabel} · {m.status}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{m.format}</td>
                        <td className="py-3.5 px-4 text-slate-300">{m.map} / {m.gameMode}</td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-slate-300">
                          {formatDisplayDate(m.scheduledDate)} · {m.scheduledTime}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">
                          {m.registeredCount}/{m.maxCount}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {parent && (
                            <button
                              type="button"
                              onClick={() => setSelectedTournament(parent)}
                              className="text-xs font-semibold text-blue-400 hover:text-blue-300 whitespace-nowrap"
                            >
                              View & Register →
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {upcomingMatches.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                        No scheduled match lobbies in this filter yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Open Tournament Cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-white tracking-wide">Open for Free Registration</h2>
        {loading ? (
          <TournamentSkeletonGrid count={3} />
        ) : upcomingTournaments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingTournaments.map((tournament) => (
              <TournamentCard
                key={tournament.id}
                tournament={tournament}
                onViewDetails={setSelectedTournament}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-10 text-center text-sm text-slate-400">
            No open tournaments found for the selected format.
          </div>
        )}
      </section>

      <TournamentDetailModal
        tournament={selectedTournament}
        onClose={() => setSelectedTournament(null)}
      />
    </div>
  );
}
