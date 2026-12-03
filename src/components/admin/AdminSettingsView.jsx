import React, { useState } from 'react';
import { API_BASE_URL } from '../../services/opportunityStore';
import {
  getAdminToken,
  loadGithubConfig,
  saveGithubConfig,
} from '../../services/adminApi';
import {
  Download,
  RotateCcw,
  Server,
  ShieldCheck,
  GitBranch,
  Check,
} from 'lucide-react';

export default function AdminSettingsView({
  onExportJson,
  onResetSeed,
  opportunitiesCount,
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [ghConfig, setGhConfig] = useState(() => loadGithubConfig());
  const [ghSaved, setGhSaved] = useState(false);
  const hasToken = Boolean(getAdminToken());

  const handleSaveGithub = (e) => {
    e.preventDefault();
    saveGithubConfig(ghConfig);
    setGhSaved(true);
    setTimeout(() => setGhSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F1A33] tracking-tight font-sans">
          Sync & Export
        </h1>
        <p className="text-xs text-[#6B667A] mt-0.5">
          Manage backend API connectivity, catalog backups, and local workspace state.
        </p>
      </div>

      <div className="border border-[#EAEAEF] rounded-xl divide-y divide-[#EAEAEF] bg-white">
        <div className="p-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F6F8FC] flex items-center justify-center shrink-0">
              <Server className="w-4 h-4 text-[#0F1A33]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F1A33]">
                Laravel Backend API
              </p>
              <p className="text-xs text-[#6B667A] mt-0.5">
                {API_BASE_URL
                  ? `Connected to ${API_BASE_URL} (${
                      hasToken ? 'Sanctum authenticated' : 'Passcode mode'
                    })`
                  : 'Running in local browser mode (set VITE_API_BASE_URL to connect Laravel).'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              API_BASE_URL
                ? 'bg-[#ECFDF5] text-[#059669]'
                : 'bg-[#E8EFFC] text-[#1343A0]'
            }`}
          >
            {API_BASE_URL ? 'API Active' : 'Local Mode'}
          </span>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0F1A33]">
              Export Catalog JSON ({opportunitiesCount} items)
            </p>
            <p className="text-xs text-[#6B667A] mt-0.5">
              Download the full published catalog to update <code className="text-[#0F1A33]">src/data/opportunities.json</code>.
            </p>
          </div>
          <button
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#0F1A33]">
              Reset Local Catalog to Seed
            </p>
            <p className="text-xs text-[#6B667A] mt-0.5">
              Discard unsaved browser edits and restore from the bundled seed file.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E2EA] text-xs font-medium text-[#4A4259] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onResetSeed();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm reset
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E2EA] hover:bg-[#F8F8FA] text-xs font-semibold text-[#4A4259] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset seed
            </button>
          )}
        </div>

        <div className="p-5 flex items-center gap-3 bg-[#FAFAFC] rounded-b-xl">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
          <p className="text-xs text-[#6B667A]">
            Configure <code className="text-[#0F1A33]">VITE_ADMIN_PASSCODE</code> in <code className="text-[#0F1A33]">.env</code> before deploying to production.
          </p>
        </div>
      </div>

      {/* GitHub Actions Remote Runner for Hostinger Production */}
      <form
        onSubmit={handleSaveGithub}
        className="border border-[#EAEAEF] rounded-xl p-5 bg-white space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F6F8FC] flex items-center justify-center shrink-0">
              <GitBranch className="w-4 h-4 text-[#0F1A33]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F1A33]">
                GitHub Actions Runner (Hostinger Production)
              </p>
              <p className="text-xs text-[#6B667A] mt-0.5">
                Trigger <code className="text-[#0F1A33]">daily-scrape.yml</code> directly from the Hostinger Admin Panel and sync results back to MySQL.
              </p>
            </div>
          </div>
          {ghConfig.repo && ghConfig.token && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#059669]">
              Configured
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1">
              GitHub Repository (owner/repo)
            </label>
            <input
              type="text"
              value={ghConfig.repo}
              onChange={(e) => setGhConfig({ ...ghConfig, repo: e.target.value })}
              placeholder="e.g., myark/myark-web"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs text-[#0F1A33] focus:outline-none focus:border-[#1B57C9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1">
              Workflow File & Branch
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={ghConfig.workflow}
                onChange={(e) =>
                  setGhConfig({ ...ghConfig, workflow: e.target.value })
                }
                placeholder="daily-scrape.yml"
                className="flex-1 px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs text-[#0F1A33] focus:outline-none focus:border-[#1B57C9]"
              />
              <input
                type="text"
                value={ghConfig.branch}
                onChange={(e) =>
                  setGhConfig({ ...ghConfig, branch: e.target.value })
                }
                placeholder="main"
                className="w-24 px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs text-[#0F1A33] focus:outline-none focus:border-[#1B57C9]"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0F1A33] mb-1">
              GitHub Personal Access Token (Actions: Read & Write)
            </label>
            <input
              type="password"
              value={ghConfig.token}
              onChange={(e) => setGhConfig({ ...ghConfig, token: e.target.value })}
              placeholder="github_pat_..."
              className="w-full px-3 py-2 rounded-lg border border-[#E2E2EA] text-xs text-[#0F1A33] focus:outline-none focus:border-[#1B57C9]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B57C9] hover:bg-[#1343A0] text-white text-xs font-semibold cursor-pointer"
          >
            {ghSaved ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Saved
              </>
            ) : (
              'Save GitHub Runner'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
