import { API_BASE_URL } from './opportunityStore';

const TOKEN_KEY = 'myark_admin_token';
const ACTIVITY_KEY = 'myark_admin_activity';
const PARTNERS_KEY = 'myark_admin_partners';
const RULES_KEY = 'myark_admin_rules';

export function getAdminToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    /* ignore */
  }
}

async function apiRequest(path, options = {}) {
  if (!API_BASE_URL) return null;
  const token = getAdminToken();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Request failed (${res.status})`);
  }

  return res.json();
}

export async function loginAdminApi(email, password) {
  const data = await apiRequest('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (data?.token) {
    setAdminToken(data.token);
  }
  return data;
}

export async function logoutAdminApi() {
  try {
    if (API_BASE_URL && getAdminToken()) {
      await apiRequest('/admin/logout', { method: 'POST' });
    }
  } catch {
    /* ignore */
  } finally {
    setAdminToken('');
  }
}

export async function createOpportunityApi(payload) {
  if (!API_BASE_URL || !getAdminToken()) return null;
  const json = await apiRequest('/admin/opportunities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return json?.data || null;
}

export async function updateOpportunityApi(slug, payload) {
  if (!API_BASE_URL || !getAdminToken()) return null;
  const json = await apiRequest(`/admin/opportunities/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return json?.data || null;
}

export async function deleteOpportunityApi(slug) {
  if (!API_BASE_URL || !getAdminToken()) return false;
  await apiRequest(`/admin/opportunities/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
  return true;
}

export async function fetchSubmissionsApi() {
  if (!API_BASE_URL || !getAdminToken()) return null;
  const json = await apiRequest('/admin/submissions');
  return Array.isArray(json?.data) ? json.data : null;
}

export async function approveSubmissionApi(id) {
  if (!API_BASE_URL || !getAdminToken()) return null;
  const json = await apiRequest(`/admin/submissions/${id}/approve`, {
    method: 'POST',
  });
  return json?.data || null;
}

export async function rejectSubmissionApi(id, reason = '') {
  if (!API_BASE_URL || !getAdminToken()) return false;
  await apiRequest(`/admin/submissions/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return true;
}

export async function fetchScraperRunsApi() {
  if (!API_BASE_URL || !getAdminToken()) return null;
  const json = await apiRequest('/admin/scraper-runs');
  return Array.isArray(json?.data) ? json.data : null;
}

export function loadActivityLog() {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendActivityLog(action, detail, type = 'info') {
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    detail,
    type,
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...loadActivityLog()].slice(0, 60);
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function loadPartners() {
  try {
    const raw = localStorage.getItem(PARTNERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePartners(list) {
  try {
    localStorage.setItem(PARTNERS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export const DEFAULT_ADMIN_RULES = {
  autoSyncCatalog: true,
  closingSoonDays: 14,
  autoFlagBrokenLinks: true,
  requireOfficialHttps: true,
};

export function loadAdminRules() {
  try {
    const raw = localStorage.getItem(RULES_KEY);
    return raw ? { ...DEFAULT_ADMIN_RULES, ...JSON.parse(raw) } : DEFAULT_ADMIN_RULES;
  } catch {
    return DEFAULT_ADMIN_RULES;
  }
}

export function saveAdminRules(rules) {
  try {
    localStorage.setItem(RULES_KEY, JSON.stringify(rules));
  } catch {
    /* ignore */
  }
}

const GITHUB_CONFIG_KEY = 'myark_admin_github';

export const DEFAULT_GITHUB_CONFIG = {
  repo: import.meta.env.VITE_GITHUB_REPO || '',
  workflow: 'daily-scrape.yml',
  branch: 'main',
  token: '',
};

export function loadGithubConfig() {
  try {
    const raw = localStorage.getItem(GITHUB_CONFIG_KEY);
    return raw
      ? { ...DEFAULT_GITHUB_CONFIG, ...JSON.parse(raw) }
      : DEFAULT_GITHUB_CONFIG;
  } catch {
    return DEFAULT_GITHUB_CONFIG;
  }
}

export function saveGithubConfig(cfg) {
  try {
    localStorage.setItem(GITHUB_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    /* ignore */
  }
}

export async function triggerGithubWorkflow(mode = 'discover') {
  const cfg = loadGithubConfig();
  if (!cfg.repo || !cfg.token) {
    throw new Error(
      'Configure your GitHub repository and Personal Access Token (Actions: write) in Settings → Sync & Export first.'
    );
  }
  const url = `https://api.github.com/repos/${cfg.repo.trim()}/actions/workflows/${encodeURIComponent(
    cfg.workflow || 'daily-scrape.yml'
  )}/dispatches`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ref: cfg.branch || 'main',
      inputs: { mode },
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `GitHub API error (${res.status})`);
  }
  return true;
}

export async function fetchGithubWorkflowRuns() {
  const cfg = loadGithubConfig();
  if (!cfg.repo || !cfg.token) return [];
  const url = `https://api.github.com/repos/${cfg.repo.trim()}/actions/workflows/${encodeURIComponent(
    cfg.workflow || 'daily-scrape.yml'
  )}/runs?per_page=5`;

  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token.trim()}`,
    },
  });
  if (!res.ok) return [];
  const json = await res.json().catch(() => ({}));
  return Array.isArray(json.workflow_runs) ? json.workflow_runs : [];
}
