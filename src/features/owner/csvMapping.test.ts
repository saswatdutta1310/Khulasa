import { describe, expect, it } from 'vitest';
import {
  buildPublicCsv,
  mapCsvHeaders,
  mapCsvRowsToPublic,
  PUBLIC_STOCK_COLUMNS,
} from './csvMapping';
import { validateCsvRows } from './csvValidation';

describe('csvMapping & csvValidation', () => {
  it('maps common column aliases and flags private fields as dropped', () => {
    const headers = [
      'Generic Name',
      'Brand',
      'Strength',
      'Dosage Form',
      'Schedule',
      'Availability',
      'MRP (INR)',
      'Pack Size',
      'Patient Name',
      'Phone',
      'Aadhaar No',
      'Internal Notes',
    ];

    const result = mapCsvHeaders(headers);

    expect(result.mapping).toEqual({
      genericName: 'Generic Name',
      brandName: 'Brand',
      strength: 'Strength',
      form: 'Dosage Form',
      schedule: 'Schedule',
      status: 'Availability',
      mrpInr: 'MRP (INR)',
      unit: 'Pack Size',
    });
    expect(result.droppedColumns).toEqual([
      'Patient Name',
      'Phone',
      'Aadhaar No',
      'Internal Notes',
    ]);
    expect(result.privateDroppedColumns).toEqual([
      'Patient Name',
      'Phone',
      'Aadhaar No',
    ]);
  });

  it('copies only the 8 public columns and drops private values', () => {
    const headers = [
      'Generic Name',
      'Brand',
      'Strength',
      'Form',
      'Schedule',
      'Status',
      'MRP',
      'Unit',
      'Patient Name',
      'Cost Price',
    ];
    const rawRows = [
      {
        'Generic Name': 'Paracetamol',
        Brand: 'SampleDol 500',
        Strength: '500 mg',
        Form: 'Tablet',
        Schedule: 'OTC',
        Status: 'in_stock',
        MRP: '18',
        Unit: 'strip of 15',
        'Patient Name': 'Secret Patient',
        'Cost Price': '10',
      },
    ];

    const { rows } = mapCsvRowsToPublic(rawRows, headers);
    expect(Object.keys(rows[0]).sort()).toEqual(
      [...PUBLIC_STOCK_COLUMNS].sort(),
    );

    const csvOut = buildPublicCsv(rows);
    expect(csvOut).not.toContain('Secret Patient');
    expect(csvOut).not.toContain('Patient Name');
    expect(csvOut).not.toContain('Cost Price');
    expect(csvOut).toContain('Paracetamol');
  });

  it('reports row errors for malformed data and generates warnings', () => {
    const summary = validateCsvRows([
      {
        genericName: '',
        brandName: 'SampleX',
        strength: '500 mg',
        form: 'Tablet',
        schedule: 'H2',
        status: 'available',
        mrpInr: '-15',
        unit: 'strip of 10',
      },
      {
        genericName: '=HYPERLINK("http://bad")',
        brandName: 'SampleFormula',
        strength: '10 mg',
        form: 'Tablet',
        schedule: 'H1',
        status: 'low_stock',
        mrpInr: '15000',
        unit: 'strip of 10',
      },
    ]);

    expect(summary.totalCount).toBe(2);
    expect(summary.errorRowCount).toBe(1);
    expect(summary.validCount).toBe(1);
    expect(summary.rows[0].errors.map((e) => e.field)).toEqual([
      'genericName',
      'schedule',
      'status',
      'mrpInr',
    ]);
    expect(summary.rows[1].warnings.map((w) => w.code)).toEqual([
      'restricted_schedule',
      'low_stock',
      'formula_like_text',
      'high_mrp',
    ]);
  });
});
