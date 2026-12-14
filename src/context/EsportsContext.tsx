import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { INITIAL_SAMPLE_DATA, mergeAppConfig, mergeWebsiteConfig } from '../data/sampleData';
import {
  createSamplePreviewRepository,
  EMPTY_PRODUCTION_STORE,
} from '../services/dataRepository';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  testFirestoreConnection,
} from '../firebase/config';
import { getFriendlyFirebaseError } from '../firebase/errors';
import {
  addAdminUserInFirestore,
  adjustLeaderboardInFirestore,
  createAnnouncementInFirestore,
  createMatchInFirestore,
  createNotificationInFirestore,
  createTournamentInFirestore,
  deleteAnnouncementInFirestore,
  deleteMatchInFirestore,
  deleteTournamentInFirestore,
  fetchReleasedRoomForParticipant,
  saveAppSettingInFirestore,
  saveResultInFirestore,
  saveRoomInFirestore,
  seedStarterDataToFirestore,
  submitRegistrationInFirestore,
  submitSupportReportInFirestore,
  subscribePublicCollections,
  subscribeUserScopedCollections,
  syncLeaderboardFromPublishedResultsInFirestore,
  toggleAdminUserActiveInFirestore,
  toggleAnnouncementInFirestore,
  updateAnnouncementInFirestore,
  toggleLeaderboardVisInFirestore,
  updateMatchInFirestore,
  updateMatchStatusInFirestore,
  updatePlayerStatusInFirestore,
  updateRegistrationStatusInFirestore,
  updateResultPublicationInFirestore,
  updateSupportReportInFirestore,
  updateTeamStatusInFirestore,
  updateTournamentInFirestore,
  verifyIsAdminUser,
} from '../firebase/firestoreService';
import type {
  AdminActivityLog,
  Announcement,
  AppConfig,
  DataSourceMode,
  EsportsDataStore,
  FirebaseConnectionState,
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

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface AdminSession {
  authenticated: boolean;
  isAuthorizedAdmin: boolean;
  adminName: string;
  adminEmail: string;
  role: 'Super Admin' | 'Tournament Moderator' | 'Player';
}

interface EsportsContextValue {
  store: EsportsDataStore;
  loading: boolean;
  authReady: boolean;
  currentUser: User | null;
  dataSourceMode: DataSourceMode;
  dataSourceLabel: string;
  connectionState: FirebaseConnectionState;
  connectionMessage: string;
  adminSession: AdminSession;
  toasts: ToastMessage[];

  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  setDataSourceMode: (mode: DataSourceMode) => void;
  retestConnection: () => Promise<void>;

  // Authentication
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  loginDemoAdmin: (email: string, name: string) => void;
  logoutAdmin: () => Promise<void>;

  // Tournaments & Rooms
  createTournament: (
    input: Omit<Tournament, 'id' | 'createdAt' | 'updatedAt' | 'registeredSlots' | 'roomReleased'>
  ) => Promise<void>;
  updateTournament: (id: string, updates: Partial<Tournament>) => Promise<void>;
  deleteTournament: (id: string) => Promise<void>;
  updateRoomCredentials: (
    tournamentId: string,
    roomId: string,
    roomPassword: string,
    release: boolean
  ) => Promise<void>;
  fetchParticipantRoom: (
    tournamentId: string
  ) => Promise<{ roomId: string; roomPassword: string; released: boolean } | null>;
  hasUserRegistered: (tournamentId: string) => boolean;

  // Registrations & Support
  submitRegistration: (input: {
    tournamentId: string;
    applicantName: string;
    freeFireUid: string;
    contactEmail: string;
    rosterSummary: string;
  }) => Promise<boolean>;
  updateRegistrationStatus: (id: string, status: RegistrationRequest['status']) => Promise<void>;
  submitSupportReport: (input: {
    playerIgn: string;
    freeFireUid: string;
    email: string;
    category: SupportReport['category'];
    subject: string;
    message: string;
  }) => Promise<SupportReport | null>;
  updateSupportReport: (id: string, status: SupportReport['status'], adminNote: string) => Promise<void>;

  // Players, Teams, Matches
  updatePlayerStatus: (id: string, status: Player['status']) => Promise<void>;
  updateTeamStatus: (id: string, status: Team['status']) => Promise<void>;
  createMatch: (input: Omit<MatchSchedule, 'id'>) => Promise<void>;
  updateMatch: (
    id: string,
    updates: Partial<Pick<MatchSchedule, 'roundLabel' | 'scheduledDate' | 'scheduledTime' | 'map' | 'status' | 'roomReleased' | 'broadcastLabel'>>
  ) => Promise<void>;
  updateMatchStatus: (id: string, status: MatchSchedule['status']) => Promise<void>;
  deleteMatch: (id: string) => Promise<void>;

  // Results & Leaderboard
  saveTournamentResult: (result: Omit<TournamentResult, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  updateResultPublication: (resultId: string, publicationStatus: ResultPublicationStatus) => Promise<void>;
  syncLeaderboardFromResults: () => Promise<void>;
  adjustLeaderboardPoints: (type: 'player' | 'squad', id: string, deltaPoints: number) => Promise<void>;
  toggleLeaderboardVisibility: (type: 'player' | 'squad', id: string) => Promise<void>;

  // Announcements, Notifications, Configs, Admin Users
  createAnnouncement: (input: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void>;
  updateAnnouncement: (
    id: string,
    updates: Partial<Pick<Announcement, 'title' | 'message' | 'category' | 'pinned' | 'published'>>
  ) => Promise<void>;
  toggleAnnouncement: (id: string, field: 'published' | 'pinned') => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  sendNotification: (input: Omit<NotificationItem, 'id' | 'sentAt' | 'status'>) => Promise<void>;
  updateWebsiteConfig: (updates: Partial<WebsiteConfig>) => Promise<void>;
  updateAppConfig: (updates: Partial<AppConfig>) => Promise<void>;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => Promise<void>;
  addAdminUser: (input: {
    uid: string;
    email: string;
    displayName: string;
    role: 'super_admin' | 'moderator';
  }) => Promise<void>;
  toggleAdminUserActive: (uid: string, active: boolean) => Promise<void>;
  seedFirestoreWithStarterData: () => Promise<void>;
  resetPreviewData: () => Promise<void>;
}

const EsportsContext = createContext<EsportsContextValue | null>(null);

const MODE_STORAGE_KEY = 'esports_arena_data_mode_v1';
const DEMO_ADMIN_KEY = 'esports_arena_demo_admin_v1';

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function EsportsProvider({ children }: { children: React.ReactNode }) {
  const sampleRepo = useMemo(() => createSamplePreviewRepository(), []);
  const firebaseReady = isFirebaseConfigured();

  const [dataSourceMode, setDataSourceModeState] = useState<DataSourceMode>(() => {
    try {
      const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === 'sample_preview' || saved === 'firebase_firestore') {
        return saved;
      }
    } catch {
      // ignore
    }
    return firebaseReady ? 'firebase_firestore' : 'sample_preview';
  });

  const [liveStore, setLiveStore] = useState<EsportsDataStore>(EMPTY_PRODUCTION_STORE);
  const [sampleStore, setSampleStore] = useState<EsportsDataStore>(INITIAL_SAMPLE_DATA);
  const [roomMap, setRoomMap] = useState<Record<string, { roomId: string; roomPassword: string; released: boolean }>>({});
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [verifiedAdminRole, setVerifiedAdminRole] = useState<{
    isAdmin: boolean;
    role: 'super_admin' | 'moderator' | 'player';
  }>({ isAdmin: false, role: 'player' });

  const [connectionState, setConnectionState] = useState<FirebaseConnectionState>('checking');
  const [connectionMessage, setConnectionMessage] = useState('Testing connection to Cloud Firestore...');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [demoAdmin, setDemoAdmin] = useState<{ authenticated: boolean; name: string; email: string }>(() => {
    try {
      const raw = window.sessionStorage.getItem(DEMO_ADMIN_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { authenticated: false, name: 'Tournament Director', email: 'director@esportsarena.gg' };
  });

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = makeLocalId('toast');
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setDataSourceMode = useCallback(
    (mode: DataSourceMode) => {
      setDataSourceModeState(mode);
      try {
        window.localStorage.setItem(MODE_STORAGE_KEY, mode);
      } catch {
        // ignore
      }
      pushToast({
        title: mode === 'firebase_firestore' ? 'Switched to Live Cloud Firestore' : 'Switched to Local Demo Preview',
        description:
          mode === 'firebase_firestore'
            ? 'All reads and writes now target your provisioned Firebase database.'
            : 'Using isolated sample data in browser storage only.',
        tone: 'info',
      });
    },
    [pushToast]
  );

  // 1. Mandatory Startup Connectivity Test
  const retestConnection = useCallback(async () => {
    setConnectionState('checking');
    const result = await testFirestoreConnection();
    setConnectionState(result.state);
    setConnectionMessage(result.message);
  }, []);

  useEffect(() => {
    void retestConnection();
  }, [retestConnection]);

  // 2. Load isolated sample preview data
  useEffect(() => {
    let active = true;
    sampleRepo.loadInitialStore().then((loaded) => {
      if (active) setSampleStore(loaded);
    });
    return () => {
      active = false;
    };
  }, [sampleRepo]);

  // 3. Firebase Auth Readiness Gate & RBAC Verification
  useEffect(() => {
    if (!firebaseReady) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const rbac = await verifyIsAdminUser(user);
        setVerifiedAdminRole(rbac);
      } else {
        setVerifiedAdminRole({ isAdmin: false, role: 'player' });
      }
      setAuthReady(true);
    });
    return unsub;
  }, [firebaseReady]);

  // 4. Real-Time Public Firestore Subscriptions (Live Mode)
  useEffect(() => {
    if (dataSourceMode !== 'firebase_firestore' || !authReady) {
      if (dataSourceMode === 'sample_preview') setLoading(false);
      return;
    }

    setLoading(true);
    let receivedFirstBatch = false;

    const unsubPublic = subscribePublicCollections(
      {
        onTournaments: (items) => {
          setLiveStore((prev) => ({ ...prev, tournaments: items }));
          if (!receivedFirstBatch) {
            receivedFirstBatch = true;
            setLoading(false);
          }
        },
        onMatches: (items) => setLiveStore((prev) => ({ ...prev, matches: items })),
        onResults: (items) => setLiveStore((prev) => ({ ...prev, results: items })),
        onLeaderboard: (players, squads) =>
          setLiveStore((prev) => ({ ...prev, playerLeaderboard: players, squadLeaderboard: squads })),
        onAnnouncements: (items) => setLiveStore((prev) => ({ ...prev, announcements: items })),
        onTeams: (items) => setLiveStore((prev) => ({ ...prev, teams: items })),
        onSettings: (settings) =>
          setLiveStore((prev) => ({
            ...prev,
            websiteConfig: settings.website ? mergeWebsiteConfig(settings.website) : prev.websiteConfig,
            appConfig: settings.app ? mergeAppConfig(settings.app) : prev.appConfig,
            platformSettings: settings.platform ?? prev.platformSettings,
          })),
        onError: (err, path) => {
          console.error(`Firestore listener error on ${path}:`, err);
          setLoading(false);
          pushToast({
            title: `Sync error (${path})`,
            description: getFriendlyFirebaseError(err),
            tone: 'error',
          });
        },
      },
      verifiedAdminRole.isAdmin
    );

    const fallbackTimer = window.setTimeout(() => setLoading(false), 2500);
    return () => {
      window.clearTimeout(fallbackTimer);
      unsubPublic();
    };
  }, [dataSourceMode, authReady, verifiedAdminRole.isAdmin, pushToast]);

  // 5. Real-Time Authenticated & Admin-Scoped Firestore Subscriptions
  useEffect(() => {
    if (dataSourceMode !== 'firebase_firestore' || !authReady || !currentUser) {
      setLiveStore((prev) => ({
        ...prev,
        registrations: [],
        supportReports: [],
        players: [],
        notifications: [],
        adminLogs: [],
        adminUsers: [],
      }));
      setRoomMap({});
      return;
    }

    const unsubScoped = subscribeUserScopedCollections(currentUser, verifiedAdminRole.isAdmin, {
      onRegistrations: (items) => setLiveStore((prev) => ({ ...prev, registrations: items })),
      onSupportReports: (items) => setLiveStore((prev) => ({ ...prev, supportReports: items })),
      onPlayers: (items) => setLiveStore((prev) => ({ ...prev, players: items })),
      onRooms: (map) => setRoomMap(map),
      onNotifications: (items) => setLiveStore((prev) => ({ ...prev, notifications: items })),
      onAdminLogs: (items) => setLiveStore((prev) => ({ ...prev, adminLogs: items })),
      onAdminUsers: (items) => setLiveStore((prev) => ({ ...prev, adminUsers: items })),
      onError: (err, path) => {
        console.error(`Scoped Firestore listener error on ${path}:`, err);
      },
    });

    return unsubScoped;
  }, [dataSourceMode, authReady, currentUser, verifiedAdminRole.isAdmin]);

  // Merge room credentials into liveStore tournaments for admins seamlessly
  const activeStore: EsportsDataStore = useMemo(() => {
    if (dataSourceMode === 'sample_preview') {
      return sampleStore;
    }
    return {
      ...liveStore,
      tournaments: liveStore.tournaments.map((t) => {
        const rm = roomMap[t.id];
        return rm ? { ...t, roomId: rm.roomId, roomPassword: rm.roomPassword, roomReleased: rm.released } : t;
      }),
      matches: liveStore.matches.map((m) => {
        const rm = roomMap[m.tournamentId];
        return rm ? { ...m, roomId: rm.roomId, roomPassword: rm.roomPassword, roomReleased: rm.released } : m;
      }),
    };
  }, [dataSourceMode, sampleStore, liveStore, roomMap]);

  const adminSession: AdminSession = useMemo(() => {
    if (dataSourceMode === 'sample_preview') {
      return {
        authenticated: demoAdmin.authenticated,
        isAuthorizedAdmin: demoAdmin.authenticated,
        adminName: demoAdmin.name,
        adminEmail: demoAdmin.email,
        role: 'Super Admin',
      };
    }
    return {
      authenticated: Boolean(currentUser),
      isAuthorizedAdmin: Boolean(currentUser && verifiedAdminRole.isAdmin),
      adminName: currentUser?.displayName || currentUser?.email || 'Administrator',
      adminEmail: currentUser?.email || '',
      role:
        verifiedAdminRole.role === 'super_admin'
          ? 'Super Admin'
          : verifiedAdminRole.role === 'moderator'
          ? 'Tournament Moderator'
          : 'Player',
    };
  }, [dataSourceMode, demoAdmin, currentUser, verifiedAdminRole]);

  // Helper for local sample preview mutations
  const persistSample = useCallback(
    (
      updater: (prev: EsportsDataStore) => EsportsDataStore,
      logEntry?: Omit<AdminActivityLog, 'id' | 'timestamp' | 'adminName'>
    ) => {
      setSampleStore((prev) => {
        const next = updater(prev);
        const withLog: EsportsDataStore = logEntry
          ? {
              ...next,
              adminLogs: [
                {
                  id: makeLocalId('log'),
                  timestamp: new Date().toISOString(),
                  adminName: demoAdmin.name || 'Admin',
                  ...logEntry,
                },
                ...next.adminLogs,
              ],
            }
          : next;
        void sampleRepo.saveStoreSnapshot(withLog);
        return withLog;
      });
    },
    [demoAdmin.name, sampleRepo]
  );

  // =========================================================================
  // AUTH ACTIONS
  // =========================================================================

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const rbac = await verifyIsAdminUser(cred.user);
      setVerifiedAdminRole(rbac);
      pushToast({
        title: 'Signed in with Google',
        description: `${cred.user.displayName || cred.user.email} (${rbac.isAdmin ? 'Admin' : 'Player'})`,
        tone: 'success',
      });
      return cred.user;
    } catch (error) {
      pushToast({
        title: 'Google Sign-In failed',
        description: getFriendlyFirebaseError(error),
        tone: 'error',
      });
      return null;
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      setVerifiedAdminRole({ isAdmin: false, role: 'player' });
      pushToast({ title: 'Signed out', tone: 'info' });
    } catch (error) {
      pushToast({ title: 'Sign-out error', description: getFriendlyFirebaseError(error), tone: 'error' });
    }
  }, [pushToast]);

  const loginDemoAdmin = useCallback(
    (email: string, name: string) => {
      const next = { authenticated: true, email: email.trim() || 'director@esportsarena.gg', name: name.trim() || 'Tournament Director' };
      setDemoAdmin(next);
      try {
        window.sessionStorage.setItem(DEMO_ADMIN_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      pushToast({ title: 'Demo admin session active', description: 'Changes are stored in local demo preview only.', tone: 'info' });
    },
    [pushToast]
  );

  const logoutAdmin = useCallback(async () => {
    if (dataSourceMode === 'firebase_firestore') {
      await signOutUser();
    } else {
      setDemoAdmin({ authenticated: false, name: 'Tournament Director', email: 'director@esportsarena.gg' });
      try {
        window.sessionStorage.removeItem(DEMO_ADMIN_KEY);
      } catch {
        // ignore
      }
      pushToast({ title: 'Signed out of demo admin console', tone: 'info' });
    }
  }, [dataSourceMode, signOutUser, pushToast]);

  // =========================================================================
  // DOMAIN MUTATIONS (Live Firestore vs Local Sample Preview)
  // =========================================================================

  const createTournament: EsportsContextValue['createTournament'] = useCallback(
    async (input) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await createTournamentInFirestore(input);
          pushToast({ title: 'Tournament published to Firestore', description: input.name, tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Failed to create tournament', description: getFriendlyFirebaseError(err), tone: 'error' });
          throw err;
        }
        return;
      }
      const now = new Date().toISOString();
      const created: Tournament = {
        ...input,
        id: makeLocalId('trn'),
        registeredSlots: 0,
        roomReleased: Boolean(input.roomId && input.roomPassword && input.status === 'Live'),
        createdAt: now,
        updatedAt: now,
      };
      persistSample((prev) => ({ ...prev, tournaments: [created, ...prev.tournaments] }), {
        action: 'Created Tournament',
        category: 'Tournament',
        target: created.name,
        details: `${created.format} · ${created.map} · ${created.scoringMode} Scoring`,
      });
      pushToast({ title: 'Tournament created (Demo Mode)', description: created.name, tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const updateTournament = useCallback(
    async (id: string, updates: Partial<Tournament>) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateTournamentInFirestore(id, updates);
          pushToast({ title: 'Tournament updated in Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => ({
          ...prev,
          tournaments: prev.tournaments.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
          ),
        }),
        { action: 'Updated Tournament', category: 'Tournament', target: updates.name || id, details: 'Updated fields.' }
      );
      pushToast({ title: 'Tournament updated', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const deleteTournament = useCallback(
    async (id: string) => {
      const target = activeStore.tournaments.find((t) => t.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await deleteTournamentInFirestore(id, target?.name || id);
          pushToast({ title: 'Tournament deleted from Firestore', tone: 'warning' });
        } catch (err) {
          pushToast({ title: 'Delete failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, tournaments: prev.tournaments.filter((t) => t.id !== id) }), {
        action: 'Deleted Tournament',
        category: 'Tournament',
        target: target?.name || id,
        details: 'Removed from demo store.',
      });
      pushToast({ title: 'Tournament deleted', tone: 'warning' });
    },
    [activeStore.tournaments, dataSourceMode, persistSample, pushToast]
  );

  const updateRoomCredentials = useCallback(
    async (tournamentId: string, roomId: string, roomPassword: string, release: boolean) => {
      const target = activeStore.tournaments.find((t) => t.id === tournamentId);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await saveRoomInFirestore(tournamentId, target?.name || tournamentId, roomId, roomPassword, release);
          pushToast({
            title: release ? 'Room credentials released' : 'Room credentials saved',
            description: target?.name,
            tone: 'success',
          });
        } catch (err) {
          pushToast({ title: 'Room update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => ({
          ...prev,
          tournaments: prev.tournaments.map((t) =>
            t.id === tournamentId ? { ...t, roomId, roomPassword, roomReleased: release } : t
          ),
          matches: prev.matches.map((m) =>
            m.tournamentId === tournamentId ? { ...m, roomId, roomPassword, roomReleased: release } : m
          ),
        }),
        {
          action: release ? 'Released Room Credentials' : 'Updated Room Credentials',
          category: 'Room',
          target: target?.name || tournamentId,
          details: `Room ID ${roomId || 'Unassigned'}`,
        }
      );
      pushToast({ title: release ? 'Room released' : 'Room saved', tone: 'success' });
    },
    [activeStore.tournaments, dataSourceMode, persistSample, pushToast]
  );

  const fetchParticipantRoom = useCallback(
    async (tournamentId: string) => {
      if (dataSourceMode === 'sample_preview') {
        const t = sampleStore.tournaments.find((x) => x.id === tournamentId);
        return t ? { roomId: t.roomId, roomPassword: t.roomPassword, released: t.roomReleased } : null;
      }
      if (!currentUser) return null;
      if (verifiedAdminRole.isAdmin && roomMap[tournamentId]) {
        return roomMap[tournamentId];
      }
      return fetchReleasedRoomForParticipant(tournamentId);
    },
    [dataSourceMode, sampleStore.tournaments, currentUser, verifiedAdminRole.isAdmin, roomMap]
  );

  const hasUserRegistered = useCallback(
    (tournamentId: string): boolean => {
      if (dataSourceMode === 'firebase_firestore') {
        if (!currentUser) return false;
        return liveStore.registrations.some(
          (r) => r.tournamentId === tournamentId && r.userId === currentUser.uid
        );
      }
      return false;
    },
    [dataSourceMode, currentUser, liveStore.registrations]
  );

  const submitRegistration: EsportsContextValue['submitRegistration'] = useCallback(
    async (input) => {
      const target = activeStore.tournaments.find((t) => t.id === input.tournamentId);
      if (!target) return false;

      if (dataSourceMode === 'firebase_firestore') {
        try {
          await submitRegistrationInFirestore({
            tournament: target,
            applicantName: input.applicantName,
            freeFireUid: input.freeFireUid,
            contactEmail: input.contactEmail,
            rosterSummary: input.rosterSummary,
          });
          pushToast({
            title: 'Free registration saved to Firestore',
            description: `Your entry for ${target.name} is pending moderator approval.`,
            tone: 'success',
          });
          return true;
        } catch (err) {
          pushToast({
            title: 'Registration rejected',
            description: getFriendlyFirebaseError(err),
            tone: 'error',
          });
          return false;
        }
      }

      // Duplicate check in sample mode by UID + tournamentId
      const dup = sampleStore.registrations.some(
        (r) => r.tournamentId === target.id && r.freeFireUid === input.freeFireUid.trim()
      );
      if (dup) {
        pushToast({
          title: 'Duplicate registration blocked',
          description: 'This Free Fire UID is already registered for this tournament.',
          tone: 'warning',
        });
        return false;
      }

      const newReq: RegistrationRequest = {
        id: makeLocalId('reg'),
        tournamentId: target.id,
        tournamentName: target.name,
        format: target.format,
        applicantName: input.applicantName.trim(),
        freeFireUid: input.freeFireUid.trim(),
        contactEmail: input.contactEmail.trim(),
        rosterSummary: input.rosterSummary.trim() || `${target.format} Roster`,
        status: 'Pending',
        submittedAt: new Date().toISOString(),
      };
      persistSample((prev) => ({ ...prev, registrations: [newReq, ...prev.registrations] }));
      pushToast({ title: 'Free registration submitted (Demo Mode)', tone: 'success' });
      return true;
    },
    [activeStore.tournaments, dataSourceMode, sampleStore.registrations, persistSample, pushToast]
  );

  const updateRegistrationStatus = useCallback(
    async (id: string, status: RegistrationRequest['status']) => {
      const req = activeStore.registrations.find((r) => r.id === id);
      if (!req) return;
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateRegistrationStatusInFirestore(req, status);
          pushToast({ title: `Registration ${status.toLowerCase()}`, description: req.applicantName, tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Action failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => {
          const wasApproved = req.status === 'Approved';
          const willApprove = status === 'Approved';
          const delta = !wasApproved && willApprove ? 1 : wasApproved && !willApprove ? -1 : 0;
          return {
            ...prev,
            registrations: prev.registrations.map((r) => (r.id === id ? { ...r, status } : r)),
            tournaments: prev.tournaments.map((t) =>
              t.id === req.tournamentId
                ? { ...t, registeredSlots: Math.max(0, Math.min(t.maxSlots, t.registeredSlots + delta)) }
                : t
            ),
          };
        },
        { action: `${status} Registration`, category: 'Player', target: req.applicantName, details: `UID ${req.freeFireUid}` }
      );
      pushToast({ title: `Registration ${status.toLowerCase()}`, tone: 'success' });
    },
    [activeStore.registrations, dataSourceMode, persistSample, pushToast]
  );

  const submitSupportReport: EsportsContextValue['submitSupportReport'] = useCallback(
    async (input) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          const rep = await submitSupportReportInFirestore(input);
          pushToast({ title: `Ticket ${rep.ticketCode} logged in Firestore`, tone: 'success' });
          return rep;
        } catch (err) {
          pushToast({ title: 'Support submission failed', description: getFriendlyFirebaseError(err), tone: 'error' });
          return null;
        }
      }
      const report: SupportReport = {
        id: makeLocalId('sup'),
        ticketCode: `EA-${Math.floor(5000 + Math.random() * 4900)}`,
        playerIgn: input.playerIgn.trim(),
        freeFireUid: input.freeFireUid.trim(),
        email: input.email.trim(),
        category: input.category,
        subject: input.subject.trim(),
        message: input.message.trim(),
        status: 'Open',
        adminNote: '',
        createdAt: new Date().toISOString(),
      };
      persistSample((prev) => ({ ...prev, supportReports: [report, ...prev.supportReports] }));
      pushToast({ title: `Ticket ${report.ticketCode} created`, tone: 'success' });
      return report;
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const updateSupportReport = useCallback(
    async (id: string, status: SupportReport['status'], adminNote: string) => {
      const rep = activeStore.supportReports.find((s) => s.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateSupportReportInFirestore(id, rep?.ticketCode || id, status, adminNote);
          pushToast({ title: 'Support report updated', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => ({
          ...prev,
          supportReports: prev.supportReports.map((s) => (s.id === id ? { ...s, status, adminNote } : s)),
        }),
        { action: `Support Ticket -> ${status}`, category: 'Support', target: rep?.ticketCode || id, details: adminNote }
      );
      pushToast({ title: 'Support report updated', tone: 'success' });
    },
    [activeStore.supportReports, dataSourceMode, persistSample, pushToast]
  );

  const updatePlayerStatus = useCallback(
    async (id: string, status: Player['status']) => {
      const p = activeStore.players.find((x) => x.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updatePlayerStatusInFirestore(id, p?.ign || id, status);
          pushToast({ title: `Player marked ${status}`, tone: 'info' });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => ({ ...prev, players: prev.players.map((x) => (x.id === id ? { ...x, status } : x)) }),
        { action: `Player -> ${status}`, category: 'Player', target: p?.ign || id, details: 'Status changed.' }
      );
      pushToast({ title: `Player marked ${status}`, tone: 'info' });
    },
    [activeStore.players, dataSourceMode, persistSample, pushToast]
  );

  const updateTeamStatus = useCallback(
    async (id: string, status: Team['status']) => {
      const t = activeStore.teams.find((x) => x.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateTeamStatusInFirestore(id, t?.name || id, status);
          pushToast({ title: `Team marked ${status}`, tone: 'info' });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => ({ ...prev, teams: prev.teams.map((x) => (x.id === id ? { ...x, status } : x)) }),
        { action: `Team -> ${status}`, category: 'Player', target: t?.name || id, details: 'Status changed.' }
      );
      pushToast({ title: `Team marked ${status}`, tone: 'info' });
    },
    [activeStore.teams, dataSourceMode, persistSample, pushToast]
  );

  const createMatch = useCallback(
    async (input: Omit<MatchSchedule, 'id'>) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await createMatchInFirestore(input);
          pushToast({ title: 'Match scheduled in Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Failed to schedule match', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, matches: [{ ...input, id: makeLocalId('mch') }, ...prev.matches] }), {
        action: 'Scheduled Match',
        category: 'Tournament',
        target: input.roundLabel,
        details: input.tournamentName,
      });
      pushToast({ title: 'Match scheduled', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const updateMatchStatus = useCallback(
    async (id: string, status: MatchSchedule['status']) => {
      const m = activeStore.matches.find((x) => x.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateMatchStatusInFirestore(id, m?.roundLabel || id, status);
          pushToast({ title: `Match status: ${status}`, tone: 'info' });
        } catch (err) {
          pushToast({ title: 'Match update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, matches: prev.matches.map((x) => (x.id === id ? { ...x, status } : x)) }), {
        action: `Match -> ${status}`,
        category: 'Tournament',
        target: m?.roundLabel || id,
        details: status,
      });
      pushToast({ title: `Match is now ${status}`, tone: 'info' });
    },
    [activeStore.matches, dataSourceMode, persistSample, pushToast]
  );

  const updateMatch: EsportsContextValue['updateMatch'] = useCallback(
    async (id, updates) => {
      const m = activeStore.matches.find((x) => x.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateMatchInFirestore(id, updates);
          pushToast({ title: 'Match updated in Firestore', description: updates.roundLabel || m?.roundLabel, tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Match update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        matches: prev.matches.map((x) => (x.id === id ? { ...x, ...updates } : x)),
      }));
      pushToast({ title: 'Match schedule updated', tone: 'success' });
    },
    [activeStore.matches, dataSourceMode, persistSample, pushToast]
  );

  const deleteMatch = useCallback(
    async (id: string) => {
      const m = activeStore.matches.find((x) => x.id === id);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await deleteMatchInFirestore(id, m?.roundLabel || id);
          pushToast({ title: 'Match deleted from Firestore', tone: 'info' });
        } catch (err) {
          pushToast({ title: 'Delete failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => ({ ...prev, matches: prev.matches.filter((x) => x.id !== id) }),
        { action: 'Deleted Match', category: 'Tournament', target: m?.roundLabel || id, details: 'Removed match lobby.' }
      );
      pushToast({ title: 'Match removed', tone: 'info' });
    },
    [activeStore.matches, dataSourceMode, persistSample, pushToast]
  );

  const rebuildSampleLeaderboardFromResults = useCallback((results: TournamentResult[]) => {
    const published = results.filter((r) => r.publicationStatus === 'Published');
    const pMap = new Map<string, { ign: string; uid: string; tag: string; matches: number; booyahs: number; kills: number; placementPoints: number; totalPoints: number }>();
    const sMap = new Map<string, { name: string; tag: string; captain: string; matches: number; booyahs: number; kills: number; placementPoints: number; totalPoints: number }>();

    for (const res of published) {
      for (const row of res.standings) {
        const key = row.participantName.toLowerCase();
        const tagOrUid = row.uidOrTag.replace(/[[\]]/g, '').trim();
        if (res.format === 'Solo') {
          const cur = pMap.get(key) || { ign: row.participantName, uid: /^\d+$/.test(tagOrUid) ? tagOrUid : '000000', tag: 'SOLO', matches: 0, booyahs: 0, kills: 0, placementPoints: 0, totalPoints: 0 };
          cur.matches += 1;
          cur.booyahs += row.booyah ? 1 : 0;
          cur.kills += row.kills;
          cur.placementPoints += row.placementPoints;
          cur.totalPoints += row.totalPoints;
          pMap.set(key, cur);
        } else {
          const cur = sMap.get(key) || { name: row.participantName, tag: tagOrUid || row.participantName.slice(0, 3).toUpperCase(), captain: res.mvpIgn || 'Captain', matches: 0, booyahs: 0, kills: 0, placementPoints: 0, totalPoints: 0 };
          cur.matches += 1;
          cur.booyahs += row.booyah ? 1 : 0;
          cur.kills += row.kills;
          cur.placementPoints += row.placementPoints;
          cur.totalPoints += row.totalPoints;
          sMap.set(key, cur);
        }
      }
    }

    return {
      players: Array.from(pMap.values())
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .map((e, i) => ({ id: `lb-auto-p-${i}`, rank: i + 1, ign: e.ign, freeFireUid: e.uid, teamTag: e.tag, region: 'South Asia', matches: e.matches, booyahs: e.booyahs, kills: e.kills, placementPoints: e.placementPoints, totalPoints: e.totalPoints, visible: true })),
      squads: Array.from(sMap.values())
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .map((e, i) => ({ id: `lb-auto-s-${i}`, rank: i + 1, teamName: e.name, tag: e.tag, captainIgn: e.captain, matches: e.matches, booyahs: e.booyahs, kills: e.kills, placementPoints: e.placementPoints, totalPoints: e.totalPoints, visible: true })),
    };
  }, []);

  const syncLeaderboardFromResults = useCallback(async () => {
    if (dataSourceMode === 'firebase_firestore') {
      try {
        const count = await syncLeaderboardFromPublishedResultsInFirestore();
        pushToast({
          title: count > 0 ? `Synced ${count} leaderboard rankings` : 'No published results to sync yet',
          description: count > 0 ? 'Rankings updated automatically from verified Firestore results.' : 'Publish at least one tournament result first.',
          tone: count > 0 ? 'success' : 'info',
        });
      } catch (err) {
        pushToast({ title: 'Leaderboard sync failed', description: getFriendlyFirebaseError(err), tone: 'error' });
      }
      return;
    }
    persistSample((prev) => {
      const rebuilt = rebuildSampleLeaderboardFromResults(prev.results);
      return {
        ...prev,
        playerLeaderboard: rebuilt.players.length > 0 ? rebuilt.players : prev.playerLeaderboard,
        squadLeaderboard: rebuilt.squads.length > 0 ? rebuilt.squads : prev.squadLeaderboard,
      };
    });
    pushToast({ title: 'Leaderboard recalculated from published results', tone: 'success' });
  }, [dataSourceMode, persistSample, pushToast, rebuildSampleLeaderboardFromResults]);

  const saveTournamentResult: EsportsContextValue['saveTournamentResult'] = useCallback(
    async (input) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await saveResultInFirestore(input);
          pushToast({
            title: input.publicationStatus === 'Published' ? 'Results published & leaderboard synced' : 'Official results saved to Firestore',
            description: input.tournamentName,
            tone: 'success',
          });
        } catch (err) {
          pushToast({ title: 'Failed to save results', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      const record: TournamentResult = { ...input, id: input.id || makeLocalId('res'), updatedAt: new Date().toISOString() };
      persistSample(
        (prev) => {
          const nextResults = [record, ...prev.results.filter((r) => r.id !== record.id)];
          const rebuilt = record.publicationStatus === 'Published' ? rebuildSampleLeaderboardFromResults(nextResults) : null;
          return {
            ...prev,
            results: nextResults,
            playerLeaderboard: rebuilt && rebuilt.players.length > 0 ? rebuilt.players : prev.playerLeaderboard,
            squadLeaderboard: rebuilt && rebuilt.squads.length > 0 ? rebuilt.squads : prev.squadLeaderboard,
            tournaments: prev.tournaments.map((t) =>
              t.id === record.tournamentId
                ? {
                    ...t,
                    resultPublicationStatus: record.publicationStatus,
                    status: record.publicationStatus === 'Published' ? 'Completed' : t.status,
                  }
                : t
            ),
          };
        },
        { action: 'Saved Results', category: 'Result', target: input.tournamentName, details: `Champion: ${input.championName}` }
      );
      pushToast({ title: 'Match results saved', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast, rebuildSampleLeaderboardFromResults]
  );

  const updateResultPublication = useCallback(
    async (resultId: string, publicationStatus: ResultPublicationStatus) => {
      const res = activeStore.results.find((r) => r.id === resultId);
      if (!res) return;
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateResultPublicationInFirestore(res, publicationStatus);
          pushToast({
            title: publicationStatus === 'Published' ? 'Result verified, published & leaderboard synced' : `Result marked ${publicationStatus}`,
            tone: 'success',
          });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample(
        (prev) => {
          const nextResults = prev.results.map((r) => (r.id === resultId ? { ...r, publicationStatus } : r));
          const rebuilt = publicationStatus === 'Published' ? rebuildSampleLeaderboardFromResults(nextResults) : null;
          return {
            ...prev,
            results: nextResults,
            playerLeaderboard: rebuilt && rebuilt.players.length > 0 ? rebuilt.players : prev.playerLeaderboard,
            squadLeaderboard: rebuilt && rebuilt.squads.length > 0 ? rebuilt.squads : prev.squadLeaderboard,
            tournaments: prev.tournaments.map((t) =>
              t.id === res.tournamentId
                ? { ...t, resultPublicationStatus: publicationStatus, ...(publicationStatus === 'Published' ? { status: 'Completed' as const } : {}) }
                : t
            ),
          };
        },
        { action: `Result -> ${publicationStatus}`, category: 'Result', target: res.tournamentName, details: publicationStatus }
      );
      pushToast({ title: `Result marked ${publicationStatus}`, tone: 'success' });
    },
    [activeStore.results, dataSourceMode, persistSample, pushToast, rebuildSampleLeaderboardFromResults]
  );

  const adjustLeaderboardPoints = useCallback(
    async (type: 'player' | 'squad', id: string, deltaPoints: number) => {
      const current =
        type === 'player'
          ? activeStore.playerLeaderboard.find((e) => e.id === id)?.totalPoints ?? 0
          : activeStore.squadLeaderboard.find((e) => e.id === id)?.totalPoints ?? 0;

      if (dataSourceMode === 'firebase_firestore') {
        try {
          await adjustLeaderboardInFirestore(id, Math.max(0, current + deltaPoints));
          pushToast({ title: 'Leaderboard points updated in Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }

      persistSample((prev) => {
        if (type === 'player') {
          const updated = prev.playerLeaderboard
            .map((e) => (e.id === id ? { ...e, totalPoints: Math.max(0, e.totalPoints + deltaPoints) } : e))
            .sort((a, b) => b.totalPoints - a.totalPoints)
            .map((e, i) => ({ ...e, rank: i + 1 }));
          return { ...prev, playerLeaderboard: updated };
        }
        const updated = prev.squadLeaderboard
          .map((e) => (e.id === id ? { ...e, totalPoints: Math.max(0, e.totalPoints + deltaPoints) } : e))
          .sort((a, b) => b.totalPoints - a.totalPoints)
          .map((e, i) => ({ ...e, rank: i + 1 }));
        return { ...prev, squadLeaderboard: updated };
      });
      pushToast({ title: 'Leaderboard recalculated', tone: 'success' });
    },
    [activeStore.playerLeaderboard, activeStore.squadLeaderboard, dataSourceMode, persistSample, pushToast]
  );

  const toggleLeaderboardVisibility = useCallback(
    async (type: 'player' | 'squad', id: string) => {
      const current =
        type === 'player'
          ? activeStore.playerLeaderboard.find((e) => e.id === id)?.visible ?? true
          : activeStore.squadLeaderboard.find((e) => e.id === id)?.visible ?? true;

      if (dataSourceMode === 'firebase_firestore') {
        try {
          await toggleLeaderboardVisInFirestore(id, !current);
        } catch (err) {
          pushToast({ title: 'Visibility toggle failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) =>
        type === 'player'
          ? { ...prev, playerLeaderboard: prev.playerLeaderboard.map((e) => (e.id === id ? { ...e, visible: !e.visible } : e)) }
          : { ...prev, squadLeaderboard: prev.squadLeaderboard.map((e) => (e.id === id ? { ...e, visible: !e.visible } : e)) }
      );
    },
    [activeStore.playerLeaderboard, activeStore.squadLeaderboard, dataSourceMode, persistSample, pushToast]
  );

  const createAnnouncement = useCallback(
    async (input: Omit<Announcement, 'id' | 'createdAt'>) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await createAnnouncementInFirestore(input);
          pushToast({ title: 'Announcement published to Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Failed to publish announcement', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        announcements: [{ ...input, id: makeLocalId('ann'), createdAt: new Date().toISOString() }, ...prev.announcements],
      }));
      pushToast({ title: 'Announcement saved', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const updateAnnouncement: EsportsContextValue['updateAnnouncement'] = useCallback(
    async (id, updates) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await updateAnnouncementInFirestore(id, updates);
          pushToast({ title: 'Announcement updated in Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      }));
      pushToast({ title: 'Announcement updated', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const toggleAnnouncement = useCallback(
    async (id: string, field: 'published' | 'pinned') => {
      const current = activeStore.announcements.find((a) => a.id === id);
      if (!current) return;
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await toggleAnnouncementInFirestore(id, field, !current[field]);
        } catch (err) {
          pushToast({ title: 'Update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) => (a.id === id ? { ...a, [field]: !a[field] } : a)),
      }));
    },
    [activeStore.announcements, dataSourceMode, persistSample, pushToast]
  );

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await deleteAnnouncementInFirestore(id);
          pushToast({ title: 'Announcement deleted', tone: 'info' });
        } catch (err) {
          pushToast({ title: 'Delete failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== id) }));
      pushToast({ title: 'Announcement removed', tone: 'info' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const sendNotification = useCallback(
    async (input: Omit<NotificationItem, 'id' | 'sentAt' | 'status'>) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await createNotificationInFirestore(input);
          pushToast({ title: 'Notification logged in Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Dispatch failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        notifications: [{ ...input, id: makeLocalId('ntf'), status: 'Sent', sentAt: new Date().toISOString() }, ...prev.notifications],
      }));
      pushToast({ title: 'Notification dispatched', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const updateWebsiteConfig = useCallback(
    async (updates: Partial<WebsiteConfig>) => {
      const merged = { ...activeStore.websiteConfig, ...updates };
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await saveAppSettingInFirestore('website', merged);
          pushToast({ title: 'Website settings saved to Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Save failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, websiteConfig: merged }));
      pushToast({ title: 'Website configuration saved', tone: 'success' });
    },
    [activeStore.websiteConfig, dataSourceMode, persistSample, pushToast]
  );

  const updateAppConfig = useCallback(
    async (updates: Partial<AppConfig>) => {
      const merged = { ...activeStore.appConfig, ...updates };
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await saveAppSettingInFirestore('app', merged);
          pushToast({ title: 'Android App config saved to Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Save failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, appConfig: merged }));
      pushToast({ title: 'App configuration saved', tone: 'success' });
    },
    [activeStore.appConfig, dataSourceMode, persistSample, pushToast]
  );

  const updatePlatformSettings = useCallback(
    async (updates: Partial<PlatformSettings>) => {
      const merged = { ...activeStore.platformSettings, ...updates };
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await saveAppSettingInFirestore('platform', merged);
          pushToast({ title: 'Platform settings saved to Firestore', tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Save failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({ ...prev, platformSettings: merged }));
      pushToast({ title: 'Platform settings saved', tone: 'success' });
    },
    [activeStore.platformSettings, dataSourceMode, persistSample, pushToast]
  );

  const addAdminUser = useCallback(
    async (input: { uid: string; email: string; displayName: string; role: 'super_admin' | 'moderator' }) => {
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await addAdminUserInFirestore(input);
          pushToast({ title: 'Admin user added to Firestore', description: input.email, tone: 'success' });
        } catch (err) {
          pushToast({ title: 'Failed to add admin user', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        adminUsers: [
          ...prev.adminUsers,
          { ...input, active: true, createdAt: new Date().toISOString() },
        ],
      }));
      pushToast({ title: 'Admin user added (Demo Mode)', tone: 'success' });
    },
    [dataSourceMode, persistSample, pushToast]
  );

  const toggleAdminUserActive = useCallback(
    async (uid: string, active: boolean) => {
      const target = activeStore.adminUsers.find((a) => a.uid === uid);
      if (dataSourceMode === 'firebase_firestore') {
        try {
          await toggleAdminUserActiveInFirestore(uid, active, target?.email || uid);
          pushToast({ title: active ? 'Admin account reactivated' : 'Admin access revoked', tone: 'info' });
        } catch (err) {
          pushToast({ title: 'Permission update failed', description: getFriendlyFirebaseError(err), tone: 'error' });
        }
        return;
      }
      persistSample((prev) => ({
        ...prev,
        adminUsers: prev.adminUsers.map((a) => (a.uid === uid ? { ...a, active } : a)),
      }));
      pushToast({ title: active ? 'Admin activated (Demo)' : 'Admin disabled (Demo)', tone: 'info' });
    },
    [activeStore.adminUsers, dataSourceMode, persistSample, pushToast]
  );

  const seedFirestoreWithStarterData = useCallback(async () => {
    try {
      const count = await seedStarterDataToFirestore();
      pushToast({
        title: `Seeded ${count} starter documents to Firestore`,
        description: 'Live tournaments, leaderboard, announcement, and settings are now active.',
        tone: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Firestore seeding skipped',
        description: getFriendlyFirebaseError(err),
        tone: 'warning',
      });
    }
  }, [pushToast]);

  const resetPreviewData = useCallback(async () => {
    const fresh = await sampleRepo.resetToSampleData();
    setSampleStore(fresh);
    pushToast({ title: 'Local demo preview restored to defaults', tone: 'info' });
  }, [pushToast, sampleRepo]);

  const dataSourceLabel =
    dataSourceMode === 'firebase_firestore'
      ? connectionState === 'connected'
        ? 'Cloud Firestore (Live)'
        : connectionState === 'offline'
        ? 'Cloud Firestore (Offline)'
        : 'Cloud Firestore'
      : sampleRepo.label;

  const value: EsportsContextValue = {
    store: activeStore,
    loading,
    authReady,
    currentUser,
    dataSourceMode,
    dataSourceLabel,
    connectionState,
    connectionMessage,
    adminSession,
    toasts,
    pushToast,
    dismissToast,
    setDataSourceMode,
    retestConnection,
    signInWithGoogle,
    signOutUser,
    loginDemoAdmin,
    logoutAdmin,
    createTournament,
    updateTournament,
    deleteTournament,
    updateRoomCredentials,
    fetchParticipantRoom,
    hasUserRegistered,
    submitRegistration,
    updateRegistrationStatus,
    submitSupportReport,
    updateSupportReport,
    updatePlayerStatus,
    updateTeamStatus,
    createMatch,
    updateMatch,
    updateMatchStatus,
    deleteMatch,
    saveTournamentResult,
    updateResultPublication,
    syncLeaderboardFromResults,
    adjustLeaderboardPoints,
    toggleLeaderboardVisibility,
    createAnnouncement,
    updateAnnouncement,
    toggleAnnouncement,
    deleteAnnouncement,
    sendNotification,
    updateWebsiteConfig,
    updateAppConfig,
    updatePlatformSettings,
    addAdminUser,
    toggleAdminUserActive,
    seedFirestoreWithStarterData,
    resetPreviewData,
  };

  return <EsportsContext.Provider value={value}>{children}</EsportsContext.Provider>;
}

export function useEsports() {
  const ctx = useContext(EsportsContext);
  if (!ctx) {
    throw new Error('useEsports must be used inside EsportsProvider');
  }
  return ctx;
}
