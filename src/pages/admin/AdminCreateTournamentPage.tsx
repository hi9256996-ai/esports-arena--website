import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ImageOff, Link2 } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import { PRESET_BANNERS, SAMPLE_ASSETS } from '../../data/sampleData';
import { validateBannerUrl } from '../../utils/bannerUrl';
import type {
  FreeFireGameMode,
  FreeFireMap,
  ResultPublicationStatus,
  ScoringMode,
  TournamentFormat,
  TournamentStatus,
} from '../../types/esports';

const MAPS: FreeFireMap[] = ['Bermuda', 'Purgatory', 'Kalahari', 'Alpine', 'NeXTerra'];
const GAME_MODES: FreeFireGameMode[] = ['Battle Royale', 'Clash Squad', 'Lone Wolf'];
const FORMATS: TournamentFormat[] = ['Solo', 'Duo', 'Squad'];
const SCORING_MODES: ScoringMode[] = ['Automatic', 'Manual'];
const STATUSES: TournamentStatus[] = ['Draft', 'Registration Open', 'Upcoming', 'Live', 'Completed', 'Cancelled'];
const RESULT_STATUSES: ResultPublicationStatus[] = ['Unpublished', 'Under Review', 'Published'];

export function AdminCreateTournamentPage() {
  const { store, createTournament, updateTournament, pushToast } = useEsports();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const editId = searchParams.get('edit');
  const existing = editId ? store.tournaments.find((t) => t.id === editId) : undefined;

  const [name, setName] = useState('');
  const [bannerUrl, setBannerUrl] = useState<string>(SAMPLE_ASSETS.bermudaBanner);
  const [previewState, setPreviewState] = useState<'loading' | 'loaded' | 'error'>('loaded');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState<TournamentFormat>('Squad');
  const [map, setMap] = useState<FreeFireMap>('Bermuda');
  const [gameMode, setGameMode] = useState<FreeFireGameMode>('Battle Royale');
  const [scoringMode, setScoringMode] = useState<ScoringMode>('Automatic');
  const [date, setDate] = useState('2026-12-24');
  const [startTime, setStartTime] = useState('20:00');
  const [registrationDeadline, setRegistrationDeadline] = useState('2026-12-24T18:30');
  const [maxSlots, setMaxSlots] = useState<number>(12);
  const [rules, setRules] = useState(
    '1. Mobile devices only — emulators and third-party scripts result in permanent disqualification.\n2. Submit valid Free Fire UIDs prior to registration deadline.\n3. Custom Room ID and Password unlock 15 minutes prior to match start.\n4. 100% Free Entry competition.'
  );
  const [status, setStatus] = useState<TournamentStatus>('Registration Open');
  const [roomId, setRoomId] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [resultPublicationStatus, setResultPublicationStatus] =
    useState<ResultPublicationStatus>('Unpublished');
  const [honors, setHonors] = useState('Official Champion Title & Season Ranking Points');
  const [submitting, setSubmitting] = useState(false);

  const bannerValidation = useMemo(() => validateBannerUrl(bannerUrl), [bannerUrl]);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setBannerUrl(existing.bannerUrl);
      setDescription(existing.description);
      setFormat(existing.format);
      setMap(existing.map);
      setGameMode(existing.gameMode);
      setScoringMode(existing.scoringMode || 'Automatic');
      setDate(existing.date);
      setStartTime(existing.startTime);
      setRegistrationDeadline(existing.registrationDeadline);
      setMaxSlots(existing.maxSlots);
      setRules(existing.rules);
      setStatus(existing.status);
      setRoomId(existing.roomId);
      setRoomPassword(existing.roomPassword);
      setResultPublicationStatus(existing.resultPublicationStatus);
      setHonors(existing.honors);
    }
  }, [existing]);

  useEffect(() => {
    if (!bannerValidation.valid) {
      setPreviewState('error');
    } else {
      setPreviewState('loading');
    }
  }, [bannerValidation.valid, bannerValidation.normalizedUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || maxSlots < 2) {
      pushToast({ title: 'Complete all required tournament details', tone: 'warning' });
      return;
    }

    if (!bannerValidation.valid) {
      pushToast({
        title: 'Invalid banner image URL',
        description: bannerValidation.error,
        tone: 'warning',
      });
      return;
    }

    if (previewState === 'error') {
      pushToast({
        title: 'Banner image could not be loaded',
        description: 'Verify that the URL points directly to a reachable image or select a built-in preset.',
        tone: 'warning',
      });
      return;
    }

    const payload = {
      name: name.trim(),
      bannerUrl: bannerValidation.normalizedUrl,
      description: description.trim(),
      format,
      map,
      gameMode,
      scoringMode,
      date,
      startTime,
      registrationDeadline,
      maxSlots: Number(maxSlots),
      rules: rules.trim(),
      status,
      roomId: roomId.trim(),
      roomPassword: roomPassword.trim(),
      resultPublicationStatus,
      honors: honors.trim() || 'Official Season Ranking Points',
    };

    setSubmitting(true);
    try {
      if (existing) {
        await updateTournament(existing.id, payload);
      } else {
        await createTournament(payload);
      }
      navigate('/admin/tournaments');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-mono text-blue-400">Free Fire Competition Builder · 100% Free Entry</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          {existing ? 'Edit Tournament' : 'Create Tournament'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identity & Banner */}
        <section className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-white border-b border-slate-800/80 pb-3">
            01. Tournament Details & Banner
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Tournament Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bermuda Elite Squad Cup — Season 04"
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Tournament Description *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Summarize the tournament structure, format, and verification requirements..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Tournament Banner Preset & External Image URL */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="tournament-banner-url" className="block text-xs font-medium text-slate-300">
                  Tournament Banner Image (Preset or Direct HTTPS URL) *
                </label>
                {!bannerValidation.isPreset && (
                  <button
                    type="button"
                    onClick={() => setBannerUrl(SAMPLE_ASSETS.bermudaBanner)}
                    className="text-[11px] font-medium text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Use Default Preset
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-5 aspect-[16/9] rounded-lg overflow-hidden border border-slate-800 bg-[#070A12] relative flex items-center justify-center">
                  {bannerValidation.valid && previewState !== 'error' ? (
                    <img
                      key={bannerValidation.normalizedUrl}
                      src={bannerValidation.normalizedUrl}
                      alt="Tournament banner preview"
                      onLoad={() => setPreviewState('loaded')}
                      onError={() => setPreviewState('error')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center px-4 py-6 text-slate-500 gap-2">
                      <ImageOff className="w-6 h-6 text-slate-600" />
                      <span className="text-[11px] leading-snug">
                        {bannerValidation.valid
                          ? 'Preview unavailable — image URL could not be loaded'
                          : 'Enter a valid HTTPS image URL or pick a preset'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="md:col-span-7 space-y-3">
                  <div>
                    <div className="relative">
                      <Link2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="tournament-banner-url"
                        type="text"
                        required
                        value={bannerUrl}
                        onChange={(e) => setBannerUrl(e.target.value)}
                        placeholder="https://example.com/free-fire-banner.jpg"
                        className={`w-full pl-10 pr-3.5 py-2.5 text-xs font-mono bg-[#070A12] border rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none ${
                          !bannerValidation.valid || previewState === 'error'
                            ? 'border-red-500/70 focus:border-red-400'
                            : 'border-slate-700/80 focus:border-blue-500'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 flex items-start gap-1.5 text-[11px]">
                      {!bannerValidation.valid ? (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                          <span className="text-red-300">{bannerValidation.error}</span>
                        </>
                      ) : previewState === 'error' ? (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span className="text-amber-300">
                            URL syntax is valid, but the image could not be loaded. Confirm it is a public direct image URL or choose a preset below.
                          </span>
                        </>
                      ) : previewState === 'loaded' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="text-emerald-400">
                            {bannerValidation.isPreset
                              ? 'Built-in Esports Arena banner preset selected.'
                              : 'External HTTPS banner image verified and ready to store in Firestore.'}
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-400">Loading banner preview...</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] text-slate-400 mb-1.5">
                      Built-in Free Fire map banner presets (16:9 · hosted with the app):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_BANNERS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setBannerUrl(preset.url)}
                          className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                            bannerUrl.trim() === preset.url
                              ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                              : 'border-slate-800 bg-[#070A12] text-slate-400 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Format, Map, Mode & Schedule */}
        <section className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-white border-b border-slate-800/80 pb-3">
            02. Free Fire Format, Schedule & Slots
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Solo, Duo or Squad *</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as TournamentFormat)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Map *</label>
              <select
                value={map}
                onChange={(e) => setMap(e.target.value as FreeFireMap)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {MAPS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Game Mode *</label>
              <select
                value={gameMode}
                onChange={(e) => setGameMode(e.target.value as FreeFireGameMode)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {GAME_MODES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Scoring System *</label>
              <select
                value={scoringMode}
                onChange={(e) => setScoringMode(e.target.value as ScoringMode)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {SCORING_MODES.map((sm) => (
                  <option key={sm} value={sm}>
                    {sm} Scoring
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Tournament Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Start Time *</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Registration Deadline *</label>
              <input
                type="datetime-local"
                required
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Max Player/Team Slots *</label>
              <input
                type="number"
                min={2}
                max={100}
                required
                value={maxSlots}
                onChange={(e) => setMaxSlots(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Tournament Rules *</label>
            <textarea
              rows={4}
              required
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Championship Recognition / Honors (Non-Monetary)</label>
            <input
              type="text"
              value={honors}
              onChange={(e) => setHonors(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>
        </section>

        {/* Status, Room Credentials & Result Publication */}
        <section className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-white border-b border-slate-800/80 pb-3">
            03. Operations, Room Credentials & Results Status
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TournamentStatus)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Result Publication Status</label>
              <select
                value={resultPublicationStatus}
                onChange={(e) => setResultPublicationStatus(e.target.value as ResultPublicationStatus)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {RESULT_STATUSES.map((rs) => (
                  <option key={rs} value={rs}>
                    {rs}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Custom Room ID (Optional at creation)</label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="e.g. 88429104"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Custom Room Password</label>
              <input
                type="text"
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                placeholder="e.g. EA-BR409"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/tournaments')}
            className="px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white border border-slate-800 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !bannerValidation.valid || previewState === 'error'}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            {submitting
              ? 'Saving...'
              : existing
                ? 'Save Tournament Changes'
                : 'Publish Tournament'}
          </button>
        </div>
      </form>
    </div>
  );
}
