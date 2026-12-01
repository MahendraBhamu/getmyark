import React, { useState, useMemo, useEffect } from 'react';
import categoriesMeta from '../../data/categories.json';
import {
  loadPublishedOpportunities,
  savePublishedOpportunities,
  resetPublishedOpportunities,
  loadPendingSubmissions,
  savePendingSubmissions,
  exportCatalogJson,
  loadScraperRuns,
  fetchCatalogFromApi,
} from '../../services/opportunityStore';
import {
  isOpportunityClosingSoon,
  isOpportunityExpired,
  getSafeHostname,
} from '../../utils/opportunityUtils';
import {
  ShieldCheck,
  LayoutDashboard,
  ListChecks,
  Inbox,
  MessageCircle,
  Plus,
  Download,
  RotateCcw,
  LogOut,
  ArrowLeft,
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  AlertTriangle,
  Copy,
  ExternalLink,
  Lock,
  Bot,
  Play,
  Clock,
  Terminal,
  Upload,
} from 'lucide-react';

const ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || 'myark-admin-2026';
const SESSION_KEY = 'myark_admin_auth';

const ORGANIZER_TYPES = [
  'Government',
  'Autonomous/Academic',
  'Private/Foundation',
  'International',
];

const EMPTY_FORM = {
  id: '',
  title: '',
  shortTitle: '',
  category: 'olympiads',
  organizer: '',
  organizerType: 'Government',
  eligibleGrades: [6, 7, 8, 9, 10],
  feeAmount: 0,
  deadline: '',
  eventDate: 'Announced on portal',
  format: 'Online',
  prize: '',
  prizeSummary: '',
  officialUrl: '',
  howToApply: '',
  featured: false,
};

export default function AdminPanel({ onExit, onCatalogUpdated }) {
  const [isAuthed, setIsAuthed] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === '1'
  );
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState('overview');
  const [opportunities, setOpportunities] = useState(() => loadPublishedOpportunities());
  const [pending, setPending] = useState(() => loadPendingSubmissions());
  const [selectedPendingIds, setSelectedPendingIds] = useState([]);
  const [confidenceFilter, setConfidenceFilter] = useState('all');
  const [scraperRuns] = useState(() => loadScraperRuns());
  const [selectedRunId, setSelectedRunId] = useState(() => loadScraperRuns()[0]?.id || '');

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [catalogSort, setCatalogSort] = useState('default');
  const [editingItem, setEditingItem] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  useEffect(() => {
    let cancelled = false;
    fetchCatalogFromApi().then((apiItems) => {
      if (!cancelled && Array.isArray(apiItems) && apiItems.length > 0) {
        setOpportunities(apiItems);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const [selectedBroadcastId, setSelectedBroadcastId] = useState(
    () => opportunities[0]?.id || ''
  );
  const [copiedMsg, setCopiedMsg] = useState(false);

  const syncPublished = (nextList) => {
    setOpportunities(nextList);
    savePublishedOpportunities(nextList);
    onCatalogUpdated?.(nextList);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setIsAuthed(true);
      setAuthError('');
    } else {
      setAuthError('Invalid admin passcode.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthed(false);
    setPasscode('');
  };

  const stats = useMemo(() => {
    const closingSoon = opportunities.filter((o) => isOpportunityClosingSoon(o)).length;
    const expired = opportunities.filter((o) => isOpportunityExpired(o)).length;
    const invalidUrls = opportunities.filter(
      (o) => !o.officialUrl || !o.officialUrl.startsWith('http')
    ).length;
    const totalViews = opportunities.reduce((sum, o) => sum + Number(o.viewCount || 0), 0);
    const totalApplyClicks = opportunities.reduce((sum, o) => sum + Number(o.applyClickCount || 0), 0);
    const totalShares = opportunities.reduce((sum, o) => sum + Number(o.shareCount || 0), 0);
    return {
      total: opportunities.length,
      closingSoon,
      expired,
      pendingCount: pending.length,
      invalidUrls,
      totalViews,
      totalApplyClicks,
      totalShares,
    };
  }, [opportunities, pending]);

  const topClicked = useMemo(() => {
    return [...opportunities]
      .filter((o) => (o.viewCount || 0) + (o.applyClickCount || 0) + (o.shareCount || 0) > 0)
      .sort(
        (a, b) =>
          (b.applyClickCount || 0) - (a.applyClickCount || 0) ||
          (b.viewCount || 0) - (a.viewCount || 0)
      )
      .slice(0, 10);
  }, [opportunities]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = opportunities.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
    if (catalogSort === 'apply') {
      return [...list].sort((a, b) => (b.applyClickCount || 0) - (a.applyClickCount || 0));
    }
    if (catalogSort === 'views') {
      return [...list].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    }
    if (catalogSort === 'shares') {
      return [...list].sort((a, b) => (b.shareCount || 0) - (a.shareCount || 0));
    }
    return list;
  }, [opportunities, search, catFilter, catalogSort]);

  const openCreateModal = () => {
    setEditingItem('new');
    setFormState(EMPTY_FORM);
  };

  const openEditModal = (item) => {
    setEditingItem(item.id);
    setFormState({
      id: item.id,
      title: item.title || '',
      shortTitle: item.shortTitle || '',
      category: item.category || 'olympiads',
      organizer: item.organizer || '',
      organizerType: item.organizerType || 'Government',
      eligibleGrades: Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [6, 7, 8, 9, 10],
      feeAmount: Number(item.feeAmount || 0),
      deadline: item.deadline || '',
      eventDate: item.eventDate || 'Announced on portal',
      format: item.format || 'Online',
      prize: item.prize || '',
      prizeSummary: item.prizeSummary || '',
      officialUrl: item.officialUrl || '',
      howToApply: item.howToApply || '',
      featured: Boolean(item.featured),
    });
  };

  const toggleGrade = (g) => {
    const exists = formState.eligibleGrades.includes(g);
    if (exists && formState.eligibleGrades.length === 1) return;
    const next = exists
      ? formState.eligibleGrades.filter((x) => x !== g)
      : [...formState.eligibleGrades, g].sort((a, b) => a - b);
    setFormState({ ...formState, eligibleGrades: next });
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.organizer.trim() || !formState.officialUrl.trim()) {
      return;
    }

    const grades = formState.eligibleGrades;
    const gradeRange = `Class ${grades[0]} - ${grades[grades.length - 1]}`;
    const feeAmt = Number(formState.feeAmount || 0);
    const normalizedUrl = formState.officialUrl.startsWith('http')
      ? formState.officialUrl.trim()
      : `https://${formState.officialUrl.trim()}`;

    if (editingItem === 'new') {
      const slug =
        formState.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 40) || `opp-${Date.now()}`;

      const newOpp = {
        id: opportunities.some((o) => o.id === slug) ? `${slug}-${Date.now()}` : slug,
        title: formState.title.trim(),
        shortTitle: formState.shortTitle.trim() || formState.title.trim().slice(0, 24),
        category: formState.category,
        subCategory: categoriesMeta[formState.category]?.name || 'Competition',
        organizer: formState.organizer.trim(),
        organizerType: formState.organizerType,
        eligibleGrades: grades,
        gradeRange,
        minAge: 6,
        maxAge: 18,
        eligibilitySummary: [`Eligible for ${gradeRange}`, 'Open to Indian school students'],
        registrationMode: 'Individual / School',
        format: formState.format,
        location: 'Pan-India',
        fee: feeAmt === 0 ? 'Free' : `₹${feeAmt}`,
        feeAmount: feeAmt,
        prize: formState.prize.trim() || 'Certificates & Awards',
        prizeSummary: formState.prizeSummary.trim() || formState.prize.trim() || 'Merit recognition',
        deadline: formState.deadline.trim() || 'Announced soon',
        eventDate: formState.eventDate.trim() || 'Announced on portal',
        pipeline: ['Step 1: Register on official portal', 'Step 2: Participate & qualify'],
        howToApply: formState.howToApply.trim() || `Apply via ${normalizedUrl}`,
        officialUrl: normalizedUrl,
        syllabusUrl: normalizedUrl,
        featured: formState.featured,
        tags: [formState.organizerType, gradeRange],
        isVerified: true,
      };
      syncPublished([newOpp, ...opportunities]);
    } else {
      const updated = opportunities.map((item) =>
        item.id === editingItem
          ? {
              ...item,
              title: formState.title.trim(),
              shortTitle: formState.shortTitle.trim() || item.shortTitle,
              category: formState.category,
              organizer: formState.organizer.trim(),
              organizerType: formState.organizerType,
              eligibleGrades: grades,
              gradeRange,
              fee: feeAmt === 0 ? 'Free' : `₹${feeAmt}`,
              feeAmount: feeAmt,
              deadline: formState.deadline.trim(),
              eventDate: formState.eventDate.trim(),
              format: formState.format,
              prize: formState.prize.trim(),
              prizeSummary: formState.prizeSummary.trim(),
              officialUrl: normalizedUrl,
              howToApply: formState.howToApply.trim(),
              featured: formState.featured,
            }
          : item
      );
      syncPublished(updated);
    }
    setEditingItem(null);
  };

  const handleDelete = (id) => {
    syncPublished(opportunities.filter((o) => o.id !== id));
  };

  const handleApprovePending = (sub) => {
    const nextPending = pending.filter((p) => p.id !== sub.id);
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    const { submittedAt: _submittedAt, ...cleanOpp } = sub;
    syncPublished([{ ...cleanOpp, isVerified: true }, ...opportunities]);
  };

  const handleRejectPending = (id) => {
    const nextPending = pending.filter((p) => p.id !== id);
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    setSelectedPendingIds((prev) => prev.filter((x) => x !== id));
  };

  const visiblePending = useMemo(() => {
    if (confidenceFilter === 'all') return pending;
    return pending.filter((p) => (p.confidenceTier || 'medium') === confidenceFilter);
  }, [pending, confidenceFilter]);

  const toggleSelectPending = (id) => {
    setSelectedPendingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = () => {
    if (selectedPendingIds.length === 0) return;
    const selectedSet = new Set(selectedPendingIds);
    const toPublish = pending
      .filter((p) => selectedSet.has(p.id))
      .map((sub) => {
        const { submittedAt: _s, confidenceScore: _cs, confidenceTier: _ct, ...clean } = sub;
        return { ...clean, isVerified: true };
      });
    const nextPending = pending.filter((p) => !selectedSet.has(p.id));
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    setSelectedPendingIds([]);
    syncPublished([...toPublish, ...opportunities]);
  };

  const handleBulkReject = () => {
    if (selectedPendingIds.length === 0) return;
    const selectedSet = new Set(selectedPendingIds);
    const nextPending = pending.filter((p) => !selectedSet.has(p.id));
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    setSelectedPendingIds([]);
  };

  const handleResetSeed = () => {
    const seed = resetPublishedOpportunities();
    setOpportunities(seed);
    onCatalogUpdated?.(seed);
  };

  const broadcastTarget =
    opportunities.find((o) => o.id === selectedBroadcastId) || opportunities[0];

  const activeRun =
    scraperRuns.find((r) => r.id === selectedRunId) || scraperRuns[0];
  const [scanHint, setScanHint] = useState('');

  const handleTriggerScrape = async () => {
    try {
      await navigator.clipboard.writeText('npm run scan');
      setScanHint('Copied. Run npm run scan in this project, then refresh.');
    } catch {
      setScanHint('Run npm run scan in this project, then refresh.');
    }
  };

  const broadcastText = broadcastTarget
    ? `🔔 *Myark alert · ${broadcastTarget.gradeRange}*\n\n📌 *${broadcastTarget.title}*\n🏢 Organizer: ${broadcastTarget.organizer}\n🏆 Prize: ${broadcastTarget.prizeSummary || broadcastTarget.prize}\n💰 Entry fee: ${broadcastTarget.feeAmount === 0 ? 'Free' : `₹${broadcastTarget.feeAmount}`}\n⏳ Deadline: ${broadcastTarget.deadline}\n\n👉 Check fit & apply: https://myark.in/o/${broadcastTarget.id}/\n\nShare with students, parents, and teachers.`
    : '';

  if (!isAuthed) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-4 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <div className="absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-myark/15 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-myark-subtle/70 blur-3xl" />
        </div>
        <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_12px_40px_rgba(27,87,201,0.12)] border border-ink/8 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/myark-logo.jpg"
                alt=""
                className="w-11 h-11 rounded-2xl object-cover shadow-sm"
              />
              <div>
                <h1 className="font-display text-xl font-semibold tracking-tight text-ink">
                  Myark Admin
                </h1>
                <p className="text-[11px] font-medium text-myark">Become Remarkable</p>
              </div>
            </div>
            <button
              onClick={onExit}
              className="text-xs font-semibold text-ink/50 hover:text-ink flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-ink/70 block mb-1.5">
                Admin passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink/35 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-ink/10 text-sm focus:outline-none focus:border-myark/40 focus:ring-2 focus:ring-myark/20 bg-white"
                  autoFocus
                />
              </div>
            </div>
            {authError && (
              <p className="text-xs font-semibold text-rose-600">{authError}</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-myark hover:bg-myark-dark text-white text-sm font-semibold shadow-[0_3px_10px_rgba(27,87,201,0.28)] cursor-pointer transition-colors"
            >
              Unlock console
            </button>
          </form>

          <p className="text-[11px] text-ink/40 leading-relaxed">
            Local session for catalog edits and moderation. Set <code className="text-myark">VITE_ADMIN_PASSCODE</code> in env for production.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="bg-myark text-white sticky top-0 z-30 shadow-[0_4px_20px_rgba(27,87,201,0.25)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onExit}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
              title="Back to public site"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <img
              src="/myark-logo.jpg"
              alt=""
              className="w-9 h-9 rounded-xl object-cover hidden sm:block border border-white/20"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-semibold tracking-tight">
                  Myark Admin
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold uppercase tracking-wide">
                  <ShieldCheck className="w-3 h-3" />
                  Console
                </span>
              </div>
              <p className="text-[11px] text-white/70 truncate">
                Catalog · moderation · alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportCatalogJson(opportunities)}
              className="px-3 py-1.5 rounded-xl bg-white text-myark hover:bg-myark-light text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>
            <button
              onClick={handleResetSeed}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Reset local edits to default opportunities.json"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-500 text-white cursor-pointer transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto scrollbar-none pb-2.5">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'catalog', label: `Catalog (${opportunities.length})`, icon: ListChecks },
            { id: 'moderation', label: `Queue (${pending.length})`, icon: Inbox },
            { id: 'scraper', label: 'Scraper', icon: Bot },
            { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-myark shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">Published</span>
                <div className="font-display text-2xl font-semibold text-ink mt-1">{stats.total}</div>
              </div>
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">Closing soon</span>
                <div className="font-display text-2xl font-semibold text-amber-600 mt-1">{stats.closingSoon}</div>
              </div>
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">Past deadline</span>
                <div className="font-display text-2xl font-semibold text-rose-600 mt-1">{stats.expired}</div>
              </div>
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">In queue</span>
                <div className="font-display text-2xl font-semibold text-myark mt-1">{stats.pendingCount}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">
                  Modal views
                </span>
                <div className="font-display text-2xl font-semibold text-ink mt-1">
                  {stats.totalViews.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">
                  Official site clicks
                </span>
                <div className="font-display text-2xl font-semibold text-myark mt-1">
                  {stats.totalApplyClicks.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45">
                  WhatsApp shares
                </span>
                <div className="font-display text-2xl font-semibold text-emerald-700 mt-1">
                  {stats.totalShares.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="bg-white/90 rounded-2xl border border-ink/8 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">
                  Top clicked opportunities
                </h2>
                <span className="text-[11px] text-slate-500">
                  Views · Apply clicks · Shares
                </span>
              </div>
              {topClicked.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  No clicks recorded yet. Live counts appear once users interact with opportunities with the API connected.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {topClicked.map((o) => (
                    <div
                      key={o.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{o.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{o.organizer}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-semibold">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {o.viewCount || 0} views
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-myark-light text-myark">
                          {o.applyClickCount || 0} apply
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                          {o.shareCount || 0} shares
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white/90 rounded-2xl border border-ink/8 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Deadlines needing an update
                </h2>
                <span className="text-xs text-slate-500">
                  Invalid URLs: {stats.invalidUrls}
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {opportunities
                  .filter((o) => isOpportunityExpired(o))
                  .slice(0, 20)
                  .map((o) => (
                    <div
                      key={o.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{o.title}</div>
                        <div className="text-slate-500">
                          Deadline: <span className="text-rose-600 font-semibold">{o.deadline}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab('catalog');
                          openEditModal(o);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 shrink-0 cursor-pointer"
                      >
                        Update Date
                      </button>
                    </div>
                  ))}
                {stats.expired === 0 && (
                  <p className="text-xs text-emerald-700 font-semibold py-4">
                    All parseable deadlines are up to date!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'catalog' && (
          <div className="space-y-4">
            <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-ink/35 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search title, organizer, or ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-ink/10 text-xs focus:outline-none focus:ring-2 focus:ring-myark/25 focus:border-myark/40"
                  />
                </div>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-ink/10 text-xs font-semibold bg-white"
                >
                  <option value="all">All categories</option>
                  {Object.entries(categoriesMeta).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <select
                  value={catalogSort}
                  onChange={(e) => setCatalogSort(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-ink/10 text-xs font-semibold bg-white"
                >
                  <option value="default">Sort: Default</option>
                  <option value="apply">Most apply clicks</option>
                  <option value="views">Most viewed</option>
                  <option value="shares">Most shared</option>
                </select>
              </div>

              <button
                onClick={openCreateModal}
                className="px-4 py-2 rounded-xl bg-myark hover:bg-myark-dark text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-[0_2px_8px_rgba(27,87,201,0.25)]"
              >
                <Plus className="w-4 h-4" />
                Add listing
              </button>
            </div>

            <div className="bg-white/90 rounded-2xl border border-ink/8 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-myark-light/60 border-b border-ink/8 text-ink/50 uppercase text-[10px] font-semibold tracking-wide">
                  <tr>
                    <th className="p-3.5">Title & Organizer</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Classes</th>
                    <th className="p-3.5">Deadline</th>
                    <th className="p-3.5">Fee</th>
                    <th className="p-3.5">Clicks (V / A / S)</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCatalog.map((item) => {
                    const expired = isOpportunityExpired(item);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="p-3.5 max-w-xs">
                          <div className="font-bold text-slate-900 truncate">{item.title}</div>
                          <div className="text-[11px] text-slate-500 truncate">{item.organizer}</div>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 font-semibold text-slate-700">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-3.5 font-semibold text-slate-700">{item.gradeRange}</td>
                        <td className="p-3.5">
                          <span
                            className={`font-semibold ${
                              expired ? 'text-rose-600' : 'text-slate-700'
                            }`}
                          >
                            {item.deadline}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold">
                          {item.feeAmount === 0 ? 'Free' : `₹${item.feeAmount}`}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700" title="Modal views">
                              {item.viewCount || 0}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-myark-light text-myark" title="Official site clicks">
                              {item.applyClickCount || 0}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700" title="WhatsApp shares">
                              {item.shareCount || 0}
                            </span>
                          </div>
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-myark cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'moderation' && (
          <div className="bg-white/90 rounded-2xl border border-ink/8 shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Moderation queue ({pending.length})
                </h2>
                <p className="text-xs text-ink/50 mt-0.5">
                  Review submissions or import scraped JSON from the crawler.
                </p>
              </div>
              <label className="px-3.5 py-2 rounded-xl bg-myark hover:bg-myark-dark text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Import scraped JSON</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      try {
                        const parsed = JSON.parse(String(reader.result || '[]'));
                        if (Array.isArray(parsed)) {
                          const existingIds = new Set(pending.map((p) => p.id));
                          const merged = [
                            ...parsed.filter((item) => item?.id && !existingIds.has(item.id)),
                            ...pending,
                          ];
                          setPending(merged);
                          savePendingSubmissions(merged);
                        }
                      } catch {
                        // ignore invalid JSON
                      }
                    };
                    reader.readAsText(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {/* Confidence Filter & Bulk Actions Bar */}
            {pending.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: `All (${pending.length})` },
                    { id: 'high', label: 'High Confidence' },
                    { id: 'medium', label: 'Medium' },
                    { id: 'low', label: 'Low' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setConfidenceFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        confidenceFilter === f.id
                          ? 'bg-myark text-white'
                          : 'bg-myark-light text-myark hover:bg-myark-subtle'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const visIds = visiblePending.map((p) => p.id);
                      const allSelected = visIds.length > 0 && visIds.every((id) => selectedPendingIds.includes(id));
                      setSelectedPendingIds(allSelected ? [] : visIds);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    {visiblePending.length > 0 && visiblePending.every((p) => selectedPendingIds.includes(p.id))
                      ? 'Deselect All'
                      : 'Select Visible'}
                  </button>
                  {selectedPendingIds.length > 0 && (
                    <>
                      <button
                        onClick={handleBulkApprove}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Approve ({selectedPendingIds.length})
                      </button>
                      <button
                        onClick={handleBulkReject}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Reject ({selectedPendingIds.length})
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {visiblePending.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No matching submissions in this filter.
              </p>
            ) : (
              <div className="space-y-3">
                {visiblePending.map((sub) => {
                  const tier = sub.confidenceTier || 'medium';
                  const checked = selectedPendingIds.includes(sub.id);
                  return (
                  <div
                    key={sub.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      checked ? 'border-myark bg-myark-light/40' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelectPending(sub.id)}
                        className="mt-1 cursor-pointer"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-900">{sub.title}</span>
                          {sub.confidenceScore !== undefined && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                tier === 'high'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : tier === 'medium'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {tier} ({sub.confidenceScore}%)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600">
                          {sub.organizer} • {sub.gradeRange} • {sub.fee} • {sub.deadline}
                        </div>
                        <a
                          href={sub.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-myark font-semibold inline-flex items-center gap-1"
                        >
                          {getSafeHostname(sub.officialUrl)}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleApprovePending(sub)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectPending(sub.id)}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'scraper' && (
          <div className="space-y-5">
            {/* Top Scraper Schedule & Last Run Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm space-y-1">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45 flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-myark" />
                  Last run
                </span>
                <div className="font-display text-sm font-semibold text-ink">
                  {scraperRuns[0]
                    ? new Date(scraperRuns[0].startedAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })
                    : 'Never'}
                </div>
                <div className="text-[11px] text-myark font-semibold">
                  {scraperRuns[0]?.trigger} · {scraperRuns[0]?.durationSec}s
                </div>
              </div>

              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm space-y-1">
                <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  How to scan
                </span>
                <div className="font-display text-sm font-semibold text-ink">
                  npm run scan
                </div>
                <div className="text-[11px] text-ink/50 font-medium">
                  Free local check of official links. No paid API.
                </div>
              </div>

              <div className="bg-white/90 p-4 rounded-2xl border border-ink/8 shadow-sm flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold tracking-wide uppercase text-ink/45 block">
                    Manual audit
                  </span>
                  <span className="text-xs text-ink/55">
                    {scanHint || 'Copies the local scan command'}
                  </span>
                </div>
                <button
                  onClick={handleTriggerScrape}
                  className="px-4 py-2.5 rounded-xl bg-myark hover:bg-myark-dark text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-[0_2px_8px_rgba(27,87,201,0.25)]"
                >
                  <Play className="w-3.5 h-3.5" />
                  Copy command
                </button>
              </div>
            </div>

            {/* Run History + Findings + Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
              {/* Left: Run History List */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Run History
                </h3>
                <div className="space-y-1.5 max-h-96 overflow-y-auto">
                  {scraperRuns.map((run) => (
                    <button
                      key={run.id}
                      onClick={() => setSelectedRunId(run.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        activeRun?.id === run.id
                          ? 'bg-myark-light border-myark-border'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                        <span>
                          {new Date(run.startedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            run.status === 'success'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {run.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Found: {run.foundCount} • Updated: {run.updatedCount} • Broken: {run.brokenLinksCount}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: What It Found + Full Logs */}
              {activeRun && (
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <h3 className="text-sm font-black text-slate-900">
                      What This Run Found ({(activeRun.findings || []).length})
                    </h3>
                    <div className="space-y-2">
                      {(activeRun.findings || []).map((f, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900">{f.title}</div>
                            <div className="text-slate-600 mt-0.5">
                              {f.source} — {f.detail}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase shrink-0 ${
                              f.type === 'new'
                                ? 'bg-emerald-100 text-emerald-700'
                                : f.type === 'updated'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {f.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3 text-slate-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                        Execution Logs
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        {activeRun.sourcesChecked} sources • {activeRun.durationSec}s
                      </span>
                    </div>
                    <pre className="text-[11px] font-mono leading-relaxed text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                      {(activeRun.logs || []).join('\n')}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'whatsapp' && (
          <div className="bg-white/90 rounded-2xl border border-ink/8 shadow-sm p-5 space-y-4 max-w-2xl">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                WhatsApp alert
              </h2>
              <p className="text-xs text-ink/50 mt-0.5">
                Copy a ready message for students, parents, and teachers.
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink/60 block mb-1.5">
                Select listing
              </label>
              <select
                value={selectedBroadcastId}
                onChange={(e) => setSelectedBroadcastId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-ink/10 text-xs font-semibold bg-white"
              >
                {opportunities.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} ({o.deadline})
                  </option>
                ))}
              </select>
            </div>
            <textarea
              readOnly
              rows={9}
              value={broadcastText}
              className="w-full p-3.5 rounded-2xl border border-ink/10 bg-myark-light/40 text-xs font-mono text-ink"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(broadcastText);
                setCopiedMsg(true);
                setTimeout(() => setCopiedMsg(false), 2000);
              }}
              className="px-4 py-2.5 rounded-xl bg-myark hover:bg-myark-dark text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-[0_2px_8px_rgba(27,87,201,0.25)]"
            >
              {copiedMsg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedMsg ? 'Copied' : 'Copy WhatsApp message'}
            </button>
          </div>
        )}
      </main>

      {editingItem !== null && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-ink/8 overflow-hidden">
            <div className="p-4 bg-myark text-white flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold">
                {editingItem === 'new' ? 'Create listing' : 'Edit listing'}
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="p-5 overflow-y-auto space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Title *</label>
                <input
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  >
                    {Object.entries(categoriesMeta).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Organizer Type</label>
                  <select
                    value={formState.organizerType}
                    onChange={(e) => setFormState({ ...formState, organizerType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  >
                    {ORGANIZER_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Organizer Name *</label>
                <input
                  required
                  value={formState.organizer}
                  onChange={(e) => setFormState({ ...formState, organizer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Eligible Classes</label>
                <div className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => toggleGrade(g)}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        formState.eligibleGrades.includes(g)
                          ? 'bg-myark text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formState.feeAmount}
                    onChange={(e) => setFormState({ ...formState, feeAmount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Deadline</label>
                  <input
                    value={formState.deadline}
                    onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                    placeholder="e.g. January 15, 2027"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Format</label>
                  <input
                    value={formState.format}
                    onChange={(e) => setFormState({ ...formState, format: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Prize / Benefit</label>
                <input
                  value={formState.prize}
                  onChange={(e) => setFormState({ ...formState, prize: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Official URL *</label>
                <input
                  required
                  type="url"
                  value={formState.officialUrl}
                  onChange={(e) => setFormState({ ...formState, officialUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.featured}
                  onChange={(e) => setFormState({ ...formState, featured: e.target.checked })}
                />
                <span className="font-bold text-slate-700">Featured on Homepage</span>
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-myark hover:bg-myark-dark text-white font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
