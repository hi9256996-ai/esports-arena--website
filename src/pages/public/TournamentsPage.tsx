import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { FreeFireMap, Tournament, TournamentFormat, TournamentStatus } from '../../types/esports';
import { TournamentCard } from '../../components/common/TournamentCard';
import { TournamentDetailModal } from '../../components/common/TournamentDetailModal';
import { ConnectionErrorBanner, TournamentSkeletonGrid } from '../../components/common/DataStateFeedback';

const FORMAT_OPTIONS: Array<'All' | TournamentFormat> = ['All', 'Solo', 'Duo', 'Squad'];
const STATUS_OPTIONS: Array<'All' | TournamentStatus> = ['All', 'Registration Open', 'Upcoming', 'Live', 'Completed'];
const MAP_OPTIONS: Array<'All' | FreeFireMap> = ['All', 'Bermuda', 'Purgatory', 'Kalahari', 'Alpine', 'NeXTerra'];

export function TournamentsPage() {
  const { store, loading } = useEsports();
  const [formatFilter, setFormatFilter] = useState<'All' | TournamentFormat>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TournamentStatus>('All');
  const [mapFilter, setMapFilter] = useState<'All' | FreeFireMap>('All');
  const [query, setQuery] = useState('');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  const visibleTournaments = useMemo(() => {
    return store.tournaments.filter((t) => {
      if (t.status === 'Draft' || t.status === 'Cancelled') return false;
      if (formatFilter !== 'All' && t.format !== formatFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (mapFilter !== 'All' && t.map !== mapFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const matches =
          t.name.toLowerCase().includes(q) ||
          t.map.toLowerCase().includes(q) ||
          t.gameMode.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [store.tournaments, formatFilter, statusFilter, mapFilter, query]);

  const resetFilters = () => {
    setFormatFilter('All');
    setStatusFilter('All');
    setMapFilter('All');
    setQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2 border-b border-slate-800/80 pb-8">
        <p className="text-xs font-mono text-blue-400">Free Fire Competition Directory · 100% Free Entry</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
          Official Tournaments
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
          Filter active and upcoming Free Fire Solo, Duo, and Squad tournaments by map, game mode, and registration availability.
        </p>
      </div>

      <ConnectionErrorBanner />

      {/* Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0C101B] border border-slate-800 rounded-lg w-fit">
            {FORMAT_OPTIONS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  formatFilter === fmt
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {fmt === 'All' ? 'All Formats' : fmt}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tournament or map..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | TournamentStatus)}
              className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Free Fire map"
              value={mapFilter}
              onChange={(e) => setMapFilter(e.target.value as 'All' | FreeFireMap)}
              className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {MAP_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m === 'All' ? 'All Maps' : m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono tabular-nums">
            Showing {visibleTournaments.length} tournament{visibleTournaments.length === 1 ? '' : 's'}
          </span>
          {(formatFilter !== 'All' || statusFilter !== 'All' || mapFilter !== 'All' || query) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Tournament Grid */}
      {loading ? (
        <TournamentSkeletonGrid count={6} />
      ) : visibleTournaments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleTournaments.map((tournament) => (
            <TournamentCard
              key={tournament.id}
              tournament={tournament}
              onViewDetails={setSelectedTournament}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-white">
            {store.tournaments.length === 0 ? 'No tournaments published yet' : 'No matching tournaments found'}
          </p>
          <p className="text-sm text-slate-400">
            {store.tournaments.length === 0
              ? 'Free Fire tournaments created by Esports Arena admins will sync here automatically.'
              : 'Adjust your map, format, or status filter to explore open competitions.'}
          </p>
          {store.tournaments.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}

      <TournamentDetailModal
        tournament={selectedTournament}
        onClose={() => setSelectedTournament(null)}
      />
    </div>
  );
}
