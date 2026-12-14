import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { Tournament } from '../../types/esports';
import { formatDisplayDate } from '../../components/common/TournamentCard';
import { TournamentDetailModal } from '../../components/common/TournamentDetailModal';
import { ConnectionErrorBanner, TableSkeleton } from '../../components/common/DataStateFeedback';

export function CompletedTournamentsPage() {
  const { store, loading } = useEsports();
  const [expandedResultId, setExpandedResultId] = useState<string | null>(store.results[0]?.id || null);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  const publishedResults = store.results.filter((r) => r.publicationStatus === 'Published');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-indigo-400">Official Match Archive · Verified Standings</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Completed Tournaments
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Verified Free Fire tournament champions, MVP elimination records, and complete final placement scoreboards.
        </p>
      </div>

      <ConnectionErrorBanner />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : publishedResults.length > 0 ? (
        <div className="space-y-6">
          {publishedResults.map((result) => {
            const isExpanded = expandedResultId === result.id;
            const parentTournament = store.tournaments.find((t) => t.id === result.tournamentId);

            return (
              <article
                key={result.id}
                className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden"
              >
                <div className="p-6 space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400">
                        {result.format} · {result.map} · {result.gameMode} ·{' '}
                        <span className="font-mono tabular-nums">{formatDisplayDate(result.completedDate)}</span>
                      </p>
                      <h2 className="text-2xl font-display font-bold text-white tracking-wide">
                        {result.tournamentName}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {parentTournament && (
                        <button
                          type="button"
                          onClick={() => setSelectedTournament(parentTournament)}
                          className="px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap"
                        >
                          Event Details
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpandedResultId(isExpanded ? null : result.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>{isExpanded ? 'Hide Standings' : 'View Standings'}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
                    <div>
                      <span className="text-xs text-slate-400 block">Champion</span>
                      <span className="text-base font-semibold text-blue-400 mt-0.5 block">{result.championName}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block">Runner-Up</span>
                      <span className="text-base font-medium text-slate-100 mt-0.5 block">{result.runnerUpName}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block">Tournament MVP</span>
                      <span className="text-base font-mono text-slate-100 tabular-nums mt-0.5 block">
                        {result.mvpIgn} ({result.mvpKills} Eliminations)
                      </span>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-800 bg-[#0C101B] overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-xs text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="py-3 px-5 font-medium">Rank</th>
                          <th className="py-3 px-5 font-medium">Participant</th>
                          <th className="py-3 px-5 font-medium text-right">Placement Pts</th>
                          <th className="py-3 px-5 font-medium text-right">Eliminations</th>
                          <th className="py-3 px-5 font-medium text-right">Booyah</th>
                          <th className="py-3 px-5 font-medium text-right">Total Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {result.standings.map((row) => (
                          <tr key={row.rank} className="hover:bg-[#111726]/80">
                            <td className="py-3 px-5 font-mono tabular-nums font-semibold text-slate-200">
                              #{row.rank}
                            </td>
                            <td className="py-3 px-5 font-medium text-white">
                              {row.participantName}{' '}
                              <span className="text-xs font-mono text-slate-500">{row.uidOrTag}</span>
                            </td>
                            <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-300">
                              {row.placementPoints}
                            </td>
                            <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-300">
                              {row.kills}
                            </td>
                            <td className="py-3 px-5 text-right text-xs font-medium text-emerald-400">
                              {row.booyah ? 'Yes' : '—'}
                            </td>
                            <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-blue-400">
                              {row.totalPoints}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-12 text-center text-sm text-slate-400">
          No published tournament results available yet.
        </div>
      )}

      <TournamentDetailModal
        tournament={selectedTournament}
        onClose={() => setSelectedTournament(null)}
      />
    </div>
  );
}
