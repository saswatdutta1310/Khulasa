import { describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import { buildStockCsv, sanitizeCsvCell } from './stockCsv';

describe('stockCsv', () => {
  const hospitalBranch = SAMPLE_BRANCHES[0]!;
  const retailBranch = SAMPLE_BRANCHES[1]!;

  it('neutralizes formula injection prefixes', () => {
    expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-2+3')).toBe("'-2+3");
    expect(sanitizeCsvCell('@CMD')).toBe("'@CMD");
    expect(sanitizeCsvCell('\t=1')).toBe("'\t=1");
    expect(sanitizeCsvCell('\r=1')).toBe("'\r=1");
    expect(sanitizeCsvCell('  =1+1')).toBe("'  =1+1");
    expect(sanitizeCsvCell('Paracetamol 500')).toBe('Paracetamol 500');
    expect(sanitizeCsvCell(42)).toBe('42');
  });

  it('includes PTR, PTC, and MRP columns only for hospital branches', () => {
    const hospitalCsv = buildStockCsv(hospitalBranch, hospitalBranch.stock);
    expect(hospitalCsv).toContain('PTR (INR)');
    expect(hospitalCsv).toContain('PTC (INR)');
    expect(hospitalCsv).toContain('MRP (INR)');

    const retailCsv = buildStockCsv(retailBranch, retailBranch.stock);
    expect(retailCsv).not.toContain('PTR (INR)');
    expect(retailCsv).not.toContain('PTC (INR)');
    expect(retailCsv).not.toContain('MRP (INR)');
  });

  it('sanitizes medicine fields inside generated CSV output', () => {
    const maliciousItem = {
      ...retailBranch.stock[0]!,
      genericName: '=cmd|"/C calc"!A0',
      brandName: '+SampleBrand',
    };
    const csv = buildStockCsv(retailBranch, [maliciousItem]);
    expect(csv).toContain("'=cmd");
    expect(csv).toContain("'+SampleBrand");
  });
});
