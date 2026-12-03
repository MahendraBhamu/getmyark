/**
 * Safely extracts the hostname from a URL string without throwing on malformed input.
 */
/** Class 1 -> 1st, Class 2 -> 2nd, Class 3 -> 3rd. */
export function classOrdinal(grade) {
  const n = Number(grade);
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function feeLabel(item) {
  if (!item) return 'See official';
  if (item.feeAmount === 0) return 'Free';
  if (typeof item.feeAmount === 'number' && item.feeAmount > 0) return `₹${item.feeAmount}`;
  return 'See official';
}

export function getSafeHostname(url) {
  if (!url || typeof url !== 'string') return 'official portal';
  try {
    return new URL(url).hostname;
  } catch {
    return url.replace(/^https?:\/\//i, '').split('/')[0] || 'official portal';
  }
}

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS =
  'January|February|March|April|May|June|July|August|September|October|November|December';
const MONTH_THEN_DAY = new RegExp(`\\b(${MONTHS})\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, 'i');
const DAY_THEN_MONTH = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTHS})\\s*,?\\s*(\\d{4})\\b`, 'i');
const ISO_DATE = /\b(\d{4})-(\d{2})-(\d{2})\b/;

/**
 * Parses human-readable or ISO deadline strings into an end-of-day IST (+05:30) timestamp.
 * Returns null for non-date strings like "Qualified automatically via IOQM".
 */
export function parseDeadlineTimestamp(deadlineStr) {
  if (!deadlineStr || typeof deadlineStr !== 'string') return null;
  const iso = deadlineStr.match(ISO_DATE);
  if (iso) {
    const ts = Date.parse(`${iso[1]}-${iso[2]}-${iso[3]}T23:59:59+05:30`);
    return Number.isNaN(ts) ? null : ts;
  }
  const monthFirst = deadlineStr.match(MONTH_THEN_DAY);
  const dayFirst = monthFirst ? null : deadlineStr.match(DAY_THEN_MONTH);
  const match = monthFirst || dayFirst;
  if (!match) return null;
  const monthName = (monthFirst ? match[1] : match[2]).toLowerCase();
  const monthIdx = MONTH_NAMES.indexOf(monthName);
  if (monthIdx < 0) return null;
  const day = String(Number(monthFirst ? match[2] : match[1])).padStart(2, '0');
  const month = String(monthIdx + 1).padStart(2, '0');
  const year = match[3];
  const parsed = Date.parse(`${year}-${month}-${day}T23:59:59+05:30`);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Formats a deadline string as a short date like "15 Dec", or returns null if unparseable.
 */
export function shortDeadlineDate(deadlineStr) {
  const ts = parseDeadlineTimestamp(deadlineStr);
  if (ts === null) return null;
  const d = new Date(ts);
  return `${d.getUTCDate()} ${SHORT_MONTHS[d.getUTCMonth()]}`;
}

/**
 * Returns integer days remaining until end-of-day IST deadline (0 = closes today, < 0 = past).
 */
export function getDaysRemaining(deadlineStr, now = new Date()) {
  const endTs = parseDeadlineTimestamp(deadlineStr);
  if (endTs === null) return null;
  const diff = endTs - now.getTime();
  if (diff < 0) return -1;
  return Math.floor(diff / 864e5);
}

/**
 * Formats remaining time as "3d 4h" for the listing page countdown.
 */
export function formatCountdown(deadlineStr, nowMs = Date.now()) {
  const endTs = parseDeadlineTimestamp(deadlineStr);
  if (endTs === null) return null;
  const diff = endTs - nowMs;
  if (diff <= 0) return null;
  const totalHours = Math.floor(diff / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
}

/**
 * Returns true if the opportunity has a parseable deadline that is strictly in the past.
 */
export function isOpportunityExpired(item, now = new Date()) {
  const days = getDaysRemaining(item?.deadline, now);
  return days !== null && days < 0;
}

/**
 * Returns true if the opportunity is closing within 21 days (and not already expired).
 */
export function isOpportunityClosingSoon(item, now = new Date()) {
  const days = getDaysRemaining(item?.deadline, now);
  if (days !== null) {
    return days >= 0 && days <= 21;
  }
  return Boolean(item?.isClosingSoon);
}
