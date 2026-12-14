import React, { useState } from 'react';
import { Pencil, Pin, Send, Trash2 } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import type { Announcement, NotificationItem, SupportReport } from '../../types/esports';

/* ======================= ANNOUNCEMENTS ======================= */
export function AdminAnnouncementsPage() {
  const { store, createAnnouncement, updateAnnouncement, toggleAnnouncement, deleteAnnouncement } = useEsports();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<Announcement['category']>('Tournament');
  const [pinned, setPinned] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setMessage('');
    setCategory('Tournament');
    setPinned(true);
  };

  const handleEditStart = (ann: Announcement) => {
    setEditingId(ann.id);
    setTitle(ann.title);
    setMessage(ann.message);
    setCategory(ann.category);
    setPinned(ann.pinned);
    setConfirmDeleteId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateAnnouncement(editingId, {
          title: title.trim(),
          message: message.trim(),
          category,
          pinned,
        });
      } else {
        await createAnnouncement({
          title: title.trim(),
          message: message.trim(),
          category,
          pinned,
          published: true,
        });
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-mono text-blue-400">Public Platform Notices</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          Announcements
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-white">
            {editingId ? 'Edit Announcement' : 'Publish New Announcement'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-300 mb-1.5">Headline *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Season 04 Qualifier Check-In Opens Tonight"
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Announcement['category'])}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            >
              <option value="Tournament">Tournament</option>
              <option value="App Update">App Update</option>
              <option value="Rules">Rules</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1.5">Message *</label>
          <textarea
            rows={2}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a clear announcement displayed on the public homepage..."
            className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="rounded border-slate-700 bg-[#070A12]"
            />
            <span>Pin to homepage announcement bar</span>
          </label>
          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-xs font-medium text-slate-300 bg-[#0C101B] border border-slate-700 rounded-lg hover:text-white"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : editingId ? 'Save Announcement Changes' : 'Publish Announcement'}
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {store.announcements.map((ann) => {
          const isConfirming = confirmDeleteId === ann.id;
          return (
            <div
              key={ann.id}
              className={`bg-[#111726] border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                editingId === ann.id ? 'border-blue-500/50' : 'border-slate-800/80'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-blue-400">{ann.category}</span>
                  <span className="text-slate-600">·</span>
                  <span className={ann.published ? 'text-emerald-400' : 'text-slate-500'}>
                    {ann.published ? 'Published' : 'Hidden'}
                  </span>
                  {ann.pinned && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span className="text-amber-400">Pinned</span>
                    </>
                  )}
                </div>
                <h3 className="text-base font-semibold text-white">{ann.title}</h3>
                <p className="text-sm text-slate-400">{ann.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isConfirming ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteAnnouncement(ann.id);
                        setConfirmDeleteId(null);
                        if (editingId === ann.id) resetForm();
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 text-xs text-slate-300 bg-[#0C101B] border border-slate-700 rounded-lg"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleEditStart(ann)}
                      className="p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-blue-400 hover:border-blue-500/40"
                      title="Edit announcement"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleAnnouncement(ann.id, 'pinned')}
                      className={`p-2 rounded-lg border text-xs ${
                        ann.pinned ? 'border-amber-500/40 text-amber-400' : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                      title="Toggle pin"
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleAnnouncement(ann.id, 'published')}
                      className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#0C101B] border border-slate-800 rounded-lg hover:border-blue-500/40"
                    >
                      {ann.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(ann.id)}
                      className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-red-400"
                      title="Delete announcement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {store.announcements.length === 0 && (
          <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-10 text-center text-sm text-slate-400">
            No announcements published yet. Create an announcement above to display notices on the public player website.
          </div>
        )}
      </div>
    </div>
  );
}

/* ======================= NOTIFICATIONS ======================= */
export function AdminNotificationsPage() {
  const { store, sendNotification } = useEsports();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<NotificationItem['audience']>('All Players');
  const [channel, setChannel] = useState<NotificationItem['channel']>('Push & Web');

  // Derive real recipient counts from actual stored records (never fake statistics)
  const audienceCounts: Record<NotificationItem['audience'], number> = {
    'All Players': store.players.length,
    'Registered Participants': store.registrations.filter((r) => r.status !== 'Rejected').length,
    'Squad Captains': store.teams.length,
    'Android App Users': store.players.filter((p) => p.device.trim().length > 0).length,
  };

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    sendNotification({
      title: title.trim(),
      body: body.trim(),
      audience,
      channel,
      recipientCount: audienceCounts[audience],
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-mono text-blue-400">Android Push & In-App Alerts</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          Notifications
        </h1>
      </div>

      <form onSubmit={handleDispatch} className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Compose Targeted Notification</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-xs text-slate-300 mb-1.5">Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as NotificationItem['audience'])}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            >
              <option value="All Players">All Players ({audienceCounts['All Players']})</option>
              <option value="Registered Participants">
                Registered Participants ({audienceCounts['Registered Participants']})
              </option>
              <option value="Squad Captains">Squad Captains ({audienceCounts['Squad Captains']})</option>
              <option value="Android App Users">
                Android App Users ({audienceCounts['Android App Users']})
              </option>
            </select>
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs text-slate-300 mb-1.5">Delivery Channel</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as NotificationItem['channel'])}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            >
              <option value="Push & Web">Push & Web</option>
              <option value="Android Push">Android Push</option>
              <option value="In-App Banner">In-App Banner</option>
            </select>
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs text-slate-300 mb-1.5">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Room ID Unlocked"
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1.5">Notification Message *</label>
          <textarea
            rows={2}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Message body pushed to Android devices and web dashboard..."
            className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Dispatch Notification</span>
          </button>
        </div>
      </form>

      <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-medium">Notification</th>
                <th className="py-3.5 px-4 font-medium">Audience</th>
                <th className="py-3.5 px-4 font-medium">Channel</th>
                <th className="py-3.5 px-4 font-medium text-right">Recipients</th>
                <th className="py-3.5 px-4 font-medium text-right">Sent At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {store.notifications.map((n) => (
                <tr key={n.id} className="hover:bg-[#161E31]/60">
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-white block">{n.title}</span>
                    <span className="text-xs text-slate-400">{n.body}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap">{n.audience}</td>
                  <td className="py-3.5 px-4 text-xs font-mono text-blue-400 whitespace-nowrap">{n.channel}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200">{n.recipientCount}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {new Date(n.sentAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {store.notifications.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No notifications dispatched yet.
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

/* ======================= SUPPORT REPORTS ======================= */
export function AdminSupportPage() {
  const { store, updateSupportReport } = useEsports();
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono text-blue-400">Player Tickets, Disputes & Cheat Reports</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          Support Reports
        </h1>
      </div>

      <div className="space-y-4">
        {store.supportReports.map((rep) => {
          const noteVal = notes[rep.id] ?? rep.adminNote;
          return (
            <div key={rep.id} className="bg-[#111726] border border-slate-800/80 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-blue-400">{rep.ticketCode}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-300">{rep.category}</span>
                    <span className="text-slate-600">·</span>
                    <span className="font-mono text-slate-400">
                      {rep.playerIgn} (UID {rep.freeFireUid})
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-white">{rep.subject}</h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{rep.message}</p>
                </div>

                <select
                  aria-label={`Ticket status for ${rep.ticketCode}`}
                  value={rep.status}
                  onChange={(e) =>
                    void updateSupportReport(rep.id, e.target.value as SupportReport['status'], noteVal)
                  }
                  className="px-3 py-1.5 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-200 shrink-0"
                >
                  <option value="Open">Open</option>
                  <option value="Investigating">Investigating</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-800/80">
                <input
                  type="text"
                  value={noteVal}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                  placeholder="Add moderator resolution note..."
                  className="flex-1 px-3.5 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-500"
                />
                <button
                  type="button"
                  onClick={() => void updateSupportReport(rep.id, rep.status, noteVal)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                >
                  Save Moderator Note
                </button>
              </div>
            </div>
          );
        })}

        {store.supportReports.length === 0 && (
          <div className="bg-[#111726] border border-slate-800/80 rounded-xl p-10 text-center text-sm text-slate-400">
            No support reports or player disputes submitted yet.
          </div>
        )}
      </div>
    </div>
  );
}
