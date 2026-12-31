import { describe, expect, it } from 'vitest';
import {
  getDaysAgoFromIstDate,
  getFreshnessStatus,
  getIstDateFromDaysAgo,
} from './freshness';

describe('freshness rules', () => {
  it('classifies <= 7 days as current', () => {
    expect(getFreshnessStatus(0)).toBe('current');
    expect(getFreshnessStatus(7)).toBe('current');
  });

  it('classifies 8 to 10 days as due', () => {
    expect(getFreshnessStatus(8)).toBe('due');
    expect(getFreshnessStatus(10)).toBe('due');
  });

  it('classifies > 10 days as overdue', () => {
    expect(getFreshnessStatus(11)).toBe('overdue');
    expect(getFreshnessStatus(14)).toBe('overdue');
  });

  it('computes IST calendar dates from days ago', () => {
    // 2026-12-31T20:00:00Z is 2027-01-01T01:30:00+05:30 in Asia/Kolkata
    const now = new Date('2026-12-31T20:00:00Z');
    expect(getIstDateFromDaysAgo(0, now)).toBe('2027-01-01');
    expect(getIstDateFromDaysAgo(2, now)).toBe('2026-12-30');
    expect(getDaysAgoFromIstDate('2026-12-30', now)).toBe(2);
  });
});
