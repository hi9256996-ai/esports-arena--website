import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import { ConnectionErrorBanner, TableSkeleton } from '../../components/common/DataStateFeedback';

export function LeaderboardPage() {
  const { store, loading } = useEsports();
  const [tab, setTab] = useState<'players' | 'squads' | 'tournaments'>('players');
  const [query, setQuery] = useState('');

  const publishedResults = useMemo(
    () => store.results.filter((r) => r.publicationStatus === 'Published'),
    [store.results]
  );

  const [selectedResultId, setSelectedResultId] = useState(publishedResults[0]?.id || '');

  useEffect(() => {
    if (!selectedResultId && publishedResults.length > 0) {
      setSelectedResultId(publishedResults[0].id);
    }
  }, [publishedResults, selectedResultId]);

  const activeResult =
    publishedResults.find((r) => r.id === selectedResultId) || publishedResults[0] || null;

  const pointsPerKill = store.platformSettings.pointsPerKill || 1;

  const filteredPlayers = useMemo(() => {
    return store.playerLeaderboard
      .filter((p) => p.visible)
      .filter((p) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          p.ign.toLowerCase().includes(q) ||
          p.freeFireUid.includes(q) ||
          p.teamTag.toLowerCase().includes(q)
        );
      });
  }, [store.playerLeaderboard, query]);

  const filteredSquads = useMemo(() => {
    return store.squadLeaderboard
      .filter((s) => s.visible)
      .filter((s) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          s.teamName.toLowerCase().includes(q) ||
          s.tag.toLowerCase().includes(q) ||
          s.captainIgn.toLowerCase().includes(q)
        );
      });
  }, [store.squadLeaderboard, query]);

  const filteredTournamentStandings = useMemo(() => {
    if (!activeResult) return [];
    return activeResult.standings.filter((s) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        s.participantName.toLowerCase().includes(q) ||
        s.uidOrTag.toLowerCase().includes(q)
      );
    });
  }, [activeResult, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-blue-400">Official Season & Tournament Standings · Free Fire</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Global Leaderboard
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Verified points compiled from official Esports Arena Solo, Duo, and Squad Free Fire tournaments.
        </p>
      </div>

      <ConnectionErrorBanner />

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#0C101B] border border-slate-800 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setTab('players')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'players' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Top Players
          </button>
          <button
            type="button"
            onClick={() => setTab('squads')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'squads' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Top Teams
          </button>
          <button
            type="button"
            onClick={() => setTab('tournaments')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'tournaments' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tournament Standings
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              tab === 'players'
                ? 'Search IGN, UID, or tag...'
                : tab === 'squads'
                  ? 'Search team name or tag...'
                  : 'Search participant or UID...'
            }
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {tab === 'tournaments' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111726] border border-slate-800/80 rounded-xl p-4">
          <div className="flex-1 max-w-lg">
            <label className="block text-[11px] text-slate-400 mb-1">Select Completed Tournament</label>
            <select
              value={activeResult?.id || ''}
              onChange={(e) => setSelectedResultId(e.target.value)}
              disabled={publishedResults.length === 0}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 disabled:opacity-50"
            >
              {publishedResults.length === 0 ? (
                <option value="">No published tournament standings yet</option>
              ) : (
                publishedResults.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.tournamentName} ({r.format} · {r.completedDate})
                  </option>
                ))
              )}
            </select>
          </div>
          {activeResult && (
            <div className="text-xs font-mono text-slate-400 sm:text-right">
              <span className="block text-slate-200">
                {activeResult.format} · {activeResult.map} · {activeResult.gameMode}
              </span>
              <span className="block text-blue-400">
                Champion: {activeResult.championName} · MVP: {activeResult.mvpIgn}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            {tab === 'players' ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Rank</th>
                    <th className="py-3.5 px-4 font-medium">Player (IGN)</th>
                    <th className="py-3.5 px-4 font-medium">Squad</th>
                    <th className="py-3.5 px-4 font-medium text-right">Matches</th>
                    <th className="py-3.5 px-4 font-medium text-right">Booyahs</th>
                    <th className="py-3.5 px-4 font-medium text-right">Kills</th>
                    <th className="py-3.5 px-4 font-medium text-right">Placement Pts</th>
                    <th className="py-3.5 px-4 font-medium text-right">Total Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredPlayers.map((p) => (
                    <tr key={p.id} className="hover:bg-[#161E31]/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-200">
                        #{p.rank}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-white">{p.ign}</span>
                        <span className="block text-xs font-mono text-slate-500 tabular-nums">
                          UID {p.freeFireUid}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-300">[{p.teamTag}]</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">{p.matches}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-400">{p.booyahs}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">{p.kills}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {p.placementPoints}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-400">
                        {p.totalPoints}
                      </td>
                    </tr>
                  ))}
                  {filteredPlayers.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        {query
                          ? `No players matched "${query}".`
                          : 'No verified player rankings published yet.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : tab === 'squads' ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Rank</th>
                    <th className="py-3.5 px-4 font-medium">Team / Squad</th>
                    <th className="py-3.5 px-4 font-medium">Captain</th>
                    <th className="py-3.5 px-4 font-medium text-right">Matches</th>
                    <th className="py-3.5 px-4 font-medium text-right">Booyahs</th>
                    <th className="py-3.5 px-4 font-medium text-right">Kills</th>
                    <th className="py-3.5 px-4 font-medium text-right">Placement Pts</th>
                    <th className="py-3.5 px-4 font-medium text-right">Total Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredSquads.map((s) => {
                    const placementPts =
                      typeof s.placementPoints === 'number'
                        ? s.placementPoints
                        : Math.max(0, s.totalPoints - s.kills * pointsPerKill);
                    return (
                      <tr key={s.id} className="hover:bg-[#161E31]/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-200">
                          #{s.rank}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white">
                          {s.teamName} <span className="font-mono text-xs text-slate-400">[{s.tag}]</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{s.captainIgn}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">{s.matches}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-400">{s.booyahs}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">{s.kills}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                          {placementPts}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-400">
                          {s.totalPoints}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredSquads.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        {query
                          ? `No teams matched "${query}".`
                          : 'No verified team rankings published yet.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Rank</th>
                    <th className="py-3.5 px-4 font-medium">Participant</th>
                    <th className="py-3.5 px-4 font-medium">UID / Tag</th>
                    <th className="py-3.5 px-4 font-medium text-right">Booyah</th>
                    <th className="py-3.5 px-4 font-medium text-right">Kills</th>
                    <th className="py-3.5 px-4 font-medium text-right">Placement Pts</th>
                    <th className="py-3.5 px-4 font-medium text-right">Total Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredTournamentStandings.map((row) => (
                    <tr
                      key={`${activeResult?.id}-${row.rank}-${row.participantName}`}
                      className="hover:bg-[#161E31]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-200">
                        #{row.rank}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">{row.participantName}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400">{row.uidOrTag}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-emerald-400">
                        {row.booyah ? 'Booyah' : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">{row.kills}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {row.placementPoints}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-400">
                        {row.totalPoints}
                      </td>
                    </tr>
                  ))}
                  {filteredTournamentStandings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        {publishedResults.length === 0
                          ? 'No official tournament standings published yet.'
                          : `No entries matched "${query}".`}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Scoring Footnote */}
      <div className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
        <span>
          Scoring Formula: <strong className="text-slate-200">{store.platformSettings.booyahBonusPoints} pts</strong> for Booyah (1st Place) +{' '}
          <strong className="text-slate-200">{store.platformSettings.pointsPerKill} pt</strong> per verified elimination.
        </span>
        <span className="font-mono text-slate-500">All standings reviewed by match moderators.</span>
      </div>
    </div>
  );
}
