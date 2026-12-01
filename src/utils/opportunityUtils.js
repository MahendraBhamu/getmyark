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

const MONTHS =
  'January|February|March|April|May|June|July|August|September|October|November|December';
const MONTH_THEN_DAY = new RegExp(`\\b(${MONTHS})\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, 'i');
const DAY_THEN_MONTH = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTHS})\\s*,?\\s*(\\d{4})\\b`, 'i');

/**
 * Parses human-readable deadline strings (e.g. "August 31, 2026" or
 * "October 31, 2026 (Rolling deadlines)") into a UTC midnight timestamp.
 * Returns null for non-date strings like "Qualified automatically via IOQM".
 */
export function parseDeadlineTimestamp(deadlineStr) {
  if (!deadlineStr || typeof deadlineStr !== 'string') return null;
  const monthFirst = deadlineStr.match(MONTH_THEN_DAY);
  const dayFirst = monthFirst ? null : deadlineStr.match(DAY_THEN_MONTH);
  const match = monthFirst || dayFirst;
  if (!match) return null;
  const parsed = monthFirst
    ? Date.parse(`${match[1]} ${match[2]}, ${match[3]}`)
    : Date.parse(`${match[2]} ${match[1]}, ${match[3]}`);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Returns integer days remaining until the deadline from today, or null if unparseable.
 */
export function getDaysRemaining(deadlineStr, now = new Date()) {
  const ts = parseDeadlineTimestamp(deadlineStr);
  if (ts === null) return null;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.ceil((ts - todayStart) / (1000 * 60 * 60 * 24));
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
