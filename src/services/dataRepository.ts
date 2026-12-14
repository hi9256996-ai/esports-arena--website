import { INITIAL_SAMPLE_DATA, mergeAppConfig, mergeWebsiteConfig } from '../data/sampleData';
import type { DataSourceMode, EsportsDataStore } from '../types/esports';

/**
 * Authoritative Firestore collection paths matching firebase-blueprint.json & firestore.rules.
 */
export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  adminUsers: 'admin_users',
  tournaments: 'tournaments',
  registrations: 'registrations',
  teams: 'teams',
  matches: 'matches',
  rooms: 'rooms',
  results: 'results',
  leaderboard: 'leaderboard',
  announcements: 'announcements',
  appSettings: 'app_settings',
  notifications: 'notifications',
  supportReports: 'support_reports',
  adminLogs: 'admin_activity_logs',
} as const;

export const EMPTY_PRODUCTION_STORE: EsportsDataStore = {
  tournaments: [],
  players: [],
  teams: [],
  matches: [],
  results: [],
  registrations: [],
  playerLeaderboard: [],
  squadLeaderboard: [],
  announcements: [],
  notifications: [],
  supportReports: [],
  adminLogs: [],
  adminUsers: [],
  websiteConfig: INITIAL_SAMPLE_DATA.websiteConfig,
  appConfig: INITIAL_SAMPLE_DATA.appConfig,
  platformSettings: INITIAL_SAMPLE_DATA.platformSettings,
};

export interface EsportsRepository {
  readonly mode: DataSourceMode;
  readonly label: string;
  loadInitialStore(): Promise<EsportsDataStore>;
  saveStoreSnapshot(store: EsportsDataStore): Promise<void>;
  resetToSampleData(): Promise<EsportsDataStore>;
}

const PREVIEW_STORAGE_KEY = 'esports_arena_preview_store_v2';

export class SamplePreviewRepository implements EsportsRepository {
  readonly mode: DataSourceMode = 'sample_preview';
  readonly label = 'Local Demo Preview (Isolated Sample Data)';

  async loadInitialStore(): Promise<EsportsDataStore> {
    try {
      const raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<EsportsDataStore>;
        if (parsed && Array.isArray(parsed.tournaments) && parsed.appConfig) {
          return {
            ...INITIAL_SAMPLE_DATA,
            ...parsed,
            websiteConfig: mergeWebsiteConfig(parsed.websiteConfig),
            appConfig: mergeAppConfig(parsed.appConfig),
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return structuredClone(INITIAL_SAMPLE_DATA);
  }

  async saveStoreSnapshot(store: EsportsDataStore): Promise<void> {
    try {
      window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }

  async resetToSampleData(): Promise<EsportsDataStore> {
    try {
      window.localStorage.removeItem(PREVIEW_STORAGE_KEY);
    } catch {
      // ignore
    }
    return structuredClone(INITIAL_SAMPLE_DATA);
  }
}

export function createSamplePreviewRepository(): EsportsRepository {
  return new SamplePreviewRepository();
}
