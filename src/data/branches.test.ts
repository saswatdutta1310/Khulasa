import { describe, expect, it } from 'vitest';
import { getBranchBySlug, SAMPLE_BRANCHES } from './branches';

describe('SAMPLE_BRANCHES', () => {
  it('provides at least 40 invented items for both hospital and retail samples', () => {
    const hospital = getBranchBySlug('gomti-hospital-pharmacy');
    const retail = getBranchBySlug('civil-lines-chemist');

    expect(hospital).toBeDefined();
    expect(retail).toBeDefined();
    expect(hospital!.stock.length).toBeGreaterThanOrEqual(40);
    expect(retail!.stock.length).toBeGreaterThanOrEqual(40);
    expect(SAMPLE_BRANCHES.length).toBeGreaterThanOrEqual(2);
  });

  it('includes medicines, medical devices, and nutraceuticals in both samples', () => {
    for (const slug of ['gomti-hospital-pharmacy', 'civil-lines-chemist']) {
      const branch = getBranchBySlug(slug)!;
      const categories = new Set(branch.stock.map((item) => item.category));
      expect(categories.has('medicine')).toBe(true);
      expect(categories.has('medical_device')).toBe(true);
      expect(categories.has('nutraceutical')).toBe(true);
    }
  });

  it('enforces hospital PTR/PTC rules and retail omission of PTR/PTC and Schedule X', () => {
    const hospital = getBranchBySlug('gomti-hospital-pharmacy')!;
    const retail = getBranchBySlug('civil-lines-chemist')!;

    expect(hospital.licenses.some((l) => l.formType === 'Form 20F')).toBe(true);
    for (const item of hospital.stock) {
      expect(item.ptrInr).toBeDefined();
      expect(item.ptcInr).toBeDefined();
      expect(item.ptrInr!).toBeLessThanOrEqual(item.ptcInr!);
      expect(item.ptcInr!).toBeLessThanOrEqual(item.mrpInr);
    }

    expect(retail.licenses.some((l) => l.formType === 'Form 20F')).toBe(false);
    for (const item of retail.stock) {
      expect(item.schedule).not.toBe('X');
      expect(item.ptrInr).toBeUndefined();
      expect(item.ptcInr).toBeUndefined();
    }
  });
});
