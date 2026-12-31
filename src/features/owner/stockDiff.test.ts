import { describe, expect, it } from 'vitest';
import { compareStockWithBranch } from '@/features/owner/stockDiff';
import type { MedicineStockItem } from '@/lib/types';
import type { ValidatedStockItem } from '@/lib/validation';

const CURRENT_STOCK: MedicineStockItem[] = [
  {
    id: 'm1',
    genericName: 'Paracetamol',
    brandName: 'SampleDol 500',
    strength: '500 mg',
    form: 'Tablet',
    schedule: 'OTC',
    status: 'in_stock',
    mrpInr: 18,
    unit: 'strip of 15',
    updatedDaysAgo: 2,
  },
  {
    id: 'm2',
    genericName: 'Metformin',
    brandName: 'SampleFormin 500',
    strength: '500 mg',
    form: 'Tablet',
    schedule: 'H',
    status: 'low_stock',
    mrpInr: 42,
    unit: 'strip of 20',
    updatedDaysAgo: 2,
  },
  {
    id: 'm3',
    genericName: 'Alprazolam',
    brandName: 'SampleRest 0.25',
    strength: '0.25 mg',
    form: 'Tablet',
    schedule: 'X',
    status: 'in_stock',
    mrpInr: 36,
    unit: 'strip of 10',
    updatedDaysAgo: 2,
  },
];

describe('compareStockWithBranch', () => {
  it('detects added, removed, changed, and unchanged items', () => {
    const uploaded: ValidatedStockItem[] = [
      // Unchanged
      {
        genericName: 'Paracetamol',
        brandName: 'SampleDol 500',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'OTC',
        status: 'in_stock',
        mrpInr: 18,
        unit: 'strip of 15',
      },
      // Changed price and status
      {
        genericName: 'Metformin',
        brandName: 'SampleFormin 500',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'H',
        status: 'in_stock',
        mrpInr: 48,
        unit: 'strip of 20',
      },
      // Added
      {
        genericName: 'Cetirizine',
        brandName: 'SampleCet 10',
        strength: '10 mg',
        form: 'Tablet',
        schedule: 'OTC',
        status: 'in_stock',
        mrpInr: 20,
        unit: 'strip of 10',
      },
    ];

    const diff = compareStockWithBranch(uploaded, CURRENT_STOCK);

    expect(diff.unchangedCount).toBe(1);
    expect(diff.priceChangeCount).toBe(1);
    expect(diff.added).toHaveLength(1);
    expect(diff.added[0].item.genericName).toBe('Cetirizine');

    expect(diff.removed).toHaveLength(1);
    expect(diff.removed[0].item.genericName).toBe('Alprazolam');

    expect(diff.changed).toHaveLength(1);
    expect(diff.changed[0]).toMatchObject({
      genericName: 'Metformin',
      oldMrpInr: 42,
      newMrpInr: 48,
      priceChanged: true,
      oldStatus: 'low_stock',
      newStatus: 'in_stock',
      statusChanged: true,
      scheduleChanged: false,
    });
  });

  it('tracks status-only changes without counting them as price changes', () => {
    const uploaded: ValidatedStockItem[] = [
      {
        genericName: 'Paracetamol',
        brandName: 'SampleDol 500',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'OTC',
        status: 'out_of_stock',
        mrpInr: 18,
        unit: 'strip of 15',
      },
      {
        genericName: 'Metformin',
        brandName: 'SampleFormin 500',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'H',
        status: 'low_stock',
        mrpInr: 42,
        unit: 'strip of 20',
      },
      {
        genericName: 'Alprazolam',
        brandName: 'SampleRest 0.25',
        strength: '0.25 mg',
        form: 'Tablet',
        schedule: 'X',
        status: 'in_stock',
        mrpInr: 36,
        unit: 'strip of 10',
      },
    ];

    const diff = compareStockWithBranch(uploaded, CURRENT_STOCK);

    expect(diff.added).toHaveLength(0);
    expect(diff.removed).toHaveLength(0);
    expect(diff.changed).toHaveLength(1);
    expect(diff.priceChangeCount).toBe(0);
    expect(diff.changed[0].priceChanged).toBe(false);
    expect(diff.changed[0].statusChanged).toBe(true);
  });
});
