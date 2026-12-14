/**
 * Authoritative user-supplied visual assets for Esports Arena.
 * Every visual across the website uses these exact supplied assets —
 * zero stock photos, zero unrelated gaming imagery, and zero AI-substituted artwork.
 */

const withBase = (assetPath: string): string =>
  `${import.meta.env.BASE_URL}${assetPath.replace(/^\/+/, '')}`;

export const BRAND_ASSETS = {
  /** Official Esports Arena metallic electric blue & purple winged emblem */
  logo: withBase(
    'assets/aistudio/mrCUDzTQEzMAvlYBjKMb7GToV4AjyhnVtc83ltXFW-PwMj6OJbmgG8-6xspnMUhqr8uSzGRTTBBVcaNer2ibHHtY1qsGJypUyI__bKAP6ff6cLbPeEEH8tAOpDlroMYOwzGwvn7wUpXP5VMgd2CjyKSYNAKN1v595cHlTvK0tnzNTIHQMDCMT3AdarIFDiQR_4f7a520c.jpeg'
  ),

  /** Mobile Home Screen & Live Matches dual-screen showcase */
  homeAndMatches: withBase(
    'assets/aistudio/Gezl1VJB8843_EEQOzrZpoG6OHzEW5hKeFQg0kUDCpI9ddImZzn3vUtU31DSU-RXHxUfjrery4sDRlM0ck-K6dyp2uuzxfiVPh3IxSdcAP3k1ewNpcMchtiFaj1INtfGKPvOsUdHIv29SNwan-SSj3pM6B4GZFFvJ5w1H4oZyenUd1bfmTIxV04jSXYnBkim_597b9dbe.jpeg'
  ),

  /** Multi-device Games, Tournaments & Tournament Schedule showcase */
  tournamentsSchedule: withBase(
    'assets/aistudio/AeBPWlGqipThKo7FbBftKBsJpLav3QIwKnYHG17pHkbJxp4LT3LZZshuPGMUmg7LT13fNuPQD2FdFHV1DCuDAbXknul2tbi9yklA0GEd_voJujKyncTYM4bQGYjY89304pFn8v8kTpYvL9TBuz4dQDK6m-lave7FzmzJU9OmL6SFMtBVeYVqYo5VnjDwUL3S_d468d0d5.jpeg'
  ),

  /** Futuristic dark Gamer / Player Profile dual-screen showcase */
  playerProfile: withBase(
    'assets/aistudio/neIS0Z3eLfyUYhzwwRsfg7bGhtKS5bx_d1ip2as2Img4yLiw9ovQhe6kOUt2OihTUQTo08JSUuYl9CMl7P6eAp98n65tjljvZ5hs8lkjg-VZavmAeOMFSeCqOODPPAC63CvbT3QRIWHk4JX0c33uf1xUj-sJYodVc2jEnRUGQ2xU5Jgl18Fd8YzvuFSyhda7_38c55933.jpeg'
  ),

  /** Global Leaderboard & Match Results Podium showcase */
  leaderboardResults: withBase(
    'assets/aistudio/YEkqCpBvW05wniPWUcEVVSLRyxO1g04l_OdBNRf2J6S1h5GnF9eBi7DW1eWq2PAgej_pcEamK2RYEH8m_vPMDFCctTKYb-sz0SWn3Ugq_2yht_pEK1H4442KF8uFbmBvxCp2zAi70uxiIVRudRphZiOCxFVJN4KXyX4ZTBu_6KNbrdP1NsKH7GJfntG-RJ6d_21a8934a.jpeg'
  ),
} as const;

export interface ShowcaseSlide {
  id: string;
  index: string;
  title: string;
  category: string;
  headline: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  accent: 'blue' | 'purple' | 'cyan';
}

/**
 * Seven distinct smartphone visual presentations built exclusively from
 * the supplied Esports Arena brand and interface assets.
 */
export const SMARTPHONE_SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'home-screen',
    index: '01',
    title: 'App Home Screen',
    category: 'Android Command Hub',
    headline: 'Your Free Fire Competitive Feed at a Glance',
    description:
      'Launch directly into live tournament cards, upcoming Free Fire lobbies, active announcements, and instant navigation built for fast thumb control on Android phones.',
    highlights: [
      'Featured Free Fire events & live lobby feed',
      'Quick access to Matches, Results, and News',
      '100% Free Entry tournaments surfaced immediately',
    ],
    image: BRAND_ASSETS.homeAndMatches,
    imageAlt: 'Esports Arena Android App Home Screen and Live Matches presentation',
    accent: 'blue',
  },
  {
    id: 'tournament-screen',
    index: '02',
    title: 'Tournament Screen',
    category: 'Solo · Duo · Squad',
    headline: 'Explore Open Free Fire Tournaments & Schedules',
    description:
      'Filter Battle Royale and Clash Squad brackets by format, map, and start window. Inspect slot availability and join open competitions directly inside the Android app.',
    highlights: [
      'Battle Royale & Clash Squad tournament divisions',
      'Clear weekly schedule & group stage breakdowns',
      'Zero entry fees across every listed event',
    ],
    image: BRAND_ASSETS.tournamentsSchedule,
    imageAlt: 'Esports Arena Tournament Screen and Multi-Stage Schedule presentation',
    accent: 'purple',
  },
  {
    id: 'player-profile',
    index: '03',
    title: 'Player Profile',
    category: 'Verified Competitor Identity',
    headline: 'Track Your Free Fire UID, Rank & Match History',
    description:
      'Maintain a dedicated mobile esports identity inside the app with your Free Fire In-Game Name, UID, achievement milestones, and complete tournament participation history.',
    highlights: [
      'Linked Free Fire IGN & UID profile identity',
      'Career milestones, level progress & earned badges',
      'Complete tournament & squad match history',
    ],
    image: BRAND_ASSETS.playerProfile,
    imageAlt: 'Esports Arena Android Player Profile interface presentation',
    accent: 'cyan',
  },
  {
    id: 'match-details',
    index: '04',
    title: 'Match Details',
    category: 'Live & Scheduled Lobbies',
    headline: 'Structured Match Breakdowns & Real-Time Timelines',
    description:
      'Stay locked on every scheduled round with exact kickoff countdowns, active lobby status, format rules, and map assignments delivered straight to your Android device.',
    highlights: [
      'Live match status & scheduled start countdowns',
      'Round-by-round map and format information',
      'Organized daily match cards with zero clutter',
    ],
    image: BRAND_ASSETS.homeAndMatches,
    imageAlt: 'Esports Arena Android Match Details and Live Match Schedule presentation',
    accent: 'blue',
  },
  {
    id: 'room-details',
    index: '05',
    title: 'Room Details',
    category: 'Restricted In-App Access',
    headline: 'Secure Custom Room Dispatch for Registered Players',
    description:
      'Custom Room IDs and passwords are managed securely inside the Android application and released exclusively to verified registered participants ahead of match start.',
    highlights: [
      'Private Room ID & Password visibility for entrants',
      'Scheduled pre-match lobby check-in windows',
      'Fair-play protected rooms without public leaks',
    ],
    image: BRAND_ASSETS.tournamentsSchedule,
    imageAlt: 'Esports Arena Room Details and Scheduled Group Lobby presentation',
    accent: 'purple',
  },
  {
    id: 'results-screen',
    index: '06',
    title: 'Results Screen',
    category: 'Verified Scoring',
    headline: 'Transparent Placement & Elimination Standings',
    description:
      'Review completed Free Fire tournament outcomes with podium highlights, verified kill and placement scoring totals, and audited round-by-round match tables.',
    highlights: [
      'Top 3 championship podium & MVP summaries',
      'Verified elimination and placement point totals',
      'Complete archive of finished Free Fire lobbies',
    ],
    image: BRAND_ASSETS.leaderboardResults,
    imageAlt: 'Esports Arena Match Results and Championship Podium presentation',
    accent: 'cyan',
  },
  {
    id: 'leaderboard',
    index: '07',
    title: 'Leaderboard',
    category: 'Global & Season Rankings',
    headline: 'Climb the Competitive Esports Arena Rankings',
    description:
      'Follow top solo competitors and squads across every season with dynamic rank tiers, win-rate tracking, and points synchronized directly from verified match results.',
    highlights: [
      'Ranked Top 3 crown podium & full standings table',
      'Solo player and squad season point tracking',
      'Automatic rank updates after verified results',
    ],
    image: BRAND_ASSETS.leaderboardResults,
    imageAlt: 'Esports Arena Global Leaderboard and Rankings presentation',
    accent: 'purple',
  },
];

export interface ShowcaseFeatureItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  iconKey: 'free' | 'br' | 'cs' | 'formats' | 'schedule' | 'results' | 'profile' | 'leaderboard';
}

export const SHOWCASE_FEATURES: ShowcaseFeatureItem[] = [
  {
    id: 'free-entry',
    code: '01',
    title: 'Free Entry Tournaments',
    subtitle: 'Zero Cost Competition',
    description:
      'Every Free Fire tournament in Esports Arena is 100% free to enter. No entry fees, deposits, wallets, or hidden paywalls—pure competitive skill.',
    iconKey: 'free',
  },
  {
    id: 'battle-royale',
    code: '02',
    title: 'Battle Royale',
    subtitle: 'Full-Lobby Tactical Survival',
    description:
      'Drop into organized Free Fire Battle Royale lobbies across Bermuda, Purgatory, Kalahari, Alpine, and NeXTerra with structured survival scoring.',
    iconKey: 'br',
  },
  {
    id: 'clash-squad',
    code: '03',
    title: 'Clash Squad',
    subtitle: 'High-Tempo 4v4 Brackets',
    description:
      'Fast-paced round-based Free Fire Clash Squad tournaments testing mechanical precision, team economy, and clutch coordination.',
    iconKey: 'cs',
  },
  {
    id: 'solo-duo-squad',
    code: '04',
    title: 'Solo, Duo and Squad',
    subtitle: 'Every Competitive Format',
    description:
      'Compete independently in Solo lobbies, pair up for tactical Duo drops, or enter full 4-player Squad rosters directly inside the Android app.',
    iconKey: 'formats',
  },
  {
    id: 'match-schedules',
    code: '05',
    title: 'Match Schedules',
    subtitle: 'Precision Event Timelines',
    description:
      'Clear tournament dates, lobby start times, registration deadlines, and pre-match room windows keep every team synchronized on mobile.',
    iconKey: 'schedule',
  },
  {
    id: 'results-scoring',
    code: '06',
    title: 'Results and Scoring',
    subtitle: 'Verified Point Calculation',
    description:
      'Accurate placement and elimination scoring audited inside the platform so every Booyah and kill counts toward official tournament outcomes.',
    iconKey: 'results',
  },
  {
    id: 'player-profiles',
    code: '07',
    title: 'Player Profiles',
    subtitle: 'Your Mobile Esports Identity',
    description:
      'Link your Free Fire IGN and UID, review active registrations, and maintain a clean record of your past tournaments and achievements.',
    iconKey: 'profile',
  },
  {
    id: 'leaderboards',
    code: '08',
    title: 'Leaderboards',
    subtitle: 'Season Standings & Ranks',
    description:
      'Track top-performing players and squads as verified match results automatically update seasonal rankings across the Esports Arena circuit.',
    iconKey: 'leaderboard',
  },
];

export const FEATURE_SPOTLIGHTS = [
  {
    id: 'spotlight-tournaments',
    eyebrow: 'Free Fire Competitions',
    title: 'Battle Royale, Clash Squad & Multi-Format Brackets',
    description:
      'From 100% free-entry Solo survival drops to coordinated Duo and 4v4 Clash Squad brackets, Esports Arena structures every Free Fire tournament with clear schedules, slot limits, and protected room access inside the Android app.',
    bullets: [
      '100% Free Entry — zero entry fees or paid wallets',
      'Dedicated Solo, Duo & Squad tournament queues',
      'Structured weekly schedules and secure in-app room access',
    ],
    image: BRAND_ASSETS.tournamentsSchedule,
    imageAlt: 'Esports Arena Free Fire tournaments and match schedules mobile screens',
  },
  {
    id: 'spotlight-profile',
    eyebrow: 'Competitor Identity',
    title: 'Dedicated Player Profiles & Complete Match History',
    description:
      'Every competitor gets a unified mobile profile linking their Free Fire UID, rank milestones, achievement badges, and tournament history so squads can track progress from match to match.',
    bullets: [
      'Verified Free Fire IGN & UID profile binding',
      'Personal tournament log and progress milestones',
      'Instant overview of registered upcoming matches',
    ],
    image: BRAND_ASSETS.playerProfile,
    imageAlt: 'Esports Arena Android player profile screen presentation',
  },
  {
    id: 'spotlight-leaderboard',
    eyebrow: 'Verified Rankings',
    title: 'Transparent Results, Scoring & Live Leaderboards',
    description:
      'Every elimination and placement position feeds into verified post-match results and seasonal leaderboards—highlighting Top 3 podium finishers and ranked standings across the entire competitive circuit.',
    bullets: [
      'Clear placement + elimination point breakdowns',
      'Audited match results published inside the app',
      'Season-wide Player and Squad leaderboard standings',
    ],
    image: BRAND_ASSETS.leaderboardResults,
    imageAlt: 'Esports Arena global leaderboard and verified match results screen',
  },
];
