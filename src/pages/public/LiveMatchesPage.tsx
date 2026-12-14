import React, { useState } from 'react';
import { Check, Copy, Lock } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { Tournament } from '../../types/esports';
import { ResilientImage } from '../../components/common/ResilientImage';
import { TournamentDetailModal } from '../../components/common/TournamentDetailModal';
import { ConnectionErrorBanner, TableSkeleton } from '../../components/common/DataStateFeedback';

export function LiveMatchesPage() {
  const { store, loading, pushToast } = useEsports();
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const liveMatches = store.matches.filter((m) => m.status === 'Live');
  const liveTournaments = store.tournaments.filter((t) => t.status === 'Live');

  const handleCopy = (key: string, value: string, label: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedKey(key);
    pushToast({ title: `${label} copied`, tone: 'info' });
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-red-400">Active Match Operations · Free Fire Custom Rooms</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Live Matches
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Track ongoing Free Fire custom room lobbies, round progression, and released room credentials for verified competitors.
        </p>
      </div>

      <ConnectionErrorBanner />

      {loading ? (
        <TableSkeleton rows={3} />
      ) : liveMatches.length > 0 ? (
        <div className="space-y-6">
          {liveMatches.map((match) => {
            const parentTournament = store.tournaments.find((t) => t.id === match.tournamentId) || liveTournaments[0];
            return (
              <article
                key={match.id}
                className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-4 relative min-h-[210px] bg-[#0C101B]">
                  <ResilientImage
                    src={parentTournament?.bannerUrl || ''}
                    alt={match.tournamentName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111726] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#111726]" />
                </div>

                <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-red-400">
                        Live Lobby · {match.roundLabel}
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {match.scheduledDate} · {match.scheduledTime}
                      </span>
                    </div>
                    <h2 className="text-2xl font-display font-bold text-white tracking-wide">
                      {match.tournamentName}
                    </h2>
                    <p className="text-sm text-slate-300">
                      {match.format} · {match.map} · {match.gameMode}
                      {match.broadcastLabel ? ` — ${match.broadcastLabel}` : ''}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
                    <div>
                      <span className="text-xs text-slate-400 block">Lobby Capacity</span>
                      <span className="text-sm font-mono text-slate-100 tabular-nums mt-1 block">
                        {match.registeredCount} / {match.maxCount} Slots
                      </span>
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 block">Custom Room ID</span>
                      {match.roomReleased && match.roomId ? (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-mono text-blue-400 tabular-nums">{match.roomId}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${match.id}-id`, match.roomId, 'Room ID')}
                            className="text-slate-400 hover:text-white"
                            aria-label="Copy Room ID"
                          >
                            {copiedKey === `${match.id}-id` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : match.roomReleased ? (
                        <span className="text-xs font-medium text-emerald-400 mt-1 block">
                          Released to Verified Players
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                          <Lock className="w-3.5 h-3.5" /> Restricted
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-xs text-slate-400 block">Room Password</span>
                      {match.roomReleased && match.roomPassword ? (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-mono text-slate-100">{match.roomPassword}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${match.id}-pass`, match.roomPassword, 'Room Password')}
                            className="text-slate-400 hover:text-white"
                            aria-label="Copy Room Password"
                          >
                            {copiedKey === `${match.id}-pass` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : match.roomReleased ? (
                        <span className="text-xs text-slate-400 mt-1 block">
                          Open Details to reveal
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 mt-1 block">Pending release</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end pt-2">
                    {parentTournament && (
                      <button
                        type="button"
                        onClick={() => setSelectedTournament(parentTournament)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                      >
                        View Tournament Details
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-12 text-center space-y-2">
          <p className="text-base font-semibold text-white">No Free Fire matches are currently live</p>
          <p className="text-sm text-slate-400">
            Check the Upcoming Matches page to reserve your free slot for the next scheduled custom lobby.
          </p>
        </div>
      )}

      <TournamentDetailModal
        tournament={selectedTournament}
        onClose={() => setSelectedTournament(null)}
      />
    </div>
  );
}
