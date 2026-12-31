import { describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { isBranchOpen, parseTimeToMinutes } from './hours';

describe('hours rules', () => {
  it('parses HH:MM strings safely', () => {
    expect(parseTimeToMinutes('09:30')).toBe(570);
    expect(parseTimeToMinutes('24:00')).toBe(1440);
    expect(parseTimeToMinutes('25:00')).toBeNull();
    expect(parseTimeToMinutes('bad')).toBeNull();
  });

  it('always reports 24-hour hospital branch as open', () => {
    const hospital = SAMPLE_BRANCHES[0];
    expect(isBranchOpen(hospital, new Date('2026-12-31T22:00:00Z'))).toBe(true);
  });

  it('evaluates retail hours in Asia/Kolkata', () => {
    const retail = SAMPLE_BRANCHES[1]; // Civil Lines: Mon-Sat 09:00-21:30 IST, Sun 10:00-14:00 IST
    // 2026-12-31 is Thursday. 10:00 UTC = 15:30 IST -> open
    expect(isBranchOpen(retail, new Date('2026-12-31T10:00:00Z'))).toBe(true);
    // 2026-12-31 17:00 UTC = 22:30 IST -> closed
    expect(isBranchOpen(retail, new Date('2026-12-31T17:00:00Z'))).toBe(false);
  });

  it('respects closed flag on Sunday', () => {
    const kashi = SAMPLE_BRANCHES[2]; // Closed on Sunday (dayOfWeek 0)
    // 2026-12-27 is Sunday. 06:00 UTC = 11:30 IST -> closed
    expect(isBranchOpen(kashi, new Date('2026-12-27T06:00:00Z'))).toBe(false);
  });
});
