import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  CalendarClock,
  ExternalLink,
  FilePlus2,
  Globe,
  HeadphonesIcon,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  Shield,
  ShieldAlert,
  Smartphone,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import { BrandLogo } from '../common/BrandLogo';

export interface AdminNavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const ADMIN_NAV_GROUPS: Array<{ title: string; items: AdminNavItem[] }> = [
  {
    title: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Competitions',
    items: [
      { to: '/admin/tournaments', label: 'Tournament Management', icon: Trophy },
      { to: '/admin/create-tournament', label: 'Create Tournament', icon: FilePlus2 },
      { to: '/admin/matches', label: 'Match Management', icon: CalendarClock },
      { to: '/admin/rooms', label: 'Room Management', icon: KeyRound },
      { to: '/admin/results', label: 'Results Management', icon: Award },
      { to: '/admin/leaderboard', label: 'Leaderboard Management', icon: Shield },
    ],
  },
  {
    title: 'Participants',
    items: [
      { to: '/admin/players', label: 'Player Management', icon: UserCheck },
      { to: '/admin/teams', label: 'Team Management', icon: Users },
    ],
  },
  {
    title: 'Communications & Ops',
    items: [
      { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
      { to: '/admin/support', label: 'Support Reports', icon: HeadphonesIcon },
    ],
  },
  {
    title: 'Platform & Governance',
    items: [
      { to: '/admin/website', label: 'Website Management', icon: Globe },
      { to: '/admin/app-config', label: 'App Configuration', icon: Smartphone },
      { to: '/admin/logs', label: 'Admin Activity Logs', icon: Activity },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function getBreadcrumbLabel(pathname: string): string {
  for (const group of ADMIN_NAV_GROUPS) {
    for (const item of group.items) {
      if (item.end ? pathname === item.to : pathname.startsWith(item.to) && item.to !== '/admin') {
        return item.label;
      }
    }
  }
  return 'Dashboard';
}

export function AdminLayout() {
  const {
    adminSession,
    authReady,
    currentUser,
    dataSourceMode,
    dataSourceLabel,
    setDataSourceMode,
    signInWithGoogle,
    loginDemoAdmin,
    logoutAdmin,
  } = useEsports();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const location = useLocation();

  const handleGoogleAdminLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady && dataSourceMode === 'firebase_firestore') {
    return (
      <div className="min-h-screen bg-[#070A12] text-slate-300 flex items-center justify-center">
        <p className="text-sm font-mono">Verifying Firebase administrator session...</p>
      </div>
    );
  }

  // Protected /admin Gate — Server-enforced via Firestore RBAC (admin_users + bootstrapped owner)
  if (!adminSession.isAuthorizedAdmin) {
    const isSignedInNonAdmin = dataSourceMode === 'firebase_firestore' && Boolean(currentUser);

    return (
      <div className="min-h-screen bg-[#070A12] text-slate-100 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#0C101B] border border-slate-800 rounded-xl p-8 space-y-6">
          <div className="space-y-3">
            <Link to="/" className="inline-block">
              <BrandLogo size="md" />
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold text-white tracking-wide">
                Protected Admin Console
              </h1>
              <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                {dataSourceMode === 'firebase_firestore'
                  ? 'Sign in with an authorized administrator Google account. Admin writes are strictly enforced server-side by Firestore Security Rules.'
                  : 'Currently inspecting isolated Local Demo Preview mode.'}
              </p>
            </div>
          </div>

          {isSignedInNonAdmin ? (
            <div className="space-y-4">
              <div className="bg-red-950/30 border border-red-500/30 rounded-lg p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-red-400 text-sm font-semibold">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Access Denied — Admin Role Required</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Signed in as <span className="font-mono text-white">{currentUser?.email}</span>, which is a Player account and is not listed in <code className="font-mono">/admin_users</code>.
                </p>
                <p className="text-[11px] font-mono text-slate-400 pt-1">
                  Your UID: {currentUser?.uid}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void logoutAdmin()}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#161E31] hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors"
              >
                Sign Out & Switch Account
              </button>
            </div>
          ) : dataSourceMode === 'firebase_firestore' ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleAdminLogin()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>{signingIn ? 'Authenticating...' : 'Sign In with Google (Admin)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDataSourceMode('sample_preview');
                  loginDemoAdmin('director@esportsarena.gg', 'Demo Reviewer');
                }}
                className="w-full px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white bg-[#111726] border border-slate-800 rounded-lg transition-colors"
              >
                Switch to Local Demo Preview Mode
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => loginDemoAdmin('director@esportsarena.gg', 'Demo Reviewer')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>Enter Demo Admin Console</span>
              </button>
              <button
                type="button"
                onClick={() => setDataSourceMode('firebase_firestore')}
                className="w-full px-4 py-2.5 text-xs font-medium text-blue-400 hover:text-blue-300 bg-[#111726] border border-slate-800 rounded-lg transition-colors"
              >
                Switch to Live Firebase Auth
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <Link to="/" className="hover:text-white transition-colors">
              ← Return to Public Site
            </Link>
            <span className="font-mono text-slate-500">{dataSourceLabel}</span>
          </div>
        </div>
      </div>
    );
  }

  const currentSection = getBreadcrumbLabel(location.pathname);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C101B] border-r border-slate-800/80">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin navigation">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-2 text-[11px] font-semibold text-slate-500 tracking-wide">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-blue-600/15 text-blue-400'
                          : 'text-slate-300 hover:text-white hover:bg-[#111726]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800/80 space-y-3 shrink-0">
        <div className="px-2">
          <p className="text-xs font-semibold text-slate-200 truncate">{adminSession.adminName}</p>
          <p className="text-[11px] text-slate-500 truncate">{adminSession.adminEmail}</p>
          <p className="text-[10px] font-mono text-blue-400 mt-0.5">{adminSession.role}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#111726] border border-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>
          <button
            type="button"
            onClick={() => void logoutAdmin()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-red-400 bg-[#111726] border border-slate-800 rounded-lg transition-colors whitespace-nowrap"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85vw] h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/70" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#070A12]/95 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white border border-slate-800 rounded-lg"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">Admin</span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-100 truncate">{currentSection}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs font-mono text-slate-400 whitespace-nowrap">
              {dataSourceLabel}
            </span>
            <Link
              to="/admin/create-tournament"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Create Tournament</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
