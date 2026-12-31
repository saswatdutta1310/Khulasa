import type { FreshnessStatus } from './types';

export const IST_TIMEZONE = 'Asia/Kolkata';
export const CURRENT_MAX_DAYS = 7;
export const DUE_MAX_DAYS = 10;

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getFreshnessStatus(daysAgo: number): FreshnessStatus {
  if (!Number.isFinite(daysAgo) || daysAgo < 0) {
    return 'current';
  }
  if (daysAgo <= CURRENT_MAX_DAYS) {
    return 'current';
  }
  if (daysAgo <= DUE_MAX_DAYS) {
    return 'due';
  }
  return 'overdue';
}

export function formatIstDate(date: Date = new Date()): string {
  return istDateFormatter.format(date);
}

export function getIstDateFromDaysAgo(
  daysAgo: number,
  now: Date = new Date(),
): string {
  const safeDays = Math.max(0, Math.floor(daysAgo));
  const target = new Date(now.getTime() - safeDays * 86_400_000);
  return formatIstDate(target);
}

export function getDaysAgoFromIstDate(
  isoDate: string,
  now: Date = new Date(),
): number {
  const todayIst = formatIstDate(now);
  const [y1, m1, d1] = isoDate.split('-').map(Number);
  const [y2, m2, d2] = todayIst.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) {
    return 0;
  }
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.round((utc2 - utc1) / 86_400_000));
}

export function formatDaysAgo(daysAgo: number): string {
  if (!Number.isFinite(daysAgo) || daysAgo < 0) {
    return '—';
  }
  if (daysAgo === 0) {
    return 'Today';
  }
  if (daysAgo === 1) {
    return '1 day ago';
  }
  if (daysAgo < 7) {
    return `${daysAgo} days ago`;
  }
  const weeks = Math.floor(daysAgo / 7);
  if (weeks === 1) {
    return '1 week ago';
  }
  if (weeks < 4) {
    return `${weeks} weeks ago`;
  }
  const months = Math.floor(daysAgo / 30);
  if (months === 1) {
    return '1 month ago';
  }
  return `${months} months ago`;
}
