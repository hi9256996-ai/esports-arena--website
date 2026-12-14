import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { FIRESTORE_COLLECTIONS } from '../services/dataRepository';
import { INITIAL_SAMPLE_DATA } from '../data/sampleData';
import type {
  AdminActivityLog,
  AdminUserRecord,
  Announcement,
  AppConfig,
  LeaderboardPlayerEntry,
  LeaderboardSquadEntry,
  MatchSchedule,
  NotificationItem,
  PlatformSettings,
  Player,
  RegistrationRequest,
  ResultPublicationStatus,
  SupportReport,
  Team,
  Tournament,
  TournamentResult,
  WebsiteConfig,
} from '../types/esports';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function makeSafeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// =========================================================================
// ROLE & AUTH VERIFICATION
// =========================================================================

export async function verifyIsAdminUser(user: User | null): Promise<{
  isAdmin: boolean;
  role: 'super_admin' | 'moderator' | 'player';
}> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, role: 'player' };
  }
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return { isAdmin: true, role: 'super_admin' };
  }
  const path = `${FIRESTORE_COLLECTIONS.adminUsers}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.adminUsers, user.uid));
    if (snap.exists() && snap.data()?.active === true) {
      const role = snap.data()?.role === 'super_admin' ? 'super_admin' : 'moderator';
      return { isAdmin: true, role };
    }
    return { isAdmin: false, role: 'player' };
  } catch {
    return { isAdmin: false, role: 'player' };
  }
}

export async function upsertPlayerProfile(user: User, ign: string, freeFireUid: string, device = 'Android Device'): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.users}/${user.uid}`;
  const cleanUid = freeFireUid.replace(/\D/g, '');
  if (cleanUid.length < 5 || cleanUid.length > 20) {
    throw new Error('Free Fire UID must be 5–20 numeric digits.');
  }
  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.users, user.uid);
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        ign: ign.trim().slice(0, 40),
        freeFireUid: cleanUid,
        fullName: (user.displayName || ign).slice(0, 80),
        email: (user.email || '').slice(0, 120),
        device: device.slice(0, 64),
        region: 'South Asia',
        role: 'player',
        status: 'Pending',
        matchesPlayed: 0,
        booyahs: 0,
        totalKills: 0,
        seasonPoints: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ign: ign.trim().slice(0, 40),
        freeFireUid: cleanUid,
        device: device.slice(0, 64),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// REAL-TIME PUBLIC & ADMIN SUBSCRIPTIONS
// =========================================================================

export function subscribePublicCollections(callbacks: {
  onTournaments: (items: Tournament[]) => void;
  onMatches: (items: MatchSchedule[]) => void;
  onResults: (items: TournamentResult[]) => void;
  onLeaderboard: (players: LeaderboardPlayerEntry[], squads: LeaderboardSquadEntry[]) => void;
  onAnnouncements: (items: Announcement[]) => void;
  onTeams: (items: Team[]) => void;
  onSettings: (settings: { website?: WebsiteConfig; app?: AppConfig; platform?: PlatformSettings }) => void;
  onError: (err: unknown, path: string) => void;
}, isAdmin: boolean): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  // 1. Tournaments
  const trnQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.tournaments), limit(50))
    : query(
        collection(db, FIRESTORE_COLLECTIONS.tournaments),
        where('status', 'in', ['Registration Open', 'Upcoming', 'Live', 'Completed']),
        limit(50)
      );

  unsubs.push(
    onSnapshot(
      trnQuery,
      (snap) => {
        const items: Tournament[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            bannerUrl: String(data.bannerUrl || ''),
            description: String(data.description || ''),
            format: data.format || 'Squad',
            map: data.map || 'Bermuda',
            gameMode: data.gameMode || 'Battle Royale',
            scoringMode: data.scoringMode || 'Automatic',
            date: String(data.date || ''),
            startTime: String(data.startTime || ''),
            registrationDeadline: String(data.registrationDeadline || ''),
            maxSlots: Number(data.maxSlots || 12),
            registeredSlots: Number(data.registeredSlots || 0),
            rules: String(data.rules || ''),
            status: data.status || 'Upcoming',
            roomId: '',
            roomPassword: '',
            roomReleased: Boolean(data.roomReleased),
            resultPublicationStatus: data.resultPublicationStatus || 'Unpublished',
            featured: Boolean(data.featured),
            honors: String(data.honors || ''),
            createdBy: data.createdBy ? String(data.createdBy) : undefined,
            createdAt: tsToIso(data.createdAt),
            updatedAt: tsToIso(data.updatedAt),
          };
        });
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        callbacks.onTournaments(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.tournaments)
    )
  );

  // 2. Matches
  unsubs.push(
    onSnapshot(
      query(collection(db, FIRESTORE_COLLECTIONS.matches), limit(50)),
      (snap) => {
        const items: MatchSchedule[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            tournamentId: String(data.tournamentId || ''),
            tournamentName: String(data.tournamentName || ''),
            roundLabel: String(data.roundLabel || ''),
            format: data.format || 'Squad',
            map: data.map || 'Bermuda',
            gameMode: data.gameMode || 'Battle Royale',
            scheduledDate: String(data.scheduledDate || ''),
            scheduledTime: String(data.scheduledTime || ''),
            status: data.status || 'Scheduled',
            roomId: '',
            roomPassword: '',
            roomReleased: Boolean(data.roomReleased),
            registeredCount: Number(data.registeredCount || 0),
            maxCount: Number(data.maxCount || 12),
            broadcastLabel: data.broadcastLabel ? String(data.broadcastLabel) : undefined,
          };
        });
        callbacks.onMatches(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.matches)
    )
  );

  // 3. Results
  const resQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.results), limit(50))
    : query(
        collection(db, FIRESTORE_COLLECTIONS.results),
        where('publicationStatus', '==', 'Published'),
        limit(50)
      );
  unsubs.push(
    onSnapshot(
      resQuery,
      (snap) => {
        const items: TournamentResult[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            tournamentId: String(data.tournamentId || ''),
            tournamentName: String(data.tournamentName || ''),
            format: data.format || 'Squad',
            map: data.map || 'Bermuda',
            gameMode: data.gameMode || 'Battle Royale',
            scoringMode: data.scoringMode || 'Automatic',
            completedDate: String(data.completedDate || ''),
            championName: String(data.championName || ''),
            runnerUpName: String(data.runnerUpName || ''),
            mvpIgn: String(data.mvpIgn || ''),
            mvpKills: Number(data.mvpKills || 0),
            publicationStatus: data.publicationStatus || 'Unpublished',
            standings: Array.isArray(data.standings) ? data.standings : [],
            updatedAt: tsToIso(data.updatedAt),
          };
        });
        callbacks.onResults(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.results)
    )
  );

  // 4. Leaderboard
  const lbQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.leaderboard), limit(100))
    : query(collection(db, FIRESTORE_COLLECTIONS.leaderboard), where('visible', '==', true), limit(100));
  unsubs.push(
    onSnapshot(
      lbQuery,
      (snap) => {
        const players: LeaderboardPlayerEntry[] = [];
        const squads: LeaderboardSquadEntry[] = [];
        for (const d of snap.docs) {
          const data = d.data();
          if (data.entryType === 'squad') {
            squads.push({
              id: d.id,
              rank: Number(data.rank || 1),
              teamName: String(data.displayName || ''),
              tag: String(data.teamTag || ''),
              captainIgn: String(data.captainIgn || ''),
              matches: Number(data.matches || 0),
              booyahs: Number(data.booyahs || 0),
              kills: Number(data.kills || 0),
              placementPoints: Number(data.placementPoints || 0),
              totalPoints: Number(data.totalPoints || 0),
              visible: Boolean(data.visible),
            });
          } else {
            players.push({
              id: d.id,
              rank: Number(data.rank || 1),
              ign: String(data.displayName || ''),
              freeFireUid: String(data.freeFireUid || ''),
              teamTag: String(data.teamTag || ''),
              region: String(data.region || 'South Asia'),
              matches: Number(data.matches || 0),
              booyahs: Number(data.booyahs || 0),
              kills: Number(data.kills || 0),
              placementPoints: Number(data.placementPoints || 0),
              totalPoints: Number(data.totalPoints || 0),
              visible: Boolean(data.visible),
            });
          }
        }
        players.sort((a, b) => b.totalPoints - a.totalPoints).forEach((p, i) => (p.rank = i + 1));
        squads.sort((a, b) => b.totalPoints - a.totalPoints).forEach((s, i) => (s.rank = i + 1));
        callbacks.onLeaderboard(players, squads);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.leaderboard)
    )
  );

  // 5. Announcements
  const annQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.announcements), limit(30))
    : query(collection(db, FIRESTORE_COLLECTIONS.announcements), where('published', '==', true), limit(30));
  unsubs.push(
    onSnapshot(
      annQuery,
      (snap) => {
        const items: Announcement[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            message: String(data.message || ''),
            category: data.category || 'Tournament',
            pinned: Boolean(data.pinned),
            published: Boolean(data.published),
            createdAt: tsToIso(data.createdAt),
          };
        });
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        callbacks.onAnnouncements(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.announcements)
    )
  );

  // 6. Teams
  const teamsQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.teams), limit(50))
    : query(collection(db, FIRESTORE_COLLECTIONS.teams), where('status', '==', 'Verified'), limit(50));
  unsubs.push(
    onSnapshot(
      teamsQuery,
      (snap) => {
        const items: Team[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            tag: String(data.tag || ''),
            format: data.format || 'Squad',
            captainIgn: String(data.captainIgn || ''),
            captainUid: String(data.captainUid || ''),
            members: Array.isArray(data.members) ? data.members : [],
            registeredTournaments: Number(data.registeredTournaments || 0),
            status: data.status || 'Pending',
            seasonPoints: Number(data.seasonPoints || 0),
            createdAt: tsToIso(data.createdAt),
          };
        });
        callbacks.onTeams(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.teams)
    )
  );

  // 7. App Settings
  unsubs.push(
    onSnapshot(
      query(collection(db, FIRESTORE_COLLECTIONS.appSettings), limit(10)),
      (snap) => {
        const out: { website?: WebsiteConfig; app?: AppConfig; platform?: PlatformSettings } = {};
        for (const d of snap.docs) {
          const data = d.data();
          if (data.section === 'website' && data.payload) out.website = data.payload as WebsiteConfig;
          if (data.section === 'app' && data.payload) out.app = data.payload as AppConfig;
          if (data.section === 'platform' && data.payload) out.platform = data.payload as PlatformSettings;
        }
        callbacks.onSettings(out);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.appSettings)
    )
  );

  return () => unsubs.forEach((u) => u());
}

export function subscribeUserScopedCollections(
  user: User,
  isAdmin: boolean,
  callbacks: {
    onRegistrations: (items: RegistrationRequest[]) => void;
    onSupportReports: (items: SupportReport[]) => void;
    onPlayers?: (items: Player[]) => void;
    onRooms?: (rooms: Record<string, { roomId: string; roomPassword: string; released: boolean }>) => void;
    onNotifications?: (items: NotificationItem[]) => void;
    onAdminLogs?: (items: AdminActivityLog[]) => void;
    onAdminUsers?: (items: AdminUserRecord[]) => void;
    onError: (err: unknown, path: string) => void;
  }
): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  // Registrations (scoped to owner or admin)
  const regQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.registrations), limit(100))
    : query(
        collection(db, FIRESTORE_COLLECTIONS.registrations),
        where('userId', '==', user.uid),
        limit(50)
      );

  unsubs.push(
    onSnapshot(
      regQuery,
      (snap) => {
        const items: RegistrationRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            tournamentId: String(data.tournamentId || ''),
            tournamentName: String(data.tournamentName || ''),
            userId: String(data.userId || ''),
            format: data.format || 'Squad',
            applicantName: String(data.applicantName || ''),
            freeFireUid: String(data.freeFireUid || ''),
            contactEmail: String(data.contactEmail || ''),
            rosterSummary: String(data.rosterSummary || ''),
            status: data.status || 'Pending',
            submittedAt: tsToIso(data.submittedAt),
          };
        });
        items.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
        callbacks.onRegistrations(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.registrations)
    )
  );

  // Support Reports (scoped to owner or admin)
  const supQuery = isAdmin
    ? query(collection(db, FIRESTORE_COLLECTIONS.supportReports), limit(100))
    : query(
        collection(db, FIRESTORE_COLLECTIONS.supportReports),
        where('userId', '==', user.uid),
        limit(50)
      );

  unsubs.push(
    onSnapshot(
      supQuery,
      (snap) => {
        const items: SupportReport[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ticketCode: String(data.ticketCode || ''),
            playerIgn: String(data.playerIgn || ''),
            freeFireUid: String(data.freeFireUid || ''),
            email: String(data.email || ''),
            category: data.category || 'General',
            subject: String(data.subject || ''),
            message: String(data.message || ''),
            status: data.status || 'Open',
            adminNote: String(data.adminNote || ''),
            createdAt: tsToIso(data.createdAt),
          };
        });
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        callbacks.onSupportReports(items);
      },
      (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.supportReports)
    )
  );

  // Admin-only collections
  if (isAdmin) {
    if (callbacks.onPlayers) {
      unsubs.push(
        onSnapshot(
          query(collection(db, FIRESTORE_COLLECTIONS.users), limit(100)),
          (snap) => {
            const items: Player[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ign: String(data.ign || ''),
                freeFireUid: String(data.freeFireUid || ''),
                fullName: String(data.fullName || ''),
                email: String(data.email || ''),
                device: String(data.device || ''),
                region: String(data.region || 'South Asia'),
                status: data.status || 'Pending',
                matchesPlayed: Number(data.matchesPlayed || 0),
                booyahs: Number(data.booyahs || 0),
                totalKills: Number(data.totalKills || 0),
                seasonPoints: Number(data.seasonPoints || 0),
                joinedAt: tsToIso(data.createdAt).slice(0, 10),
              };
            });
            callbacks.onPlayers?.(items);
          },
          (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.users)
        )
      );
    }

    if (callbacks.onRooms) {
      unsubs.push(
        onSnapshot(
          query(collection(db, FIRESTORE_COLLECTIONS.rooms), limit(50)),
          (snap) => {
            const map: Record<string, { roomId: string; roomPassword: string; released: boolean }> = {};
            for (const d of snap.docs) {
              const data = d.data();
              map[d.id] = {
                roomId: String(data.roomId || ''),
                roomPassword: String(data.roomPassword || ''),
                released: Boolean(data.released),
              };
            }
            callbacks.onRooms?.(map);
          },
          (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.rooms)
        )
      );
    }

    if (callbacks.onNotifications) {
      unsubs.push(
        onSnapshot(
          query(collection(db, FIRESTORE_COLLECTIONS.notifications), limit(50)),
          (snap) => {
            const items: NotificationItem[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                title: String(data.title || ''),
                body: String(data.body || ''),
                audience: data.audience || 'All Players',
                channel: data.channel || 'Push & Web',
                status: data.status || 'Sent',
                recipientCount: Number(data.recipientCount || 0),
                sentAt: tsToIso(data.sentAt),
              };
            });
            items.sort((a, b) => b.sentAt.localeCompare(a.sentAt));
            callbacks.onNotifications?.(items);
          },
          (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.notifications)
        )
      );
    }

    if (callbacks.onAdminLogs) {
      unsubs.push(
        onSnapshot(
          query(collection(db, FIRESTORE_COLLECTIONS.adminLogs), limit(60)),
          (snap) => {
            const items: AdminActivityLog[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                timestamp: tsToIso(data.timestamp),
                adminName: String(data.adminName || 'Admin'),
                action: String(data.action || ''),
                category: data.category || 'System',
                target: String(data.target || ''),
                details: String(data.details || ''),
              };
            });
            items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
            callbacks.onAdminLogs?.(items);
          },
          (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.adminLogs)
        )
      );
    }

    if (callbacks.onAdminUsers) {
      unsubs.push(
        onSnapshot(
          query(collection(db, FIRESTORE_COLLECTIONS.adminUsers), limit(50)),
          (snap) => {
            const items: AdminUserRecord[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                uid: d.id,
                email: String(data.email || ''),
                displayName: String(data.displayName || ''),
                role: data.role === 'super_admin' ? 'super_admin' : 'moderator',
                active: Boolean(data.active),
                createdAt: tsToIso(data.createdAt),
              };
            });
            callbacks.onAdminUsers?.(items);
          },
          (err) => callbacks.onError(err, FIRESTORE_COLLECTIONS.adminUsers)
        )
      );
    }
  }

  return () => unsubs.forEach((u) => u());
}

// =========================================================================
// FIRESTORE MUTATIONS (STRICTLY ENFORCED BY firestore.rules)
// =========================================================================

async function appendAdminLog(entry: Omit<AdminActivityLog, 'id' | 'timestamp' | 'adminName'>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = makeSafeId('log');
  const path = `${FIRESTORE_COLLECTIONS.adminLogs}/${id}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.adminLogs, id), {
      timestamp: serverTimestamp(),
      adminUid: user.uid,
      adminName: (user.displayName || user.email || 'Admin').slice(0, 80),
      action: entry.action.slice(0, 120),
      category: entry.category,
      target: entry.target.slice(0, 140),
      details: entry.details.slice(0, 500),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createTournamentInFirestore(
  input: Omit<Tournament, 'id' | 'createdAt' | 'updatedAt' | 'registeredSlots' | 'roomReleased'>
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin authentication required.');
  const id = makeSafeId('trn');
  const path = `${FIRESTORE_COLLECTIONS.tournaments}/${id}`;
  const roomReleased = Boolean(input.roomId && input.roomPassword && input.status === 'Live');

  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, id), {
      name: input.name.trim().slice(0, 120),
      bannerUrl: input.bannerUrl.slice(0, 2048),
      description: input.description.trim().slice(0, 2000),
      format: input.format,
      map: input.map,
      gameMode: input.gameMode,
      scoringMode: input.scoringMode || 'Automatic',
      date: input.date.slice(0, 20),
      startTime: input.startTime.slice(0, 16),
      registrationDeadline: input.registrationDeadline.slice(0, 32),
      maxSlots: Math.max(2, Math.min(100, Number(input.maxSlots))),
      registeredSlots: 0,
      rules: input.rules.trim().slice(0, 4000),
      status: input.status,
      roomReleased,
      resultPublicationStatus: input.resultPublicationStatus,
      featured: Boolean(input.featured),
      honors: (input.honors || 'Official Season Ranking Points').slice(0, 240),
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.roomId || input.roomPassword) {
      await setDoc(doc(db, FIRESTORE_COLLECTIONS.rooms, id), {
        tournamentId: id,
        roomId: input.roomId.trim().slice(0, 32),
        roomPassword: input.roomPassword.trim().slice(0, 32),
        released: roomReleased,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    }

    await appendAdminLog({
      action: 'Created Tournament',
      category: 'Tournament',
      target: input.name,
      details: `${input.format} · ${input.map} · ${input.gameMode} (${input.scoringMode} Scoring)`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTournamentInFirestore(id: string, updates: Partial<Tournament>): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.tournaments}/${id}`;
  const allowed: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) allowed.name = updates.name.trim().slice(0, 120);
  if (updates.bannerUrl !== undefined) allowed.bannerUrl = updates.bannerUrl.slice(0, 2048);
  if (updates.description !== undefined) allowed.description = updates.description.trim().slice(0, 2000);
  if (updates.format !== undefined) allowed.format = updates.format;
  if (updates.map !== undefined) allowed.map = updates.map;
  if (updates.gameMode !== undefined) allowed.gameMode = updates.gameMode;
  if (updates.scoringMode !== undefined) allowed.scoringMode = updates.scoringMode;
  if (updates.date !== undefined) allowed.date = updates.date.slice(0, 20);
  if (updates.startTime !== undefined) allowed.startTime = updates.startTime.slice(0, 16);
  if (updates.registrationDeadline !== undefined) allowed.registrationDeadline = updates.registrationDeadline.slice(0, 32);
  if (updates.maxSlots !== undefined) allowed.maxSlots = Math.max(2, Math.min(100, Number(updates.maxSlots)));
  if (updates.rules !== undefined) allowed.rules = updates.rules.trim().slice(0, 4000);
  if (updates.status !== undefined) allowed.status = updates.status;
  if (updates.roomReleased !== undefined) allowed.roomReleased = updates.roomReleased;
  if (updates.resultPublicationStatus !== undefined) allowed.resultPublicationStatus = updates.resultPublicationStatus;
  if (updates.featured !== undefined) allowed.featured = updates.featured;
  if (updates.honors !== undefined) allowed.honors = updates.honors.slice(0, 240);

  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, id), allowed);
    const user = auth.currentUser;
    if (user && (updates.roomId !== undefined || updates.roomPassword !== undefined)) {
      const existingRoomSnap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.rooms, id));
      const prevRoom = existingRoomSnap.exists() ? existingRoomSnap.data() : {};
      await setDoc(doc(db, FIRESTORE_COLLECTIONS.rooms, id), {
        tournamentId: id,
        roomId: (updates.roomId ?? String(prevRoom.roomId || '')).trim().slice(0, 32),
        roomPassword: (updates.roomPassword ?? String(prevRoom.roomPassword || '')).trim().slice(0, 32),
        released: updates.roomReleased ?? Boolean(prevRoom.released),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    }
    await appendAdminLog({
      action: 'Updated Tournament',
      category: 'Tournament',
      target: updates.name || id,
      details: `Updated: ${Object.keys(updates).join(', ')}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTournamentInFirestore(id: string, name: string): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.tournaments}/${id}`;
  try {
    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, id));
    await appendAdminLog({
      action: 'Deleted Tournament',
      category: 'Tournament',
      target: name || id,
      details: 'Removed tournament document from Firestore.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveRoomInFirestore(
  tournamentId: string,
  tournamentName: string,
  roomId: string,
  roomPassword: string,
  released: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin authentication required.');
  const path = `${FIRESTORE_COLLECTIONS.rooms}/${tournamentId}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.rooms, tournamentId), {
      tournamentId,
      roomId: roomId.trim().slice(0, 32),
      roomPassword: roomPassword.trim().slice(0, 32),
      released,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, tournamentId), {
      roomReleased: released,
      updatedAt: serverTimestamp(),
    });
    // Sync roomReleased flag onto all matches linked to this tournament
    const matchSnap = await getDocs(
      query(collection(db, FIRESTORE_COLLECTIONS.matches), where('tournamentId', '==', tournamentId), limit(30))
    );
    if (!matchSnap.empty) {
      const batch = writeBatch(db);
      matchSnap.docs.forEach((mDoc) => {
        batch.update(mDoc.ref, { roomReleased: released, updatedAt: serverTimestamp() });
      });
      await batch.commit();
    }
    await appendAdminLog({
      action: released ? 'Released Room Credentials' : 'Updated Room Credentials',
      category: 'Room',
      target: tournamentName,
      details: `Room ID ${roomId || 'Unassigned'} (${released ? 'Released' : 'Locked'})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchReleasedRoomForParticipant(
  tournamentId: string
): Promise<{ roomId: string; roomPassword: string; released: boolean } | null> {
  const path = `${FIRESTORE_COLLECTIONS.rooms}/${tournamentId}`;
  try {
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.rooms, tournamentId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      roomId: String(data.roomId || ''),
      roomPassword: String(data.roomPassword || ''),
      released: Boolean(data.released),
    };
  } catch {
    return null;
  }
}

export async function submitRegistrationInFirestore(input: {
  tournament: Tournament;
  applicantName: string;
  freeFireUid: string;
  contactEmail: string;
  rosterSummary: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google to register for Free Fire tournaments.');
  }
  const cleanUid = input.freeFireUid.replace(/\D/g, '');
  if (cleanUid.length < 5 || cleanUid.length > 20) {
    throw new Error('Free Fire UID must contain 5 to 20 numeric digits.');
  }

  // Deterministic document ID prevents duplicate registrations at both client & Firestore rule layers
  const deterministicId = `${input.tournament.id}_${user.uid}`;
  const path = `${FIRESTORE_COLLECTIONS.registrations}/${deterministicId}`;

  try {
    const existingSnap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.registrations, deterministicId));
    if (existingSnap.exists()) {
      throw new Error('You have already registered for this tournament. Duplicate registrations are not allowed.');
    }

    await setDoc(doc(db, FIRESTORE_COLLECTIONS.registrations, deterministicId), {
      tournamentId: input.tournament.id,
      tournamentName: input.tournament.name.slice(0, 120),
      userId: user.uid,
      format: input.tournament.format,
      applicantName: input.applicantName.trim().slice(0, 80),
      freeFireUid: cleanUid,
      contactEmail: (input.contactEmail.trim() || user.email || '').slice(0, 120),
      rosterSummary: (input.rosterSummary.trim() || `${input.tournament.format} Roster`).slice(0, 300),
      status: 'Pending',
      submittedAt: serverTimestamp(),
    });

    // Ensure player profile exists in /users/{uid}
    await upsertPlayerProfile(user, input.applicantName, cleanUid);
  } catch (error) {
    if (error instanceof Error && error.message.includes('already registered')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRegistrationStatusInFirestore(
  req: RegistrationRequest,
  newStatus: RegistrationRequest['status']
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.registrations}/${req.id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.registrations, req.id), {
      status: newStatus,
    });
    const wasApproved = req.status === 'Approved';
    const willApprove = newStatus === 'Approved';
    const delta = !wasApproved && willApprove ? 1 : wasApproved && !willApprove ? -1 : 0;
    if (delta !== 0) {
      await updateDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, req.tournamentId), {
        registeredSlots: increment(delta),
        updatedAt: serverTimestamp(),
      });
    }
    await appendAdminLog({
      action: `${newStatus} Registration`,
      category: 'Player',
      target: `${req.applicantName} (${req.tournamentName})`,
      details: `Free Fire UID ${req.freeFireUid}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitSupportReportInFirestore(input: {
  playerIgn: string;
  freeFireUid: string;
  email: string;
  category: SupportReport['category'];
  subject: string;
  message: string;
}): Promise<SupportReport> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google to submit a verified support report.');
  }
  const cleanUid = input.freeFireUid.replace(/\D/g, '');
  if (cleanUid.length < 5 || cleanUid.length > 20) {
    throw new Error('Free Fire UID must contain 5 to 20 numeric digits.');
  }
  const id = makeSafeId('sup');
  const ticketCode = `EA-${Math.floor(5000 + Math.random() * 4900)}`;
  const path = `${FIRESTORE_COLLECTIONS.supportReports}/${id}`;

  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.supportReports, id), {
      ticketCode,
      userId: user.uid,
      playerIgn: input.playerIgn.trim().slice(0, 40),
      freeFireUid: cleanUid,
      email: (input.email.trim() || user.email || '').slice(0, 120),
      category: input.category,
      subject: input.subject.trim().slice(0, 140),
      message: input.message.trim().slice(0, 2000),
      status: 'Open',
      adminNote: '',
      createdAt: serverTimestamp(),
    });
    return {
      id,
      ticketCode,
      playerIgn: input.playerIgn.trim(),
      freeFireUid: cleanUid,
      email: input.email.trim(),
      category: input.category,
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: 'Open',
      adminNote: '',
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSupportReportInFirestore(
  id: string,
  ticketCode: string,
  status: SupportReport['status'],
  adminNote: string
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.supportReports}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.supportReports, id), {
      status,
      adminNote: adminNote.slice(0, 1000),
    });
    await appendAdminLog({
      action: `Updated Support Ticket (${status})`,
      category: 'Support',
      target: ticketCode,
      details: adminNote || 'Status updated.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updatePlayerStatusInFirestore(id: string, ign: string, status: Player['status']): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.users}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.users, id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: `Player Status -> ${status}`,
      category: 'Player',
      target: ign || id,
      details: 'Updated player verification status.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTeamStatusInFirestore(id: string, name: string, status: Team['status']): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.teams}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.teams, id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: `Team Status -> ${status}`,
      category: 'Player',
      target: name || id,
      details: 'Updated team verification status.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createMatchInFirestore(input: Omit<MatchSchedule, 'id'>): Promise<void> {
  const id = makeSafeId('mch');
  const path = `${FIRESTORE_COLLECTIONS.matches}/${id}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.matches, id), {
      tournamentId: input.tournamentId,
      tournamentName: input.tournamentName.slice(0, 120),
      roundLabel: input.roundLabel.slice(0, 80),
      format: input.format,
      map: input.map,
      gameMode: input.gameMode,
      scheduledDate: input.scheduledDate.slice(0, 20),
      scheduledTime: input.scheduledTime.slice(0, 16),
      status: input.status,
      roomReleased: Boolean(input.roomReleased),
      registeredCount: Number(input.registeredCount || 0),
      maxCount: Math.max(2, Math.min(100, Number(input.maxCount || 12))),
      ...(input.broadcastLabel ? { broadcastLabel: input.broadcastLabel.slice(0, 160) } : {}),
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: 'Scheduled Match',
      category: 'Tournament',
      target: `${input.tournamentName} — ${input.roundLabel}`,
      details: `${input.scheduledDate} ${input.scheduledTime} · ${input.map}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMatchStatusInFirestore(id: string, label: string, status: MatchSchedule['status']): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.matches}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.matches, id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: `Match Status -> ${status}`,
      category: 'Tournament',
      target: label || id,
      details: `Transitioned lobby to ${status}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMatchInFirestore(
  id: string,
  updates: Partial<Pick<MatchSchedule, 'roundLabel' | 'scheduledDate' | 'scheduledTime' | 'map' | 'status' | 'roomReleased' | 'broadcastLabel'>>
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.matches}/${id}`;
  const allowed: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.roundLabel !== undefined) allowed.roundLabel = updates.roundLabel.trim().slice(0, 80);
  if (updates.scheduledDate !== undefined) allowed.scheduledDate = updates.scheduledDate.slice(0, 20);
  if (updates.scheduledTime !== undefined) allowed.scheduledTime = updates.scheduledTime.slice(0, 16);
  if (updates.map !== undefined) allowed.map = updates.map;
  if (updates.status !== undefined) allowed.status = updates.status;
  if (updates.roomReleased !== undefined) allowed.roomReleased = Boolean(updates.roomReleased);
  if (updates.broadcastLabel !== undefined) allowed.broadcastLabel = updates.broadcastLabel.trim().slice(0, 160);
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.matches, id), allowed);
    await appendAdminLog({
      action: 'Updated Match Schedule',
      category: 'Tournament',
      target: updates.roundLabel || id,
      details: `Updated: ${Object.keys(updates).join(', ')}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMatchInFirestore(id: string, label: string): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.matches}/${id}`;
  try {
    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.matches, id));
    await appendAdminLog({
      action: 'Deleted Match',
      category: 'Tournament',
      target: label || id,
      details: 'Removed scheduled match lobby from Firestore.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function makeDeterministicSlug(raw: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return slug || 'competitor';
}

/**
 * Automatically aggregates all verified & published tournament results into
 * the /leaderboard collection (both player rankings from Solo results and
 * squad/duo team rankings from Duo/Squad results). Idempotent: recalculates
 * deterministic lb-auto-* entries cleanly without double-counting.
 */
export async function syncLeaderboardFromPublishedResultsInFirestore(): Promise<number> {
  const path = FIRESTORE_COLLECTIONS.leaderboard;
  try {
    const resSnap = await getDocs(
      query(
        collection(db, FIRESTORE_COLLECTIONS.results),
        where('publicationStatus', '==', 'Published'),
        limit(50)
      )
    );

    const playerAgg = new Map<
      string,
      {
        displayName: string;
        freeFireUid: string;
        teamTag: string;
        matches: number;
        booyahs: number;
        kills: number;
        placementPoints: number;
        totalPoints: number;
      }
    >();

    const squadAgg = new Map<
      string,
      {
        displayName: string;
        teamTag: string;
        captainIgn: string;
        matches: number;
        booyahs: number;
        kills: number;
        placementPoints: number;
        totalPoints: number;
      }
    >();

    for (const d of resSnap.docs) {
      const data = d.data();
      const format = String(data.format || 'Squad');
      const standings = Array.isArray(data.standings) ? data.standings : [];
      const mvpIgn = String(data.mvpIgn || '').trim();

      for (const row of standings) {
        const name = String(row.participantName || '').trim();
        if (name.length < 2) continue;
        const key = makeDeterministicSlug(name);
        const uidOrTag = String(row.uidOrTag || '').replace(/[[\]]/g, '').trim();
        const kills = Math.max(0, Number(row.kills || 0));
        const placementPoints = Math.max(0, Number(row.placementPoints || 0));
        const totalPoints = Math.max(0, Number(row.totalPoints || 0));
        const booyah = Boolean(row.booyah || Number(row.rank) === 1);

        if (format === 'Solo') {
          const prev = playerAgg.get(key) || {
            displayName: name.slice(0, 64),
            freeFireUid: /^\d{5,20}$/.test(uidOrTag) ? uidOrTag : '',
            teamTag: !/^\d{5,20}$/.test(uidOrTag) ? uidOrTag.slice(0, 12) : 'SOLO',
            matches: 0,
            booyahs: 0,
            kills: 0,
            placementPoints: 0,
            totalPoints: 0,
          };
          prev.matches += 1;
          prev.booyahs += booyah ? 1 : 0;
          prev.kills += kills;
          prev.placementPoints += placementPoints;
          prev.totalPoints += totalPoints;
          playerAgg.set(key, prev);
        } else {
          const prev = squadAgg.get(key) || {
            displayName: name.slice(0, 64),
            teamTag: (uidOrTag || name.slice(0, 3).toUpperCase()).slice(0, 12),
            captainIgn: (booyah && mvpIgn ? mvpIgn : 'Verified Captain').slice(0, 40),
            matches: 0,
            booyahs: 0,
            kills: 0,
            placementPoints: 0,
            totalPoints: 0,
          };
          prev.matches += 1;
          prev.booyahs += booyah ? 1 : 0;
          prev.kills += kills;
          prev.placementPoints += placementPoints;
          prev.totalPoints += totalPoints;
          squadAgg.set(key, prev);
        }
      }
    }

    const sortedPlayers = Array.from(playerAgg.entries()).sort(
      (a, b) => b[1].totalPoints - a[1].totalPoints || b[1].kills - a[1].kills
    );
    const sortedSquads = Array.from(squadAgg.entries()).sort(
      (a, b) => b[1].totalPoints - a[1].totalPoints || b[1].kills - a[1].kills
    );

    const batch = writeBatch(db);
    let writes = 0;

    sortedPlayers.forEach(([slug, entry], idx) => {
      const docId = `lb-auto-player-${slug}`;
      batch.set(doc(db, FIRESTORE_COLLECTIONS.leaderboard, docId), {
        entryType: 'player',
        rank: idx + 1,
        displayName: entry.displayName,
        freeFireUid: entry.freeFireUid.slice(0, 20),
        teamTag: entry.teamTag.slice(0, 12),
        region: 'South Asia',
        matches: entry.matches,
        booyahs: entry.booyahs,
        kills: entry.kills,
        placementPoints: entry.placementPoints,
        totalPoints: entry.totalPoints,
        visible: true,
        updatedAt: serverTimestamp(),
      });
      writes += 1;
    });

    sortedSquads.forEach(([slug, entry], idx) => {
      const docId = `lb-auto-squad-${slug}`;
      batch.set(doc(db, FIRESTORE_COLLECTIONS.leaderboard, docId), {
        entryType: 'squad',
        rank: idx + 1,
        displayName: entry.displayName,
        teamTag: entry.teamTag.slice(0, 12),
        captainIgn: entry.captainIgn.slice(0, 40),
        matches: entry.matches,
        booyahs: entry.booyahs,
        kills: entry.kills,
        placementPoints: entry.placementPoints,
        totalPoints: entry.totalPoints,
        visible: true,
        updatedAt: serverTimestamp(),
      });
      writes += 1;
    });

    if (writes > 0) {
      await batch.commit();
      await appendAdminLog({
        action: 'Synced Leaderboard from Verified Results',
        category: 'Result',
        target: `${sortedPlayers.length} Players · ${sortedSquads.length} Teams`,
        details: `Automatically recalculated ${writes} ranking entries from ${resSnap.size} published tournament results.`,
      });
    }
    return writes;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveResultInFirestore(
  input: Omit<TournamentResult, 'id' | 'updatedAt'> & { id?: string }
): Promise<void> {
  const id = input.id || makeSafeId('res');
  const path = `${FIRESTORE_COLLECTIONS.results}/${id}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.results, id), {
      tournamentId: input.tournamentId,
      tournamentName: input.tournamentName.slice(0, 120),
      format: input.format,
      map: input.map,
      gameMode: input.gameMode,
      scoringMode: input.scoringMode || 'Automatic',
      completedDate: input.completedDate.slice(0, 20),
      championName: input.championName.slice(0, 80),
      runnerUpName: input.runnerUpName.slice(0, 80),
      mvpIgn: input.mvpIgn.slice(0, 40),
      mvpKills: Math.max(0, Number(input.mvpKills || 0)),
      publicationStatus: input.publicationStatus,
      standings: input.standings.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, input.tournamentId), {
      resultPublicationStatus: input.publicationStatus,
      ...(input.publicationStatus === 'Published' ? { status: 'Completed' } : {}),
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: 'Saved Tournament Results',
      category: 'Result',
      target: input.tournamentName,
      details: `Champion: ${input.championName} (${input.scoringMode} Scoring · ${input.publicationStatus})`,
    });
    if (input.publicationStatus === 'Published') {
      await syncLeaderboardFromPublishedResultsInFirestore();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateResultPublicationInFirestore(
  res: TournamentResult,
  publicationStatus: ResultPublicationStatus
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.results}/${res.id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.results, res.id), {
      publicationStatus,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.tournaments, res.tournamentId), {
      resultPublicationStatus: publicationStatus,
      ...(publicationStatus === 'Published' ? { status: 'Completed' } : {}),
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: `Result Publication -> ${publicationStatus}`,
      category: 'Result',
      target: res.tournamentName,
      details: 'Updated public standings visibility.',
    });
    if (publicationStatus === 'Published') {
      await syncLeaderboardFromPublishedResultsInFirestore();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adjustLeaderboardInFirestore(id: string, newTotalPoints: number): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.leaderboard}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.leaderboard, id), {
      totalPoints: Math.max(0, newTotalPoints),
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: 'Adjusted Leaderboard Points',
      category: 'Result',
      target: id,
      details: `New total points: ${Math.max(0, newTotalPoints)}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleLeaderboardVisInFirestore(id: string, visible: boolean): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.leaderboard}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.leaderboard, id), {
      visible,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createAnnouncementInFirestore(input: Omit<Announcement, 'id' | 'createdAt'>): Promise<void> {
  const id = makeSafeId('ann');
  const path = `${FIRESTORE_COLLECTIONS.announcements}/${id}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.announcements, id), {
      title: input.title.trim().slice(0, 140),
      message: input.message.trim().slice(0, 1000),
      category: input.category,
      pinned: Boolean(input.pinned),
      published: Boolean(input.published),
      createdAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: 'Published Announcement',
      category: 'System',
      target: input.title,
      details: input.category,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAnnouncementInFirestore(
  id: string,
  updates: Partial<Pick<Announcement, 'title' | 'message' | 'category' | 'pinned' | 'published'>>
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.announcements}/${id}`;
  const allowed: Record<string, unknown> = {};
  if (updates.title !== undefined) allowed.title = updates.title.trim().slice(0, 140);
  if (updates.message !== undefined) allowed.message = updates.message.trim().slice(0, 1000);
  if (updates.category !== undefined) allowed.category = updates.category;
  if (updates.pinned !== undefined) allowed.pinned = Boolean(updates.pinned);
  if (updates.published !== undefined) allowed.published = Boolean(updates.published);
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.announcements, id), allowed);
    await appendAdminLog({
      action: 'Updated Announcement',
      category: 'System',
      target: updates.title || id,
      details: `Updated announcement fields: ${Object.keys(allowed).join(', ')}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleAnnouncementInFirestore(
  id: string,
  field: 'published' | 'pinned',
  newValue: boolean
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.announcements}/${id}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.announcements, id), {
      [field]: newValue,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAnnouncementInFirestore(id: string): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.announcements}/${id}`;
  try {
    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.announcements, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createNotificationInFirestore(
  input: Omit<NotificationItem, 'id' | 'sentAt' | 'status'>
): Promise<void> {
  const id = makeSafeId('ntf');
  const path = `${FIRESTORE_COLLECTIONS.notifications}/${id}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.notifications, id), {
      title: input.title.trim().slice(0, 120),
      body: input.body.trim().slice(0, 500),
      audience: input.audience,
      channel: input.channel,
      status: 'Sent',
      recipientCount: Math.max(0, Number(input.recipientCount || 0)),
      sentAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: 'Dispatched Notification',
      category: 'System',
      target: input.title,
      details: `${input.audience} via ${input.channel}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveAppSettingInFirestore(
  section: 'website' | 'app' | 'platform',
  payload: WebsiteConfig | AppConfig | PlatformSettings
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.appSettings}/${section}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.appSettings, section), {
      section,
      payload,
      updatedAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: `Updated ${section} configuration`,
      category: 'System',
      target: `app_settings/${section}`,
      details: 'Persisted live platform settings to Firestore.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addAdminUserInFirestore(input: {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'moderator';
}): Promise<void> {
  const cleanUid = input.uid.trim();
  const path = `${FIRESTORE_COLLECTIONS.adminUsers}/${cleanUid}`;
  try {
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.adminUsers, cleanUid), {
      uid: cleanUid,
      email: input.email.trim().slice(0, 120),
      displayName: input.displayName.trim().slice(0, 80),
      role: input.role,
      active: true,
      createdAt: serverTimestamp(),
    });
    await appendAdminLog({
      action: 'Added Admin User',
      category: 'System',
      target: input.email,
      details: `Role: ${input.role}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAdminUserActiveInFirestore(
  uid: string,
  active: boolean,
  email: string
): Promise<void> {
  const path = `${FIRESTORE_COLLECTIONS.adminUsers}/${uid}`;
  try {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.adminUsers, uid), {
      active,
    });
    await appendAdminLog({
      action: active ? 'Activated Admin User' : 'Revoked Admin Access',
      category: 'System',
      target: email || uid,
      details: `Admin status set to ${active ? 'Active' : 'Disabled'}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Explicit admin-triggered demo seeder (strictly <= 10 starter documents total per Quota Efficiency rules).
 * Never runs automatically on mount.
 */
export async function seedStarterDataToFirestore(): Promise<number> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in as an authorized administrator first.');

  // Guard against double-seeding
  const existing = await getDocs(query(collection(db, FIRESTORE_COLLECTIONS.tournaments), limit(1)));
  if (!existing.empty) {
    throw new Error('Firestore already contains tournaments. Seeding is disabled to protect live data.');
  }

  const batch = writeBatch(db);
  let count = 0;

  // 3 starter tournaments (Solo, Duo, Squad)
  for (const t of [INITIAL_SAMPLE_DATA.tournaments[0], INITIAL_SAMPLE_DATA.tournaments[1], INITIAL_SAMPLE_DATA.tournaments[3]]) {
    batch.set(doc(db, FIRESTORE_COLLECTIONS.tournaments, t.id), {
      name: t.name,
      bannerUrl: t.bannerUrl,
      description: t.description,
      format: t.format,
      map: t.map,
      gameMode: t.gameMode,
      scoringMode: t.scoringMode,
      date: t.date,
      startTime: t.startTime,
      registrationDeadline: t.registrationDeadline,
      maxSlots: t.maxSlots,
      registeredSlots: t.registeredSlots,
      rules: t.rules,
      status: t.status,
      roomReleased: t.roomReleased,
      resultPublicationStatus: t.resultPublicationStatus,
      featured: Boolean(t.featured),
      honors: t.honors,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  // 1 starter match
  const m0 = INITIAL_SAMPLE_DATA.matches[0];
  batch.set(doc(db, FIRESTORE_COLLECTIONS.matches, m0.id), {
    tournamentId: m0.tournamentId,
    tournamentName: m0.tournamentName,
    roundLabel: m0.roundLabel,
    format: m0.format,
    map: m0.map,
    gameMode: m0.gameMode,
    scheduledDate: m0.scheduledDate,
    scheduledTime: m0.scheduledTime,
    status: m0.status,
    roomReleased: m0.roomReleased,
    registeredCount: m0.registeredCount,
    maxCount: m0.maxCount,
    broadcastLabel: m0.broadcastLabel || '',
    updatedAt: serverTimestamp(),
  });
  count++;

  // 2 starter leaderboard entries (1 player + 1 squad)
  const p0 = INITIAL_SAMPLE_DATA.playerLeaderboard[0];
  batch.set(doc(db, FIRESTORE_COLLECTIONS.leaderboard, p0.id), {
    entryType: 'player',
    rank: 1,
    displayName: p0.ign,
    freeFireUid: p0.freeFireUid,
    teamTag: p0.teamTag,
    region: p0.region,
    matches: p0.matches,
    booyahs: p0.booyahs,
    kills: p0.kills,
    placementPoints: p0.placementPoints,
    totalPoints: p0.totalPoints,
    visible: true,
    updatedAt: serverTimestamp(),
  });
  count++;

  const s0 = INITIAL_SAMPLE_DATA.squadLeaderboard[0];
  batch.set(doc(db, FIRESTORE_COLLECTIONS.leaderboard, s0.id), {
    entryType: 'squad',
    rank: 1,
    displayName: s0.teamName,
    teamTag: s0.tag,
    captainIgn: s0.captainIgn,
    matches: s0.matches,
    booyahs: s0.booyahs,
    kills: s0.kills,
    totalPoints: s0.totalPoints,
    visible: true,
    updatedAt: serverTimestamp(),
  });
  count++;

  // 1 announcement
  const a0 = INITIAL_SAMPLE_DATA.announcements[0];
  batch.set(doc(db, FIRESTORE_COLLECTIONS.announcements, a0.id), {
    title: a0.title,
    message: a0.message,
    category: a0.category,
    pinned: a0.pinned,
    published: a0.published,
    createdAt: serverTimestamp(),
  });
  count++;

  // 3 app_settings docs (website, app, platform) -> total 10 docs!
  batch.set(doc(db, FIRESTORE_COLLECTIONS.appSettings, 'website'), {
    section: 'website',
    payload: INITIAL_SAMPLE_DATA.websiteConfig,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, FIRESTORE_COLLECTIONS.appSettings, 'app'), {
    section: 'app',
    payload: INITIAL_SAMPLE_DATA.appConfig,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, FIRESTORE_COLLECTIONS.appSettings, 'platform'), {
    section: 'platform',
    payload: INITIAL_SAMPLE_DATA.platformSettings,
    updatedAt: serverTimestamp(),
  });
  count += 3;

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
