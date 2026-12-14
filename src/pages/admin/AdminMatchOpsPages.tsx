import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Eye, EyeOff, KeyRound, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type {
  FreeFireGameMode,
  FreeFireMap,
  MatchSchedule,
  ResultPublicationStatus,
  TournamentFormat,
} from '../../types/esports';

/* ======================= MATCH MANAGEMENT ======================= */
export function AdminMatchesPage() {
  const { store, createMatch, updateMatch, updateMatchStatus, deleteMatch, updateRoomCredentials } = useEsports();
  const [showAdd, setShowAdd] = useState(false);
  const [tournamentId, setTournamentId] = useState(store.tournaments[0]?.id || '');
  const [roundLabel, setRoundLabel] = useState('Qualifier Lobby — Match 2');
  const [scheduledDate, setScheduledDate] = useState('2026-12-19');
  const [scheduledTime, setScheduledTime] = useState('20:00');
  const [map, setMap] = useState<FreeFireMap>('Bermuda');
  const [broadcastLabel, setBroadcastLabel] = useState('');

  // Inline edit schedule state
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [editRoundLabel, setEditRoundLabel] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editMap, setEditMap] = useState<FreeFireMap>('Bermuda');
  const [editBroadcast, setEditBroadcast] = useState('');

  // Inline room control drawer state
  const [roomMatchId, setRoomMatchId] = useState<string | null>(null);
  const [roomDraftId, setRoomDraftId] = useState('');
  const [roomDraftPass, setRoomDraftPass] = useState('');

  // Inline delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!tournamentId && store.tournaments.length > 0) {
      setTournamentId(store.tournaments[0].id);
    }
  }, [store.tournaments, tournamentId]);

  const handleAddMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trn = store.tournaments.find((t) => t.id === tournamentId);
    if (!trn) return;
    await createMatch({
      tournamentId: trn.id,
      tournamentName: trn.name,
      roundLabel: roundLabel.trim() || 'Match 1',
      format: trn.format as TournamentFormat,
      map,
      gameMode: trn.gameMode as FreeFireGameMode,
      scheduledDate,
      scheduledTime,
      status: 'Scheduled',
      roomId: trn.roomId || '',
      roomPassword: trn.roomPassword || '',
      roomReleased: trn.roomReleased,
      registeredCount: trn.registeredSlots,
      maxCount: trn.maxSlots,
      broadcastLabel: broadcastLabel.trim() || undefined,
    });
    setBroadcastLabel('');
    setShowAdd(false);
  };

  const openEdit = (m: MatchSchedule) => {
    setRoomMatchId(null);
    setConfirmDeleteId(null);
    setEditingMatchId(m.id);
    setEditRoundLabel(m.roundLabel);
    setEditDate(m.scheduledDate);
    setEditTime(m.scheduledTime);
    setEditMap(m.map);
    setEditBroadcast(m.broadcastLabel || '');
  };

  const handleSaveEdit = async (e: React.FormEvent, matchId: string) => {
    e.preventDefault();
    await updateMatch(matchId, {
      roundLabel: editRoundLabel.trim() || 'Match 1',
      scheduledDate: editDate,
      scheduledTime: editTime,
      map: editMap,
      broadcastLabel: editBroadcast.trim() || undefined,
    });
    setEditingMatchId(null);
  };

  const openRoomPanel = (m: MatchSchedule) => {
    setEditingMatchId(null);
    setConfirmDeleteId(null);
    const parentTrn = store.tournaments.find((t) => t.id === m.tournamentId);
    if (roomMatchId === m.id) {
      setRoomMatchId(null);
      return;
    }
    setRoomMatchId(m.id);
    setRoomDraftId(parentTrn?.roomId || m.roomId || '');
    setRoomDraftPass(parentTrn?.roomPassword || m.roomPassword || '');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Lobby Scheduling, Room Access & Live Control</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Match Management
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAdd ? 'Close Form' : 'Schedule Match'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddMatch}
          className="bg-[#111726] border border-blue-500/30 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-300 mb-1.5">Tournament</label>
            <select
              value={tournamentId}
              onChange={(e) => setTournamentId(e.target.value)}
              disabled={store.tournaments.length === 0}
              className="w-full px-3 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 disabled:opacity-50"
            >
              {store.tournaments.length === 0 ? (
                <option value="">Create a tournament first</option>
              ) : (
                store.tournaments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Round Label</label>
            <input
              type="text"
              value={roundLabel}
              onChange={(e) => setRoundLabel(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Map</label>
            <select
              value={map}
              onChange={(e) => setMap(e.target.value as FreeFireMap)}
              className="w-full px-3 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            >
              {(['Bermuda', 'Purgatory', 'Kalahari', 'Alpine', 'NeXTerra'] as FreeFireMap[]).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-2 py-2 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Time</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-2 py-2 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Match Note (Optional)</label>
            <input
              type="text"
              value={broadcastLabel}
              onChange={(e) => setBroadcastLabel(e.target.value)}
              placeholder="e.g. Lobby A · Check-in 15m prior"
              className="w-full px-3 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-6 flex justify-end">
            <button
              type="submit"
              disabled={store.tournaments.length === 0}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors"
            >
              Save Scheduled Match
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-medium">Tournament & Round</th>
                <th className="py-3.5 px-4 font-medium">Format / Map</th>
                <th className="py-3.5 px-4 font-medium">Schedule</th>
                <th className="py-3.5 px-4 font-medium">Room Access</th>
                <th className="py-3.5 px-4 font-medium">Match State</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {store.matches.map((m) => {
                const parentTrn = store.tournaments.find((t) => t.id === m.tournamentId);
                const isReleased = parentTrn ? parentTrn.roomReleased : m.roomReleased;
                const isEditing = editingMatchId === m.id;
                const isRoomOpen = roomMatchId === m.id;
                const isConfirming = confirmDeleteId === m.id;
                return (
                  <React.Fragment key={m.id}>
                    <tr className="hover:bg-[#161E31]/60">
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-white block">{m.tournamentName}</span>
                        <span className="text-xs text-slate-400 block">
                          {m.roundLabel}
                          {m.broadcastLabel ? ` · ${m.broadcastLabel}` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                        {m.format} · {m.map}
                        <span className="block text-xs text-slate-500">
                          {m.gameMode} · {m.registeredCount}/{m.maxCount} Slots
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                        {m.scheduledDate} · {m.scheduledTime}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-mono block ${
                            isReleased ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {isReleased ? 'Released to Players' : 'Restricted (Locked)'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          ID: {parentTrn?.roomId || m.roomId || 'Unset'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Update match status for ${m.roundLabel}`}
                          value={m.status}
                          onChange={(e) => void updateMatchStatus(m.id, e.target.value as MatchSchedule['status'])}
                          className="px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-200 focus:outline-none focus:border-blue-500"
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Check-In">Check-In</option>
                          <option value="Live">Live</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                void deleteMatch(m.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-md"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs text-slate-300 bg-[#0C101B] border border-slate-700 rounded-md"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openRoomPanel(m)}
                              title="Manage Room ID, Password & Player Access"
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                                isRoomOpen
                                  ? 'text-blue-300 border-blue-500/50 bg-blue-950/50'
                                  : 'text-slate-300 border-slate-800 hover:border-blue-500/40 hover:text-blue-300'
                              }`}
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>Room</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => (isEditing ? setEditingMatchId(null) : openEdit(m))}
                              title="Edit match schedule"
                              className="p-1.5 rounded-md border border-slate-800 text-slate-300 hover:text-blue-400 hover:border-blue-500/40"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(m.id)}
                              title="Delete match"
                              className="p-1.5 rounded-md border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>

                    {isEditing && (
                      <tr className="bg-[#0C101B]">
                        <td colSpan={6} className="p-4 border-t border-slate-800/80">
                          <form
                            onSubmit={(e) => void handleSaveEdit(e, m.id)}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
                          >
                            <div className="lg:col-span-2">
                              <label className="block text-[11px] text-slate-400 mb-1">Round Label</label>
                              <input
                                type="text"
                                required
                                value={editRoundLabel}
                                onChange={(e) => setEditRoundLabel(e.target.value)}
                                className="w-full px-3 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-400 mb-1">Map</label>
                              <select
                                value={editMap}
                                onChange={(e) => setEditMap(e.target.value as FreeFireMap)}
                                className="w-full px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                              >
                                {(['Bermuda', 'Purgatory', 'Kalahari', 'Alpine', 'NeXTerra'] as FreeFireMap[]).map((mp) => (
                                  <option key={mp} value={mp}>
                                    {mp}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-400 mb-1">Date</label>
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-400 mb-1">Time</label>
                              <input
                                type="time"
                                value={editTime}
                                onChange={(e) => setEditTime(e.target.value)}
                                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-slate-400 mb-1">Match Note</label>
                              <input
                                type="text"
                                value={editBroadcast}
                                onChange={(e) => setEditBroadcast(e.target.value)}
                                placeholder="Optional notice"
                                className="w-full px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                              />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-6 flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingMatchId(null)}
                                className="px-3 py-1.5 text-xs text-slate-300 bg-[#111726] border border-slate-700 rounded-md"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
                              >
                                Save Match Schedule
                              </button>
                            </div>
                          </form>
                        </td>
                      </tr>
                    )}

                    {isRoomOpen && (
                      <tr className="bg-[#0C101B]">
                        <td colSpan={6} className="p-4 border-t border-slate-800/80">
                          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-xl">
                              <div>
                                <label className="block text-[11px] text-slate-400 mb-1">
                                  Restricted Custom Room ID (stored in /rooms)
                                </label>
                                <input
                                  type="text"
                                  value={roomDraftId}
                                  onChange={(e) => setRoomDraftId(e.target.value)}
                                  placeholder="8-digit Free Fire Room ID"
                                  className="w-full px-3 py-1.5 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-slate-400 mb-1">Room Password</label>
                                <input
                                  type="text"
                                  value={roomDraftPass}
                                  onChange={(e) => setRoomDraftPass(e.target.value)}
                                  placeholder="Lobby password"
                                  className="w-full px-3 py-1.5 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-md text-slate-100"
                                />
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateRoomCredentials(m.tournamentId, roomDraftId, roomDraftPass, false);
                                  setRoomMatchId(null);
                                }}
                                className="px-3.5 py-1.5 text-xs font-medium text-slate-300 bg-[#111726] border border-slate-700 rounded-md hover:text-white"
                              >
                                Save & Keep Locked
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateRoomCredentials(
                                    m.tournamentId,
                                    roomDraftId,
                                    roomDraftPass,
                                    !isReleased
                                  );
                                  setRoomMatchId(null);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>{isReleased ? 'Revoke Player Access' : 'Publish to Registered Players'}</span>
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {store.matches.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No Free Fire matches scheduled yet. Click "Schedule Match" above to create a custom lobby.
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

/* ======================= ROOM MANAGEMENT ======================= */
export function AdminRoomsPage() {
  const { store, updateRoomCredentials } = useEsports();
  const [drafts, setDrafts] = useState<Record<string, { roomId: string; roomPassword: string }>>({});

  const activeTournaments = store.tournaments.filter((t) => t.status !== 'Completed' && t.status !== 'Cancelled');

  const getDraft = (id: string, fallbackId: string, fallbackPass: string) =>
    drafts[id] ?? { roomId: fallbackId, roomPassword: fallbackPass };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-blue-400">Free Fire Custom Room Dispatch</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          Room Management
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure Room ID and Password credentials and control restricted release visibility for verified registered participants.
        </p>
      </div>

      {activeTournaments.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {activeTournaments.map((t) => {
            const d = getDraft(t.id, t.roomId, t.roomPassword);
            return (
              <div key={t.id} className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {t.format} · {t.map} · {t.date} {t.startTime}
                    </p>
                    <h2 className="text-base font-semibold text-white mt-0.5">{t.name}</h2>
                  </div>
                  <span
                    className={`text-xs font-mono shrink-0 ${
                      t.roomReleased ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {t.roomReleased ? 'Released' : 'Locked'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Custom Room ID</label>
                    <input
                      type="text"
                      value={d.roomId}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [t.id]: { ...d, roomId: e.target.value } }))
                      }
                      placeholder="8-digit Room ID"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Room Password</label>
                    <input
                      type="text"
                      value={d.roomPassword}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [t.id]: { ...d, roomPassword: e.target.value } }))
                      }
                      placeholder="Lobby password"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => void updateRoomCredentials(t.id, d.roomId, d.roomPassword, false)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#0C101B] border border-slate-800 rounded-lg transition-colors"
                  >
                    Save (Keep Locked)
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateRoomCredentials(t.id, d.roomId, d.roomPassword, !t.roomReleased)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{t.roomReleased ? 'Revoke Release' : 'Save & Release to Players'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-10 text-center text-sm text-slate-400">
          No active or upcoming tournaments require room credentials right now.
        </div>
      )}
    </div>
  );
}

const AUTO_PLACEMENT_POINTS = [12, 9, 8, 7, 6, 5, 4, 3, 2, 1];

interface DraftStandingRow {
  rank: number;
  participantName: string;
  uidOrTag: string;
  kills: number;
  manualPlacementPoints: number;
  manualTotalPoints: number;
  booyah: boolean;
}

/* ======================= RESULTS MANAGEMENT ======================= */
export function AdminResultsPage() {
  const { store, saveTournamentResult, updateResultPublication, pushToast } = useEsports();
  const [selectedTrnId, setSelectedTrnId] = useState(store.tournaments[0]?.id || '');
  const selectedTrn = store.tournaments.find((t) => t.id === selectedTrnId) || store.tournaments[0];

  const [scoringMode, setScoringMode] = useState<'Automatic' | 'Manual'>(
    selectedTrn?.scoringMode || 'Automatic'
  );
  const [mvpIgn, setMvpIgn] = useState('');
  const [mvpKills, setMvpKills] = useState(12);
  const [pubStatus, setPubStatus] = useState<ResultPublicationStatus>('Published');
  const [saving, setSaving] = useState(false);
  const [expandedResultId, setExpandedResultId] = useState<string | null>(null);

  const [rows, setRows] = useState<DraftStandingRow[]>([
    { rank: 1, participantName: '', uidOrTag: '[#1]', kills: 12, manualPlacementPoints: 12, manualTotalPoints: 24, booyah: true },
    { rank: 2, participantName: '', uidOrTag: '[#2]', kills: 8, manualPlacementPoints: 9, manualTotalPoints: 17, booyah: false },
    { rank: 3, participantName: '', uidOrTag: '[#3]', kills: 6, manualPlacementPoints: 8, manualTotalPoints: 14, booyah: false },
  ]);

  useEffect(() => {
    if (!selectedTrnId && store.tournaments.length > 0) {
      setSelectedTrnId(store.tournaments[0].id);
      if (store.tournaments[0].scoringMode) {
        setScoringMode(store.tournaments[0].scoringMode);
      }
    }
  }, [store.tournaments, selectedTrnId]);

  const pointsPerKill = store.platformSettings.pointsPerKill || 1;
  const booyahPlacement = store.platformSettings.booyahBonusPoints || 12;

  const computeRowScores = (row: DraftStandingRow) => {
    if (scoringMode === 'Automatic') {
      const placementPoints =
        row.rank === 1 ? booyahPlacement : AUTO_PLACEMENT_POINTS[row.rank - 1] ?? 0;
      const totalPoints = placementPoints + row.kills * pointsPerKill;
      return { placementPoints, totalPoints };
    }
    return {
      placementPoints: row.manualPlacementPoints,
      totalPoints: row.manualTotalPoints,
    };
  };

  const handleSelectTournament = (id: string) => {
    setSelectedTrnId(id);
    const trn = store.tournaments.find((t) => t.id === id);
    if (trn?.scoringMode) {
      setScoringMode(trn.scoringMode);
    }
  };

  const updateRow = (index: number, patch: Partial<DraftStandingRow>) => {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        const next = { ...r, ...patch };
        if (scoringMode === 'Manual' && ('manualPlacementPoints' in patch || 'kills' in patch) && !('manualTotalPoints' in patch)) {
          next.manualTotalPoints = next.manualPlacementPoints + next.kills * pointsPerKill;
        }
        return next;
      })
    );
  };

  const addRow = () => {
    const nextRank = rows.length + 1;
    const autoPlace = AUTO_PLACEMENT_POINTS[nextRank - 1] ?? 0;
    setRows((prev) => [
      ...prev,
      {
        rank: nextRank,
        participantName: '',
        uidOrTag: `[#${nextRank}]`,
        kills: 0,
        manualPlacementPoints: autoPlace,
        manualTotalPoints: autoPlace,
        booyah: false,
      },
    ]);
  };

  const handlePublishResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const trn = selectedTrn;
    const validRows = rows.filter((r) => r.participantName.trim().length > 0);
    if (!trn || validRows.length === 0) {
      pushToast({
        title: 'Select a tournament and enter at least Rank #1 participant',
        tone: 'warning',
      });
      return;
    }

    const standings = validRows.map((row) => {
      const { placementPoints, totalPoints } = computeRowScores(row);
      return {
        rank: row.rank,
        participantName: row.participantName.trim(),
        uidOrTag: row.uidOrTag.trim() || `[#${row.rank}]`,
        placementPoints,
        kills: Number(row.kills) || 0,
        totalPoints,
        booyah: row.booyah || row.rank === 1,
      };
    });

    const finalStandings =
      scoringMode === 'Automatic'
        ? [...standings]
            .sort((a, b) => b.totalPoints - a.totalPoints || b.kills - a.kills)
            .map((s, idx) => ({ ...s, rank: idx + 1 }))
        : standings;

    const champion = finalStandings[0];
    const runnerUp = finalStandings[1];

    setSaving(true);
    try {
      await saveTournamentResult({
        tournamentId: trn.id,
        tournamentName: trn.name,
        format: trn.format,
        map: trn.map,
        gameMode: trn.gameMode,
        scoringMode,
        completedDate: trn.date,
        championName: champion.participantName,
        runnerUpName: runnerUp?.participantName || 'Runner-Up Verified',
        mvpIgn: mvpIgn.trim() || champion.participantName,
        mvpKills: Number(mvpKills) || champion.kills,
        publicationStatus: pubStatus,
        standings: finalStandings,
      });
      setMvpIgn('');
      setRows([
        { rank: 1, participantName: '', uidOrTag: '[#1]', kills: 12, manualPlacementPoints: 12, manualTotalPoints: 24, booyah: true },
        { rank: 2, participantName: '', uidOrTag: '[#2]', kills: 8, manualPlacementPoints: 9, manualTotalPoints: 17, booyah: false },
        { rank: 3, participantName: '', uidOrTag: '[#3]', kills: 6, manualPlacementPoints: 8, manualTotalPoints: 14, booyah: false },
      ]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-mono text-blue-400">Standings Audit, Verification & Auto-Leaderboard Sync</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          Results Management
        </h1>
      </div>

      {/* Record New Result with Automatic & Manual Scoring */}
      <form
        onSubmit={handlePublishResult}
        className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-base font-semibold text-white">Record Official Tournament Outcome</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {scoringMode === 'Automatic'
                ? `Automatic Scoring active: Booyah = ${booyahPlacement} pts, placement matrix (12/9/8/7/6/5/4/3/2/1) + ${pointsPerKill} pt per kill.`
                : 'Manual Scoring active: Enter placement points and custom total scores directly.'}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#070A12] border border-slate-800 rounded-lg w-fit">
            {(['Automatic', 'Manual'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setScoringMode(mode)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  scoringMode === mode
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode} Scoring
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-300 mb-1.5">Tournament</label>
            <select
              value={selectedTrn?.id || ''}
              onChange={(e) => handleSelectTournament(e.target.value)}
              disabled={store.tournaments.length === 0}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 disabled:opacity-50"
            >
              {store.tournaments.length === 0 ? (
                <option value="">No tournaments available yet</option>
              ) : (
                store.tournaments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.format} · {t.scoringMode || 'Automatic'})
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">MVP IGN</label>
            <input
              type="text"
              value={mvpIgn}
              onChange={(e) => setMvpIgn(e.target.value)}
              placeholder="e.g. ARX_Kaelen"
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">MVP Kills</label>
              <input
                type="number"
                min={0}
                value={mvpKills}
                onChange={(e) => setMvpKills(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Publication</label>
              <select
                value={pubStatus}
                onChange={(e) => setPubStatus(e.target.value as ResultPublicationStatus)}
                className="w-full px-2.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
              >
                <option value="Unpublished">Unpublished</option>
                <option value="Under Review">Under Review</option>
                <option value="Published">Published</option>
              </select>
            </div>
          </div>
        </div>

        {/* Standings Matrix Builder */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">
              Final Placement Standings ({rows.length} rows)
            </span>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Placement Row</span>
            </button>
          </div>
          <div className="overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0C101B] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Pos</th>
                  <th className="py-2.5 px-3 font-medium">Team / Player Name *</th>
                  <th className="py-2.5 px-3 font-medium">Tag / UID</th>
                  <th className="py-2.5 px-3 font-medium text-right">Kills</th>
                  <th className="py-2.5 px-3 font-medium text-right">Placement Pts</th>
                  <th className="py-2.5 px-3 font-medium text-right">Total Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {rows.map((row, idx) => {
                  const computed = computeRowScores(row);
                  return (
                    <tr key={row.rank} className="bg-[#070A12]/40">
                      <td className="py-2 px-3 font-mono text-slate-300">#{row.rank}</td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          required={idx === 0}
                          value={row.participantName}
                          onChange={(e) => updateRow(idx, { participantName: e.target.value })}
                          placeholder={idx === 0 ? 'Champion Squad / IGN' : `Rank #${row.rank} Squad / IGN`}
                          className="w-full min-w-[160px] px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-800 rounded text-slate-100"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.uidOrTag}
                          onChange={(e) => updateRow(idx, { uidOrTag: e.target.value })}
                          className="w-24 px-2 py-1.5 text-xs font-mono bg-[#070A12] border border-slate-800 rounded text-slate-300"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.kills}
                          onChange={(e) => updateRow(idx, { kills: Number(e.target.value) })}
                          className="w-16 px-2 py-1.5 text-xs font-mono text-right bg-[#070A12] border border-slate-800 rounded text-slate-100"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        {scoringMode === 'Manual' ? (
                          <input
                            type="number"
                            min={0}
                            value={row.manualPlacementPoints}
                            onChange={(e) =>
                              updateRow(idx, { manualPlacementPoints: Number(e.target.value) })
                            }
                            className="w-16 px-2 py-1.5 text-xs font-mono text-right bg-[#070A12] border border-slate-800 rounded text-slate-100"
                          />
                        ) : (
                          <span className="font-mono text-slate-300 tabular-nums">
                            {computed.placementPoints}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-right">
                        {scoringMode === 'Manual' ? (
                          <input
                            type="number"
                            min={0}
                            value={row.manualTotalPoints}
                            onChange={(e) =>
                              updateRow(idx, { manualTotalPoints: Number(e.target.value) })
                            }
                            className="w-20 px-2 py-1.5 text-xs font-mono text-right bg-[#070A12] border border-blue-500/40 rounded text-blue-300 font-semibold"
                          />
                        ) : (
                          <span className="font-mono font-semibold text-blue-400 tabular-nums">
                            {computed.totalPoints}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs text-slate-400">
            Publishing a verified result automatically recalculates and updates the global Player & Team leaderboards.
          </p>
          <button
            type="submit"
            disabled={saving || store.tournaments.length === 0}
            className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            {saving ? 'Saving & Syncing...' : 'Save Official Result Record'}
          </button>
        </div>
      </form>

      {/* Existing Results Table */}
      <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-medium">Tournament</th>
                <th className="py-3.5 px-4 font-medium">Scoring</th>
                <th className="py-3.5 px-4 font-medium">Champion</th>
                <th className="py-3.5 px-4 font-medium">MVP</th>
                <th className="py-3.5 px-4 font-medium">Completed Date</th>
                <th className="py-3.5 px-4 font-medium">Verification & Publication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {store.results.map((r) => {
                const isExpanded = expandedResultId === r.id;
                return (
                  <React.Fragment key={r.id}>
                    <tr className="hover:bg-[#161E31]/60">
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setExpandedResultId(isExpanded ? null : r.id)}
                          className="inline-flex items-center gap-1.5 text-left group"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-blue-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0" />
                          )}
                          <span>
                            <span className="font-semibold text-white block">{r.tournamentName}</span>
                            <span className="text-xs text-slate-500">
                              {r.format} · {r.map} · {r.standings.length} Ranked Entries
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-300">
                        {r.scoringMode || 'Automatic'}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-blue-400">{r.championName}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-200 tabular-nums">
                        {r.mvpIgn} ({r.mvpKills} kills)
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums">{r.completedDate}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Publication status for ${r.tournamentName}`}
                            value={r.publicationStatus}
                            onChange={(e) =>
                              void updateResultPublication(r.id, e.target.value as ResultPublicationStatus)
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-md text-slate-200"
                          >
                            <option value="Unpublished">Unpublished</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Published">Published</option>
                          </select>
                          {r.publicationStatus !== 'Published' && (
                            <button
                              type="button"
                              onClick={() => void updateResultPublication(r.id, 'Published')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-md whitespace-nowrap"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verify & Publish</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#0C101B]">
                        <td colSpan={6} className="px-6 py-4 border-t border-slate-800/80">
                          <div className="overflow-x-auto border border-slate-800/80 rounded-lg">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-[#070A12] text-slate-400 border-b border-slate-800">
                                <tr>
                                  <th className="py-2 px-3 font-medium">Rank</th>
                                  <th className="py-2 px-3 font-medium">Participant</th>
                                  <th className="py-2 px-3 font-medium">UID / Tag</th>
                                  <th className="py-2 px-3 font-medium text-right">Placement Pts</th>
                                  <th className="py-2 px-3 font-medium text-right">Kills</th>
                                  <th className="py-2 px-3 font-medium text-right">Total Pts</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/60">
                                {r.standings.map((s) => (
                                  <tr key={`${r.id}-${s.rank}-${s.participantName}`}>
                                    <td className="py-2 px-3 font-mono text-slate-200">
                                      #{s.rank} {s.booyah ? '· Booyah' : ''}
                                    </td>
                                    <td className="py-2 px-3 font-medium text-white">{s.participantName}</td>
                                    <td className="py-2 px-3 font-mono text-slate-400">{s.uidOrTag}</td>
                                    <td className="py-2 px-3 text-right font-mono text-slate-300 tabular-nums">
                                      {s.placementPoints}
                                    </td>
                                    <td className="py-2 px-3 text-right font-mono text-slate-300 tabular-nums">
                                      {s.kills}
                                    </td>
                                    <td className="py-2 px-3 text-right font-mono font-semibold text-blue-400 tabular-nums">
                                      {s.totalPoints}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {store.results.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                    No tournament result records stored yet. Use the form above to record and publish official standings.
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

/* ======================= LEADERBOARD MANAGEMENT ======================= */
export function AdminLeaderboardPage() {
  const {
    store,
    adjustLeaderboardPoints,
    toggleLeaderboardVisibility,
    syncLeaderboardFromResults,
  } = useEsports();
  const [tab, setTab] = useState<'player' | 'squad' | 'tournament'>('player');
  const [selectedResultId, setSelectedResultId] = useState(store.results[0]?.id || '');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!selectedResultId && store.results.length > 0) {
      setSelectedResultId(store.results[0].id);
    }
  }, [store.results, selectedResultId]);

  const selectedResult = store.results.find((r) => r.id === selectedResultId) || store.results[0];
  const pointsPerKill = store.platformSettings.pointsPerKill || 1;

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncLeaderboardFromResults();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Season & Tournament-Wise Ranking Controls</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Leaderboard Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={syncing}
            onClick={() => void handleSync()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-100 bg-[#111726] hover:bg-[#161E31] border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing Rankings...' : 'Sync from Verified Results'}</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-[#0C101B] border border-slate-800 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setTab('player')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'player' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Player Rankings
            </button>
            <button
              type="button"
              onClick={() => setTab('squad')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'squad' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Team Rankings
            </button>
            <button
              type="button"
              onClick={() => setTab('tournament')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'tournament' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Tournament-Wise
            </button>
          </div>
        </div>
      </div>

      {tab === 'tournament' ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111726] border border-slate-800/80 rounded-xl p-4">
            <div className="flex-1 max-w-lg">
              <label className="block text-[11px] text-slate-400 mb-1">Select Tournament Standings</label>
              <select
                value={selectedResult?.id || ''}
                onChange={(e) => setSelectedResultId(e.target.value)}
                disabled={store.results.length === 0}
                className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 disabled:opacity-50"
              >
                {store.results.length === 0 ? (
                  <option value="">No tournament results recorded yet</option>
                ) : (
                  store.results.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.tournamentName} ({r.format} · {r.completedDate} · {r.publicationStatus})
                    </option>
                  ))
                )}
              </select>
            </div>
            {selectedResult && (
              <div className="text-xs font-mono text-slate-400 space-y-0.5 sm:text-right">
                <span className="block text-slate-200">
                  {selectedResult.format} · {selectedResult.map} · {selectedResult.scoringMode || 'Automatic'}
                </span>
                <span className="block text-blue-400">
                  Status: {selectedResult.publicationStatus} · MVP: {selectedResult.mvpIgn}
                </span>
              </div>
            )}
          </div>

          <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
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
                  {selectedResult?.standings.map((row) => (
                    <tr key={`${selectedResult.id}-${row.rank}-${row.participantName}`} className="hover:bg-[#161E31]/60">
                      <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-200">
                        #{row.rank}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">{row.participantName}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400">{row.uidOrTag}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-emerald-400">
                        {row.booyah ? 'Yes' : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">{row.kills}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {row.placementPoints}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-400">
                        {row.totalPoints}
                      </td>
                    </tr>
                  ))}
                  {!selectedResult && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        Record and verify tournament results in Results Management to view tournament-wise leaderboards.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Rank</th>
                  <th className="py-3.5 px-4 font-medium">{tab === 'player' ? 'Player (IGN)' : 'Team / Squad'}</th>
                  <th className="py-3.5 px-4 font-medium text-right">Booyahs</th>
                  <th className="py-3.5 px-4 font-medium text-right">Kills</th>
                  <th className="py-3.5 px-4 font-medium text-right">Placement Pts</th>
                  <th className="py-3.5 px-4 font-medium text-right">Total Points</th>
                  <th className="py-3.5 px-4 font-medium text-right">Adjust Points</th>
                  <th className="py-3.5 px-4 font-medium text-right">Public</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {(tab === 'player' ? store.playerLeaderboard : store.squadLeaderboard).map((entry) => {
                  const displayName = 'ign' in entry ? entry.ign : entry.teamName;
                  const sub =
                    'freeFireUid' in entry
                      ? `UID ${entry.freeFireUid}`
                      : `[${entry.tag}] · Capt. ${entry.captainIgn}`;
                  const placementPts =
                    'placementPoints' in entry && typeof entry.placementPoints === 'number'
                      ? entry.placementPoints
                      : Math.max(0, entry.totalPoints - entry.kills * pointsPerKill);
                  return (
                    <tr key={entry.id} className="hover:bg-[#161E31]/60">
                      <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-slate-200">
                        #{entry.rank}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-white block">{displayName}</span>
                        <span className="text-xs font-mono text-slate-500">{sub}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-400">
                        {entry.booyahs}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {entry.kills}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {placementPts}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-400">
                        {entry.totalPoints}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void adjustLeaderboardPoints(tab, entry.id, -10)}
                            className="px-2 py-1 text-xs font-mono bg-[#0C101B] hover:bg-red-950/50 border border-slate-800 text-slate-300 rounded"
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            onClick={() => void adjustLeaderboardPoints(tab, entry.id, 10)}
                            className="px-2 py-1 text-xs font-mono bg-[#0C101B] hover:bg-emerald-950/50 border border-slate-800 text-slate-300 rounded"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => void adjustLeaderboardPoints(tab, entry.id, 25)}
                            className="px-2 py-1 text-xs font-mono bg-[#0C101B] hover:bg-blue-950/50 border border-slate-800 text-blue-300 rounded"
                          >
                            +25
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void toggleLeaderboardVisibility(tab, entry.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border ${
                            entry.visible
                              ? 'text-emerald-400 border-emerald-500/30 bg-emerald-950/30'
                              : 'text-slate-400 border-slate-700 bg-[#0C101B]'
                          }`}
                        >
                          {entry.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>{entry.visible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {(tab === 'player' ? store.playerLeaderboard : store.squadLeaderboard).length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400">
                      No {tab === 'player' ? 'player' : 'team'} leaderboard records yet. Publish verified tournament results or click "Sync from Verified Results".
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
