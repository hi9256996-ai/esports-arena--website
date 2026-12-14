import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Pencil, Search, Star, Trash2 } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { TournamentFormat, TournamentStatus } from '../../types/esports';

const STATUS_OPTIONS: TournamentStatus[] = [
  'Draft',
  'Registration Open',
  'Upcoming',
  'Live',
  'Completed',
  'Cancelled',
];

export function AdminTournamentsPage() {
  const { store, updateTournament, deleteTournament, updateWebsiteConfig } = useEsports();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TournamentStatus>('All');
  const [formatFilter, setFormatFilter] = useState<'All' | TournamentFormat>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return store.tournaments.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (formatFilter !== 'All' && t.format !== formatFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.map.toLowerCase().includes(q) ||
          t.format.toLowerCase().includes(q) ||
          t.gameMode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [store.tournaments, query, statusFilter, formatFilter]);

  const handleTogglePublish = async (id: string, currentStatus: TournamentStatus) => {
    setBusyId(id);
    try {
      const nextStatus: TournamentStatus =
        currentStatus === 'Draft' ? 'Registration Open' : 'Draft';
      await updateTournament(id, { status: nextStatus });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteTournament(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Competition Catalog · Free Fire</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Tournament Management
          </h1>
        </div>
        <Link
          to="/admin/create-tournament"
          className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
        >
          + Create Tournament
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tournaments by name, map, or format..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <select
          aria-label="Filter tournament format"
          value={formatFilter}
          onChange={(e) => setFormatFilter(e.target.value as 'All' | TournamentFormat)}
          className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="All">All Formats</option>
          <option value="Solo">Solo</option>
          <option value="Duo">Duo</option>
          <option value="Squad">Squad</option>
        </select>
        <select
          aria-label="Filter tournament status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | TournamentStatus)}
          className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Data Grid */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-medium">Tournament</th>
                <th className="py-3.5 px-4 font-medium">Format / Map</th>
                <th className="py-3.5 px-4 font-medium">Schedule</th>
                <th className="py-3.5 px-4 font-medium text-right">Slots</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium">Visibility</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((t) => {
                const isFeatured = store.websiteConfig.featuredTournamentId === t.id;
                const isDraft = t.status === 'Draft';
                const canTogglePublish = t.status !== 'Completed' && t.status !== 'Cancelled';
                const isConfirming = confirmDeleteId === t.id;
                return (
                  <tr key={t.id} className="hover:bg-[#161E31]/60 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="font-semibold text-white block truncate">{t.name}</span>
                      <span className="text-xs text-slate-500 font-mono block truncate">
                        {t.scoringMode || 'Automatic'} · Room:{' '}
                        {t.roomId ? `${t.roomId} (${t.roomReleased ? 'Released' : 'Locked'})` : 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                      {t.format} · {t.map}
                      <span className="block text-xs text-slate-500">{t.gameMode}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      {t.date} · {t.startTime}
                      <span className="block text-slate-500">Reg ends: {t.registrationDeadline}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                      {t.registeredSlots}/{t.maxSlots}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Change status for ${t.name}`}
                        value={t.status}
                        onChange={(e) =>
                          void updateTournament(t.id, { status: e.target.value as TournamentStatus })
                        }
                        className="px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-200 focus:outline-none focus:border-blue-500"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {canTogglePublish ? (
                        <button
                          type="button"
                          disabled={busyId === t.id}
                          onClick={() => void handleTogglePublish(t.id, t.status)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors disabled:opacity-50 ${
                            isDraft
                              ? 'text-blue-300 bg-blue-950/40 border-blue-500/40 hover:bg-blue-900/50'
                              : 'text-slate-300 bg-[#0C101B] border-slate-800 hover:border-amber-500/40 hover:text-amber-300'
                          }`}
                        >
                          {isDraft ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>{isDraft ? 'Publish' : 'Unpublish'}</span>
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-slate-500">
                          {t.resultPublicationStatus}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => void handleConfirmDelete(t.id)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-md disabled:opacity-50"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-[#0C101B] border border-slate-700 rounded-md hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void updateWebsiteConfig({ featuredTournamentId: t.id })}
                            title={isFeatured ? 'Featured on Homepage' : 'Set as Homepage Featured'}
                            className={`p-1.5 rounded-md border transition-colors ${
                              isFeatured
                                ? 'text-amber-400 border-amber-500/40 bg-amber-950/30'
                                : 'text-slate-400 border-slate-800 hover:text-amber-300'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            to={`/admin/create-tournament?edit=${t.id}`}
                            title="Edit tournament"
                            className="p-1.5 rounded-md border border-slate-800 text-slate-300 hover:text-blue-400 hover:border-blue-500/40 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(t.id)}
                            title="Delete tournament"
                            className="p-1.5 rounded-md border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {store.tournaments.length === 0
                      ? 'No tournaments created yet. Click "+ Create Tournament" to publish your first Free Fire event.'
                      : 'No tournaments match your current search or filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
