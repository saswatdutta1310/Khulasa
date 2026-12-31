import { describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import {
  getBranchWeeklyUpdates,
  getIstWeekBounds,
  groupChangesByKind,
  groupUpdatesByWeek,
  type StockItemDiff,
  type WeeklyUpdateSnapshot,
} from './updateHistory';

const makeDiff = (
  id: string,
  kind: StockItemDiff['kind'],
  genericName: string,
): StockItemDiff => ({
  id,
  kind,
  genericName,
  brandName: `Sample ${genericName}`,
  strength: '500 mg',
  form: 'Tablet',
  unit: 'strip of 10',
  schedule: 'OTC',
});

describe('updateHistory change grouping', () => {
  it('groups item diffs into added, removed, and changed buckets in order', () => {
    const changes: StockItemDiff[] = [
      makeDiff('c1', 'changed', 'Metformin'),
      makeDiff('a1', 'added', 'ORS Powder'),
      makeDiff('r1', 'removed', 'Ranitidine'),
      makeDiff('a2', 'added', 'Paracetamol'),
    ];

    const grouped = groupChangesByKind(changes);

    expect(grouped.added.map((c) => c.id)).toEqual(['a1', 'a2']);
    expect(grouped.removed.map((c) => c.id)).toEqual(['r1']);
    expect(grouped.changed.map((c) => c.id)).toEqual(['c1']);
  });

  it('computes Monday-Sunday IST week bounds', () => {
    // 2026-12-31T06:00:00Z is Thursday 2026-12-31 in IST
    const now = new Date('2026-12-31T06:00:00Z');
    const currentWeek = getIstWeekBounds(0, now);
    const sameWeekMonday = getIstWeekBounds(3, now);
    const previousWeek = getIstWeekBounds(7, now);

    expect(currentWeek).toEqual({
      weekStart: '2026-12-28',
      weekEnd: '2027-01-03',
    });
    expect(sameWeekMonday).toEqual(currentWeek);
    expect(previousWeek).toEqual({
      weekStart: '2026-12-21',
      weekEnd: '2026-12-27',
    });
  });

  it('groups snapshots in the same week, sums totals, and sorts newest-first', () => {
    const now = new Date('2026-12-31T06:00:00Z');
    const snapshots: WeeklyUpdateSnapshot[] = [
      {
        id: 'old-week',
        branchSlug: 'test-branch',
        daysAgo: 8,
        updatedBy: 'Pharmacist A',
        summary: 'Older update',
        summaryHi: 'पुराना अपडेट',
        changes: [makeDiff('r1', 'removed', 'Item R1')],
      },
      {
        id: 'this-week-earlier',
        branchSlug: 'test-branch',
        daysAgo: 2,
        updatedBy: 'Pharmacist A',
        summary: 'Earlier this week',
        summaryHi: 'इस सप्ताह पहले',
        changes: [
          makeDiff('a1', 'added', 'Item A1'),
          makeDiff('c1', 'changed', 'Item C1'),
        ],
      },
      {
        id: 'this-week-latest',
        branchSlug: 'test-branch',
        daysAgo: 0,
        updatedBy: 'Pharmacist A',
        summary: 'Latest this week',
        summaryHi: 'इस सप्ताह नवीनतम',
        changes: [makeDiff('a2', 'added', 'Item A2')],
      },
    ];

    const groups = groupUpdatesByWeek(snapshots, now);

    expect(groups).toHaveLength(2);
    expect(groups[0].weekStart).toBe('2026-12-28');
    expect(groups[0].entries.map((e) => e.id)).toEqual([
      'this-week-latest',
      'this-week-earlier',
    ]);
    expect(groups[0].totals).toEqual({ added: 2, removed: 0, changed: 1 });

    expect(groups[1].weekStart).toBe('2026-12-21');
    expect(groups[1].totals).toEqual({ added: 0, removed: 1, changed: 0 });
  });

  it('returns empty array for empty snapshots and falls back to branch.history for custom branches', () => {
    expect(groupUpdatesByWeek([])).toEqual([]);

    const customBranch = {
      ...SAMPLE_BRANCHES[0],
      slug: 'custom-sample-branch',
    };
    const weeks = getBranchWeeklyUpdates(customBranch);
    expect(weeks.length).toBeGreaterThan(0);
    expect(weeks[0].entries[0].summary).toBe(customBranch.history[0].summary);
  });
});
