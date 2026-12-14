import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Tournament } from '../../types/esports';
import { ResilientImage } from './ResilientImage';

interface TournamentCardProps {
  tournament: Tournament;
  onViewDetails: (tournament: Tournament) => void;
}

export function getRegistrationMeta(tournament: Tournament): { label: string; colorClass: string } {
  if (tournament.status === 'Live') {
    return { label: 'Live Now', colorClass: 'text-red-400' };
  }
  if (tournament.status === 'Completed') {
    return { label: 'Completed', colorClass: 'text-slate-400' };
  }
  if (tournament.status === 'Cancelled' || tournament.status === 'Draft') {
    return { label: tournament.status, colorClass: 'text-slate-500' };
  }
  if (tournament.registeredSlots >= tournament.maxSlots) {
    return { label: 'Slots Full', colorClass: 'text-amber-400' };
  }
  const remaining = tournament.maxSlots - tournament.registeredSlots;
  if (remaining <= Math.max(2, Math.floor(tournament.maxSlots * 0.2))) {
    return { label: 'Closing Soon', colorClass: 'text-amber-400' };
  }
  return {
    label: tournament.status === 'Upcoming' ? 'Opening Soon' : 'Registration Open',
    colorClass: 'text-emerald-400',
  };
}

export function formatDisplayDate(dateStr: string): string {
  try {
    const parsed = new Date(`${dateStr}T00:00:00`);
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function TournamentCard({ tournament, onViewDetails }: TournamentCardProps) {
  const regMeta = getRegistrationMeta(tournament);
  const availableSlots = Math.max(0, tournament.maxSlots - tournament.registeredSlots);
  const fillPercent = tournament.maxSlots > 0 ? Math.min(100, (tournament.registeredSlots / tournament.maxSlots) * 100) : 0;

  return (
    <article className="group flex flex-col bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden transition-colors duration-200 hover:border-blue-500/40">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0C101B]">
        <ResilientImage
          src={tournament.bannerUrl}
          alt={tournament.name}
          fallbackLabel={`${tournament.map} · ${tournament.gameMode}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111726] via-[#111726]/20 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-medium">
          <span className="text-slate-200 tracking-wide">
            {tournament.format}
            <span className="mx-1.5 text-slate-500" aria-hidden="true">·</span>
            {tournament.map}
            <span className="mx-1.5 text-slate-500" aria-hidden="true">·</span>
            {tournament.gameMode}
          </span>
          <span className="font-mono text-blue-300 tabular-nums shrink-0">Free Entry</span>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 gap-4">
        <div>
          <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
            <span className={`font-semibold ${regMeta.colorClass}`}>{regMeta.label}</span>
            <span className="font-mono text-slate-400 tabular-nums">
              {formatDisplayDate(tournament.date)} · {tournament.startTime}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-50 leading-snug line-clamp-2 group-hover:text-blue-400 transition-colors">
            {tournament.name}
          </h3>
        </div>

        <div className="mt-auto space-y-3 pt-3 border-t border-slate-800/80">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Available Slots</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {availableSlots} left ({tournament.registeredSlots}/{tournament.maxSlots})
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewDetails(tournament)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-100 bg-[#161E31] hover:bg-blue-600 border border-slate-700/80 hover:border-blue-500 rounded-lg transition-colors whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
