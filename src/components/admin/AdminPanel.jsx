import React, { useState, useMemo, useEffect } from 'react';
import {
  loadPublishedOpportunities,
  savePublishedOpportunities,
  resetPublishedOpportunities,
  loadPendingSubmissions,
  savePendingSubmissions,
  exportCatalogJson,
  loadScraperRuns,
  fetchCatalogFromApi,
  API_BASE_URL,
} from '../../services/opportunityStore';
import {
  loginAdminApi,
  logoutAdminApi,
  createOpportunityApi,
  updateOpportunityApi,
  deleteOpportunityApi,
  fetchSubmissionsApi,
  approveSubmissionApi,
  rejectSubmissionApi,
  fetchScraperRunsApi,
  loadActivityLog,
  appendActivityLog,
  loadPartners,
  savePartners,
  loadAdminRules,
  saveAdminRules,
} from '../../services/adminApi';
import {
  isOpportunityClosingSoon,
  isOpportunityExpired,
} from '../../utils/opportunityUtils';
import AdminLayout, { NAV_CONFIG } from './AdminLayout';
import AdminCatalogView from './AdminCatalogView';
import AdminOpportunityForm, { EMPTY_OPPORTUNITY_FORM } from './AdminOpportunityForm';
import AdminModerationView from './AdminModerationView';
import AdminMetricsView from './AdminMetricsView';
import AdminOperationsView from './AdminOperationsView';
import AdminBroadcastView from './AdminBroadcastView';
import AdminSettingsView from './AdminSettingsView';
import {
  ArrowLeft,
  Lock,
  Sparkles,
  X,
  AlertTriangle,
  Inbox,
  Download,
  MessageCircle,
  Plus,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

const ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || 'myark-admin-2026';
const SESSION_KEY = 'myark_admin_auth';

export default function AdminPanel({ onExit, onCatalogUpdated }) {
  const [isAuthed, setIsAuthed] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === '1'
  );
  const [authMode, setAuthMode] = useState('passcode'); // 'passcode' | 'api'
  const [passcode, setPasscode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeSection, setActiveSection] = useState('opportunities');
  const [activeSubView, setActiveSubView] = useState('opportunities:catalog');

  const [opportunities, setOpportunities] = useState(() =>
    loadPublishedOpportunities()
  );
  const [pending, setPending] = useState(() => loadPendingSubmissions());
  const [scraperRuns, setScraperRuns] = useState(() => loadScraperRuns());
  const [partners, setPartners] = useState(() => loadPartners());
  const [rules, setRules] = useState(() => loadAdminRules());
  const [activityLog, setActivityLog] = useState(() => loadActivityLog());

  const [editingItem, setEditingItem] = useState(null);
  const [approvingSubmission, setApprovingSubmission] = useState(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const logAction = (action, detail) => {
    setActivityLog(appendActivityLog(action, detail));
  };

  // Sync from Laravel API if configured
  useEffect(() => {
    if (!isAuthed) return;
    let cancelled = false;

    fetchCatalogFromApi().then((apiItems) => {
      if (!cancelled && Array.isArray(apiItems) && apiItems.length > 0) {
        setOpportunities(apiItems);
      }
    });

    fetchSubmissionsApi()
      .then((subs) => {
        if (!cancelled && Array.isArray(subs)) {
          setPending(subs);
        }
      })
      .catch(() => {});

    fetchScraperRunsApi()
      .then((runs) => {
        if (!cancelled && Array.isArray(runs) && runs.length > 0) {
          setScraperRuns(runs);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAuthed]);

  const syncPublished = (nextList) => {
    setOpportunities(nextList);
    if (rules.autoSyncCatalog) {
      savePublishedOpportunities(nextList);
    }
    onCatalogUpdated?.(nextList);
  };

  const handleSelectSection = (sectionId) => {
    setEditingItem(null);
    setApprovingSubmission(null);
    setActiveSection(sectionId);
    const sec = NAV_CONFIG.find((n) => n.id === sectionId);
    const firstSub = sec?.subItems?.[0];
    if (firstSub?.children) {
      setActiveSubView(firstSub.children[0].id);
    } else if (firstSub) {
      setActiveSubView(firstSub.id);
    }
  };

  const handleSelectSubView = (subId) => {
    setEditingItem(null);
    setApprovingSubmission(null);
    setActiveSubView(subId);
  };

  const handleNavigate = (sectionId, subId) => {
    setEditingItem(null);
    setApprovingSubmission(null);
    setActiveSection(sectionId);
    setActiveSubView(subId);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'api' && API_BASE_URL) {
      setAuthLoading(true);
      try {
        await loginAdminApi(email, password);
        sessionStorage.setItem(SESSION_KEY, '1');
        setIsAuthed(true);
      } catch (err) {
        setAuthError(err.message || 'API login failed.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (passcode === ADMIN_PASSCODE) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setIsAuthed(true);
    } else {
      setAuthError('Invalid admin passcode.');
    }
  };

  const handleLogout = async () => {
    await logoutAdminApi();
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthed(false);
    setPasscode('');
    setPassword('');
  };

  const handleSaveOpportunity = async (saved) => {
    if (approvingSubmission) {
      try {
        await approveSubmissionApi(approvingSubmission.id);
      } catch {
        /* local fallback */
      }
      const nextPending = pending.filter((p) => p.id !== approvingSubmission.id);
      setPending(nextPending);
      savePendingSubmissions(nextPending);
      setApprovingSubmission(null);
    }

    const exists = opportunities.some((o) => o.id === saved.id);
    if (exists) {
      try {
        await updateOpportunityApi(saved.id, saved);
      } catch {
        /* local fallback */
      }
      const next = opportunities.map((o) => (o.id === saved.id ? { ...o, ...saved } : o));
      syncPublished(next);
      logAction('Updated opportunity', saved.title);
      showToast('Opportunity updated.');
    } else {
      try {
        await createOpportunityApi(saved);
      } catch {
        /* local fallback */
      }
      const next = [saved, ...opportunities];
      syncPublished(next);
      logAction('Published opportunity', saved.title);
      showToast('Opportunity published.');
    }

    setEditingItem(null);
    setActiveSection('opportunities');
    setActiveSubView('opportunities:catalog');
  };

  const handleDeleteOpportunity = async (id) => {
    const target = opportunities.find((o) => o.id === id);
    try {
      await deleteOpportunityApi(id);
    } catch {
      /* local fallback */
    }
    const next = opportunities.filter((o) => o.id !== id);
    syncPublished(next);
    logAction('Deleted opportunity', target?.title || id);
    showToast('Opportunity deleted.');
  };

  const handleToggleFeatured = async (item) => {
    const updated = { ...item, featured: !item.featured };
    try {
      await updateOpportunityApi(item.id, updated);
    } catch {
      /* local fallback */
    }
    const next = opportunities.map((o) => (o.id === item.id ? updated : o));
    syncPublished(next);
    logAction(
      updated.featured ? 'Featured opportunity' : 'Unfeatured opportunity',
      item.title
    );
  };

  const handleApproveSubmission = async (item) => {
    try {
      await approveSubmissionApi(item.id);
    } catch {
      /* local fallback */
    }
    const grades =
      Array.isArray(item.eligibleGrades) && item.eligibleGrades.length > 0
        ? item.eligibleGrades
        : [6, 7, 8, 9, 10, 11, 12];
    const publishedItem = {
      ...EMPTY_OPPORTUNITY_FORM,
      ...item,
      eligibleGrades: grades,
      gradeRange:
        item.gradeRange || `Class ${grades[0]} - ${grades[grades.length - 1]}`,
      fee: Number(item.feeAmount || 0) === 0 ? 'Free' : `₹${item.feeAmount}`,
      isVerified: true,
    };
    syncPublished([publishedItem, ...opportunities]);
    const nextPending = pending.filter((p) => p.id !== item.id);
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    logAction('Approved submission', item.title);
    showToast(`Approved "${item.title}"`);
  };

  const handleRejectSubmission = async (id) => {
    const target = pending.find((p) => p.id === id);
    try {
      await rejectSubmissionApi(id);
    } catch {
      /* local fallback */
    }
    const nextPending = pending.filter((p) => p.id !== id);
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    logAction('Rejected submission', target?.title || id);
    showToast('Submission rejected.');
  };

  const handleBulkApprove = (ids) => {
    const idSet = new Set(ids);
    const toApprove = pending.filter((p) => idSet.has(p.id));
    const publishedItems = toApprove.map((item) => ({
      ...EMPTY_OPPORTUNITY_FORM,
      ...item,
      isVerified: true,
    }));
    syncPublished([...publishedItems, ...opportunities]);
    const nextPending = pending.filter((p) => !idSet.has(p.id));
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    logAction('Bulk approved', `${toApprove.length} submissions`);
    showToast(`Approved ${toApprove.length} items.`);
  };

  const handleBulkReject = (ids) => {
    const idSet = new Set(ids);
    const nextPending = pending.filter((p) => !idSet.has(p.id));
    setPending(nextPending);
    savePendingSubmissions(nextPending);
    logAction('Bulk rejected', `${ids.length} submissions`);
    showToast(`Rejected ${ids.length} items.`);
  };

  const handleExportJson = () => {
    exportCatalogJson(opportunities, 'opportunities.json');
    logAction('Exported catalog', `${opportunities.length} opportunities`);
    showToast('Catalog exported as opportunities.json');
  };

  const handleResetSeed = () => {
    const seed = resetPublishedOpportunities();
    setOpportunities(seed);
    onCatalogUpdated?.(seed);
    logAction('Reset catalog', 'Restored bundled seed data');
    showToast('Catalog reset to seed data.');
  };

  const overviewStats = useMemo(() => {
    const closingSoon = opportunities.filter((o) => isOpportunityClosingSoon(o)).length;
    const expired = opportunities.filter((o) => isOpportunityExpired(o)).length;
    const broken = opportunities.filter(
      (o) => o.linkStatus === 'broken' || !o.officialUrl || !o.officialUrl.startsWith('http')
    ).length;
    const totalViews = opportunities.reduce((s, o) => s + Number(o.viewCount || 0), 0);
    const totalClicks = opportunities.reduce((s, o) => s + Number(o.applyClickCount || 0), 0);
    return { closingSoon, expired, broken, totalViews, totalClicks };
  }, [opportunities]);

  // Auth Gate
  if (!isAuthed) {
    return (
      <div className="min-h-screen bg-[#EEF1F7] flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-2xl max-w-md w-full p-7 sm:p-8 shadow-[0_12px_40px_rgba(27,87,201,0.12)] border border-[#E2E7F0] space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/myark-logo.jpg"
                alt="Myark"
                className="w-10 h-10 rounded-xl object-cover shadow-sm border border-[#E2E7F0]"
              />
              <div>
                <span className="text-xl font-bold tracking-tight text-[#0F1A33] font-display block leading-tight">
                  Myark Admin
                </span>
                <span className="text-[11px] font-semibold text-[#1B57C9]">
                  Become Remarkable
                </span>
              </div>
            </div>
            <button
              onClick={onExit}
              className="text-xs font-medium text-[#52607A] hover:text-[#0F1A33] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </button>
          </div>

          {API_BASE_URL && (
            <div className="flex rounded-lg bg-[#F4F4F8] p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setAuthMode('passcode')}
                className={`flex-1 py-1.5 rounded-md cursor-pointer transition-colors ${
                  authMode === 'passcode'
                    ? 'bg-white text-[#0F1A33] shadow-sm font-semibold'
                    : 'text-[#6B667A]'
                }`}
              >
                Local Passcode
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('api')}
                className={`flex-1 py-1.5 rounded-md cursor-pointer transition-colors ${
                  authMode === 'api'
                    ? 'bg-white text-[#0F1A33] shadow-sm font-semibold'
                    : 'text-[#6B667A]'
                }`}
              >
                Laravel Sanctum
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {authMode === 'api' && API_BASE_URL ? (
              <>
                <div>
                  <label className="text-xs font-semibold text-[#0F1A33] block mb-1.5">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@getmyark.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E2EA] text-sm focus:outline-none focus:border-[#1B57C9]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0F1A33] block mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E2EA] text-sm focus:outline-none focus:border-[#1B57C9]"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="text-xs font-semibold text-[#0F1A33] block mb-1.5">
                  Admin Passcode
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C869B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E2E2EA] text-sm focus:outline-none focus:border-[#1B57C9]"
                    autoFocus
                  />
                </div>
              </div>
            )}

            {authError && (
              <p className="text-xs font-semibold text-rose-600">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-[#1B57C9] hover:bg-[#1343A0] text-white text-sm font-semibold shadow-sm cursor-pointer transition-colors disabled:opacity-60"
            >
              {authLoading ? 'Signing in...' : 'Unlock admin console'}
            </button>
          </form>

          <p className="text-[11px] text-[#8C869B] leading-relaxed">
            Set <code className="text-[#0F1A33]">VITE_ADMIN_PASSCODE</code> in{' '}
            <code className="text-[#0F1A33]">.env</code> for production deployments.
          </p>
        </div>
      </div>
    );
  }

  const isFormOpen =
    Boolean(editingItem) || activeSubView === 'opportunities:create';

  return (
    <AdminLayout
      activeSection={activeSection}
      activeSubView={activeSubView}
      onSelectSection={handleSelectSection}
      onSelectSubView={handleSelectSubView}
      pendingCount={pending.length}
      backLabel={isFormOpen ? 'Back' : ''}
      onBack={() => {
        setEditingItem(null);
        setApprovingSubmission(null);
        setActiveSubView('opportunities:catalog');
      }}
      onExitSite={onExit}
      onLogout={handleLogout}
      onOpenCopilot={() => setCopilotOpen(true)}
    >
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0F1A33] text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          {toast}
        </div>
      )}

      {/* Copilot Quick Actions Drawer/Modal */}
      {copilotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]">
          <div className="bg-white rounded-2xl border border-[#EAEAEF] max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#1B57C9]/10 text-[#1B57C9] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold text-[#0F1A33]">Admin Copilot</h3>
              </div>
              <button
                onClick={() => setCopilotOpen(false)}
                className="p-1 rounded-lg text-[#8C869B] hover:text-[#0F1A33] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#6B667A]">
              Jump directly to high-priority catalog tasks:
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  handleNavigate('opportunities', 'opportunities:create');
                  setCopilotOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#EAEAEF] hover:border-[#10B981] text-xs font-semibold text-[#0F1A33] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5 text-[#1B57C9]" />
                  Add a new opportunity
                </span>
                <span>→</span>
              </button>
              <button
                onClick={() => {
                  handleNavigate('moderation', 'moderation:queue');
                  setCopilotOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#EAEAEF] hover:border-[#10B981] text-xs font-semibold text-[#0F1A33] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Inbox className="w-3.5 h-3.5 text-[#1343A0]" />
                  Review pending moderation ({pending.length})
                </span>
                <span>→</span>
              </button>
              <button
                onClick={() => {
                  handleNavigate('opportunities', 'opportunities:links');
                  setCopilotOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#EAEAEF] hover:border-[#10B981] text-xs font-semibold text-[#0F1A33] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Inspect broken links ({overviewStats.broken})
                </span>
                <span>→</span>
              </button>
              <button
                onClick={() => {
                  handleNavigate('broadcasts', 'broadcasts:whatsapp');
                  setCopilotOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#EAEAEF] hover:border-[#10B981] text-xs font-semibold text-[#0F1A33] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#10B981]" />
                  Compose WhatsApp alert
                </span>
                <span>→</span>
              </button>
              <button
                onClick={() => {
                  handleExportJson();
                  setCopilotOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#EAEAEF] hover:border-[#10B981] text-xs font-semibold text-[#0F1A33] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-3.5 h-3.5 text-[#0F1A33]" />
                  Export catalog JSON
                </span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Opportunity Form */}
      {isFormOpen ? (
        <AdminOpportunityForm
          initialData={editingItem || EMPTY_OPPORTUNITY_FORM}
          isEditing={Boolean(editingItem && !approvingSubmission)}
          onSave={handleSaveOpportunity}
          onCancel={() => {
            setEditingItem(null);
            setApprovingSubmission(null);
            setActiveSubView('opportunities:catalog');
          }}
        />
      ) : activeSection === 'overview' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
              {activeSubView === 'overview:health'
                ? 'Catalog Health'
                : 'Executive Summary'}
            </h1>
            <button
              onClick={() => handleNavigate('opportunities', 'opportunities:create')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add opportunity
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#EAEAEF] rounded-xl p-4 bg-white">
              <p className="text-xs font-medium text-[#6B667A]">Published</p>
              <p className="text-2xl font-bold text-[#0F1A33] mt-1 tabular-nums">
                {opportunities.length}
              </p>
              <p className="text-[11px] text-[#10B981] font-medium mt-1">
                Verified listings
              </p>
            </div>
            <div className="border border-[#EAEAEF] rounded-xl p-4 bg-white">
              <p className="text-xs font-medium text-[#6B667A]">Pending Queue</p>
              <p className="text-2xl font-bold text-[#0F1A33] mt-1 tabular-nums">
                {pending.length}
              </p>
              <button
                onClick={() => handleNavigate('moderation', 'moderation:queue')}
                className="text-[11px] text-[#1B57C9] font-semibold mt-1 cursor-pointer"
              >
                Review now →
              </button>
            </div>
            <div className="border border-[#EAEAEF] rounded-xl p-4 bg-white">
              <p className="text-xs font-medium text-[#6B667A]">Closing Soon</p>
              <p className="text-2xl font-bold text-[#1B57C9] mt-1 tabular-nums">
                {overviewStats.closingSoon}
              </p>
              <p className="text-[11px] text-[#6B667A] mt-1">Within 14 days</p>
            </div>
            <div className="border border-[#EAEAEF] rounded-xl p-4 bg-white">
              <p className="text-xs font-medium text-[#6B667A]">Total Views</p>
              <p className="text-2xl font-bold text-[#0F1A33] mt-1 tabular-nums flex items-center gap-1.5">
                {overviewStats.totalViews.toLocaleString()}
                <TrendingUp className="w-4 h-4 text-[#10B981]" />
              </p>
              <p className="text-[11px] text-[#6B667A] mt-1">
                {overviewStats.totalClicks.toLocaleString()} apply clicks
              </p>
            </div>
          </div>

          <AdminMetricsView
            mode="pnl"
            opportunities={opportunities}
            pendingCount={pending.length}
          />
        </div>
      ) : activeSection === 'opportunities' ? (
        <AdminCatalogView
          mode={
            activeSubView === 'opportunities:links'
              ? 'links'
              : activeSubView === 'opportunities:featured'
              ? 'featured'
              : 'catalog'
          }
          opportunities={opportunities}
          pendingCount={pending.length}
          autoSync={rules.autoSyncCatalog}
          onToggleAutoSync={() => {
            const next = { ...rules, autoSyncCatalog: !rules.autoSyncCatalog };
            setRules(next);
            saveAdminRules(next);
          }}
          onEdit={(item) => setEditingItem(item)}
          onCreate={() => setActiveSubView('opportunities:create')}
          onDelete={handleDeleteOpportunity}
          onToggleFeatured={handleToggleFeatured}
          onExportJson={handleExportJson}
          onGoModeration={() => handleNavigate('moderation', 'moderation:queue')}
        />
      ) : activeSection === 'moderation' ? (
        <AdminModerationView
          mode={
            activeSubView === 'moderation:scan'
              ? 'scan'
              : activeSubView === 'moderation:community'
              ? 'community'
              : 'queue'
          }
          pending={pending}
          onApprove={handleApproveSubmission}
          onReject={handleRejectSubmission}
          onEditBeforeApprove={(item) => {
            setApprovingSubmission(item);
            setEditingItem(item);
          }}
          onBulkApprove={handleBulkApprove}
          onBulkReject={handleBulkReject}
          onCreateNew={() => handleNavigate('opportunities', 'opportunities:create')}
        />
      ) : activeSection === 'operations' ? (
        activeSubView === 'operations:reports' ? (
          <AdminMetricsView
            mode="pnl"
            opportunities={opportunities}
            pendingCount={pending.length}
          />
        ) : (
          <AdminOperationsView
            mode={
              activeSubView === 'operations:partners'
                ? 'partners'
                : activeSubView === 'operations:scraper'
                ? 'scraper'
                : activeSubView === 'operations:rules'
                ? 'rules'
                : activeSubView === 'operations:alerts'
                ? 'alerts'
                : activeSubView === 'operations:log'
                ? 'log'
                : 'overview'
            }
            opportunities={opportunities}
            pendingCount={pending.length}
            scraperRuns={scraperRuns}
            partners={partners}
            onAddPartner={(p) => {
              const next = [p, ...partners];
              setPartners(next);
              savePartners(next);
              logAction('Added partner', p.name);
              showToast(`Added partner "${p.name}".`);
            }}
            onDeletePartner={(id) => {
              const next = partners.filter((p) => p.id !== id);
              setPartners(next);
              savePartners(next);
              logAction('Removed partner', id);
            }}
            rules={rules}
            onUpdateRules={(next) => {
              setRules(next);
              saveAdminRules(next);
              logAction('Updated rules', 'Automation rules saved');
              showToast('Rules updated.');
            }}
            activityLog={activityLog}
            onNavigate={handleNavigate}
          />
        )
      ) : activeSection === 'metrics' ? (
        <AdminMetricsView
          mode={
            activeSubView === 'metrics:engagement'
              ? 'engagement'
              : activeSubView === 'metrics:categories'
              ? 'categories'
              : 'pnl'
          }
          opportunities={opportunities}
          pendingCount={pending.length}
        />
      ) : activeSection === 'broadcasts' ? (
        <AdminBroadcastView opportunities={opportunities} />
      ) : (
        <AdminSettingsView
          onExportJson={handleExportJson}
          onResetSeed={handleResetSeed}
          opportunitiesCount={opportunities.length}
        />
      )}
    </AdminLayout>
  );
}
