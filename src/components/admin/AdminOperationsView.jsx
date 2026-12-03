import React, { useState, useEffect } from 'react';
import {
  triggerGithubWorkflow,
  fetchGithubWorkflowRuns,
  loadGithubConfig,
} from '../../services/adminApi';
import {
  Plus,
  Bot,
  Terminal,
  Copy,
  Check,
  Clock,
  Trash2,
  Building2,
  Globe,
  Play,
  Square,
  Loader2,
  ExternalLink,
} from 'lucide-react';

export default function AdminOperationsView({
  mode = 'overview', // 'overview' | 'partners' | 'scraper' | 'rules' | 'alerts' | 'log'
  opportunities,
  pendingCount,
  scraperRuns,
  partners,
  onAddPartner,
  onDeletePartner,
  rules,
  onUpdateRules,
  activityLog,
  onNavigate,
}) {
  const [selectedRunId, setSelectedRunId] = useState(
    () => scraperRuns[0]?.id || ''
  );
  const [copiedCmd, setCopiedCmd] = useState('');
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    type: 'Autonomous/Academic',
    website: '',
  });
  const [liveScan, setLiveScan] = useState({
    running: false,
    mode: null,
    startedAt: null,
    finishedAt: null,
    exitCode: null,
    logs: [],
    latestReport: null,
  });
  const [scanError, setScanError] = useState('');
  const [localDevAvailable, setLocalDevAvailable] = useState(false);
  const [ghRuns, setGhRuns] = useState([]);
  const [ghMsg, setGhMsg] = useState('');

  useEffect(() => {
    if (mode !== 'scraper') return;
    let cancelled = false;

    const fetchStatus = async () => {
      try {
        const res = await fetch('/__admin/scan-status');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setLocalDevAvailable(true);
            setLiveScan(data);
          }
          return;
        }
      } catch {
        /* not running Vite dev server (e.g. Hostinger production) */
      }

      if (!cancelled) {
        setLocalDevAvailable(false);
        const cfg = loadGithubConfig();
        if (cfg.repo && cfg.token) {
          const runs = await fetchGithubWorkflowRuns();
          if (!cancelled) setGhRuns(runs);
        }
      }
    };

    fetchStatus();
    const timer = setInterval(fetchStatus, 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [mode]);

  const handleRunScan = async (scanMode) => {
    setScanError('');
    setGhMsg('');

    if (localDevAvailable) {
      try {
        const res = await fetch('/__admin/run-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: scanMode }),
        });
        if (res.ok) {
          const statusRes = await fetch('/__admin/scan-status');
          if (statusRes.ok) {
            setLiveScan(await statusRes.json());
          }
          return;
        }
        const body = await res.json().catch(() => ({}));
        setScanError(body.error || 'Failed to start local scan.');
        return;
      } catch {
        /* fall through to GitHub Actions */
      }
    }

    try {
      await triggerGithubWorkflow(scanMode);
      setGhMsg(
        `Triggered GitHub Actions (${scanMode})! It will appear below in a few seconds.`
      );
      setTimeout(async () => {
        const runs = await fetchGithubWorkflowRuns();
        setGhRuns(runs);
      }, 2500);
    } catch (err) {
      setScanError(err.message);
    }
  };

  const handleStopScan = async () => {
    try {
      await fetch('/__admin/stop-scan', { method: 'POST' });
      const statusRes = await fetch('/__admin/scan-status');
      if (statusRes.ok) {
        setLiveScan(await statusRes.json());
      }
    } catch {
      /* ignore */
    }
  };

  const activeRun =
    liveScan.latestReport ||
    scraperRuns.find((r) => r.id === selectedRunId) ||
    scraperRuns[0];

  const handleCopyCmd = async (cmd) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      setTimeout(() => setCopiedCmd(''), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleCreatePartner = (e) => {
    e.preventDefault();
    if (!partnerForm.name.trim()) return;
    onAddPartner({
      id: `partner-${Date.now()}`,
      ...partnerForm,
      createdAt: new Date().toISOString(),
    });
    setPartnerForm({ name: '', type: 'Autonomous/Academic', website: '' });
    setPartnerModalOpen(false);
  };

  // Partners view — modeled directly on Screenshot 2 ("Businesses")
  if (mode === 'partners') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
            Partners
          </h1>
          {partners.length > 0 && (
            <button
              onClick={() => setPartnerModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add a new partner
            </button>
          )}
        </div>

        {partners.length === 0 && !partnerModalOpen ? (
          <div className="border border-[#EAEAEF] rounded-xl px-6 py-14 sm:py-16 text-center bg-white">
            <h2 className="text-[16px] font-bold text-[#0F1A33] font-sans">
              Build a strong foundation for your scaling catalog 🚀
            </h2>
            <p className="text-[13px] text-[#6B667A] max-w-xl mx-auto mt-2.5 leading-relaxed">
              Whether you&apos;re curating national olympiads or partnering with fellowships
              and science foundations, organizing your verified organizers from day one keeps
              listings accurate, trusted, and easy to audit.
            </p>
            <button
              onClick={() => setPartnerModalOpen(true)}
              className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add a new partner
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {partners.map((p) => (
              <div
                key={p.id}
                className="border border-[#EAEAEF] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 bg-white"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#F6F8FC] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-[#0F1A33]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F1A33] truncate">
                      {p.name}
                    </p>
                    <p className="text-xs text-[#6B667A] truncate">
                      {p.type}
                      {p.website ? ` · ${p.website}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {p.website && (
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-[#8C869B] hover:text-[#0F1A33] hover:bg-[#F4F4F8]"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={() => onDeletePartner(p.id)}
                    className="p-1.5 rounded-lg text-[#8C869B] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {partnerModalOpen && (
          <form
            onSubmit={handleCreatePartner}
            className="border border-[#EAEAEF] rounded-xl p-5 bg-[#FAFAFC] space-y-4 max-w-lg"
          >
            <h3 className="text-sm font-bold text-[#0F1A33]">Add Partner Organizer</h3>
            <div className="space-y-3">
              <input
                type="text"
                required
                value={partnerForm.name}
                onChange={(e) =>
                  setPartnerForm({ ...partnerForm, name: e.target.value })
                }
                placeholder="Organizer name (e.g., HBCSE TIFR)"
                className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs bg-white focus:outline-none focus:border-[#10B981]"
              />
              <select
                value={partnerForm.type}
                onChange={(e) =>
                  setPartnerForm({ ...partnerForm, type: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs bg-white focus:outline-none"
              >
                <option value="Government">Government</option>
                <option value="Autonomous/Academic">Autonomous/Academic</option>
                <option value="Private/Foundation">Private/Foundation</option>
                <option value="International">International</option>
              </select>
              <input
                type="url"
                value={partnerForm.website}
                onChange={(e) =>
                  setPartnerForm({ ...partnerForm, website: e.target.value })
                }
                placeholder="https://official-portal.org"
                className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs bg-white focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E2EA] text-xs font-medium text-[#4A4259] bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#1B57C9] text-white text-xs font-semibold cursor-pointer"
              >
                Save partner
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // Scraper Runs & Logs
  if (mode === 'scraper') {
    const commands = [
      { id: 'catalog', label: 'Catalog health scan', cmd: 'npm run scan' },
      { id: 'discover', label: 'Deep discovery scan', cmd: 'npm run scan:discover' },
      { id: 'import', label: 'Import pending scans', cmd: 'npm run scan:import' },
    ];

    const formatDuration = (sec) => {
      if (typeof sec !== 'number' || Number.isNaN(sec)) return '—';
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      if (h > 0) return `${h}h ${m}m ${s}s`;
      if (m > 0) return `${m}m ${s}s`;
      return `${s}s`;
    };

    const formatTimestamp = (iso) => {
      if (!iso) return '—';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    };

    const rawLogs = Array.isArray(activeRun?.logs) ? activeRun.logs : [];
    const startedAt = activeRun?.startedAt || activeRun?.started_at;
    const completedAt =
      activeRun?.completedAt || activeRun?.finishedAt || activeRun?.completed_at;
    const durationSec = activeRun?.durationSec ?? activeRun?.duration_sec;
    const sourcesChecked =
      activeRun?.sourcesChecked ?? activeRun?.checkedCount ?? opportunities.length;
    const foundCount =
      activeRun?.foundCount ?? activeRun?.findings?.length ?? pendingCount;
    const updatedCount = activeRun?.updatedCount ?? 0;
    const brokenCount =
      activeRun?.brokenLinksCount ?? activeRun?.brokenCount ?? 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
              Scraper runs
            </h1>
            <p className="text-xs text-[#6B667A] mt-0.5">
              Execution timings, hub discovery counts, and full Playwright/HTTP logs.
            </p>
          </div>
          <span className="text-xs text-[#6B667A]">
            {scraperRuns.length} recorded run(s)
          </span>
        </div>

        {/* Quick CLI & Run Now cards */}
        {scanError && (
          <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
            {scanError}
          </div>
        )}
        {ghMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46]">
            {ghMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {commands.map((c) => {
            const isThisRunning = liveScan.running && liveScan.mode === c.id;
            return (
              <div
                key={c.cmd}
                className="border border-[#EAEAEF] rounded-xl p-3.5 bg-white flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#6B667A]">
                      {c.label}
                    </p>
                    <code className="text-xs font-mono text-[#0F1A33] truncate block mt-0.5">
                      {c.cmd}
                    </code>
                  </div>
                  <button
                    onClick={() => handleCopyCmd(c.cmd)}
                    className="p-1.5 rounded-lg border border-[#E2E2EA] hover:bg-[#F8F8FA] text-[#4A4259] cursor-pointer shrink-0"
                    title="Copy command"
                  >
                    {copiedCmd === c.cmd ? (
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isThisRunning ? (
                  <button
                    onClick={handleStopScan}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    Stop running scan
                  </button>
                ) : (
                  <button
                    onClick={() => handleRunScan(c.id)}
                    disabled={liveScan.running}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    {liveScan.running ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Scan in progress...
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        Run now
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* GitHub Actions Workflow Runs (when hosted on Hostinger) */}
        {ghRuns.length > 0 && (
          <div className="border border-[#EAEAEF] rounded-xl overflow-hidden bg-white">
            <div className="px-4 py-2.5 bg-[#F6F8FC] border-b border-[#EAEAEF] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0F1A33]">
                GitHub Actions Runs (daily-scrape.yml)
              </span>
              <span className="text-[11px] text-[#52607A]">Live status</span>
            </div>
            <div className="divide-y divide-[#EAEAEF]">
              {ghRuns.map((run) => (
                <div
                  key={run.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                        run.status === 'completed' && run.conclusion === 'success'
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : run.status === 'completed'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-[#E8EFFC] text-[#1B57C9]'
                      }`}
                    >
                      {run.status === 'completed' ? run.conclusion : run.status}
                    </span>
                    <span className="font-medium text-[#0F1A33] truncate">
                      {run.display_title || run.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[11px] text-[#6B667A] tabular-nums">
                      {formatTimestamp(run.created_at)}
                    </span>
                    <a
                      href={run.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1B57C9] hover:underline font-medium"
                    >
                      Logs
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Scan Output Stream */}
        {(liveScan.running || liveScan.logs.length > 0) && (
          <div className="border border-[#D4E0F8] rounded-xl overflow-hidden bg-white">
            <div className="px-4 py-2.5 bg-[#E8EFFC] border-b border-[#D4E0F8] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F1A33]">
                {liveScan.running ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#1B57C9] animate-spin" />
                ) : (
                  <Terminal className="w-3.5 h-3.5 text-[#1B57C9]" />
                )}
                <span>
                  {liveScan.running
                    ? `Running ${liveScan.mode} scan...`
                    : `Last live run (${liveScan.mode || 'scan'}) finished with exit code ${
                        liveScan.exitCode ?? 0
                      }`}
                </span>
              </div>
              {liveScan.startedAt && (
                <span className="text-[11px] text-[#1343A0] tabular-nums">
                  Started {formatTimestamp(liveScan.startedAt)}
                </span>
              )}
            </div>
            <div className="bg-[#0F1A33] text-[#E8EFFC] p-3.5 font-mono text-[11px] max-h-60 overflow-y-auto space-y-1">
              {liveScan.logs.map((line, i) => (
                <div key={i} className="whitespace-pre-wrap leading-relaxed">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeRun ? (
          <div className="border border-[#EAEAEF] rounded-xl overflow-hidden bg-white">
            <div className="px-4 py-3 bg-[#F6F8FC] border-b border-[#EAEAEF] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Bot className="w-4 h-4 text-[#0F1A33]" />
                <span className="text-xs font-semibold text-[#0F1A33]">
                  {activeRun.trigger || `Run ${activeRun.id}`}
                </span>
                <span className="text-[11px] text-[#6B667A] font-mono">
                  ({activeRun.id})
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#ECFDF5] text-[#059669]">
                  {activeRun.status || 'completed'}
                </span>
              </div>
              {scraperRuns.length > 1 && (
                <select
                  value={selectedRunId}
                  onChange={(e) => setSelectedRunId(e.target.value)}
                  className="text-xs border border-[#E2E2EA] rounded-lg px-2 py-1 bg-white"
                >
                  {scraperRuns.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="p-4 space-y-4">
              {/* Timings Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#F6F8FC] border border-[#E2E7F0]">
                  <p className="text-[#52607A] font-medium">Started At</p>
                  <p className="text-xs font-semibold text-[#0F1A33] mt-1 tabular-nums">
                    {formatTimestamp(startedAt)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F6F8FC] border border-[#E2E7F0]">
                  <p className="text-[#52607A] font-medium">Completed At</p>
                  <p className="text-xs font-semibold text-[#0F1A33] mt-1 tabular-nums">
                    {formatTimestamp(completedAt)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#E8EFFC] border border-[#D4E0F8]">
                  <p className="text-[#1343A0] font-medium">Total Duration</p>
                  <p className="text-sm font-bold text-[#0F1A33] mt-0.5 tabular-nums">
                    {formatDuration(durationSec)}
                  </p>
                </div>
              </div>

              {/* Counts Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#F8F8FA]">
                  <p className="text-[#6B667A]">Sources Checked</p>
                  <p className="text-base font-bold text-[#0F1A33] tabular-nums mt-0.5">
                    {sourcesChecked}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8F8FA]">
                  <p className="text-[#6B667A]">Discoveries Found</p>
                  <p className="text-base font-bold text-[#1B57C9] tabular-nums mt-0.5">
                    {foundCount}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8F8FA]">
                  <p className="text-[#6B667A]">Catalog Updated</p>
                  <p className="text-base font-bold text-[#059669] tabular-nums mt-0.5">
                    {updatedCount}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8F8FA]">
                  <p className="text-[#6B667A]">Broken Links</p>
                  <p className="text-base font-bold text-rose-600 tabular-nums mt-0.5">
                    {brokenCount}
                  </p>
                </div>
              </div>

              {rawLogs.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#0F1A33] flex items-center justify-between gap-1.5 mb-2">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5" />
                      Execution Logs ({rawLogs.length} entries)
                    </span>
                  </p>
                  <div className="bg-[#0F1A33] text-[#E8EFFC] rounded-lg p-3.5 font-mono text-[11px] max-h-72 overflow-y-auto space-y-1.5">
                    {rawLogs.map((line, i) => {
                      const isWarn = typeof line === 'string' && line.includes('[WARN]');
                      return (
                        <div
                          key={i}
                          className={`whitespace-pre-wrap leading-relaxed ${
                            isWarn ? 'text-amber-300' : 'text-[#D4E0F8]'
                          }`}
                        >
                          {line}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="border border-[#EAEAEF] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#0F1A33]">No scraper runs yet</p>
            <p className="text-xs text-[#6B667A] mt-1">
              Run <code className="text-[#0F1A33]">npm run scan</code> to verify catalog links.
            </p>
          </div>
        )}
      </div>
    );
  }

  // Task Rules & Notification Rules
  if (mode === 'rules' || mode === 'alerts') {
    const toggleRule = (key) => {
      onUpdateRules({ ...rules, [key]: !rules[key] });
    };
    return (
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
          {mode === 'alerts' ? 'Notification rules' : 'Task rules'}
        </h1>

        <div className="border border-[#EAEAEF] rounded-xl divide-y divide-[#EAEAEF] bg-white">
          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#0F1A33]">
                Auto-flag broken official URLs
              </p>
              <p className="text-xs text-[#6B667A] mt-0.5">
                Highlight listings with HTTP 404/500 or non-HTTPS URLs in Link Health.
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleRule('autoFlagBrokenLinks')}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                rules.autoFlagBrokenLinks ? 'bg-[#10B981]' : 'bg-[#D1D5DB]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  rules.autoFlagBrokenLinks ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#0F1A33]">
                Require HTTPS for official portals
              </p>
              <p className="text-xs text-[#6B667A] mt-0.5">
                Warn moderators when a submitted opportunity uses an insecure HTTP link.
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleRule('requireOfficialHttps')}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                rules.requireOfficialHttps ? 'bg-[#10B981]' : 'bg-[#D1D5DB]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  rules.requireOfficialHttps ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#0F1A33]">
                Closing-soon alert window (days)
              </p>
              <p className="text-xs text-[#6B667A] mt-0.5">
                Opportunities closing within this window receive a Closing Soon badge.
              </p>
            </div>
            <input
              type="number"
              min="1"
              max="60"
              value={rules.closingSoonDays}
              onChange={(e) =>
                onUpdateRules({
                  ...rules,
                  closingSoonDays: Number(e.target.value || 14),
                })
              }
              className="w-20 px-2.5 py-1.5 rounded-lg border border-[#E2E2EA] text-xs font-semibold text-[#0F1A33] text-right"
            />
          </div>
        </div>
      </div>
    );
  }

  // Activity Log
  if (mode === 'log') {
    return (
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
          Activity Log
        </h1>

        {activityLog.length === 0 ? (
          <div className="border border-[#EAEAEF] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#0F1A33]">No activity recorded yet</p>
            <p className="text-xs text-[#6B667A] mt-1">
              Approvals, edits, deletions, and exports will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="border border-[#EAEAEF] rounded-xl divide-y divide-[#EAEAEF] bg-white">
            {activityLog.map((entry) => (
              <div
                key={entry.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Clock className="w-3.5 h-3.5 text-[#8C869B] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-[#0F1A33]">
                      {entry.action}
                    </span>
                    <span className="text-[#6B667A] ml-2">{entry.detail}</span>
                  </div>
                </div>
                <span className="text-[11px] text-[#8C869B] shrink-0 tabular-nums">
                  {new Date(entry.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Operations Overview
  return (
    <div className="space-y-6">
      <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
        Operations Overview
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('operations', 'operations:partners')}
          className="border border-[#EAEAEF] hover:border-[#10B981] rounded-xl p-5 text-left bg-white transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#6B667A]">Verified Partners</p>
          <p className="text-2xl font-bold text-[#0F1A33] mt-1 tabular-nums">
            {partners.length}
          </p>
          <p className="text-xs text-[#1B57C9] font-semibold mt-2">
            Manage organizers →
          </p>
        </button>

        <button
          onClick={() => onNavigate('operations', 'operations:scraper')}
          className="border border-[#EAEAEF] hover:border-[#10B981] rounded-xl p-5 text-left bg-white transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#6B667A]">Scraper Runs</p>
          <p className="text-2xl font-bold text-[#0F1A33] mt-1 tabular-nums">
            {scraperRuns.length}
          </p>
          <p className="text-xs text-[#1B57C9] font-semibold mt-2">
            Inspect scan logs →
          </p>
        </button>

        <button
          onClick={() => onNavigate('moderation', 'moderation:queue')}
          className="border border-[#EAEAEF] hover:border-[#10B981] rounded-xl p-5 text-left bg-white transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#6B667A]">Pending Review</p>
          <p className="text-2xl font-bold text-[#0F1A33] mt-1 tabular-nums">
            {pendingCount}
          </p>
          <p className="text-xs text-[#1B57C9] font-semibold mt-2">
            Open moderation →
          </p>
        </button>
      </div>
    </div>
  );
}
