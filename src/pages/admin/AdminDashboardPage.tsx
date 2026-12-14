import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, X } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';

export function AdminDashboardPage() {
  const { store, dataSourceLabel, updateRegistrationStatus } = useEsports();

  const totalPlayers = store.players.length;
  const activeTournaments = store.tournaments.filter(
    (t) => t.status === 'Live' || t.status === 'Registration Open'
  ).length;
  const upcomingTournaments = store.tournaments.filter(
    (t) => t.status === 'Upcoming' || t.status === 'Registration Open'
  ).length;
  const upcomingMatches = store.matches.filter(
    (m) => m.status === 'Scheduled' || m.status === 'Check-In'
  ).length;
  const completedTournaments = store.tournaments.filter((t) => t.status === 'Completed').length;
  const pendingRegistrations = store.registrations.filter((r) => r.status === 'Pending');

  const kpis = [
    {
      label: 'Total Registered Players',
      value: totalPlayers,
      sub: `${store.players.filter((p) => p.status === 'Verified').length} verified UIDs`,
      to: '/admin/players',
    },
    {
      label: 'Active Tournaments',
      value: activeTournaments,
      sub: `${store.tournaments.filter((t) => t.status === 'Live').length} currently live`,
      to: '/admin/tournaments',
    },
    {
      label: 'Upcoming Tournaments',
      value: upcomingTournaments,
      sub: `${store.tournaments.filter((t) => t.status === 'Registration Open').length} open for entry`,
      to: '/admin/tournaments',
    },
    {
      label: 'Completed Tournaments',
      value: completedTournaments,
      sub: `${store.results.filter((r) => r.publicationStatus === 'Published').length} results published`,
      to: '/admin/results',
    },
    {
      label: 'Pending Registrations',
      value: pendingRegistrations.length,
      sub: 'Awaiting UID check',
      to: '/admin/players',
    },
    {
      label: 'Upcoming Matches',
      value: upcomingMatches,
      sub: `${store.matches.filter((m) => m.status === 'Live').length} live lobbies`,
      to: '/admin/matches',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">
            Operations Overview · Free Fire Platform · {dataSourceLabel}
          </p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/rooms"
            className="px-4 py-2 text-xs font-semibold text-slate-200 bg-[#111726] hover:bg-[#161E31] border border-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            Manage Rooms
          </Link>
          <Link
            to="/admin/create-tournament"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
          >
            + Create Tournament
          </Link>
        </div>
      </div>

      {/* 6 Core KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="bg-[#111726] border border-slate-800/80 hover:border-blue-500/40 rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors"
          >
            <span className="text-xs text-slate-400">{kpi.label}</span>
            <div>
              <span className="text-3xl font-mono font-semibold text-white tabular-nums">{kpi.value}</span>
              <span className="block text-[11px] text-slate-500 mt-1">{kpi.sub}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pending Registration Queue */}
        <section className="lg:col-span-7 bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Pending Registrations</h2>
              <p className="text-xs text-slate-400 mt-0.5">Verify Free Fire UIDs and approve free entry slots</p>
            </div>
            <span className="font-mono text-xs text-amber-400 tabular-nums">
              {pendingRegistrations.length} Pending
            </span>
          </div>

          {pendingRegistrations.length > 0 ? (
            <div className="divide-y divide-slate-800/70">
              {pendingRegistrations.map((req) => (
                <div key={req.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-white truncate">
                      {req.applicantName}{' '}
                      <span className="text-xs font-normal text-slate-400">({req.format})</span>
                    </p>
                    <p className="text-xs text-slate-400 truncate">{req.tournamentName}</p>
                    <p className="text-xs font-mono text-slate-500 tabular-nums">
                      UID {req.freeFireUid} · {req.rosterSummary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void updateRegistrationStatus(req.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateRegistrationStatus(req.id, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/50 border border-red-500/30 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-slate-400">
              All submitted registrations have been reviewed.
            </div>
          )}
        </section>

        {/* Recent Admin Activities */}
        <section className="lg:col-span-5 bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Recent Admin Activities</h2>
              <p className="text-xs text-slate-400 mt-0.5">Latest moderation and configuration events</p>
            </div>
            <Link
              to="/admin/logs"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
            >
              <span>All Logs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {store.adminLogs.length > 0 ? (
            <div className="divide-y divide-slate-800/70">
              {store.adminLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-100">{log.action}</span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-blue-400 truncate">{log.target}</p>
                  <p className="text-xs text-slate-400 line-clamp-1">
                    {log.adminName} · {log.details}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-slate-400">
              No admin activity logged yet. Actions performed in the Admin Panel appear here automatically.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
