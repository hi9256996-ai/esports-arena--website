import React from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';

/**
 * Surfaces offline or Firestore connection errors cleanly on public pages
 * with a one-click retry action. Stays invisible during normal operation.
 */
export function ConnectionErrorBanner() {
  const { dataSourceMode, connectionState, connectionMessage, retestConnection } = useEsports();

  if (dataSourceMode !== 'firebase_firestore') return null;
  if (connectionState !== 'offline' && connectionState !== 'error') return null;

  return (
    <div
      role="alert"
      className="bg-red-950/35 border border-red-500/35 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <WifiOff className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-red-200">
            {connectionState === 'offline'
              ? 'Connection offline — unable to reach tournament database'
              : 'Database connection issue'}
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">{connectionMessage}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => void retestConnection()}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-600/80 hover:bg-red-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Retry Connection</span>
      </button>
    </div>
  );
}

/**
 * Clean dark-esports skeleton cards displayed while initial Firestore data loads.
 */
export function TournamentSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Loading tournaments">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[16/9] bg-[#0C101B]" />
          <div className="p-5 space-y-4">
            <div className="h-3 w-28 bg-slate-800 rounded" />
            <div className="h-5 w-3/4 bg-slate-800 rounded" />
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
              <div className="h-3 w-20 bg-slate-800 rounded" />
              <div className="h-3 w-20 bg-slate-800 rounded" />
            </div>
            <div className="h-9 w-full bg-slate-800 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 space-y-3 animate-pulse"
      aria-busy="true"
      aria-label="Loading standings"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-10 bg-[#0C101B] rounded-lg" />
      ))}
    </div>
  );
}
