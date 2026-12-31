import { getBranchBySlug } from '@/data/branches';
import { loadStoredStockDiffs } from '@/features/owner/ownerStockSave';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import type { Branch, DrugSchedule, StockStatus } from '@/lib/types';

export type ChangeKind = 'added' | 'removed' | 'changed';

export interface StockItemDiff {
  id: string;
  kind: ChangeKind;
  genericName: string;
  brandName: string;
  strength: string;
  form: string;
  unit: string;
  schedule: DrugSchedule;
  oldPriceInr?: number;
  newPriceInr?: number;
  oldStatus?: StockStatus;
  newStatus?: StockStatus;
}

export interface WeeklyUpdateSnapshot {
  id: string;
  branchSlug: string;
  daysAgo: number;
  updatedBy: string;
  summary: string;
  summaryHi: string;
  changes: StockItemDiff[];
}

export interface GroupedChanges {
  added: StockItemDiff[];
  removed: StockItemDiff[];
  changed: StockItemDiff[];
}

export interface WeeklyUpdateEntry extends WeeklyUpdateSnapshot {
  date: string;
  grouped: GroupedChanges;
}

export interface WeeklyUpdateGroup {
  weekStart: string;
  weekEnd: string;
  entries: WeeklyUpdateEntry[];
  totals: {
    added: number;
    removed: number;
    changed: number;
  };
}

export function getIstWeekBounds(
  daysAgo: number,
  now: Date = new Date(),
): { weekStart: string; weekEnd: string } {
  const isoDate = getIstDateFromDaysAgo(daysAgo, now);
  const [year, month, day] = isoDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = utcDate.getUTCDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(utcDate.getTime() + diffToMonday * 86_400_000);
  const sunday = new Date(monday.getTime() + 6 * 86_400_000);

  return {
    weekStart: monday.toISOString().slice(0, 10),
    weekEnd: sunday.toISOString().slice(0, 10),
  };
}

export function groupChangesByKind(
  changes: readonly StockItemDiff[],
): GroupedChanges {
  const grouped: GroupedChanges = {
    added: [],
    removed: [],
    changed: [],
  };

  for (const item of changes) {
    grouped[item.kind].push(item);
  }

  return grouped;
}

export function groupUpdatesByWeek(
  snapshots: readonly WeeklyUpdateSnapshot[],
  now: Date = new Date(),
): WeeklyUpdateGroup[] {
  const sorted = [...snapshots].sort((a, b) => a.daysAgo - b.daysAgo);
  const weekMap = new Map<string, WeeklyUpdateGroup>();

  for (const snapshot of sorted) {
    const { weekStart, weekEnd } = getIstWeekBounds(snapshot.daysAgo, now);
    const date = getIstDateFromDaysAgo(snapshot.daysAgo, now);
    const grouped = groupChangesByKind(snapshot.changes);

    let group = weekMap.get(weekStart);
    if (!group) {
      group = {
        weekStart,
        weekEnd,
        entries: [],
        totals: { added: 0, removed: 0, changed: 0 },
      };
      weekMap.set(weekStart, group);
    }

    group.entries.push({
      ...snapshot,
      date,
      grouped,
    });
    group.totals.added += grouped.added.length;
    group.totals.removed += grouped.removed.length;
    group.totals.changed += grouped.changed.length;
  }

  return Array.from(weekMap.values());
}

const SAMPLE_WEEKLY_UPDATES: Record<string, WeeklyUpdateSnapshot[]> = {
  'gomti-hospital-pharmacy': [
    {
      id: 'gomti-w1',
      branchSlug: 'gomti-hospital-pharmacy',
      daysAgo: 2,
      updatedBy: 'Sample Pharmacist A. Verma',
      summary: 'Weekly stock audit: updated Metformin availability and MRP',
      summaryHi: 'साप्ताहिक स्टॉक ऑडिट: मेटफॉर्मिन उपलब्धता और एमआरपी अपडेट की गई',
      changes: [
        {
          id: 'gomti-w1-c1',
          kind: 'added',
          genericName: 'ORS Powder',
          brandName: 'SampleLyte',
          strength: '21.8 g',
          form: 'Sachet',
          unit: '1 sachet',
          schedule: 'OTC',
          newPriceInr: 22,
          newStatus: 'in_stock',
        },
        {
          id: 'gomti-w1-c2',
          kind: 'changed',
          genericName: 'Metformin',
          brandName: 'SampleFormin 500',
          strength: '500 mg',
          form: 'Tablet',
          unit: 'strip of 20',
          schedule: 'H',
          oldPriceInr: 40,
          newPriceInr: 42,
          oldStatus: 'in_stock',
          newStatus: 'low_stock',
        },
        {
          id: 'gomti-w1-c3',
          kind: 'changed',
          genericName: 'Paracetamol',
          brandName: 'SampleDol 500',
          strength: '500 mg',
          form: 'Tablet',
          unit: 'strip of 15',
          schedule: 'OTC',
          oldPriceInr: 16,
          newPriceInr: 18,
          oldStatus: 'in_stock',
          newStatus: 'in_stock',
        },
        {
          id: 'gomti-w1-c4',
          kind: 'removed',
          genericName: 'Ranitidine',
          brandName: 'SampleTac 150',
          strength: '150 mg',
          form: 'Tablet',
          unit: 'strip of 10',
          schedule: 'H',
          oldPriceInr: 24,
          oldStatus: 'out_of_stock',
        },
      ],
    },
    {
      id: 'gomti-w2',
      branchSlug: 'gomti-hospital-pharmacy',
      daysAgo: 9,
      updatedBy: 'Sample Pharmacist A. Verma',
      summary: 'Restocked Schedule H1 antibiotics and retired old batch',
      summaryHi: 'शेड्यूल H1 एंटीबायोटिक्स की पुनः पूर्ति और पुराना बैच हटाया गया',
      changes: [
        {
          id: 'gomti-w2-c1',
          kind: 'changed',
          genericName: 'Amoxicillin + Clavulanic Acid',
          brandName: 'SampleClav 625',
          strength: '625 mg',
          form: 'Tablet',
          unit: 'strip of 10',
          schedule: 'H1',
          oldPriceInr: 198,
          newPriceInr: 198,
          oldStatus: 'low_stock',
          newStatus: 'in_stock',
        },
        {
          id: 'gomti-w2-c2',
          kind: 'added',
          genericName: 'Alprazolam',
          brandName: 'SampleRest 0.25',
          strength: '0.25 mg',
          form: 'Tablet',
          unit: 'strip of 10',
          schedule: 'X',
          newPriceInr: 36,
          newStatus: 'in_stock',
        },
      ],
    },
    {
      id: 'gomti-w3',
      branchSlug: 'gomti-hospital-pharmacy',
      daysAgo: 16,
      updatedBy: 'Sample Pharmacist A. Verma',
      summary: 'Initial weekly disclosure baseline',
      summaryHi: 'प्रारंभिक साप्ताहिक प्रकटीकरण आधार रेखा',
      changes: [
        {
          id: 'gomti-w3-c1',
          kind: 'added',
          genericName: 'Paracetamol',
          brandName: 'SampleDol 500',
          strength: '500 mg',
          form: 'Tablet',
          unit: 'strip of 15',
          schedule: 'OTC',
          newPriceInr: 16,
          newStatus: 'in_stock',
        },
      ],
    },
  ],
  'awadh-jan-seva-medical': [
    {
      id: 'awadh-w1',
      branchSlug: 'awadh-jan-seva-medical',
      daysAgo: 8,
      updatedBy: 'Sample Pharmacist R. Tiwari',
      summary: 'Updated diabetes and cardiac medicine stock status',
      summaryHi: 'मधुमेह और हृदय रोग दवा स्टॉक की स्थिति अपडेट की गई',
      changes: [
        {
          id: 'awadh-w1-c1',
          kind: 'changed',
          genericName: 'Atorvastatin',
          brandName: 'SampleLip 10',
          strength: '10 mg',
          form: 'Tablet',
          unit: 'strip of 15',
          schedule: 'H',
          oldPriceInr: 68,
          newPriceInr: 72,
          oldStatus: 'in_stock',
          newStatus: 'low_stock',
        },
        {
          id: 'awadh-w1-c2',
          kind: 'removed',
          genericName: 'Azithromycin',
          brandName: 'SampleZith 500',
          strength: '500 mg',
          form: 'Tablet',
          unit: 'strip of 5',
          schedule: 'H1',
          oldPriceInr: 118,
          oldStatus: 'out_of_stock',
        },
      ],
    },
    {
      id: 'awadh-w2',
      branchSlug: 'awadh-jan-seva-medical',
      daysAgo: 15,
      updatedBy: 'Sample Pharmacist R. Tiwari',
      summary: 'Added gastro-protective capsules to weekly register',
      summaryHi: 'साप्ताहिक रजिस्टर में गैस्ट्रो कैप्सूल जोड़े गए',
      changes: [
        {
          id: 'awadh-w2-c1',
          kind: 'added',
          genericName: 'Pantoprazole',
          brandName: 'SamplePan 40',
          strength: '40 mg',
          form: 'Tablet',
          unit: 'strip of 15',
          schedule: 'H',
          newPriceInr: 95,
          newStatus: 'in_stock',
        },
      ],
    },
  ],
  'kashi-medical-store': [
    {
      id: 'kashi-w1',
      branchSlug: 'kashi-medical-store',
      daysAgo: 14,
      updatedBy: 'Sample Pharmacist S. Mishra',
      summary: 'Logged weekly stock check before festival closure',
      summaryHi: 'त्योहार बंद होने से पहले साप्ताहिक स्टॉक जाँच दर्ज की गई',
      changes: [
        {
          id: 'kashi-w1-c1',
          kind: 'changed',
          genericName: 'Salbutamol',
          brandName: 'SampleHale 100',
          strength: '100 mcg',
          form: 'Inhaler',
          unit: '1 inhaler',
          schedule: 'H',
          oldPriceInr: 138,
          newPriceInr: 145,
          oldStatus: 'in_stock',
          newStatus: 'low_stock',
        },
        {
          id: 'kashi-w1-c2',
          kind: 'added',
          genericName: 'Cetirizine',
          brandName: 'SampleCet 10',
          strength: '10 mg',
          form: 'Tablet',
          unit: 'strip of 10',
          schedule: 'OTC',
          newPriceInr: 20,
          newStatus: 'in_stock',
        },
      ],
    },
  ],
};

export function getBranchWeeklyUpdates(
  branch: Branch,
  now: Date = new Date(),
): WeeklyUpdateGroup[] {
  const predefined = SAMPLE_WEEKLY_UPDATES[branch.slug];
  if (predefined) {
    const baselineHistoryIds = new Set(
      (getBranchBySlug(branch.slug)?.history ?? []).map((item) => item.id),
    );
    const savedSnapshots: WeeklyUpdateSnapshot[] = branch.history
      .filter((entry) => !baselineHistoryIds.has(entry.id))
      .map((entry) => ({
        id: entry.id,
        branchSlug: entry.branchSlug,
        daysAgo: entry.daysAgo,
        updatedBy: entry.updatedBy,
        summary: entry.summary,
        summaryHi: entry.summaryHi,
        changes: loadStoredStockDiffs(entry.id),
      }));

    return groupUpdatesByWeek([...savedSnapshots, ...predefined], now);
  }

  const fallbackSnapshots: WeeklyUpdateSnapshot[] = branch.history.map(
    (entry) => ({
      id: entry.id,
      branchSlug: entry.branchSlug,
      daysAgo: entry.daysAgo,
      updatedBy: entry.updatedBy,
      summary: entry.summary,
      summaryHi: entry.summaryHi,
      changes: loadStoredStockDiffs(entry.id),
    }),
  );

  return groupUpdatesByWeek(fallbackSnapshots, now);
}
