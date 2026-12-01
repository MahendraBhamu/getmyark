import initialOpportunities from '../data/opportunities.json';
import scanReport from '../data/scan-report.json';
import pendingScans from '../data/pending-scans.json';

const PUBLISHED_KEY = 'myark_admin_opportunities';
const PENDING_KEY = 'myark_pending_submissions';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function fetchCatalogFromApi() {
  if (!API_BASE_URL) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/opportunities`);
    if (!res.ok) return null;
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : null;
  } catch (err) {
    console.error('API fetch failed, using local catalog:', err);
    return null;
  }
}

export async function submitOpportunityToApi(opp) {
  if (!API_BASE_URL) return false;
  try {
    const res = await fetch(`${API_BASE_URL}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opp),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const TRACKED_CLICKS_KEY = 'myark_tracked_clicks';
const VALID_CLICK_TYPES = new Set(['view', 'apply', 'share']);

export function trackOpportunityClick(opportunityId, type = 'view') {
  if (!opportunityId || !VALID_CLICK_TYPES.has(type)) return;

  const dedupeKey = `${opportunityId}:${type}`;
  try {
    const raw = sessionStorage.getItem(TRACKED_CLICKS_KEY);
    const seen = raw ? JSON.parse(raw) : [];
    if (Array.isArray(seen)) {
      if (seen.includes(dedupeKey)) return;
      seen.push(dedupeKey);
      sessionStorage.setItem(TRACKED_CLICKS_KEY, JSON.stringify(seen.slice(-200)));
    }
  } catch {
    /* ignore sessionStorage errors */
  }

  if (!API_BASE_URL) return;

  const endpoint = `${API_BASE_URL}/opportunities/${encodeURIComponent(opportunityId)}/track`;
  const payload = JSON.stringify({ type });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
  } catch {
    /* fall back to fetch */
  }

  fetch(endpoint, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: payload,
  }).catch(() => {});
}

export function loadScraperRuns() {
  const latest = scanReport?.latest;
  if (latest?.id) {
    return [{ ...latest, findings: latest.findings || [], logs: latest.logs || [] }];
  }
  return [];
}

export function loadScanDiscoveries() {
  if (!Array.isArray(pendingScans)) return [];
  return pendingScans.map((item) => ({
    ...item,
    fromScan: true,
    isVerified: false,
    eligibleGrades: Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [],
    feeAmount: typeof item.feeAmount === 'number' ? item.feeAmount : null,
  }));
}

function applyScanOverlay(list) {
  const rows = Array.isArray(scanReport?.catalog) ? scanReport.catalog : [];
  if (rows.length === 0) return list;
  const byId = new Map(rows.map((row) => [row.id, row]));
  return list.map((item) => {
    const hit = byId.get(item.id);
    if (!hit) return item;
    return {
      ...item,
      linkStatus: hit.linkStatus,
      lastScannedAt: hit.checkedAt,
      scannedDeadline: hit.scannedDeadline || null,
      scanNote: hit.note || '',
    };
  });
}

export function loadPublishedOpportunities() {
  try {
    const saved = localStorage.getItem(PUBLISHED_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return applyScanOverlay(parsed);
      }
    }
  } catch (err) {
    console.error('Failed to load published opportunities:', err);
  }
  return applyScanOverlay(initialOpportunities);
}

export function savePublishedOpportunities(list) {
  try {
    localStorage.setItem(PUBLISHED_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save published opportunities:', err);
  }
}

export function resetPublishedOpportunities() {
  try {
    localStorage.removeItem(PUBLISHED_KEY);
  } catch (err) {
    console.error('Failed to reset published opportunities:', err);
  }
  return initialOpportunities;
}

export function loadPendingSubmissions() {
  try {
    const saved = localStorage.getItem(PENDING_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (err) {
    console.error('Failed to load pending submissions:', err);
  }
  return loadScanDiscoveries();
}

export function savePendingSubmissions(list) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save pending submissions:', err);
  }
}

export function addPendingSubmission(opp) {
  const current = loadPendingSubmissions();
  const next = [{ ...opp, submittedAt: new Date().toISOString() }, ...current];
  savePendingSubmissions(next);
  return next;
}

export function exportCatalogJson(list, filename = 'opportunities.json') {
  const blob = new Blob([JSON.stringify(list, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
