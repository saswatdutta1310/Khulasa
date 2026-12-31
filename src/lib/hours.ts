import { IST_TIMEZONE } from './freshness';
import type { Branch, OpeningHours } from './types';

const WEEKDAY_MAP: Record<string, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const istPartsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: IST_TIMEZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function getIstDayAndMinutes(now: Date = new Date()): {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  minutes: number;
} {
  const parts = istPartsFormatter.formatToParts(now);
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Sun';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00';

  const hour = Number(hourStr) % 24;
  const minute = Number(minuteStr);

  return {
    dayOfWeek: WEEKDAY_MAP[weekdayStr] ?? 0,
    minutes: hour * 60 + minute,
  };
}

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  if (hours === 24 && mins === 0) return 1440;
  if (hours < 0 || hours > 23 || mins < 0 || mins > 59) return null;
  return hours * 60 + mins;
}

export function getTodayHours(
  branch: Pick<Branch, 'hours'>,
  now: Date = new Date(),
): OpeningHours | undefined {
  const { dayOfWeek } = getIstDayAndMinutes(now);
  return branch.hours.find((entry) => entry.dayOfWeek === dayOfWeek);
}

export function isBranchOpen(
  branch: Pick<Branch, 'is24Hours' | 'hours'>,
  now: Date = new Date(),
): boolean {
  if (branch.is24Hours) {
    return true;
  }
  const { dayOfWeek, minutes } = getIstDayAndMinutes(now);
  const today = branch.hours.find((entry) => entry.dayOfWeek === dayOfWeek);
  if (!today || today.closed) {
    return false;
  }
  const openMinutes = parseTimeToMinutes(today.open);
  const closeMinutes = parseTimeToMinutes(today.close);
  if (openMinutes === null || closeMinutes === null) {
    return false;
  }
  if (closeMinutes < openMinutes) {
    return minutes >= openMinutes || minutes < closeMinutes;
  }
  return minutes >= openMinutes && minutes < closeMinutes;
}
