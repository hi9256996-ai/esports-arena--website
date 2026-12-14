export type TournamentFormat = 'Solo' | 'Duo' | 'Squad';

export type FreeFireMap = 'Bermuda' | 'Purgatory' | 'Kalahari' | 'Alpine' | 'NeXTerra';

export type FreeFireGameMode = 'Battle Royale' | 'Clash Squad' | 'Lone Wolf';

export type TournamentStatus =
  | 'Draft'
  | 'Registration Open'
  | 'Upcoming'
  | 'Live'
  | 'Completed'
  | 'Cancelled';

export type ResultPublicationStatus = 'Unpublished' | 'Under Review' | 'Published';

export type ScoringMode = 'Automatic' | 'Manual';

export type RegistrationStatus = 'Open' | 'Closing Soon' | 'Full' | 'Closed';

export type DataSourceMode = 'sample_preview' | 'firebase_firestore';

export type FirebaseConnectionState = 'checking' | 'connected' | 'offline' | 'error';

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'moderator';
  active: boolean;
  createdAt: string;
}

export interface Tournament {
  id: string;
  name: string;
  bannerUrl: string;
  description: string;
  format: TournamentFormat;
  map: FreeFireMap;
  gameMode: FreeFireGameMode;
  scoringMode: ScoringMode;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  registrationDeadline: string; // YYYY-MM-DDTHH:mm
  maxSlots: number;
  registeredSlots: number;
  rules: string;
  status: TournamentStatus;
  roomId: string;
  roomPassword: string;
  roomReleased: boolean;
  resultPublicationStatus: ResultPublicationStatus;
  featured?: boolean;
  honors: string; // Non-monetary recognition e.g. "Season Trophy & Verified Champion Title"
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Player {
  id: string;
  ign: string; // In-Game Name
  freeFireUid: string;
  fullName: string;
  email: string;
  device: string;
  region: string;
  status: 'Verified' | 'Pending' | 'Suspended';
  matchesPlayed: number;
  booyahs: number;
  totalKills: number;
  seasonPoints: number;
  joinedAt: string;
}

export interface Team {
  id: string;
  name: string;
  tag: string;
  format: 'Duo' | 'Squad';
  captainIgn: string;
  captainUid: string;
  members: Array<{ ign: string; uid: string; role: 'Captain' | 'Rusher' | 'Sniper' | 'Support' }>;
  registeredTournaments: number;
  status: 'Verified' | 'Pending' | 'Rejected';
  seasonPoints: number;
  createdAt: string;
}

export interface MatchSchedule {
  id: string;
  tournamentId: string;
  tournamentName: string;
  roundLabel: string;
  format: TournamentFormat;
  map: FreeFireMap;
  gameMode: FreeFireGameMode;
  scheduledDate: string;
  scheduledTime: string;
  status: 'Scheduled' | 'Check-In' | 'Live' | 'Completed';
  roomId: string;
  roomPassword: string;
  roomReleased: boolean;
  registeredCount: number;
  maxCount: number;
  broadcastLabel?: string;
}

export interface MatchStandingRow {
  rank: number;
  participantName: string; // Player IGN or Squad Name
  uidOrTag: string;
  placementPoints: number;
  kills: number;
  totalPoints: number;
  booyah: boolean;
}

export interface TournamentResult {
  id: string;
  tournamentId: string;
  tournamentName: string;
  format: TournamentFormat;
  map: FreeFireMap;
  gameMode: FreeFireGameMode;
  scoringMode: ScoringMode;
  completedDate: string;
  championName: string;
  runnerUpName: string;
  mvpIgn: string;
  mvpKills: number;
  publicationStatus: ResultPublicationStatus;
  standings: MatchStandingRow[];
  updatedAt: string;
}

export interface RegistrationRequest {
  id: string;
  tournamentId: string;
  tournamentName: string;
  userId?: string;
  format: TournamentFormat;
  applicantName: string; // IGN or Team Name
  freeFireUid: string;
  contactEmail: string;
  rosterSummary: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
}

export interface LeaderboardPlayerEntry {
  id: string;
  rank: number;
  ign: string;
  freeFireUid: string;
  teamTag: string;
  region: string;
  matches: number;
  booyahs: number;
  kills: number;
  placementPoints: number;
  totalPoints: number;
  visible: boolean;
}

export interface LeaderboardSquadEntry {
  id: string;
  rank: number;
  teamName: string;
  tag: string;
  captainIgn: string;
  matches: number;
  booyahs: number;
  kills: number;
  placementPoints?: number;
  totalPoints: number;
  visible: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  category: 'Tournament' | 'Maintenance' | 'Rules' | 'App Update';
  pinned: boolean;
  published: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  audience: 'All Players' | 'Registered Participants' | 'Squad Captains' | 'Android App Users';
  channel: 'Push & Web' | 'Android Push' | 'In-App Banner';
  status: 'Sent' | 'Scheduled';
  sentAt: string;
  recipientCount: number;
}

export interface SupportReport {
  id: string;
  ticketCode: string;
  playerIgn: string;
  freeFireUid: string;
  email: string;
  category: 'Room Access' | 'Result Dispute' | 'Fair Play / Cheat Report' | 'Registration Help' | 'General';
  subject: string;
  message: string;
  status: 'Open' | 'Investigating' | 'Resolved';
  adminNote: string;
  createdAt: string;
}

export interface AdminActivityLog {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  category: 'Tournament' | 'Room' | 'Player' | 'Result' | 'System' | 'Support';
  target: string;
  details: string;
}

export interface AboutHighlightItem {
  id: string;
  title: string;
  description: string;
}

export interface AppFeatureItem {
  id: string;
  title: string;
  description: string;
  iconKey:
    | 'users'
    | 'clipboard'
    | 'calendar'
    | 'key'
    | 'trophy'
    | 'crosshair'
    | 'barChart'
    | 'bell'
    | 'userCheck';
}

export interface AppScreenshotItem {
  id: string;
  url: string;
  title: string;
  caption: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CommunityLinkItem {
  id: string;
  label: string;
  url: string;
  description?: string;
}

export interface WebsiteConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBannerUrl: string;
  featuredTournamentId: string;
  announcementBannerEnabled: boolean;
  maintenanceMode: boolean;
  aboutHeadline: string;
  aboutDescription: string;
  aboutSecondaryText: string;
  aboutHighlights: AboutHighlightItem[];
  appFeatures: AppFeatureItem[];
  screenshots: AppScreenshotItem[];
  faqs: FaqItem[];
  supportEmail: string;
  supportResponseTime: string;
  supportNotice: string;
  discordHandle?: string;
  operatingHours: string;
  communityLinks: CommunityLinkItem[];
}

export interface AppConfig {
  appName: string;
  packageName: string;
  currentVersion: string;
  apkFileSize: string;
  minAndroidVersion: string;
  downloadUrl: string;
  lastUpdated: string;
  forceUpdate: boolean;
  releaseNotes: string[];
}

export interface PlatformSettings {
  organizationName: string;
  tagline: string;
  supportedGame: 'Free Fire';
  entryPolicy: '100% Free Entry';
  primaryServerRegion: string;
  pointsPerKill: number;
  booyahBonusPoints: number;
  roomReleaseMinutesBefore: number;
  allowPublicRegistrations: boolean;
}

export interface EsportsDataStore {
  tournaments: Tournament[];
  players: Player[];
  teams: Team[];
  matches: MatchSchedule[];
  results: TournamentResult[];
  registrations: RegistrationRequest[];
  playerLeaderboard: LeaderboardPlayerEntry[];
  squadLeaderboard: LeaderboardSquadEntry[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  supportReports: SupportReport[];
  adminLogs: AdminActivityLog[];
  adminUsers: AdminUserRecord[];
  websiteConfig: WebsiteConfig;
  appConfig: AppConfig;
  platformSettings: PlatformSettings;
}
