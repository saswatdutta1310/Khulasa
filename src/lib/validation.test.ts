import { describe, expect, it } from 'vitest';
import { validateStockBatch, validateStockRow } from './validation';

describe('stock validation rules', () => {
  it('accepts a valid stock row', () => {
    const result = validateStockRow(
      {
        genericName: 'Paracetamol',
        brandName: 'SampleDol 500',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'OTC',
        status: 'in_stock',
        mrpInr: '18',
        unit: 'strip of 15',
      },
      0,
    );
    expect(result.valid).toBe(true);
    expect(result.item?.mrpInr).toBe(18);
  });

  it('rejects invalid schedule, status, and non-positive MRP', () => {
    const result = validateStockRow(
      {
        genericName: '',
        brandName: 'SampleX',
        strength: '10 mg',
        form: 'Tablet',
        schedule: 'Z',
        status: 'available',
        mrpInr: 0,
        unit: 'strip',
      },
      1,
    );
    expect(result.valid).toBe(false);
    expect(result.errors.map((e) => e.field)).toEqual([
      'genericName',
      'schedule',
      'status',
      'mrpInr',
    ]);
  });

  it('validates a batch and collects all errors', () => {
    const batch = validateStockBatch([
      {
        genericName: 'ORS',
        brandName: 'SampleLyte',
        strength: '21.8 g',
        form: 'Sachet',
        schedule: 'OTC',
        status: 'in_stock',
        mrpInr: 22,
        unit: '1 sachet',
      },
      {
        genericName: 'Bad',
        brandName: '',
        strength: '5 mg',
        form: 'Tablet',
        schedule: 'H',
        status: 'low_stock',
        mrpInr: -5,
        unit: 'strip',
      },
    ]);
    expect(batch.valid).toBe(false);
    expect(batch.items).toHaveLength(1);
    expect(batch.errors).toHaveLength(2);
  });
});
