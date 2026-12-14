import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Database,
  ImageIcon,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';
import { BOOTSTRAPPED_ADMIN_EMAIL, FIREBASE_PROJECT_META } from '../../firebase/config';
import { FIRESTORE_COLLECTIONS } from '../../services/dataRepository';
import { DEFAULT_WEBSITE_CONFIG, PRESET_BANNERS } from '../../data/sampleData';
import {
  isRealApkDownloadUrl,
  validateApkUrlInput,
  validateBannerUrl,
  validateExternalLinkUrl,
  validateScreenshotUrl,
} from '../../utils/bannerUrl';
import { ResilientImage } from '../../components/common/ResilientImage';
import type {
  AboutHighlightItem,
  AdminActivityLog,
  AppFeatureItem,
  AppScreenshotItem,
  CommunityLinkItem,
  FaqItem,
} from '../../types/esports';

type WebsiteTab = 'hero' | 'features' | 'screenshots' | 'faq' | 'support';

const FEATURE_ICON_OPTIONS: Array<{ value: AppFeatureItem['iconKey']; label: string }> = [
  { value: 'users', label: 'Teams / Formats' },
  { value: 'clipboard', label: 'Registration' },
  { value: 'calendar', label: 'Schedules' },
  { value: 'key', label: 'Room Credentials' },
  { value: 'trophy', label: 'Match Results' },
  { value: 'crosshair', label: 'Kill & Placement Scoring' },
  { value: 'barChart', label: 'Leaderboard' },
  { value: 'bell', label: 'Notifications' },
  { value: 'userCheck', label: 'Player Profiles' },
];

function makeItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/* ======================= WEBSITE MANAGEMENT (SHOWCASE CMS) ======================= */
export function AdminWebsitePage() {
  const { store, updateWebsiteConfig } = useEsports();
  const [activeTab, setActiveTab] = useState<WebsiteTab>('hero');
  const [saving, setSaving] = useState(false);

  // Tab 1: Hero & About
  const [heroEyebrow, setHeroEyebrow] = useState(store.websiteConfig.heroEyebrow);
  const [heroTitle, setHeroTitle] = useState(store.websiteConfig.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(store.websiteConfig.heroSubtitle);
  const [heroBannerUrl, setHeroBannerUrl] = useState(store.websiteConfig.heroBannerUrl);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [aboutHeadline, setAboutHeadline] = useState(store.websiteConfig.aboutHeadline);
  const [aboutDescription, setAboutDescription] = useState(store.websiteConfig.aboutDescription);
  const [aboutSecondaryText, setAboutSecondaryText] = useState(store.websiteConfig.aboutSecondaryText);
  const [aboutHighlights, setAboutHighlights] = useState<AboutHighlightItem[]>(store.websiteConfig.aboutHighlights);
  const [announcementBannerEnabled, setAnnouncementBannerEnabled] = useState(
    store.websiteConfig.announcementBannerEnabled
  );
  const [maintenanceMode, setMaintenanceMode] = useState(store.websiteConfig.maintenanceMode);

  // Tab 2: App Features
  const [appFeatures, setAppFeatures] = useState<AppFeatureItem[]>(store.websiteConfig.appFeatures);

  // Tab 3: App Screenshots
  const [screenshots, setScreenshots] = useState<AppScreenshotItem[]>(store.websiteConfig.screenshots);
  const [newShotUrl, setNewShotUrl] = useState('');
  const [newShotTitle, setNewShotTitle] = useState('');
  const [newShotCaption, setNewShotCaption] = useState('');
  const [shotError, setShotError] = useState<string | null>(null);

  // Tab 4: FAQs
  const [faqs, setFaqs] = useState<FaqItem[]>(store.websiteConfig.faqs);

  // Tab 5: Contact & Support
  const [supportEmail, setSupportEmail] = useState(store.websiteConfig.supportEmail);
  const [supportResponseTime, setSupportResponseTime] = useState(store.websiteConfig.supportResponseTime);
  const [supportNotice, setSupportNotice] = useState(store.websiteConfig.supportNotice);
  const [operatingHours, setOperatingHours] = useState(store.websiteConfig.operatingHours);
  const [communityLinks, setCommunityLinks] = useState<CommunityLinkItem[]>(store.websiteConfig.communityLinks);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkDescription, setNewLinkDescription] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    setHeroEyebrow(store.websiteConfig.heroEyebrow);
    setHeroTitle(store.websiteConfig.heroTitle);
    setHeroSubtitle(store.websiteConfig.heroSubtitle);
    setHeroBannerUrl(store.websiteConfig.heroBannerUrl);
    setAboutHeadline(store.websiteConfig.aboutHeadline);
    setAboutDescription(store.websiteConfig.aboutDescription);
    setAboutSecondaryText(store.websiteConfig.aboutSecondaryText);
    setAboutHighlights(store.websiteConfig.aboutHighlights);
    setAnnouncementBannerEnabled(store.websiteConfig.announcementBannerEnabled);
    setMaintenanceMode(store.websiteConfig.maintenanceMode);
    setAppFeatures(store.websiteConfig.appFeatures);
    setScreenshots(store.websiteConfig.screenshots);
    setFaqs(store.websiteConfig.faqs);
    setSupportEmail(store.websiteConfig.supportEmail);
    setSupportResponseTime(store.websiteConfig.supportResponseTime);
    setSupportNotice(store.websiteConfig.supportNotice);
    setOperatingHours(store.websiteConfig.operatingHours);
    setCommunityLinks(store.websiteConfig.communityLinks);
  }, [store.websiteConfig]);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const bannerCheck = validateBannerUrl(heroBannerUrl);
    if (!bannerCheck.valid) {
      setActiveTab('hero');
      setBannerError(bannerCheck.error || 'Enter a valid HTTPS banner URL or select a preset.');
      return;
    }
    setBannerError(null);
    setSaving(true);
    try {
      await updateWebsiteConfig({
        heroEyebrow: heroEyebrow.trim(),
        heroTitle: heroTitle.trim(),
        heroSubtitle: heroSubtitle.trim(),
        heroBannerUrl: bannerCheck.normalizedUrl,
        announcementBannerEnabled,
        maintenanceMode,
        aboutHeadline: aboutHeadline.trim(),
        aboutDescription: aboutDescription.trim(),
        aboutSecondaryText: aboutSecondaryText.trim(),
        aboutHighlights: aboutHighlights.filter((h) => h.title.trim() || h.description.trim()),
        appFeatures: appFeatures.filter((f) => f.title.trim()),
        screenshots,
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
        supportEmail: supportEmail.trim(),
        supportResponseTime: supportResponseTime.trim(),
        supportNotice: supportNotice.trim(),
        discordHandle: '',
        operatingHours: operatingHours.trim(),
        communityLinks,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddScreenshot = () => {
    const check = validateScreenshotUrl(newShotUrl);
    if (!check.valid) {
      setShotError(check.error || 'Enter a valid HTTPS screenshot image URL.');
      return;
    }
    setShotError(null);
    setScreenshots((prev) => [
      ...prev,
      {
        id: makeItemId('shot'),
        url: check.normalizedUrl,
        title: newShotTitle.trim() || `Android Screen ${prev.length + 1}`,
        caption: newShotCaption.trim(),
      },
    ]);
    setNewShotUrl('');
    setNewShotTitle('');
    setNewShotCaption('');
  };

  const handleAddCommunityLink = () => {
    if (!newLinkLabel.trim()) {
      setLinkError('Enter a label for the official support resource (e.g. Help Center).');
      return;
    }
    const check = validateExternalLinkUrl(newLinkUrl);
    if (!check.valid) {
      setLinkError(check.error || 'Enter a valid https:// URL.');
      return;
    }
    const combined = `${newLinkLabel} ${check.normalizedUrl}`.toLowerCase();
    if (
      combined.includes('discord') ||
      combined.includes('whatsapp') ||
      combined.includes('wa.me')
    ) {
      setLinkError('WhatsApp and Discord community buttons are disabled for this website. Use official email or web support links.');
      return;
    }
    setLinkError(null);
    setCommunityLinks((prev) => [
      ...prev,
      {
        id: makeItemId('link'),
        label: newLinkLabel.trim(),
        url: check.normalizedUrl,
        description: newLinkDescription.trim(),
      },
    ]);
    setNewLinkLabel('');
    setNewLinkUrl('');
    setNewLinkDescription('');
  };

  const TABS: Array<{ id: WebsiteTab; label: string }> = [
    { id: 'hero', label: 'Hero & About' },
    { id: 'features', label: `App Features (${appFeatures.length})` },
    { id: 'screenshots', label: `Screenshots (${screenshots.length})` },
    { id: 'faq', label: `FAQ (${faqs.length})` },
    { id: 'support', label: 'Contact & Support' },
  ];

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Android App Showcase Content Manager</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Website Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            All showcase text, hero banner URL, features, real app screenshots, FAQs, and support links sync live via Firestore.
          </p>
        </div>
        <Link
          to="/admin/app-config"
          className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#111726] hover:bg-[#161E31] border border-slate-800 rounded-lg transition-colors whitespace-nowrap"
        >
          Manage APK Download →
        </Link>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-[#0C101B] border border-slate-800 rounded-xl w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSaveAll} className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-6">
        {/* TAB 1: HERO & ABOUT */}
        {activeTab === 'hero' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-white border-b border-slate-800 pb-2">
                Hero Section Content
              </h2>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Hero Eyebrow Label</label>
                <input
                  type="text"
                  value={heroEyebrow}
                  onChange={(e) => setHeroEyebrow(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Hero Headline</label>
                <input
                  type="text"
                  required
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Hero Introduction</label>
                <textarea
                  rows={3}
                  required
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                />
              </div>

              {/* Hero Banner URL + Preset Picker + Live Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Hero Banner Image URL (HTTPS or Built-In Preset)
                    </label>
                    <input
                      type="text"
                      value={heroBannerUrl}
                      onChange={(e) => {
                        setHeroBannerUrl(e.target.value);
                        if (bannerError) setBannerError(null);
                      }}
                      placeholder="https://cdn.yourdomain.com/hero-banner.jpg"
                      className={`w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border rounded-lg text-slate-100 ${
                        bannerError ? 'border-red-500/70' : 'border-slate-700/80'
                      }`}
                    />
                    {bannerError && <p className="text-xs text-red-400 mt-1">{bannerError}</p>}
                  </div>

                  <div>
                    <p className="text-[11px] text-slate-400 mb-1.5">Or choose a built-in esports backdrop:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_BANNERS.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => {
                            setHeroBannerUrl(preset.url);
                            setBannerError(null);
                          }}
                          className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                            heroBannerUrl === preset.url
                              ? 'border-blue-500 bg-blue-600/20 text-blue-300'
                              : 'border-slate-800 bg-[#0C101B] text-slate-400 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <p className="text-xs text-slate-400 mb-1.5">Live Hero Banner Preview</p>
                  <div className="aspect-[16/9] rounded-lg overflow-hidden bg-[#070A12] border border-slate-800">
                    <ResilientImage
                      src={heroBannerUrl}
                      alt="Hero banner preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-800">
              <h2 className="text-base font-semibold text-white">About Esports Arena Section</h2>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">About Headline</label>
                <input
                  type="text"
                  value={aboutHeadline}
                  onChange={(e) => setAboutHeadline(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Primary Description</label>
                  <textarea
                    rows={3}
                    value={aboutDescription}
                    onChange={(e) => setAboutDescription(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">App Participation Overview</label>
                  <textarea
                    rows={3}
                    value={aboutSecondaryText}
                    onChange={(e) => setAboutSecondaryText(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-300">Key Benefits (Shown beside About copy)</p>
                  <button
                    type="button"
                    onClick={() =>
                      setAboutHighlights((prev) => [
                        ...prev,
                        { id: makeItemId('ab'), title: '', description: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Benefit</span>
                  </button>
                </div>

                {aboutHighlights.map((item, idx) => (
                  <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#0C101B] border border-slate-800 rounded-lg p-3.5">
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setAboutHighlights((prev) =>
                            prev.map((h, i) => (i === idx ? { ...h, title: e.target.value } : h))
                          )
                        }
                        placeholder="Benefit title"
                        className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                      />
                    </div>
                    <div className="md:col-span-7">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          setAboutHighlights((prev) =>
                            prev.map((h, i) => (i === idx ? { ...h, description: e.target.value } : h))
                          )
                        }
                        placeholder="Short explanation"
                        className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end items-center">
                      <button
                        type="button"
                        aria-label="Remove benefit"
                        onClick={() => setAboutHighlights((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-5 pt-4 border-t border-slate-800 text-xs text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={announcementBannerEnabled}
                  onChange={(e) => setAnnouncementBannerEnabled(e.target.checked)}
                />
                <span>Display pinned announcement banner on Homepage</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                />
                <span>Enable Maintenance Notice flag</span>
              </label>
            </div>
          </div>
        )}

        {/* TAB 2: APP FEATURES */}
        {activeTab === 'features' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">App Features Grid</h2>
                <p className="text-xs text-slate-400">
                  Manage the Android app feature cards displayed on the Homepage and Download page.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAppFeatures(DEFAULT_WEBSITE_CONFIG.appFeatures)}
                  className="px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-[#0C101B] border border-slate-800 rounded-lg"
                >
                  Restore 7 Defaults
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAppFeatures((prev) => [
                      ...prev,
                      {
                        id: makeItemId('feat'),
                        title: '',
                        description: '',
                        iconKey: 'trophy',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Feature</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {appFeatures.map((feat, idx) => (
                <div
                  key={feat.id || idx}
                  className="bg-[#0C101B] border border-slate-800 rounded-lg p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-6">
                      <label className="block text-[11px] text-slate-400 mb-1">Feature Title</label>
                      <input
                        type="text"
                        value={feat.title}
                        onChange={(e) =>
                          setAppFeatures((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                          )
                        }
                        placeholder="e.g. Solo, Duo & Squad Tournaments"
                        className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                      />
                    </div>
                    <div className="md:col-span-5">
                      <label className="block text-[11px] text-slate-400 mb-1">Icon</label>
                      <select
                        value={feat.iconKey}
                        onChange={(e) =>
                          setAppFeatures((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, iconKey: e.target.value as AppFeatureItem['iconKey'] }
                                : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                      >
                        {FEATURE_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-1 flex items-end justify-end">
                      <button
                        type="button"
                        aria-label="Remove feature"
                        onClick={() => setAppFeatures((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Feature Description</label>
                    <textarea
                      rows={2}
                      value={feat.description}
                      onChange={(e) =>
                        setAppFeatures((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, description: e.target.value } : item))
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: APP SCREENSHOTS */}
        {activeTab === 'screenshots' && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-base font-semibold text-white">Real Android App Screenshots</h2>
              <p className="text-xs text-slate-400 mt-1">
                Paste direct HTTPS image URLs of real Android app screenshots (no Firebase Storage needed). If empty, the public site cleanly displays &ldquo;Official Android Screenshots Coming Soon&rdquo;.
              </p>
            </div>

            <div className="bg-[#0C101B] border border-slate-800 rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-white">Add Screenshot Image URL</p>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5">
                  <input
                    type="url"
                    value={newShotUrl}
                    onChange={(e) => {
                      setNewShotUrl(e.target.value);
                      if (shotError) setShotError(null);
                    }}
                    placeholder="https://cdn.yourdomain.com/app-screen-1.png"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
                <div className="md:col-span-3">
                  <input
                    type="text"
                    value={newShotTitle}
                    onChange={(e) => setNewShotTitle(e.target.value)}
                    placeholder="Title (e.g. Tournament Feed)"
                    className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
                <div className="md:col-span-3">
                  <input
                    type="text"
                    value={newShotCaption}
                    onChange={(e) => setNewShotCaption(e.target.value)}
                    placeholder="Short caption (optional)"
                    className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={handleAddScreenshot}
                    className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
              {shotError && <p className="text-xs text-red-400">{shotError}</p>}
            </div>

            {screenshots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {screenshots.map((shot, idx) => (
                  <div
                    key={shot.id || idx}
                    className="bg-[#0C101B] border border-slate-800 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[9/14] max-h-64 bg-[#070A12]">
                      <ResilientImage
                        src={shot.url}
                        alt={shot.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={shot.title}
                          onChange={(e) =>
                            setScreenshots((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s))
                            )
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-800 rounded text-white"
                        />
                        <input
                          type="text"
                          value={shot.caption}
                          onChange={(e) =>
                            setScreenshots((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, caption: e.target.value } : s))
                            )
                          }
                          placeholder="Caption"
                          className="w-full px-2.5 py-1.5 text-xs bg-[#070A12] border border-slate-800 rounded text-slate-300"
                        />
                        <p className="text-[10px] font-mono text-slate-500 truncate">{shot.url}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setScreenshots((prev) => prev.filter((_, i) => i !== idx))}
                        className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 pt-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Screenshot</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-8 text-center space-y-2">
                <ImageIcon className="w-6 h-6 text-slate-500 mx-auto" />
                <p className="text-sm font-medium text-slate-200">No app screenshots published yet</p>
                <p className="text-xs text-slate-400">
                  Add verified HTTPS screenshot URLs above, then click Save Website Changes to publish them live.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FAQ */}
        {activeTab === 'faq' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">Frequently Asked Questions</h2>
                <p className="text-xs text-slate-400">
                  Displayed on the Homepage FAQ accordion and Contact &amp; Support page.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFaqs((prev) => [
                    ...prev,
                    { id: makeItemId('faq'), question: '', answer: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={faq.id || idx} className="bg-[#0C101B] border border-slate-800 rounded-lg p-4 space-y-2.5">
                  <div className="flex items-start gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, question: e.target.value } : item))
                        )
                      }
                      placeholder="Question"
                      className="flex-1 px-3 py-2 text-xs font-medium bg-[#070A12] border border-slate-700/80 rounded-lg text-white"
                    />
                    <button
                      type="button"
                      aria-label="Remove FAQ"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                      )
                    }
                    placeholder="Clear, accurate answer"
                    className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-200"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CONTACT & SUPPORT */}
        {activeTab === 'support' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-white border-b border-slate-800 pb-2">
                Official Support Contact Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Support Email</label>
                  <input
                    type="email"
                    required
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Operating Hours</label>
                  <input
                    type="text"
                    value={operatingHours}
                    onChange={(e) => setOperatingHours(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Estimated Response Time</label>
                  <input
                    type="text"
                    value={supportResponseTime}
                    onChange={(e) => setSupportResponseTime(e.target.value)}
                    placeholder="e.g. Typically within 12–24 hours"
                    className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Support Section Overview Text</label>
                <textarea
                  rows={3}
                  value={supportNotice}
                  onChange={(e) => setSupportNotice(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-white">Additional Support Resource Links (Optional)</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Add official help portal or documentation links (WhatsApp and Discord community links are excluded).
                </p>
              </div>

              <div className="bg-[#0C101B] border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      value={newLinkLabel}
                      onChange={(e) => {
                        setNewLinkLabel(e.target.value);
                        if (linkError) setLinkError(null);
                      }}
                      placeholder="Label (e.g. Help Center)"
                      className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <input
                      type="url"
                      value={newLinkUrl}
                      onChange={(e) => {
                        setNewLinkUrl(e.target.value);
                        if (linkError) setLinkError(null);
                      }}
                      placeholder="https://support.yourdomain.com"
                      className="w-full px-3 py-2 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <input
                      type="text"
                      value={newLinkDescription}
                      onChange={(e) => setNewLinkDescription(e.target.value)}
                      placeholder="Short description (optional)"
                      className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
                    />
                  </div>
                  <div className="md:col-span-1">
                    <button
                      type="button"
                      onClick={handleAddCommunityLink}
                      className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
                {linkError && <p className="text-xs text-red-400">{linkError}</p>}
              </div>

              {communityLinks.length > 0 ? (
                <div className="divide-y divide-slate-800 bg-[#0C101B] border border-slate-800 rounded-xl">
                  {communityLinks.map((link, idx) => (
                    <div key={link.id || idx} className="p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">{link.label}</p>
                        <p className="text-xs font-mono text-blue-400 truncate">{link.url}</p>
                        {link.description && (
                          <p className="text-xs text-slate-400 mt-0.5">{link.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label="Remove link"
                        onClick={() => setCommunityLinks((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 text-slate-400 hover:text-red-400 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No additional external support links configured. Players can always email your support address or submit a verified ticket through Contact &amp; Support.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <p className="text-xs text-slate-400">
            Changes save to Cloud Firestore (/app_settings/website) and update the showcase immediately.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            {saving ? 'Saving Changes...' : 'Save Website Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ======================= APP CONFIGURATION ======================= */
export function AdminAppConfigPage() {
  const { store, updateAppConfig } = useEsports();
  const [currentVersion, setCurrentVersion] = useState(store.appConfig.currentVersion);
  const [apkFileSize, setApkFileSize] = useState(store.appConfig.apkFileSize);
  const [minAndroidVersion, setMinAndroidVersion] = useState(store.appConfig.minAndroidVersion);
  const [downloadUrl, setDownloadUrl] = useState(store.appConfig.downloadUrl);
  const [lastUpdated, setLastUpdated] = useState(store.appConfig.lastUpdated);
  const [forceUpdate, setForceUpdate] = useState(store.appConfig.forceUpdate);
  const [releaseNotesText, setReleaseNotesText] = useState(store.appConfig.releaseNotes.join('\n'));
  const [urlError, setUrlError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCurrentVersion(store.appConfig.currentVersion);
    setApkFileSize(store.appConfig.apkFileSize);
    setMinAndroidVersion(store.appConfig.minAndroidVersion);
    setDownloadUrl(store.appConfig.downloadUrl);
    setLastUpdated(store.appConfig.lastUpdated);
    setForceUpdate(store.appConfig.forceUpdate);
    setReleaseNotesText(store.appConfig.releaseNotes.join('\n'));
  }, [store.appConfig]);

  const previewHasRealApk = isRealApkDownloadUrl(downloadUrl);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateApkUrlInput(downloadUrl);
    if (!check.valid) {
      setUrlError(check.error || 'Enter a valid HTTPS APK download URL or leave blank for Coming Soon.');
      return;
    }
    setUrlError(null);
    setSaving(true);
    try {
      await updateAppConfig({
        currentVersion: currentVersion.trim(),
        apkFileSize: apkFileSize.trim(),
        minAndroidVersion: minAndroidVersion.trim(),
        downloadUrl: check.normalizedUrl,
        lastUpdated: lastUpdated.trim(),
        forceUpdate,
        releaseNotes: releaseNotesText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Android APK Distribution Controls</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            App Configuration
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure the official Android APK version, file size, release date, and hosted HTTPS APK URL.
          </p>
        </div>
        <Link
          to="/admin/website"
          className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#111726] hover:bg-[#161E31] border border-slate-800 rounded-lg transition-colors whitespace-nowrap"
        >
          Manage Website Showcase
        </Link>
      </div>

      {/* Live Public Button Status Indicator */}
      <div className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-4 flex items-start gap-3">
        {previewHasRealApk ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        ) : (
          <Clock className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        )}
        <div className="text-xs space-y-1">
          <p className="font-semibold text-white">
            Public Download Status:{' '}
            <span className={previewHasRealApk ? 'text-emerald-400' : 'text-blue-400'}>
              {previewHasRealApk ? 'Live Direct APK Download Active' : 'Displaying "Coming Soon"'}
            </span>
          </p>
          <p className="text-slate-400 leading-relaxed">
            {previewHasRealApk
              ? 'Visitors clicking Download Android App will be directed to your configured HTTPS APK file.'
              : 'No external HTTPS APK URL is currently configured. The public site will honestly display "Android APK — Coming Soon" with no fake download link.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Current Version</label>
            <input
              type="text"
              required
              value={currentVersion}
              onChange={(e) => setCurrentVersion(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">APK File Size</label>
            <input
              type="text"
              required
              value={apkFileSize}
              onChange={(e) => setApkFileSize(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Release Date</label>
            <input
              type="text"
              required
              value={lastUpdated}
              onChange={(e) => setLastUpdated(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Minimum Android OS</label>
            <input
              type="text"
              required
              value={minAndroidVersion}
              onChange={(e) => setMinAndroidVersion(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">
              Hosted APK Download URL (Leave blank for Coming Soon)
            </label>
            <input
              type="text"
              value={downloadUrl}
              onChange={(e) => {
                setDownloadUrl(e.target.value);
                if (urlError) setUrlError(null);
              }}
              placeholder="https://releases.yourdomain.com/esports-arena.apk"
              className={`w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border rounded-lg text-slate-100 ${
                urlError ? 'border-red-500/70' : 'border-slate-700/80'
              }`}
            />
            {urlError && <p className="text-xs text-red-400 mt-1">{urlError}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1.5">Release Notes (one per line)</label>
          <textarea
            rows={4}
            value={releaseNotesText}
            onChange={(e) => setReleaseNotesText(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={forceUpdate}
            onChange={(e) => setForceUpdate(e.target.checked)}
          />
          <span>Require mandatory update prompt on older Android clients</span>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors"
          >
            {saving ? 'Saving...' : 'Save App Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ======================= ADMIN ACTIVITY LOGS ======================= */
export function AdminLogsPage() {
  const { store } = useEsports();
  const [categoryFilter, setCategoryFilter] = useState<'All' | AdminActivityLog['category']>('All');

  const filtered = store.adminLogs.filter((l) =>
    categoryFilter === 'All' ? true : l.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-blue-400">Audit Trail & Security Governance</p>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
            Admin Activity Logs
          </h1>
        </div>
        <select
          aria-label="Filter log category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | AdminActivityLog['category'])}
          className="px-3.5 py-2 text-sm bg-[#0C101B] border border-slate-800 rounded-lg text-slate-200 w-fit"
        >
          <option value="All">All Categories</option>
          <option value="Tournament">Tournament</option>
          <option value="Room">Room</option>
          <option value="Player">Player</option>
          <option value="Result">Result</option>
          <option value="Support">Support</option>
          <option value="System">System</option>
        </select>
      </div>

      <div className="bg-[#111726] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0C101B] text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-medium">Timestamp</th>
                <th className="py-3.5 px-4 font-medium">Admin</th>
                <th className="py-3.5 px-4 font-medium">Category</th>
                <th className="py-3.5 px-4 font-medium">Action & Target</th>
                <th className="py-3.5 px-4 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#161E31]/60">
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-200 whitespace-nowrap">{log.adminName}</td>
                  <td className="py-3.5 px-4 text-xs font-mono text-blue-400 whitespace-nowrap">{log.category}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-white block">{log.action}</span>
                    <span className="text-xs text-slate-400">{log.target}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-400">{log.details}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No admin activity log entries match this filter yet.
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

/* ======================= SETTINGS & FIREBASE ARCHITECTURE ======================= */
export function AdminSettingsPage() {
  const {
    store,
    dataSourceMode,
    dataSourceLabel,
    connectionState,
    connectionMessage,
    setDataSourceMode,
    retestConnection,
    updatePlatformSettings,
    addAdminUser,
    toggleAdminUserActive,
    seedFirestoreWithStarterData,
    resetPreviewData,
  } = useEsports();

  const [primaryServerRegion, setPrimaryServerRegion] = useState(store.platformSettings.primaryServerRegion);
  const [pointsPerKill, setPointsPerKill] = useState(store.platformSettings.pointsPerKill);
  const [booyahBonusPoints, setBooyahBonusPoints] = useState(store.platformSettings.booyahBonusPoints);
  const [roomReleaseMinutesBefore, setRoomReleaseMinutesBefore] = useState(
    store.platformSettings.roomReleaseMinutesBefore
  );
  const [allowPublicRegistrations, setAllowPublicRegistrations] = useState(
    store.platformSettings.allowPublicRegistrations
  );

  // Add Admin User form state
  const [adminUid, setAdminUid] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminDisplayName, setAdminDisplayName] = useState('');
  const [adminRole, setAdminRole] = useState<'super_admin' | 'moderator'>('moderator');
  const [seeding, setSeeding] = useState(false);
  const [testingConn, setTestingConn] = useState(false);

  React.useEffect(() => {
    setPrimaryServerRegion(store.platformSettings.primaryServerRegion);
    setPointsPerKill(store.platformSettings.pointsPerKill);
    setBooyahBonusPoints(store.platformSettings.booyahBonusPoints);
    setRoomReleaseMinutesBefore(store.platformSettings.roomReleaseMinutesBefore);
    setAllowPublicRegistrations(store.platformSettings.allowPublicRegistrations);
  }, [store.platformSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePlatformSettings({
      primaryServerRegion,
      pointsPerKill: Number(pointsPerKill),
      booyahBonusPoints: Number(booyahBonusPoints),
      roomReleaseMinutesBefore: Number(roomReleaseMinutesBefore),
      allowPublicRegistrations,
    });
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUid.trim() || !adminEmail.trim() || !adminDisplayName.trim()) return;
    await addAdminUser({
      uid: adminUid.trim(),
      email: adminEmail.trim(),
      displayName: adminDisplayName.trim(),
      role: adminRole,
    });
    setAdminUid('');
    setAdminEmail('');
    setAdminDisplayName('');
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedFirestoreWithStarterData();
    } finally {
      setSeeding(false);
    }
  };

  const handleRetest = async () => {
    setTestingConn(true);
    try {
      await retestConnection();
    } finally {
      setTestingConn(false);
    }
  };

  const connectionColor =
    connectionState === 'connected'
      ? 'text-emerald-400'
      : connectionState === 'offline' || connectionState === 'error'
        ? 'text-red-400'
        : 'text-amber-400';

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <p className="text-xs font-mono text-blue-400">Platform Governance & Cloud Firestore Control</p>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide mt-1">
          Settings
        </h1>
      </div>

      {/* Platform Competition Settings */}
      <form onSubmit={handleSave} className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5">
        <h2 className="text-base font-semibold text-white border-b border-slate-800/80 pb-3">
          Free Fire Competition Parameters
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Supported Game (Locked)</label>
            <input
              type="text"
              disabled
              value="Free Fire ONLY"
              className="w-full px-3.5 py-2 text-sm bg-[#070A12]/60 border border-slate-800 rounded-lg text-slate-400 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Entry System (Locked)</label>
            <input
              type="text"
              disabled
              value="100% Free Entry (No payments or wagering)"
              className="w-full px-3.5 py-2 text-sm bg-[#070A12]/60 border border-slate-800 rounded-lg text-emerald-400/80 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs text-slate-300 mb-1.5">Primary Server Region</label>
            <input
              type="text"
              value={primaryServerRegion}
              onChange={(e) => setPrimaryServerRegion(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Points / Kill</label>
            <input
              type="number"
              min={1}
              value={pointsPerKill}
              onChange={(e) => setPointsPerKill(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Booyah Placement Pts</label>
            <input
              type="number"
              min={1}
              value={booyahBonusPoints}
              onChange={(e) => setBooyahBonusPoints(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Room Release (min prior)</label>
            <input
              type="number"
              min={5}
              max={60}
              value={roomReleaseMinutesBefore}
              onChange={(e) => setRoomReleaseMinutesBefore(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={allowPublicRegistrations}
            onChange={(e) => setAllowPublicRegistrations(e.target.checked)}
          />
          <span>Allow new public free-entry tournament registrations</span>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
          >
            Save Platform Settings
          </button>
        </div>
      </form>

      {/* Firebase Live Backend & Data Source Control */}
      <section className="bg-[#0C101B] border border-slate-800/80 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-base font-semibold text-white">Firebase Backend & Data Source</h2>
              <p className="text-xs text-slate-400">Active adapter: {dataSourceLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#070A12] border border-slate-800 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setDataSourceMode('firebase_firestore')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                dataSourceMode === 'firebase_firestore'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Live Firestore
            </button>
            <button
              type="button"
              onClick={() => setDataSourceMode('sample_preview')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                dataSourceMode === 'sample_preview'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Local Demo Preview
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#111726] border border-slate-800/80 rounded-lg p-3.5">
            <span className="text-slate-400 block">Connection State</span>
            <span className={`font-mono font-semibold mt-1 block capitalize ${connectionColor}`}>
              {connectionState}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">{connectionMessage}</span>
          </div>
          <div className="bg-[#111726] border border-slate-800/80 rounded-lg p-3.5">
            <span className="text-slate-400 block">Firebase Project ID</span>
            <span className="font-mono text-slate-200 mt-1 block truncate">
              {FIREBASE_PROJECT_META.projectId}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block truncate">
              Starter Tier · Auth & Firestore (No Storage required)
            </span>
          </div>
          <div className="bg-[#111726] border border-slate-800/80 rounded-lg p-3.5">
            <span className="text-slate-400 block">Firestore Database ID</span>
            <span className="font-mono text-slate-200 mt-1 block truncate" title={FIREBASE_PROJECT_META.firestoreDatabaseId}>
              {FIREBASE_PROJECT_META.firestoreDatabaseId}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Demo & production strictly separated
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRetest}
            disabled={testingConn}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white bg-[#111726] border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingConn ? 'animate-spin' : ''}`} />
            <span>{testingConn ? 'Testing...' : 'Test Firestore Connection'}</span>
          </button>

          {dataSourceMode === 'firebase_firestore' ? (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{seeding ? 'Seeding Firestore...' : 'Seed 10 Starter Docs to Firestore'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void resetPreviewData()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white bg-[#111726] border border-slate-700/80 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Local Demo Data</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
          {Object.values(FIRESTORE_COLLECTIONS).map((col) => (
            <div
              key={col}
              className="px-3 py-1.5 text-xs font-mono text-slate-300 bg-[#111726] border border-slate-800/80 rounded-md truncate"
            >
              /{col}
            </div>
          ))}
        </div>
      </section>

      {/* Authorized Admin Users (/admin_users) */}
      <section className="bg-[#111726] border border-slate-800/80 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-3">
          <ShieldCheck className="w-5 h-5 text-blue-400" />
          <div>
            <h2 className="text-base font-semibold text-white">Authorized Admin Users (/admin_users)</h2>
            <p className="text-xs text-slate-400">
              Enforced server-side by Firestore Security Rules. Only UIDs listed here (or the bootstrapped owner email) can create, edit, or publish official tournament records.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Firebase Auth UID *</label>
            <input
              type="text"
              required
              value={adminUid}
              onChange={(e) => setAdminUid(e.target.value)}
              placeholder="Paste Firebase UID"
              className="w-full px-3 py-2 text-xs font-mono bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Admin Email *</label>
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@domain.com"
              className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Display Name *</label>
            <input
              type="text"
              required
              value={adminDisplayName}
              onChange={(e) => setAdminDisplayName(e.target.value)}
              placeholder="Tournament Ops"
              className="w-full px-3 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            />
          </div>
          <div className="flex gap-2">
            <select
              aria-label="Admin role"
              value={adminRole}
              onChange={(e) => setAdminRole(e.target.value as 'super_admin' | 'moderator')}
              className="flex-1 px-2.5 py-2 text-xs bg-[#070A12] border border-slate-700/80 rounded-lg text-slate-100"
            >
              <option value="moderator">Moderator</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <button
              type="submit"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg whitespace-nowrap"
            >
              Add Admin
            </button>
          </div>
        </form>

        <div className="bg-[#0C101B] border border-slate-800/80 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-slate-300">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-white">Server-Side Security Active:</strong> Firestore Security Rules block non-admin accounts from writing to{' '}
            <span className="font-mono text-slate-200">/tournaments</span>,{' '}
            <span className="font-mono text-slate-200">/matches</span>,{' '}
            <span className="font-mono text-slate-200">/rooms</span>,{' '}
            <span className="font-mono text-slate-200">/results</span>,{' '}
            <span className="font-mono text-slate-200">/leaderboard</span>,{' '}
            <span className="font-mono text-slate-200">/announcements</span>,{' '}
            <span className="font-mono text-slate-200">/app_settings</span>, and{' '}
            <span className="font-mono text-slate-200">/admin_users</span>.
          </p>
        </div>

        <div className="overflow-x-auto border border-slate-800/80 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0C101B] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3.5 font-medium">Display Name</th>
                <th className="py-2.5 px-3.5 font-medium">Email</th>
                <th className="py-2.5 px-3.5 font-medium">Firebase UID</th>
                <th className="py-2.5 px-3.5 font-medium">Role</th>
                <th className="py-2.5 px-3.5 font-medium">Status</th>
                <th className="py-2.5 px-3.5 font-medium text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {store.adminUsers.map((adm) => {
                const isOwner = adm.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
                return (
                  <tr key={adm.uid} className="hover:bg-[#161E31]/60">
                    <td className="py-2.5 px-3.5 font-medium text-white">{adm.displayName}</td>
                    <td className="py-2.5 px-3.5 text-slate-300">{adm.email}</td>
                    <td className="py-2.5 px-3.5 font-mono text-slate-400">{adm.uid}</td>
                    <td className="py-2.5 px-3.5 font-mono text-blue-400">{adm.role}</td>
                    <td className="py-2.5 px-3.5">
                      <span className={adm.active ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
                        {adm.active ? 'Active' : 'Revoked'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-right">
                      {isOwner ? (
                        <span className="font-mono text-[11px] text-slate-500">Primary Owner</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void toggleAdminUserActive(adm.uid, !adm.active)}
                          className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                            adm.active
                              ? 'text-red-300 border-red-500/30 bg-red-950/30 hover:bg-red-900/40'
                              : 'text-emerald-300 border-emerald-500/30 bg-emerald-950/30 hover:bg-emerald-900/40'
                          }`}
                        >
                          {adm.active ? 'Revoke Access' : 'Restore Access'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {store.adminUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No additional /admin_users records yet. Bootstrapped owner ({BOOTSTRAPPED_ADMIN_EMAIL}) has full super-admin access.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
